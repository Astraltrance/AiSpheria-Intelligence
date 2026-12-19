# AiSpheria-Intelligence
Global Observation System – Earth, Space, Security &amp; Science

[Öppna webbappen](https://astraltrance.github.io/AiSpheria-Intelligence/) i Chrome på Android och välj Lägg till på startskärmen.

## Drift

GitHub Actions kör scripts/collect.py varje timme. Eftersom GitHubs eget schema ofta hoppar över körningar startas insamlingen även av en extern klocka i Google Apps Script, se [INSAMLING.md](INSAMLING.md). Pages publicerar webbappen och data från main. Ingen egen server eller AI behövs. Lokal lagring och export hör till den enhet du använder. Google Drive-synk är inte aktiverad i detta projekt.

## Projektunderlag

- [Arbetssätt och tester](AGENTS.md)
- [Sveriges lägesbild och källornas begränsningar](KALLOR.md)
- [Leveranser och prioriteringar](PLAN.md)

## Planerad design 2.0 – Global Observatory

En fullständig ombyggnad av presentationslagret planeras: responsiv sidonavigation, modulunika vyer, riktiga geografiska kartor, interaktiva diagram, dedikerad svensk lägescentral och valbara teman. Krav och acceptanskriterier finns i [PLAN.md](PLAN.md#20--obligatorisk-ombyggnad-av-design-och-användarupplevelse-planerad). Detta är framtida arbete, inte funktioner som redan är publicerade. Befintlig insamling och lokal historik ska bevaras.

## Lokal säkerhetskopia

Under Historik visar ”Sparat på enheten” att webbläsaren har slutfört skrivningen. Webbläsaren bestämmer separat om den skyddar lagringen vid platsbrist. Du kan fortsätta med vanlig lagring. Om en skrivning misslyckas visas en varning ovanför inställningarna.

Använd Spara säkerhetskopia (JSON) och förvara filen privat utanför webbläsaren. Filen innehåller lägesbild, historik och eventuell vald ort med koordinater. Importera endast betrodda kopior. En äldre kopia ersätter inte en nyare lägesbild. CSV är till för analys.

## Offentligt dagsarkiv

Öppna Historik och välj Offentliga dagsarkiv från GitHub. Varje JSON-fil innehåller dygnets offentliga mätserie och den sista publicerade lägesbilden för dygnet. Dygnet följer svensk tid. Arkivet startar med version 1.13.1. Dagar utan insamling saknar fil. Importera flera dagar för en längre serie. Egna orter ingår bara i lokala säkerhetskopior.
