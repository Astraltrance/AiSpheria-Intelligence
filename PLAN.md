# Projektplan

## 2.0 – Obligatorisk ombyggnad av design och användarupplevelse (planerad)

Användarens godkända inriktning 2026-12-17: AiSpheria Global Observatory. Skärmbilder av 1.16 visar smal innehållsyta, stora tomrum, vertikalt staplade mätvärden, diagram utan axlar och jordbävningspunkter på koordinatnät utan kontinenter. Enbart färgbyte räcker inte. Följande är krav för kommande designarbete, inte redan levererade funktioner.

### D1 – Gemensamt designsystem och navigation
- [ ] Utnyttja desktopbredden med responsivt rutnät, permanent grupperad sidomeny med ikoner och tydlig aktiv modul; på mobil kompakt tillgänglig meny.
- [ ] Samla CSS i ett konsekvent designsystem med typografi, avstånd, färgtokens, komponenter, ljus/mörk variant och tydliga fokuslägen.
- [ ] Flytta inställningar och arkivverktyg från primär informationsyta utan att förlora funktioner.
- [ ] Anpassningsbar översikt med kompakta nyckeltal, prioriterade händelser och genvägar till alla 18 områden. Begränsa dekorativa bilder och tomrum.

### D2 – Modulunika vyer
- [ ] Väder: stora aktuella värden, väderikoner, vindkompass, lufttryck, nederbörd och prognos; skilj observation från modell/prognos.
- [ ] Jordbävningar: geografiskt korrekt världskarta med kontinenter, zoom, magnitudfilter, klickbara markörer och synkroniserad händelselista. Visa endast källstödda koordinater och ange kartlicens.
- [ ] Sveriges lägesbild: dedikerad nationell lägescentral med Sverigekarta för geografiskt verifierade händelser, prioriterade VMA, officiell terrorhotnivå med motivering och källa, separata militära, civila och cyberrelaterade flöden. Okänd geografi och källfel får inte döljas. Ingen egen sammanvägd hotnivå.
- [ ] Rymdväder: källmärkta solbilder, Kp-skala, solvind, geomagnetiska indikatorer och norrskenskarta när data finns.
- [ ] Övriga områden: välj visualisering efter datatyp; undvik identiska generiska kort för alla moduler.

### D3 – Diagram, historik och interaktion
- [ ] Diagram med tidsaxel, värdeaxel, enheter, läsbara skalor, mätpunkter, pek-/tangentbordsinteraktion och periodval. Visa luckor som luckor; ingen fabricerad historik.
- [ ] Kompakta trendkort för överblick, större detaljdiagram på begäran; tydlig hantering av konstanta serier och få mätningar.
- [ ] Data Explorer med historiska jämförelser, filtrering och befintlig JSON/CSV-export.
- [ ] Valbara teman och ordning på översiktsmoduler sparas lokalt. Diskreta animationer respekterar reduced motion.

### D4 – Leverans och acceptans
- [ ] Utveckla i separat gren/förhandsvisning före godkänd sammanslagning. Visa fungerande prototyper och skärmbilder för desktop och mobil.
- [ ] Kontrollera 320, 360, 768, 1440 och 1920 px, 200 % zoom, tangentbord, skärmläsare, kontrast och pekytor. Inga oavsiktliga horisontella rullningar eller avklippta kontroller.
- [ ] Verifiera samtliga 18 moduler, kartfilter, diagram, källstatus, saknade data, offline, versionscache, ortsval, arkivimport och export. Bevara befintliga dataformat och historik.
- [ ] Behåll GitHub Pages/Actions, svensk text, Androidstöd och lokal lagring; ingen AI, egen server, Google Drive eller obligatorisk betaltjänst. Nya kart-/bildkällor ska ha dokumenterad licens och rimlig reservvy.
- [ ] Designgodkännande och fungerande regressionstester krävs innan 2.0 markeras färdig. Befintliga drift- och källproblem följs upp parallellt.

## Arbetsplan efter användarens synpunkter 2026-12-20

Varje steg görs i grenen, testas enligt AGENTS.md, visas för användaren och slås ihop som en egen PR. Designsteg (4 och 5) visas som skisser för godkännande innan koden ändras.

1. **Hela tidsserier även för egen ort (samma orsak som urtavlan).** Egen ort har bara webbläsarens egna hämtningar för luftkvalitet (PM10, PM2,5, EAQI), hydrologi (markfukt och marktemperatur) och nederbörd. Hämta Open-Meteos timvärden med past_days även för dessa, och visa nederbörd som timsumma (mm/h) i en egen serie. Gå igenom alla 18 områden och se om historiken har luckor från tiden före den externa klockan. Pröva att insamlingen för Heby också hämtar senaste dygnets timvärden, så att en utebliven körning inte ger luckor. Klart när: ingen modul för egen ort har luckor som beror på att appen var stängd.
2. **Vindriktning och byar.** Open-Meteo har wind_direction_10m och wind_gusts_10m, men insamlingen hämtar bara vindstyrka. Lägg till båda i collect.py och för egen ort. Vindcellen får en riktningsvisare och en ring för byar. Det sista dygnets riktningar visas som en liten vindros. Klart när: riktning och byar syns för Heby och egen ort, och saknade värden skrivs ut som saknade.
3. **Drivmedelspriser och oljepris (beslutat 2026-12-20: inga nycklar).** Drivmedel: samma källa som bensinpriserna.se, nämligen Preems listpriser (www.preem.se/foretag/listpriser/). Sidan har en HTML-tabell med pris inklusive moms och giltighetsdatum för bensin 95, bensin 98, diesel, HVO100, E85 och fordonsgas, uppdaterad dagligen. Läs tabellraderna, godta bara kända produkter och kr/l eller kr/kg, och redovisa fel om bensin 95 eller diesel saknas. Priserna är listpriser (riktpriser), inte stationspriser. Preems historikfil (2008–) kan fylla historiken i ett senare steg. Olja: EIA:s dagliga Brent-serie (RBRTE, USD per fat) som Excel-fil utan nyckel (www.eia.gov/dnav/pet/hist_xls/RBRTEd.xls). Den är fri amerikansk statlig data med några dagars fördröjning och läses med xlrd (fast version i arbetsflödet). FRED nekade automatiska anrop och användes inte. Isolera källorna och testa tomt svar, ändrat format och avbrott.
4. **Jordglob och platsdata.** S4-skissen hade en ortografisk trådglob för jordbävningar, men implementationen blev en platt karta. Det var en avvikelse som inte stämdes av. Bygg en roterbar glob (dra, piltangenter, centrering på största händelsen, inga animationer vid minskad rörelse). Beslutat 2026-12-20: globen visas först och den platta kartan är ett alternativ man kan växla till. Lägg till lager: jordbävningar, NASA EONET-händelser (insamlingen behöver spara koordinater), ISS-position och senare Sverigekarta för SMHI och Polisen. Klart när: lagren går att slå av och på och fungerar med tangentbord, på mobil och offline.
5. **Egna ikoner.** Ritningsstil (linjer, raka hörn, signalfärg bara för status): en ikon för vart och ett av de 18 områdena samt för tema, rörelse, inställningar och historik. Inbäddad SVG utan externa bibliotek. Skisser visas för godkännande först.

## 2.0 beta 9 – Säkerhet och integritet

- Ogiltiga tal (NaN, Infinity) från en källa stoppas i insamlingen. Tidigare kunde ett sådant tal göra hela lägesbilden oläsbar.
- `history.json` gallras: punkter och listor efter 2 dygn, en mätning per sex timmar efter 30 dygn, inget äldre än 400 dygn. Dagsarkiven behåller alla mätningar.
- Polisens beskrivningar och försvunna personer sparas inte. Äldre dagsarkiv städas vid nästa insamling.
- Insamlingen körs utan skrivrätt. Ett separat jobb sparar datafilerna. Actions och xlrd är låsta till exakta versioner.
- Innehållsskydd (CSP) på sidan, och en integritetspolicy som namnger mottagarna och länkas från sidfoten.
- Publiceringen försöker en gång till efter 30 sekunder om GitHub inte hittar sidans paket (2027-01-02).

## 2.0 beta 8 – Polisens punkter, mobilmeny och diagramval

**Mobilmeny med ikoner.** Användaren rapporterade 2026-12-21 att alla ikoner inte syntes i mobilversionen. Mobilmenyn var en rullista, och en rullista kan inte visa ikoner. Den ersattes av knappen "Alla områden", som fäller ut samma lista som sidomenyn med nummer, ikon och status. Listan stängs när man väljer ett område. check_115 testar den nya menyn.

**Diagram av och på i mobilläget.** Knappen "Diagram" i sidhuvudet syns under 1000 px. Avstängd visar översikten bara värden och text: urtavlan, linjalerna, minikurvorna, Kp-skalan och vindcellen ersätts av värdena, och förklaringarna till diagrammen döljs. Kartor, glob och listor visas som vanligt. Valet sparas i webbläsaren och påverkar inte datorläget. Verifierat vid 360 px: valet sparas efter omladdning, inga diagram i översikten när det är avstängt, alla diagram vid 1440 px och ingen överflödning.

**Polisens punkter.** Den första insamlingen efter beta 7 (2026-12-21 05:06 UTC) gav koordinater för alla 20 händelser. Polisens position gäller oftast länet, inte orten, så händelser i samma län fick samma punkt. Bara 15 av 20 punkter syntes. Nu sprids händelser på samma plats i en ring runt punkten, och träffytorna ligger i ett lager under punkterna så att ett klick alltid väljer den punkt man pekar på. Verifierat med den riktiga insamlingen: 20 punkter på 20 olika platser, och klick på var och en väljer rätt händelse vid 1440 och 360 px.

## 2.0 beta 7 – Steg 4b: Sverigekarta och steg 5: ikoner

Skisserna godkändes 2026-12-21 ("Godkänd, bygg in båda").
- **Sverigekarta** i Sveriges lägesbild (före områdesmenyn) och i översiktens lägesbild. Länen kommer från Natural Earth 1:10m admin 1 (public domain), förenklade till 30 kB (geo/sverige-lan.json, byggd med scripts/build_lan.py) och sparade i offlinecachen.
- Länen skrafferas efter SMHI:s högsta nivå i länet. Meddelande, gul och orange varning får allt tätare skraffering, och röd varning fyller länet helt. Polisens händelser visas som punkter. Insamlingen sparar Polisens egna koordinater (`location.gps`) som `lat` och `lon` när de ligger inom Sverige. Saknas de placeras punkten vid länets mitt, och det står i kartans källrad.
- SMHI och Polisen kan slås av och på. Klick på ett län filtrerar listorna via samma områdesval som menyn, och "Visa hela Sverige" återställer. I översikten öppnar ett klick lägesbilden med länet valt. Punkterna kan väljas med pekare och tangentbord (Enter eller mellanslag) och visar händelsen med länk till Polisen.
- Fel syns: om kartfilen saknas eller är ogiltig står "Sverigekartan kunde inte laddas. Listorna nedan gäller." Om SMHI eller Polisen inte kunde läsas står det i kartan. Händelser utan plats räknas upp.
- **Ikoner** (steg 5): 24 linjeikoner på 24-rutnät, linje 1,5, raka ändar och hörn, ingen fyllning, färg från texten. De används i sidomenyn, mobilmenyns genvägar, katalogen över alla områden, knapparna Tema och Rörelse och rubrikerna Inställningar och Historik.
- Statusmarkören ändrades enligt skissen: aktuella data visar ingen markör, delvis eller äldre data visar en skrafferad orange fyrkant och fel eller saknade data en fylld orange fyrkant. Skärmläsare får status som text som tidigare.
- Verifierat med testdata: översikt, detaljvy, mobil 360 px, ljust tema, klick på län och punkt, tangentbord, lagerknappar, kartfil som saknas eller är trasig, SMHI med hämtfel och tomt Polisen-svar. Ingen överflödning vid 320–1920 px och inga sidfel. Polisen kan inte nås från testmiljön, så riktiga koordinater kontrolleras efter första insamlingen.

## 2.0 beta 6 – Steg 4: jordglob med platslager

Skissen godkändes 2026-12-20 ("Globen ser bra ut, bygg in den i appen"). Globen ersätter den platta jordbävningskartan i översikten (§07 Jordbävningar och platsdata) och visas också i vyerna för jordbävningar, globala naturhändelser och satelliter.
- Ortografisk trådglob i ritningsstil: kustlinjer som linjer och gradnät på 30°. Valet markeras i signalfärg. Den platta kartan är en växling, och valet sparas i webbläsaren.
- Tre lager som kan slås av och på: jordbävningar (USGS), naturhändelser (NASA EONET) och ISS. ISS-spåret visar ±40 minuter som storcirkelbågar.
- Globen vrids genom att dra (på pekskärm horisontellt, så att sidan går att rulla) eller med piltangenterna. Home centrerar största skalvet, och det finns knappar för Sverige och för att vrida ±30°. Vid minskad rörelse eller avstängd rörelse hoppar globen direkt.
- Listan bredvid visar alla platser i valda lager, markerar platser som ligger på baksidan och är synkad med globen. Varje modulvy väljer sitt lager först: skalv, händelse eller ISS.
- Insamlingen sparar EONET-koordinater (senaste geometrin, medelpunkt för polygoner, kategori på svenska) och ISS-positionen som tal (scripts/places.py, scripts/topics.py).
- ISS hämtas direkt i webbläsaren från Where the ISS at? utan nyckel, högst en gång per minut. Vid fel visas insamlingens position, märkt "äldre", och felet skrivs ut. Utan kustlinjer, till exempel offline utan cache, visas gradnätet och ett meddelande.
- Verifierat med testdata: dra, piltangenter, val i listan, lagerknappar, växling och sparat val, satellitvyn med direkt ISS-position, naturhändelsevyn med fel i ISS-hämtningen, ljust tema och kustlinjer som inte kan läsas. Ingen överflödning vid 360–1920 px och inga sidfel. EONET och Where the ISS at? kan inte nås från testmiljön. Riktiga koordinater kontrolleras efter första insamlingen.
- Kvar i steg 4: Sverigekarta för SMHI och Polisen (klar i beta 7).

## 2.0 beta 5 – Diagramskala, källrad och genomgång av luckor

- **Diagramskala.** Diagrammens ritbredd var begränsad till 1200 px, och nyckeltalens minikurvor ritades alltid 240 px breda. På breda skärmar förstorades därför texten (×1,3 vid 1920 px, minikurvor ×3,3 vid 2560 px). Det syntes som en dubbel "°C" under temperaturen (rapporterat 2026-12-20). Nu följer ritbredden den verkliga bredden, och samtliga diagram mättes till skala 1,00 vid 360, 1440, 1920 och 2560 px. I detaljvyn visas enheten bara vid avläsningen, inte en gång till på diagrammets axel.
- **Källrad.** Länken "Källa" stod ensam mitt i detaljvyn. Nu ligger den sist i vyn som "KÄLLA värdnamn".
- **Genomgång av luckor, 2026-12-20.** Historiken i nuvarande format börjar 2026-12-17 17:06 UTC. Inom de senaste sju dygnen finns 10 körningsluckor på 2–7 timmar, alla från 17–19 december, då GitHubs schema var ensam utlösare. Sedan Apps Script-utlösaren startades (2026-12-19 cirka 20 UTC) har insamlingen körts varje timme utan luckor. Luckorna är gemensamma för alla områden och försvinner ur 7-dagarsvyn efter 2026-12-26. Reservkällan MET Norway (2 av 48 körningar) ger andra mätvärden än Open-Meteo, till exempel saknas markfukt. Timvärdena fyller de serierna.
  - Fylls redan: väder, hydrologi och miljö (Open-Meteos timvärden).
  - Kan fyllas från källans egen historik utan nyckel: Kp-index (NOAA, 3-timmarsvärden), solvind (NOAA, 7 dygn), spotpris SE3 (elprisetjustnu.se per dag), valutor (Frankfurter, dagsvärden), jordbävningar M4,5+ per dygn (USGS veckoflöde), dagsljus (beräkningsbart) och CISA-sårbarheter (tilläggsdatum).
  - Kan inte återskapas: antal poster i nyhets- och myndighetsflöden, EONET-händelser, satellitpositioner och drivmedel. Preems historikfil ligger på en värd som inte är tillåten.

## 2.0 beta 4 – Steg 1–3: timvärden överallt, vindriktning, drivmedel och olja

- **Steg 1 (delvis klart).** Utfyllnaden med Open-Meteos timvärden gäller nu både Heby och egen ort, för väder (temperatur, luftfuktighet, lufttryck, vind, vindriktning, byar), hydrologi (markfukt, marktemperatur) och miljö (PM10, PM2,5, EAQI). Modellvärden läggs bara i uppehåll på mer än 75 minuter mellan riktiga mätningar och minst 15 minuter från dem. De ersätter aldrig en mätning och sparas inte. Diagrammen anger antalet modellberäknade timvärden separat. Kvar: nederbörd som timsumma (mm/h) och timvärden i själva insamlingen. Med fejkade svar för 7 dygn och var tredje insamling bortplockad gav urtavlan och väderdiagrammen inga luckor. Utan timvärden visades luckorna (6 på urtavlan, 16 i diagrammen).
- **Steg 2 (klart).** Insamlingen och egen ort hämtar wind_direction_10m och wind_gusts_10m. Vindcellen har riktningsnål, streckad ring för byar och en vindros med 16 sektorer för senaste dygnet. Riktningen skrivs i klartext (till exempel "från SV, 225°"), och om den saknas står det "Riktning saknas". I väderdetaljen visas riktningen i rosen i stället för som kurva.
- **Steg 3 (klart).** Nytt område: Drivmedel och olja (scripts/fuel.py). Det innehåller Preems listpriser för bensin 95 och 98, diesel, HVO100, E85 och fordonsgas, samt Brent i USD per fat från EIA. Källorna är isolerade. Om EIA svarar med fel används föregående Brentvärde om det är högst 21 dagar gammalt, och det redovisas. Om bensin 95 eller diesel saknas räknas Preem som fel. xlrd 2.0.1 installeras i arbetsflödet. En skarp körning gav alla sex priserna och Brent 83,33 USD (2026-12-15). Översiktens nyckeltal visar bensin 95 och Brent.
- Verifierat: enhetstester (16), node --check, git diff --check, check_115, check_p0, layoutkontroll 320–1920 px i ljust och mörkt tema (ingen överflödning, ingen för liten text) samt webbläsartester av översikten, väderdetaljen, drivmedelsvyn, egen ort och fel vid hämtning av timvärden. Open-Meteo begränsar anrop från testmiljön, så timvärdena testades med fejkade svar.

## 2.0 beta 3 – Timvärden för egen ort

GitHubs insamling gäller Heby. För en egen ort fanns tidigare bara de hämtningar som webbläsaren gjorde medan appen var öppen, så urtavlan och väderdiagrammen visade mest luckor (rapporterat för Södertälje 2026-12-20). Nu hämtas Open-Meteos timvärden för de senaste sju dygnen (temperatur, luftfuktighet, lufttryck och vind; samma modellkälla som de aktuella värdena) och används tillsammans med de sparade hämtningarna. Timvärdena hålls bara i minnet. Nederbörd fylls inte i, eftersom timsumma och aktuellt värde har olika innebörd. Om hämtningen misslyckas visas luckor som tidigare. Verifierat med fejkade svar: inga luckor med timvärden, luckor kvar vid fel.

## 2.0 beta 2 – Pålitlig insamling (prioritet 1)

GitHubs schemalagda körningar uteblev: 3 av cirka 18 körningar den 17–18 december 2026. Alla körningar som startade lyckades. Åtgärd: Google Apps Script (insamling/Kod.gs) startar Collect and publish via workflow_dispatch varje timme med en fingranulerad token (endast Actions i detta repo, sparad som skriptegenskap). GitHubs schema behålls som reserv. Guide i INSAMLING.md. Appen visar en varning högst upp om ingen insamling har publicerats på över två timmar.

Verifierat lokalt: skriptets felhantering med fejkade Google-tjänster (lyckat anrop, nytt försök efter serverfel, nätverksfel, 401, 404 och saknad token) samt varningen i appen. Skriptet sattes upp 2026-12-19. Utlösaren startar insamlingen varje timme vid ungefär minut 05 (21:05, 22:05 och 23:05 UTC). Körning 32 fallerade 22:05 UTC: den köade bakom schemakörning 31, men checkade ut main från beställningstillfället och fick därför sin push nekad. Rättat i collect.yml: checkout av senaste main när jobbet startar och upp till tre försök med pull --rebase före push. Kvar: följ ett dygns körningshistorik.

## 2.0 beta 1 – Orbital ritning (förhandsvisning i gren, ej publicerad)

Användaren valde designriktningen S4 · Orbital ritning med vinden som symmetrisk cell (skisser på claude.ai-designytan, 2026-12-18). Korta animeringar (under 1 s) vid ny mätning godkändes; inget får vara i gång hela tiden.

Infört i grenen:
- Designsystem i ui.css: färgtokens, mörkt tema (ritning) och ljust tema (papper), en signalfärg för nu, luckor, fel och gränser, monospace och smal rubrikstil, registreringsmärken och fokusmarkering. Tema och rörelse väljs i ritningshuvudet och sparas lokalt.
- Grupperad sidomeny med statusmarkör per område från 1000 px; på mobil knappar och väljare som tidigare.
- Översikt med numrerade sektioner: temperatur som 24-timmars urtavla med luckor, avläsning med linjaler, datablad med trendlinjer, vind som symmetrisk cell, Kp-skala, Sveriges lägesbild, nyhetsurval, jordbävningar på världskarta med synkroniserad lista och katalog över alla 18 områden.
- Modulvyer: modulspecifik huvudbild för väder, rymdväder, luftkvalitet, energi, astronomi och jordbävningar. Alla mätvärden har diagram med tids- och värdeaxel, enhet, luckor, mätpunkter samt avläsning med pekare och piltangenter. Diagrammen ritas i verklig bredd så att texten är läsbar på mobil utan sidscroll.
- Korta animeringar vid ny insamling. Stängs av med knappen eller systemets minskade rörelse.

Verifierat lokalt: enhetstester, node --check, git diff --check, scripts/check_115.py och scripts/check_p0.py med Chromium. Skärmbilder vid 320, 360, 768, 1440 och 1920 px i mörkt och ljust tema utan horisontell rullning eller sidfel. Diagramtext mätt i översikt, väder, rymdväder, luftkvalitet och energi vid 320, 360, 768, 1000, 1100, 1250 och 1440 px: ingen under 10,5 px. Avläsning med tryck testad i emulerad Android-telefon.

Kodgranskning av underagent gav bland annat dessa rättelser: avläsning med finger, helt tomt dygn som lucka i urtavlan, saknade värden visas som saknade (inte som "Bra" eller "Under stormgränsen"), urtavlans luckgräns följer diagrammens regel, kartan laddas om efter fel när nätet kommer tillbaka, ogiltig magnitud filtreras, negativa elpriser, 44 px menyknappar, status för skärmläsare i text och aria-current, tydligare axlar, uppdateringsblink under 1 s och textstorlek styrd av ytans bredd (container queries). aurora.webp används inte längre av sidan men ligger kvar tills vidare.

Efter granskning av skärmbilder: kompaktare ritningshuvud på mobil (versionsrutan döljs under 600 px, tema och rörelse på egen rad), inställningar och historik flyttas under korten på mobil så att data syns på första skärmen, sektionsstatus på en rad. På bred skärm har Kp-skalan hel bredd och vinden står i par med nyhetsurvalet med lika höga ramar, så att rutnätet saknar tomma fält. Kontrollerat utan sidscroll vid 300, 320, 360 och 412 px.

Publicering 2026-12-18: version, app.js, ui.css och data verifierade på den publika adressen, men geo/land-110m.json gav 404 eftersom Publish Pages kopierar en fast fillista. Då misslyckas installationen av offlinecachen (cache.addAll). Rättat genom att kopiera geo/ och låta arbetsflödet stoppa om någon fil som sw.js förhandshämtar saknas.

Kvar före 2.0: användarens godkännande av den riktiga appen, 200 % zoom, skärmläsare, kontrastmätning, Sverigekarta, prognos och nederbörd i väder, Data Explorer, sparad ordning på översikten samt regressionstester för de nya vyerna. Kraven D1–D4 ovan markeras inte som klara förrän detta är gjort.

## 1.16 – Ny översikt

Kontrollera fyra mätkort, nyhetsurval och källstatus på mobil och dator. Testa områdesval i Sveriges lägesbild med VMA och poster utan område.

## 1.15 – Stabilitet

Kör python scripts/check_115.py från projektroten med Playwright och Chromium. Testa ändrat VMA, oförändrat stängt VMA, två samtidiga flikar, partiell import, tangentbordsval och offlineväxling mellan integritetspolicy och app. Kör även scripts/check_p0.py.

## 1.14 – P2 · mobilmeny och fem nya områden

Grupperad väljare med 18 områden. Testa alla alternativ vid 320, 360 och 1440 px, externa länkar, arkivimport och saknade källor. P1-kontroll av schemakörningar följs upp separat.

## 1.13.2 – Säpos motivering

Visa januariunderlaget vid nivå 3 och exakt matchande rapportlänk. Vid annan nivå eller ny rapport krävs ny granskning. Schemakontrollen kvarstår före P2.

## 1.13.1 – Spårbar insamling och dagsarkiv

Kontrollera att GitHub Actions visar två lyckade schedule-körningar med olika ID och att båda finns i den publicerade historiken. Manuella körningar testar flödet separat. Dagsarkiv lagras i GitHub och återläses med Importera JSON. Privat historik sparas på enheten. Inga Google Cloud-tjänster används.

## 1.12 – P0 för lagring och aktualitet

Lägesbild och historik sparas oberoende. Import i tom profil ska återställa lägesbild, historik och lokala orter. Kör python scripts/check_p0.py med Playwright och Chromium från projektroten. Testa också nekad persistens, faktiskt skrivfel, äldre kopia, nätavbrott och öppna detaljpaneler. Historiska granskningsrapporter avser 1.11.

## 1.11 – Drift och lägesbild

Gemensam prognoshämtning, reservkällor och separat status för lokal lagring och rensningsskydd. Kontrollera vid 360 och 1440 px att JSON-export och återimport fungerar även när persist nekas. Kontrollera att nyhetsfel för Säpo redovisas separat från nivån och följ nästa schemalagda körning.

## 1.10 – Bakgrund till nivå 3

Visa skälen till sänkningen 2025 i båda vyerna. Kontrollera att texten försvinner vid nivåbyte, saknad nivå och källkonflikt.

## 1.9 – Terrorhotnivå

Visa skala, källa och kontrolltid i båda vyerna. Testa bortfall och motstridiga nivåer vid ändringar.

## 1.8 – Sveriges lägesbild

Infört separata källstatusar, regionala varningar med råd, Polisens notiser, prioriterad VMA-visning och äldre bedömningar i en egen sektion. Insamling och presentation ska fungera även när Säpo inte kan läsas.

## Nästa prioriteringar

1. Följ upp källstatus efter nästa schemalagda insamling.
2. Utvärdera länsindelning för SMHI:s geografiska områden. Exakt områdesfilter finns i 1.16. Rikstäckande VMA ska alltid visas och okänd geografi får inte döljas.
3. Visa vad som ändrats sedan föregående insamling. Använd stabila käll-ID och testa att avbrott inte tolkas som avslutade varningar.
4. Kontrollera återläsning av lokala kopior och offentliga dagsarkiv vid versionsbyte.

## Granskningshistorik

[Första granskningen](GRANSKNING.md) och [omtestet av 1.11](GRANSKNING-2.md) beskriver tidigare versioner. Projektet använder nu enbart GitHub och lokala filer. De fem felen i [granskningen av 1.14](GRANSKNING-1.14.md) åtgärdades i 1.15 och har regressionstester i scripts/check_115.py.

Inför nästa version, kontrollera även återställning och navigation på en fysisk Android-enhet med förstorad text och skärmläsare.
