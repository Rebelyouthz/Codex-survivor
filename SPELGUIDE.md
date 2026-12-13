# Codex Survivor · Nollpunkten

[Spela på GitHub Pages](https://rebelyouthz.github.io/Codex-survivor/) · [Ladda ned spelet som en zip](https://rebelyouthz.github.io/Codex-survivor/Codex-Survivor.zip)

## Börja vid kapseln

Välj **Vakna i kapseln** eller **Spela om prologen** på en äldre profil. Följ den gyllene pilen till antennen, katanan och till sist runan vid Stonehenge. Håll in handknappen vid målet tills mätaren är full. Vid flykten får du slåss eller springa förbi väktarna. Ankaret håller dig vid liv tills du når kapseln igen. Den första vanliga striden börjar efter återblicken.

En ny profil får tillgång till lägret vid första döden eller om du vinner. Dina tidigare sparade framsteg finns kvar. I **Minnen** och i pausmenyn går det att läsa upptäckta scener igen. [Berättelse och fortsatt manusplan](BERATTELSE.md) innehåller spoilers.

## Första kvällen i Kalkbrottet

1. Gå fram till härden och håll in handen för att röja. Släpp när steget är klart.
2. Följ pilen utanför skyddsringen till kalksten. Bryt den med hackan. Pilen vänder tillbaka när du har tillräckligt.
3. Lägg stenringen, ge dig ut efter en tall och hugg tills den faller. Gå tillbaka och tänd elden. Härden ger 12 extra livspoäng på nästa resa.
4. Använd handen vid elden och välj **Hämta belöning** i journalen. Vänta in belöningarna eller hoppa över animationen. Föremålen är redan sparade.
5. Besök Inez vid den västra stigen. Hon tar mynt som du får från uppdrag och kampanjbossar. En sällsynt guldåder finns i nordost. I den färdiga smedjan kan du prägla 18 mynt per guldmalm.
6. Följ pilen till nästa byggsteg. Du kan också bygga i annan ordning när kraven för en tomt är uppfyllda. Välj **Expedition** inne i lägret för att resa vidare.

Du har fyra sekunder på dig innan fiender börjar dyka upp utanför skyddsringen. Gå tillbaka in för att avbryta jakten. Material som du bryter sparas direkt. En del av lös last från strid säkras vid död. Extraktion tar hem hela lasten när lägret är upplåst. Sparfilen hör till webbläsaren på enheten. Zipfilen innehåller spelet och källkoden. Din spelprofil följer inte med.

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

Varje expedition börjar med katanan. Om du väljer de manuella vapenkorten i tur och ordning får du pistol, kulsprutepistol, hagelgevär, kulspruta och automatkarbin före specialvapnen. Ett utrustat favoritvapen kan ändra det första erbjudandet.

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
