# Codex Survivor · Nollpunkten

You promised to be gone for nine minutes. Follow Sera's signal beneath Stonehenge and find out why a lifetime passed while you were away.

## Controls

| Action | Touch | Keyboard and mouse |
| --- | --- | --- |
| Move | Left stick | WASD or arrow keys |
| Aim and attack | Push the right stick outward | Aim with the mouse and hold the left button |
| Dash | Flick well past the left stick's rim in the direction you want to go | Space |
| Block and parry | Shield button and aim toward the threat | Q and aim toward the threat |
| Special | Weapon icon or a longer right-stick flick when swipe is enabled | F |
| Interact | Hold the hand button beside an objective, resource or building | Hold E |
| Switch weapon | Circular arrows | 1 |
| Reload | Tap the ammo panel | R |

A dash at the moment of impact triggers Timebreak. Time slows, you gain two special charge, and the next attack counters. Hold a damage chain to raise the score multiplier to ×12.

On a phone, tap the backpack or pause button to review your objective, carried weapons, automatic powers and supplies. A nearby interaction temporarily takes the place of the objective. Special charge is shown below your weapon and ammo. The thin line on the ammo panel tracks the magazine, turns red when low and fills in blue during a reload. Empty weapons reload automatically if you have reserve ammo. Switching cancels a reload.

## Campaign and the Hideout

The campaign has three maps with three sectors each, about eight minutes per map. The objective panel shows how to charge the stone, break the marked vein, open passages and activate the time relay. Each passage stays sealed until enough Wardens have fallen, or until the sector clock on the panel runs out. Defeat the map's Warden to win. Track the purple Echo Shard in each map's second sector to unlock the secret ending.

The Hideout unlocks after your first defeat or return. Gather supplies outside the shield ring and hold Interact at a building marker. Use the hearth to trade death echoes and open the Memory Weave skill tree. The Forge lets you equip and modify weapons. The Mission House lets you decode power cards and mount upgrades. Listen to Sera and Inez through story scenes, letters and the Memory Archive.

Unlock additional weapons through crafting and take a reserve weapon after learning Reserve Holster. The first run starts with a katana; the pistol can be drawn as a card and is granted on your first defeat. Draw duplicate cards to rank up automatic powers and gear. Once Salisbury is cleared, Endless appears beside the maps when you choose an expedition. It is a dive for a high score: every five minutes you reach a new depth with a short breather, a Warden and a larger score multiplier. Deep in a dive, Overdrive cards keep your power growing. The game keeps your records for time, score, depth and defeated wardens, shows the time to beat during the dive and tells you when you pass it. Campaign maps remember your fastest victory.

## Settings

- **Graphics quality** offers Auto, Low, Medium and High. Auto adjusts resolution on touch devices. Low lowers resolution and particle density and removes real-time shadows.
- **Sound** controls the original ElevenLabs soundtrack, English voices, ambient tracks and effects. The browser enables audio once you interact with the game. Core scene dialogue and major instructions retain subtitles.
- **Special Swipe** can be disabled. The special button stays available while a longer right-stick swipe is enabled.
- **Reset progress** asks for confirmation before removing your campaign progress, equipment and records. Sound, graphics and controls are kept.

## Run locally

Unzip the release and open **Play.html** for the standalone edition. A separate browser or site starts with a separate save profile.

Use Node 24 for development. The game previews through Vite. Its public GitHub Pages build is static.

```sh
npm ci
npm test
npm run dev
npm run build -- --base=./
python3 scripts/archive.py
```
