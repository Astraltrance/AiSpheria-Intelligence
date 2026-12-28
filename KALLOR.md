# Sveriges lägesbild

Kontrolltid avser insamlingen. Händelsens tid och SMHI:s beräknade period visas separat i svensk tid. Schemat är minut 17 varje timme och kan försenas eller utebli. Därför startar ett Google Apps Script insamlingen via workflow_dispatch varje timme (se INSAMLING.md). Appen varnar om ingen ny insamling har publicerats på över två timmar. Efter tre timmar markeras uppgifterna som äldre. Vid akut fara gäller 112 och för VMA Sveriges Radio P4.

| Källa | Urval och tolkning |
|---|---|
| [Krisinformation](https://www.krisinformation.se/) | VMA och nyheter för alla län. Ett tomt svar säger inget om andra risker. |
| [SMHI](https://opendata-download-warnings.smhi.se/ibww/api/version/1/warning.json) | En post per varningsområde, inklusive hav och kommande perioder. Flera områden kan gälla samma händelse. Meddelanden redovisas separat från färggraderade varningar. |
| [Polisen](https://polisen.se/aktuellt/handelser/) | De 20 senaste publicerade notiserna i API-svaret, med rubrik, tid, län och länk. Beskrivningar och försvunna personer sparas inte, och notiserna gallras ur dagsarkiven efter 30 dagar. Urvalet är preliminärt och lämpar sig inte för brottsstatistik. |
| [Säpo och NCT](https://www.sakerhetspolisen.se/verksamheten/nct.html) | Nivå visas bara när ord och skalsteg stämmer överens i den förväntade formuleringen. [Krisinformation.se](https://www.krisinformation.se/detta-kan-handa/terrorism/) återger Säpos bedömning och används om NCT inte kan läsas. Motstridiga nivåer eller två oläsbara källor ger okänd nivå. |
| Säpo, Försvarsmakten och CERT-SE | Artikellänkar från myndigheternas webbsidor. Kontrolltid är inte publiceringstid. Sidändringar kan bryta urvalet. |

Detaljer finns i data/current.json. Från version 1.8 lagrar GitHubs historik mätvärden och insamlingsstatus för lägesbilden utan att upprepa artikeltexter varje timme. Äldre poster kan ha andra fält.

## Beslutet om nivå 3

[Regeringens redogörelse den 23 maj 2025](https://www.regeringen.se/pressmeddelanden/2025/05/sakerhetspolisen-har-beslutat-om-sankt-terrorhotniva/) förklarar sänkningen från 4 till 3. Texten är en daterad sammanfattning. Kontrolltiden i appen gäller endast nivån. Krisinformation länkar vidare till Säpos bedömning den 9 januari 2026. Granska länkarna vid nya beslut.

## Reservkällor och fördjupning i 1.11

- Open-Meteo levererar väder, soldata och ytjord i ett anrop för Heby. Vid avbrott används [MET Norway](https://api.met.no/) för prognos och soltider. Tryck vid havsnivå har en separat mätserie. Nederbördsprognosen vid markdatafel är en kompletterande uppgift. Markfukt och marktemperatur räknas då som saknade.
- [GDACS](https://www.gdacs.org/xml/rss.xml) har ett eget urval och ersätter tillfälligt NASA EONET med en separat serie. [CISA:s GitHub-kopia](https://github.com/cisagov/kev-data) används om katalogen på cisa.gov inte kan hämtas.
- När Säpos nyhetssida inte kan läsas visas länken till bedömningen om Krisinformation anger den. Det verifierar inte innehållet på Säpos sida. [Brittiska utrikesdepartementets reseråd](https://www.gov.uk/foreign-travel-advice/sweden/safety-and-security#terrorism-in-sweden) är en separat, daterad sammanfattning. Granska den vid nya beslut. Den påverkar aldrig svensk nivå.

## Aktualitet i 1.12

Webbläsaren kontrollerar åldern var 30:e sekund och när fliken blir synlig. Efter tre timmar markeras uppgifter som äldre. En synlig sida frågar efter nya filer var 15:e minut. Detta ändrar inte insamlingens timschema. Hämtningen av aktuell bild och historik är separata. Räknaren avser 13 aktiverade moduler. De fem planerade modulerna ingår inte.

## 1.13.1

Källkontrollen redovisar vilka av NCT och Krisinformation som lämnat en tolkbar nivå. Länken till rapporten är separat från siffran. En okänd rapportlänk kräver ny granskning även om nivån ligger kvar. Beslutet från maj 2025 visas som historik. GitHubs körnings-ID och händelsetyp följer med i varje ny arkivpost. Äldre poster saknar dessa uppgifter.

## 1.13.2 – Underlag för beslutet i januari

Sammanfattningen bygger på den återgivna [Säpo-artikeln från 9 januari 2026](https://www.sakerhetspolisen.se/ovriga-sidor/nyheter/nyheter/2026-01-09-fortsatt-forhojd-terrorhotniva-i-allvarligt-sakerhetslage.html) och utdraget från NCT:s årsbedömning. Artikeltexten har granskats manuellt utifrån tillhandahållet material. Automatiken kontrollerar nivån och rapportlänken. Ändringar av innehållet på samma adress kräver ny manuell granskning.

## 1.14 – Nya områden

| Område | Tolkning |
|---|---|
| Geopolitik | [FN:s nyheter om fred och säkerhet](https://news.un.org/feed/subscribe/en/news/topic/peace-and-security/feed/rss.xml). Redaktionsurval på engelska. |
| Smittspridning | [ECDC](https://www.ecdc.europa.eu/en/taxonomy/term/1310/feed) publicerar epidemiologiska uppdateringar om utbrott. Rapportantal säger inget om antalet smittade i Sverige. |
| Vetenskap | [ESA](https://www.esa.int/rssfeed/Our_Activities/Space_Science) täcker rymdforskning. |
| Infrastruktur | [Sveriges Radio](https://api.sr.se/api/v2/traffic/messages?format=json&size=100) visar trafik- och samhällsmeddelanden. Högst 100 i urvalet, 15 senaste visas. |
| Satelliter | [Where the ISS at?](https://api.wheretheiss.at/v1/satellites/25544) ger en tidsstämplad position. Positioner äldre än en timme vid insamlingen utesluts. [CelesTrak](https://celestrak.org/NORAD/elements/gp.php?GROUP=stations&FORMAT=json) ger omlopp per dygn för Tianhe. Omloppstiden är 1440 minuter delat med det värdet. |

För de tre artikelflödena visas upp till åtta rubriker. Trettiodagarstalet räknar bara daterade poster som finns kvar i respektive flöde. Kontrollera alltid artikelns datum. Historiken sparar mätvärden och dagsarkivet innehåller även den senaste lägesbilden.

## 1.15 – Visning och sparade uppgifter

Nya eller ändrade VMA öppnas när lägesbilden uppdateras. Oförändrade meddelanden behåller panelens öppna eller stängda läge. Webbsidan har ingen pushavisering. Följ Sveriges Radio P4 för VMA.

Om en nyare lägesbild saknar en tidigare sparad modul behålls modulens ursprungliga hämtningstid och en varning visas. Det gäller både nätverkssvar och import. Lokal historik från olika flikar sammanfogas per ort, tid och modul i samma IndexedDB-transaktion.

## Översikt 1.16

Kurvor visar upp till 24 mätningar per källa. Skillnaden avser föregående tillgängliga mätning. Områdesvalet matchar källans exakta benämning hos SMHI och Polisen. Havsområden och län kan därför vara separata val. VMA och poster utan område undantas. Norrskensbilden är en genererad illustration, ingen observation.

## Karta och visualisering i 2.0 beta 1

- Världskartan för jordbävningar bygger på [Natural Earth](https://www.naturalearthdata.com/) 1:110m (fri användning) i [world-atlas 2.0.2](https://github.com/topojson/world-atlas) (ISC-licens). Filen geo/land-110m.json skapas med `python scripts/build_land.py <land-110m.json>` och lagras i repot, så appen hämtar inget kartbibliotek eller externa kartrutor. Projektionen är ekvirektangulär. Om filen inte kan läsas visas koordinatnät utan kustlinjer och ett felmeddelande.
- Endast källans koordinater ritas. USGS-punkterna saknar tidsstämpel i insamlingen, därför visas bara magnitud och plats.
- Diagram ritar bara insamlade mätningar. Ett uppehåll längre än 1,6 gånger normalt mätsteg och minst 90 minuter visas som lucka (orange skraffering). Inget interpoleras.
- Vinden visas som en symmetrisk cell eftersom insamlingen bara har vindstyrka. Ingen riktning ritas.
- Luftkvaliteten placeras på Open-Meteos europeiska indexgränser 20, 40, 60, 80 och 100.

## Timvärden för Heby och egen ort (2.0 beta 4)

Webbläsaren hämtar Open-Meteos timvärden för de senaste sju dygnen för Heby (59,94 N, 16,86 Ö) eller den valda orten:
- Forecast: `hourly=temperature_2m,relative_humidity_2m,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,soil_moisture_0_to_1cm,soil_temperature_0cm&past_days=7`
- Air quality: `hourly=pm10,pm2_5,european_aqi&past_days=7`

Värdena är modellberäknade och fyller bara uppehåll på mer än 75 minuter mellan riktiga mätningar. De hålls i minnet i högst en timme och sparas aldrig i historiken. Tid räknas om med `utc_offset_seconds`. Värden som inte är tal och tider i framtiden utesluts. Källorna hämtas var för sig. Misslyckas en av dem visas luckor för de områden den gäller. Nederbörd fylls inte i.

## Vindriktning och byar (2.0 beta 4)

Open-Meteo `current=wind_direction_10m,wind_gusts_10m` (grader, varifrån vinden blåser, och km/h). Insamlingen sparar dem som "Vindriktning °" och "Byar km/h" bara när de är tal. Om Open-Meteo inte svarar används MET Norways `wind_from_direction` som riktning. MET:s kompakta prognos har inga byar. Vindrosen räknar riktningarna från det senaste dygnets mätningar och timvärden.

## Drivmedel och olja (2.0 beta 4)

- **Preem listpriser** (https://www.preem.se/foretag/listpriser/). Det är samma källa som bensinpriserna.se använder. HTML-tabellen innehåller pris inklusive moms och ett "gäller från"-datum. Listpriserna är riktpriser, inte pumppriser på enskilda stationer. Bara kända produkter godtas: bensin 95 och 98, diesel, HVO100 och E85 i kr/l, samt fordonsgas i kr/kg. Godtagbart intervall är 5–80 kr, och datumet får ligga högst tre dagar framåt. Om bensin 95 eller diesel saknas räknas källan som fel. Ingen nyckel behövs.
- **EIA Brent spot (RBRTE)** (https://www.eia.gov/dnav/pet/hist_xls/RBRTEd.xls). USD per fat, dagliga värden, publicerade med några dagars fördröjning. Det är amerikansk statlig data, fri att använda. Filen läses med xlrd 2.0.1: blad "Data 1", rubriken måste innehålla "Brent", och värdet ska vara 5–400 USD och högst 21 dagar gammalt. Filen svarar ibland med 403. Hämtningen görs om en gång, och sedan används föregående värde om det är högst 21 dagar gammalt, med en notering. FRED nekar automatiska anrop och används inte.
- Preem och EIA hämtas oberoende av varandra. Fel i den ena redovisas som delvis fel. Fel i båda gör att området visas som fel.

## Jordglobens lager (2.0 beta 6)

- **Jordbävningar:** USGS 4.5_day.geojson (som tidigare), longitud, latitud och magnitud.
- **Naturhändelser:** NASA EONET v3 `events?status=open&days=30&limit=100`. För varje händelse används den senaste geometrin: en punkt som den är, en polygon som medelvärdet av den första ringens hörn. Ogiltiga koordinater hoppas över. Kategorin översätts till svenska med en fast tabell, och okända kategorier blir "Naturhändelse". Titeln visas som källans text (textContent).
- **ISS:** Where the ISS at? (api.wheretheiss.at, ingen nyckel). Insamlingen sparar positionen vid körningen. Webbläsaren hämtar dessutom `satellites/25544/positions` med tio tidpunkter från −40 till +50 minuter, högst en gång per minut, och ritar spåret som storcirkelbågar. Vid fel används insamlingens position, märkt "äldre".
- **Kartdata:** Natural Earth 1:110m via world-atlas (geo/land-110m.json), samma fil som den platta kartan.

## Sverigekartan (2.0 beta 7)

- **Länsgränser:** Natural Earth 1:10m admin 1 (public domain), Sveriges 21 län. Förenklade med Douglas–Peucker (tolerans 0,35 enheter) och små öar under 1,5 kvadratenheter borttagna. Projektion: x = (lon − 10,5) · cos 62° · 46, y = (69,4 − lat) · 46. Filen geo/sverige-lan.json byggs med scripts/build_lan.py och ligger i git.
- **SMHI:** samma ibww-API som tidigare. Länens namn (`areaName.sv`, till exempel "Skåne län") matchas mot kartans län. Nivån tas från `warningLevel.code` (MESSAGE, YELLOW, ORANGE, RED), och länet ritas efter den högsta nivån.
- **Polisen:** polisen.se/api/events. `location.gps` ("lat,lon") sparas som `lat` och `lon` med fyra decimaler när värdet är två tal inom Sverige (lat 55–69,2, lon 10,5–24,3). Annars utelämnas koordinaterna och punkten ritas vid länets mitt. Polisens koordinater gäller oftast kommunen eller länet, inte en exakt adress.
