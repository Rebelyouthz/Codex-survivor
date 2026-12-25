# Läget efter spindlarna och Gizas efterspel

Plan 2.1 har 58 arbetspaket med olika storlek. Spelbart innehåll och verifiering av alla godkännandekrav är två skilda mått.

- Fyra sidoleder, fem valv, 41 attackformer och Gizas sex områden finns i spelet.
- 5.35 har fått två valbara epiloger, bestående spår i lägret och stöd för sena räddningar. Ett befintligt konto med avklarad slutstrid kan välja i Missions.
- D.11 har fått fem val vardera på sex återkommande grundkort och sex platskort, förbrukningskort eller stapelbara val. Nästa steg är de återstående kortfamiljerna och isolerade prov för varje egenskap i kortmatrisen.
- 6.37, E.20 och E.21 behöver fortfarande mätningar på riktiga telefoner och datorer, jämförelser av kalla och varma starter samt en genomgång av hela kampanjen, äldre menyer, animationer och ljud.

## E.19 · Balansprov på sidolederna

Varje rad i tabellen bygger på 30 fasta frön per led, fyra leder och tre byggen. Siffrorna anger hur många av 120 försök per bygge som klarade alla tre rum. Figuren söker närmaste fiende och prioriterar automatiska krafter vid nivåval. Den väljer inga manuella extraförbättringar. Provet mäter grundbalansen på lederna och täcker inte alla sparfiler, ekonomin eller kampanjens separata hotregler.

| Spelbar nivå | Katana | Pistol | Vapenbyte |
| --- | ---: | ---: | ---: |
| Bas | 117 | 120 | 120 |
| III | 108 | 120 | 120 |
| VI | 102 | 120 | 120 |
| IX | 83 | 120 | 120 |
| XII | 78 | 116 | 120 |

Av 1 800 försök på spelbara nivåer klarades 1 684. Vid åtta beräknade mellanlägen klarades 2 696 av 2 880. Mellanlägena använder ledens hälsokurva och ger inga simulerade belöningar. Inga nya svårighetsgrader låses upp i spelet.

I grundprovet går närstridsfiguren rakt mot målet medan distansfiguren backar och tar sidsteg. När katanan också fick sidsteg inom 2,45 meter och backade inom 1,70 meter klarades 120 av 120 på XII. Behåll nuvarande vapenskada tills det finns prov med verkliga spelare. Följ särskilt upp om sidsteg gör de svåra lederna för lätta och om vapenbyte ger för stor fördel.

Kör från projektets rot med Node 24. Varje försök skrivs som en JSON-rad.

```sh
node scripts/trail-runs.mjs 30 --threat=all
node scripts/trail-runs.mjs 30 --threat=12 --footwork
```
