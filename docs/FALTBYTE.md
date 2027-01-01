# Fältbyte på Stonehenge

Målet är att en aktiv expedition ska kunna ge användbart byggmaterial även när de första fienderna har tomma fickor. Utjämningen sker innan föremålet kastas ut. Den som lämnar det kvar får inget. Redan visade vinster och regeln för vad som behålls vid död är oförändrade.

## Vad som styr utfallet

- En vanlig fiende bidrar med 0,17 förväntade skrot, en svärmfiende med 0,05 och en tung med 0,425. Det är deras tidigare genomsnitt för löst skrot. Egna material, exempelvis sten och essens, följer den ursprungliga dragningen.
- Efter en torr start kan nästa tomma ficka släppa två skrot redan vid åtta vanliga fiender. Då överlever ett skrot en förlust. Hela paret räknas av direkt. När en hög redan erbjudits som kan ge något vid död, krävs 90 procent av nästa pars värde. Täta lyckoträffar kan ge mindre högar. Varje lyckad dragning ger fortfarande något.
- Tiden i sig ger inget. Räknaren hör till den pågående expeditionen. Bossar, elitkistor och träningsdockor ger ingen kredit. Utjämningen pausas när marken är nära gränsen där spelet börjar slå ihop högar.
- Fältkistans andra säck kan inte bli ytterligare skrot. Vid en sådan dragning får man det av trä, sten och malm som man samlat minst av under turen. En vanlig säck med byggmaterial ger fyra i stället för tre, fördelat på samma två upptag. Essens följer tidigare regler.
- Vanliga krigskistor ger åtta mynt och ovanliga ger 13–15. Från Rare och uppåt är myntspridningen oförändrad.

## Kontrollerad jämförelse

Kör `node scripts/field-loot.mjs 512` på Node 24. För ett resultat per frö används `RAW=1`. Baslinjen är `caee76c` med samma mätskript. Varje frö simulerar en ny profil med åtta vanliga fiender följda av en fast blandning upp till 96, en fältkista och en krigskista från en prövning. Testet använder spelets strids- och uppsamlingskod, låter allt plockas upp och räknar även på förlust i varje kontrollpunkt. Material räknas i antal enheter. Mynt och utrustning räknas separat.

| Utfall från 512 frön | Före | Efter |
|---|---:|---:|
| Inget material kvar vid död efter 8 fiender | 172 | 11 |
| Inget material kvar vid död efter 24 fiender | 35 | 0 |
| Dubbelt skrot i fältkistan | 99 | 0 |
| Material från 96 fiender, snitt | 23,36 | 23,52 |
| Material med båda kistorna, snitt | 35,11 | 35,55 |
| Material med båda kistorna, 10:e–90:e percentil | 24–46 | 29–43 |
| Samma material kvar vid död, 10:e–90:e percentil | 13–25 | 15–23 |
| Mynt från båda kistorna, snitt | 26,53 | 26,55 |

Samtliga frön gav samma kistgrader, XP, kort, föremål, ägg, essens och slutlägen för de jämförda slumptalsföljderna. Guldmalm förekom inte i den här serien och kontrolleras separat i `test/fieldYield.test.ts`.

Jämförelsen isolerar utdelningen. Överlevnad, hur ofta spelare hittar kistor eller missar byten, fulla kartor med kvarliggande föremål och antalet turer till nästa hus behöver mätas i spel.
