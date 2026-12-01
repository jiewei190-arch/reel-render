# Blackbeard pilot (v2): closer to the reference's craft, still our own designs

STATE: ready (v2). Earlier versions: `v1/` (first three.js puppet pilot; its deliverables are in `v1/deliver/`) and `v0/` (flat-2D pilot).

## Deliverables

| File | What |
|---|---|
| `pilot.mp4` / `pilot.sha256` | 76.7 s, 1920×1080, 24 fps, H.264 + AAC, **-14.1 LUFS** (true peak -1.1 dBFS) |
| `thumbnail.png` | 1280×720: big angry Blackbeard face (fist raised), one lowercase word "harmless?" in our cream tag + curved arrow, burning background |
| `contact_sheet.png` | One frame per shot (all 35), checked by eye |
| `compare.png` | 4 of our frames next to 4 reference frames (reference shown for internal comparison only; never used in the video) |
| `script.md` / `sources.md` / `pilot.srt` | Shot-by-shot script, fact check (same verified narration as v1), optional subtitles |
| `v2/` | Source: engine, sets, shots, audio, renderer |

## What changed v1 → v2 (MAIN's gap list)
1. **Characters:** new rig built to the measured proportions (below).
   - Proportions: taller and leaner, head 0.33 of height, real shoulders (1.3× head width), elbows, normal legs and shoes.
   - Hands: mitten hands with drawn fingers in 6 shapes (side, open, point, fist, ok-pinch, plus thumbs).
   - Clothes are layered in 2–3 tones: shirt, vest, coat with lapels, pockets, fold strokes, belt and buckle, sash, apron.
   - Hair and beards are solid shapes with a second shade.
   - Faces: big white eyes close together, a small iris with one glint, thick floating brows. Our head shape (broad bean), button nose and curved lids stay ours.
2. **Acting:** every shot has a pose plus a gesture change, a head tilt, an eye direction and a brow/mouth change on the emotional word.
   - 17 poses: finger raised, palms up, recoil, head-hold, hands on hips, ok-pinch, wave and others.
   - Transitions are snappy (0.18 s ease-out), then hold.
   - Secondary motion: coat tails lag the sway, beard braids and ribbons swing, the feather bobs.
   - Puppets breathe and sway at all times.
3. **Set density:** 30–50 props per set, and every prop sits on a soft contact/AO blob.
   - Deck: cannonball stacks, nets, bunting, a parrot perch, a gold chest, a map table with bottles, a rug, sacks, buckets, a mop, more cannons, lanterns on hooks.
   - Port: cobblestones, market stalls with striped awnings and signs ("fish", "fruit", "tavern", "rope & sail"), a laundry line, gulls, background townsfolk.
   - Harbour: nets, a "customs" sign, townsfolk, gulls.
4. **Palette and light:** warmer and softer.
   - Tan planks instead of v1's muddy brown.
   - Night is deep blue but readable, with stronger lantern halos, moon and lantern light shafts, embers and denser dust.
5. **Wide establishing set:** the Caribbean, with faceted islands and palms, a fort, a Royal Navy fleet, cloud banks, gulls, and a sun with rotating rays.
6. **Label:** ours, bigger and cleaner.
   - Heavy lowercase Lilita One in dark brown on a cream rounded tag with a red rivet, tilted.
   - A hand-drawn tapered curved arrow with a soft shadow.
   - Pops in with a bounce. (The reference uses white sans text with a thin arrow; ours differs in font, colour and shape.)
7. **Cuts:** 35 shots, 2.19 s average (v1: 30 at 2.8 s).
   - Push-ins at the measured 2–4 %/s.
   - Over-the-shoulder shots: Blackbeard's back over the merchants, Teach's back to Hornigold, Blackbeard at the rail watching the navy lanterns.
   - Low angle on the "image" beat.
8. **Voice:** Kokoro `am_michael`, chosen by measured pitch. Its median is 115 Hz (10–90 %: 95–150 Hz), against the reference's ~114 Hz (75–154 Hz). `bm_george` (v1) is 140 Hz and `am_onyx` is 90 Hz but monotone. Pace is ~197 wpm (reference 202). Music is ducked a median **14.5 dB** under the voice (range 10–20).

## STYLE BIBLE: reference measured frame by frame
Sources:
- the 6 motion sheets: 12 frames each, at 0.17–0.5 s steps;
- the 34 stills (960×540), research/rover-explains on `claude/reel-creator-01b13a` @ 9c580faa.

Reference only.

Units:
- **H** = head height (crown→chin).
- Pixels are at 960×540 unless noted.

The denser 6-fps sequences MAIN mentioned (`frames/`) had not landed on that branch when this was rendered. See "Re-check" below.

### Proportions (stills s0090, s0300, s0060, s0240)
- **Standing adult** (s0090, the bearded apron man): total ≈ 410 px.
  - Head with beard ≈ 150 px, so **head ≈ 0.33–0.37 of height**. The forge man in s0300 measures 0.33.
  - Shoulders at 0.6 of height from the feet; shoulder width ≈ **1.3× head width**.
  - Legs ≈ **0.25–0.30** of height. Shoes are dark ovals ≈ 0.45 H wide.
- **Arms:** thickness ≈ **0.22 of head width** (≈28 px). The elbow sits at the waist when the arm hangs.
  - Hands ≈ **0.30 H** tall: mittens with 3–4 finger separations drawn as thin lines, and a separate thumb.
  - When gesturing, fingers spread (open palm) or form an "ok" pinch (s0060).
- **Eyes:** two large white ovals **touching at the centre line**; together they span **≈ 0.8 of head width**. Each eye is ≈ 0.38 H tall.
  - Iris ≈ **0.30 of eye width**: dark brown, one white glint at upper right, usually aimed at whatever the character looks at.
  - Eye white is warm off-white (#e4d6cd, sampled).
- **Brows:** separate thick arcs (≈ 0.06 H thick) floating ≈ 0.12 H above the eyes. They carry most of the emotion.
- **Mouth:** a thin dark line ≈ 2–3 px for smile, frown or flat; filled shapes for o, grin or clenched teeth. No lip-sync.
- **Lines:** **no outlines.** Thin dark strokes (≈ 1.5–3 px at 960 width) only for folds, pockets, finger separations and the mouth.
- **Shading:** flat fill + one soft vertical gradient. Props have a visibly lit face and a darker face.
- **Shadows:** soft contact shadows under feet and props (blur ≈ 8–12 px), and a gentle vignette. No grain.

### Colour (sampled, 7×7 px average)
| Set | Values |
|---|---|
| Camp, day (s0090) | far mountains #768c7c, trees #71877a, grass #5d5d45, shirt #d3c6a5, apron #6d7953, trousers #584838 |
| Tent workshop interior (s0060/s0135) | walls **#765f40–#91744c** (tan-brown), dark shelf #28170d, rug **#8a3433**, floor #765437, skin **#f0aa78**, shirt #ddbf99, apron #828855 |
| Forge (s0300) | wall #997d5c, fire **#fc7c2a**, floor #655243, dark robe #3e3024 |
| Hospital (s0240) | walls #8c948f, floor #c9c3b3, window #d0d9be |

Interiors are beige/tan with one warm key. Exteriors are desaturated greens and blues with warm accents.

### Motion, per sheet
- **Close-up talk** (`puppet_closeup_0059`, 12 frames over 2.31 s):
  - Head tilt drifts ±5–6° and the body leans ±2–3°, slow and sinusoidal.
  - **Hand pose changes 3×** in 2.3 s (open palm → pinch → hand to chest). Each change takes ≈ 0.2 s, then holds.
  - Eyes follow the hand.
  - **One blink** lasting ≤ 1 sampled frame (≈ 0.15 s, about 4 frames at 24 fps).
  - Mouth swaps once (flat → smile).
  - Brows rise ≈ 0.1 H on the emphasis.
  - Camera is static, with the label held for the whole shot.
- **Hook** (`hook_first6s`, 0.5 s steps):
  - The Earth pops in from a small dot to full size in ≈ 0.5 s with a bounce. The throne pops on top 0.5 s later, with **white polygon smoke puffs** at the landing that fade within ≈ 0.5 s.
  - Then cuts at 2.2 s, 3.2 s and 4.2 s: shots of 1.0–1.5 s in the hook.
  - Push-ins are subtle, ≈ **2–4 % scale per second**.
  - The back view of a hooded figure (4.2–5.7 s) barely moves: slight sway only.
- **Pointing at the TV** (`pointing_tv_0757`, 0.17 s steps):
  - The arm gesture flips up and down in ≈ 0.17 s.
  - The on-screen character swaps mouth and eye direction about every 0.3–0.5 s.
  - Cut to a new wide shot at 1.7 s.
- **Rooftop reaction** (`fight_hold_0490`, 0.5 s steps):
  - VFX shots (a laser arc and a fireball crossing the frame in ≈ 0.5 s) are only 1–1.5 s long.
  - The wide shot holds 4 s with a static camera. Three characters swap reaction poses (hands to head, arms out, recoil) every ≈ 0.5–1 s.
  - **Dark grey polygon smoke columns** rise continuously at ≈ 0.5 H per second.
- **Chapter transition** (`earth_zoom_transition_0033`, 0.25 s steps):
  - Close throne → **pull back ≈ 2.5× over 0.75 s, ease-out** → **0.25 s dissolve** to Earth.
  - Earth drifts and rotates slowly for 0.75 s.
  - **Push in ≈ 1.6× in 0.25 s, ease-in** → 0.25 s dissolve into the new place, which settles in 0.25 s.
- **Machine explosion** (`machine_explosion_0231`, 0.4 s steps):
  - Electric arcs, then a **flat white/orange star burst** filling ≈ 40 % of the frame for ≈ 0.4 s.
  - Dark smoke puffs with orange rims dissipate over ≈ 0.8 s.
  - Back-view character: no camera move.
  - Hard cut to the next scene.

### Applied in v2
- **Rig:** head 0.33 of height, eyes 0.8 of head width across, iris 0.3 of eye with a glint, floating brows, hands 0.3 H with drawn fingers, limb width ≈ 0.22 of head width, no outlines, fold strokes only.
- **Acting:** pose changes ease out over 0.18 s and then hold. One or two gesture changes per shot. Head tilt ±4°, body lean ±2–3°, blinks of 0.15 s every 2–4 s, brow/mouth swaps on the key word.
- **Camera:** push-ins at 2–4 %/s.
- **Map transitions:** pull back ≈ 0.6 of the shot with ease-out, then dive with ease-in.
- **Pop-ins:** bounce overshoot ≈ 1.1.
- **Particles:** dust and embers, plus polygon smoke puffs (fuses, chimneys, cannon smoke).

## How it's built (v2/engine)
- **`puppet.js`:** the rig (above), with a `back` view for over-the-shoulder shots. The `at()` keyed switches drive expression changes.
- **`world.js`:** the v1 kit plus the v2 set-dressing kit:
  - AO `blob`s, cannonball stacks, nets, bunting, a parrot perch, a gold chest, a table with a map, bottles, sacks, buckets, a rug;
  - signs, market stalls, laundry lines, cobbles, gulls;
  - sun with rays, low-poly clouds, islands, a fort;
  - `extra()` background puppets.
- **`sets.js`:** night deck, day deck, port, Caribbean/sea establishing set, Charleston harbour, map table.
- **`shots.js`:** 35 shots keyed to `tl.json`.
- **`player.html`:** WebGL offscreen, composited onto a 2D canvas, plus the vignette and our tags.
- **`render.mjs`:** headless Chromium → ffmpeg.
- **`audio/`:** Kokoro voice (lines longer than 3.3 s are split into 2 camera shots), synthesized music and SFX, ducked mix at -14 LUFS.

Rebuild:
```
cd v2 && npm i && python3 audio/voice.py && python3 audio/music.py && python3 audio/mix.py
PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node render.mjs --workers 3 && node render.mjs --thumb
```

## Render time
**9 min 38 s** for 1,842 frames on this 4-vCPU container (software WebGL), about **3.2 fps** with 3 workers. A GPU desktop is ~5–10× faster.

## Scaling to a 20-minute episode
- **Shots:** ~500–550 at 2.2 s each.
- **Script:** ~3,900 words at ~195 wpm, with chapters and open loops as in the study.
- **Sets:** 12–15, each with day/night variants. We have 6 and a dressing kit that builds a dense set in about an hour.
- **Cast:** ~15 specs. The rig already does variants.
- **Shot authoring is the bottleneck.** Next steps:
  - **Shot templates:** `wide`, `two`, `close`, `ots`, `insert`, `mapDive`, auto-framed from puppet anchors, so a shot is one line.
  - An **automatic framing/clipping check:** flag hats cut by the frame and puppets intersecting props.
- **Render:** 2.5–3 h here; under 30 min on a GPU desktop. Parallel and resumable.
- **Realistic total:** first episode ~2 weeks, then ~5–7 days each.

## Honest look-vs-reference rating: **7/10** (v1 was 6/10)
**Now in the same visual language:**
- tall puppets with big close-set eyes, floating brows and gesturing fingered hands, layered clothes;
- dense, warm, low-poly sets with AO and lantern halos;
- establishing wides with sun rays, islands, a fort and gulls;
- fast 2.2 s cuts with constant small acting, clean label + arrow callouts.

**Still behind the reference:**
1. **Props are mostly primitive.** The reference builds each prop from 3–6 crafted shapes with bevels and painted details (gears, blueprints, jars).
2. **Rooms tell fewer story jokes.** We have signs, but few gags.
3. **Back views are crude**: a hair-blob head.
4. **No VFX vocabulary yet**: star-burst explosions, magic arcs, debris cards.
5. **Puppets don't walk or cross the frame.**
6. **The TTS narrator is still recognisably synthetic.**

Items 1–5 are content work on this engine. Item 6 needs a better voice.

## Re-check against the denser frame sequences
MAIN said the PC session would add `research/rover-explains/frames/` (6 fps, 8 sequences). At render time the branch was still at 9c580faa with no `frames/`. When they land, check against them:
- blink length;
- pose-change timing;
- push speed;
- label hold;
- mouth swap rate.

All of these are single constants in `puppet.js` and `shots.js`.

## QA
- Contact sheet: every shot checked.
- Fixed during review:
  - v1 player path left in the copied renderer;
  - hats cropped in close-ups and mediums;
  - over-the-shoulder back-views too close to camera;
  - caps, wig and tricorn hiding brows and eyes;
  - ducking only 9.6 dB with the denser narration (bed lowered → 14.5 dB median);
  - tag arrows landing on faces (they now stop short of the face, pointing at it).
- Nothing was posted or uploaded anywhere.
