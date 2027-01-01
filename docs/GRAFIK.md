# Ljus, mark och rörelse i Zero Point Recalled

Målet är 60 bilder per sekund. Då ryms hela bilden i 16,67 ms. Under 55 fps kostar den över 18,18 ms. I spelets iPhone 16-läge filtrerar `src/phone16.ts` tillfälliga dippar, reagerar på ihållande låg bildfrekvens och höjer kvaliteten igen efter återhämtning. Valet Auto använder skärmens mått som ledtråd. Safari identifierar inte en viss telefonmodell säkert. Det går också att välja profilen manuellt.

## Grafiken som spelaren möter

| Teknik | Hur spelet använder den | Avvägning |
|---|---|---|
| HDR-ljus, tonemapping och färg | Scenens linjära ljus får ha värden över 1. Three.js använder ACES Filmic med exponering 1,15 på belysta material. Himlen, solen, dimman och lägrets dygnscykel sätter färgen per miljö. | Vanlig webbfärgutmatning. Ingen HDR-skärmsignal eller separat färgfilter över menyerna. |
| Mjuka skuggor och indirekt ljus | Solens befintliga PCF-skugga använder fem prov. I den nya versionen får himmelsljusets undersida färg från den lokala marken vid kartbygget. | Ger ett mjukt färgstick under figurerna utan en extra lampa. Detta är en approximation av färgstuds. |
| Omgivningsskugga och material | Markens kontaktskuggor kombineras med lokal dämpning av det indirekta ljuset i stenens och barkens sprickor. En slät yta behåller sin himmelsbelysning. | Ingen helskärms-SSAO, dynamisk global illumination eller extra djupbild. |
| PBR, textur och ytnormaler | Tyg, metalldelar, torr sten och våt jord har olika glans. Höjdgradienter i texturen som redan hämtas lutar normalerna på marken och de väderbitna materialen. Mjuk begränsning av lutningen gör närbilder mindre rutiga. | Bump mapping. En separat RGB-normalkarta kan beskriva fler detaljer men skulle kräva ytterligare data. |
| Procedurbrus, vegetation och ljus genom löv | Terrängens färgfält, mossa och variationer sitter kvar i världen. Stråna instansieras på GPU:n. Rötterna står still, topparna böjs lokalt och fötter och stötvågor trycker undan gräset. Lövens vinklade normaler släpper fram mjukare ljus. | Behåller gräsets täthet. Full ljusspridning under ytan, SSS, har för hög kostnad för blad som bara täcker ett fåtal bildpunkter. |
| Vatten, skum och ljusmönster | Bäcken och sjön använder två små Gerstnervågor. Sammanlagd höjd är högst 11 mm från viloläget. Rörelsen dämpas vid stranden. Solblänk och Fresnel följer kamera och sol. Ljusmönster i grunt vatten följer vågorna. Spill, strandstenar och kvarnhjul påverkar skummet. | Himmel och träd simuleras i materialet. En plan spegel som återger hela världen kräver att delar av scenen ritas om. |
| Spår och GPU-partiklar | Fotspår, kulmärken och kratrar använder spelets begränsade samling av markeringar. Eldflugor rör sig i en punktshader på kvällen. | Inga nya objekt per fotsteg och ingen ytterligare allmän partikelmotor. |
| Kantljus, glöd och dimma | Livs kalla kantljus får en extra solvänd glimt på metall. Lokala ljusa material och befintliga glödytor skiljer effekterna åt. Avståndsdimman följer klockan i lägret. | Ingen extra bloomkedja, volymdimma eller oskärpa över faror, kort och text. |
| Kamera och rörelser | Befintlig tidskompenserad dämpning, tyngdöverföring, korta träffstopp och fjädrande hår och halsduk är kvar. | Behåller skärpa och kroppsproportioner i strid. Coyote time för hopp efter en plattformskant saknar en sådan kant i den ordinarie spelrörelsen. |

## Kontroller

- I ett separat WebGL-prov följdes spets och rot på 128 tuvor under 180 bilder. I vila föll toppens medelutslag i förhållande till strålängden från 8,92 till 0,62 procent i lägret och från 9,46 till 0,64 procent på Stonehenge. Roten flyttade sig inte. Närkontakt provades separat. Detta mäter rörelsen, inte bildfrekvensen.
- Tio jämförbara kameravyer med samma plats, frö och tid gav oförändrat antal ritanrop. I en separat helvy av bäcken och kvarnen låg de kvar på 28. Trianglarna ökade från 133 973 till 134 485. Sjön, bäcken och fallet delar en befintlig 4 KiB-strömtextur. De tre typerna får varsin statisk shadergren så att oanvända beräkningar kan tas bort när programmet kompileras. Växling mellan detaljnivåer ändrar ett uniformvärde.
- Första vattenversionen kostade mer i närbild. Efter uppdelningen provades tidigare, full och lättare variant omväxlande i samma Chromium med SwiftShader. Endast vatten, 390 × 472, 18 grupper om 10 bilder per läge, synkron återläsning efter varje grupp. Renderarprocessens genomsnittliga CPU-tid per bild var 11,72 / 7,17 / 7,11 ms för sjön och 13,17 / 11,94 / 9,83 ms för bäck och fall. De två nya nivåerna använder samma sjö. Andra körningar gav andra tider under samtidiga tester. Detta är ett laboratorieprov på mjukvarurendering.
- Den lättare bäcken används med låg eller medelhög fast grafik och på de lägre stegen i iPhone-profilen. Spelets regler, träffytor och varningsmönster ändras aldrig med grafikläget.

En fysisk iPhone 16 behöver fortfarande provas. Mät kall start, tio minuter i lägret med vatten och växlande ljus, en tät strid, ett kapitelbyte och en boss med mobilens båda orienteringar. Jämför samma plats före och efter, andelen ramar över 18,18 ms samt 95:e och 99:e percentilen för bildtid. Skilj på avsiktligt träffstopp och långsam rendering. Mät också om telefonen sänker farten när den blivit varm.

## Återkommande hack och strid i grupp

En lång bild var 0,7 sekund kunde försvinna ur varje mätperiod och få mobilen att höja detaljnivån under belastning. Regleringen tar nu med återkommande hack även över gränsen mellan två perioder. En ensam paus på över 400 ms räknas heller inte som återhämtning.

I ett syntetiskt prov med en bas på 60 Hz tappades 1–12 uppdateringar åt gången. Avstånden mellan hacken var 7, 9, 10, 11, 12, 16 eller 24 gånger antalet tappade uppdateringar. Varje möjlig startförskjutning testades från standardläget under högst 1 800 bilder eller till första nivåbytet. Förväntat första beslut var sänkning under 55 fps och oförändrat läge från 55 till 57,6 fps. Antalet korrekta beslut gick från 1 335 till 6 942 av 6 942. Det mäter besluten vid givna bildtider.

Fiendernas rörelser och skuggor läser samma matrisdata som tidigare. Texturen rymmer fortfarande 36 864 RGBA32F-texlar. Genom att öka radlängden från 512 till 2 048 ryms fler poser i varje uppladdning. Bara ändrade adresser till poserna skickas på nytt. Ändringar som väntar medan en grupp är dold följer med vid nästa uppritning.

| Prov | Före | Nu |
|---|---:|---:|
| WebGL, uppladdningar av posdata under 48 bildsteg | 196 | 61 |
| WebGL, uppdateringar av adressbuffertar | 162 | 76 |
| Stonehenge, planerade texturintervall under 7 200 steg | 30 354 | 10 569 |
| Stonehenge, planerade adressintervall | 76 470 | 4 139 |

WebGL-provet i Chromium följde 1, 12, 32 och 64 kroppar. Samtliga 40 sparade bilder var byte för byte identiska. Antalet ritanrop och trianglar förblev detsamma. Långprovet använde `Actors.sync`, seed 104, profilen ready och expertstyrning. Båda körningarna nådde nivå 7 med 180 besegrade fiender, samma synliga adresser och 220 192 512 byte planerad texturdata. Långprovet räknar arbete före rendering. Inget av proven mäter bildfrekvens på en telefon.

## Källor och kod

- [GPU Gems om vatten](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models), [gräs](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-7-rendering-countless-blades-waving-grass) och [ljusspridning](https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-16-real-time-approximations-subsurface-scattering).
- [MDN om WebGL-prestanda](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices), [Three.js om standardmaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html), [instansiering](https://threejs.org/docs/pages/InstancedMesh.html), [reflektion](https://threejs.org/docs/pages/Reflector.html) och [bloom](https://threejs.org/docs/pages/UnrealBloomPass.html). Kodkontroll mot installerad Three.js r182.
- [Bildfrekvensoberoende dämpning](https://www.rorydriscoll.com/2016/03/07/frame-rate-independent-damping-using-lerp/) och [toleranser i plattformsspel](https://www.mattmakesgames.com/articles/celeste_and_forgiveness/index.html).
- Spelets kod finns främst i `src/world.ts`, `src/nature.ts`, `src/terrain.ts`, `src/shading.ts`, `src/brookView.ts`, `src/wind.ts`, `src/turf.ts`, `src/pondLife.ts`, `src/livRig.ts`, `src/main.ts` och `src/phone16.ts`.
