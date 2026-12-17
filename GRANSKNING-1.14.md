# AiSpheria Intelligence 1.14 · granskning 17 december 2026

**Rekommendation** — Prioritera nya VMA, lokala data och offline-start före fler funktioner. Felen nedan är reproducerade i isolerade Chromium-profiler. Testdata och simulerade avbrott påverkade inte produktionen.

## 1. Nya VMA kan döljas vid uppdatering · P0

Öppna Sveriges lägesbild med tomt VMA-flöde. Låt nästa hämtning innehålla ett testmeddelande. Antalet ändras till ett men rubriken och meddelandet ligger dolda tills panelen öppnas. Vid ny navigering syns meddelandet direkt.

**Orsak** — app.js 118 och 249–257. Den nya panelen öppnas men redraw återställer det gamla stängda läget baserat på panelens rubrik.

**Godkänt när** ett nytt eller ändrat VMA visas direkt även efter en tom lista och efter att ett tidigare VMA stängts. Behåll läsarens val för oförändrade meddelanden. Testa med syntetiska poster. Appens timvisa insamling ersätter inte officiella varningskanaler.

## 2. En annan flik kan skriva över lokal historik · P0

Öppna två flikar i samma profil. Lägg till och spara en simulerad ortspost i A. Uppdatera data i B utan omladdning. Direkt läsning från IndexedDB visade en ort före uppdateringen och noll efteråt. Flik A kan fortfarande ha uppgiften i minnet.

**Orsak** — app.js 353–379 och 408–419. Flikarna skriver hela sitt eget tillstånd till samma nyckel. En lyckad hämtning i B kan därmed skriva tillbaka en äldre kopia.

**Godkänt när** båda flikarnas mätningar finns kvar efter omladdning, även vid samtidiga skrivningar. Slå ihop poster per ort, tid och modul i samma läs- och skrivtransaktion.

## 3. Integritetspolicyn kan ersätta startsidan offline · P1

Öppna appen, invänta aktiv service worker och besök privacy.html online. Stäng av nätverket och öppna appens rotadress. Sidtiteln och innehållet tillhör nu integritetspolicyn. Testet avser åtkomst till appen, inte radering av lokal historik.

**Orsak** — sw.js 1. Alla navigeringar använder samma cachenyckel. Ge policyn en egen nyckel och normalisera enbart rotadressen och index.html till appskalet.

**Godkänt när** båda sidorna öppnas rätt offline i valfri besöksordning, även med versionsparameter.

## 4. En ofullständig lägesbild kan ersätta en komplett · P1

Ge acceptCurrent en nyare, giltig post med bara väder. Antalet moduler sjönk från 18 till 1. Detta är ett simulerat indataproblem. Det är inte belagt att publicerad insamling levererat en sådan fil.

**Orsak** — app.js 276–317. Bara inkommande moduler kopieras och tidsjämförelsen gäller endast gemensamma nycklar.

**Godkänt när** en ofullständig fil antingen avvisas eller tidigare moduler behålls med sina ursprungliga tider och tydlig markering av bortfall. Testa både import och nätverkssvar.

## 5. Piltangenter tappar kontakten med ämnesmenyn · P2

Fokusera stängd ämnesväljare. Tryck nedåtpil två gånger. Första valet flyttar fokus till korten. Det andra trycket byter inte ämne. Den nya menyn ryms i sidled men försvinner ovanför skärmen efter valet.

**Orsak** — app.js 171–175 och 194. Varje ändring flyttar fokus och skrollar direkt. Behåll fokus i väljaren eller inför en separat Visa-knapp.

**Godkänt när** flera piltryck väljer rätt ämne innan fokus lämnar menyn. Testa även med pekskärm och skärmläsare.

## Metod och kontroll

Granskad kod f8f89ad. Subagenten följde [Superpowers systematiska felsökning](https://github.com/obra/superpowers/blob/main/skills/systematic-debugging/SKILL.md) och [ECC:s verifieringsguide](https://github.com/affaan-m/everything-claude-code/blob/main/skills/verification-loop/SKILL.md). Separata lokala tester jämfördes med den publicerade webbappen. I testet av partiell import på den publicerade sidan låg bara en modul kvar efter offlineomladdning och ny export. Alla 16 historikrader fanns kvar.

Alla 12 Python-tester passerade. JavaScript-syntax och diffkontroll godkändes. Alla fem nya moduler visade data och sidan rymdes vid 320, 360 och 1440 px. Dessa kontroller täcker inte samtliga fel ovan. Ingen fysisk Android-enhet testades. Rapporten ändrar inte driften.
