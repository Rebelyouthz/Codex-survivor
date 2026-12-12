# Codex Survivor · Nollpunkten

[Spela på GitHub Pages](https://rebelyouthz.github.io/Codex-survivor/) · [Ladda ned spelet som en zip](https://rebelyouthz.github.io/Codex-survivor/Codex-Survivor.zip)

## Första kvällen i Kalkbrottet

Välj **Prolog** om du redan har en sparfil och vill se hur Liv möter Sera. Följ ljuset norrut från kapseln och håll handknappen vid katanan. Rör vid stenen och återvänd till kapseln. Varje ny runda börjar med bara katanan. Det första kortvalet kan ge dig ett distansvapen.

Du kommer hem när du dör eller väljer **Extrahera** i pausmenyn. Du kan också välja **Till lägret** direkt.

1. Stå vid härden och håll handen tills tomten är röjd. Släpp när steget är klart.
2. Gå norrut till kalkstenen. Håll handen tills Liv har slagit tre slag med hackan.
3. Gå tillbaka och lägg stenringen. Gå västerut till en tall. Liv tar fram yxan. Håll in handen tills trädet faller.
4. Tänd härden. När det står **Öppet** använder du handen igen för att hämta den första belöningen. Här finns även Livs egenskaper och byggplanen.
5. Vid de andra tomterna ser du vad nästa byggsteg kostar. Smedjan ligger nordost om elden och missionshuset norrut. En orange åder ger malm, ett vrak ger skrot och lila kristaller ger essens.

Material som du själv bryter sparas direkt i profilen. Lös last från strid har en säkrad del vid död. Extraktion tar hem hela lasten. Sparfilen hör till webbläsaren på enheten. Zipfilen innehåller spelet och källkoden. Din spelprofil följer inte med.

## Styrning

| Handling | Pekskärm | Tangentbord och mus |
| --- | --- | --- |
| Gå | Vänster spak | WASD |
| Dash | Snabbt svep från mitten av vänster spak | Mellanslag |
| Attack | Rikta höger spak | Håll vänster musknapp |
| Riktad blockering | Håll skölden och rikta med höger spak | Q eller höger musknapp |
| Interagera | Håll handen nära målet | Håll E |
| Byt vapen | De två pilarna | 1 |
| Special | Vapensymbolen vid höger spak | F |

Fyra, åtta och tolv besegrade fiender ger de tre specialnivåerna innan bonusar. Du använder hela laddningen när du aktiverar draget. Båda spakarnas ytterringar visar återhämtning. När du blockerar behöver du möta faran. En röd markring träffar när den inre cirkeln når ytterkanten.

En kampanjbana har ett fönster på 15 minuter. Bossen börjar dyka upp vid 12 minuter. Snabbstriden varar högst två minuter och öppnar lugnare. Aktivera runstenar och reläer för att ta dig vidare tidigare. Vid nivåökning slår en våg undan fienderna innan du väljer kort. Välj samma kort för högre rang. Vattenfall och Kedjeblixt i rang tre ger tätare blixtar tillsammans.

## Fristaden

| Plats | Funktion |
| --- | --- |
| Härd | Uppdrag, attribut, färdigheter och byggplan |
| Stuga | Profil och utrustning |
| Smedja | Tillverkning, uppgraderingar, sammanslagning, nedbrytning, moddar och runor |
| Förråd | Ryggsäck och utrustning |
| Handelsbod | Byteshandel |
| Missionshus | Uppdrag, byggplan och signalarkiv |
| Kläckeri | Ägg, skötsel, avel och tilldelning |
| Implantatklinik | Implantat som följer med mellan försök |

I smedjan kan du dra en sak från rutnätet till en utrustningsplats. Dra en kompatibel del till vapnet eller tryck på föremålet för att visa alternativen. Ett utrustat distansvapen garanterar motsvarande erbjudande vid första nivåvalet. I missionshusets signalarkiv kan du spendera tre intjänade essenser och låsa upp en kraft i kortleken. Båda nya krafterna kan hittas en gång var. Ingen betalning med riktiga pengar förekommer.

## Utveckling

Källan finns på `main`. GitHub Pages använder webbbygget i roten på `gh-pages`. I Node 24 kan du köra följande.

```sh
npm ci
npm test
npm run build -- --base=./
node scripts/balance.mjs
```

Simuleringen räknar 60 tidssteg per sekund. Bildfrekvensen beror på enheten. Balanstestet använder samma fem startvärden för varje strategi och tar inte med kollision med miljöobjekt. Det mäter en enkel strategi, inte hur ofta en människa vinner.

## Designreferenser och nästa speltest

| Underlag | Val i Nollpunkten |
| --- | --- |
| [Jotunnslayer](https://store.steampowered.com/app/2820820/) och [Halls of Torment](https://store.steampowered.com/app/2218750/) | Mål mitt i vågen, belöningar som följer med hem och ett tidsfönster för bossen. |
| [Grind Survivors](https://store.steampowered.com/app/3816930/) och [Soulstone Survivors](https://store.steampowered.com/app/2066020/) | Smide, moddar, återkommande kort och kombinationer som ändrar en förmågas beteende. |
| [Hades](https://store.steampowered.com/app/1145360/) och [Vampire Survivors](https://store.steampowered.com/app/1794680/) | En förlorad expedition ska ändå ge framsteg. Livs minnen, profil och bas finns kvar. |
| [Cult of the Lamb](https://store.steampowered.com/app/1313140/) och [The Riftbreaker](https://store.steampowered.com/app/780310/) | Byggnaderna öppnar funktioner på en plats som går att utforska. |
| [Three.js](https://threejs.org/docs/pages/InstancedMesh.html) och [Game Programming Patterns](https://gameprogrammingpatterns.com/object-pool.html) | Återanvänd partiklar och aktörer. Rita likadana objekt i grupper. |
| [MDN Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events) och [Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) | Varje finger får egen identitet, paus släpper greppen och ljud startar vid spelarens första val. |

Nästa test på en fysisk iPhone 16 bör mäta bildtider vid stora vågor och ett fullt utbyggt läger. Följ sedan hur ofta spelare hittar kalkstenen, när första kortvalet sker och hur många försök som behövs till Ringväktaren. Nästa större innehållssteg är fler unika uppdrag per region, återkommande invånare, fler kort i arkivet och mer varierade rörelser för fiender och följeslagare.
