"""Bygger geo/sverige-lan.json ur Natural Earth 1:10m admin 1 (public domain).

Körs manuellt med admin1.geojson i arbetskatalogen; resultatet ligger i git."""
import json,math
d=json.load(open('admin1.geojson'))
S=[f for f in d['features'] if f['properties'].get('adm0_a3')=='SWE']
LON0,LAT0,K,C=10.5,69.4,46,math.cos(math.radians(62))
P=lambda lon,lat:((lon-LON0)*C*K,(LAT0-lat)*K)
def dp(pts,tol):
    if len(pts)<3: return pts
    a,b=pts[0],pts[-1];dx,dy=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dy) or 1e-9
    i,m=0,-1
    for j in range(1,len(pts)-1):
        x,y=pts[j];dd=abs(dy*x-dx*y+b[0]*a[1]-b[1]*a[0])/L if L>1e-9 else math.hypot(x-a[0],y-a[1])
        if dd>m:i,m=j,dd
    if m>tol: return dp(pts[:i+1],tol)[:-1]+dp(pts[i:],tol)
    return [a,b]
out={}
for f in S:
    g=f['geometry'];polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    path='';best=(0,None)
    for poly in polys:
        ring=[P(*c[:2]) for c in poly[0]]
        area=abs(sum(ring[i][0]*ring[i-1][1]-ring[i-1][0]*ring[i][1] for i in range(len(ring))))/2
        if area<1.5: continue
        r=dp(ring,0.35)
        if len(r)<4: continue
        path+='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in r)+'Z'
        if area>best[0]:
            cx=sum(p[0] for p in ring)/len(ring);cy=sum(p[1] for p in ring)/len(ring);best=(area,(round(cx,1),round(cy,1)))
    out[f['properties']['name_sv']]={'d':path,'label':best[1]}
meta={'source':'Natural Earth 1:10m admin 1 (public domain), Sveriges 21 län, förenklad','projection':{'lon0':LON0,'lat0':LAT0,'k':K,'cos':round(C,6),'note':'x=(lon-lon0)*cos*k, y=(lat0-lat)*k'},'viewBox':'0 0 300 660','lan':out}
json.dump(meta,open('sverige-lan.json','w'),ensure_ascii=False,separators=(',',':'))
xs=[float(v) for o in out.values() for v in __import__('re').findall(r'[ML](-?[\d.]+)',o['d'])]
print(len(open('sverige-lan.json').read()),'tecken','x max',max(xs))
