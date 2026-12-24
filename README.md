# Zero Point: Recalled

[Spela på GitHub Pages](https://rebelyouthz.github.io/Codex-survivor/) · [Ladda ner spelet och källkoden](https://rebelyouthz.github.io/Codex-survivor/Codex-Survivor.zip) · [Spelguide](SPELGUIDE.md)

Liv vaknar ensam i en tidskapsel utanför Stonehenge. När hon faller första gången drar ett ankare henne till en övergiven glänta. Här kan du bygga en fristad, få tillbaka minnen och välja vilka krafter du vill ha med dig på nästa resa.

* **Vid härden** växlar du dödsekon, öppnar färdighetsträdet Minnesväven och läser brev från Sera och Inez.
* **I smedjan** granskar du utrustningen i 3D och monterar delar och runor.
* **I missionshuset** förstärker du automatiska krafter och utökar kortleken.

Spelet körs i webbläsaren med Three.js och WebGL 2. Profilen sparas i samma webbläsare och på samma webbplats som du spelar på. En uppackad kopia av spelet delar därför inte automatiskt sparfil med Pages.

## Utveckling

Om du bygger från den nedladdade zip-filen, kör först `python3 restore_assets.py` i mappen `Source`. Det packar upp ljud och 3D-modeller från `Play.html`. I Git finns filerna redan i `public`.

Källkoden ligger på `main`. GitHub Pages läser den statiska webbversionen från roten på `gh-pages`.

```sh
npm ci
npm test
npm run build -- --base=./
python3 scripts/archive.py
```

Det sista kommandot paketerar det färdiga webbbygget, spelguiden och den Git-spårade källkoden i `dist/Zero-Point-Recalled.zip`. Kör `node --experimental-strip-types scripts/route-balance.mjs` med Node 24 för att jämföra tre profiler med samma styrning och tolv fasta slumptalsfrön på första kartan. `node --experimental-strip-types scripts/pacing.mjs` visar balansen för hela kampanjen: vinstandel, sektortider, bossen och när varje nivå kommer, för en skicklig och en vanlig spelare. Alla svårighetsvärden finns samlade i `BALANCE` i `src/combat.ts`.
