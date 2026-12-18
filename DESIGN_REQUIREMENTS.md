# Krav för kommande design

[D1–D4 i PLAN.md](PLAN.md) är obligatoriska. Dessa testfall kompletterar dem. Kontrollera alla fem bredder enligt D4, inklusive 768 och 1920 px, samt 200 % zoom. Visa interaktiva prototyper och skärmbilder före godkänd sammanslagning.

## Projektets ramar

- Svenskt gränssnitt med Android som prioriterad plattform. Behåll fungerande datorvy.
- Statisk webbapp på GitHub Pages med GitHub Actions för insamling. Ingen egen server, Google Cloud, Drive eller AI-integration i appen.
- Bevara åtkomst till alla 18 områden, källänkar, historik, ortsval, dagsarkiv, JSON-import och export samt CSV-export.
- Håll privata ortsdata lokala. Skilj nekad beständig lagring från misslyckad skrivning. Visa hur användaren sparar en filkopia.
- Behåll offlineåtkomst till sparade uppgifter. Märk äldre och importerade data. Visa svensk tid och skilj hämtningstid från händelsetid.

## Kontrollera i skisser och senare i kod

| Scenario | Godkänt när |
|---|---|
| Nytt VMA med aktivt områdesfilter | Meddelandet visas även efter att ett tidigare VMA stängts. Poster utan geografisk uppgift finns kvar. |
| Säpos nyhetsflöde faller bort | Nyhetsfelet skiljs från terrorhotnivåns egen status. Nivå, skala, källa och daterad motivering går att hitta. En äldre motivering kopplas aldrig automatiskt till ett nytt beslut. |
| Källa saknas eller är för gammal | Användaren kan skilja ett avbrott från ett kontrollerat tomt svar. |
| Kurva med saknade värden | Enhet, tidsintervall och jämförelsepunkt framgår. Text förklarar förändringen även utan färg eller graf. |
| Telefon saknar nät | Användaren ser när uppgifterna hämtades och kan hitta sparad historik. |

## Föreslagna kvalitetsmål

Testa vid 320, 360 och 1440 pixlar samt med 200 % textstorlek. Kontrollera synligt tangentbordsfokus, begriplig läsordning med TalkBack, kontrast enligt WCAG 2.2 AA och tryckytor på minst 44 × 44 CSS-pixlar för centrala kontroller. Redovisa vad som faktiskt testats.
