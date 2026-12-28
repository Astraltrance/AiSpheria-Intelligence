"""Bygg importerbara dygnsfiler från projektets publika data."""
import datetime as dt
import json
from zoneinfo import ZoneInfo

from sverige import publishable

ZONE = ZoneInfo('Europe/Stockholm')


FULL_DAYS = 2       # punkter och listor sparas så länge i historiken
HOURLY_DAYS = 30    # därefter en mätning per sex timmar
KEEP_DAYS = 400
POLICE_DAYS = 30    # därefter tas Polisens notiser bort ur dagsarkiven


def compact(history):
    """Håll history.json liten. Dagsarkiven behåller alla mätningar."""
    if not history:
        return []
    moment = lambda row: dt.datetime.fromisoformat(row['time'])
    end = moment(history[-1])
    rows, seen = [], set()
    for row in history:
        time = moment(row)
        age = (end - time) / dt.timedelta(days=1)
        if age > KEEP_DAYS:
            continue
        if age > HOURLY_DAYS:
            utc = time.astimezone(dt.timezone.utc)
            period = (utc.date(), utc.hour // 6)
            if period in seen:
                continue
            seen.add(period)
        if age > FULL_DAYS:
            row = {**row, 'data': {key: {k: v for k, v in module.items() if k not in ('points', 'items')}
                                   for key, module in row['data'].items()}}
        rows.append(row)
    return rows


def scrub(folder, today):
    """Ta bort Polisens beskrivningar, försvunna personer och gamla notiser ur sparade dygn."""
    for path in folder.glob('????-??-??.json'):
        bundle = json.loads(path.read_text(encoding='utf-8'))
        expired = (dt.date.fromisoformat(today) - dt.date.fromisoformat(path.stem)).days > POLICE_DAYS
        changed = False
        for feed in bundle['current']['data'].get('security', {}).get('feeds', []):
            if feed['name'] == 'Polisen':
                kept = [] if expired else [{k: v for k, v in e.items() if k != 'text'}
                                           for e in feed['entries'] if publishable(e['title'])]
                changed |= kept != feed['entries']
                feed['entries'] = kept
        if changed:
            path.write_text(json.dumps(bundle, ensure_ascii=False, allow_nan=False), encoding='utf-8')


def day(row):
    return dt.datetime.fromisoformat(row['time']).astimezone(ZONE).date().isoformat()


def archive(folder, current, history):
    if not history or current['time'] != history[-1]['time']:
        raise ValueError('Lägesbild och historik hör till olika körningar')
    folder.mkdir(exist_ok=True)
    date = day(current)
    rows = [r for r in history if day(r) == date]
    bundle = dict(format='aispheria-archive-v1', history=rows, current=current, places={}, place=None)
    target = folder / (date + '.json')
    target.write_text(json.dumps(bundle, ensure_ascii=False, allow_nan=False), encoding='utf-8')
    scrub(folder, date)
    dates = sorted((p.stem for p in folder.glob('????-??-??.json')), reverse=True)
    (folder/'index.json').write_text(json.dumps(dates), encoding='utf-8')
    return target
