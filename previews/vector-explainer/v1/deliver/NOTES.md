# Blackbeard pilot (v1): cut-out puppets on low-poly 3D sets

STATE: ready (v1). The earlier flat-2D pilot is archived in `v0/`.

## Deliverables

| File | What |
|---|---|
| `pilot.mp4` / `pilot.sha256` | 84.3 s, 1920×1080, **24 fps**, H.264 + AAC, **-14.0 LUFS** (TP -1.5 dBFS) |
| `thumbnail.png` | 1280×720: big Blackbeard face, one lowercase word ("harmless?") in our tag, gold arrow |
| `contact_sheet.png` | One frame per shot (all 30), checked by eye; see QA |
| `script.md` | Shot-by-shot narration and picture |
| `sources.md` | Every claim, its status and its sources. Four lines were corrected after the fact check |
| `pilot.srt` | Optional subtitles (nothing burned in) |
| `v1/` | All source: engine, sets, shots, audio pipeline, renderer |

## What changed after the reference study (MAIN's notes)
- **Look: flat cut-out puppets placed on real low-poly 3D sets** (three.js, perspective camera).
  - Sets are flat-shaded solids, each with a lit side and a dark side, plus soft PCF shadow maps.
  - Each set has one mood light: warm key + hemisphere fill + fog. Lantern, window and candle glows are additive sprites with point lights.
  - 20–40 props per set. No grain, no outlines, gentle vignette.
- **Our own face design**, deliberately different from the reference:
  - eyes set **apart** with curved upper lids;
  - a small **button nose**;
  - a broad bean-shaped head;
  - floating rounded-bar brows.
- Expressions use brows + lids + 6 mouths (smile, frown, flat, o, grin, clench) + head tilt.
- One signature colour per lead:
  - Blackbeard: crimson coat, plus a red feather and smoking fuses as his signature;
  - merchants: blue;
  - Charleston official: green coat, white wig;
  - Hornigold: teal-green; young Teach: brown.
- **Always alive:** every puppet breathes, sways and blinks. Every shot has an eased slow push/pull with real parallax, plus floating dust, flickering lanterns and rocking water. Each shot has one clear pose change (hips, point, raised fist, shrug, cover face, hands up). Labels and the medicine chest pop in with a bounce.
- **Pacing:** 30 shots in 84 s (2.8 s average). Mostly hard cuts. Chapter changes go through the map table: pull back to the whole map, then dive into the next place (s10, s24).
- **Text:** only name tags, 7 in total. Our tag style is distinct from the reference: lowercase Lilita One on a tilted crimson "luggage tag" with a punched gold hole, and a dotted gold arrow with a rounded head. No subtitles burned in.
- **Writing engine:**
  - Opens on the end state (Nov 1718).
  - ONE question at 0:24.
  - Back to the beginning.
  - Short sentences, dry beats ("A legal pirate, with paperwork." / "The pirating didn't.").
  - Running gag "his reputation did the job for him" (s23, s30), which turns at the end: a reputation that big gets tested.
  - Ends on an open loop.

## How it's built (`v1/engine/`)
- `puppet.js` is the rig, drawn in Canvas2D:
  - Pivot hierarchy: legs and boots, swaying torso, 2-bone arms with 4 hand shapes, head pivot (tilt).
  - Face sets, `blinkAt()` natural blinks, and `poseAt()` pose blending (11 poses).
  - Fake head-turn parallax; props (scroll); fuses with polygon smoke puffs.
  - Shading is flat + one gradient + a dark side done with an even-odd path trick, so there are no offscreen buffers.
  - Characters are specs: `CAST.blackbeard`, `teach`, `hornigold`, `official`, `merchant(n)`.
- `world.js` is the 3D kit:
  - Box / cylinder / cone / ico builders.
  - Props: barrel, crate, cannon, rope coil, lantern with light and glow, mast, house, palm, hill, and a parametric ship (extruded hull, braced billowing sails, flag with skull/cross, optional gun row).
  - Water with vertex waves, sky dome, analytic dust/ember `motes`, and polygon `smokeColumn`.
  - **`Card`** puts a puppet into the set as a textured plane. Framing regions are full / bust / face, at a per-shot texture resolution. The card yaws toward the camera, casts a contact shadow and takes a per-set tint.
- `sets.js` holds the set library:
  - `deck('night'|'day')`: Blackbeard's ship / a merchant ship.
  - `port()`: a Caribbean port at dusk.
  - `sea()`: open sea, with QAR, a French ship and a sloop.
  - `harbor()`: Charleston, with the town, spires, four blockading ships, a dock and a pop-up medicine chest.
  - `mapTable()`: a parchment map texture, pins, little ship models, candle, ledger, magnifier.
- `shots.js` is one entry per narration line: set, camera keys (or a camera function for map dives), cast with state functions, a tag, and set tweaks.
- `player.html` renders WebGL offscreen, composites it onto a 2D canvas, then adds the vignette, the tags and the fades.
- `render.mjs` drives headless Chromium (SwiftShader WebGL): one frame per `renderFrame(f)`, screenshots piped to ffmpeg, parallel workers. Rendering is deterministic: everything is a pure function of time.
- `audio/`:
  - `voice.py`: Kokoro `bm_george`, one line per shot; it writes `tl.json`, which drives all shot timings.
  - `music.py`: an original synthesized 6/8 shanty bed plus SFX (deck, sea, harbour and port ambiences; fuse sizzle and ignition; map-dive whooshes; tag pops; chest sparkle).
  - `mix.py`: sidechain ducking, loudness loop to -14 LUFS. Measured voice-over-music during speech: **median 18 dB** (range 12.5–24.9 dB).

Rebuild:
```
cd previews/vector-explainer/v1 && npm i            # three@0.170.0
python3 audio/voice.py && python3 audio/music.py && python3 audio/mix.py
PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node render.mjs --workers 3       # -> build/video_silent.mp4
node render.mjs --stills 8.1,25.2 ; node render.mjs --thumb                  # spot checks / thumbnail
ffmpeg -i build/video_silent.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -c:a aac -b:a 192k -shortest -movflags +faststart ../pilot.mp4
```

## Render time
- **9 min 20 s** for 2,024 frames on this 4-vCPU container, about **3.5 fps** with 3 workers.
- WebGL runs in software (SwiftShader), so 2048² soft shadow maps dominate the cost.
- Stills take ~0.4 s each.
- Audio adds under a minute.
- On a desktop with a real GPU (`--gl` hardware ANGLE), expect 5–10× faster.

## Scaling to a 20-minute episode
- **Shots:** ~430–500 shots at 2.4–2.8 s each.
- **Writing (1–2 days):**
  - ~3,600–4,000 words at ~190 wpm.
  - Chapters from the study's recipe: hook → origin → rise → peak → fall → answer.
  - A chapter-end open loop every 1–2 min, one running gag carried to a payoff, and fact-check every line against two sources (as done here).
- **Sets (3–4 days):**
  - ~12–15 sets, each with day/night/weather variants. That is mostly parameterising what exists: we have 6 sets, and the deck, port and harbour already support palettes.
  - New ones to build: Nassau overview, a court/gallows, a governor's office, a Royal Navy sloop interior, and a battle deck (muzzle flashes, cannon smoke, debris cards).
- **Cast (1–2 days):** ~10–15 specs; the rig handles variants, so this is mostly colours, hats and hair. Add a back/side view of the head, 4–6 more poses (sword swing, kneel, point-left, hand-to-mouth) and a short walk cycle.
- **Shot authoring (biggest cost, 3–5 days):**
  - At ~450 shots, hand-writing `shots.js` entries does not scale. Next step: a small **shot DSL / template library**: `wide(set, who)`, `two(a, b)`, `close(who, mood)`, `insert(prop)`, `mapDive(from, to)`.
  - Templates are auto-framed from anchor points, so most shots become one line keyed to the script, with ~10% hand-tuned.
  - Plus an automated **clipping check**: project the card bounds and flag puppet/prop overlaps and cut-off heads.
- **Voice:** ~1 h with Kokoro. A human-sounding narrator is the biggest perceived-quality lever; consider Chatterbox (origin/voice-test) or a real read.
- **Render:** ~28,800 frames.
  - About 2.3 h on this box at 3.5 fps.
  - Under 30 min on a GPU desktop.
  - Fully parallel and resumable per range.
- **Realistic total:** ~2 weeks for the first episode (library building), then ~5–7 days per episode.

## Honest look-vs-reference rating: **6/10**
The method is right: puppets on lit low-poly sets, one mood per set, alive every frame, labels, a hook-first structure. Frames like the Blackbeard close-ups, the port at dusk, the Charleston harbour and the map table sit in the same family.

The gap:
1. Sets are sparser: 20–30 props versus the reference's dense, story-carrying rooms, with no signs, posters or set jokes yet.
2. Puppets are simpler: no fingers, no feet acting, no back views, one hand pose per beat.
3. A few shots are plain:
   - the open-sea shots (simple hulls, edge-on sails);
   - the map table, which needs more objects on it;
   - the night deck, which is a bit dark in the wide shot.
4. The TTS narrator.

None of this needs a new engine, just more set dressing, a richer pose library and a better voice.

## QA
- Contact sheet: every shot checked.
- Fixed during review:
  - broken sails (cylinder segments → braced, billowed boxes);
  - unreadable night cannon insert (moved to a daylight gun-port shot);
  - mouths invisible in the beard (lip patch);
  - face crops cutting the hat;
  - medium shots too wide;
  - a variable-shadowing crash in the ship builder.
- No puppet clipping into props found in the sampled frames.
- Labels stay inside the frame (clamped).
- Nothing was posted or uploaded anywhere.
