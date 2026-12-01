# WIP: Animal Survival Showdown #1, Bull Elk vs Wolf Pack (cloud handoff to the PC)

STATE: wip (stopped mid-build when the job moved to the PC). No voice, no video yet.

## What's here
- `models/Stag.gltf`, `Wolf.gltf`, `Deer.gltf`: Quaternius "Ultimate Animated Animal Pack" (July 2021), **CC0 1.0**
  (quaternius.com/packs/ultimateanimatedanimals.html). Quaternius's Google Drive was over its download quota, so the same files
  came from a public mirror: github.com/series-ai/jam-ready-assets (quaternius-animated-animals/3D/characters, via media.githubusercontent.com).
  Credit "Quaternius" as a courtesy (not required). Deer = antlerless, used as cow elk / calf.
- `scenes/_animals.js`: GLTF loader, SkeletonUtils clone, kit toon materials, **skinned** outline hull, deterministic
  AnimationMixer (`a.anim([{clip, t, w, loop}])`). Add an animal = one line in `SPECS`.
- `scenes/_lib.js`: meadow set (grass, snow patches, pines, rocks, far ridge, sunnySky), WHO WINS title card, tale-of-the-tape
  cards, ROUND banners, cartoon impact stars, dizzy stars, dust puffs, verdict stamps, snowfall.
- `scenes/showdown.js`: 12 shots, one per narration line. Frame 1 layout (`F1`, `F1CAM`) is reused by s12 so the ending loops.
- `input/tts_script.md`: the 12-line script. `story/shots.json` has PLACEHOLDER timings (no words.json yet).

## Useful clips (Stag / Wolf)
Stag: Attack_Kick = front-hoof strike, Jump_toIdle = rearing, Attack_Headbutt = antler swing, Idle_Headlow = antlers down,
Idle_HitReact1/2, Walk, Gallop. Wolf: Attack = lunge, Idle_2_HeadLow = stalking, Idle_HitReact1/2, Gallop, Eating. Never use Death.

## Facts (verified; write sources.md from these)
- Bull ~700 lb, ~5 ft at shoulder; antlers 55-60 in long, ~30 lb a pair; bulls without antlers fight with front hooves: NPS Yellowstone elk.htm.
  Wikipedia "Elk": males 178-497 kg; large bulls less vulnerable; bulls more vulnerable to wolves in late winter after the rut.
- Elk "sometimes even punch with their front hooves": rmef.org/elk-facts.
- Wolf males avg 110 lb (50 kg), top speed 35 mph (56 km/h); elk ~90 % of winter prey: NPS Yellowstone wolf.htm. Wikipedia "Hunting behavior of
  gray wolves": 56-64 km/h; success on hoofed prey "usually low"; "bison, elk, and moose will stand their ground"; wolves have been killed
  attempting to bring down elk.
- MacNulty et al. 2012, Behavioral Ecology 23:75-82, doi 10.1093/beheco/arr159: beyond 4 wolves success leveled off (free riding).
- NOT found: a reliable elk top speed or bite/kick force. Leave them out.

## To do on the PC
1. Voice: `chatterbox_d2.py input/tts_script.md input/voiceover_raw.wav input/script.txt --gap 0.3 --comma 0.15 --lead 0.15`, tighten (see
   russian-woodpecker tighten_vo.py), `tools/transcribe.py`, then set shot start/end from the line timings.
2. Framing fixes seen on the preview sheet: frame 1 cuts the elk off on the left and only shows ~2 wolves (pull camera back or bring
   them in); s02/s03 cards cover the elk's head/antlers (frame the subject lower); s04 card value overlaps its note ("110 LB" vs
   "avg. Yellowstone male").
3. SFX per shot (toon3d: whoosh, impact, punch, thud, crowd, gasp), music toon3d:upbeat; render; mix -14 LUFS; deliverables per the brief.
