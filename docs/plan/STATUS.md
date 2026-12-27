# Zero Point Recalled · Plan och spelversion

## Masken, Göbekli Tepe och öppningsfilmen · 27 december 2026

- `42163fd` låter Chalk Maw bryta marken, kasta sig mot Liv och bita sig fast vid huvudet eller bålen. Tryck en gång för att dra loss den och en gång till för närskottet. Mask, orm och skarabé har egna träffpunkter och rörelser på sina riggar.
- `848afe2` ger första sektorn i kapitel 2 två ovala inhägnader, trappor, T-pelare och djurreliefer. Formen är inspirerad av [Göbekli Tepe](https://whc.unesco.org/en/list/1572/). Trapporna leder över en låg vall till stridsgolvet. Vägvisaren väljer en öppning vid en mur.
- Test med expertpilot och veteranprofil på karta två, seed 101–106. Sex rundor nådde bossen både före och efter. Fem vann före, sex efter. Under utvecklingen fastnade piloten vid ett altare i muren. Nu använder simuleringen samma spärrzoner som kartan. Underlaget är för litet för slutsatser om spelarnas vinstchans.
- Öppningsfilmen spelas vid första expeditionsstarten på enheten. Knappen Intro visar den igen. Reducerad rörelse och webbläsarens databesparingsläge undantar automatisk visning. Den fristående enfilsutgåvan behåller den korta loggan. Se [inspelningsanvisningarna](../../scripts/opening/README.md) för hur man bygger filmen.

## Kort, läger och strid · 27 december 2026

### Spelregler

- `86fee1b` låter tre eller fyra kort visa den dragna rariteten i tur och ordning. Kortet vänder och förstoras. Banish på baksidan ersätter ett vägval när det finns en reserv. Det gäller resten av rundan. Priority styr ordningen och Reset återställer. Vid en ny poäng visar båda sidor samma utgångsvärde för Force tills spelaren ändrar fördelningen.
- `6282b65` ger den bundna magin chans till ett fjärde kort på nivåer delbara med tre. Bygget måste ha ett giltigt matchande kort kvar. Rime Thorns fryser vid perfekt omladdning. Kampanjbossen får arenan för sig själv. Endless behåller sina vågor. Det går att följa lediga poäng från profilen till det utbyggbara studiehuset.
- Vapenspecialist kräver Critical och Head hunter samt full montering med samma tillverkare på märkesskenorna. Se Mods för saknade delar. En central kritisk projektilträff träffar då huvudet. Båda noderna kostar sammanlagt 9 poäng med förkunskapskraven. Hela kritikgrenen kostar 16.
- Besök sektorns helgedom i 1,4 sekunder för 2–7 procent beroende på raritet. Först ökar attacktempot, sedan förkortas väntan för automatvapen och miljöattacker, därefter för aktiva färdigheter. Effekten varar rundan ut. Både kartan och kompassen markerar målet.
- Den andra sektorn i Antarktis kan öppnas vidare via fyra försvarade eldar efter gruvuppdraget. Både spelare och fiende ska vara i ringen vid nedtagningen. Målen är 10, 15, 20 och 25. Att tända om en eld kostar inga tidigare nedtagningar. Den gamla vägen finns kvar. På karta fyra kan kantorn läka högst tre närliggande anhängare. Avbryt salvan, bryt sikten eller dra isär gruppen.
- Slå eller skjut på fästet i kritgångarna. Blocket faller efter 0,7 sekunder, krossar fiender inom 2,85 m och blir liggande. Kartans Detour följer aktiva, tidigare upptäckta inskriptioner. Elit-, jägar- och kungakistor öppnas vid nedslag. Vanliga bosskistor har kvar den manuella öppningen.
- På pilbåge och armborst sitter pilen kvar efter sista träffen på levande mål eller skydd. Högst 24 avslutade pilar återanvänder projektilernas befintliga ritning. Stänk kan färga en ledig yta på nästa riggade kropp utan en ny skadeträff. Var och en av de fem följeslagarna har en egen avslutande rörelse på en dödande träff.

### Djur och laddning

En besökare ersätter en ensam vanlig fiende om kroppen är klar. Första kartans mask kommer tidigast efter den första sektorn. Modellerna laddas kapitelvis efter spelstart och har lokala procedurriggar. Varje modell har en yta. Tre olika anfall har olika räckvidd, förvarning och återhämtning.

| Meshy | Fil | Byte | Uppgift |
| --- | --- | ---: | --- |
| Chalk Maw | wild-worm.glb | 441816 | 01a2b7d7-0e79-7561-bc5e-6bb61c428656 |
| Sun Adder | wild-snake.glb | 413084 | 01a2b7d7-2c5f-775a-bd43-c41f97afa5ee |
| Ironback | wild-scarab.glb | 406416 | 01a2b7d7-3487-72c3-9208-bb294999916c |

### Kontroll

- `npm test`, `npx tsc --noEmit` och `npm run build -- --base=./`. Kortkontrollen i `scripts/hand-browser.py` provar 15 skärmstorlekar per handstorlek och jämför Meteor Showers siffra fram och bak.
- Kör `REPORT=1 MAP=1 PROFILES=ready PILOTS=expert node scripts/pacing.mjs 36` med startvärden 101–136. Mot `6282b65` överlevde 34/36 till 90 s i båda fallen. Vid trappan blev det 23 mot 25 framme och 5 mot 6 segrar över Ringbreaker. Ingen av dessa lätt uppgraderade profiler nådde kartans slutboss. Medianen var 5 mot 4 nivåer och 96,5 mot 103 mynt. Skott stod för 16 mot 15 dödsfall. Piloten söker inte längre upp en kista som öppnar sig själv. Utfallet mäter därför även det ändrade vägvalet.
- `MAP=3 PROFILES=veteran PILOTS=expert node scripts/pacing.mjs 8` gav 7 segrar mot 6 på föregående version. Underlaget räcker inte för att dra slutsatser om spelare. Fortsätt följa tidiga projektilträffar och avståndet mellan profilerna. Simuleringarna säger inget om bildfrekvens på en fysisk telefon.

## Plan 3.0 · Bossar, läger och valv

### B · Kampanjstrider

- `223ee0e` behåller det aktiva avslutningsmomentet vid en miss. Vid högst 5 % liv stannar kampen tills spelaren har gjort avslutet. En miss ger mer tid vid nästa försök hos kartväktarna. Deras extra koppling kräver att båda momenten klaras inom tiden. Grundbytet delas ut en gång. Övning och ändlöst läge har kvar sina egna regler.
- `c31a7cc` ger Ringbreaker ett låst språng efter ett undviket kast. En missad landning utan träff från följdvågen ger 30 extra simuleringstick för motanfall. Vid 25 % liv får de tre första kartväktarna klubbslag, korseld respektive två passager genom återvändande is. Den pågående attacken avslutas först. Bockfot och Solportens kung behåller sina egna attacksekvenser.
- Repetitionsscenen i Chromium visade att yttre stenar kunde skymma axelslaget i porträtt. Kameran väljer nu de sju bortre stenparen i samma geometri. Testet `ringSightlines.test.ts` skickar tre siktstrålar från var och en av 96 vinklar. Alla fyra trycken provades i 393 × 852 och 852 × 393. Benkungens lösa kedja är borta.
- För att jämföra med `86c97c5`, kör `MAP=1 PROFILES=first,ready,hearth,veteran PILOTS=expert node scripts/pacing.mjs 6`. På fröna 101–106 nådde fem av sex lägerprofiler kartväktaren före ändringen och sex av sex efteråt. Fyra vann i vardera serien. Veteranerna vann sex av sex i båda. Profilen `ready` nådde trappvakten fem gånger, besegrade honom två gånger och nådde aldrig kartväktaren i någon av serierna. Granska den övergången med människor innan svårigheten justeras igen. Urvalet är litet och simulerat.

### C · Gläntan och sidolederna

- Nio fullt utbyggda hus utan träningsvarianter gick från 94 842 till 85 640 trianglar i den fasta geometrin. Båda använder 33 materialgrupper. Smedjans siktlinje, städet, fönstren, kvarnrampen och eldstaden har justerats i de befintliga modellerna.
- Alla 13 vägvisare och tre lås provades i Chromium vid 320 × 568, 390 × 844, 568 × 320 och 852 × 393. De uppmätta låskontrollerna var minst 44 × 44 CSS-pixlar. Den första belöningen får plats under den fästa guiden. Låsen behåller samma kontroller vid vridning.
- I den isolerade vyn av valvbågen gick ritanropen från 14 till 13 med stängd port och från 12 till 11 med öppen port. Eldarna använder samma geometri. Ett sigill skickar bara nya värden när tillståndet förändras.

### Återstående verifiering

På en riktig iPhone 16 behövs fortfarande kallstart, spel från kapseln till första bossen med registrerade bildtider, rotation under avslutet, kapitelbyte och återöppning med sparningen intakt. Simuleringar och lokala WebGL-prov ger inga besked om telefonens värme eller uthålliga bildfrekvens.

## Plan 3.0 · Ursprungligt utgångsläge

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
