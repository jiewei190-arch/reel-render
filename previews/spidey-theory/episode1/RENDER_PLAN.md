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
| Audio pipeline (per section, via `BUILD`/`NARR` env) | `audio/tighten.py`, `audio/words.py`, `episode1/tools/section_tl.py`, `audio/music.py`, `audio/mix.py`, `audio/qa.py` |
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

## Per-section recipe (fresh session, ≈ 60–90 min wall time)

```bash
cd previews/spidey-theory
SEC=ch3; N=03                                            # section id and its audio file number
export BUILD=build/ep1/$SEC NARR=audio/ep1/${N}_$SEC.mp3   # cold open: SEC=coldopen NARR=audio/ep1/00_cold_open.mp3
npm ci                                                   # three.js; Playwright + Chromium are pre-installed (never "playwright install")
pip install faster-whisper soundfile scipy numpy         # if missing

# 1. audio: tighten pauses (cuts only in silence, [pause] beats kept at 0.65 s), Whisper word timings, timeline
python3 audio/tighten.py
python3 audio/words.py $BUILD/narr.wav $BUILD/words.json
python3 episode1/tools/section_tl.py $SEC   # -> $BUILD/tl.json: shot ids = shot list ids; a shot stretched past 3.4 s gets an automatic "<id>b" cut-in

# 2. author the section's shots: engine/ep1/$SEC.js (copy engine/ep1/coldopen.js; one entry per id in $BUILD/tl.json)
#    preview a set/camera:  node episode1/setshot.mjs /tmp/v.png "peterRoom|2.2,2.0,4.4,-0.9,1.3,-1.4,46"
#    preview shots:         node render.mjs --build $BUILD --shots engine/ep1/$SEC.js --stills 1,5,9 --format png   (-> build/stills/sheet.png)
#    an un-authored id renders as a red "shot not authored yet" card, so a partial section still renders end to end

# 3. music bed + light SFX (per-shot cues: "sfx": [["thwip", 0.3, 0.2]] on a tl.json shot; "outdoor": true adds city hum) and the mix
python3 audio/music.py && python3 audio/mix.py && python3 audio/qa.py   # -> $BUILD/mix.wav at -14 LUFS, $BUILD/audio_qa.json

# 4. render 16:9 and mux
node render.mjs --build $BUILD --shots engine/ep1/$SEC.js --workers 3          # -> $BUILD/video_silent.mp4 (≈ 4 s/frame/worker)
ffmpeg -y -i $BUILD/video_silent.mp4 -i $BUILD/mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest $BUILD/section.mp4

# 5. the TikTok part(s) for this section (9:16, hook + Part tag 2.5 s, yellow captions, end card 1 s) — see the table below
python3 tiktok/make_part.py --part 4 --from-para 0 --to-para 11 --hook "How Ned became" "the guy in the chair 🎧"
node render.mjs --vertical --build $BUILD --shots engine/ep1/$SEC.js --workers 3   # -> $BUILD/vertical_silent.mp4
ffmpeg -y -i $BUILD/vertical_silent.mp4 -i $BUILD/vertical_mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest tiktok/ep1_part04.mp4 && sha256sum tiktok/ep1_part04.mp4 > tiktok/ep1_part04.sha256
#    for a second part from the same section (ch3, ch9): run make_part.py again with the next --part/--from-para, then render again

# 6. QA, then commit only the deliverables (section.mp4 is a build file; push engine/ep1/$SEC.js + tiktok/ep1_partNN.*)
python3 audio/words.py $BUILD/mix.wav $BUILD/words_final.json   # every word heard, none clipped
```

**Rules:**
- Do not commit `build/`.
- Each session pushes its own `engine/ep1/<sec>.js` and `tiktok/ep1_partNN.*` to `previews/spidey-theory`. The files don't overlap, so there are no conflicts.
- The session that has all 11 `section.mp4` files (copy them over, or re-render missing sections) runs `episode1/tools/join_longform.sh`. It writes `episode1/ep1_longform.mp4` and `.sha256`.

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

Files: `tiktok/ep1_part01.mp4` … `ep1_part13.mp4`, each with its `.sha256`.

## Timing and budget
- **Narration total:** 15.7 min raw; ≈ 14.5 min after pause tightening.
- **Long-form frames:** ≈ 21 k frames at ≈ 4 s/frame/worker on this CPU-only container (3 workers): ≈ 7.5 h in one session, or ≈ 35–60 min per section in parallel.
- **TikTok parts:** each is ≈ 60–115 s, ≈ 1.5–2.8 k frames, ≈ 35–60 min per part.
- **Authoring:** writing a section's shots (25–44 per section) is the main manual step, ≈ 30–60 min.
  - Reuse pilot shots (`P.sNN`) wherever the shot list asks for the same picture, as `coldopen.js` does.
