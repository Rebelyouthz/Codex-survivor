# Meridian Dawn

Run from the root with Node 22+, Python 3, Chromium, Playwright, NumPy, SciPy, ModernGL with EGL, and FFmpeg with libx264. The final film is the only cinematic asset served to the player. The game also uses a small still from the lake during startup.

The TT Games lacquer, relief, motion and shader sources are adapted from the studio’s own Abyssal Slime ident in Rebelyouthz/ball-slem at 38b2353902310ecdb2717fbfad4da552a42b72d9. The 3072-pixel artwork is sampled offscreen with a 120 Hz animation clock. Camp buildings, the enclosures and the Sun King come from the game. The two MP3s are the original ElevenLabs narration and water effect for this opening. Rebuilding does not call an API.

```bash
d=$(mktemp -d)
node --experimental-strip-types scripts/opening/scenery.mjs "$d"
python scripts/opening/studioRender.py "$d/ident.mkv"
for location in 0 1 2 3
do
  python scripts/opening/scenes.py "$d" "$location"
done
python scripts/opening/endmark.py "$d/end.mov"
bash scripts/opening/finish.sh "$d" "$d/meridian-dawn.mp4"
ffmpeg -ss 0.20 -i "$d/pass0.mp4" -an -frames:v 1 -vf scale=1024:-2 -quality 76 "$d/meridian-lake.webp"
```

Check the master in portrait and landscape. Keep the 30 fps cuts at frames 180, 288 and 393 in sync with the legend in src/opening.ts. Deliver the film under public/ and the still under public/art/. The clips in public/media/ are reserved for the 60 fps skill demonstrations.

For a playback regression run, serve the production output locally and use
`python scripts/opening/check.py http://127.0.0.1:4173/ --pictures /tmp/review`.
It creates fresh test profiles. It verifies the first launch, voice control, rotation, cut cues, skip, subsequent launch, network failure and reduced motion.
