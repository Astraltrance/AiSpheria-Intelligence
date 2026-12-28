"""Normalisera offentliga svenska flöden utan att beräkna en egen hotnivå."""
import datetime as dt
import html
import re
from urllib.parse import urljoin, urlsplit

KRIS = 'https://www.krisinformation.se/'
POLIS = 'https://polisen.se/'
SMHI = 'https://www.smhi.se/vader/varningar-och-brandrisk/varningar'


def clean(value):
    return ' '.join(html.unescape(re.sub('<[^>]*>', ' ', str(value or ''))).split())


def link(base, path):
    url = urljoin(base, str(path or ''))
    parts = urlsplit(url)
    return url if parts.scheme == 'https' and parts.hostname == urlsplit(base).hostname else base


def notices(rows):
    for row in rows:
        fields = {k.lower(): v for k, v in row.items()}
        title = fields.get('headline') or fields.get('title') or fields.get('name')
        if not title:
            raise ValueError('Rubrik saknas')
        yield dict(title=clean(title), text=clean(fields.get('preamble') or fields.get('pushmessage') or fields.get('bodytext')),
                   time=fields.get('updated') or fields.get('published') or fields.get('publishedat'),
                   url=link(KRIS, fields.get('web') or fields.get('url')))


def warnings(rows):
    for event in rows:
        for area in event['warningAreas']:
            yield dict(title=area.get('eventDescription', {}).get('sv') or event['event']['sv'],
                       region=area['areaName']['sv'], level=area['warningLevel']['sv'],
                       code=area['warningLevel']['code'], start=area.get('approximateStart'),
                       end=area.get('approximateEnd'), time=area.get('published'),
                       details=[(d['title']['sv'], d['text']['sv']) for d in area['descriptions']
                                if d.get('text', {}).get('sv')])


def gps(location):
    """Polisens 'lat,lon' som tal, bara inom Sverige. Annars None."""
    try:
        lat, lon = (float(v) for v in str(location.get('gps') or '').split(','))
    except (ValueError, AttributeError):
        return None
    return (round(lat, 4), round(lon, 4)) if 55 <= lat <= 69.2 and 10.5 <= lon <= 24.3 else None


def publishable(title):
    return 'försvunn' not in title.lower()


def police(rows):
    """Rubrik, plats och länk. Beskrivningen kan peka ut enskilda och ligger bara hos Polisen."""
    def stamp(row):
        return dt.datetime.strptime(row['datetime'], '%Y-%m-%d %H:%M:%S %z')
    for row in sorted(rows, key=stamp, reverse=True)[:20]:
        if not publishable(row['name']):
            continue
        entry = dict(title=row['name'], region=row['location']['name'],
                     time=stamp(row).isoformat(),
                     url=link(POLIS, row['url']))
        point = gps(row['location'])
        if point:
            entry['lat'], entry['lon'] = point
        yield entry


def feeds(fetch, now):
    result = []
    for name, source, url, parse in [
        ('VMA', KRIS, 'https://api.krisinformation.se/v3/vmas?allcounties=true', notices),
        ('SMHI', SMHI, 'https://opendata-download-warnings.smhi.se/ibww/api/version/1/warning.json', warnings),
        ('Krisnyheter', KRIS, 'https://api.krisinformation.se/v3/news?allcounties=true', notices),
        ('Polisen', POLIS+'aktuellt/handelser/', POLIS+'api/events', police)
    ]:
        feed = dict(name=name, source=source, entries=[])
        try:
            rows = fetch(url)
            if isinstance(rows, dict) and parse is notices:
                rows = next(v for k,v in rows.items() if k.lower() in ('news','vmas','items','entries','data') and isinstance(v,list))
            if not isinstance(rows, list):
                raise ValueError('Okänt format')
            entries = list(parse(rows))
            if parse is warnings:
                entries.sort(key=lambda e: {'RED':0,'ORANGE':1,'YELLOW':2}.get(e['code'],3))
            feed['entries'] = entries
        except Exception as exc:
            feed['error'] = type(exc).__name__
        feed['checked'] = now()
        result.append(feed)
    return result

NCT = 'https://www.sakerhetspolisen.se/verksamheten/nct.html'
TERROR = KRIS + 'detta-kan-handa/terrorism/'
METRIC = 'Säpos officiella terrorhotnivå (1–5)'


def assessment(fetch, now):
    patterns = {
        NCT: r'Terrorhotnivån ligger på ett ([\w ]+?) hot, en (\w+) på den femgradiga skalan',
        TERROR: r'Säkerhetspolisen bedömer att terrorhotnivån i Sverige är ([\w ]+?), vilket motsvarar nivå (\w+) på den femgradiga terrorhotskalan'
    }
    words = {'lågt':1,'låg':1,'begränsat':2,'begränsad':2,'förhöjt':3,'förhöjd':3,
             'högt':4,'hög':4,'mycket högt':5,'mycket hög':5}
    numbers = {word:i for seq in ('etta tvåa trea fyra femma','ett två tre fyra fem','1 2 3 4 5')
               for i,word in enumerate(seq.split(),1)}
    checks = []
    for url, pattern in patterns.items():
        try:
            page = fetch(url).decode('utf-8')
            text = clean(page).replace('\u00ad','').lower()
        except (OSError, UnicodeError):
            continue
        for label, number in re.findall(pattern.lower(), re.sub(r'\s+,', ',', text)):
            level = numbers.get(number)
            if not level or level != words.get(label):
                return {'status':'conflict'}
            check = dict(level=level, source=url, checked=now())
            if url == TERROR:
                for href, title in re.findall(r'<a [^>]*href="([^"]+)"[^>]*>(.*?)</a>', page, re.S|re.I):
                    if (clean(title) == 'Säkerhetspolisens senaste bedömning av terrorhotnivån'
                            and href.startswith('https://www.sakerhetspolisen.se/ovriga-sidor/nyheter/')):
                        check['report'] = href
            checks.append(check)
    if len({c['level'] for c in checks}) > 1:
        return {'status':'conflict'}
    if not checks:
        return {'status':'missing'}
    result = checks[0].copy()
    result['verifiedBy'] = sorted({c['source'] for c in checks})
    for check in checks:
        if 'report' in check:
            result['report'] = check['report']
    return result
