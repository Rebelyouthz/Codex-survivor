# Zero Point Recalled · Granskning från e1e1ad7

Jag jämförde den granskade versionen med main efter arbetet med skuggor, stridsmarkeringar och fiender. De fyra granskningsstegen bygger vidare på den versionen. Inga nya banor, fiender eller belöningstyper ingår i passet.

## Start och första strid

Kallstarter av produktionsbyggen i Chromium 156 med tom cache och ny webbläsarkontext vid varje körning. Testprofilen var 390 × 844 CSS-pixlar, DPR 2, pekskärm, 15/5 Mbit/s, 60 ms nätfördröjning och gzip från lokal server. Ingen extra CPU-strypning. Värdena gäller en delad Linuxmiljö med mjukvarurendering. Menyn räknas som klar när den går att använda. Testet klickar därefter på ett låst och ett tillgängligt kapitel och kontrollerar att knappen ändras korrekt.

| Mätning | e1e1ad7 | Slutbygget |
|---|---:|---:|
| Hämtad JS och CSS fram till meny, råa byte | 4 509 916 | 734 897 |
| Samma filer, överförda byte med gzip | 1 703 314 | 216 382 |
| Tre kalla starter, sekunder | 22,004 · 19,720 · 29,178 | 2,346 · 2,135 · 2,050 |
| Median | 22,004 s | 2,135 s |
| Ringbreaker, decimal MB | 15,33 | 2,47 |
| Samtliga elva berörda modeller, decimal MB | 59,61 | 18,57 |

Serien med tre kalla starter nådde målet på tre sekunder. En tidigare serie avbröts när mätningen inte fick en menytid inom 45 sekunder på andra försöket. Efter avbrottet gick 19 kalla starter i följd igenom, inklusive de tre i tabellen. Tiderna låg mellan 2,050 och 2,786 sekunder. Orsaken till avbrottet är okänd. CPU-belastningen på testvärden varierade.

**Vad händer efter Start?** I ett separat jämförelseprov med redan sedd prolog kom första synliga Stonehenge-bilden efter 31,89 → 25,14 s räknat från sidöppning. Från klick till bild ökade väntan från 16,60 till 21,97 s. Spelklockan nådde 00:01 efter 44,06 → 43,29 s från sidöppning. Ringbreakers modell och de första kropparna var hämtade innan bilden avtäcktes. Detta var ett försök per version i startsteget och säger för lite om flytet när mobiler visar de första attackerna. Hela väntetiden försvann alltså inte.

Menyn använder den riktiga sparprofilen. Spelmotorn och de gemensamma aktörerna hämtas vid inträde. Ringbreaker, kapitel fyras fiender och Sun Gate har separata laddningar. Den gemensamma aktörsfilen är fortfarande cirka 1,88 MB. Varningsgränsen är oförändrad. I läget Auto på kompakta mobiler används en mindre förberäknad reflektionskarta. Hög grafik behåller tidigare upplösning.

De tio Sun-kropparna och Ringbreaker väljs genom `bodyFile` med återgång till original vid laddningsfel. Mobilfilerna är 0,83–2,47 MB styck. Riggar, geometri och animationsdata har kontrollerats mot originalen. Texturer har komprimerats. Tre bildpar granskades visuellt. Alla elva filer har verifierats byte för byte från GitHub Pages. Storlekssumman avser filerna på disk, inte att samtliga laddas vid start.

## Stonehenge och speltempo

En helt ny profil måste fortfarande förbättra både hjälten och ett vapen i lägret. Innan dess leder den första vägen till ett relä för återfärd. Jag behöll spärren och mätte därför både återfärd och bosskontakt. Ringbreaker vaktar trappan i första sektorn. Warden är slutbossen på kartan.

**Sex kampanjer från tom profil.** Med insamling, byggande och inköp mellan försöken nådde **6 av 6** Ringbreaker inom sex expeditioner, mot **4 av 6** tidigare. Fyra nådde andra sektorn mot en tidigare. En kampanj av sex klarade hela kartan i båda versionerna.

| Styrning och frö | Första möte före → efter, försök | Andra sektorn före → efter, försök | Kartvinst före → efter, försök |
|---|---:|---:|---:|
| Expert 1 | – → 4 | – → 4 | – → – |
| Expert 2 | 4 → 5 | 4 → 5 | 5 → – |
| Expert 3 | 6 → 4 | – → 4 | – → 6 |
| Casual 1 | – → 5 | – → – | – → – |
| Casual 2 | 5 → 5 | – → 6 | – → – |
| Casual 3 | 6 → 6 | – → – | – → – |

**Separata försök med fasta profiler.** För varje ändring fick båda styrsätten samma frön, 101–112 för ny och förberedd profil och 101–103 för veteranen. Förberedd innebär Keen, pistol på nivå två och fyra startbyggnader. Veteranen är en syntetisk stark profil. Alla jämförelser använder samma korrigerade simulering av spärr, bossduell, kort, kistor och avslut. Äldre siffror från en annan simulering går inte att jämföra direkt med denna serie.

| Profil och ändring | Försök | Nådde 90 s | Åter vid relä | Nådde Ringbreaker | Vann mot Ringbreaker | Vann kartan | Tid, s | Nivå |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Ny, före | 24 | 1 | 1 | – | – | – | 53,2 | 2 |
| Ny, mjukare start | 24 | 9 | 2 | – | – | – | 87,9 | 4 |
| Ny, även XP | 24 | 9 | 2 | – | – | – | 87,9 | 4 |
| Ny, även kort | 24 | 12 | 5 | – | – | – | 89,9 | 4 |
| Förberedd, före | 24 | 14 | 0 | 8 | 2 | 0 | 94,2 | 3,5 |
| Förberedd, mjukare start | 24 | 20 | 0 | 13 | 3 | 0 | 116,6 | 4 |
| Förberedd, även XP | 24 | 20 | 0 | 13 | 3 | 0 | 116,6 | 4 |
| Förberedd, även kort | 24 | 21 | 0 | 15 | 2 | 0 | 119,7 | 4 |
| Veteran, före | 6 | 6 | 0 | 6 | 6 | 6 | 391,9 | 23 |
| Veteran, mjukare start | 6 | 6 | 0 | 6 | 6 | 6 | 391,9 | 23 |
| Veteran, även XP | 6 | 6 | 0 | 6 | 6 | 6 | 391,0 | 19,5 |
| Veteran, även kort | 6 | 6 | 0 | 6 | 6 | 6 | 391,0 | 19,5 |

Tid och nivå är medianer när försöket tar slut. En återfärd räknas separat från en död. I öppningen får Liv 35 % av föregående inkommande skada till 50 s. En mjuk kurva återställer tidigare skada vid 90 s. Fiendernas HP är oförändrade. I kampanjen kostar steget 10 → 11 ytterligare 30 XP, därefter 60, 90 och så vidare. För veteranen sjönk medianantalet dödade från 822,5 till 818. Den lägre nivån medförde ingen observerad förlust i dessa sex försök.

**Dödsorsaker och kvarvarande risk.** Ny profil gick från 23 till 19 dödsfall. Skott stod för 3 → 8 dödsfall, sprickor för 5 → 4. Förberedd profil dog i alla 24 försök både före och efter. Skott stod för 11 → 9 dödsfall, sprickor för 1 → 6. Ingen av de förberedda profilerna med fast utrustning nådde Warden. Fler når trappan, men den första bossen är fortfarande en tydlig svårighetströskel. Ingen slutsats om verkliga spelares vinstchans eller känsla för uppgraderingar kan dras av de här små simuleringarna.

### Det spelaren får behålla

Median före → efter alla ändringar. Försöken med fast profil mäter vad som faktiskt bokfördes i sparprofilen efter eventuell förlust, före inköp och utan extra insamling i terrängen. Belöningsformlerna är oförändrade.

| Profil | Profil-XP | Mynt | Delar | Skrot | Essens |
|---|---:|---:|---:|---:|---:|
| Ny | 51,5 → 97 | 72,5 → 106 | 3 → 3 | 1 → 5 | 2 → 3 |
| Förberedd | 92,5 → 122 | 88,5 → 124 | 3 → 3 | 2,5 → 5 | 3 → 3 |
| Veteran | 783,5 → 739,5 | 435 → 427,5 | 6 → 6 | 155 → 135 | 37,5 → 38 |

[Alla 216 försök med fasta profiler](plan/stonehenge-e1e1ad7.csv) innehåller tid, dödsorsak, upplåsningskrav, bossar, sparad XP och resurser. Tomma tidsfält betyder att händelsen aldrig inträffade. Tider anges i sekunder. `bossDown` är tiden från slutbossens ankomst till seger.

## Nivåval och sparning

- Tre ordinarie val och ett fjärde efter upplåsning. Färre när det inte finns fler användbara alternativ. En vanlig hand ger i möjligaste mån en förbättring till bygget utan att ta platsen för ett utlovat kort. Exempelvis kräver magasinsbonusen ett utrustat magasinsvapen. Full hälsa ger inget läkningskort.
- Kortets framsida visar varför det passar. En partner som behöver fler nivåer skiljs från en fusion som går att utlösa direkt. Detaljer finns kvar på baksidan. Tre och fyra kort testades i 15 skärmstorlekar vardera, inklusive 390 × 844 och 390 × 665 med säkerhetsmarginaler. Vid 390 px testades även att motiveringen är synlig, ryms och inte överlappar namnet eller värdet.
- Två flikar provades med båda lagren, bara localStorage, bara IndexedDB, utan Web Locks och med skrivfel. Ett separat lås köade en gammal skrivning bakom en pågående återställning. En sen skrivning från själva återställningsfliken kunde tidigare lägga tillbaka framsteg. Nu stängs den skrivaren efter verifierad återställning. En nekad IndexedDB-skrivning kan avslutas med fel och försökas igen utan att sparningen hänger.
- Nya tester följer en återanvänd projektil genom flera mål, felaktig och giltig vapentuning, sigill exakt vid tidsgränsen, sista sidorummet efter nekad sparning samt Sun Gates vapenbyte och gemensamma omladdning med skilda element och genomslag.

## Kontroller och begränsningar

`npm test`, `npx tsc --noEmit` och `npm run build` kördes för varje steg. Godkända tester efter respektive steg var 1 348, 1 352, 1 355 och 1 363. Balans och kort följdes båda av nya körningar av pacing och route-balance. De två ursprungliga korttesterna som väntade sig oanvändbara erbjudanden testar nu även när dessa erbjudanden blir användbara.

I slutbygget valde jag kapitel ett och bytte till fyra i menyn med en separat upplåst testprofil i Chromium. The Witchwood startade och laddade sin egen fiendefil utan Ring View eller Sun Gate. Fliken stängdes och profilen gick att öppna igen. Inga genvägar till låsta kapitel lades in i spelet.

**Kvar att testa på fysisk iPhone** är kallstart i Safari, att spela Stonehenge till bossen, ett kapitelbyte under en verklig spelsession, återöppning av sparningen samt bildtider vid första striden och i täta vågor. Det finns ingen verifierad 60 fps-mätning på telefon. Känslan i nivåval, läsbarhet i handen och eventuellt synligt texturtapp kräver också en mänsklig kontroll.

### Kör om mätningarna

För starttestet används produktionsbygget. Korttestet använder Vites lokala utvecklingsserver. Webbläsartesterna kräver Python Playwright och Chromium. För att jämföra balansen ska samma simuleringsskript och styrning användas med varje uppsättning spelvärden.

```sh
npm test
npx tsc --noEmit
npm run build -- --base=./
python scripts/startup.py dist 3
REPORT=1 MAP=1 PROFILES=first,ready node scripts/pacing.mjs 12
REPORT=1 MAP=1 PROFILES=veteran node scripts/pacing.mjs 3
node scripts/route-balance.mjs 2
REPORT=1 UNTIL_STAGE=1 node scripts/campaign.mjs 6 3
python scripts/profile-browser.py
python scripts/hand-browser.py http://127.0.0.1:5173
```

## Mobilpass för iPhone 16

I **Settings → Picture → Graphics** finns ett sparat val för **iPhone 16**. Auto använder samma inställning på en iPhone med pekskärm, 393 × 852 CSS-pixlar i valfri riktning och DPR 3. Flera modeller har de måtten. Annan skärmzoom kan kräva manuellt val. Det här är ett sätt att välja en startnivå för grafiken, ingen identifiering av en specifik telefon.

- Startvärdet är 1,80× för 3D-bilden. Vid standardmått blir det 707 × 1 533 pixlar. Åtta steg täcker 0,90–2,00×. Gränssnittet ligger kvar i webbläsarens upplösning.
- Två perioder om minst 800 ms med snitt under 55 fps sänker kvaliteten ett steg. Vid högst 43 fps räcker en period. Ett enstaka långt avbrott sållas bort. Regelbunden 30 Hz kan vara batterisparläge och skyddas mot fortsatt nedväxling efter de första två sänkningarna från startnivån.
- Över 58,5 fps i tio perioder ger ett försök att höja kvaliteten. Blir en höjning för tung ökar väntan inför nästa försök. Pauser, laddning och rotation nollställer mätperioden. Styrningen ändrar inget i simuleringen.
- Under **Show frame rate** visar den vanliga stridsvyn bildfrekvens, bildtid och aktuell 3D-skala. I Giza finns en separat renderare och en egen mätperiod. Den gör inga bedömningar när uppdragspanelen visas.

### Vad som är kontrollerat

I Chromium med mjukvarurendering växlade Stonehenge 707 → 648 → 589 bildpunkter i bredd vid hög belastning. Även Giza växlade ned vid belastning och bytte bildformat vid rotation. Det manuella valet låg kvar efter omladdning. Ett projektionstest mäter de riktiga bronsringarna från entrén med sju bildformat. Den bredare vyn gäller den första pusselplatån i Giza.

Livs grundmodell använder 491 036 byte för hörnpunkternas attribut mot tidigare 642 124. Samtliga 9 443 hörnpunkter och 18 138 trianglar finns kvar. Vid jämförelse mellan två sätt att beräkna samma poser med samma nya material skilde sig 78 av 695 710 bildpunkter. Ingen kanal skilde mer än två steg av 255. Sex markmaterial återanvänder ett befintligt texturprov per bildpunkt. Statisk kontaktskuggning använder markens färgattribut.

I ett tidigt prov av skärmprofilen avbröts en start efter 45 sekunder. Efteråt gick 12 försök i rad igenom på 2,055–2,323 sekunder med median 2,083 sekunder till användbar meny. Orsaken till avbrottet är okänd. Starttestet skriver nu ut fel, hämtade filer och menyns tillstånd om tiden löper ut. Det mäter menyn före 3D-laddning. Den ursprungliga nätprofilen är oförändrad.

I den sista mätningen av mobilpasset klarade samtliga åtta starter målet på tre sekunder till menyn. Mängden JS och CSS fram till meny var 736 923 byte, 216 852 byte med gzip.

| Skärmprofil i Chromium | Kalla starter i sekunder | Median |
|---|---|---:|
| 393 × 852, DPR 3 och iPhone som användaragent | 2,272 · 2,076 · 2,052 · 2,365 · 2,058 | 2,076 s |
| 390 × 844, DPR 2 | 2,225 · 2,092 · 2,114 | 2,114 s |

```sh
python scripts/startup.py dist 3
python scripts/startup.py dist 5 --iphone16
```

**Kvar på hårdvara.** Mät en vanlig iPhone 16 i Safari med batterisparläge av och på. Kontrollera första striden och en tät våg efter minst tio minuters spel, Ringbreaker och bytet till nästa kapitel. Kontrollera även att rotation, återöppning och sparning fungerar. Webbläsartesterna ger inget mätvärde för verklig A18-prestanda, batteritid eller värme.
