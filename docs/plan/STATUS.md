# Zero Point Recalled · Plan och spelversion

## Plan 3.0 · Genomförandet återstår

[En väg hem](README.md) utgår från `63f5029`. Sidoledernas justering av skydd och omladdning finns i den publicerade versionen. Typkontrollen och samtliga 963 ordinarie tester gick igenom. Det gäller spelkoden som planen utgår från. Balansförslagen och skisserna har egna prov i [testunderlaget](Zero-Point-Prov-v3.zip).

1. Skydda sparning vid flera öppna flikar, avbrott och återställning. **Reset progress** finns redan i inställningarna. Kontrollera återanvända räddningar, utdelning, vägvisning och verklig skillnad vid byte av utrustning.
2. Spela hela första kartan med den föreslagna stridskurvan L och det justerade korturvalet R. Visa tre val samtidigt och fyra efter upplåsning. Testa också handens specialfall. Kontrollera kontakt, vikt, inmatning och kamera i bossavsluten från start till spelarkontroll.
3. Pröva husen, stigarna och menyerna i den nya gläntan. Mät faktisk bildtid på måltelefoner och datorer. Ta därefter resterande kapitel och arbetspaket i ordningen på sidan 42.

I 60 matchade simuleringar per version gick medianförsöket för Ringbreaker från 3 till 5, för kartväktaren från 5 till 7 och för den första segern från 5 till 8. Detta är mätpunkter för fortsatt provning. De anger inga tvingande förluster. Ingen av dessa nya spelregler är publicerad.

## Läget efter spindlarna och Gizas efterspel

Plan 2.1 har 58 arbetspaket med olika storlek. Spelbart innehåll och verifiering av alla godkännandekrav är två skilda mått.

- Fyra sidoleder, fem valv, 41 attackformer och Gizas sex områden finns i spelet.
- 5.35 har fått två valbara epiloger, bestående spår i lägret och stöd för sena räddningar. Ett befintligt konto med avklarad slutstrid kan välja i Missions.
- D.11 omfattar 128 unika nivåkort. Alla erbjuder minst fem vägar när det första extravalet öppnas. De fem permanenta valvbelöningarna ingår inte i nivåleken.
- 6.37, E.20 och E.21 behöver fortfarande mätningar på riktiga telefoner och datorer, jämförelser av kalla och varma starter samt en genomgång av hela kampanjen, äldre menyer, animationer och ljud.

## D.11 · Extraval

| Grupp | Kort | När väljer man? |
| --- | ---: | --- |
| Manuella vapen och automatvapen | 41 | Vid uppgradering |
| Grundkort | 6 | Vid uppgradering |
| Platser, förnödenheter och Overdrive | 6 | Direkt |
| Strid, försvar och projektiler | 11 | Vid uppgradering |
| Följeslagare och aktiva förmågor | 9 | Vid uppgradering |
| Miljö och synergier | 12 | Vid uppgradering |
| Kallelser | 7 | När man väljer väg |
| Gåvor, riter och eder | 21 | Vid uppgradering |
| Passiva kort från valv och bedrifter | 15 | Vid uppgradering |

De senaste 75 korten fick 375 extraval. En kista som höjer en passiv förmåga följer i första hand den mest utvecklade vägen som kan höjas. Kortet visar vilken väg det blev.

Kör `node --test test/allCardPaths.test.ts test/haul.test.ts` för att kontrollera hela kortleken, valgränser och kistor. Testet väljer varje tillgänglig väg i en egen simulering. Riktade stridstester finns i `test/*Paths.test.ts`. Det återstår att jämföra balansen mellan byggen över hela kampanjen.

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

### Uppföljning med extraval på hot XII

Jämförelsen utgår från version `0e1e91a` och använder samma tio frön per led (7100–7109). Piloten tar helst en automatisk förmåga och väljer det första föreslagna extravalet när det finns. Pistolbygget bär även katana och kan byta när ammunitionen tar slut. Varje rad är 40 försök. Liv är medianen av kvarvarande andel, med noll för förluster.

| Startbygge | Klarade före | Klarade efter | Liv före | Liv efter |
| --- | ---: | ---: | ---: | ---: |
| Katana | 29 | 33 | 23 % | 27 % |
| Katana med sidsteg | 40 | 40 | 78 % | 82 % |
| Pistol | 36 | 39 | 45 % | 46 % |
| Hagelgevär och SMG | 40 | 40 | 72 % | 68 % |

På Glass Pass och Night Ferry varar skyddet efter tredje träffen 36 bildsteg i stället för 24. På alla sidoleder tar gemensam omladdning tiden för det långsammaste magasinet plus halva tiden för varje annat magasin som fylls. Vapenbyte med laddade magasin är oförändrat.

Med tio ytterligare frön per led (7310–7319) klarade katanan 15 av 20 på de två ändrade lederna, tidigare 12. Vapenbytet klarade fortfarande 40 av 40. Vid prioritering av passiva kort klarade katanan bara 2 av 10 på Glass Pass både före och efter. Följ upp med mänskliga spelare innan fler justeringar.

```sh
node scripts/trail-runs.mjs 10 4 --paths
node scripts/trail-runs.mjs 10 4 --paths --footwork
node scripts/trail-runs.mjs 10 4 --paths --passives
node scripts/trail-runs.mjs 10 4 --paths --passives --skip-passive-paths
```
