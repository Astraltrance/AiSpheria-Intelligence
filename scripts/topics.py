"""Public P2 feeds. Network functions are passed in for offline tests."""
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
from urllib.parse import urlsplit
from xml.etree import ElementTree
import re

FEEDS = {
    'geopolitics': ('FN · fred och säkerhet', 'https://news.un.org/feed/subscribe/en/news/topic/peace-and-security/feed/rss.xml'),
    'health': ('ECDC · internationella utbrottsrapporter', 'https://www.ecdc.europa.eu/en/taxonomy/term/1310/feed'),
    'science': ('ESA · rymdforskning', 'https://www.esa.int/rssfeed/Our_Activities/Space_Science'),
}
SR = 'https://api.sr.se/api/v2/traffic/messages?format=json&size=100'
ISS = 'https://api.wheretheiss.at/v1/satellites/25544'
STATIONS = 'https://celestrak.org/NORAD/elements/gp.php?GROUP=stations&FORMAT=json'


def reports(topic, get):
    label, url = FEEDS[topic]
    entries = {}
    for item in ElementTree.fromstring(get(url)).findall('channel/item'):
        title = ' '.join((item.findtext('title') or '').split())
        link = (item.findtext('link') or '').strip()
        parsed = urlsplit(link)
        if not title or parsed.scheme != 'https' or parsed.netloc != urlsplit(url).netloc:
            continue
        try:
            stamp = parsedate_to_datetime(item.findtext('pubDate')).astimezone(timezone.utc)
        except (ValueError, TypeError, AttributeError):
            continue
        entries[link] = dict(title=title, url=link, time=stamp.isoformat())
    if not entries:
        raise ValueError('Inga daterade artiklar kunde läsas')
    rows = sorted(entries.values(), key=lambda row: row['time'], reverse=True)
    cutoff = (datetime.now(timezone.utc)-timedelta(days=30)).isoformat()
    recent = sum(cutoff <= row['time'] <= datetime.now(timezone.utc).isoformat() for row in rows)
    return dict(source=url, label=label, metrics={'Poster i flödet från senaste 30 dagarna': recent},
                entries=rows[:8], items=['Antalet avser publikationer i flödet, inte sjukdomsfall.'] if topic=='health' else [])


def transport(js):
    response = js(SR)
    rows = response['messages']
    if not isinstance(rows, list) or not rows and response.get('pagination', {}).get('totalhits') != 0:
        raise ValueError('Kunde inte verifiera trafikflödet')
    entries = []
    for row in rows:
        ms = re.fullmatch(r'/Date\((\d+)(?:[+-]\d{4})?\)/', row['createddate'])
        if not ms:
            raise ValueError('Okänd meddelandetid')
        stamp = datetime.fromtimestamp(int(ms[1])/1000, timezone.utc)
        entries.append(dict(title=row['title'], text=row.get('description',''), category=row.get('subcategory',''),
                            time=stamp.isoformat(), priority=row.get('priority', 5)))
    entries.sort(key=lambda r:r['time'], reverse=True)
    return dict(source='https://sverigesradio.se/trafik', label='Sveriges Radio · trafik och samhälle',
                metrics={'Meddelanden i urvalet':len(rows),'Vägarbeten':sum(r['category']=='Vägarbete' for r in entries)},
                items=['Högst 100 meddelanden. Tiden visar när notisen skapades. Kontrollera aktuellt läge hos Sveriges Radio.'],
                entries=entries[:15])


def satellites(js):
    metrics, items, errors, points = {}, [], [], []
    try:
        row = js(ISS)
        stamp = datetime.fromtimestamp(row['timestamp'], timezone.utc)
        if not -60 <= (datetime.now(timezone.utc)-stamp).total_seconds() <= 3600:
            raise ValueError('För gammal position')
        lat,lon = row['latitude'],row['longitude']
        if not (-90<=lat<=90 and -180<=lon<=180 and 100<row['altitude']<1000 and row['units']=='kilometers'):
            raise ValueError('Ogiltig ISS-position')
        metrics.update({'ISS · höjd km':round(row['altitude'],1),'ISS · hastighet km/h':round(row['velocity'])})
        items.append(f'ISS vid {stamp:%Y-%m-%d %H:%M} UTC · latitud {lat:.2f}°, longitud {lon:.2f}°. Positionen ändras snabbt.')
        points = [{'lat': round(lat, 3), 'lon': round(lon, 3), 'time': stamp.isoformat()}]
    except (OSError,ValueError,TypeError,KeyError,OverflowError):
        errors.append('Aktuell ISS-position saknas.')
    try:
        rows = js(STATIONS)
        chinese = next(r for r in rows if r['OBJECT_NAME']=='CSS (TIANHE)')
        period = round(1440/float(chinese['MEAN_MOTION']),2)
        if not 75<period<120:
            raise ValueError('Ogiltig omloppstid')
        metrics['Tiangong · omloppstid min']=period
        items.append('CelesTrak · banelement för Tianhe från '+chinese['EPOCH'][:16].replace('T',' ')+' UTC.')
    except (OSError,TypeError,ValueError,KeyError,StopIteration,ZeroDivisionError):
        errors.append('Banelement för Tiangong saknas.')
    if not metrics:
        raise ValueError('Båda satellitkällorna saknas')
    return dict(source=STATIONS, label='Where the ISS at? · CelesTrak', metrics=metrics, items=items+errors,
                partial_error=bool(errors),points=points,entries=[dict(title='ISS · positionskälla',url=ISS)])
