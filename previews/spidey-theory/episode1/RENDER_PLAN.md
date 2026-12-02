# Episode 1: parallel render plan (one section per cloud session)

**Goal.** Episode 1, "The ENTIRE History of Ned Leeds", ships as:
- **A)** the YouTube long-form (16:9, all 11 sections joined);
- **B)** 13 vertical TikTok/Shorts parts (9:16, 1080×1920).

Each section renders on its own, so up to 11 cloud sessions can run at once.

## What already exists

| Item | Where |
|---|---|
| Narration (ElevenLabs "Clark", eleven_v4, approved by the owner) | `audio/ep1/00_cold_open.mp3` … `10_ch10.mp3`, copied from MAIN's commit `bc04760` |
| Script and shot list (stable shot ids) | `episode1/script.md`, `episode1/shotlist.md` (source: `episode1/src/ep1.txt`) |
| Sets: 23 new and 6 from the pilot | `engine/sets_ep1.js`, `engine/sets.js`, previews in `episode1/assets_preview/` |
| Cast: 6 new characters and the pilot cast | `engine/puppet.js` (`CAST.may`, `happy`, `strange`, `betty`, `lola`, `illusionist`, `peter`, `spidey`, `ned`, `nedDesk`, `mj`) |
| Worked example section (all shots authored) | `engine/ep1/coldopen.js` |
| Audio (all sections, built centrally) | `episode1/tools/build_audio.py` → `episode1/audio_build/<sec>/` |
| Renderer (per section) | `node render.mjs --build <dir> --shots <module>` (add `--vertical` for 9:16) |
| TikTok part builder | `tiktok/make_part.py` (hook, Part tag, captions, end card) |
| Long-form join | `episode1/tools/join_longform.sh` |

## Sections

| Sec | Audio | Shots (shot list) | Sets used (builder names) | TikTok part(s) |
|---|---|---|---|---|
| coldopen | `00_cold_open.mp3` | coldopen-001…015 (**authored**) | apartment, canyon, newsSet, nedRoom, peterRoom, spell, hallway, void | 1 |
| ch1 | `01_ch1.mp3` | ch1-001…026 | void, schoolExt, hallway, classroom, nedRoom, cafeteria, peterRoom | 2 |
| ch2 | `02_ch2.mp3` | ch2-001…027 | void, peterRoom, canyon, hallway | 3 |
| ch3 | `03_ch3.mp3` | ch3-001…044 | void, nedRoom, peterRoom, hotelRoom, monument, monumentElevator, schoolNight, gym, computerLab, rooftop, hallway | 4 (paras 0–10), 5 (paras 11–end) |
| ch4 | `04_ch4.mp3` | ch4-001…036 | void, canyon ("city"), hallway, gym, planeCabin ("plane"), europeStreet, nedRoom, bridgeNight | 6 |
| ch5 | `05_ch5.mp3` | ch5-001…025 | void, newsSet, hallway, interrogation, kitchen, peterRoom, sanctum | 7 |
| ch6 | `06_ch6.mp3` | ch6-001…028 | void, sanctum, spell, sanctumBasement, canyon, lolaHome, nedRoom | 8 |
| ch7 | `07_ch7.mp3` | ch7-001…033 | void, peterRoom, statue, spell, coffeeShop, apartment, canyon, nedRoom | 9 |
| ch8 | `08_ch8.mp3` | ch8-001…028 | void, nedRoom, nedApt, coffeeShop, hallway | 10 |
| ch9 | `09_ch9.mp3` | ch9-001…039 | void, nedRoom, spell, canyon, hallway, lolaHome, rooftop, peterRoom | 11 (paras 0–10, the clues FOR), 12 (paras 11–end, AGAINST + verdict) |
| ch10 | `10_ch10.mp3` | ch10-001…031 | void, nedRoom, coffeeShop, rooftop, peterRoom, monumentElevator, computerLab, lolaHome, hallway | 13 |

**Shot-list names that map to other builders:**
- "city" is `canyon`;
- "plane" is `planeCabin`;
- schoolExt at night is `schoolNight`;
- "heistBoard" and "phoneScreen" are inserts: use `void` and draw the graphic in the shot (as the pilot draws its tags), or use a nedRoom monitor close-up.

## Audio (done centrally, before any render)

`episode1/tools/build_audio.py` builds all 11 sections in one pass and commits the result to `episode1/audio_build/<sec>/`. That folder holds:
- `tl.json`: shot timeline with shot-list ids;
- `words.json`: Whisper words on the tightened narration;
- `mix.flac`: the slice of the mastered master mix;
- `music.flac`: the music bed slice.

What the build does:
1. **Pauses.** It tightens them with cuts only in silence, snapped to zero crossings, joined with 15 ms crossfades:
   - other gaps over 0.45 s: 0.36 s;
   - `[pause]` beats: 0.65 s;
   - chapter breaks: about 0.67 s, from the section's 0.4 s tail plus the next section's 0.15 s lead.
2. **Whisper check.** It confirms "[pause]" was never read aloud.
3. **Continuous track.** All sections are joined back to back with one music bed and SFX, mastered to -14 LUFS with true peak at or below -1 dBTP.
4. **Final check.** Whisper on the final mix is compared with the script; the report is in `episode1/audio_build/summary.json`.

Section lengths are whole frames, so the rendered sections concatenate with no A/V drift.

## Per-section recipe (one cloud session per section)

```bash
cd previews/spidey-theory
SEC=ch3; PARTS="4 5"                           # this session's section + TikTok part numbers (table below)
npm ci                                         # three.js; Playwright + Chromium are pre-installed (never "playwright install")
mkdir -p build/ep1/$SEC && cp episode1/audio_build/$SEC/{tl.json,words.json} build/ep1/$SEC/
ffmpeg -v error -y -i episode1/audio_build/$SEC/mix.flac -c:a pcm_f32le build/ep1/$SEC/mix.wav
ffmpeg -v error -y -i episode1/audio_build/$SEC/music.flac -c:a pcm_f32le build/ep1/$SEC/music.wav
export BUILD=build/ep1/$SEC

# 1. author engine/ep1/$SEC.js: one entry per id in $BUILD/tl.json (ids ending in "b" are automatic cut-ins: optional,
#    the player reuses the base shot with the camera pushed 30% closer). Copy the pattern of engine/ep1/coldopen.js:
#    follow episode1/shotlist.md rows (set, characters, action/pose, camera, label), reuse pilot shots (P.sNN) where the
#    picture matches, Episode 1 sets from engine/sets_ep1.js (refs listed in episode1/assets.md), cast from engine/puppet.js.
#    Characters must read clearly: busts at 1.6 res for close-ups, labels lowercase, faces never cut by the frame.
node render.mjs --build $BUILD --shots engine/ep1/$SEC.js --stills 1,4,8,12,16,20,24,28 --format png   # -> build/stills/sheet.png; check every shot
node render.mjs --build $BUILD --shots engine/ep1/$SEC.js --vertical --stills 0,2,6,10 --format png  # after step 3's make_part: vertical framing check

# 2. 16:9 section render + final-quality encode (identical settings in every session: required for the stream-copy join)
node render.mjs --build $BUILD --shots engine/ep1/$SEC.js --workers 3          # -> $BUILD/video_silent.mp4
mkdir -p episode1/sections && ffmpeg -y -v error -i $BUILD/video_silent.mp4 -c:v libx264 -preset slow -tune animation -crf 27 \
  -pix_fmt yuv420p -r 24 -g 48 -an episode1/sections/$SEC.mp4                 # silent: the long-form gets the continuous master mix

# 3. TikTok part(s): hook + "Part N" tag from frame 1, yellow captions, end card; then render + encode
python3 tiktok/make_part.py --part 4 --from-para 0 --to-para 11 --hook "How Ned became" "the guy in the chair 🎧"   # args: table below
node render.mjs --vertical --build $BUILD --shots engine/ep1/$SEC.js --workers 3   # -> $BUILD/vertical_silent.mp4
mkdir -p episode1/tiktok && ffmpeg -y -v error -i $BUILD/vertical_silent.mp4 -i $BUILD/vertical_mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow \
  -tune animation -crf 24 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest episode1/tiktok/part04.mp4
#    second part of the same section (ch3, ch9): make_part.py again with the next --part/--from-para, render again, encode partNN.mp4

# 4. QA + push to the section's own branch (never to previews/spidey-theory; never a PR; never upload or post anywhere)
ffmpeg -hide_banner -nostats -i episode1/tiktok/part04.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"
sha256sum episode1/sections/$SEC.mp4 episode1/tiktok/part*.mp4 > episode1/sections/$SEC.sha256
git checkout -b ep1/$SEC && git add engine/ep1/$SEC.js episode1/sections/$SEC.* episode1/tiktok/part*.mp4 && git commit -m "ep1 $SEC: shots + section render + TikTok part(s)" && git push -u origin ep1/$SEC
```

**Assembly.** This is done by the coordinating session.
- The 11 `episode1/sections/<sec>.mp4` files are concatenated with stream copy and muxed with `build/ep1/global/mix.wav`. That gives `episode1/final/ep1_long.mp4`, kept under GitHub's 100 MB file limit.
- The parts are copied to `episode1/tiktok/part01.mp4` … `part13.mp4`.
- `episode1/STATUS.md` is written with sha256, duration and loudness for every file.

## TikTok parts (B)

| Part | Section | `make_part.py` range | Hook (2 lines, our label font) |
|---|---|---|---|
| 1 | coldopen | `--from-para 0` | "Did Ned forget" / "EVERYTHING? 🕷️" |
| 2 | ch1 | `--from-para 0` | "Before Spider-Man," / "there was Ned 🧱" |
| 3 | ch2 | `--from-para 0` | "How Ned found out" / "Peter's secret 😳" |
| 4 | ch3 | `--from-para 0 --to-para 11` | "How Ned became" / "the guy in the chair 🎧" |
| 5 | ch3 | `--from-para 11` | "The night Ned" / "saved the dance 🕺" |
| 6 | ch4 | `--from-para 0` | "Ned's 5-year" / "disappearance ✈️" |
| 7 | ch5 | `--from-para 0` | "The day the world" / "learned the secret 📺" |
| 8 | ch6 | `--from-para 0` | "Ned can do" / "MAGIC?! ✨" |
| 9 | ch7 | `--from-para 0` | "The spell that" / "erased Peter 💔" |
| 10 | ch8 | `--from-para 0` | "What Brand New Day" / "says about Ned 🔍" |
| 11 | ch9 | `--from-para 0 --to-para 11` | "3 clues Ned" / "still remembers 🧩" |
| 12 | ch9 | `--from-para 11` | "...and 3 clues" / "he doesn't ❌" |
| 13 | ch10 | `--from-para 0` | "The spell couldn't" / "erase THIS 🎧" |

**What every part gets automatically:**
- a "Part N" tag and the hook in the top third for 2.5 s;
- yellow word-by-word captions with a dark outline, kept at least 20% clear of the bottom and at least 15% clear of the right edge;
- characters re-framed to the 9:16 frame;
- cuts in the pause before a paragraph;
- an end card in the last 1 s: "Part N+1 → follow so you don't miss it", or "Full video on YouTube ▶" on part 13, over the music bed fading out.

Files: `episode1/tiktok/part01.mp4` … `part13.mp4` (each under ~2 min). Hook text and the Part tag are on screen from frame 1.

## Timing and budget
- **Narration total:** 15.7 min raw; ≈ 14.5 min after pause tightening.
- **Long-form frames:** ≈ 21 k frames at ≈ 4 s/frame/worker on this CPU-only container (3 workers): ≈ 7.5 h in one session, or ≈ 35–60 min per section in parallel.
- **TikTok parts:** each is ≈ 60–115 s, ≈ 1.5–2.8 k frames, ≈ 35–60 min per part.
- **Authoring:** writing a section's shots (25–44 per section) is the main manual step, ≈ 30–60 min.
  - Reuse pilot shots (`P.sNN`) wherever the shot list asks for the same picture, as `coldopen.js` does.
