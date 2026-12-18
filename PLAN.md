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

### Designöverlämning

[Startprompt](HANDOVER.md) · [Designuppdrag](DESIGN_BRIEF.md) · [Granskning](UI_UX_AUDIT.md) · [Testfall](DESIGN_REQUIREMENTS.md)

1. Bekräfta öppna detaljfrågor inom Global Observatory.
2. Jämför mobil- och datorförslag för samma data. Dokumentera val och testplan mot D1–D4.
3. Efter godkänd plan bygger Codex prototyper i separat gren. Följ D4 före sammanslagning.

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
