# Zero Point Recalled · design notes

Liv went through the capsule voluntarily to retrieve the plate under Stonehenge. Each recall saves her body at the expense of time in her daughter's life. The studio ident, the eclipse, the anchor and the return to camp belong to that same thread.

## Reference reading

The comparisons below are from the developer descriptions on Steam, not hands-on play tests.

- [Grind Survivors](https://store.steampowered.com/app/3816930/) and [NIMRODS](https://store.steampowered.com/app/2086430/) give repeated equipment decisions a cost. Here a repeat draw has a trade between attack rate and impact. Preview the choice and return to the same draw without consuming it.
- [Jotunnslayer](https://store.steampowered.com/app/2820820/) and [Halls of Torment](https://store.steampowered.com/app/2218750/) mix swarms with distinct encounters. The Skinwalker interrupts a familiar circle-strafe with a second lane. The aim locks before each rush so players can learn the tell.
- [God of War Ragnarök](https://store.steampowered.com/app/2322010/) and [Skul](https://store.steampowered.com/app/1147560/) informed the focus on learning moves and mixing special effects. Liv's gestures use the same thumb as her basic aim, with a separate confirmation for executions.
- [Brotato](https://store.steampowered.com/app/1942280/), [Vampire Survivors](https://store.steampowered.com/app/1794680/) and [Death Must Die](https://store.steampowered.com/app/2334730/) informed the distinction between permanent capacity, temporary cards and combinations.

Later rounds drew on written guides and reviews rather than play tests.

- [Jotunnslayer reviews](https://www.gamespew.com/2025/09/jotunnslayer-hordes-of-hel-review/) praise the weight of its blows and its use of the arena. Hits here answer with blood, wounds and thrown bodies in place of a white flash (`src/gore.ts`, `src/reaction.ts`, `src/demise.ts`), and the field holds blooms, storm stones and spikes (`src/spoils.ts`).
- [Skul's inscriptions](https://earlyguides.com/skul-the-hero-slayer) stack in steps, and a full set changes play. The artifact families follow that shape with their own names, art and powers (`src/coffer.ts`).
- [Halls of Torment](https://www.gamezebo.com/walkthroughs/halls-of-torment-ability-tier-list/) and [20 Minutes Till Dawn](https://20-minutes-till-dawn.fandom.com/wiki/Synergies) informed the automatic blades and the scythe.

## Asset provenance

The studio ident uses the owner's graphics and sound from Rebelyouthz/unremembered, adapted from Godot to browser animation. The Skinwalker uses the same repository's Tripo model (blob a1ace36866abc2673d0692b61c18ea89a42b1896 on cursor/skinwalker-anim-first-0b16), its idle_scent animation, and the claw, shriek and death takes from assets/audio/elevenlabs. The runtime layers pounce, stride, recoil and collapse over that rig. gltfpack reduced the mesh to 8,858 triangles and the embedded texture was resized to 1024 pixels. The combat clips were rendered from the game's own actors and recorded without audio. The eclipse title image was generated for this edition. Twenty-three new English speech recordings were made through ElevenLabs MCP. Playback requires no external service.

The Observatory interior was generated for this edition. The exterior uses the same copper ribs, open dome, telescope and suspended lens. The extra floor space comes from moving the horseshoe of buildings out one metre while keeping the original shield radius and harvest sites. Chest protection favours filling the collection before chasing duplicates. Fusions retain both original effects so experimenting never destroys a permanent unlock.

The ten hunted creatures were made for this edition in the owner's Tripo Studio account. Nine began as written descriptions. The Ossuary King is the segmented skeleton that the owner supplied. All ten were cut into segments, bound to one shared 24-joint skeleton and reduced to under a megabyte each by a local bake. Their motion clips come from Tripo's text-to-motion and preset library and are packed in media/bestiary.bin. The Mothman's wings, the ragdolls, the wounds and the ground warnings are built in code. Their voices are synthesized in the browser by src/voices.ts and use no recordings or services.

The seven older kinds keep their hand-built facets. Their limbs, pelvis, gaits, blows and falls were rebuilt in code (src/foes.ts and src/manners.ts).

The expedition cards and the main menu reuse the owner's story paintings (public/art/awakening.webp and public/art/archive.webp). The drifting embers, the colour of the air and the menu icons are drawn in CSS and SVG (src/menus.css, index.html).

The build tray (src/tray.ts) reads its countdowns straight from the simulation through `CombatSim.readClock`, so a dial can never disagree with the strike it announces. Icons are plain DOM and change only with the build. Dials, digits and flashes share one canvas, and the digits come from a sheet drawn once per size. The recall report (src/recall.ts) uses the same level curve as the profile. It shares its frame and medal with every other message in the game.

The gilded frame, medal, wings, plaque and rune strips are modelled and rendered in Blender by `scripts/regalia.py` and saved in public/art/regalia (about 210 KB). `src/regalia.css` draws the frame as a nine-slice border, so one picture fits a phone card and a desktop page and no filter runs while playing. `src/aura.ts` adds the light behind the medals: two draw calls with no state on the CPU, released when the screen closes. While such a screen covers the world, the world behind it is drawn every eighth frame.

## One Liv

`src/heroKit.ts` turns the saved profile into the options a fight starts from. Runs, the camp and the total stats page all build Liv there. The page reads both columns from a real `CombatSim` through `CombatSim.standing`, one from a new profile and one from yours, so it cannot show a number the fight does not use. `test/profile.test.ts` runs her flat out and hits her once to hold it to that.

## The climb

`src/threat.ts` holds every number of the Threat levels. `scripts/campaign.mjs` plays whole campaigns on the real save, with building, gear, artifacts and upgrades between the nights:

```sh
node --experimental-strip-types scripts/campaign.mjs 14 1 casual
```

Run it for `expert` and `casual` after any change to pay, prices, health or damage. The first nights should end early, map one should fall around night four to six, and no profile should reach a point where it wins every night.

## Keeping sixty frames

- Foes, shots, pickups, effects, blood and creature bodies come from fixed pools. Nothing is allocated for them in a fight.
- The number of lights never changes during play, because three.js rebuilds every lit program when it does. New meshes are in the scene from the start and hidden until needed, so their programs are ready.
- The next sector is built, compiled and sent to the graphics chip a few milliseconds at a time, on the stairs or behind a shut cover (`World.approach` and `rise`, `unpackScene`). Liv is let in after its first picture (`src/crossing.ts`). Skip goes over the scene on the stairs, never over that wait. After ten seconds without an answer the sector opens with what there is.
- Bodies of a whole map are fetched from the first second of a run, or in the camp, within a memory budget. Each is put together in pieces of a few milliseconds. A foe whose body is late waits five seconds outside the ring, then enters with the most similar body that is loaded.
- `src/boot.ts` is the only script the page waits for. It plays the studio ident while the library and the game are fetched and built. `scripts/archive.py` makes a build of its own with everything in one script for the offline edition.
- `src/gauge.ts` pairs a late picture with the work of the picture before it, counts the stairs apart from the fight and shadows apart from the main pass. Settings, "How the last run ran" shows it all, with the way between sectors and the loading of each body.
- `scripts/small_bodies.py` makes the `.small.glb` copies phones use. Run it after a change to any body in `public/media`.
- Trees are instanced in cells, and a cell outside the view is not drawn.

## Score, saving and warnings

The menu, daytime hideout, four map themes, stair interlude, boss music, birds and seven workshop and interface effects were generated for this game in ElevenLabs. These MP3 files are bundled in both editions. The older night, prologue and endless tracks are retained. The Music slider also controls birds. The Effects slider covers weapon fittings and upgrades. A transition into Deep Shaft remembers the map offset without pinning a full extra decoded track. The filter and gain in `src/audioAssets.ts` follow encounter pressure while narration ducks both music and ambience.

Each profile write carries a revision and the id of the tab that wrote it. `connectProfile` compares the stored copy with the one the tab last saw before writing, so an old tab can neither undo a reset nor drop newer progress. A write counts once localStorage took it or the IndexedDB transaction committed.

A creature's painted warning is its reach. The Tall Grey's bolts live exactly as long as their lanes, and leaps hurt on the drawn lane and on the landing ring (`LANDING_RING`), nowhere else. `test/warnings.test.ts` checks both edges.

## Expansion planning

[De dolda vägarna · designplan och balans, utgåva 2.1](plan/README.md) connects optional routes and hidden vaults with equipment, card adjustments, companions and Prestige. The accompanying model separates measured combat timings from proposed balance values.
