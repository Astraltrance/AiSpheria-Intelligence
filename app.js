const fmt=t=>t&&Number.isFinite(Date.parse(t))?new Intl.DateTimeFormat('sv-SE',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Stockholm'}).format(new Date(t)):'Okänd tid';
const modules={weather:'Väder',solar:'Rymdväder',solarwind:'Solvind',security:'Sveriges lägesbild',disasters:'Jordbävningar',globalhazards:'Globala naturhändelser',astronomy:'Astronomi',climate:'Klimat',energy:'Energi',environment:'Strålning och miljö',geopolitics:'Geopolitik',cyber:'Cybersäkerhet',hydrology:'Hydrologi',health:'Smittspridning',economy:'Ekonomi',satellites:'Satelliter',science:'Vetenskap',transport:'Infrastruktur'};let current={},history=[],active='all',localData={},place=null;try{place=JSON.parse(localStorage.getItem('ais-place')||'null')}catch{};const localIds=['weather','astronomy','environment','hydrology','climate'];const $=id=>document.getElementById(id);function el(tag,text,parent){let e=document.createElement(tag);e.textContent=text;parent.append(e);return e}function map(points,a){
 if(!points?.length)return;
 el('h3','Jordbävningar · geografisk översikt',a);
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 360 180');svg.setAttribute('role','img');svg.setAttribute('aria-label','Jordbävningar efter latitud och longitud');svg.style.height='auto';
 function shape(tag,attrs){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);svg.append(n);return n}
 shape('rect',{width:360,height:180,fill:'#0b1424'});
 for(let x=0;x<=360;x+=30)shape('line',{x1:x,x2:x,y1:0,y2:180,stroke:'#29415b'});
 for(let y=0;y<=180;y+=30)shape('line',{x1:0,x2:360,y1:y,y2:y,stroke:'#29415b'});
 for(const p of points){let c=shape('circle',{cx:p.lon+180,cy:90-p.lat,r:Math.max(3,p.mag-1),fill:'#ffb38a',stroke:'#fff','stroke-width':0.5,tabindex:0});let title=document.createElementNS(ns,'title');title.textContent='M '+p.mag+' · '+p.place;c.append(title);c.addEventListener('click',()=>detail.textContent='M '+p.mag+' · '+p.place);c.addEventListener('focus',()=>detail.textContent='M '+p.mag+' · '+p.place)}
 a.append(svg);let detail=el('small','Tryck på en punkt för plats och magnitud. Koordinatnät utan kustlinjer.',a);
}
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
function overview(){
  const root=$('cards')
  const hero=el('section','',root)
  hero.className='hero'
  el('b','SVERIGE   /   OMVÄRLD   /   RYMD',hero)
  el('h2','Läget just nu',hero)
  el('p',(archiveCurrent?.imported?'Importerad kopia': 'Senaste insamling')+' · '+fmt(archiveCurrent?.time),hero)
  const strip=el('div','',root)
  strip.className='strip'
  for(const [id,title,key,unit] of [
    ['weather',place?.name||'Heby','Temperatur °C','°C'],
    ['solar','Kp-index','Kp-index',''],
    ['solarwind','Solvind','Solvind km/s','km/s'],
    ['energy','Elpris SE3','Spotpris SE3 kr/kWh','kr/kWh']
  ]){
    const local=place&&id==='weather'
    const d=local?localData[id]:current[id]
    const tile=el('button','',strip)
    tile.onclick=()=>navigate(id)
    el('span',title,tile)
    const v=d?.metrics?.[key]
    const number=n=>n.toLocaleString('sv-SE',{maximumFractionDigits:2})
    el('strong',Number.isFinite(v)?number(v):'—',tile).append(el('small',unit,document.createDocumentFragment()))
    const rows=(local?localHistory():history).map(h=>h.data?.[id])
      .filter(x=>Number.isFinite(x?.metrics?.[key])&&Date.parse(x.time)<Date.parse(d?.time)).slice(-23)
    let change=''
    if(rows.length&&Number.isFinite(v)){
      const delta=v-rows.at(-1).metrics[key]
      change=(delta>0?'+':'')+number(delta)+' sedan '+fmt(rows.at(-1).time).slice(5)
      const points=[...rows,d].map(x=>[Date.parse(x.time),x.metrics[key]])
      const values=points.map(p=>p[1]),min=Math.min(...values),max=Math.max(...values)
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
      svg.setAttribute('viewBox','0 0 200 34')
      svg.setAttribute('preserveAspectRatio','none')
      svg.setAttribute('aria-hidden','true')
      const line=document.createElementNS(svg.namespaceURI,'polyline')
      line.setAttribute('points',points.map(([t,y])=>[1+198*(t-points[0][0])/(points.at(-1)[0]-points[0][0]),max===min?17:31-28*(y-min)/(max-min)].join(',')).join(' '))
      svg.append(line)
      tile.append(svg)
    }
    const state=moduleState(id)
    el('small',state==='aktuella'?change||fmt(d.time):state+' · '+fmt(d?.time),tile).className=state==='aktuella'?'':'error'
  }
  const split=el('div','',root)
  split.className='split'
  const security=el('article','',split)
  el('h2',modules.security,security)
  sverige(current.security,security)
  const news=el('article','',split)
  el('h2','Nyhetsurval',news)
  for(const id of ['geopolitics','science','health','transport']){
    const d=current[id]
    el('button',modules[id],news).onclick=()=>navigate(id)
    if(moduleState(id)!=='aktuella') el('small',moduleState(id),news).className='error'
    topicEntries({entries:d?.entries?.slice(0,2)},news,id)
  }
  const directory=el('article','',root)
  el('h2','Alla områden och datastatus',directory)
  const list=el('div','',directory)
  list.className='directory'
  for(const id of enabled){
    const button=el('button',modules[id],list)
    const d=place&&localIds.includes(id)?localData[id]:current[id]
    el('small',moduleState(id)+' · '+fmt(d?.time),button)
    button.onclick=()=>navigate(id)
  }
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
  if(!overview){card=el('div','',parent);regionMenu(sources,card)}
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

const groups=[
  ['Samhälle och säkerhet',['security','geopolitics','cyber','transport','health','economy','energy']],
  ['Jord och miljö',['weather','climate','environment','hydrology','disasters','globalhazards']],
  ['Rymd och forskning',['astronomy','solar','solarwind','satellites','science']]
]
const enabled=groups.flatMap(([,ids])=>ids)
function navigate(id){
  active=id
  render()
  $('cards').scrollIntoView({block:'start'})
  $('cards').focus({preventScroll:true})
}
function navigation(){
  const nav=$('nav')
  if(!nav.children.length){
    for(const id of ['all','security']){
      const button=el('button',id==='all'?'Översikt':'Sveriges lägesbild',nav)
      button.dataset.topic=id
      button.onclick=()=>navigate(id)
    }
    const label=el('label','Välj område ',nav)
    const menu=el('select','',label)
    menu.id='topicMenu'
    el('option','Alla områden',menu).value='all'
    for(const [name,ids] of groups){
      const section=el('optgroup','',menu)
      section.label=name
      for(const id of ids) el('option',modules[id],section).value=id
    }
    menu.onchange=()=>{active=menu.value;render()}
  }
  $('topicMenu').value=active
  for(const button of nav.querySelectorAll('button')){
    const selected=button.dataset.topic===active
    button.classList.toggle('active',selected)
    button.setAttribute('aria-pressed',String(selected))
  }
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
function render(){ $('cards').replaceChildren();navigation();$('note').textContent=enabled.length+' aktiva moduler · '+coverage();if(active==='all')return overview();for(const [id,name] of Object.entries(modules)){if(active!=='all'&&active!==id)continue;let a=el('article','',$('cards'));el('h2',name+(localIds.includes(id)?' · '+(place?.name||'Heby (arkiv)'):''),a);let d=place&&localIds.includes(id)?localData[id]:current[id];if(id==='security'){sverige(d,a);continue}if(!d){el('p',enabled.includes(id)?'Uppgifter saknas.':place&&localIds.includes(id)?'Lokala data inväntas.':'Datakälla ännu inte aktiverad.',a);continue}let status=el('small',d.error?'Fel · '+d.error:'Hämtad: '+fmt(d.time),a);status.className=d.error?'error':'ok';if(!d.error&&!fresh(d.time)){status.className='error';status.textContent='Äldre hämtning: '+fmt(d.time)}if(d.error&&d.time)el('p','Senaste lyckade hämtning: '+fmt(d.time),a);if(d.fallback)el('p','Reservkälla används',a);if(d.entries)topicEntries(d,a,id);if(d.source){let l=el('a','Källa',a);l.href=d.source;l.target='_blank';l.rel='noopener noreferrer'}for(const [key,value] of Object.entries(d.metrics||{})){el('p',key,a);el('strong',typeof value==='number'?value.toLocaleString('sv-SE',{maximumFractionDigits:2}):String(value??'Saknas'),a);let cutoff=Date.now()-Number($('range').value)*86400000;let vals=(place&&localIds.includes(id)?localHistory():history).filter(h=>Date.parse(h.time)>=cutoff).map(h=>({t:Date.parse(h.time),v:h.data?.[id]?.metrics?.[key]})).filter(x=>typeof x.v==='number'&&Number.isFinite(x.v));if(vals.length===1)el('small','Historik: 1 mätning, diagram visas efter nästa.',a);if(vals.length>1){let lo=Math.min(...vals.map(x=>x.v)),hi=Math.max(...vals.map(x=>x.v));let svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 300 110');let line=document.createElementNS(svg.namespaceURI,'polyline');line.setAttribute('points',vals.map((x,i)=>`${10+280*(x.t-vals[0].t)/(vals[vals.length-1].t-vals[0].t||1)},${95-80*(x.v-lo)/(hi-lo||1)}`).join(' '));line.setAttribute('stroke','#38bdf8');line.setAttribute('stroke-width','2');line.setAttribute('fill','none');svg.append(line);a.append(svg);el('small',`Min ${lo} · Max ${hi} · ${vals.length} mätningar`,a)}}if(id==='solar'&&typeof d.metrics?.['Kp-index']==='number'){let kp=d.metrics['Kp-index'];let m=el('meter','',a);m.min=0;m.max=9;m.low=4;m.high=5;m.optimum=0;m.value=kp;el('p',kp>=5?'Geomagnetisk storm enligt Kp-skalan':'Under stormgränsen Kp 5',a)}if(id==='disasters')map(d.points,a);for(const item of d.items||[])el('p',item,a)}}$('range').onchange=render;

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
  if(place) loadLocal()
  setInterval(checkAge,30000)
  function resume(){
    if(document.hidden) return
    checkAge()
    if(Date.now()-lastAttempt>=60000) refresh()
  }
  document.addEventListener('visibilitychange',resume)
  window.addEventListener('pageshow',resume)
  window.addEventListener('online',refresh)
  setInterval(()=>{if(!document.hidden){refresh();if(place) loadLocal()}},900000)
}
if('serviceWorker'in navigator&&window.isSecureContext)navigator.serviceWorker.register('sw.js').catch(()=>{});

async function json(url){let r=await fetch(url);if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
async function loadLocal(){
 const p=place;if(!p)return;localData={...Object.fromEntries(localHistory().flatMap(h=>Object.entries(h.data))) };redraw();
 const base='latitude='+encodeURIComponent(p.latitude)+'&longitude='+encodeURIComponent(p.longitude)+'&timezone=auto';
 const forecast='https://api.open-meteo.com/v1/forecast?'+base+'&current=temperature_2m,relative_humidity_2m,surface_pressure,wind_speed_10m,precipitation,soil_moisture_0_to_1cm,soil_temperature_0cm&daily=sunrise,sunset,daylight_duration&forecast_days=1';
 const shared=json(forecast);
 const air='https://air-quality-api.open-meteo.com/v1/air-quality?'+base;
 const end=new Date(Date.now()-7*86400000).toISOString().slice(0,10),start=new Date(Date.now()-36*86400000).toISOString().slice(0,10);
 const archive='https://archive-api.open-meteo.com/v1/archive?'+base+'&start_date='+start+'&end_date='+end+'&daily=temperature_2m_mean,precipitation_sum';
 const jobs={
 weather:[forecast,d=>({metrics:{'Temperatur °C':d.current.temperature_2m,'Luftfuktighet %':d.current.relative_humidity_2m,'Lufttryck hPa':d.current.surface_pressure,'Vind km/h':d.current.wind_speed_10m,'Nederbörd mm':d.current.precipitation}})],
 astronomy:[forecast,d=>({metrics:{'Dagsljus timmar':d.daily.daylight_duration[0]/3600},items:['Soluppgång: '+d.daily.sunrise[0],'Solnedgång: '+d.daily.sunset[0]]})],
 environment:[air+'&current=pm10,pm2_5,european_aqi',d=>({metrics:{'PM10 µg/m³':d.current.pm10,'PM2,5 µg/m³':d.current.pm2_5,'Europeiskt luftkvalitetsindex':d.current.european_aqi},items:['Modellberäknad luftkvalitet.']})],
 hydrology:[forecast,d=>({metrics:{'Markfukt m³/m³':d.current.soil_moisture_0_to_1cm,'Marktemperatur °C':d.current.soil_temperature_0cm}})],
 climate:[archive,d=>{let t=d.daily.temperature_2m_mean,r=d.daily.precipitation_sum;if(t.length!==30||r.length!==30||[...t,...r].some(x=>!Number.isFinite(x)))throw Error('Ofullständig period');return {metrics:{'Medeltemperatur 30 dagar °C':t.reduce((a,b)=>a+b,0)/30,'Nederbörd 30 dagar mm':r.reduce((a,b)=>a+b,0)},items:[start+' – '+end+' · historisk modellserie']}}]
 };
 await Promise.all(Object.entries(jobs).map(async ([id,[url,parse]])=>{let result;try{result={...parse(await (url===forecast?shared:json(url))),source:url,time:new Date().toISOString()};}catch(e){result={error:e.message}}if(place===p){if(!result.error){localData[id]=result;rememberLocal(p,id,result);await saveArchive()}else localData[id]={...localData[id],error:result.error};redraw()}}));
}
function choose(p){place=p;try{localStorage.setItem('ais-place',JSON.stringify(p))}catch{};$('placeStatus').textContent='Vald ort: '+p.name;loadLocal()}
$('placeStatus').textContent=place?'Vald ort: '+place.name:'Ingen egen ort vald. Visar Hebys arkiv.';
$('placeForm').onsubmit=async e=>{e.preventDefault();let box=$('placeResults');box.replaceChildren();try{let d=await json('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent($('placeQuery').value.trim())+'&count=10&language=sv&format=json');for(const p of d.results||[]){let b=el('button',[p.name,p.admin1,p.country].filter(Boolean).join(' · '),box);b.type='button';b.onclick=()=>{choose({name:p.name,latitude:p.latitude,longitude:p.longitude});box.replaceChildren()}}if(!d.results?.length)el('p','Ingen ort hittades.',box)}catch(e){el('p','Sökning misslyckades: '+e.message,box)}};
$('resetPlace').onclick=()=>{place=null;localData={};try{localStorage.removeItem('ais-place')}catch{};$('placeStatus').textContent='Ingen egen ort vald. Visar Hebys arkiv.';render()};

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
