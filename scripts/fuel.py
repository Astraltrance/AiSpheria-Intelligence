"""Drivmedelspriser (Preems listpriser) och oljepris (EIA:s dagliga Brent-serie).

Båda källorna är öppna och kräver ingen nyckel. Varje källa läses för sig, så att
ett fel i den ena inte tar bort den andra.
"""
import datetime, html, re, time

PREEM = 'https://www.preem.se/foretag/listpriser/'
EIA = 'https://www.eia.gov/dnav/pet/hist_xls/RBRTEd.xls'

# Produktnamn i Preems tabell → mätvärde. Första förekomsten gäller (tabellen för företagskort).
PRODUCTS = [
    (re.compile(r'\bBensin 95\b'), 'Bensin 95 kr/l', 'kr/l'),
    (re.compile(r'\bBensin 98\b'), 'Bensin 98 kr/l', 'kr/l'),
    (re.compile(r'^(?:Preem Evolution )?Diesel$'), 'Diesel kr/l', 'kr/l'),
    (re.compile(r'\bHVO100\b'), 'HVO100 kr/l', 'kr/l'),
    (re.compile(r'\bE85\b'), 'E85 kr/l', 'kr/l'),
    (re.compile(r'\bFordonsgas\b'), 'Fordonsgas kr/kg', 'kr/kg'),
]
REQUIRED = ('Bensin 95 kr/l', 'Diesel kr/l')


def parse_preem(page, today=None):
    """Läser listpriser ur Preems HTML-tabell. Returnerar (metrics, giltig_från)."""
    today = today or datetime.date.today()
    metrics, dates = {}, {}
    for row in re.findall(r'(?s)<tr\b[^>]*>(.*?)</tr>', page):
        cells = [html.unescape(re.sub(r'<[^>]+>', '', c)).strip()
                 for c in re.findall(r'(?s)<span\b[^>]*>(.*?)</span>', row)]
        cells = [c for c in cells if c]
        price = next((c for c in cells if re.fullmatch(r'\d{1,3},\d{2} kr/(?:l|kg)', c)), None)
        day = next((c for c in cells if re.fullmatch(r'\d{4}-\d{2}-\d{2}', c)), None)
        if not price or not day:
            continue
        # Produktnamnet är sista cellen före priset som inte är en kolumnetikett (kategorin står först)
        names = [c for c in cells[:cells.index(price)] if not re.match(r'(?i)pris|gäller', c)]
        if not names:
            continue
        for pattern, key, unit in PRODUCTS:
            if key in metrics or not pattern.search(names[-1]):
                continue
            value = float(price.split()[0].replace(',', '.'))
            valid = datetime.date.fromisoformat(day)
            if not price.endswith(unit) or not 5 <= value <= 80:
                raise ValueError('Orimligt pris för ' + key)
            if valid > today + datetime.timedelta(days=3):
                raise ValueError('Giltighetsdatum i framtiden för ' + key)
            metrics[key], dates[key] = value, valid
            break
    missing = [k for k in REQUIRED if k not in metrics]
    if missing:
        raise ValueError('Preems tabell saknar ' + ', '.join(missing))
    return metrics, max(dates[k] for k in REQUIRED)


def parse_brent(rows, today=None):
    """rows: (datum, USD per fat) i tidsordning. Returnerar senaste giltiga notering."""
    today = today or datetime.date.today()
    for day, value in reversed(list(rows)):
        if isinstance(value, (int, float)) and isinstance(day, datetime.date):
            if not 5 <= value <= 400:
                raise ValueError('Orimligt Brent-pris')
            if (today - day).days > 21:
                raise ValueError('Brent-serien är äldre än tre veckor')
            return round(float(value), 2), day
    raise ValueError('Brent-serien saknar värden')


def brent_rows(content):
    import xlrd  # installeras i arbetsflödet; behövs bara för EIA:s Excel-fil
    book = xlrd.open_workbook(file_contents=content)
    sheet = book.sheet_by_name('Data 1')
    if 'Brent' not in str(sheet.row_values(2)):
        raise ValueError('EIA-filen har ändrat format')
    for i in range(3, sheet.nrows):
        day, value = sheet.row_values(i)[:2]
        if isinstance(day, float) and day > 0:
            yield xlrd.xldate_as_datetime(day, book.datemode).date(), value


def fetch(get, url, attempts=2, wait=5):
    for attempt in range(attempts):
        try:
            return get(url)
        except OSError:
            if attempt == attempts - 1:
                raise
            time.sleep(wait)


def fuel(get, today=None, previous=None, wait=5):
    """previous: föregående resultat för modulen, används bara för Brent om EIA inte svarar."""
    today = today or datetime.date.today()
    metrics, items, errors, extra = {}, [], [], {}
    try:
        prices, valid = parse_preem(fetch(get, PREEM, wait=wait).decode('utf-8', 'replace'), today)
        metrics.update(prices)
        items.append(f'Preems listpriser för företagskort inklusive moms, gäller från {valid}. '
                     'Listpris (riktpris), inte pris på en enskild station.')
    except (OSError, ValueError, TypeError, UnicodeError) as e:
        errors.append('Drivmedelspriser saknas: ' + str(e)[:120])
    try:
        value, day = parse_brent(brent_rows(fetch(get, EIA, wait=wait)), today)
        metrics['Brent USD/fat'], extra['brent_date'] = value, day.isoformat()
        items.append(f'Brent spotpris FOB enligt EIA, senaste notering {day}. Serien publiceras med några dagars fördröjning.')
    except Exception as e:  # xlrd har egna feltyper; källan ska aldrig stoppa insamlingen
        old = (previous or {}).get('metrics', {}).get('Brent USD/fat')
        stamp = (previous or {}).get('brent_date', '')
        try:
            fresh = isinstance(old, (int, float)) and (today - datetime.date.fromisoformat(stamp)).days <= 21
        except ValueError:
            fresh = False
        if fresh:
            metrics['Brent USD/fat'], extra['brent_date'] = old, stamp
            items.append(f'Brent från föregående hämtning, senaste notering {stamp}. EIA svarade inte denna gång.')
        else:
            errors.append('Oljepris saknas: ' + type(e).__name__ + ': ' + str(e)[:120])
    if not metrics:
        raise ValueError('Båda källorna för drivmedel och olja saknas')
    return dict(source=PREEM, label='Preem · EIA', metrics=metrics, items=items + errors, **extra,
                partial_error=bool(errors), entries=[dict(title='Preem · listpriser', url=PREEM),
                                                     dict(title='EIA · Brent spotpris (Excel)', url=EIA)])
