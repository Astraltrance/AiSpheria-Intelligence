# Projektplan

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
