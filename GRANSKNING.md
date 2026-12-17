# AiSpheria Intelligence · granskning av 1.11

Granskad version 3461fdb. Underlag är den publicerade sidan i Chromium vid 360 och 1440 px, insamlingskoden, GitHub Actions och åtta godkända enhetstester. Mobiltestet simulerar skärmstorlek. En fysisk Android-enhet har inte testats.

## 1. Visa när en lägesbild blir gammal · högst prioritet

I en öppen vy flyttades JavaScript-klockan fyra timmar förbi insamlingen. Först när historikvalet ändrades visades varningen vid hotnivån. Sammanräkningen visade fortfarande 12 kompletta moduler. I app.js görs hämtningen vid start och ålderskontrollen vid rendering.

**Godkänt när** en öppen flik markerar inaktuella uppgifter inom en minut efter tretimmarsgränsen, även offline. Kontrollera direkt vid återgång till appen. Visa senaste lyckade hämtning och senaste försök separat. Bevara öppna detaljpaneler.

## 2. Bevisa att timschemat fungerar · hög prioritet

I collect.yml finns ett timschema. De fem senaste körningarna startades manuellt. Filtret för schemakörningar gav inga träffar. Det räcker inte för att avgöra om schemat är trasigt. Ett lyckat jobb kan dessutom innehålla modulfel eftersom skriptet fångar undantag.

**Godkänt när** två schemalagda körningar har gett nya tidsstämplar i publicerad current.json och nya poster i history.json. Simulera ett källfel och kontrollera att jobbsammanfattningen redovisar bortfallet.

## 3. Skilj källans besked från redaktionell bakgrund · hög prioritet

Appen visar brittiska reseråd och tidigare beslut när nivån är 3. Samma nivå kan kvarstå när motivet förändras. Den automatiska kontrollen gäller siffran. Säpos nyhetsflöde kan saknas samtidigt.

**Godkänt när** varje förklaring har egen källa, datum och granskningsstatus. Vid en ny rapport med oförändrad nivå märks tidigare motivering som historisk. Om den aktuella motiveringen saknas framgår det direkt under siffran.

## 4. Säkerställ återställning · hög prioritet

JSON-export innehåller current men importen läser bara history och places. Historiken saknar detaljerade myndighetsflöden. Detta kan lämna en ny enhet utan den senaste lägesbilden offline.

**Godkänt när** en export kan återläsas i en tom profil med appen installerad och nätverket avstängt. Jämför orter, mättider och myndighetsflöden. Äldre import får inte skriva över nyare data. Testa även en privat Drive-kopia och nekad beständig lagring.

## 5. Gör menyn och täckningen begripliga · medelhög prioritet

Vid 360 px var menyn 1 750 px bred i ett utrymme på 336 px. Översikten visar 18 moduler medan räknaren omfattar 13. Geopolitik, smittspridning, satelliter, vetenskap och infrastruktur saknar aktiverad källa.

**Godkänt när** alla aktiva moduler går att hitta via en synlig ämnesmeny och de fem planerade ligger separat. Visa täckning och aktualitet var för sig. Testa tangentbord, skärmläsare och Android med förstorad text.

## Rekommenderad ordning

Börja med punkt 1 och 2 i samma leverans. Gör därefter källgranskning och ett fullständigt återställningstest innan fler moduler aktiveras.
