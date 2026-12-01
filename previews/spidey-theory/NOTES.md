# NOTES: "Does Ned Secretly Remember Spider-Man?" (fan-theory pilot)

## Deliverables (this folder)
| File | What |
|---|---|
| `pilot.mp4` (+ `pilot.sha256`) | ~79 s, 1920×1080, 24 fps, H.264 + AAC, -14 LUFS |
| `thumbnail.png` | 1280×720. Shocked Ned with a portal, the word "remembers?" and an arrow |
| `contact_sheet.png` | One frame per shot (35 shots) |
| `script.md`, `pilot.srt` | Script with per-shot timing; subtitles (not burned in) |
| `sources.md` | Fact check, line by line, with Wikipedia quotes |
| `quality_check/` | 4 upgraded stills, compare.png, and a README describing the upgrades |
| `style_check/` | The earlier style checkpoint |

## Pipeline ($0, all local)
1. `audio/voice.py`
   - Kokoro ONNX `am_michael` at speed 1.2, giving `vo.wav` and `build/tl.json`.
   - Any line over 3.3 s is split into two camera shots.
2. `audio/music.py`: original synth-pop (104 bpm, Bm→D) plus synthesized SFX (whooshes, shimmer, crackle, app beeps, handshake clap, city hum).
3. `audio/mix.py`: sidechain ducking (voice sits ~15 dB over the music), then loudness passes to -14.1 LUFS with true peak at -1.4 dBTP.
4. `render.mjs` + `player.html`
   - three.js low-poly sets, with Canvas2D puppet cards on top.
   - Headless Chromium with 3 workers calls `renderFrame(f)`; frames are piped to ffmpeg.
5. Mux: libx264 `-preset slow -crf 20`, AAC 192k, faststart.

## Quality pass (owner note: "make the QUALITY better")
- **Supersampling:** the set renders at 1.5× (2880×1620) and is downscaled, so there are no jaggies. Puppets are high-resolution canvas textures.
- **Ambient occlusion:** GTAO at 8 samples. Puppets, sprites, particles and transparent objects are excluded from the AO pass, so there are no halos.
- **Contact shadows:** a soft blob under every prop and character. Key lights use PCFSoft shadows.
- **Grade:**
  - ACES filmic tone mapping;
  - downsampled bloom on bright sources only;
  - soft-light split toning per set (warm interiors, teal/orange dusk);
  - vignette.
- **Depth of field:** close-ups only. The set is blurred and the character stays crisp.
- **Sets:**
  - *Ned's room:* ~55 props.
  - *Rooftop:* a 3-row skyline with haze planes, water towers, AC units with steam, an original billboard, antennas, gulls and foreground pipes.
  - *Hallway:* ~35 props.
  - *Apartment:* deliberately bare. A single bulb and sewing gear tell the homemade-suit story.
  - Interiors have light shafts, dust motes and practical lights (lamp, monitors, string lights).
- **Characters:**
  - layered clothing (hoodie + tee, jeans seams and cuffs, sneakers);
  - a hair highlight, cheek blush, inner ear and neck shadow;
  - 17 hand/arm poses.
- **Spider-Man:**
  - red/blue suit with a web pattern and chest spider;
  - a mask grid that bows with the head's curvature;
  - big white lenses with thick black borders and a highlight; the lens shape changes with expression.
- **Animation:**
  - pose changes ease out with a ~6 % overshoot and settle over 0.24 s;
  - blinks every 3.2–4.5 s with 2–3 frames closed;
  - breathing and sway on everyone; secondary motion on hoodie strings and hair;
  - camera push-ins with parallax between depth rows;
  - pull-back, dissolve and push transitions.

## Style-bible numbers applied (study in `previews/vector-explainer/NOTES.md`)
- **Proportions:** head 0.33 of height, shoulders 1.3× head width, legs ~0.30, limbs 0.22× head width, hands ~0.3 H.
- **Eyes:** 0.8 of head width, iris 0.3 of the eye with a glint, floating brows.
- **Motion:** head tilt ±4–6°, lean ±2–3°, push 2–4 %/s, pop-in overshoot ~1.1.
- **Transitions:** pull back 2.5× over 0.75 s, dissolve 0.25 s, push 1.6× over 0.25 s.
- **Pacing:** 35 shots in 79 s, ~2.3 s per shot; the hook question lands at 0:17.

## Writing engine
- Open on the end state, then one question.
- Recap, then 4 clues (sling ring, guy in the chair, Spidey Tracker, "something's missing").
- Counter-argument: the handshake.
- Payoff: no, he didn't remember, but "he never stopped being the guy in the chair".
- Open loop: the sling ring.
- Speculation is always labelled "fan theory".

## Rights / likeness
- All designs are our own caricatures.
  - Ned: stocky, buzz cut, mustard hoodie, no glasses, headset.
  - Peter: red hoodie, brown swoop.
  - MJ: curly hair, green hoodie.
- No actor likeness, film frames, logos, title cards, film music/SFX, or quotes beyond 3–4 words.
- The suit is drawn in our flat style at the owner's request. The characters themselves are Marvel/Sony IP, so publication and monetization are the owner's call.
- The reference channel's frames were used only for internal comparison and appear nowhere in our output.

## Render time / scaling
- **This pilot:** 1897 frames at ≈ RENDER_SPF s/frame per worker. The full render took RENDER_TIME on this CPU-only container (3 workers, SwiftShader).
- **A 15–20 min episode:** ≈ 25 k frames, so ≈ 9–10 h here, or under 1 h on a GPU machine with 8 workers.
  - Sets, rig and pipeline are reusable; only script, shots and any new sets are per-episode work.
- **Cheaper preview path:** `?ss=1` without GTAO is ~3× faster.

## Honest rating
**7/10 vs the reference look.**

**Strengths:**
- Ned's room reads rich and warm.
- The masked Spider-Man is clearly Spider-Man.
- Expressions, labels and pacing feel like the format.
- The grade and AO lifted the sets noticeably over the style check.

**Weaknesses:**
- Puppets are 2D cards composited on top, so nothing can occlude them.
- The swing shots are stiff: a pendulum, not a full body arc.
- The hallway extras are simple.
- The Kokoro narration is clear but less characterful than a human VO.
- The music is serviceable synth.

**Next upgrades:**
- per-character occlusion masks;
- a proper swing animation curve;
- a human or better TTS voice;
- 2–3 more hero props per set.
