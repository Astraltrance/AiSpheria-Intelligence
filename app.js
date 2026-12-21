const fmt=t=>t&&Number.isFinite(Date.parse(t))?new Intl.DateTimeFormat('sv-SE',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Stockholm'}).format(new Date(t)):'Okänd tid';
const modules={weather:'Väder',solar:'Rymdväder',solarwind:'Solvind',security:'Sveriges lägesbild',disasters:'Jordbävningar',globalhazards:'Globala naturhändelser',astronomy:'Astronomi',climate:'Klimat',energy:'Energi',environment:'Strålning och miljö',geopolitics:'Geopolitik',cyber:'Cybersäkerhet',hydrology:'Hydrologi',health:'Smittspridning',economy:'Ekonomi',fuel:'Drivmedel och olja',satellites:'Satelliter',science:'Vetenskap',transport:'Infrastruktur'};let current={},history=[],active='all',localData={},place=null;try{place=JSON.parse(localStorage.getItem('ais-place')||'null')}catch{};const localIds=['weather','astronomy','environment','hydrology','climate'];const $=id=>document.getElementById(id);function el(tag,text,parent){let e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
let region=''
function regionMenu(sources,card){
  const areas=new Set(sources.filter(f=>['Polisen','SMHI'].includes(f.name))
    .flatMap(f=>(f.entries||[]).map(r=>r.region)).filter(Boolean))
  if(!areas.size){region='';return}
  if(!areas.has(region)) region=''
  const label=el('label','Område för SMHI och Polisen ',card)
  const menu=el('select','',label)
  menu.id='areas'
  el('option','Alla områden',menu).value=''
  for(const area of [...areas].sort((a,b)=>a.localeCompare(b,'sv'))) el('option',area,menu)
  menu.value=region
  menu.onchange=()=>{region=menu.value;redraw();$('areas')?.focus()}
  el('small','Endast områden i urvalet. VMA och poster utan område visas alltid.',card)
}
function sverige(d, card) {
  const age = stamp => Date.now()-Date.parse(stamp)

  function link(parent, text, url) {
    if (!/^https:\/\//i.test(url)) return
    const a=el('a',text,parent)
    a.href=url
    a.target='_blank'
    a.rel='noopener noreferrer'
  }
  const sources=d?.feeds||[]
  const overview=active==='all'
  const stale=!fresh(d?.time)||d?.error
  const threat=d?.threat||{}
  const level=threat.level
  const parent=card
  if(!overview){
    parent.classList.add('sweden')
    card=el('div','',parent)
  }
  const left=card
  const panel=el('section','',card)
  panel.className='threat'
  el('b','Terrorhotnivå i Sverige',panel)
  if(Number.isInteger(level)&&level>=1&&level<=5&&threat.checked) {
    const old=stale||!fresh(threat.checked)
    if(archiveCurrent?.imported) el('small','Importerad kopia · inte kontrollerad online',panel)
    if(old) el('p','Tidigare bedömning · aktuell nivå ej verifierad',panel).className='error'
    const labels=['','Lågt','Begränsat','Förhöjt','Högt','Mycket högt']
    el('strong',level+'/5 · '+labels[level]+' hot',panel)
    const scale=el('div','',panel)
    scale.setAttribute('aria-hidden','true')
    for(let i=1;i<=5;i++) el('span',i,scale).className=i===level?'selected':''
    el('small','Nivån kontrollerad '+fmt(threat.checked)+' · svensk tid',panel)
    link(panel,threat.source.includes('krisinformation.se')?'Säpo via Krisinformation.se':'Säpo · NCT',threat.source)
    const report=threat.report
    const january='https://www.sakerhetspolisen.se/ovriga-sidor/nyheter/nyheter/2026-01-09-fortsatt-forhojd-terrorhotniva-i-allvarligt-sakerhetslage.html'
    if(level===3 && report===january){
      const assessment=el('section','',panel)
      assessment.className='assessment'
      el('b','Varför behöll Säpo nivå 3?',assessment)
      el('small','Säkerhetspolisens beslut · publicerat 9 januari 2026',assessment)
      el('p','Säpo bedömde att det främsta attentatshotet kom från ensamagerande eller små grupper inom våldsbejakande islamism och våldsbejakande högerextremism. Krig, konflikter och propaganda kan snabbt påverka hotet i Sverige.',assessment)
      if(!overview){
        el('p','Säkerhetspolischefen vägde samman NCT:s årsbedömning för 2026 och Säpos löpande bedömningar av attentatshotet. En verklig eller upplevd händelse kan utlösa en avsikt att begå ett attentat.',assessment)
        const extra=el('details','',assessment)
        el('summary','Radikalisering och nätmiljöer',extra)
        el('p','Säpo beskrev hur våldsbejakande islamistiska miljöer i Sverige främst ägnade sig åt radikalisering, rekrytering och finansiering. Inom våldsbejakande högerextremism växte framför allt löst organiserade nätverk på internet.',extra)
        el('p','För vissa individer kan våldet i sig bli viktigare än ideologin. Säpo såg också att personer rörde sig mellan olika våldsbejakande miljöer.',extra)
        const broader=el('details','',assessment)
        el('summary','Sveriges bredare säkerhetsläge',broader)
        el('p','I samma rapport pekade Säpo ut Ryssland som det största hotet mot Sveriges säkerhet och beskrev underrättelseverksamhet, påverkan, teknikanskaffning och risk för sabotage mot stödet till Ukraina. Säpo betonade att man behöver utreda incidenter innan man drar slutsatser om vem som ligger bakom.',broader)
        el('small','Den femgradiga skalan gäller enbart terrorhotet.',broader)
      }
      link(assessment,'Läs Säpos beslut den 9 januari',january)
      el('small','Sammanfattningen gäller januaribeslutet. Kontrolltiden ovan gäller bara nivån.',assessment)
    }else{
      el('p','Motiveringen för den här nivån och rapporten behöver granskas.',panel)
      if(report) link(panel,'Öppna Säpos bedömning via Krisinformation',report)
    }
    if(level===3) {
      const context=el('section','',panel)
      el('b','Vad innebär hotet i Sverige?',context)
      el('p','Nivån gäller hela Sverige. Den anger ingen särskild plats eller tid för ett attentat.',context)
      if(!overview){
        el('p','Brittiska utrikesdepartementet bedömer i sina reseråd att det är sannolikt att terrorister försöker genomföra attentat i Sverige. De kan drabba människor urskillningslöst. Svenska myndigheter har avvärjt flera planerade attentat.',context)
        link(context,'Brittiska reseråd · 1 december 2026','https://www.gov.uk/foreign-travel-advice/sweden/safety-and-security#terrorism-in-sweden')
        el('small','Detta är en separat brittisk bedömning. Säpo fastställer den svenska nivån.',context)
        el('p','Vid ett pågående attentat, fly om du kan, sök skydd och larma 112 när du är i säkerhet.',context)
        link(context,'Krisinformation · råd vid attentat','https://www.krisinformation.se/detta-kan-handa/terrorism/')
      }


      const reason=el('details','',panel)
      reason.className='reason'
      el('summary','Historisk bakgrund · beslutet i maj 2025',reason)
      el('p','När Säpo sänkte nivån den 23 maj 2025 bedömde myndigheterna att våldsbejakande extremister inte längre pekade ut Sverige som ett prioriterat mål. Sverige var fortfarande ett mål bland andra, så hotet kvarstod på en förhöjd nivå.',reason)
      link(reason,'Regeringens förklaring · 23 maj 2025','https://www.regeringen.se/pressmeddelanden/2025/05/sakerhetspolisen-har-beslutat-om-sankt-terrorhotniva/')
    } else {
      link(panel,'Se underlaget hos Säpo och NCT','https://www.sakerhetspolisen.se/verksamheten/nct.html')
    }
  } else {
    el('p',threat.status==='conflict'?'Motstridiga uppgifter om nivån.':'Aktuell nivå kunde inte verifieras.',panel)
    link(panel,'Kontrollera hos Krisinformation.se','https://www.krisinformation.se/detta-kan-handa/terrorism/')
  }
  el('small','Skalan gäller terrorism. Den beskriver inte det militära läget.',panel)
  const failed=[...sources,...(d?.bulletins||[])].filter(f=>f.error).map(f=>f.name||f.agency+' (nyheter)')
  if(stale) el('p','Aktuella uppgifter saknas. Kontrollera originalkällorna.',card).className='error'
  if(failed.length) el('p','Kunde inte läsa '+failed.join(', ')+'.',card).className='error'
  el('small','Senast insamlat '+fmt(d?.time)+' · Svensk tid',card)
  el('p','Uppdateras normalt varje timme. Vid akut fara, ring 112. Följ Sveriges Radio P4 för VMA.',card)
  if(!sources.length) {
    el('p','Detaljerade flöden saknas i den här arkivposten.',card)
    link(card,'Krisinformation.se','https://www.krisinformation.se/')
  }
  if(!overview){card=el('div','',parent);swedenMap(card,sources,false);regionMenu(sources,card)}
  else if(sources.length) swedenMap(card,sources,true)
  for(const f of sources) {
    const box=el('details','',card)
    const rows=(f.entries||[]).filter(r=>overview||!region||!['Polisen','SMHI'].includes(f.name)||!r.region||r.region===region)
    if(f.name==='VMA') box.dataset.stateKey='vma:'+JSON.stringify(rows)
    const old=stale||!fresh(f.checked)
    const label={SMHI:'SMHI · varningar och meddelanden',Polisen:'Polisen · senaste urvalet',VMA:'Viktigt meddelande till allmänheten'}[f.name]||f.name
    const status=f.error?'Hämtfel':old?'Äldre uppgifter':!rows.length?'Inga poster':f.name==='SMHI'?
      [...new Set(rows.map(r=>r.level))].map(l=>l+' · '+rows.filter(r=>r.level===l).length).join('   /   '):rows.length+' poster'
    const summary=el('summary',label,box)
    el('small',status,summary).className=f.error||old?'error':''
    box.open=!!rows.length&&(f.name==='VMA'||(!overview&&f.name==='SMHI'))
    el('small','Kontroll '+fmt(f.checked),box)
    link(box,'Kontrollera hos '+(f.name==='VMA'||f.name==='Krisnyheter'?'Krisinformation.se':f.name),f.source)
    if(f.error||!rows.length) el('p',f.error?'Källan kunde inte läsas.':f.entries?.length?'Inga poster matchar filtret.':'Tomt svar vid kontrollen. Risker kan ändå finnas.',box)
    if(f.name==='Polisen') el('p','Preliminära notiser i urval. Antalet visar inte brottsutvecklingen.',box)
    for(const row of rows) {
      const entry=el('details','',box)
      if(f.name==='VMA') entry.dataset.stateKey='notice:'+JSON.stringify(row)
      entry.open=f.name==='VMA'
      const head=el('summary',[row.level,row.region,row.title].filter(Boolean).join(' · '),entry)
      if(row.time) el('small',fmt(row.time),head)
      if(row.start) el('p','Beräknad period från '+fmt(row.start)+(row.end?' till '+fmt(row.end):' · Sluttid saknas'),entry)
      if(row.end&&age(row.end)>0) el('p','Angiven sluttid har passerat.',entry).className='error'
      if(row.text) el('p',row.text,entry)
      for(const [heading,text] of row.details||[]) {
        el('b',heading,entry)
        el('p',text,entry)
      }
      link(entry,'Läs hos källan',row.url)
    }
  }
  if(overview) {
    const button=el('button','Visa hela lägesbilden',card)
    button.onclick=()=>navigate('security')
    return
  }
  card=left
  el('h3','Myndigheternas nyheter',card)
  for(const f of d?.bulletins||[]) {
    const box=el('details','',card)
    const summary=el('summary',f.agency,box)
    el('small',(f.error?'Hämtfel · ':'Kontroll ')+fmt(f.checked),summary)
    if(f.error&&f.agency==='Säkerhetspolisen'&&threat.report){
      el('p','Nyhetsflödet saknas. Krisinformation hänvisar till följande underlag.',box)
      link(box,'Säpos bedömning av terrorhotnivån',threat.report)
    }
    for(const entry of f.entries||[]) link(box,entry.title,entry.url)
    link(box,'Alla nyheter hos '+f.agency,f.source)
  }
  const background=el('details','',card)
  el('summary','Bakgrund · tidigare bedömningar',background)
  for(const [title,url,desc] of [['Säpo · 9 januari 2026','https://sakerhetspolisen.se/ovriga-sidor/nyheter/nyheter/2026-01-09-fortsatt-forhojd-terrorhotniva-i-allvarligt-sakerhetslage.html','Allvarligt säkerhetsläge; Ryssland bedöms vara det största hotet mot Sverige.'],['NCT · 10 februari 2026','https://www.sakerhetspolisen.se/ovriga-sidor/nyheter/nyheter/2026-02-10-bedomning-av-terrorhotet-2026.html','Årsbedömning av terrorhotet.'],['Försvarsmakten','https://www.forsvarsmakten.se/aktuellt/nyheter/','Officiella militära nyheter – ingen automatisk hotklassning.']]){
    link(background,title,url)
    el('p',desc,background)
  }
  if(!sources.length) for(const item of d?.items||[]) el('p',item,card)
}

function topicEntries(d,a,id){
  const entries=d.entries||[]
  const overview=active==='all'
  if(d.label) el('p',d.label,a).className='publisher'
  for(const row of entries.slice(0,overview?2:entries.length)){
    const section=el('section','',a)
    section.className='story'
    if(row.time) el('small',[row.category,fmt(row.time)].filter(Boolean).join(' · '),section)
    if(row.url&&/^https:\/\//i.test(row.url)){
      const anchor=el('a',row.title,section)
      anchor.href=row.url
      anchor.target='_blank'
      anchor.rel='noopener noreferrer'
      if(id!=='transport') anchor.lang='en'
    }else el('b',row.title,section)
    if(row.text&&!overview) el('p',row.text,section)
  }
  if(overview&&entries.length>2) el('button','Visa alla '+entries.length+' notiser',a).onclick=()=>navigate(id)
}
/* ---- 2.0 · Orbital ritning: ritverktyg ---- */
const NS='http://www.w3.org/2000/svg'
function svgEl(tag,attrs,parent){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs||{}))n.setAttribute(k,v);if(parent)parent.append(n);return n}
function svgText(parent,x,y,text,attrs){const t=svgEl('text',{x,y,...attrs},parent);t.textContent=text;return t}
const num=(v,d=2)=>Number.isFinite(v)?v.toLocaleString('sv-SE',{maximumFractionDigits:d}):'—'
const r1=v=>Math.round(v*10)/10
const TAU=Math.PI*2
const polar=(cx,cy,r,a)=>[r1(cx+r*Math.sin(a)),r1(cy-r*Math.cos(a))]
const clockFmt=new Intl.DateTimeFormat('sv-SE',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Europe/Stockholm'})
const dayFmt=new Intl.DateTimeFormat('sv-SE',{day:'numeric',month:'short',timeZone:'Europe/Stockholm'})
const partsFmt=new Intl.DateTimeFormat('sv-SE',{hour:'numeric',minute:'numeric',hourCycle:'h23',timeZone:'Europe/Stockholm'})
function localHM(t){const p=partsFmt.formatToParts(new Date(t));return [Number(p.find(x=>x.type==='hour').value),Number(p.find(x=>x.type==='minute').value)]}
const clock=t=>clockFmt.format(new Date(t))
const ft=t=>fmt(new Date(t).toISOString())
const day=t=>dayFmt.format(new Date(t)).replace('.','')
const units=['kr/kWh','kr/l','kr/kg','USD/fat','µg/m³','m³/m³','km/h','km/s','cm⁻³','°C','°','hPa','min','mm','km','%','K']
function splitKey(key){
  for(const u of units) if(key.endsWith(' '+u)) return [key.slice(0,-u.length-1),u]
  if(key.endsWith(' timmar')) return [key.slice(0,-7),'h']
  return [key,'']
}
const dataFor=id=>place&&localIds.includes(id)?localData[id]:current[id]
// Egen ort: webbläsarens sparade hämtningar plus Open-Meteos timvärden för senaste veckan (hålls bara i minnet)
const rowsFor=id=>place&&localIds.includes(id)?localHistory():history
/* Timvärden från Open-Meteo (samma modellkälla som insamlingen) fyller timmar utan egen mätning.
   Gäller Heby och egen ort. Hålls bara i minnet och används aldrig där en riktig mätning finns. */
const HEBY={name:'Heby',latitude:59.94,longitude:16.86}
const fillKey=()=>place?placeKey(place):'heby'
let hourlyFill={key:null,rows:[],at:0}
const HOURLY={
  weather:{'Temperatur °C':'temperature_2m','Luftfuktighet %':'relative_humidity_2m','Lufttryck hPa':'surface_pressure','Vind km/h':'wind_speed_10m','Vindriktning °':'wind_direction_10m','Byar km/h':'wind_gusts_10m'},
  hydrology:{'Markfukt m³/m³':'soil_moisture_0_to_1cm','Marktemperatur °C':'soil_temperature_0cm'},
  environment:{'PM10 µg/m³':'pm10','PM2,5 µg/m³':'pm2_5','Europeiskt luftkvalitetsindex':'european_aqi'}
}
function parseHourly(d,ids,now=Date.now()){
  const h=d?.hourly,off=Number(d?.utc_offset_seconds)
  if(!h||!Array.isArray(h.time)||!Number.isFinite(off)) throw Error('Timvärden saknas')
  const rows=[]
  h.time.forEach((stamp,i)=>{
    const t=Date.parse(String(stamp)+':00Z')-off*1000
    if(!Number.isFinite(t)||t>now||t<now-8*86400000) return
    const time=new Date(t).toISOString(),data={}
    for(const id of ids){
      const metrics={}
      for(const [k,v] of Object.entries(HOURLY[id])){const x=h[v]?.[i];if(typeof x==='number'&&Number.isFinite(x)) metrics[k]=x}
      if(Object.keys(metrics).length) data[id]={metrics,time,hourly:true}
    }
    if(Object.keys(data).length) rows.push({time,data})
  })
  return rows
}
async function loadFill(){
  const p=place||HEBY,key=fillKey()
  if(hourlyFill.key===key&&Date.now()-hourlyFill.at<3600000) return
  const base='latitude='+encodeURIComponent(p.latitude)+'&longitude='+encodeURIComponent(p.longitude)+'&timezone=auto&past_days=7&forecast_days=1'
  const vars=ids=>ids.flatMap(id=>Object.values(HOURLY[id])).join(',')
  const jobs=[['https://api.open-meteo.com/v1/forecast?'+base+'&hourly='+vars(['weather','hydrology']),['weather','hydrology']],
    ['https://air-quality-api.open-meteo.com/v1/air-quality?'+base+'&hourly='+vars(['environment']),['environment']]]
  const parts=await Promise.allSettled(jobs.map(async ([url,ids])=>parseHourly(await json(url),ids)))
  if(fillKey()!==key) return
  hourlyFill={key,rows:parts.flatMap(r=>r.status==='fulfilled'?r.value:[]),at:Date.now()}
  redraw()
}
const metric=(id,key)=>{const v=dataFor(id)?.metrics?.[key];return typeof v==='number'&&Number.isFinite(v)?v:null}
// Verkliga mätningar ur historiken. Samma mättid räknas en gång. Timmar utan mätning fylls bara med
// Open-Meteos timvärden (fill:true) i uppehåll mellan riktiga mätningar; utan timvärden blir det lucka.
function series(id,key,days){
  const cutoff=Date.now()-days*86400000,seen=new Map()
  for(const h of rowsFor(id)){
    const d=h.data?.[id],v=d?.metrics?.[key],t=Date.parse(d?.time||h.time)
    if(typeof v==='number'&&Number.isFinite(v)&&Number.isFinite(t)&&t>=cutoff) seen.set(Math.round(t/60000),{t,v})
  }
  const d=dataFor(id),v=d?.metrics?.[key],t=Date.parse(d?.time)
  if(!d?.error&&typeof v==='number'&&Number.isFinite(v)&&Number.isFinite(t)&&t>=cutoff) seen.set(Math.round(t/60000),{t,v})
  const real=[...seen.values()].sort((a,b)=>a.t-b.t)
  if(hourlyFill.key!==fillKey()) return real
  const fill=[]
  for(const h of hourlyFill.rows){
    const x=h.data?.[id]?.metrics?.[key],t=Date.parse(h.time)
    if(typeof x!=='number'||!(t>=cutoff)) continue
    let lo=0,hi=real.length
    while(lo<hi){const m=(lo+hi)>>1;if(real[m].t<t)lo=m+1;else hi=m}
    // Fyll bara i ett uppehåll (mer än 75 min mellan riktiga mätningar) och minst 15 min från dem.
    const a=real[lo-1],b=real[lo]
    if(a&&b&&b.t-a.t<=4500000) continue
    if([a,b].some(p=>p&&Math.abs(p.t-t)<900000)) continue
    fill.push({t,v:x,fill:true})
  }
  return fill.length?real.concat(fill).sort((a,b)=>a.t-b.t):real
}
// Lucka = uppehåll längre än 1,6 gånger normalt mätsteg och minst 90 minuter.
function gapLimit(pts){
  const steps=pts.slice(1).map((p,i)=>p.t-pts[i].t).sort((a,b)=>a-b)
  const median=steps.length?steps[Math.floor(steps.length/2)]:3600000
  return Math.max(median*1.6,5400000)
}
function niceTicks(lo,hi,n){
  const raw=(hi-lo)/n,mag=10**Math.floor(Math.log10(raw)),f=raw/mag
  const step=(f<1.5?1:f<3?2:f<7?5:10)*mag,out=[]
  for(let v=Math.ceil(lo/step)*step;v<=hi+step*1e-9;v+=step) out.push(Math.abs(v)<step*1e-9?0:v)
  return {out,dec:Math.max(0,-Math.floor(Math.log10(step)+1e-9))}
}
let secNo=0,chartId=0
function sec(parent,o){
  const s=el(o.tag||'section','',parent)
  s.className='sec reg'+(o.wide?' wide':'')
  const h=el('div','',s);h.className='sec-h'
  el('div','§'+String(++secNo).padStart(2,'0'),h).className='sec-no'
  const t=el('div','',h);t.className='sec-t'
  if(o.kicker) el('p',o.kicker,t).className='kicker'
  el(o.level||'h2',o.title,t)
  if(o.meta?.length){
    const m=el('div','',h);m.className='sec-m'
    o.meta.forEach((x,i)=>{if(i)m.append(document.createElement('br'));const span=el('span',x.text??x,m);if(x.error)span.className='error'})
  }
  const b=el('div','',s);b.className='sec-b'
  return b
}
function note(parent,text){el('p',text,parent).className='anm'}
function stateMeta(id){
  const d=dataFor(id),state=moduleState(id)
  return [{text:'Status '+state,error:state!=='aktuella'},d?.time?fmt(d.time):'Ingen hämtning']
}
function widthOf(parent){const c=getComputedStyle(parent),w=parent.clientWidth-parseFloat(c.paddingLeft||0)-parseFloat(c.paddingRight||0);return Math.max(220,Math.min(2400,Math.round(w)||320))}

/* Linjediagram med tidsaxel, värdeaxel, luckor och avläsning */
function lineChart(parent,o){
  const pts=o.pts,unit=o.unit||'',dec=o.dec??2
  if(!pts.length){el('p','Ingen mätning i vald period.',parent).className='status';return}
  if(pts.length===1){el('p','1 mätning · '+ft(pts[0].t)+'. Kurvan visas efter nästa mätning.',parent).className='status';return}
  const W=widthOf(parent),H=o.H||(W<520?180:220)
  let lo=Math.min(...pts.map(p=>p.v)),hi=Math.max(...pts.map(p=>p.v))
  const flat=hi===lo
  if(flat){const pad=Math.abs(lo)*0.1||1;lo-=pad;hi+=pad}else{const pad=(hi-lo)*0.12;lo-=pad;hi+=pad}
  const {out:yt,dec:yd}=niceTicks(lo,hi,W<520?3:4)
  lo=Math.min(lo,yt[0]);hi=Math.max(hi,yt.at(-1))
  const yl=yt.map(v=>v.toLocaleString('sv-SE',{minimumFractionDigits:yd,maximumFractionDigits:yd}))
  const L=Math.max(...yl.map(s=>s.length))*7.2+14,R=14,T=22,B=34
  const t0=pts[0].t,t1=pts.at(-1).t
  const X=t=>L+(W-L-R)*(t-t0)/(t1-t0),Y=v=>T+(H-T-B)*(1-(v-lo)/(hi-lo))
  const svg=svgEl('svg',{viewBox:`0 0 ${W} ${H}`,class:'chart',tabindex:0,role:'img',
    'aria-label':(o.label||'Diagram')+'. '+pts.length+' mätningar från '+ft(t0)+' till '+ft(t1)+'. Lägst '+num(Math.min(...pts.map(p=>p.v)),dec)+' och högst '+num(Math.max(...pts.map(p=>p.v)),dec)+' '+unit+'. Piltangenter läser av mätpunkter.'},parent)
  yt.forEach((v,i)=>{svgEl('line',{x1:L,x2:W-R,y1:r1(Y(v)),y2:r1(Y(v)),class:'gl'},svg);svgText(svg,L-8,r1(Y(v)+4),yl[i],{'text-anchor':'end','font-size':11.5})})
  svgEl('line',{x1:L,x2:L,y1:T,y2:H-B,class:'ax'},svg)
  svgEl('line',{x1:L,x2:W-R,y1:H-B,y2:H-B,class:'ax'},svg)
  if(unit&&o.axisUnit!==false) svgText(svg,4,12,unit,{'font-size':11.5})
  // Tidsaxel i svensk tid
  const span=t1-t0,hours=span/3600000
  const step=hours<=8?1:hours<=20?3:hours<=40?6:hours<=24*10?24:hours<=24*45?24*7:24*30
  const ticks=[]
  for(let t=Math.ceil(t0/3600000)*3600000;t<=t1;t+=3600000){
    const [h]=localHM(t)
    if(step<24?h%step===0:h===0) ticks.push(t)
    if(step>=24&&h===0) t+=3600000*20
  }
  let shown=ticks
  if(step>=24){const every=Math.ceil(ticks.length/Math.max(2,Math.floor((W-L-R)/70)));shown=ticks.filter((_,i)=>i%every===0)}
  else{const every=Math.ceil(ticks.length/Math.max(2,Math.floor((W-L-R)/46)));shown=ticks.filter((_,i)=>i%every===0)}
  for(const t of shown){
    const x=r1(X(t))
    svgEl('line',{x1:x,x2:x,y1:H-B,y2:H-B+5,class:'ax'},svg)
    svgText(svg,x,H-B+18,step<24?(localHM(t)[0]===0?day(t):clock(t).slice(0,2)):day(t),{'text-anchor':'middle','font-size':11.5})
  }
  svgText(svg,W-R,H-3,'svensk tid',{'text-anchor':'end','font-size':11})
  // Luckor ritas som luckor
  const limit=gapLimit(pts),segs=[[pts[0]]]
  for(let i=1;i<pts.length;i++){
    if(pts[i].t-pts[i-1].t>limit){
      const a=X(pts[i-1].t),b=X(pts[i].t)
      svgEl('rect',{x:r1(a+2),y:T,width:r1(Math.max(1,b-a-4)),height:H-T-B,class:'gap'},svg)
      if(b-a>44) svgText(svg,r1((a+b)/2),T+14,'lucka',{'text-anchor':'middle','font-size':11.5,class:'sigt mask'})
      segs.push([])
    }
    segs.at(-1).push(pts[i])
  }
  for(const s of segs){
    if(s.length>1){
      const d='M'+s.map(p=>r1(X(p.t))+' '+r1(Y(p.v))).join(' L')
      svgEl('path',{d:d+` L${r1(X(s.at(-1).t))} ${H-B} L${r1(X(s[0].t))} ${H-B} Z`,class:'ar'},svg)
      svgEl('path',{d,class:'ln'},svg)
    }else svgEl('rect',{x:r1(X(s[0].t)-2.5),y:r1(Y(s[0].v)-2.5),width:5,height:5,class:'pt'},svg)
  }
  if(pts.length<=60) for(const p of pts) svgEl('rect',{x:r1(X(p.t)-1.5),y:r1(Y(p.v)-1.5),width:3,height:3,class:'pt'},svg)
  const last=pts.at(-1)
  svgEl('rect',{x:r1(X(last.t)-4),y:r1(Y(last.v)-4),width:8,height:8,class:'ink'},svg)
  svgText(svg,r1(X(last.t)-8),r1(Math.max(T+10,Y(last.v)-10)),num(last.v,dec),{'text-anchor':'end','font-size':12.5,class:'ink mask','font-weight':600})
  if(flat) svgText(svg,L+8,T+12,'oförändrat i perioden',{'font-size':11.5})
  // Avläsning med pekare och tangentbord
  const cross=svgEl('g',{visibility:'hidden'},svg)
  const cl=svgEl('line',{y1:T,y2:H-B,class:'cur'},cross)
  const cc=svgEl('circle',{r:5,class:'sig','stroke-width':1.6},cross)
  const out=el('p','',parent);out.className='readout';out.setAttribute('aria-live','polite')
  let idx=pts.length-1
  const show=i=>{
    idx=Math.max(0,Math.min(pts.length-1,i));const p=pts[idx],x=r1(X(p.t))
    cross.setAttribute('visibility','visible');cl.setAttribute('x1',x);cl.setAttribute('x2',x);cc.setAttribute('cx',x);cc.setAttribute('cy',r1(Y(p.v)))
    out.textContent=ft(p.t)+' · '+num(p.v,dec)+(unit?' '+unit:'')
  }
  const near=e=>{
    const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width
    let best=0;pts.forEach((p,i)=>{if(Math.abs(X(p.t)-x)<Math.abs(X(pts[best].t)-x))best=i});show(best)
  }
  svg.addEventListener('pointermove',near)
  svg.addEventListener('pointerdown',near)
  svg.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){cross.setAttribute('visibility','hidden');out.textContent=''}})
  svg.addEventListener('keydown',e=>{
    const k={ArrowLeft:idx-1,ArrowRight:idx+1,Home:0,End:pts.length-1}[e.key]
    if(k!==undefined){e.preventDefault();show(k)}
  })
  svg.addEventListener('blur',()=>{cross.setAttribute('visibility','hidden')})
  const nFill=pts.filter(p=>p.fill).length
  el('p','Mätningar '+(pts.length-nFill)+(nFill?' + '+nFill+' modellberäknade timvärden':'')+' · '+ft(t0)+' – '+ft(t1)+(segs.length>1?' · '+(segs.length-1)+(segs.length>2?' luckor':' lucka'):''),parent).className='hint'
}

/* Kompakt trendlinje för databladet */
function spark(parent,pts,dec){
  // Ritbredd = cellens verkliga bredd, så att texten behåller sin storlek på breda skärmar
  const svg=svgEl('svg',{'aria-hidden':'true',class:'chart'},parent),H=46
  const W=Math.max(160,Math.min(1200,Math.round(svg.getBoundingClientRect().width)||240))
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`)
  svgEl('line',{x1:4,x2:W-4,y1:H-12,y2:H-12,class:'ax'},svg)
  if(pts.length<2){svgText(svg,4,H-18,pts.length?'1 mätning – kurva efter nästa':'Ingen historik',{'font-size':12});return}
  const lo=Math.min(...pts.map(p=>p.v)),hi=Math.max(...pts.map(p=>p.v)),t0=pts[0].t,t1=pts.at(-1).t
  const X=t=>6+(W-14)*(t-t0)/(t1-t0),Y=v=>hi===lo?H-22:H-16-(v-lo)/(hi-lo)*(H-30)
  const limit=gapLimit(pts);let d=''
  pts.forEach((p,i)=>{
    if(i&&p.t-pts[i-1].t>limit) svgEl('line',{x1:r1(X(pts[i-1].t)),y1:r1(Y(pts[i-1].v)),x2:r1(X(p.t)),y2:r1(Y(p.v)),class:'sig','stroke-dasharray':'2 3'},svg)
    d+=(i&&p.t-pts[i-1].t<=limit?' L':' M')+r1(X(p.t))+' '+r1(Y(p.v))
  })
  svgEl('path',{d,class:'ln','stroke-width':1.6},svg)
  const e=pts.at(-1);svgEl('rect',{x:r1(X(e.t)-3),y:r1(Y(e.v)-3),width:6,height:6,class:'ink'},svg)
  const hours=(Date.now()-t0)/3600000
  svgText(svg,4,H-1,hours<48?'−'+Math.round(hours)+' h':'−'+Math.round(hours/24)+' d',{'font-size':12})
  svgText(svg,W-4,H-1,fresh(new Date(e.t).toISOString())?'nu':clock(e.t),{'font-size':12,'text-anchor':'end'})
  if(hi!==lo){const iM=pts.findIndex(p=>p.v===hi),x=X(pts[iM].t);svgText(svg,x>W/2?x-4:x+4,10,'max '+num(hi,dec),{'font-size':12,'text-anchor':x>W/2?'end':'start'})}
}

/* §01 Temperatur som urtavla över senaste dygnet */
function dial(parent,pts,cur){
  parent.classList.add('cq')
  const C=300,R0=112,RT=226,now=Date.now(),start=now-86400000
  const svg=svgEl('svg',{viewBox:'-34 -34 668 668',class:'chart dial',role:'img',
    'aria-label':'Temperatur senaste dygnet som urtavla med midnatt överst. '+(pts.length?pts.length+' mätningar, lägst '+num(Math.min(...pts.map(p=>p.v)),1)+' och högst '+num(Math.max(...pts.map(p=>p.v)),1)+' grader.':'Inga mätningar.')},parent)
  const ang=t=>{const [h,m]=localHM(t);return (h+m/60)/24*TAU}
  const vals=pts.map(p=>p.v).concat(Number.isFinite(cur)?[cur]:[])
  let lo=vals.length?Math.min(...vals):-1,hi=vals.length?Math.max(...vals):1
  if(hi-lo<2){const m=(hi+lo)/2;lo=m-1;hi=m+1}
  const {out:rt}=niceTicks(lo,hi,4);lo=Math.min(lo,rt[0]);hi=Math.max(hi,rt.at(-1))
  const R=v=>R0+(v-lo)/(hi-lo)*(RT-R0)
  svgEl('circle',{cx:C,cy:C,r:318,fill:'none',class:'gl'},svg)
  svgEl('line',{x1:C,x2:C,y1:74,y2:526,class:'gl'},svg);svgEl('line',{x1:74,x2:526,y1:C,y2:C,class:'gl'},svg)
  svgEl('circle',{cx:C,cy:C,r:RT+22,fill:'none',class:'ax'},svg)
  for(const v of rt){
    svgEl('circle',{cx:C,cy:C,r:r1(R(v)),fill:'none',class:v===0?'cur':'gl'},svg)
    svgText(svg,C+6,r1(C+R(v)+4),(v>0?'+':'')+num(v,1)+'°',{'font-size':14.5,class:'tv mask'})
  }
  for(let i=0;i<96;i++){
    const a=i/96*TAU,L=i%4===0?(i%24===0?16:10):5,p=polar(C,C,RT+22,a),q=polar(C,C,RT+22+L,a)
    svgEl('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],class:i%4===0?'ax':'gl'},svg)
  }
  for(let h=0;h<24;h++){
    const p=polar(C,C,266,h/24*TAU),major=h%6===0
    svgText(svg,p[0],p[1]+5,String(h).padStart(2,'0'),{'text-anchor':'middle','font-size':major?18:15.5,'font-weight':major?600:400,class:(h%3?'dl dl-m':'dl')+(major?' ink':'')})
  }
  // Saknade delar av dygnet = luckor
  const inside=pts.filter(p=>p.t>=start)
  const gaps=[],limit=inside.length>1?gapLimit(inside):5400000
  if(!inside.length) gaps.push([start,now])
  else{
    if(inside[0].t-start>limit) gaps.push([start,inside[0].t])
    inside.slice(1).forEach((p,i)=>{if(p.t-inside[i].t>limit) gaps.push([inside[i].t,p.t])})
    if(now-inside.at(-1).t>limit) gaps.push([inside.at(-1).t,now])
  }
  for(const [a,b] of gaps){
    const a0=ang(a),a1=a0+Math.min(TAU-1e-3,(b-a)/86400000*TAU)
    // Ritas i delar om högst en halv varvs båge, så att ett helt tomt dygn också syns
    const n=Math.ceil((a1-a0)/Math.PI)
    for(let k=0;k<n;k++){
      const s0=a0+(a1-a0)*k/n,s1=a0+(a1-a0)*(k+1)/n
      const p1=polar(C,C,RT,s0),p2=polar(C,C,RT,s1),p3=polar(C,C,R0,s1),p4=polar(C,C,R0,s0)
      svgEl('path',{d:`M${p1} A${RT} ${RT} 0 0 1 ${p2} L${p3} A${R0} ${R0} 0 0 0 ${p4} Z`,class:'gap'},svg)
    }
    if(b-a>7200000){const m=polar(C,C,(R0+RT)/2,(a0+a1)/2);svgText(svg,m[0],m[1]+4,'LUCKA',{'text-anchor':'middle','font-size':15,'font-weight':600,class:'sigt mask d-small'})}
  }
  // Kurvan, bruten vid luckor
  let d=''
  inside.forEach((p,i)=>{const q=polar(C,C,R(p.v),ang(p.t));d+=(i&&p.t-inside[i-1].t<=limit?' L':' M')+q.join(' ')})
  if(d) svgEl('path',{d,class:'ln','stroke-width':2.6},svg)
  for(const p of inside){const q=polar(C,C,R(p.v),ang(p.t));svgEl('rect',{x:q[0]-2,y:q[1]-2,width:4,height:4,class:'pt'},svg)}
  // Nu-visare
  const na=ang(now),n1=polar(C,C,R0-8,na),n2=polar(C,C,RT+34,na),nt=polar(C,C,RT+58,na)
  svgEl('line',{x1:n1[0],y1:n1[1],x2:n2[0],y2:n2[1],class:'sig','stroke-width':2},svg)
  svgText(svg,nt[0],nt[1]+5,'NU '+clock(now),{'text-anchor':'middle','font-size':15,'font-weight':600,class:'sigt mask d-small'})
  svgEl('circle',{cx:C,cy:C,r:92,class:'ax',fill:'var(--panel)'},svg)
  svgText(svg,C,262,'SENASTE',{'text-anchor':'middle','font-size':14,'letter-spacing':2,class:'d-small'})
  svgText(svg,C,310,Number.isFinite(cur)?(cur>0?'+':'')+num(cur,1)+' °C':'saknas',{'text-anchor':'middle','font-size':34,'font-weight':600,class:'ink pop d-read'})
}

/* Vind som symmetrisk cell: bara styrka, ingen riktning */
const COMPASS=['N','NNO','NO','ONO','Ö','OSO','SO','SSO','S','SSV','SV','VSV','V','VNV','NV','NNV']
const compass=d=>COMPASS[Math.round(((d%360)+360)%360/22.5)%16]
/* Vind: cell med verklig radie (styrka), streckad ring för byar, visare från det håll vinden kommer och
   vindros med senaste dygnets riktningar. Saknas riktningen ritas ingen visare. */
function windCell(parent,v,o={}){
  parent.classList.add('cq')
  if(!Number.isFinite(v)){el('p','Vindstyrka saknas.',parent).className='status';return}
  const dir=Number.isFinite(o.dir)?o.dir:null,gust=Number.isFinite(o.gust)&&o.gust>v?o.gust:null
  const top=Math.max(20,Math.ceil(Math.max(v,gust||0)/5)*5),K=140/top,C=210,rings=[1,2,3,4].map(i=>top/4*i)
  const aria='Vind '+num(v,1)+' kilometer i timmen'+(gust?', byar '+num(gust,1):'')+(dir!=null?', från '+compass(dir)+' ('+num(dir,0)+' grader)':', riktning saknas')+'. Cellens radie är vindstyrkan.'+(o.dirs?.length?' Vindrosen visar senaste dygnets riktningar.':'')
  const svg=svgEl('svg',{viewBox:'0 0 420 470',class:'chart wind',role:'img','aria-label':aria},parent)
  svgEl('circle',{cx:C,cy:C,r:156,class:'ax'},svg)
  // Vindros: andel av senaste dygnets mätningar per sektor (16 sektorer)
  const dirs=(o.dirs||[]).filter(Number.isFinite)
  if(dirs.length){
    const n=Array(16).fill(0);for(const d of dirs) n[Math.round(((d%360)+360)%360/22.5)%16]++
    const most=Math.max(...n)
    n.forEach((c,k)=>{if(!c)return;const a0=(k*22.5-9)*Math.PI/180,a1=(k*22.5+9)*Math.PI/180,r0=158,r2=r0+r1(16*c/most)
      const p=[polar(C,C,r0,a0),polar(C,C,r2,a0),polar(C,C,r2,a1),polar(C,C,r0,a1)]
      svgEl('path',{d:`M${p[0]} L${p[1]} A${r2} ${r2} 0 0 1 ${p[2]} L${p[3]} A${r0} ${r0} 0 0 0 ${p[0]} Z`,fill:'var(--ink2)','fill-opacity':(0.25+0.55*c/most).toFixed(2)},svg)})
  }
  for(const [t,a] of [['N',0],['Ö',90],['S',180],['V',270]]){const p=polar(C,C,186,a*Math.PI/180);svgText(svg,p[0],p[1]+6,t,{'text-anchor':'middle','font-size':16,'font-weight':600,class:'ink mask'})}
  svgEl('line',{x1:40,x2:380,y1:C,y2:C,class:'gl'},svg);svgEl('line',{x1:C,x2:C,y1:40,y2:380,class:'gl'},svg)
  for(const r of rings) svgEl('circle',{cx:C,cy:C,r:r1(r*K),fill:'none',class:'ax'},svg)
  if(gust){const rg=r1(gust*K);svgEl('circle',{cx:C,cy:C,r:rg,fill:'none',class:'sig','stroke-width':1.4,'stroke-dasharray':'6 5'},svg)
    const p=polar(C,C,rg,Math.PI*0.75);svgText(svg,p[0]+6,p[1]+14,'byar '+num(gust,1),{'font-size':12.5,'font-weight':600,class:'sigt mask'})}
  const g=svgEl('g',{class:'grow'},svg),R=v*K
  for(let i=0;i<36;i++){const p=polar(C,C,R+5,i/36*TAU),q=polar(C,C,R+15,i/36*TAU);svgEl('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:'var(--ink2)','stroke-width':1.2},g)}
  svgEl('circle',{cx:C,cy:C,r:r1(R),fill:'var(--fill)',stroke:'var(--ink)','stroke-width':2.2},g)
  if(dir!=null){
    // Visaren pekar från det väderstreck vinden kommer ifrån in mot cellen
    const a=dir*Math.PI/180,p=polar(C,C,150,a),q=polar(C,C,R+22,a)
    svgEl('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:'var(--signal)','stroke-width':3,'marker-end':'url(#arr)'},svg)
    svgEl('circle',{cx:p[0],cy:p[1],r:5,fill:'var(--signal)'},svg)
  }
  svgText(svg,C,214,num(v,1),{'text-anchor':'middle','font-size':30,'font-weight':600,class:'ink mask pop w-big'})
  svgText(svg,C,234,'km/h',{'text-anchor':'middle','font-size':12,class:'mask'})
  svgText(svg,C,116,dir!=null?'FRÅN '+compass(dir)+' · '+num(dir,0)+'°':'RIKTNING SAKNAS',{'text-anchor':'middle','font-size':13,'font-weight':600,class:(dir!=null?'ink':'sigt')+' mask'})
  const ex=r1(C+R)
  svgEl('line',{x1:C,x2:C,y1:C+6,y2:446,class:'cur'},svg);svgEl('line',{x1:ex,x2:ex,y1:C+6,y2:432,class:'cur'},svg)
  svgEl('line',{x1:C+2,x2:ex-2,y1:424,y2:424,stroke:'var(--ink)','marker-start':'url(#arr)','marker-end':'url(#arr)'},svg)
  svgText(svg,r1(C+R/2),416,'R = '+num(v,1),{'text-anchor':'middle','font-size':12.5,'font-weight':600,class:'ink mask'})
  svgEl('line',{x1:C,x2:C+140,y1:446,y2:446,class:'ax'},svg)
  for(const r of [0,...rings]){const x=r1(C+r*K);svgEl('line',{x1:x,x2:x,y1:440,y2:446,class:'ax'},svg);svgText(svg,x,461,num(r,0),{'text-anchor':'middle','font-size':11.5})}
  svgText(svg,C+150,450,'km/h',{'font-size':11.5})
}
const windOpts=id=>({dir:metric(id,'Vindriktning °'),gust:metric(id,'Byar km/h'),dirs:series(id,'Vindriktning °',1).map(p=>p.v)})

/* Skala med lika breda band (Kp, luftkvalitet) */
const bandIndex=(bands,v)=>{const i=bands.findIndex(([a,b])=>v<b);return i<0?bands.length-1:i}
function bandScale(parent,o){
  const W=widthOf(parent),H=o.labels&&W>=560?92:66,L=8,Rm=8,bw=(W-L-Rm)/o.bands.length
  const svg=svgEl('svg',{viewBox:`0 0 ${W} ${H}`,class:'chart',role:'img','aria-label':o.aria},parent)
  const pos=v=>{let i=o.bands.findIndex(([a,b])=>v<b);if(i<0)i=o.bands.length-1;const [a,b]=o.bands[i];return L+bw*(i+Math.min(1,Math.max(0,(v-a)/(b-a))))}
  o.bands.forEach(([a,b],i)=>{
    const x=r1(L+bw*i)
    svgEl('rect',{x,y:22,width:r1(bw),height:22,fill:'var(--ink)','fill-opacity':(0.05+0.4*i/(o.bands.length-1)).toFixed(2),stroke:'var(--line)'},svg)
    svgText(svg,x,58,num(a,1),{'font-size':11.5,'text-anchor':i?'middle':'start'})
    if(o.labels&&W>=560) svgText(svg,r1(x+bw/2),80,o.labels[i],{'font-size':11.5,'text-anchor':'middle',class:Number.isFinite(o.value)&&i===bandIndex(o.bands,o.value)?'ink':''})
  })
  if(o.limit!=null){const x=r1(pos(o.limit));svgEl('line',{x1:x,x2:x,y1:10,y2:48,class:'sig','stroke-dasharray':'4 3','stroke-width':1.4},svg);svgText(svg,x+4,14,o.limitLabel,{'font-size':11.5,class:'sigt'})}
  if(Number.isFinite(o.value)){
    const x=r1(pos(o.value))
    svgEl('rect',{x:L,y:22,width:r1(Math.max(2,x-L)),height:22,fill:'none',stroke:'var(--ink)','stroke-width':2},svg)
    svgEl('path',{d:`M${x-6} 12 L${x+6} 12 L${x} 21 Z`,class:'ink'},svg)
    svgText(svg,o.limit!=null&&Math.abs(x-pos(o.limit))<80?x-8:x+10,14,num(o.value,2),{'font-size':12.5,'font-weight':600,class:'ink',...(o.limit!=null&&Math.abs(x-pos(o.limit))<80?{'text-anchor':'end'}:{})})
  }
}
/* Linjal för ett värde mellan två gränser (luftfuktighet, lufttryck, elpris) */
function ruler(parent,o){
  const W=widthOf(parent),H=58,L=10,R=14,X=v=>L+(W-L-R)*(v-o.min)/(o.max-o.min)
  const svg=svgEl('svg',{viewBox:`0 0 ${W} ${H}`,class:'chart',role:'img','aria-label':o.aria},parent)
  svgEl('line',{x1:L,x2:W-R,y1:30,y2:30,class:'ax','stroke-width':1.4},svg)
  const {out}=niceTicks(o.min,o.max,W<420?4:8)
  for(const v of out){const x=r1(X(v));svgEl('line',{x1:x,x2:x,y1:24,y2:30,class:'ax'},svg);svgText(svg,x,48,num(v,2),{'font-size':11.5,'text-anchor':'middle'})}
  if(o.range){const a=r1(X(o.range[0])),b=r1(X(o.range[1]));svgEl('rect',{x:a,y:27,width:r1(Math.max(2,b-a)),height:6,class:'ink','fill-opacity':.35},svg)}
  if(o.ref!=null){const x=r1(X(o.ref));svgEl('line',{x1:x,x2:x,y1:14,y2:36,class:'cur'},svg);svgText(svg,x+4,12,o.refLabel,{'font-size':11.5})}
  if(Number.isFinite(o.value)){const x=r1(X(Math.min(o.max,Math.max(o.min,o.value))));svgEl('line',{x1:L,x2:x,y1:30,y2:30,stroke:'var(--ink)','stroke-width':3},svg);svgEl('path',{d:`M${x-6} 16 L${x+6} 16 L${x} 25 Z`,class:'ink'},svg)}
}
/* Dagsljus som band på en 24-timmarsaxel, från soluppgång och solnedgång */
function daylight(parent,items){
  const find=label=>{const m=(items||[]).map(String).find(s=>s.startsWith(label))?.match(/(\d{1,2}):(\d{2})/);return m?Number(m[1])+Number(m[2])/60:null}
  const up=find('Soluppgång'),down=find('Solnedgång')
  if(up==null||down==null||down<=up) return
  const W=widthOf(parent),H=60,L=10,R=14,X=h=>L+(W-L-R)*h/24
  const svg=svgEl('svg',{viewBox:`0 0 ${W} ${H}`,class:'chart',role:'img','aria-label':'Dagsljus från soluppgång till solnedgång på en dygnsaxel i lokal tid'},parent)
  svgEl('line',{x1:L,x2:W-R,y1:40,y2:40,class:'ax'},svg)
  svgEl('rect',{x:r1(X(up)),y:28,width:r1(X(down)-X(up)),height:10,class:'ink'},svg)
  svgEl('line',{x1:r1(X(up)),x2:r1(X(down)),y1:16,y2:16,stroke:'var(--ink)','marker-start':'url(#arr)','marker-end':'url(#arr)'},svg)
  for(const h of [0,6,12,18,24]) svgText(svg,r1(X(h)),56,String(h).padStart(2,'0'),{'font-size':11.5,'text-anchor':h===0?'start':h===24?'end':'middle'})
  const hm=h=>String(Math.floor(h)).padStart(2,'0')+':'+String(Math.round(h%1*60)).padStart(2,'0')
  svgText(svg,r1(X(up)-6),12,hm(up),{'font-size':11.5,'text-anchor':'end'});svgText(svg,r1(X(down)+6),12,hm(down),{'font-size':11.5})
}

/* Kustlinjer (Natural Earth) för jordglob och platt karta */
let land=null,landState='väntar'
async function loadLand(){
  if(landState!=='väntar') return
  landState='hämtas'
  try{
    const r=await fetch('geo/land-110m.json');if(!r.ok) throw Error()
    const j=await r.json();if(typeof j.path!=='string'||!/^[MLZ0-9 .\-]+$/.test(j.path)) throw Error()
    land=j.path;landState='klar'
  }catch{landState='fel'}
  redraw()
}
window.addEventListener('online',()=>{if(landState==='fel') landState='väntar'})
/* ---- Ikoner i ritningsstil (steg 5): 24-rutnät, linje 1,5, raka ändar och hörn, ingen fyllning.
   Färgen följer texten. Signalfärgen används bara för status. ---- */
const ICONS={
  all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  security:'M12 2.5L20 5.5V11c0 5-3.4 8.6-8 10.5C7.4 19.6 4 16 4 11V5.5ZM8.5 10h7M8.5 13.5h7',
  geopolitics:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M3 12h18M12 3c-3 3.2-3 14.8 0 18M12 3c3 3.2 3 14.8 0 18',
  cyber:'M5 11h14v10H5zM8 11V7.5a4 4 0 0 1 8 0V11M12 15v2.5',
  transport:'M7.5 21L10.5 3M16.5 21L13.5 3M12 6.5v2M12 11.5v2.5M12 17.5v3',
  health:'M7.5 12a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M12 3v4.5M12 16.5V21M3 12h4.5M16.5 12H21M5.6 5.6l3.2 3.2M15.2 15.2l3.2 3.2M5.6 18.4l3.2-3.2M15.2 8.8l3.2-3.2',
  economy:'M3 21h18M6 21v-5M11 21v-8M16 21v-6M3 10l6-4 5 3 7-5.5M17 3.5h4v4',
  fuel:'M4 21V4h9v17M2.5 21h12M6.5 7h4v4h-4zM13 9h3l2 2v7a1.5 1.5 0 0 0 3 0V8l-3-3',
  energy:'M13 2L5 13.5h6l-1 8.5 8-12h-6z',
  weather:'M8 2.5v2M2.5 8h2M4.2 4.2l1.4 1.4M11.8 4.2l-1.4 1.4M5.2 9.8a3 3 0 0 1 5.6-2.6M7 20h10a4 4 0 0 0 0-8 5 5 0 0 0-9.6 1.6A3.2 3.2 0 0 0 7 20z',
  climate:'M10 14.5V4a2 2 0 0 1 4 0v10.5a4 4 0 1 1-4 0zM12 9v7.5M16.5 5h3M16.5 8.5h3M16.5 12h3',
  environment:'M3 8h10.5a2.5 2.5 0 1 0-2.5-2.5M3 12h15.5a2.5 2.5 0 1 1-2.5 2.5M3 16h7.5a2.5 2.5 0 1 1-2.5 2.5',
  hydrology:'M12 3c-3.5 4.5-6 7.6-6 11a6 6 0 0 0 12 0c0-3.4-2.5-6.5-6-11zM8.5 15.5c1.2 1 2.3 1 3.5 0s2.3-1 3.5 0',
  disasters:'M2 12h4l2-6 3 13 3-10 2 5 2-2h4',
  globalhazards:'M2.5 21l6.5-10h6l6.5 10zM9 11l1.5 2 1.5-2 1.5 2 1.5-2M11 7.5c0-2 2-2 2-4.5M14.5 7c0-1.5 1.5-1.5 1.5-3.5',
  astronomy:'M14 4.5a8 8 0 1 0 5.5 12.6A7 7 0 0 1 14 4.5zM18.5 2.5v4.5M16.25 4.75h4.5',
  solar:'M9.5 12a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M2.5 12c0-3 4.3-5.5 9.5-5.5s9.5 2.5 9.5 5.5M2.5 12c0 3 4.3 5.5 9.5 5.5s9.5-2.5 9.5-5.5M5.5 12c0-1.6 2.9-3 6.5-3M18.5 12c0 1.6-2.9 3-6.5 3',
  solarwind:'M3 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M11.5 7h8M11.5 12h10M11.5 17h8M17.5 5l2 2-2 2M17.5 15l2 2-2 2',
  satellites:'M9 12l3-3 3 3-3 3zM3 6l3-3 4.5 4.5-3 3zM13.5 16.5l3-3L21 18l-3 3zM15.5 6.5a2.5 2.5 0 0 1 2 2M16 3a6 6 0 0 1 5 5',
  science:'M9 3h6M10 3v6l-5.5 10a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7.2 15h9.6',
  theme:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 3v18M12 7.5l4.5-3M12 12l7-5M12 16.5l8-5.5M12 21l6.5-4.5',
  motion:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M10 8.5v7l6-3.5z',
  settings:'M4 6h16M4 12h16M4 18h16M7 4h2v4H7zM14 10h2v4h-2zM9 16h2v4H9z',
  history:'M4 12a8 8 0 1 0 2.3-5.7M4 3.5v3.8h3.8M12 8v4.5l3 2',
  menu:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 17.5h7',
  charts:'M3 3v18h18M7 15l4-4.5 3 3L20 7M17 7h3v3'
}
function icon(parent,key,first){
  if(!ICONS[key]) return null
  const s=svgEl('svg',{viewBox:'0 0 24 24',class:'ico','aria-hidden':'true',focusable:'false'})
  svgEl('path',{d:ICONS[key]},s)
  first?parent.prepend(s):parent.append(s)
  return s
}
/* ---- Sverigekarta för SMHI och Polisen (steg 4b) ----
   Länen (Natural Earth, förenklade) skrafferas efter SMHI:s högsta nivå i länet.
   Polisens händelser ritas med Polisens egna koordinater, annars vid länets mittpunkt.
   Klick på ett län filtrerar listorna nedan via samma områdesval som menyn. */
const SWMAP={layers:{smhi:true,polis:true},sel:null}
let lan=null,lanState='väntar'
async function loadLan(){
  if(lanState!=='väntar') return
  lanState='hämtas'
  try{
    const r=await fetch('geo/sverige-lan.json');if(!r.ok) throw Error()
    const j=await r.json(),p=j?.projection
    if(!object(j?.lan)||!Object.keys(j.lan).length||![p?.lon0,p?.lat0,p?.k,p?.cos].every(Number.isFinite)) throw Error()
    for(const v of Object.values(j.lan))
      if(typeof v?.d!=='string'||!/^[MLZ0-9 .\-]+$/.test(v.d)||!Array.isArray(v.label)||!v.label.every(Number.isFinite)) throw Error()
    lan=j;lanState='klar'
  }catch{lanState='fel'}
  redraw()
}
window.addEventListener('online',()=>{if(lanState==='fel') lanState='väntar'})
const SMHI_RANK={MESSAGE:1,YELLOW:2,ORANGE:3,RED:4}
const SMHI_CLASS=['','m','y','o','r']
function swedenMap(card,sources,overview){
  const box=el('section','',card)
  box.className='swmap'
  if(!lan){
    if(lanState==='väntar') loadLan()
    el('p',lanState==='fel'?'Sverigekartan kunde inte laddas. Listorna nedan gäller.':'Sverigekartan laddas …',box).className=lanState==='fel'?'error':''
    return
  }
  const feed=name=>sources.find(f=>f.name===name)
  const smhi=(feed('SMHI')?.entries||[]).filter(r=>typeof r.region==='string')
  const polis=(feed('Polisen')?.entries||[]).filter(r=>typeof r.title==='string')
  const level={}
  for(const r of smhi) level[r.region]=Math.max(level[r.region]||0,SMHI_RANK[r.code]||1)
  const P=lan.projection
  const at=(lon,lat)=>[r1((lon-P.lon0)*P.cos*P.k),r1((P.lat0-lat)*P.k)]
  // Polisens koordinater gäller oftast länet. Händelser på samma punkt sprids i ringar om sex.
  const used={},points=[]
  for(const r of polis){
    const base=Number.isFinite(r.lat)&&Number.isFinite(r.lon)?at(r.lon,r.lat):lan.lan[r.region]?.label
    if(!base) continue
    const key=base.join(','),n=used[key]=(used[key]||0)+1
    points.push({r,xy:n===1?base:polar(base[0],base[1],7*Math.ceil((n-1)/6),(n-1)%6*TAU/6)})
  }
  if(!polis.includes(SWMAP.sel)) SWMAP.sel=null
  const head=el('div','',box)
  head.className='swbar'
  const name=!overview&&region&&lan.lan[region]?region:''
  el('span',name||'Hela Sverige · '+Object.keys(lan.lan).length+' län',head).className='kicker'
  const tools=el('div','',head)
  if(name){const all=el('button','Visa hela Sverige',tools);all.onclick=()=>{region='';redraw()}}
  for(const [key,label,n] of [['smhi','SMHI',smhi.length],['polis','Polisen',polis.length]]){
    const b=el('button',label+' '+n,tools)
    b.className='swlayer'
    b.setAttribute('aria-pressed',SWMAP.layers[key])
    b.onclick=()=>{SWMAP.layers[key]=!SWMAP.layers[key];redraw()}
  }
  const svg=svgEl('svg',{viewBox:'-10 -10 320 680',class:'swsvg',role:'img',
    'aria-label':'Sverigekarta: '+Object.keys(level).length+' län med SMHI-varning eller meddelande, '+points.length+' polishändelser'},box)
  const defs=svgEl('defs',{},svg)
  for(const [id,size,w] of [['swpm',8,.8],['swpy',5,1.2],['swpo',3.5,1.8]]){
    const p=svgEl('pattern',{id,width:size,height:size,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'},defs)
    svgEl('line',{x1:0,y1:0,x2:0,y2:size,'stroke-width':w,class:'swhatch '+id},p)
  }
  const active=new Set([...smhi,...polis].map(r=>r.region))
  for(const [lname,v] of Object.entries(lan.lan)){
    const cls=['swl']
    if(SWMAP.layers.smhi&&level[lname]) cls.push('lv'+SMHI_CLASS[level[lname]])
    if(name===lname) cls.push('sel')
    if(name&&name!==lname) cls.push('dim')
    const path=svgEl('path',{d:v.d,class:cls.join(' ')},svg)
    svgEl('title',{},path).textContent=lname+(level[lname]?' · SMHI: '+smhi.filter(r=>r.region===lname).map(r=>r.level).filter((x,i,a)=>a.indexOf(x)===i).join(', '):'')
    if(active.has(lname)){
      path.classList.add('click')
      path.onclick=()=>{region=region===lname?'':lname;SWMAP.sel=null;if(overview) navigate('security');else redraw()}
    }
  }
  if(SWMAP.layers.polis){
    // Större träffytor i ett eget lager under punkterna: en synlig punkt vinner alltid över grannens träffyta.
    const hits=svgEl('g',{class:'swhits','aria-hidden':'true'},svg)
    for(const {r,xy:[x,y]} of points){
      const pick=()=>{SWMAP.sel=SWMAP.sel===r?null:r;redraw()}
      svgEl('circle',{cx:x,cy:y,r:11,class:'hit'},hits).onclick=pick
      const g=svgEl('g',{class:'swdot'+(r===SWMAP.sel?' sel':'')+(name&&r.region!==name?' dim':''),tabindex:0,role:'button',
        'aria-label':'Polisen: '+r.title},svg)
      svgEl('circle',{cx:x,cy:y,r:r===SWMAP.sel?6:4.5},g)
      g.onclick=pick
      g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}}
    }
  }
  const legend=el('div','',box)
  legend.className='swlegend'
  for(const [c,label] of [['','Ingen varning'],['lvm','Meddelande'],['lvy','Gul varning'],['lvo','Orange varning'],['lvr','Röd varning']]){
    const item=el('span','',legend)
    const s=svgEl('svg',{width:22,height:14,viewBox:'0 0 22 14','aria-hidden':'true'},item)
    svgEl('rect',{x:1,y:1,width:20,height:12,class:'swl '+c},s)
    item.append(label)
  }
  const dot=el('span','',legend)
  const s=svgEl('svg',{width:22,height:14,viewBox:'0 0 22 14','aria-hidden':'true'},dot)
  svgEl('circle',{cx:11,cy:7,r:4.5,class:'swkey'},s)
  dot.append('Polisen, händelse')
  for(const n of ['SMHI','Polisen']) if(feed(n)?.error) el('p',n+' kunde inte läsas. Kartan visar inte '+(n==='SMHI'?'varningar':'händelser')+' från källan.',box).className='error'
  const missing=polis.length-points.length
  if(missing>0) el('small',missing+' polishändelser saknar plats och visas bara i listan.',box)
  if(SWMAP.sel){
    const r=SWMAP.sel,det=el('div','',box)
    det.className='swdet'
    el('span','Vald · Polisen · händelse',det).className='kicker'
    el('b',r.title,det)
    el('small',[fmt(r.time),r.region].filter(Boolean).join(' · '),det)
    if(r.text) el('p',r.text,det)
    if(typeof r.url==='string'&&/^https:\/\//i.test(r.url)){const a=el('a','Läs hos Polisen',det);a.href=r.url;a.target='_blank';a.rel='noopener noreferrer'}
  }
  el('small','Länsgränser: Natural Earth (public domain), förenklade. Polisens position gäller oftast länet, inte orten. Händelser på samma plats sprids runt punkten, och händelser utan position placeras vid länets mitt.',box)
}
/* ---- Jordglob med platslager (steg 4). Globen visas först, platt karta som alternativ. ----
   Lager: jordbävningar (USGS), naturhändelser (NASA EONET) och ISS (Where the ISS at?).
   Ortografisk projektion i SVG, kustlinjer som linjer i ritningsstil. Ingen yttre kod. */
const GLOBE={lon:null,lat:20,sel:null,layers:{quakes:true,eonet:true,iss:true},
  view:(()=>{try{return localStorage.getItem('ais-globe-view')==='platt'?'platt':'glob'}catch{return 'glob'}})()}
let landRings=null,landFrom=null,globeAnim=0
function rings(){
  if(land&&landFrom!==land){
    landRings=[];let cur=null
    for(const m of land.matchAll(/([ML])(-?[\d.]+) (-?[\d.]+)/g)){if(m[1]==='M'){cur=[];landRings.push(cur)}cur?.push([+m[2]-180,90-m[3]])}
    landFrom=land
  }
  return land?landRings:null
}
const okLL=(lon,lat)=>Number.isFinite(lon)&&Number.isFinite(lat)&&Math.abs(lon)<=180&&Math.abs(lat)<=90
// ISS: direkt position och spår ±40 minuter från Where the ISS at? (ingen nyckel), annars insamlingens senaste position
let issLive={at:0,state:'väntar',pos:null,track:[]}
async function loadIss(){
  if(issLive.state==='hämtas'||Date.now()-issLive.at<60000) return
  issLive.state='hämtas'
  try{
    const now=Math.floor(Date.now()/1000),ts=[];for(let k=-4;k<=5;k++) ts.push(now+k*600)
    const r=await fetch('https://api.wheretheiss.at/v1/satellites/25544/positions?units=kilometers&timestamps='+ts.join(','),{cache:'no-store'})
    if(!r.ok) throw Error('HTTP '+r.status)
    const rows=(await r.json()).filter(p=>okLL(p?.longitude,p?.latitude)&&Number.isFinite(p?.timestamp)).sort((a,b)=>a.timestamp-b.timestamp)
    const at=rows.find(p=>p.timestamp===now)
    if(!at) throw Error('saknar aktuell position')
    issLive={at:Date.now(),state:'klar',pos:{lon:at.longitude,lat:at.latitude,t:now*1000},track:rows.map(p=>[p.longitude,p.latitude])}
  }catch{issLive={...issLive,at:Date.now(),state:'fel'}}
  drawGlobes(true)
}
function placeItems(){
  const out=[]
  for(const p of current.disasters?.points||[]) if(okLL(p.lon,p.lat)&&Number.isFinite(p.mag))
    out.push({id:'q'+p.lon+','+p.lat,layer:'quakes',lon:p.lon,lat:p.lat,mag:p.mag,code:'M '+num(p.mag,1),title:String(p.place||'Okänd plats'),kind:'Jordbävning · USGS',detail:'Magnitud '+num(p.mag,1)})
  for(const p of current.globalhazards?.points||[]) if(okLL(p.lon,p.lat))
    out.push({id:'e'+p.lon+','+p.lat+String(p.title).slice(0,20),layer:'eonet',lon:p.lon,lat:p.lat,code:String(p.code||'ANNAT').slice(0,6),title:String(p.title||'Naturhändelse'),kind:String(p.category||'Naturhändelse')+' · NASA EONET',detail:p.date?'Senast observerad '+String(p.date).slice(0,10):''})
  const saved=(current.satellites?.points||[]).find(p=>okLL(p.lon,p.lat)),live=issLive.state==='klar'?issLive.pos:null
  const iss=live||(saved&&{lon:saved.lon,lat:saved.lat,t:Date.parse(saved.time)})
  if(iss) out.push({id:'iss',layer:'iss',lon:iss.lon,lat:iss.lat,code:'ISS',title:'Internationella rymdstationen',kind:'Satellit · Where the ISS at?',
    detail:(live?'Direkt position ':'Position från insamlingen ')+(Number.isFinite(iss.t)?clock(iss.t):''),stale:!live})
  return out
}
const motionOk=()=>document.documentElement.dataset.motion!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches
function projector(){
  const r=Math.PI/180,l0=GLOBE.lon*r,p0=GLOBE.lat*r,sp0=Math.sin(p0),cp0=Math.cos(p0)
  return (lon,lat)=>{const l=lon*r-l0,p=lat*r,cp=Math.cos(p),sp=Math.sin(p),cl=Math.cos(l)
    return [300+270*cp*Math.sin(l),300-270*(cp0*sp-sp0*cp*cl),sp0*sp+cp0*cp*cl]}
}
function globeGoTo(it,animate){
  if(!it) return
  cancelAnimationFrame(globeAnim)
  GLOBE.sel=it.id??GLOBE.sel
  const tl=it.lon,ta=Math.max(-70,Math.min(70,it.lat))
  if(!animate||!motionOk()||GLOBE.view!=='glob'||GLOBE.lon==null){GLOBE.lon=tl;GLOBE.lat=ta;drawGlobes(true);return}
  const l0=GLOBE.lon,a0=GLOBE.lat,dl=((tl-l0+540)%360)-180,da=ta-a0,t0=performance.now()
  drawGlobes(true)
  const step=now=>{const k=Math.min(1,(now-t0)/600),e=1-Math.pow(1-k,3);GLOBE.lon=l0+dl*e;GLOBE.lat=a0+da*e;drawGlobes(false);if(k<1) globeAnim=requestAnimationFrame(step)}
  globeAnim=requestAnimationFrame(step)
}
const biggestQuake=()=>placeItems().filter(i=>i.layer==='quakes').sort((a,b)=>b.mag-a.mag)[0]
function drawGlobes(full){for(const g of document.querySelectorAll('.globe')) g._draw?.(full)}
// Storcirkel mellan två punkter, för ISS-spåret
function arc(a,b,n){const r=Math.PI/180,v=([lo,la])=>[Math.cos(la*r)*Math.cos(lo*r),Math.cos(la*r)*Math.sin(lo*r),Math.sin(la*r)]
  const A=v(a),B=v(b),out=[];for(let i=0;i<=n;i++){const t=i/n,x=A[0]*(1-t)+B[0]*t,y=A[1]*(1-t)+B[1]*t,z=A[2]*(1-t)+B[2]*t;out.push([Math.atan2(y,x)/r,Math.atan2(z,Math.hypot(x,y))/r])}return out}
function globe(parent,o={}){
  const box=el('div','',parent);box.className='globe'
  const bar=el('div','',box);bar.className='gbar'
  const views=el('div','',bar);views.className='seg';views.setAttribute('role','group');views.setAttribute('aria-label','Visning')
  const vb={}
  for(const [id,label] of [['glob','Glob'],['platt','Platt karta']]){const b=el('button',label,views);b.type='button';b.onclick=()=>{GLOBE.view=id;try{localStorage.setItem('ais-globe-view',id)}catch{};drawGlobes(true)};vb[id]=b}
  const lay=el('div','',bar);lay.className='layers';lay.setAttribute('role','group');lay.setAttribute('aria-label','Lager')
  const glyph={quakes:'M2 7a5 5 0 1 0 10 0a5 5 0 1 0 -10 0',eonet:'M7 1.5L12.5 7L7 12.5L1.5 7Z',iss:'M1 7H13M7 1V13M4 4h6v6H4Z'}
  const lb={}
  for(const [id,label] of [['quakes','Jordbävningar'],['eonet','Naturhändelser'],['iss','ISS']]){
    const b=el('button','',lay);b.type='button'
    const s=svgEl('svg',{viewBox:'0 0 14 14',width:14,height:14,'aria-hidden':'true'},b);svgEl('path',{d:glyph[id]},s)
    el('span',label,b);const n=el('span','',b);n.className='n'
    b.onclick=()=>{GLOBE.layers[id]=!GLOBE.layers[id];drawGlobes(true)};lb[id]={b,n}
  }
  const wrap=el('div','',box);wrap.className='gwrap'
  const left=el('div','',wrap);left.className='gleft'
  const center=el('p','',left);center.className='gcenter'
  const svg=svgEl('svg',{tabindex:0,role:'img',class:'gsvg'},left)
  const hint=el('p','',left);hint.className='hint'
  const tools=el('div','',left);tools.className='gtools'
  const tb=(label,fn,aria)=>{const b=el('button',label,tools);b.type='button';if(aria)b.setAttribute('aria-label',aria);b.onclick=fn;return b}
  tb('Centrera största',()=>globeGoTo(biggestQuake(),true))
  tb('Sverige',()=>globeGoTo({lon:16,lat:60},true))
  const rot=[tb('◂ 30°',()=>{GLOBE.lon-=30;drawGlobes(false)},'Vrid globen 30 grader västerut'),tb('30° ▸',()=>{GLOBE.lon+=30;drawGlobes(false)},'Vrid globen 30 grader österut')]
  const right=el('div','',wrap);right.className='gright'
  const det=el('div','',right);det.className='gdet'
  const list=el('ol','',right);list.className='qlist glist'
  const foot=el('p','Ortografisk projektion. Kartdata Natural Earth (fri användning) via world-atlas (ISC). Endast källornas egna koordinater visas.',box);foot.className='hint'
  if(!land) loadLand()
  // Fokus för modulvyer: välj första punkten i lagret om valet ligger i ett annat lager
  // Innan data har laddats centreras globen på Sverige och väljer sedan när platser finns (GLOBE.auto)
  const all0=placeItems(),first=id=>id==='quakes'?biggestQuake():all0.find(i=>i.layer===id)
  const target=(o.focus&&first(o.focus))||biggestQuake()
  if(GLOBE.lon==null||GLOBE.auto){GLOBE.auto=!target;globeGoTo(target||{lon:16,lat:60},false)}
  else if(o.focus&&!all0.some(i=>i.id===GLOBE.sel&&i.layer===o.focus)) globeGoTo(first(o.focus),false)
  let rows=[]
  const draw=full=>{
    const g=GLOBE.view==='glob',items=placeItems(),on=items.filter(i=>GLOBE.layers[i.layer])
    if(GLOBE.layers.iss) loadIss()
    const P=projector(),vis=(lon,lat)=>{const p=P(lon,lat);return p[2]>0.02?p:null}
    svg.replaceChildren()
    svg.setAttribute('viewBox',g?'0 0 600 600':'0 0 360 180');svg.classList.toggle('flat',!g)
    const line=pts=>{let d='',pen=false,prev=null
      for(const [lo,la] of pts){
        if(g){const p=P(lo,la);if(p[2]<0.005){pen=false;continue}d+=(pen?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1);pen=true}
        else{if(prev!=null&&Math.abs(lo-prev)>180)pen=false;d+=(pen?'L':'M')+(lo+180).toFixed(1)+' '+(90-la).toFixed(1);pen=true;prev=lo}
      }return d}
    let grat=''
    if(g){svgEl('circle',{cx:300,cy:300,r:270,class:'grim'},svg)
      for(let lo=-180;lo<180;lo+=30){const p=[];for(let la=-90;la<=90;la+=3)p.push([lo,la]);grat+=line(p)}
      for(let la=-60;la<=60;la+=30){const p=[];for(let lo=-180;lo<=180;lo+=3)p.push([lo,la]);grat+=line(p)}}
    else{for(let x=0;x<=360;x+=30)grat+='M'+x+' 0V180';for(let y=0;y<=180;y+=30)grat+='M0 '+y+'H360'}
    svgEl('path',{d:grat,class:'ggrat'},svg)
    const R=rings()
    if(R) svgEl('path',{d:g?R.map(line).join(''):land,class:g?'gland':'gland flat'},svg)
    if(GLOBE.layers.iss&&issLive.track.length>1){let t=[];for(let i=1;i<issLive.track.length;i++)t=t.concat(arc(issLive.track[i-1],issLive.track[i],12));svgEl('path',{d:line(t),class:'gtrack'},svg)}
    let hidden=0
    for(const it of on){
      const p=g?vis(it.lon,it.lat):[it.lon+180,90-it.lat]
      if(!p){hidden++;continue}
      const [x,y]=p,k=g?1:0.4,sel=it.id===GLOBE.sel
      let d
      if(it.layer==='quakes'){const r=(3+Math.max(0,it.mag-4.3)*4.5)*k;d=`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`}
      else if(it.layer==='eonet'){const r=6.5*k;d=`M${x} ${y-r}L${x+r} ${y}L${x} ${y+r}L${x-r} ${y}Z`}
      else{const r=8*k;d=`M${x-r} ${y}H${x+r}M${x} ${y-r}V${y+r}M${x-r*.6} ${y-r*.6}h${r*1.2}v${r*1.2}h${-r*1.2}Z`}
      const m=svgEl('path',{d,class:'gm '+it.layer+(sel?' sel':'')},svg)
      const t=svgEl('title',{},m);t.textContent=it.code+' · '+it.title
      m.addEventListener('click',()=>globeGoTo(it,true))
      if(sel){const r=g?17:6;svgEl('path',{d:`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`,class:'gsel'},svg)}
    }
    const fmt=v=>num(Math.abs(v),1)
    center.textContent=g?'Centrum '+fmt(GLOBE.lat)+'° '+(GLOBE.lat>=0?'N':'S')+' · '+fmt(((GLOBE.lon+540)%360)-180)+'° '+(((GLOBE.lon+540)%360)-180>=0?'Ö':'V'):'Ekvirektangulär karta'
    const counts={quakes:0,eonet:0,iss:0};items.forEach(i=>counts[i.layer]++)
    svg.setAttribute('aria-label',(g?'Jordglob':'Världskarta')+' med '+on.length+' platser: '+counts.quakes+' jordbävningar, '+counts.eonet+' naturhändelser'+(counts.iss?' och ISS':'')+'. Listan bredvid innehåller samma platser.')
    const notes=[]
    if(g) notes.push('Dra för att vrida · piltangenter vrider 10° · Home centrerar största')
    if(hidden) notes.push(hidden+' platser på baksidan, välj i listan')
    if(GLOBE.layers.iss&&issLive.state==='fel') notes.push('ISS: direkt position kunde inte hämtas, visar insamlingens')
    if(landState==='fel') notes.push('Kustlinjerna kunde inte läsas, visar gradnät')
    hint.textContent=notes.join(' · ')
    rot.forEach(b=>b.hidden=!g)
    if(!full){rows.forEach(r=>r.side.textContent=r.it.stale?'äldre':g&&!vis(r.it.lon,r.it.lat)?'baksidan':'');return}
    vb.glob.setAttribute('aria-pressed',String(g));vb.platt.setAttribute('aria-pressed',String(!g))
    for(const id in lb){lb[id].b.setAttribute('aria-pressed',String(GLOBE.layers[id]));lb[id].n.textContent=String(counts[id])}
    const order={quakes:0,eonet:1,iss:2}
    const sorted=on.slice().sort((a,b)=>order[a.layer]-order[b.layer]||(b.mag||0)-(a.mag||0))
    list.replaceChildren();rows=[]
    for(const it of sorted){
      const b=el('button','',el('li','',list));b.type='button';b.setAttribute('aria-pressed',String(it.id===GLOBE.sel))
      el('span',it.code,b).className='code';el('span',it.title,b).className='t'
      const side=el('span',it.stale?'äldre':g&&!vis(it.lon,it.lat)?'baksidan':'',b);side.className='gside'
      b.onclick=()=>globeGoTo(it,true);rows.push({it,side})
    }
    if(!sorted.length) el('li','Inga platser i valda lager.',list).className='status'
    // Valt objekt syns i listan utan att sidan rullar
    const pick=list.querySelector('button[aria-pressed=true]')?.parentElement
    if(pick) list.scrollTop=Math.max(0,pick.offsetTop-list.offsetTop-list.clientHeight/3)
    foot.textContent=(g?'Ortografisk projektion':'Ekvirektangulär karta')+'. Kartdata Natural Earth (fri användning) via world-atlas (ISC). Endast källornas egna koordinater visas.'
    const cur=items.find(i=>i.id===GLOBE.sel)
    det.replaceChildren()
    if(cur){el('div','Vald · '+cur.kind,det).className='kicker';el('h3',cur.title,det)
      el('p',[cur.detail,fmt(cur.lat)+'° '+(cur.lat>=0?'N':'S')+' · '+fmt(cur.lon)+'° '+(cur.lon>=0?'Ö':'V')].filter(Boolean).join(' · '),det).className='status'}
    else el('p','Välj en plats i listan eller på globen.',det).className='status'
  }
  box._draw=draw
  let drag=null,raf=0
  svg.addEventListener('pointerdown',e=>{if(GLOBE.view!=='glob')return;cancelAnimationFrame(globeAnim);drag={x:e.clientX,y:e.clientY,lon:GLOBE.lon,lat:GLOBE.lat,w:svg.getBoundingClientRect().width||600};svg.setPointerCapture?.(e.pointerId)})
  svg.addEventListener('pointermove',e=>{if(!drag)return;const k=200/drag.w;GLOBE.lon=drag.lon-(e.clientX-drag.x)*k;GLOBE.lat=Math.max(-80,Math.min(80,drag.lat+(e.clientY-drag.y)*k));if(!raf)raf=requestAnimationFrame(()=>{raf=0;drawGlobes(false)})})
  const end=()=>{if(drag){drag=null;drawGlobes(false)}}
  svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end)
  svg.addEventListener('keydown',e=>{
    const m={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[e.key]
    if(m&&GLOBE.view==='glob'){e.preventDefault();GLOBE.lon+=m[0];GLOBE.lat=Math.max(-80,Math.min(80,GLOBE.lat+m[1]));drawGlobes(false)}
    else if(e.key==='Home'){e.preventDefault();globeGoTo(biggestQuake(),true)}
  })
  draw(true)
  return box
}

/* ---- Navigering: sidomeny på bred skärm, väljare på mobil ---- */
const groups=[
  ['Samhälle och säkerhet',['security','geopolitics','cyber','transport','health','economy','fuel','energy']],
  ['Jord och miljö',['weather','climate','environment','hydrology','disasters','globalhazards']],
  ['Rymd och forskning',['astronomy','solar','solarwind','satellites','science']]
]
const enabled=groups.flatMap(([,ids])=>ids)
const groupOf=id=>groups.find(([,ids])=>ids.includes(id))?.[0]||''
function navigate(id){
  active=id
  render()
  $('cards').scrollIntoView({block:'start'})
  $('cards').focus({preventScroll:true})
}
function closeNav(){$('navToggle')?.setAttribute('aria-expanded','false');$('sideList')?.classList.remove('open')}
function navigation(){
  const nav=$('nav')
  if(!nav.children.length){
    for(const id of ['all','security']){
      const button=el('button',id==='all'?'Översikt':'Sveriges lägesbild',nav)
      icon(button,id,true)
      button.dataset.topic=id
      button.onclick=()=>navigate(id)
    }
    // Mobil: fällbar lista med samma ikoner och status som sidomenyn (en rullista kan inte visa ikoner)
    const toggle=el('button','Alla områden',nav)
    toggle.id='navToggle';toggle.className='navtoggle'
    toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','sideList')
    icon(toggle,'menu',true)
    toggle.onclick=()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));side.classList.toggle('open',open)}
    const side=el('div','',nav);side.className='side-list';side.id='sideList'
    const home=el('button','Översikt',side);icon(home,'all',true);home.className='home';home.dataset.topic='all';home.onclick=()=>{closeNav();navigate('all')}
    let n=0
    for(const [name,ids] of groups){
      el('h2',name,side)
      for(const id of ids){
        const b=el('button','',side);b.dataset.topic=id;b.onclick=()=>{closeNav();navigate(id)}
        el('span',String(++n).padStart(2,'0'),b).className='code'
        icon(b,id)
        el('span',modules[id],b).className='nm'
        el('span','',b).className='st'
        el('span','',b).className='sr'
      }
    }
  }
  for(const button of nav.querySelectorAll('button')){
    const selected=button.dataset.topic===active
    button.classList.toggle('active',selected)
    if(button.closest('.side-list')){if(selected)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current')}
    else button.setAttribute('aria-pressed',String(selected))
    const st=button.querySelector('.st')
    if(st){const s=moduleState(button.dataset.topic);st.className='st st-'+s;button.querySelector('.sr').textContent=', data '+s}
  }
}

/* ---- Översikt ---- */
function overview(){
  const root=$('cards')
  const w=dataFor('weather'),where=place?.name||'Heby'
  // §01 temperatur
  let b=sec(root,{wide:true,kicker:'Temperatur '+where+' · urtavla 24 h',title:'Senaste dygnet',meta:stateMeta('weather')})
  const cols=el('div','',b);cols.className='cols'
  const plain=chartsHidden()
  const left=el('div','',cols)
  const temp=series('weather','Temperatur °C',1.05)
  if(plain) cols.classList.add('plain'); else dial(left,temp,metric('weather','Temperatur °C'))
  const right=el('div','',cols)
  const box=(label,value,unit)=>{const x=el('div','',right);x.className='box';x.style.marginBottom='14px';const l=el('div','',x);l.className='lbl';el('span',label,l);el('b',value+(unit?' '+unit:''),l).className='pop';return el('div','',x)}
  const read=el('div','',right);read.className='box';read.style.marginBottom='14px'
  const rl=el('div','',read);rl.className='lbl';el('span','Avläsning',rl)
  const rb=el('div','',read);const rr=el('div','',rb);rr.className='read'
  const tv=metric('weather','Temperatur °C')
  el('span',Number.isFinite(tv)?(tv>0?'+':'')+num(tv,1):'—',rr).className='big pop';el('span','°C',rr).className='unit'
  el('small',w?.time?'Hämtad '+fmt(w.time):'Ingen mätning',rb)
  const hum=metric('weather','Luftfuktighet %')
  const hb=box('Luftfuktighet',num(hum,0),'%');if(!plain) ruler(hb,{min:0,max:100,value:hum,aria:'Luftfuktighet '+num(hum,0)+' procent på en skala 0 till 100'})
  const pr=metric('weather','Lufttryck hPa')
  const pb=box('Lufttryck',num(pr,1),'hPa');if(!plain) ruler(pb,{min:960,max:1060,value:pr,ref:1013.25,refLabel:'normal 1013,25',aria:'Lufttryck '+num(pr,1)+' hektopascal, normalt 1013,25'})
  if(!plain) note(b,'Midnatt överst, medsols. Längre ut = varmare. Orange fält = timmar utan mätning, ingen interpolering. Visaren visar nu.'+(temp.some(p=>p.fill)?' Timmar utan insamlad mätning fylls med Open-Meteos modellberäknade timvärden.':''))
  // §02 datablad
  b=sec(root,{wide:true,kicker:'Kompakta trender · datablad',title:'Nyckeltal',meta:['Klicka för detaljvy']})
  const sheet=el('div','',b);sheet.className='sheet'
  let n=0
  for(const [id,key,label,dec,days] of [
    ['solar','Kp-index','Kp-index · rymdväder',2,7],
    ['solarwind','Solvind km/s','Solvind',1,1],
    ['energy','Spotpris SE3 kr/kWh','Spotpris SE3',2,1],
    ['environment','Europeiskt luftkvalitetsindex','Luftkvalitetsindex',0,7],
    ['disasters','Jordbävningar M4,5+ senaste dygnet','Jordbävningar M4,5+ · dygn',0,7],
    ['economy','EUR/SEK','EUR/SEK',4,7],
    ['fuel','Bensin 95 kr/l','Bensin 95 · listpris',2,30],
    ['fuel','Brent USD/fat','Brent · olja',2,30],
    ['cyber','Kända exploaterade sårbarheter','Exploaterade sårbarheter (CISA)',0,30],
    ['astronomy','Dagsljus timmar','Dagsljus',2,30]
  ]){
    const row=el('button','',sheet);row.className='row';row.onclick=()=>navigate(id)
    el('span',String(++n).padStart(2,'0'),row).className='code'
    const lab=el('span',label,row);lab.className='lab'
    const st=moduleState(id);if(st!=='aktuella') el('small',st,lab).className='error'
    const v=metric(id,key),[,u]=splitKey(key),val=el('span',num(v,dec),row);val.className='val pop'
    if(u) el('small',u,val)
    if(!plain) spark(row,series(id,key,days),dec)
  }
  // §03 rymdväder, hel bredd: skalan är vågrät
  b=sec(root,{wide:true,kicker:'Kp-index · NOAA',title:'Rymdväder',meta:stateMeta('solar')})
  const kp=metric('solar','Kp-index')
  if(plain) el('p','Kp-index '+num(kp,2)+' av 9',b).className='plainval'
  else bandScale(b,{bands:[0,1,2,3,4,5,6,7,8].map(i=>[i,i+1]),value:kp,limit:5,limitLabel:'storm Kp 5',aria:Number.isFinite(kp)?'Kp-index '+num(kp,2)+' på skalan 0 till 9, stormgräns vid 5':'Kp-index saknas'})
  el('p',Number.isFinite(kp)?(kp>=5?'Geomagnetisk storm enligt Kp-skalan.':'Under stormgränsen · marginal '+num(5-kp,2)+' enheter.'):'Kp-index saknas.',b).className=kp>=5?'error':'status'
  const wind=metric('solarwind','Solvind km/s')
  el('p','Solvind '+num(wind,1)+' km/s · '+((current.solar?.items||[])[0]||''),b).className='hint'
  // §04 vind, i par med nyhetsurvalet så att kolumnerna fylls
  const wo=windOpts('weather')
  b=sec(root,{kicker:'Vind · cell och vindros',title:'Vind '+where,meta:['Enhet km/h',Number.isFinite(wo.dir)?'Från '+compass(wo.dir)+' · '+num(wo.dir,0)+'°':{text:'Riktning saknas',error:true}]})
  const wv=metric('weather','Vind km/h')
  if(plain) el('p',Number.isFinite(wv)?'Vind '+num(wv,1)+' km/h'+(Number.isFinite(wo.gust)?' · byar '+num(wo.gust,1)+' km/h':''):'Vindstyrka saknas.',b).className='plainval'
  else windCell(b,wv,wo)
  if(!plain) note(b,'Cellens radie är medelvinden och läses mot linjalen. Orange visare: varifrån vinden kommer. Streckad ring: byar. Staplarna runt om visar hur ofta vinden kommit från varje håll senaste dygnet. Saknas riktningen ritas ingen visare.')
  // §05 nyheter
  b=sec(root,{kicker:'Urval ur flöden',title:'Nyhetsurval'})
  for(const id of ['geopolitics','science','health','transport']){
    const d=current[id],t=el('div','',b);t.className='topic'
    el('button',modules[id],t).onclick=()=>navigate(id)
    if(moduleState(id)!=='aktuella') el('small',moduleState(id),t).className='error'
    topicEntries({entries:d?.entries?.slice(0,2)},t,id)
  }
  // §06 Sveriges lägesbild
  b=sec(root,{tag:'article',kicker:'Säpo · Krisinformation · SMHI · Polisen',title:modules.security,meta:stateMeta('security')})
  sverige(current.security,b)
  // §07 jordbävningar
  const q=current.disasters
  b=sec(root,{wide:true,kicker:'USGS · NASA EONET · ISS',title:'Jordbävningar och platsdata'+(q?.points?.length?' · '+q.points.length+' skalv':''),meta:stateMeta('disasters')})
  globe(b)
  // §08 katalog
  b=sec(root,{wide:true,kicker:enabled.length+' områden',title:'Alla områden och datastatus'})
  const list=el('div','',b);list.className='directory'
  for(const id of enabled){
    const button=el('button','',list)
    icon(button,id)
    el('span',modules[id],button).className='nm'
    el('span','',button).className='st st-'+moduleState(id)
    el('span',', data '+moduleState(id),button).className='sr'
    el('small',moduleState(id)+' · '+fmt(dataFor(id)?.time),button)
    button.onclick=()=>navigate(id)
  }
}

/* ---- Modulvy ---- */
function moduleView(id){
  const root=$('cards'),name=modules[id],d=dataFor(id)
  const b=sec(root,{tag:'article',wide:true,kicker:groupOf(id)+(localIds.includes(id)?' · '+(place?.name||'Heby (arkiv)'):''),title:name,meta:stateMeta(id)})
  if(id==='security'){sverige(d,b);return}
  if(!d){el('p',enabled.includes(id)?'Uppgifter saknas.':place&&localIds.includes(id)?'Lokala data inväntas.':'Datakälla ännu inte aktiverad.',b);return}
  const status=el('p',d.error?'Fel · '+d.error:'Hämtad '+fmt(d.time),b);status.className=d.error?'status error':'status'
  if(!d.error&&!fresh(d.time)){status.className='status error';status.textContent='Äldre hämtning · '+fmt(d.time)}
  if(d.error&&d.time) el('p','Senaste lyckade hämtning: '+fmt(d.time),b)
  if(d.fallback) el('p','Reservkälla används',b)
  const days=Number($('range').value)
  // Modulspecifik huvudbild
  if(id==='weather'){
    const cols=el('div','',b);cols.className='cols'
    dial(el('div','',cols),series(id,'Temperatur °C',1.05),metric(id,'Temperatur °C'))
    windCell(el('div','',cols),metric(id,'Vind km/h'),windOpts(id))
  }
  if(id==='solar'){const kp=metric(id,'Kp-index');bandScale(b,{bands:[0,1,2,3,4,5,6,7,8].map(i=>[i,i+1]),value:kp,limit:5,limitLabel:'storm Kp 5',aria:Number.isFinite(kp)?'Kp-index '+num(kp,2)+' på skalan 0 till 9':'Kp-index saknas'});el('p',!Number.isFinite(kp)?'Kp-index saknas':kp>=5?'Geomagnetisk storm enligt Kp-skalan':'Under stormgränsen Kp 5',b).className=Number.isFinite(kp)&&kp<5?'status':'status error'}
  if(id==='environment'){
    const aq=metric(id,'Europeiskt luftkvalitetsindex'),labels=['Bra','Ganska bra','Måttlig','Dålig','Mycket dålig','Extremt dålig'],bands=[[0,20],[20,40],[40,60],[60,80],[80,100],[100,150]]
    const cat=Number.isFinite(aq)?labels[bandIndex(bands,aq)]:null
    bandScale(b,{bands,labels,value:aq,aria:cat?'Europeiskt luftkvalitetsindex '+num(aq,0)+' i kategorin '+cat:'Europeiskt luftkvalitetsindex saknas'})
    el('p','Kategori: '+(cat||'saknas')+' · gränser 20, 40, 60, 80, 100 enligt europeiskt index.',b).className=cat?'status':'status error'
  }
  if(id==='energy'){const v=metric(id,'Spotpris SE3 kr/kWh'),lo=metric(id,'Dagens lägsta kr/kWh'),hi=metric(id,'Dagens högsta kr/kWh');if([v,lo,hi].every(Number.isFinite))ruler(b,{min:Math.min(0,Math.floor(lo)),max:Math.max(1,Math.ceil(hi)),value:v,range:[lo,hi],aria:'Spotpris '+num(v,2)+' kronor per kilowattimme, dagens spann '+num(lo,2)+' till '+num(hi,2)})}
  if(id==='astronomy') daylight(b,d.items)
  if(id==='disasters'||id==='globalhazards'||id==='satellites') globe(b,{focus:{disasters:'quakes',globalhazards:'eonet',satellites:'iss'}[id]})
  if(d.entries) topicEntries(d,b,id)
  for(const [key,value] of Object.entries(d.metrics||{})){
    const m=el('div','',b);m.className='metric'
    const [label,unit]=splitKey(key)
    el('h3',label,m)
    const r=el('div','',m);r.className='read'
    el('span',typeof value==='number'?num(value,unit==='kr/kWh'?3:2):String(value??'Saknas'),r).className='big pop'
    if(unit) el('span',unit,r).className='unit'
    if(key==='Vindriktning °'){el('p',Number.isFinite(value)?'Från '+compass(value)+'. Riktningen visas i vindrosen ovan i stället för som kurva.':'Riktning saknas.',m).className='hint';continue}
    if(typeof value==='number') lineChart(m,{pts:series(id,key,days),unit,axisUnit:false,dec:unit==='kr/kWh'?3:2,label:label})
  }
  for(const item of d.items||[]) el('p',item,b)
  // Källan sist i vyn, med värdnamnet så att man ser vart länken leder
  if(d.source&&/^https:\/\//i.test(d.source)){
    const f=el('p','',b);f.className='src';el('span','Källa ',f)
    const l=el('a',new URL(d.source).hostname,f);l.href=d.source;l.target='_blank';l.rel='noopener noreferrer'
  }
}

/* ---- Rendering ---- */
let lastAnim='',lastWidth=0
function render(){
  const cards=$('cards')
  cards.replaceChildren()
  secNo=0
  navigation()
  $('note').textContent=enabled.length+' aktiva moduler · '+coverage()
  $('tbTime').textContent=archiveCurrent?.time?(archiveCurrent.imported?'Importerad · ':'')+fmt(archiveCurrent.time):'–'
  $('tbPlace').textContent=place?.name||'Heby'
  const stamp=archiveCurrent?.time||''
  if(stamp&&stamp!==lastAnim){
    lastAnim=stamp
    cards.classList.add('anim');$('tbTime').classList.add('flash')
    setTimeout(()=>{cards.classList.remove('anim');$('tbTime').classList.remove('flash')},1000)
  }
  lastWidth=cards.clientWidth
  if(active==='all') return overview()
  moduleView(active)
}
$('range').onchange=render
let resizeTimer
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(Math.abs($('cards').clientWidth-lastWidth)>24) redraw()},200)})
function setTheme(t){
  document.documentElement.dataset.theme=t
  try{localStorage.setItem('ais-theme',t)}catch{}
  $('themeToggle').setAttribute('aria-pressed',String(t==='light'))
  document.querySelector('meta[name=theme-color]').content=t==='light'?'#ECEEE9':'#06080B'
}
function setMotion(on){
  if(on) delete document.documentElement.dataset.motion; else document.documentElement.dataset.motion='off'
  try{localStorage.setItem('ais-motion',on?'on':'off')}catch{}
  $('motionToggle').setAttribute('aria-pressed',String(on))
  $('motionToggle').title=matchMedia('(prefers-reduced-motion: reduce)').matches?'Systemet begär minskad rörelse, animeringar visas inte':'Korta animeringar vid ny mätning'
}
setTheme(document.documentElement.dataset.theme==='light'?'light':'dark')
setMotion(document.documentElement.dataset.motion!=='off')
icon($('themeToggle'),'theme',true);icon($('motionToggle'),'motion',true)
for(const [sel,key] of [['.tools details:first-child>summary','settings'],['.tools>details:nth-child(2)>summary','history']]){const n=document.querySelector(sel);if(n)icon(n,key,true)}
// Diagram av/på i mobilläget (under 1000 px): översikten visar då bara värden och text
const narrow=matchMedia('(max-width: 999px)')
const chartsHidden=()=>narrow.matches&&document.documentElement.dataset.charts==='off'
function setCharts(on){
  if(on) delete document.documentElement.dataset.charts; else document.documentElement.dataset.charts='off'
  try{localStorage.setItem('ais-charts',on?'on':'off')}catch{}
  $('chartToggle').setAttribute('aria-pressed',String(on))
}
setCharts(document.documentElement.dataset.charts!=='off')
icon($('chartToggle'),'charts',true)
$('chartToggle').onclick=()=>{setCharts(document.documentElement.dataset.charts==='off');if(active==='all')redraw()}
narrow.addEventListener('change',()=>{if(document.documentElement.dataset.charts==='off'&&active==='all')redraw()})
$('themeToggle').onclick=()=>setTheme(document.documentElement.dataset.theme==='light'?'dark':'light')
$('motionToggle').onclick=()=>setMotion(document.documentElement.dataset.motion==='off')


const fresh = stamp => {
  const age=Date.now()-Date.parse(stamp)
  return age>=-60000 && age<10800000
}
function moduleState(id){
  const d=place&&localIds.includes(id)?localData[id]:current[id]
  if(!d) return 'saknas'
  if(d.error) return 'fel'
  if(!fresh(d.time)) return 'äldre'
  if(d.partial_error || d.threat?.checked&&!fresh(d.threat.checked) ||
     [...(d.feeds||[]),...(d.bulletins||[])].some(f=>f.error||!fresh(f.checked))) return 'delvis'
  return 'aktuella'
}
function coverage(){
  const states=enabled.map(moduleState)
  const labels=['aktuella','delvis','äldre','fel','saknas']
  return labels.map(label=>[states.filter(s=>s===label).length,label])
    .filter(([n])=>n).map(([n,label])=>n+' '+label).join(' · ')
}
let lastAge=''
function ageKey(){
  const d=current.security
  return JSON.stringify([coverage(),fresh(d?.threat?.checked),
    ...(d?.feeds||[]).map(f=>fresh(f.checked)),...(d?.bulletins||[]).map(f=>fresh(f.checked))])
}
function redraw(){
  const nav=$('nav').scrollLeft
  const boxes=()=>Array.from($('cards').querySelectorAll('details'))
  const key=box=>box.dataset.stateKey||box.querySelector('summary')?.firstChild?.textContent
  const opened=new Map(boxes().map(box=>[key(box),box.open]))
  render()
  lastAge=ageKey()
  $('nav').scrollLeft=nav
  for(const box of boxes()) if(opened.has(key(box))) box.open=opened.get(key(box))
}
function checkAge(){
  if(lastAge!==ageKey()) redraw()
  collectWarning()
}
/* Varning när ingen ny insamling har publicerats på över två timmar (insamlingen ska köras varje timme) */
const COLLECT_LIMIT=7200000
function collectWarning(){
  const box=$('collectWarning')
  const t=archiveCurrent&&!archiveCurrent.imported?Date.parse(archiveCurrent.time):NaN
  const age=Date.now()-t
  if(!Number.isFinite(age)||age<=COLLECT_LIMIT){box.textContent='';return}
  const h=Math.floor(age/3600000),m=Math.floor(age%3600000/60000)
  box.textContent='Ingen ny insamling på '+h+' h '+m+' min (senaste '+fmt(archiveCurrent.time)+'). Insamlingen ska köras varje timme. Visade värden kan vara inaktuella.'
}
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
const timestamp=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))
function requireValid(value){
  if(!value) throw Error('Ogiltiga arkivdata')
}
function validateLinks(value){
  if(!value||typeof value!=='object') return
  for(const [k,v] of Object.entries(value)){
    if(['source','url','report'].includes(k)&&v!=null){
      requireValid(typeof v==='string' && /^https:\/\//i.test(v) && new URL(v).protocol==='https:')
    }
    validateLinks(v)
  }
}
function validateRow(row,live=false){
  requireValid(object(row)&&timestamp(row.time)&&object(row.data))
  if(live) requireValid(Object.keys(row.data).some(id=>enabled.includes(id))&&Date.parse(row.time)<=Date.now()+300000)
  for(const [id,d] of Object.entries(row.data)){
    requireValid(Object.hasOwn(modules,id)&&object(d))
    if(live&&!d.error) requireValid(timestamp(d.time)&&object(d.metrics))
    if(d.entries!=null) requireValid(Array.isArray(d.entries)&&d.entries.every(r=>object(r)&&typeof r.title==='string'))
    if(d.items!=null) requireValid(Array.isArray(d.items))
    if(d.points!=null) requireValid(Array.isArray(d.points)&&d.points.every(object))
    for(const groups of [d.feeds,d.bulletins]){
      if(groups==null) continue
      requireValid(Array.isArray(groups))
      for(const f of groups){
        requireValid(object(f)&&Array.isArray(f.entries))
        for(const entry of f.entries){
          requireValid(object(entry))
          if(entry.details!=null) requireValid(Array.isArray(entry.details)&&entry.details.every(Array.isArray))
        }
      }
    }
    if(d.threat?.verifiedBy) requireValid(Array.isArray(d.threat.verifiedBy)&&d.threat.verifiedBy.length>0&&d.threat.verifiedBy.every(v=>typeof v==='string'))
    if(d.threat?.level!=null) requireValid([1,2,3,4,5].includes(d.threat.level)&&timestamp(d.threat.checked)&&d.threat.source)
  }
  validateLinks(row.data)
}
function validateRows(rows){
  requireValid(Array.isArray(rows))
  for(const row of rows) validateRow(row)
}
function mergeCurrent(saved,next){
  if(!saved) return next
  if(!next) return saved
  const difference=Date.parse(next.time)-Date.parse(saved.time)
  if(difference<0 || (difference===0 && next.imported&&!saved.imported)) return saved
  const data={...next.data}
  for(const [id,previous] of Object.entries(saved.data)){
    const incoming=data[id]
    if(!incoming || (timestamp(previous.time)&&(!timestamp(incoming.time)||Date.parse(previous.time)>Date.parse(incoming.time)))){
      data[id]={...previous,error:'Uppdatering saknas · visar tidigare sparade uppgifter'}
    }
  }
  return {...next,data}
}
function acceptCurrent(row,imported){
  validateRow(row,true)
  if(archiveCurrent && (Date.parse(row.time)<Date.parse(archiveCurrent.time) ||
      imported&&Date.parse(row.time)===Date.parse(archiveCurrent.time))) return false
  archiveCurrent=mergeCurrent(archiveCurrent,{time:row.time,data:row.data,imported,run:row.run})
  current=archiveCurrent.data
  return true
}
let busy=false,lastAttempt=0
const outcomes={current:'väntar',history:'väntar'}
function showStatus(){
  const stamp=archiveCurrent?(archiveCurrent.imported?'Importerad bild ':'Insamlad ')+fmt(archiveCurrent.time):'Ingen lägesbild'
  const runs=history.filter(h=>h.run?.event==='schedule'&&/^\d+$/.test(h.run.id)&&Object.keys(h.data).length)
  const ids=new Set(runs.map(h=>h.run.id))
  const last=runs.at(-1)
  const event=archiveCurrent?.run?.event
  const channel=({workflow_dispatch:'manuell',schedule:'schemalagd',local:'lokal'})[event]||'okänd'
  $('runInfo').textContent='Senaste insamling · '+channel+' · '+(last?
    'Senaste schemapost '+fmt(last.time)+' · '+ids.size+' unika körningar i sparad historik':
    'Ingen schemakörning bekräftad i sparad historik')
  collectWarning()
  $('status').textContent=stamp+' · Senaste försök '+fmt(new Date(lastAttempt))+
    ' · Lägesbild '+outcomes.current+' · Historik '+outcomes.history
}
async function updateFile(kind){
  try{
    const response=await fetch('data/'+kind+'.json?t='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(30000)})
    if(!response.ok) throw Error('HTTP '+response.status)
    const data=await response.json()
    if(kind==='current'){
      outcomes[kind]=acceptCurrent(data,false)?'hämtad':'äldre än sparad bild'
    }else{
      validateRows(data)
      history=mergeRows(history,data)
      outcomes[kind]='hämtad'
    }
    await saveArchive()
  }catch(error){
    outcomes[kind]='kunde inte hämtas'
  }
  showStatus()
  redraw()
}
async function refresh(){
  if(busy) return
  busy=true
  lastAttempt=Date.now()
  outcomes.current=outcomes.history='hämtas'
  showStatus()
  try{
    await Promise.allSettled([updateFile('current'),updateFile('history')])
  }finally{busy=false}
}
async function init(){
  $('importJson').disabled=true
  await restoreArchive()
  $('importJson').disabled=false
  redraw()
  refresh()
  if(place) loadLocal(); else loadFill()
  setInterval(checkAge,30000)
  function resume(){
    if(document.hidden) return
    checkAge()
    if(Date.now()-lastAttempt>=60000) refresh()
  }
  document.addEventListener('visibilitychange',resume)
  window.addEventListener('pageshow',resume)
  window.addEventListener('online',refresh)
  setInterval(()=>{if(!document.hidden){refresh();if(place) loadLocal(); else loadFill()}},900000)
}
if('serviceWorker'in navigator&&window.isSecureContext)navigator.serviceWorker.register('sw.js').catch(()=>{});

async function json(url){let r=await fetch(url);if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
async function loadLocal(){
 const p=place;if(!p)return;localData={...Object.fromEntries(localHistory().flatMap(h=>Object.entries(h.data))) };redraw();
 const base='latitude='+encodeURIComponent(p.latitude)+'&longitude='+encodeURIComponent(p.longitude)+'&timezone=auto';
 const forecast='https://api.open-meteo.com/v1/forecast?'+base+'&current=temperature_2m,relative_humidity_2m,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,soil_moisture_0_to_1cm,soil_temperature_0cm&daily=sunrise,sunset,daylight_duration&forecast_days=1';
 const shared=json(forecast);
 const air='https://air-quality-api.open-meteo.com/v1/air-quality?'+base;
 const end=new Date(Date.now()-7*86400000).toISOString().slice(0,10),start=new Date(Date.now()-36*86400000).toISOString().slice(0,10);
 const archive='https://archive-api.open-meteo.com/v1/archive?'+base+'&start_date='+start+'&end_date='+end+'&daily=temperature_2m_mean,precipitation_sum';
 const jobs={
 weather:[forecast,d=>({metrics:{'Temperatur °C':d.current.temperature_2m,'Luftfuktighet %':d.current.relative_humidity_2m,'Lufttryck hPa':d.current.surface_pressure,'Vind km/h':d.current.wind_speed_10m,'Nederbörd mm':d.current.precipitation,...(Number.isFinite(d.current.wind_direction_10m)?{'Vindriktning °':d.current.wind_direction_10m}:{}),...(Number.isFinite(d.current.wind_gusts_10m)?{'Byar km/h':d.current.wind_gusts_10m}:{})}})],
 astronomy:[forecast,d=>({metrics:{'Dagsljus timmar':d.daily.daylight_duration[0]/3600},items:['Soluppgång: '+d.daily.sunrise[0],'Solnedgång: '+d.daily.sunset[0]]})],
 environment:[air+'&current=pm10,pm2_5,european_aqi',d=>({metrics:{'PM10 µg/m³':d.current.pm10,'PM2,5 µg/m³':d.current.pm2_5,'Europeiskt luftkvalitetsindex':d.current.european_aqi},items:['Modellberäknad luftkvalitet.']})],
 hydrology:[forecast,d=>({metrics:{'Markfukt m³/m³':d.current.soil_moisture_0_to_1cm,'Marktemperatur °C':d.current.soil_temperature_0cm}})],
 climate:[archive,d=>{let t=d.daily.temperature_2m_mean,r=d.daily.precipitation_sum;if(t.length!==30||r.length!==30||[...t,...r].some(x=>!Number.isFinite(x)))throw Error('Ofullständig period');return {metrics:{'Medeltemperatur 30 dagar °C':t.reduce((a,b)=>a+b,0)/30,'Nederbörd 30 dagar mm':r.reduce((a,b)=>a+b,0)},items:[start+' – '+end+' · historisk modellserie']}}]
 };
 loadFill()
 await Promise.all(Object.entries(jobs).map(async ([id,[url,parse]])=>{let result;try{result={...parse(await (url===forecast?shared:json(url))),source:url,time:new Date().toISOString()};}catch(e){result={error:e.message}}if(place===p){if(!result.error){localData[id]=result;rememberLocal(p,id,result);await saveArchive()}else localData[id]={...localData[id],error:result.error};redraw()}}));
}
function choose(p){place=p;try{localStorage.setItem('ais-place',JSON.stringify(p))}catch{};$('placeStatus').textContent='Vald ort: '+p.name;loadLocal()}
$('placeStatus').textContent=place?'Vald ort: '+place.name:'Ingen egen ort vald. Visar Hebys arkiv.';
$('placeForm').onsubmit=async e=>{e.preventDefault();let box=$('placeResults');box.replaceChildren();try{let d=await json('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent($('placeQuery').value.trim())+'&count=10&language=sv&format=json');for(const p of d.results||[]){let b=el('button',[p.name,p.admin1,p.country].filter(Boolean).join(' · '),box);b.type='button';b.onclick=()=>{choose({name:p.name,latitude:p.latitude,longitude:p.longitude});box.replaceChildren()}}if(!d.results?.length)el('p','Ingen ort hittades.',box)}catch(e){el('p','Sökning misslyckades: '+e.message,box)}};
$('resetPlace').onclick=()=>{place=null;localData={};try{localStorage.removeItem('ais-place')}catch{};$('placeStatus').textContent='Ingen egen ort vald. Visar Hebys arkiv.';render();loadFill()};

let archiveCurrent=null,places={},dbPromise;
function db(){return dbPromise??=new Promise((resolve,reject)=>{let q=indexedDB.open('aispheria-archive',1);q.onupgradeneeded=()=>q.result.createObjectStore('archive');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}
async function storage(mode,value){
  const database=await db()
  return new Promise((resolve,reject)=>{
    const tx=database.transaction('archive',mode)
    const store=tx.objectStore('archive')
    const request=store.get('state')
    let result, failure
    request.onsuccess=()=>{
      result=request.result
      if(mode==='readonly') return
      try{
        // Samma transaktion låser arkivet från läsning till avslutad skrivning.
        result=combineArchives(result,value)
        store.put(result,'state')
      }catch(error){
        failure=error
        tx.abort()
      }
    }
    tx.oncomplete=()=>resolve(result)
    tx.onabort=()=>reject(failure||tx.error||new Error('Avbruten skrivning'))
  })
}
function mergeRows(a,b){
  const rows=new Map()
  for(const row of [...a,...b]){
    if(!row||!timestamp(row.time)||!object(row.data)) continue
    const time=new Date(row.time).toISOString()
    const previous=rows.get(time)
    const data={...previous?.data}
    for(const [id,d] of Object.entries(row.data)){
      if(Date.parse(data[id]?.time)>Date.parse(d.time)) continue
      data[id]=d
    }
    rows.set(time,{time,run:row.run||previous?.run,data})
  }
  return [...rows.values()].sort((x,y)=>x.time.localeCompare(y.time))
}
function combineArchives(saved,next){
  if(!saved) return next
  const merged={...next,places:{...next.places},history:mergeRows(saved.history||[],next.history)}
  for(const [key,rows] of Object.entries(saved.places||{})){
    merged.places[key]=mergeRows(rows,next.places[key]||[])
  }
  merged.current=mergeCurrent(saved.current,next.current)
  return merged
}
function placeKey(p){return Number(p.latitude).toFixed(4)+','+Number(p.longitude).toFixed(4)}
function localHistory(){return place?places[placeKey(place)]||[]:[]}
function rememberLocal(p,id,d){let key=placeKey(p),time=new Date(Math.floor(Date.parse(d.time)/3600000)*3600000).toISOString();places[key]=mergeRows(places[key]||[],[{time,data:{[id]:d}}])}
function snapshot(){return {format:'aispheria-archive-v1',history,places,place,current:archiveCurrent}}
function report(s){
  $('storageStatus').textContent=s
  $('storageWarning').textContent=/^(Kunde inte spara|Lokal lagring ej)/.test(s)?s:''
}
async function saveArchive(){
  try{
    const state=await storage('readwrite',snapshot())
    history=mergeRows(state.history,history)
    for(const [key,rows] of Object.entries(state.places)) places[key]=mergeRows(rows,places[key]||[])
    archiveCurrent=mergeCurrent(state.current,archiveCurrent)
    current=archiveCurrent?.data||{}
    const count=Object.values(state.places).reduce((n,a)=>n+a.length,0)
    report('Sparat på enheten · '+state.history.length+' arkivposter · '+count+' lokala timposter · '+(new Blob([JSON.stringify(state)]).size/1024).toFixed(1)+' KiB')
    return true
  }catch(e){
    report('Kunde inte spara på enheten. Exportera JSON nu. '+e.message)
    return false
  }
}
async function restoreArchive(){try{let s=await storage('readonly');if(!s) report('Ingen lokal kopia ännu.');if(s){history=mergeRows([],s.history||[]);places=s.places||{};archiveCurrent=s.current||null;current=archiveCurrent?.data||{};if(place)localData=Object.fromEntries(localHistory().flatMap(h=>Object.entries(h.data)));report('Sparad historik laddad')}}catch(e){report('Lokal lagring ej tillgänglig: '+e.message)}}
function download(name,content,type){let url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)}
$('exportJson').onclick=()=>download('aispheria-historik.json',JSON.stringify(snapshot()),'application/json');
$('exportCsv').onclick=()=>{let rows=[['Tid UTC','Område','Modul','Mätvärde','Värde']];for(let [area,series] of [['GitHub / Heby för lokala moduler',history],...Object.entries(places)])for(let h of series)for(let [id,d] of Object.entries(h.data))for(let [k,v] of Object.entries(d.metrics||{}))rows.push([h.time,area,id,k,v]);let esc=v=>{let s=String(v??'');if(typeof v==='string'&&/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};download('aispheria-historik.csv','\ufeff'+rows.map(r=>r.map(esc).join(';')).join('\r\n'),'text/csv;charset=utf-8')};
$('importJson').onchange=async e=>{
  try{
    const s=JSON.parse(await e.target.files[0].text())
    requireValid(s.format==='aispheria-archive-v1'&&object(s.places))
    validateRows(s.history)
    for(const [key,rows] of Object.entries(s.places)){
      requireValid(/^-?\d+\.\d{4},-?\d+\.\d{4}$/.test(key))
      validateRows(rows)
    }
    if(s.place!=null) requireValid(typeof s.place.name==='string'&&Number.isFinite(s.place.latitude)&&Math.abs(s.place.latitude)<=90&&Number.isFinite(s.place.longitude)&&Math.abs(s.place.longitude)<=180)
    const restored=s.current!=null&&acceptCurrent(s.current,true)
    history=mergeRows(s.history,history)
    for(const [key,rows] of Object.entries(s.places)) places[key]=mergeRows(rows,places[key]||[])
    if(!place&&s.place){
      place={name:s.place.name,latitude:s.place.latitude,longitude:s.place.longitude}
      try{localStorage.setItem('ais-place',JSON.stringify(place))}catch{}
      $('placeStatus').textContent='Vald ort: '+place.name
    }
    if(place) localData=Object.fromEntries(localHistory().flatMap(h=>Object.entries(h.data)))
    if(restored) outcomes.current='från säkerhetskopia'
    showStatus()
    redraw()
    const saved=await saveArchive()
    const missing=restored?Object.keys(current).filter(id=>!s.current.data[id]):[]
    if(!saved) $('importStatus').textContent='Inläst i minnet. Kunde inte spara importen på enheten.'
    else if(missing.length) $('importStatus').textContent='Ofullständig kopia. Tidigare uppgifter behölls för '+missing.length+' moduler.'
    else $('importStatus').textContent=restored?'Lägesbild och historik inlästa.':'Historik inläst. Ingen nyare lägesbild i filen.'
  }catch(err){$('importStatus').textContent='Import misslyckades. Kontrollera filen.'}
  finally{e.target.value=''}
}
async function protection(request=false) {
  const button=$('persistArchive')
  const status=$('protection')
  try {
    const saved=request?await navigator.storage.persist():await navigator.storage.persisted()
    button.hidden=saved
    status.textContent=saved?'Beständig lagring beviljad. Rensar du webbplatsdata försvinner även historiken.':
      (request?'Webbläsaren behöll vanlig lagring. Du behöver inte begära skydd igen. ':'Vanlig webbläsarlagring. ')+
      'Vid platsbrist kan webbläsaren rensa data. Spara en JSON-kopia utanför appen för att skydda historiken.'
  } catch {
    status.textContent='Skydd mot automatisk rensning kan inte bekräftas. Spara en JSON-kopia.'
  }
}
$('persistArchive').onclick=()=>protection(true)
protection()
init();

$('dayArchive').ontoggle=async()=>{
  if(!$('dayArchive').open) return
  const files=$('dayFiles')
  files.textContent='Hämtar arkivlistan…'
  try{
    const response=await fetch('data/archive/index.json',{cache:'no-store'})
    if(!response.ok) throw Error()
    const dates=(await response.json()).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d))
    if(!dates.length) throw Error()
    files.replaceChildren()
    const label=el('label','Datum ',files)
    const select=el('select','',label)
    const link=el('a',' Ladda ned dagsarkiv',files)
    for(const date of dates) el('option',date,select).value=date
    select.onchange=()=>{
      link.href='data/archive/'+select.value+'.json'
      link.download='AiSpheria-'+select.value+'.json'
    }
    select.onchange()
  }catch{
    files.textContent='Arkivlistan kunde inte hämtas. Din lokala export är fortfarande tillgänglig.'
  }
}
