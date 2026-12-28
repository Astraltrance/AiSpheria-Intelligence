import json, datetime, math, pathlib, urllib.request, xml.etree.ElementTree as ET
P=pathlib.Path('data');P.mkdir(exist_ok=True)
MAX_BYTES = 20_000_000
def get(url):
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'AiSpheria-Intelligence/1.11 (+https://github.com/Astraltrance/AiSpheria-Intelligence)'}),timeout=30) as r:
        if not r.geturl().startswith('https://'):raise ValueError('Omdirigering utan https')
        body=r.read(MAX_BYTES+1)
    if len(body)>MAX_BYTES:raise ValueError('För stort svar')
    return body
def reject(name):raise ValueError('Ogiltigt tal '+name)
# NaN och Infinity är inte giltig JSON i webbläsaren och får aldrig nå de publicerade filerna
def loads(text):return json.loads(text,parse_constant=reject)
def dumps(value):return json.dumps(value,ensure_ascii=False,allow_nan=False)
def js(url):return loads(get(url))
def finite(value):
    if isinstance(value,float):return math.isfinite(value)
    if isinstance(value,dict):return all(map(finite,value.values()))
    return all(map(finite,value)) if isinstance(value,(list,tuple)) else True
def error_label(error):return type(error).__name__
def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
from functools import cache
from zoneinfo import ZoneInfo
STOCKHOLM = ZoneInfo('Europe/Stockholm')
FORECAST = ('https://api.open-meteo.com/v1/forecast?latitude=59.94&longitude=16.86'
            '&current=temperature_2m,relative_humidity_2m,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,soil_moisture_0_to_1cm,soil_temperature_0cm'
            '&daily=sunrise,sunset,daylight_duration&timezone=Europe%2FStockholm&forecast_days=1')
MET = 'https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=59.94&lon=16.86'

@cache
def forecast(url):
    # En process per körning. Dela även fel för att undvika att upprepa ett nekat anrop.
    try:
        return js(url)
    except (OSError, ValueError):
        return {}

def collect_module(key, fn):
    result = read_module(key, fn)
    if not finite(result):
        raise ValueError('Ogiltigt tal i svaret')
    return result

def read_module(key, fn):
    try:
        result = fn()
        if None in result['metrics'].values():
            raise ValueError('Mätvärde saknas')
        if not finite(result):
            raise ValueError('Ogiltigt tal i svaret')
        return result
    except (OSError, ValueError, KeyError, TypeError, IndexError):
        if key == 'globalhazards':
            url = 'https://www.gdacs.org/xml/rss.xml'
            rows = ET.fromstring(get(url)).findall('./channel/item')
            if not rows:
                raise ValueError('Tomt GDACS-flöde')
            return dict(source=url, metrics={'GDACS-notiser':len(rows)}, fallback=True,
                        items=['NASA saknas. GDACS har annat urval och tidsintervall.']+[r.findtext('title') for r in rows[:20]])
        if key == 'astronomy':
            day = datetime.datetime.now(STOCKHOLM)
            offset = day.strftime('%z')
            url = f'https://api.met.no/weatherapi/sunrise/3.0/sun?lat=59.94&lon=16.86&date={day:%Y-%m-%d}&offset=%2B{offset[1:3]}:00'
            props = js(url)['properties']
            start,end = [datetime.datetime.fromisoformat(props[k]['time']) for k in ('sunrise','sunset')]
            return dict(source=url, fallback=True, metrics={'Dagsljus timmar':round((end-start).total_seconds()/3600,2)},
                        items=['Reservkälla MET Norway',f'Soluppgång {start:%H:%M} · Solnedgång {end:%H:%M}'])
        if key not in ('weather','hydrology'):
            raise
        row = forecast(MET)['properties']['timeseries'][0]
        values = row['data']['instant']['details']
        items = ['Reservkälla MET Norway · prognos från '+row['time']]
        if key == 'weather':
            metrics = {'Temperatur °C':values['air_temperature'],'Vind km/h':round(values['wind_speed']*3.6,1),
                       'Luftfuktighet %':values['relative_humidity'],'Tryck vid havsnivå hPa':values['air_pressure_at_sea_level']}
            if isinstance(values.get('wind_from_direction'),(int,float)): metrics['Vindriktning °']=values['wind_from_direction']
        else:
            metrics = {'Prognos nederbörd 6 h (mm)':row['data']['next_6_hours']['details']['precipitation_amount']}
            items.append('Markfukt och marktemperatur saknas.')
        return dict(source=MET, fallback=True, partial_error=key=='hydrology', metrics=metrics, items=items)

def weather():
    u=FORECAST;d=forecast(u)['current'];metrics={k:d[v] for k,v in [('Temperatur °C','temperature_2m'),('Luftfuktighet %','relative_humidity_2m'),('Lufttryck hPa','surface_pressure'),('Vind km/h','wind_speed_10m'),('Nederbörd mm','precipitation')]}
    # Riktning och byar är tillägg: saknas de visas bara styrkan, resten av vädret påverkas inte
    for k,v in [('Vindriktning °','wind_direction_10m'),('Byar km/h','wind_gusts_10m')]:
        if isinstance(d.get(v),(int,float)): metrics[k]=d[v]
    return {'source':u,'metrics':metrics}
def solar():
    u='https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json';d=js(u)
    if isinstance(d[-1],dict):
        row=d[-1];kp=row.get('Kp',row.get('kp_index',row.get('kp')));stamp=row.get('time_tag','')
    else:
        row=d[-1];kp=row[1];stamp=row[0]
    value=float(kp)
    if not 0<=value<=9:raise ValueError('Ogiltigt Kp-index')
    return {'source':u,'metrics':{'Kp-index':value},'items':['Observation UTC: '+str(stamp)]}
def solarwind():
    u='https://services.swpc.noaa.gov/json/rtsw/rtsw_wind_1m.json'
    rows=js(u)
    for row in sorted(rows,key=lambda r:r.get('time_tag',''),reverse=True):
        if row.get('active') is not True:continue
        try:
            speed=float(row['proton_speed']);density=float(row['proton_density']);temp=float(row['proton_temperature'])
            if not (0<speed<5000 and 0<=density<10000 and 0<temp<1e9):continue
            stamp=row['time_tag'];observed=datetime.datetime.fromisoformat(stamp.replace('Z','+00:00'))
            if observed.tzinfo is None:observed=observed.replace(tzinfo=datetime.timezone.utc)
            age=(datetime.datetime.now(datetime.timezone.utc)-observed).total_seconds()
            if not -300<=age<=10800:raise ValueError('Senaste giltiga solvindsmätning är för gammal eller har fel tid')
            return {'source':u,'metrics':{'Solvind km/s':speed,'Protondensitet cm⁻³':density,'Temperatur K':temp},'items':['Observation UTC: '+stamp,'Satellit: '+str(row.get('source','Okänd'))]}
        except (KeyError,TypeError):continue
        except ValueError as e:
            if 'för gammal' in str(e):raise
            continue
    raise ValueError('Inga giltiga aktiva solvindsmätningar')
def economy():
    u='https://api.frankfurter.dev/v1/latest?base=EUR&symbols=SEK,USD,GBP';d=js(u);r=d['rates']
    return {'source':u,'metrics':{'EUR/SEK':r['SEK'],'USD/SEK':r['SEK']/r['USD'],'GBP/SEK':r['SEK']/r['GBP']},'items':['Referenskurser, inte realtid. Kursdatum: '+d['date']]}
def climate():
    u='https://archive-api.open-meteo.com/v1/archive?latitude=59.94&longitude=16.86&past_days=30&daily=temperature_2m_mean,precipitation_sum&timezone=Europe%2FStockholm'
    end=datetime.date.today()-datetime.timedelta(days=7);start=end-datetime.timedelta(days=29)
    u=f'https://archive-api.open-meteo.com/v1/archive?latitude=59.94&longitude=16.86&start_date={start}&end_date={end}&daily=temperature_2m_mean,precipitation_sum&timezone=Europe%2FStockholm'
    d=js(u)['daily'];temps=[v for v in d['temperature_2m_mean'] if v is not None];rain=[v for v in d['precipitation_sum'] if v is not None]
    if len(temps)!=30 or len(rain)!=30:raise ValueError('Ofullständig 30-dagarsperiod')
    return {'source':u,'metrics':{'Medeltemperatur 30 dagar °C':round(sum(temps)/30,2),'Nederbörd 30 dagar mm':round(sum(rain),2)},'items':[f'Heby, historisk modellserie {start} – {end}. Inte klimatnormal.']}
def globalhazards():
    u='https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=30&limit=100';events=js(u)['events'];counts={};items=[]
    for event in events:
        for category in event.get('categories',[]):
            title=category['title'];counts[title]=counts.get(title,0)+1
        items.append(event['title'])
    return {'source':u,'metrics':{'Öppna naturhändelser (max 100)':len(events),**counts},'points':eonet_points(events),'items':['NASA EONET: urval av öppna händelser under 30 dagar, inte komplett global statistik.']+items[:20]}
def cyber():
    u='https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json'
    try:
        d=js(u)
    except (OSError,ValueError):
        u='https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json'
        d=js(u)
    rows=d['vulnerabilities'];cut=(datetime.date.today()-datetime.timedelta(days=30)).isoformat();recent=[r for r in rows if r['dateAdded']>=cut]
    return {'source':u,'metrics':{'Kända exploaterade sårbarheter':len(rows),'Tillagda senaste 30 dagar':len(recent)},'items':['CISA KEV, global teknisk riskindikator, inte svensk cyberhotnivå.']+[r['cveID']+' · '+r['vendorProject']+' '+r['product'] for r in sorted(recent,key=lambda r:r['dateAdded'],reverse=True)[:10]]}
from sverige import feeds, assessment, METRIC
def security_extended():
    import re, html
    sources = feeds(js, now)
    result = dict(source='https://www.krisinformation.se/', feeds=sources, items=[], metrics={},
                  partial_error=any('error' in f for f in sources))
    for f in sources:
        if 'error' not in f:
            result['metrics'][f['name']+' – antal hämtade'] = len(f['entries'])
    threat = result['threat'] = assessment(get, now)
    if 'level' in threat:
        result['metrics'][METRIC] = threat['level']
    else:
        result['partial_error'] = True
    from html.parser import HTMLParser
    from urllib.parse import urljoin, urlsplit
    class NewsLinks(HTMLParser):
        def __init__(self):
            super().__init__(convert_charrefs=True)
            self.href=None; self.parts=[]; self.rows=[]
        def handle_starttag(self,tag,attrs):
            if tag=='a':
                self.href=dict(attrs).get('href'); self.parts=[]
        def handle_data(self,data):
            if self.href: self.parts.append(data)
        def handle_endtag(self,tag):
            if tag=='a' and self.href:
                self.rows.append((self.href,' '.join(' '.join(self.parts).split())))
                self.href=None
    result['bulletins']=[]
    for agency,source,pattern in [
        ('Säkerhetspolisen','https://www.sakerhetspolisen.se/','/nyheter/nyheter/'),
        ('Försvarsmakten','https://www.forsvarsmakten.se/aktuellt/nyheter/','/aktuellt/nyheter/'),
        ('CERT-SE','https://www.cert.se/','/202')
    ]:
        feed={'agency':agency,'source':source,'entries':[],'checked':now()}
        try:
            parser=NewsLinks();parser.feed(get(source).decode('utf-8'))
            seen=set()
            for href,title in parser.rows:
                link=urljoin(source,href)
                if urlsplit(link).scheme!='https' or urlsplit(link).hostname!=urlsplit(source).hostname or pattern not in urlsplit(link).path or len(title)<20 or link in seen or urlsplit(link).path.rstrip('/')==urlsplit(source).path.rstrip('/'):continue
                seen.add(link)
                feed['entries'].append({'title':title[:300],'url':link})
                if len(seen)>=8:break
            if not feed['entries']:raise ValueError('Inga identifierbara artikellänkar')
        except Exception as e:
            feed['error']=type(e).__name__
            result['partial_error']=True
        result['bulletins'].append(feed)
    return result
def astronomy():
    u=FORECAST;d=forecast(u)['daily']
    return {'source':u,'metrics':{'Dagsljus timmar':round(d['daylight_duration'][0]/3600,2)},'items':['Soluppgång: '+d['sunrise'][0].split('T')[-1],'Solnedgång: '+d['sunset'][0].split('T')[-1]]}
def environment():
    u='https://air-quality-api.open-meteo.com/v1/air-quality?latitude=59.94&longitude=16.86&current=pm10,pm2_5,european_aqi';d=js(u)['current']
    return {'source':u,'metrics':{'PM10 µg/m³':d['pm10'],'PM2,5 µg/m³':d['pm2_5'],'Europeiskt luftkvalitetsindex':d['european_aqi']},'items':['Modellberäknad luftkvalitet för Heby, inte lokal mätstation.']}
def energy():
    day=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=1))).date()
    from zoneinfo import ZoneInfo
    day=datetime.datetime.now(ZoneInfo('Europe/Stockholm')).date()
    u=f'https://www.elprisetjustnu.se/api/v1/prices/{day:%Y}/{day:%m-%d}_SE3.json'
    rows=js(u);t=datetime.datetime.now(datetime.timezone.utc)
    active=next(x for x in rows if datetime.datetime.fromisoformat(x['time_start'])<=t<datetime.datetime.fromisoformat(x['time_end']))
    prices=[float(x['SEK_per_kWh']) for x in rows]
    return {'source':u,'metrics':{'Spotpris SE3 kr/kWh':float(active['SEK_per_kWh']),'Dagens lägsta kr/kWh':min(prices),'Dagens högsta kr/kWh':max(prices)},'items':['Spotpris utan moms, nätavgift eller påslag.']}
def hydrology():
    u=FORECAST;d=forecast(u)['current']
    return {'source':u,'metrics':{'Markfukt m³/m³':d['soil_moisture_0_to_1cm'],'Marktemperatur °C':d['soil_temperature_0cm']},'items':['Modellberäknad ytjord, inte grundvattennivå.']}
def disasters():
    u='https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson';d=js(u)['features'];return {'source':u,'metrics':{'Jordbävningar M4,5+ senaste dygnet':len(d)},'points':[{'lon':x['geometry']['coordinates'][0],'lat':x['geometry']['coordinates'][1],'mag':x['properties']['mag'],'place':x['properties']['place']} for x in d if x.get('geometry') and x['properties']['mag'] is not None],'items':[f"M {x['properties']['mag']} – {x['properties']['place']}" for x in d[:15]]}
from topics import FEEDS, reports, satellites, transport
from fuel import fuel
from places import eonet_points

def run_info(data):
    import os
    info = dict(event=os.getenv('GITHUB_EVENT_NAME','local'), id=os.getenv('GITHUB_RUN_ID',''),
                failed=[k for k,v in data.items() if v.get('error')],
                partial=[k for k,v in data.items() if v.get('partial_error') and not v.get('error')],
                fallback=[k for k,v in data.items() if v.get('fallback')])
    summary = os.getenv('GITHUB_STEP_SUMMARY')
    if summary:
        with open(summary,'a') as out:
            print('## Insamling', info['id'], info['event'], file=out)
            for label,key in [('Fel','failed'),('Delvis','partial'),('Reservkälla','fallback')]:
                print('-',label,'·',', '.join(info[key]) or 'inga',file=out)
    if info['failed'] or info['partial']:
        print('::warning::Ofullständiga moduler ' + ', '.join(info['failed']+info['partial']))
    if len(info['failed']) == len(data):
        raise RuntimeError('Samtliga moduler misslyckades. Behåller föregående arkiv.')
    return info


if __name__ == '__main__':
    old=loads((P/'current.json').read_text()) if (P/'current.json').exists() else {};data={}
    for key,fn in [('weather',weather),('solar',solar),('security',security_extended),('disasters',disasters),('astronomy',astronomy),('environment',environment),('energy',energy),('hydrology',hydrology),('solarwind',solarwind),('economy',economy),('fuel',lambda: fuel(get, previous=old.get('data',{}).get('fuel'))),('climate',climate),('globalhazards',globalhazards),('cyber',cyber),('satellites',lambda: satellites(js)),('transport',lambda: transport(js)),*[(topic,lambda topic=topic: reports(topic,get)) for topic in FEEDS]]:
        try:data[key]={**collect_module(key, fn),'time':now()}
        except Exception as e:data[key]={**old.get('data',{}).get(key,{}),'error':error_label(e)};print('::warning::'+key+' '+error_label(e))
    record={'time':now(),'data':data,'run':run_info(data)};(P/'current.json').write_text(dumps(record));h=loads((P/'history.json').read_text()) if (P/'history.json').exists() else [];snapshot = {k:v for k,v in data.items() if not v.get('error')}
    if 'security' in snapshot:
        snapshot['security'] = {k:v for k,v in snapshot['security'].items() if k not in ('feeds','bulletins')}
    for key in (*FEEDS, 'satellites','transport'):
        if key in snapshot:
            snapshot[key] = {k:v for k,v in snapshot[key].items() if k not in ('entries','items')}
    h.append({'time':record['time'],'data':snapshot,'run':record['run']})
    from daily import archive, compact
    (P/'history.json').write_text(dumps(compact(h)))
    archive(P/'archive', record, h)
