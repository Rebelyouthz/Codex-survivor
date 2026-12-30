# Meshy performances

These are task IDs for the project owner's Meshy account. No download URLs or credentials are required by the game. Existing models are reused when the original source matches the game surface. One model can support multiple gameplay roles.

* `bindings.json` maps each of the 31 ground models to its source and rig. The two cult rigs were already available. The rig exports include their walk and run.
* `library.json` maps each shared take to its source character, action ID and animation task. Per-body performances and the remaining task IDs are in `transfers.json`. A performance starting from a prompt has two IDs. Use the applied animation GLB for packing. A motion alone has no geometry.
* Skinwalker uses a quadruped skin. Ringbreaker uses a separate biped skin with stone contact constraints. The temple keeps its nine already animated bodies and reuses the relevant reaction takes from the library.
* `unsupportedRigs` records negative auto-rig checks. These are Meshy bodies. Their flight, burrowing, or leg motion still comes from the game's special controllers. The model IDs for the two spiders refer to the meshes embedded in the game. The two bat and two swarm bodies were created in this pass.
* The raw huntImpact take was rejected during review. A static end pose is not an extra attack or a full death performance.

## Packing from the original exports

Work from the repository root with the project's Node dependencies, meshoptimizer, Python 3, NumPy, SciPy and Pillow. Use a private working directory outside the repository. Copy bindings.json and library.json there. In its raw/ directory, name each GLB with the case-sensitive keys below.

1. For a character named bones, use bonesRig.glb, bonesWalk.glb, bonesRun.glb, bonesGait.glb and bonesStrike.glb. Repeat for each binding. Name each other animation after its key in the manifests, for example slash.glb or kneel.glb. Keep ringbreakerRig.glb, skinwalkerRig.glb and their Walk and Run exports in the same directory.
2. Run `python3 scripts/mesh_performance.py "$work"`. This transfers the service weights to the existing cut surfaces, keeps attached props and cloth, checks both distances, remaps the bone palette, and packs quantised animation data. Corrections for mirrored surfaces, the two winged bipeds and timing of weapon contact live in this script. It does not create character geometry or a replacement rig.
3. Run `node scripts/pack-hunter.mjs "$work/raw"`, `python3 scripts/pack-ring-rig.py "$work/raw" public/media/ringbreaker.rig` and `python3 scripts/pack-sun-reactions.py "$work/raw"`. The game loads only compact outputs from public/media. Retain the original sources privately because the service may expire motion tasks.
4. Run `npm test`, `npx tsc --noEmit` and `npm run build`. Check attacks at wind-up, contact and recovery in both orientations. Inspect the weapon grip, feet, wings and the transition from a hit into a fall. A 60 Hz simulation is not an on-device frame-rate measurement.

### Temple cast

`temple.json` ties all nine animated figures in the court to their source rig jobs. The fingerprints cover the first triangle list, followed by its attribute buffers sorted by glTF semantic, excluding positions changed by the local fitting pass. SHA-256 is over the concatenated buffer views. Both the original and the phone files must pass the same geometry checks. This is a match for the retained mesh data. Textures, local joint offsets and the final attack choreography are checked separately.

The ground Acolyte and Cantor also draw on the court's cult and priest rigs. Lamassu uses a separate creature controller recorded in the auto-rig checks. No external service is contacted by gameplay or the test.
