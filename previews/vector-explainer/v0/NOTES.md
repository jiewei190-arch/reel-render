# Vector explainer pilot: "The ENTIRE History of Pirates" (opening segment)

STATE: v0 ready, ON HOLD. MAIN asked to pause pending the reference-video study notes. The HOLD arrived after this render was done. No further building until the notes come in.

## What this is
- A 91-second pilot opening for a long-form explainer: 1920×1080, 30 fps, H.264 + AAC, -14 LUFS.
- It aims for the polished flat-vector motion-graphics look in the brief. Everything here is original: our characters, our layouts and real public-domain history, with no comic or film IP.
- It is drawn 100% in code (Canvas2D in headless Chromium, then ffmpeg) for $0, with no image models and no paid APIs.

| File | What |
|---|---|
| `pilot.mp4` / `pilot.sha256` | The segment (71 MB, x264 CRF 21 + AAC 192k), plus its checksum |
| `thumbnail.png` | 1280×720: big Blackbeard face, one word ("FEARED"), arrow + "lit fuses?!" |
| `contact_sheet.png` | 24 frames sampled every ~3.8 s. I checked every one; see "QA" below |
| `script.md` | Narration per scene, timings, on-screen callouts |
| `sources.md` | Every claim, its status and its sources (Wikipedia + QAR / Johnson 1724) |
| `pilot.srt` | Optional subtitles, one cue per narration line; nothing is burned in |

## How to rebuild

```
cd previews/vector-explainer
pip install kokoro-onnx soundfile scipy    # plus kokoro-v1.0.onnx + voices-v1.0.bin in $KOKORO_DIR (default /home/user/models)
python3 audio/voice.py                     # script.json -> build/vo.wav + build/tl.json (scene windows, line times, 30 fps mouth envelope)
python3 audio/music.py                     # synthesized music bed + SFX, timed from tl.json
python3 audio/mix.py                       # ducked mix -> build/mix.wav at -14.0 LUFS, TP <= -1.3 dBFS
PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node render.mjs --workers 3   # -> build/video_silent.mp4
node render.mjs --stills 3,12.5,40         # spot-check frames + sheet;   node render.mjs --thumb  -> thumbnail.png
ffmpeg -i build/video_silent.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart pilot.mp4
```

The script drives everything. Edit `audio/script.json`, rerun `voice.py`, and every scene re-times itself. Each scene reads its own line times as `at(G, line, fraction)`, so callouts land on the words.

## How the style is built (reusable pieces)

**`engine/core.js`: math and camera**
- Easing set (`back`/`elastic` give the motion-graphics overshoot), `ramp`, deterministic hash/noise/fbm, and colour mixing.
- A parallax camera: `cam.layer(depth, fn)`. Depth 0.05 is sky, 1.0 is the subject and 1.2 is the foreground. One pan/zoom then moves every layer at its own rate, with optional fbm handheld shake.

**`engine/fx.js`: the lighting and particle modules**
- `vshape(ctx, path, {fill, shade, rim, hi, line})` is the heart of the look. Each shape is a gradient fill plus three clipped "crescent" layers: a multiply shade from the key side, an additive warm rim and an additive cool fill rim. Each crescent is the shape minus an offset copy of itself. That gives every prop and body part soft shading and rim light from one call.
- Glow: radial additive `glow()` and blur-and-add `bloom()`.
- Particles: `rain`, `embers`, `smoke`, `dust`, `rays` (god rays), and `flash` + `bolt` for lightning. They are all analytic, so position is a function of (seed, t). There is no simulation state, so any frame renders identically in any order, and workers can split the timeline freely.
- Post: `vignette`, `wash` (colour grade), and `grain` (seeded per frame).
- Typography callouts: `arrow` is a hand-drawn bezier that draws itself on, with wobble and a popping head. `label` is handwritten text with a type-on reveal and overshoot. `stamp` is a rubber stamp that slams in with distressed edges.

**`engine/rig.js`: the character rig**
- One parametric 2D rig draws every character from a SPEC (colours, hat type, beard style, braids, fuses, bandolier) plus a per-frame STATE. `BLACKBEARD` and `SAILOR(n)` (4 variants) are just specs.
- Body: a pivot hierarchy. Torso, then 2-bone arms (shoulder and elbow pivots, three hand shapes), then the head pivot (rotation).
- Named arm poses (`rest`, `hips`, `point`, `present`, `shrug`, `raise`, `menace`, `vote`) are blended with `poseAt(t, keys)`. Breathing and sway are added automatically.
- Face sets:
  - Eyes: look direction, highlights, blink lids. `blinkAt(t, seed)` gives natural random blinks with occasional doubles.
  - Brows: `neutral`, `angry`, `raised`, `worried`, `smug`. Angry and worried also slant the upper lid.
  - Mouths: `closed`, `grin`, `frown`, `shout`, with an openness value.
- Fake 3D head turn: `turn` shifts each facial feature by its depth (nose 32, eyes 20, beard 8, ears -12), so heads turn without redrawing.
- Lip sync: `audio/voice.py` writes a 30 fps RMS envelope, and `G.mouth(voiceId)` returns openness only while that character's line plays. Blackbeard's "Surrender. Now." is driven this way.

**`engine/props.js` + `scenes/`: the scene library**
- Props:
  - Sky gradients, rim-lit cloud banks and multi-sine wave layers with crest highlights.
  - A parametric sailing ship: hull, gunports, lit stern windows, billowing shaded sails, rigging, and a rippling flag with skull or cross emblem. Mast count is configurable.
  - Town silhouettes: seeded, with flickering windows and chimney smoke.
  - Lanterns, a treasure chest with an opening lid and glow, coins with sparkle, and medicine bottles.
- Scenes (each is ~60–100 lines):
  - `storm` (sea, rain, lightning)
  - `title`
  - `port` (dusk town)
  - `map` (parchment Caribbean with lon/lat-projected coastlines, dotted route, pin, year ticker)
  - `loot` (articles scroll, crew vote, chest and share callouts)
  - `beard` (character intro with name plate)
  - `quote` (lip-synced close-up)
  - `charleston` (blockade, day counter, ransom reveal)
  - `myth` (myth/fact cards with stamps)
  - `end`
- They are written to be re-skinned. Most future episodes need new props and specs, not new engine code.

**Audio (all local, $0)**
- Voice: Kokoro ONNX `bm_george` (narrator) and `am_onyx` (Blackbeard), both Apache-2.0 weights.
- `audio/music.py` synthesizes an original 6/8 shanty-flavoured bed in D minor:
  - Karplus-Strong plucks, bass, a soft pad, a frame drum and a whistle motif.
  - The arrangement follows the timeline: sparse under the storm, full under the title, dropped under the quote.
- SFX are also synthesized: rain, wind, thunder synced to the lightning frames, transition whooshes, coin clinks, stamp thuds, harbour wash and a fuse sizzle.
- `audio/mix.py`:
  - Voice chain: high-pass, compression, a light presence boost and a little room.
  - Music is side-chain ducked under the voice.
  - The loop is measure → gain → limiter → re-measure, landing at **-14.0 LUFS integrated, -1.3 dBTP**.

## Render time
- On this 4-vCPU cloud container (software rendering, no GPU), with 3 Chromium workers: **7 min 18 s** for 2,729 frames (~6.7 fps overall).
- Audio (TTS ~30 s + music/SFX ~4 s + mix ~10 s) adds under a minute.
- Single stills take ~0.4 s each, so the edit-check loop is fast.
- On an 8–16 core desktop, expect roughly 2–3× faster.

## What a full 15–20 minute episode would take
- **Script and facts: ~1 day.**
  - ~2,600–3,200 words, about 20 sections: buccaneers → Pirate Round → Nassau → the big names (Kidd, Bonny & Read, Roberts, Every, Blackbeard's last fight) → the end of the Golden Age → myths.
  - Add a second non-Wikipedia source per claim. Rediker and Earle are good candidates, as is Johnson 1724 read directly.
- **Art: ~2–4 days.**
  - About 120–180 shots. At this pilot's density (one scene per 8–10 s), that is 100–130 scene instances.
  - Most reuse the existing library with new parameters: ships, sea, ports, maps, cards, stamps.
  - New work needed: ~6–10 new character specs (the rig already supports variants), and new set pieces (gallows, courtroom, naval battle with cannon smoke and muzzle flashes, a Nassau overview).
  - Also new: 3–4 more rig poses (walk cycle, sword swing, sit) and a two-character dialogue framing.
  - The most valuable engine addition is a small shot DSL (`shots.json` with camera keys and callout timings), so scenes stop being hand-coded per line.
- **Voice: ~1 h.** Kokoro handles long scripts; synthesize line by line as now. A Chatterbox pass (origin/voice-test) for the narrator is worth A/B-ing.
- **Render: ~1.2–1.5 h** on this box for 20 min (~36k frames at ~7 fps). Under 40 min on a 16-core desktop. It parallelizes freely because frames are stateless.
- **QA: ~0.5 day.** Contact sheets per chapter, plus a fact pass against sources.md.
- **Realistic total: ~5–7 working days** for the first full episode, then ~3–4 days per episode once the library covers a topic family.

## Honest look-vs-reference rating
**6.5 / 10 against the reference channel's polish.** It is the same family of technique, but it is not yet at their level.

What lands:
- Flat-vector shapes with soft gradient shading and warm/cool rim light on everything.
- Glow and particles (fuse sparks, embers, rain, lightning, smoke).
- Real parallax depth, rich dusk and night palettes, and clean typography with hand-drawn arrows and labels.
- An expressive, readable original Blackbeard design whose expressions actually change (smug → angry, blinking, head turns, gestures, lip-synced shout).

Where it falls short of the reference:
- **Character construction is simpler.** Arms are capsules, hands are mitts, and there are no legs or walk cycles. Bodies are mostly static apart from arm poses, and the reference animates full figures.
- **Backgrounds are good but thinner.** There are fewer bespoke props, little texture detail inside shapes, and the town is procedural rather than art-directed. The reference's hand-built layered environments (fire, flags, crowds) have more storytelling detail.
- **Motion is mostly camera plus pose blends.** There are no secondary-motion follow-throughs (coat flaps, hat bounce) and no character acting beats.
- **The Kokoro narrator is clear but recognisably TTS.** A better voice is the single biggest perceived-quality upgrade.

Closing that gap means more prop art, legs/walk, secondary motion and a better voice. That is incremental work on this engine, not a rewrite.

## QA
- I reviewed `contact_sheet.png` (24 frames across all 10 scenes) and the per-scene stills during development.
- Fixed during review:
  - The hat brim hid the brows.
  - The angry eyes read as surprised. Fixed with slanted lids.
  - The shout mouth read as a smile.
  - The quote close-up framing.
  - Port callouts clipped at the right edge.
  - A crash in the end scene with two-mast ships.
- `ffprobe`: 1920×1080, 30 fps, duration matches audio. The ebur128 readout is in the commit message.
- The scene error log was empty on the final render.
- Nothing was posted or uploaded anywhere.

- Known nits left for the next pass (seen on the contact sheet):
  - The NASSAU map label clips its last letter.
  - The VERY RARE stamp is low-contrast on the parchment card.
  - The loot scene's camera swing briefly crops the crew at the left edge.
