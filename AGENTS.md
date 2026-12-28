# Arbetsflöde för AiSpheria Intelligence

1. Läs PLAN.md och KALLOR.md. Kontrollera git status och senaste insamlingskörningen. Utgå från aktuell main och bevara användarens ändringar.
2. Avgränsa en förbättring och ange hur den ska verifieras. Behåll statisk drift på GitHub Pages, svenska texter, Androidstöd och insamling utan AI.
3. Isolera varje källa. Testa tomt svar, ändrat format och avbrott. Rendera externa texter med textContent. Lägg aldrig privata Drive-data eller nycklar i git.
4. Kör testerna nedan. Starta lokalt med python -m http.server 8000 och kontrollera översikt, detaljvy och äldre arkiv vid 360 px bredd. Kontrollera att fel syns även offline.
5. Ändra versionsnumret i index.html och cache samt filreferenser i sw.js tillsammans. Uppdatera PLAN.md och källdokumentationen. Kontrollera diffen, särskilt datafiler.
6. Efter publicering, kontrollera Publish Pages i Actions och verifiera appversion och data på den publika adressen. Vid fel, återställ den berörda kodändringen utan att skriva över nyare mätningar.

```sh
python -m unittest discover -s scripts
node --check app.js
node --check sw.js
node --check theme.js
git diff --check
```

## Designarbete inför 2.0

Följ de obligatoriska designkraven D1–D4 i [PLAN.md](PLAN.md#20--obligatorisk-ombyggnad-av-design-och-användarupplevelse-planerad). Arbeta i separat gren/förhandsvisning, bevara funktioner och dataformat, dokumentera visuella beslut och testa verkliga modulvyer på mobil och desktop. Visa skärmbilder och interaktiva prototyper för användarens godkännande före publicering. Markera inte krav som klara utan verifiering.
