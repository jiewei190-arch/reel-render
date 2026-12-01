# NOTES — Animal Survival Showdown #1: Bull Elk vs Wolf Pack

## Models + licences
| Model | Used as | Source | Licence |
|---|---|---|---|
| Stag.gltf | bull elk | Quaternius, "Ultimate Animated Animal Pack" (July 2021), quaternius.com/packs/ultimateanimatedanimals.html | **CC0 1.0** (stated on the pack page) |
| Wolf.gltf | gray wolves (up to 7 clones) | same pack | CC0 1.0 |
| Deer.gltf | cow elk + calf (antlerless) | same pack | CC0 1.0 |

- Attribution not required (CC0). We credit "3D animal models: Quaternius (CC0)" in UPLOAD.md as a courtesy.
- Download route: Quaternius's own Google Drive folder returned "quota exceeded" from the cloud, so the identical CC0 glTFs were
  taken from a public mirror, github.com/series-ai/jam-ready-assets (`quaternius-animated-animals/3D/characters/`, via
  media.githubusercontent.com). Files are committed under `whatif/aitrends-2d-studio/projects/elk-vs-wolf-pack/models/`.
- Poly Pizza and Kenney were blocked (HTTP 403) from the cloud container; not used.
- Everything else (meadow, pines, ridge, cards, stars, dust, snow) is procedural in three.js / canvas. SFX + music: the toon3d kit
  library (procedurally generated, royalty-free). Voice: Chatterbox (MIT), built-in voice, no cloning.
- Stand-ins, said honestly: the Quaternius "Stag" is a generic red-deer-style stag, used as a bull elk (same genus, close look);
  the "Deer" (doe) is used for cow elk. A real elk is paler with a darker neck mane.

## How it works (rigged GLTF in the Toon 3D kit)
`projects/elk-vs-wolf-pack/scenes/_animals.js`:
- `animal(kind, { scale })` loads the glTF once (GLTFLoader), clones it per use (`SkeletonUtils.clone`), swaps materials for
  the kit's `toon()` ramp (keeps each material's colour), and adds a **skinned** inverted-hull outline (the kit's `outline()` only
  handles static meshes).
- Animation is deterministic: `a.anim([{ clip, t, w, loop }])` disables all actions, sets each listed action's `time` from shot
  time (looping or clamped), weights for cross-fades, then `mixer.update(0)`. No clock, so any frame renders identically in any worker.
- Shots are plain kit `kind: '3d'` shots; one clone pool per shot (a clone lives in one scene; the player caches two shots).
- Never used: `Death`. Used: Idle, Idle_2, Idle_Headlow, Walk, Gallop, Attack_Kick (front-hoof strike), Attack_Headbutt,
  Jump_toIdle, Idle_HitReact1/2 (flinch), Eating; wolves: Attack (lunge), Idle_2_HeadLow (stalk), Gallop, Walk.

## How to add a new animal fast (~15 min)
1. Get a rigged glTF/GLB (Quaternius packs are the easiest: Ultimate Animated Animals has Alpaca, Bull, Cow, Deer, Donkey, Fox,
   Horse, Husky, Shiba Inu, Stag, Wolf; Quaternius "Animated Dinosaurs"/"Farm Animals" use the same clip names). Drop it in `models/`.
2. Add one line to `SPECS` in `_animals.js`: `bear: { file: 'Bear.glb', scale: 1, tint: { Main: '#5a3a24' } }`.
3. Check raw size/facing/clips: `python3 -c "import json;d=json.load(open('models/X.gltf'));print([a['name'] for a in d['animations']])"`
   (models face +Z like the kit). Pick a `scale` so real shoulder heights compare (1 unit ≈ 0.75 m; here elk 0.7, wolf 0.55).
4. `const bear = await animal('bear', { scale: 0.8 })` in a shot file, then `bear.anim([{ clip: 'Idle', t }])` each frame.
5. Stills to check: `node render.mjs --project projects/<slug> --stills 1,2 --scale 0.4`.
For a new matchup copy this project: `_lib.js` (set + cards + impact FX) is generic; edit `showdown.js` (12 shots) and the card text.

## Pipeline used (from whatif/aitrends-2d-studio)
    ~/.venvs/chatterbox/bin/python ../voice/chatterbox_d2.py projects/elk-vs-wolf-pack/input/tts_script.md projects/elk-vs-wolf-pack/input/voiceover_raw.wav projects/elk-vs-wolf-pack/input/script.txt --gap 0.3 --comma 0.15 --lead 0.15
    ~/.venvs/chatterbox/bin/python projects/elk-vs-wolf-pack/tighten_vo.py          # -> input/voiceover.wav (1.08x, pauses capped)
    ~/.venvs/chatterbox/bin/python tools/transcribe.py --project projects/elk-vs-wolf-pack --script projects/elk-vs-wolf-pack/input/script.txt --lang en --model small
    python3 projects/elk-vs-wolf-pack/build_shots.py                                 # shot cuts + SFX from the line timings
    CHROMIUM_PATH=/opt/pw-browsers/chromium node render.mjs --project projects/elk-vs-wolf-pack --workers 4 --out projects/elk-vs-wolf-pack/build/video_silent.mp4
    ~/.venvs/chatterbox/bin/python audio/mix.py --project projects/elk-vs-wolf-pack --video projects/elk-vs-wolf-pack/build/video_silent.mp4

## Render time (cloud, 4 vCPU, SwiftShader, no GPU)
- Full 1080x1920 render: **8m39s** for 1146 frames (47.7 s) with 4 workers (~2.2 fps; the clone pools cost ~1 s per shot per worker).
- Voice: Chatterbox ~6-7 min per full take (12 lines, Whisper QA); tighten + transcribe ~1 min; mix ~20 s.
- Contact-sheet checks at 0.4 scale: ~20-40 s for 16 stills.

## Honest look assessment
- **Works:** the Quaternius animals read instantly as elk and wolves, animate believably (walk/gallop/flinch/kick are real clips,
  not puppeted), and the toon ramp + outline makes them sit in the same family as our Toon 3D kit. Frame 1 and the cards are
  bold and readable at phone size; the impact stars + dust sell the hits with zero gore. The ending lands on frame 1's layout.
- **Weaker:** the animals have no facial acting (static eyes), so reaction beats rely on body clips and 2D FX. The "Stag" is a
  red-deer-style stag rather than a true wapiti (no dark neck mane), and cows/calf are the "Deer" doe. Some shots have mild foot
  sliding when animals translate while walking (root motion is faked). The meadow is clean but simple (flat grass texture, cone
  pines); s05's 6-wolf pile and s10's pack are a bit crowded/overlapping. Dust puffs read as soft discs rather than clouds.
- **Next upgrades if the niche is a go:** per-animal tint pass (darker elk mane), foot-locked walk speeds, a richer ground
  (instanced grass tufts), and 1-2 more camera angles per round.
