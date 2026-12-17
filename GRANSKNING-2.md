# AiSpheria Intelligence 1.11 · andra granskningen

17 december 2026 · commit 3461fdb · jämför GRANSKNING.md

**Beslut för nästa version** — Prioritera tillförlitlig visning och återställning. Åtta gröna enhetstester täcker inte de tre användarflöden som föll i webbläsaren.

## 1. Spara det som faktiskt har hämtats

**Nytt, högsta prioritet.** I en tom profil blockerades enbart nätanropet till history.json. Skärmen visade 12 kompletta moduler och en delvis hämtad. Lagringspanelen stod kvar på ”Läser lokal lagring…”. Efter omladdning med båda datafilerna blockerade återstod noll moduler. I det omvända testet hindrade fel på current.json även hämtningen av historik.

I app.js, init på rad 141, ligger båda hämtningarna och saveArchive i samma sekventiella try-block. Ett nätverksundantag avbryter kedjan. Ett HTTP-felsvar som returnerar en Response kan ge ett annat utfall.

**Godkänt när** aktuell bild och historik hämtas oberoende, varje lyckat svar överlever en offlineomladdning och tidigare giltiga data bevaras. Testa nätavbrott, HTTP 500 och ogiltig JSON separat för varje fil. Visa vad som kunde sparas.

## 2. Återställ hela säkerhetskopian

**Uppflyttad från fjärde plats.** Exporten innehöll 13 historikposter och en aktuell bild. Efter import i en annan tom profil med datahämtning blockerad innehöll en ny export 13 historikposter och current var null. Appen visade ”0 kompletta · 0 delvis · 0 med fel”. Ett tidigare test i samma profil kunde inte upptäcka detta.

Importen på rad 180 läser history och places men ignorerar current. Historiken saknar dessutom vissa detaljer avsiktligt. Att lägga filen i Drive löser inte felet.

**Godkänt när** export → tom profil → import → omladdning → ny export bevarar orter, tider, varningar, källor och aktuella värden. Validera importerade fält och länkar. Skriv inte över nyare lokal information. Visa importerad information som sparad, med ursprunglig kontrolltid. Verifiera sedan samma kedja med en privat Drive-kopia.

## 3. Visa ålder och täckning separat

**Bekräftat.** Vid simulerad tid fyra timmar efter insamlingen saknades åldersvarningen tills render anropades igen. Därefter varnade kortet men räknaren stod kvar på 12 kompletta och en delvis hämtad. Vid helt uteblivna data blev det noll fel. Räknaren granskar bara moduler som redan finns i current.

**Godkänt när** vyn skiljer på saknat, gammalt, delvis och aktuellt underlag. Räkna mot 13 aktiverade moduler. De fem planerade ska redovisas separat. Verifiera precis före och efter tre timmar samt vid återgång till en bakgrundsflik. Bevara öppna paneler.

## 4. Kontrollera schemat innan slutsatser om driften

**Öppet.** GitHub Actions hade ett timschema men inga synliga körningar med händelsen schedule vid kontrollen. De tre senaste körningarna var manuella. Detta bevisar varken schemabrott eller fungerande automatisk drift. Ett lyckat jobb kan innehålla modulfel.

**Godkänt när** två schemakörningar kan följas från jobb-ID till nya tider i båda publicerade datafilerna. Kontrollera även att modulfel syns i körningens sammanfattning.

## Därefter

- Behåll separat granskningsdatum för motiveringar och myndighetsnivå. Prova ändrad rapport med oförändrad nivå 3. Tidigare resonemang ska tydligt märkas som historiska.
- Gör de 13 aktiva ämnena lätta att hitta på Android. Behåll de fem inaktiva under en separat rubrik. Mät med fysisk telefon och skärmläsare innan tillgängligheten bedöms som godkänd.

## Metod och avgränsning

[Superpowers Systematic Debugging](https://github.com/obra/superpowers/blob/main/skills/systematic-debugging/SKILL.md) användes för att isolera fel i hämtning, visning och lagring. [ECC Verification Loop](https://github.com/affaan-m/everything-claude-code/blob/main/skills/verification-loop/SKILL.md) användes för att skilja godkända kontroller från återstående verifiering.

- Lokal Chromium vid 360 × 800, separata profiler, service worker avstängd för att isolera datalagret. Nätfel simulerades för datafilerna. Testet avser inte en fullständig offlineinstallation på Android.
- Åtta av åtta Python-tester godkända. JavaScript-syntax och git diff --check godkända. Ingen separat bygg-, typ- eller lintkonfiguration tillämpades. Täckningsgrad mättes inte.
- Begränsad sökning efter vanliga nyckelmönster i spårad kod gav inga träffar. Full säkerhetsrevision och verklig Drive-återställning ingick inte.
- Inga ändringar av drift, appkod eller användardata. Föregående granskning bevarad.
