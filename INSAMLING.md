# Insamling varje timme med Google Apps Script

GitHubs schemalagda körningar (`schedule`) kan försenas eller hoppas över helt när GitHub har hög belastning. Den 17–18 december 2026 kördes bara 3 av ungefär 18 planerade körningar. Manuellt startade körningar (`workflow_dispatch`) startar däremot direkt.

Lösningen är en extern klocka. Ett litet Google Apps Script körs på Googles servrar och startar arbetsflödet **Collect and publish** varje timme. Insamling, data och publicering fungerar som förut. GitHubs eget schema ligger kvar som reserv.

Det kostar inget och kräver ingen dator, telefon eller NAS som står på. Uppsättningen tar ungefär 10 minuter.

## 1. Skapa en GitHub-token med minsta möjliga behörighet

1. Öppna GitHub → profilbilden → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. **Token name:** `AiSpheria insamling Apps Script`.
3. **Expiration:** välj 90 dagar och skriv upp slutdatumet i din kalender. Se avsnittet Underhåll.
4. **Repository access:** **Only select repositories** → välj `Astraltrance/AiSpheria-Intelligence`.
5. **Permissions** → **Repository permissions** → **Actions:** **Read and write**. Låt allt annat vara. GitHub lägger själv till *Metadata: Read*.
6. Tryck **Generate token** och kopiera token. Den visas bara en gång.

Token gäller bara GitHub Actions i det här repot. Den kan starta, avbryta och stänga av arbetsflöden och radera körningar och loggar. Den kan inte ändra kod eller data direkt. Klistra aldrig in den i chatten, i git eller i koden.

## 2. Skapa skriptet

1. Öppna [script.google.com](https://script.google.com) med ditt Google-konto → **Nytt projekt**.
2. Byt namn på projektet till `AiSpheria insamling` genom att klicka på "Namnlöst projekt" uppe till vänster.
3. Markera allt i filen `Kod.gs` och ersätt det med innehållet i [insamling/Kod.gs](insamling/Kod.gs). Spara med Ctrl+S eller diskettikonen.

## 3. Spara token som skriptegenskap

1. Klicka på kugghjulet **Projektinställningar** i vänstermenyn.
2. Längst ner: **Skriptegenskaper** → **Lägg till skriptegenskap**.
   - Egenskap: `GITHUB_TOKEN`
   - Värde: din token
3. **Spara skriptegenskaper**.

Skriptegenskaper syns bara för den som kan redigera projektet. Dela inte projektet med någon.

## 4. Provkör och godkänn behörigheter

1. Gå tillbaka till **Redigeraren** (`<>`). Välj funktionen `startaInsamling` i listan ovanför koden och tryck **Kör**.
2. Google frågar efter behörighet första gången. Välj ditt konto. Vid varningen "Google har inte verifierat den här appen" väljer du **Avancerat** → **Gå till AiSpheria insamling** → **Tillåt**. Det är ditt eget skript. Det behöver bara få anropa externa tjänster och köra utlösare.
3. Körningsloggen ska visa **Insamling startad (HTTP 204 …)**.
4. Kontrollera i GitHub → **Actions** att en ny körning av **Collect and publish** har startat. Under namnet står **Manually run by** följt av ditt GitHub-namn, eftersom skriptet använder din token (schemats körningar står som *Scheduled*). Strax efter kommer en körning av **Publish Pages**. En grön bock betyder att körningen lyckades.

Om loggen visar ett fel står det vad som behöver rättas, till exempel att token saknar behörighet.

## 5. Slå på timutlösaren

1. Välj funktionen `installeraUtlosare` och tryck **Kör**. Loggen ska visa *Utlösare skapad*.
2. Klicka på klockan **Utlösare** i vänstermenyn. Där ska `startaInsamling` stå med *Tidsstyrd* och *Varje timme*.
3. Klicka på pennan vid utlösaren och sätt **Meddelanden om fel** till **Meddela mig omedelbart**. Då skickar Google e-post om ett anrop misslyckas.

Utlösaren körs en gång i timmen men inte på en exakt minut. Det spelar ingen roll för appen.

## Kontroll efter ett dygn

- I GitHub → **Actions** → **Collect and publish** ska det finnas ungefär en körning per timme.
- I appen ska *Insamlad* aldrig vara mer än ungefär en timme gammal.
- Om ingen ny insamling har publicerats på över två timmar visar appen en orange varning högst upp.

## Underhåll

- **Token går ut:** skapa en ny token enligt steg 1 och ersätt värdet för `GITHUB_TOKEN` i steg 3. Utlösaren behöver inte göras om. Om token har gått ut får du ett felmejl från Google med beskedet *GitHub nekade token (401)*.
- **Stänga av:** ta bort utlösaren under **Utlösare**, eller återkalla token i GitHub. GitHubs eget schema fortsätter som förut.
- **Kollision med GitHubs schema:** arbetsflödet har gruppen `concurrency: collect`, så två körningar kan aldrig köras samtidigt. En körning som väntar kan ersättas av en nyare och visas då som avbruten (*cancelled*). Det är normalt. Oförändrad data ger ingen ny commit.
- **Kvoter:** ett privat Google-konto får göra 20 000 anrop per dygn och köra utlösare i 90 minuter per dygn. Skriptet använder 24 anrop på några sekunder vardera. Google kan ändra kvoterna.
