import json, datetime, pathlib, urllib.request, xml.etree.ElementTree as ET
P=pathlib.Path('data');P.mkdir(exist_ok=True)
def get(url):
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'AiSpheria-Intelligence/1.0'}),timeout=30) as r:return r.read()
def js(url):return json.loads(get(url))
def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
def weather():
    u='https://api.open-meteo.com/v1/forecast?latitude=59.94&longitude=16.86&current=temperature_2m,relative_humidity_2m,surface_pressure,wind_speed_10m,precipitation&timezone=Europe%2FStockholm';d=js(u)['current'];return {'source':u,'metrics':{k:d[v] for k,v in [('Temperatur °C','temperature_2m'),('Luftfuktighet %','relative_humidity_2m'),('Lufttryck hPa','surface_pressure'),('Vind km/h','wind_speed_10m'),('Nederbörd mm','precipitation')]}}
def solar():
    u='https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json';d=js(u);return {'source':u,'metrics':{'Kp-index':float(d[-1][1])},'items':['Observation: '+d[-1][0]]}
def security():
    u='https://api.krisinformation.se/v3/news';d=js(u);items=d if isinstance(d,list) else d['news'];return {'source':'https://www.krisinformation.se/','items':['Officiella krismeddelanden, inte en samlad hotnivå.']+[str(x.get('Headline') or x.get('headline') or x.get('Title') or x.get('title') or 'Meddelande – se källan') for x in items[:15]],'metrics':{'Antal hämtade meddelanden':len(items)}}
def disasters():
    u='https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson';d=js(u)['features'];return {'source':u,'metrics':{'Jordbävningar M4,5+ senaste dygnet':len(d)},'items':[f"M {x['properties']['mag']} – {x['properties']['place']}" for x in d[:15]]}
old=json.loads((P/'current.json').read_text()) if (P/'current.json').exists() else {};data={}
for key,fn in [('weather',weather),('solar',solar),('security',security),('disasters',disasters)]:
    try:data[key]={**fn(),'time':now()}
    except Exception as e:data[key]={**old.get('data',{}).get(key,{}),'error':str(e)}
record={'time':now(),'data':data};(P/'current.json').write_text(json.dumps(record,ensure_ascii=False));h=json.loads((P/'history.json').read_text()) if (P/'history.json').exists() else [];h.append({'time':record['time'],'data':{k:v for k,v in data.items() if not v.get('error')}});(P/'history.json').write_text(json.dumps(h[-9000:],ensure_ascii=False));
