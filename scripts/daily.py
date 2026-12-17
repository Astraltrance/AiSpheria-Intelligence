"""Bygg importerbara dygnsfiler från projektets publika data."""
import datetime as dt
import json
from zoneinfo import ZoneInfo

ZONE = ZoneInfo('Europe/Stockholm')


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
    target.write_text(json.dumps(bundle, ensure_ascii=False), encoding='utf-8')
    dates = sorted((p.stem for p in folder.glob('????-??-??.json')), reverse=True)
    (folder/'index.json').write_text(json.dumps(dates), encoding='utf-8')
    return target
