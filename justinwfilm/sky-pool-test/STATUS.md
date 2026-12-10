# Sky pool: free-route test video (Justin W Film)

STATE: ready for owner review. Nothing uploaded or posted. $0 spent: no paid API or MCP tool was called.

## Result
| | |
|---|---|
| file | `video.mp4`: 1080x1920, 30 fps, H.264 + AAC 44.1 kHz, 24.7 MB |
| duration | 58.0 s, 22 shots, 49 caption beats, 191 words (3.3 words/s) |
| loudness | -13.8 LUFS integrated, true peak -2.0 dBTP, LRA 1.4 LU (ffmpeg `ebur128=peak=true` on the final mp4) |
| narration | Kokoro-82M (Apache-2.0), voice `am_michael`, speed 1.05, local on CPU. Word timings: faster-whisper `small.en` aligned back to the script (190 of 191 words matched exactly; "extra-strong" was heard as two words and spread over its span) |
| visuals | rendered in three.js (Chromium + SwiftShader, no GPU) with the new `kits/explainer3d` kit; no image or video model |
| edit | the skill's own `build.py`: whips, slow moves, punch-ins, word-timed captions, music bed, whooshes |
| review | `stills_sheet.jpg` (one still per shot), `clips_sheet.jpg`, `video_sheet.jpg` (1 fps of the final), `cover.jpg` |

## Render time (4 vCPU cloud container, no GPU)
- Narration: about a minute for Kokoro plus about a minute for alignment (faster-whisper small.en, int8). Not timed precisely; the first run also downloads the models.
- 3D: 58 s at 720x1280, 4 workers: **4 m 19 s** (about 6.8 fps). One re-render of s18-s19 after review: 33 s.
- Edit (`build.py`, full 1080x1920 + mix + loudness pass): ~1 m 30 s.
- About **7-8 minutes of machine time per video** once the shots are written. Writing the 22 shots took most of the session. Future episodes that reuse the kit (house, ground, water, people) need only new shot files.

## The story (`script.txt`, prompts/story.md beats)
Hook ("If you put a pool on your roof, you get a sky pool.") -> do it (box + garden hose) -> neighbor foil with one quoted line
("Careful, pal. Don't swim into your kitchen.") -> "But" (ceiling crack, sag) -> "You see," (water is heavy; ten cars) -> "So, you"
(steel beams) -> second "But" (walls lean out, doors jam) + the reason (books on a cardboard box) -> "So, you" (columns to the
ground) -> "That's why" (hotel rooftop pools) -> twist (the neighbor's pool lands in his kitchen, paying off his own line).

### Fact check
- "That's why hotels with rooftop pools have extra-strong columns that carry the water all the way down to the ground."
  Engineers size the whole load path for a rooftop pool, from the roof down to the foundation, because water weighs about
  62.4 lb per cubic foot (1,000 kg per cubic metre). Sources:
  - USGS, Facts About Water (weight of water): https://www.usgs.gov/water-science-school/science/facts-about-water
  - Ramaker, "Rooftop pools are hot: here's how to design them" (2022): "the building's structural system from the top of the
    roof to the building's foundation must accommodate this hefty addition": https://www.ramaker.com/aquatics/rooftop-pools-are-hot-heres-how-to-design-them/
- "Your little pool weighs as much as ten cars." Story-level estimate: a small 4 m x 3.5 m pool with 1.3 m of water holds about
  18 t of water, about ten small cars (~1.8 t each). Bigger US cars average closer to 2 t, so "about nine" would be stricter.
  The pool drawn in the shots is 4 m x 3 m (about 14 t). Owner's call whether that's close enough.

## What was built (reusable for future episodes)
`whatif/aitrends-2d-studio/kits/explainer3d/`:
- `adult.js`: the channel's own grown-up characters. Head about 1/7 of the height; neck, torso, hips, two-part arms and legs,
  mitten hands, shoes; simple faces (white eyes, pupils, blinks, brows, nose, ears, smile/grin/open/laugh/o/frown mouths,
  talking); hair styles, mustache, glasses, sunglasses, girth for stocky builds. `POSE` (stand, handsHips, shocked, pointUp,
  push, holdCup, sit, climb...), `EXPR`, `idle`, `laughing`, `walk`, and the regulars in `PEOPLE` (hero: orange tee, navy
  shorts; neighbor: stocky, grey hair, black glasses, mint polo). Not the toon3d bean and not modelled on any other channel.
- `stage.js`: the bright look: PBR materials, sunny gradient sky, soft studio environment light, PCF soft shadows, MSAA.
- `set.js`: cutaway pieces: layered ground (grass / topsoil / clay / gravel, cut like cake), a one-story cutaway house
  (layered walls, joists in pink insulation, living room + kitchen) with a roof that bends (`setSag`), walls that lean
  (`setLean`), a roof pool that builds itself (`setBuild`), live water with a cut face (`waterBox`), cars, I-beams, columns,
  a cutaway hotel with piles, trees, fence, lawn chair, swim ring, ladder, hose, mug, dust, pressure arrows. Textures are
  drawn in code. No text anywhere.
- `sheet/`: a cast-sheet project for the characters.
- Engine: one added style, `explainer` (identity grade, so no per-pixel JS grading).
Episode code: `scene/` (engine project: config, timeline, `scenes/_lib.js` world builder, 22 shots in 3 files).
Tools: `tools/tts.py` (Kokoro, trims each line's silence to a 0.22 s breath), `tools/align.py` (faster-whisper -> `words.json`
in `voice.py`'s format).

### Re-run
```
# narration (venv: torch CPU + kokoro + soundfile + faster-whisper; Python 3.12, Kokoro's numpy pin fails on 3.13)
python tools/tts.py am_michael 1.05 vo.wav script.txt 0.22 && python tools/align.py vo.wav script.txt vo/words.json
# 3D (from whatif/aitrends-2d-studio, after npm install)
CHROMIUM_PATH=/opt/pw-browsers/chromium node render.mjs --project <repo>/justinwfilm/sky-pool-test/scene --workers 4 --crf 16
# split scene/build/video_silent.mp4 into clips/sNN.mp4 at scene/story/shots.json times, then:
python3 ../explainer3d-reel/scripts/build.py plan.json
```
`clips/`, `mix.wav` and `scene/build/` are git-ignored (20 MB + 40 MB, all reproducible).

## Changes to the skill's `build.py`
1. `plan["cover_image"]`: cover from any still (the free route has no `shots/*.png`). Here a frame of s02.
2. `plan["loudness"]` (here -14): measured gain plus a soft limiter on an oversampled signal, repeated until within 0.3 LU.
   Without it the mix came out at -21.7 LUFS. (ffmpeg `loudnorm` stalled at -15.1 LUFS under the peak ceiling, so it was replaced.)
3. Captions: a firmer dark edge and shadow (alpha 190/150 to 215/200, edge 3 to 5 px) so white words hold over light walls and sky.

## Self-review fixes
- s05/s06: the neighbor was off-frame, then hidden behind his own arm; his chair now faces the camera and the arm points sideways.
- s11 and s21: the hero was off-frame; cameras reframed.
- s19: the sky showed under the ground and the hotel piles were hidden behind the cut face; deeper gravel, piles moved forward.
- s01/s03/s04: wide shots were too far away and the hero cut off; cameras pulled in.
- Captions never cover a face. In s07 they sit on the hero's chest while he looks up at the crack.

## Known weak spots
- The hero's pose in s02 (the cover frame) has one arm raised at an odd angle.
- The walls in s13 lean only slightly (0.075 rad). It reads, but it's subtle.
- Analogy shots (s09 water cube, s16 books) use a plain studio grey, flatter than the rest.
- The voice is clear but flatter than ElevenLabs "Eric". There's no emphasis on the punch words.

## What would make it look closer to the photoreal paid version
- Characters: the paid route's faces have skin shading, real hair and cloth folds. Next steps: a sculpted head mesh (or
  CC0 base meshes posed by this rig), a normal-mapped shirt, strand-cap hair.
- Lighting: SwiftShader keeps it to one shadowed sun. A GPU (the owner's PC with `--gl gpu`) would allow SSAO, bloom, soft area
  light and higher shadow resolution: the "Unreal look" is mostly ambient occlusion and bounce light.
- Materials: real textures (CC0 PBR sets from ambientCG / Poly Haven for wood, tile, concrete, soil, gravel) instead of drawn ones.
- Motion: secondary motion (water spray, splashes, cloth) and lip-sync from the word timings.
- Voice: a better free option is to clone nothing and try XTTS-v2 or F5-TTS (check their licences for commercial use;
  Kokoro is Apache-2.0 and safe). ElevenLabs is still the closest to the format's narrator.

## Description (draft)
What happens if you put a swimming pool on your roof? Water is heavier than it looks, and your ceiling finds out first.
Here's why the rooftop pools on hotels stand on extra-strong columns that go all the way to the ground.
Voice is synthetic.
