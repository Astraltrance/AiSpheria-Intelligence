# Sveriges lägesbild

Kontrolltid avser insamlingen. Händelsens tid och SMHI:s beräknade period visas separat i svensk tid. Schemat är minut 17 varje timme och kan försenas. Efter tre timmar markeras uppgifterna som äldre. Vid akut fara gäller 112 och för VMA Sveriges Radio P4.

| Källa | Urval och tolkning |
|---|---|
| [Krisinformation](https://www.krisinformation.se/) | VMA och nyheter för alla län. Ett tomt svar säger inget om andra risker. |
| [SMHI](https://opendata-download-warnings.smhi.se/ibww/api/version/1/warning.json) | En post per varningsområde, inklusive hav och kommande perioder. Flera områden kan gälla samma händelse. Meddelanden redovisas separat från färggraderade varningar. |
| [Polisen](https://polisen.se/aktuellt/handelser/) | De 20 senaste publicerade notiserna i API-svaret. Urvalet är preliminärt och lämpar sig inte för brottsstatistik. |
| [Säpo och NCT](https://www.sakerhetspolisen.se/verksamheten/nct.html) | Nivå visas bara när ord och skalsteg stämmer överens i den förväntade formuleringen. [Krisinformation.se](https://www.krisinformation.se/detta-kan-handa/terrorism/) återger Säpos bedömning och används om NCT inte kan läsas. Motstridiga nivåer eller två oläsbara källor ger okänd nivå. |
| Säpo, Försvarsmakten och CERT-SE | Artikellänkar från myndigheternas webbsidor. Kontrolltid är inte publiceringstid. Sidändringar kan bryta urvalet. |

Detaljer finns i data/current.json. Från version 1.8 lagrar GitHubs historik mätvärden och insamlingsstatus för lägesbilden utan att upprepa artikeltexter varje timme. Äldre poster kan ha andra fält.

## Beslutet om nivå 3

[Regeringens redogörelse den 23 maj 2025](https://www.regeringen.se/pressmeddelanden/2025/05/sakerhetspolisen-har-beslutat-om-sankt-terrorhotniva/) förklarar sänkningen från 4 till 3. Texten är en daterad sammanfattning. Kontrolltiden i appen gäller endast nivån. Krisinformation länkar vidare till Säpos bedömning den 9 januari 2026. Granska länkarna vid nya beslut.
