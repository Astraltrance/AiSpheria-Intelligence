# Granskning av gränssnittet i 1.16

Underlaget är index.html, ui.css, app.js och tidigare Chromium-kontroller. Observationerna beskriver nuvarande struktur. Riskerna är hypoteser att pröva med projektägaren.

| Observation | Risk | Uppgift för skisstest |
|---|---|---|
| Inställningar, historik och områdesval ligger ovanför huvudbilden. På smal skärm staplas flera reglage. | Innehållet som motiverar besöket hamnar långt ned. | Visa första skärmen vid 360 × 800 och fråga vad användaren ser först. |
| Fyra fasta mätkort kommer före Sveriges lägesbild och VMA. | En ny varning kan missas vid ett kort besök. | Jämför samma vy med och utan ett tydligt märkt övningsmeddelande. |
| Startsidan visar hotnivån. Säpos motivering finns i detaljvyn. | Kontrolltiden för nivån kan misstolkas som datum för motiveringen. | Hitta beslutet, publiceringsdatumet och den senaste nivåkontrollen. |
| Mätkortens kurvor saknar synlig tidsaxel. Historikvalet i dagar och kortens gräns på 24 mätningar skiljer sig. | Två kurvor kan uppfattas täcka samma tidsperiod. | Förklara tidsperiod och förändring vid en lucka i insamlingen. |
| Samlad status räknar delvis fungerande moduler. Detaljer om källfel finns längre in. | Ett nyhetsfel kan uppfattas som att hela säkerhetsbedömningen saknas. | Identifiera den felande källan och avgör vilka uppgifter som fortfarande går att använda. |
| Vald ort och offentligt arkiv har olika historik. | Användaren kan anta att GitHub säkerhetskopierar privata ortsval. | Byt ort, hitta rätt historik och ange hur den kan återställas. |

Tidigare tester täckte 320, 360 och 1440 pixlar i Chromium. Fysisk Android, TalkBack och läsbarhet med förstorad text återstår. Dokumentera utfallet som observerat, oklart eller behöver ändras.

## Komplettering från 2.0-planen

Jämför 1.16 med prototypen vid 1920 px. Kontrollera att ytan används till avläsbara diagram och jämförelser. Prova att välja en jordbävning på kartan och hitta samma post i listan efter filtrering. Kontrollera källor, kartlicens och reservvy. Testa även att väderprognoser kan skiljas från observationer och att solbildens tid framgår.
