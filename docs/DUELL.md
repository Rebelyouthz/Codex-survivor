# Stonehenge efter trappan

Ring Warden låser hammarslaget vid upptakten. De två ljusa markeringarna visar en väg ut i sidled. Att gå räcker. Mitt på träffytan (0–0,9 m) gör slaget 1,6 gånger stötvågens skada. Den sista fasen, från 25 % liv, höjer faktorn till 2. Styrkan låses när varningen börjar och avtar mjukt ut mot kanten vid 2,15 m. Utanför kanten missar slaget. Inga ändringar av bossens liv, tidsgräns, belöning eller avslut vid 5 %.

Den utgående salvan stannar där markeringen slutar, 14 m från avfyrningspunkten. Spelarens och projektilens radier räknas vid träff. När Liv springer undan följer kontrollen av kontringen avståndet till den faktiska avfyrningspunkten. Den tar med förskjutna skott och reläer. Fasbyten låter redan intjänad tid att kontra löpa ut i vanlig takt.

Under strid tonas bara den del av en skymmande sten eller trädkrona som ligger i siktlinjen till bossen. Det befintliga materialet gör utskärningen. Kameran för avsluten har företräde. Spelreglerna för kollisioner är oförändrade.

## Kampanjmätning

Kör kommandot i projektets rot med Node som stöder TypeScript.

```sh
MAP=1 PROFILES=ready,veteran PILOTS=expert,casual,sidestep REPORT=1 node scripts/pacing.mjs 12
```

Jämförelsen använder spelkoden från 800db33 med samma mätskript på båda sidor, seed 101–112. Varje försök börjar vid kartans start. De 72 paren hade identiska värden efter 90 sekunder och samma tider för sektorer, trappan och mötet med bossen, inklusive försök som aldrig nådde dit.

| Profil | Styrning | Nådde bossen av 12 | Vinster före → efter | Träffad av hammaren efter | Räddningar i duellen före → efter |
|---|---|---:|---:|---:|---:|
| ready | expert | 11 | 10 → 8 | 39/49 | 0 → 0 |
| ready | casual | 4 | 2 → 1 | 12/14 | 0 → 0 |
| ready | sidestep | 11 | 11 → 11 | 0/52 | 0 → 0 |
| veteran | expert | 12 | 12 → 12 | 48/51 | 0 → 2 |
| veteran | casual | 12 | 12 → 12 | 43/55 | 0 → 5 |
| veteran | sidestep | 12 | 12 → 12 | 0/54 | 0 → 0 |

Sidestep följer expertens beslut fram till 220 ms efter den synliga markeringen. Då går Liv i sidled tills hon är utanför slaget. Räddningar räknar Last Breath och Second Wind. Veteranen med expertstyrning hade i snitt 39,5 liv kvar mot 56,0 tidigare. Med sidosteg återstod 103,5. Medianen för vunna dueller med expertstyrning låg kvar på 32,3 sekunder för veteranen.

Det här är simuleringar med få anfallsmönster per styrning. Veteranerna vann fortfarande alla försök. Den största observerade skillnaden för en tidig profil är att det lönar sig att kliva undan. Åtta av tolv försök med casual och ready tog slut redan före bossen. Mät var spelare fastnar innan vägen till trappan görs svårare.
