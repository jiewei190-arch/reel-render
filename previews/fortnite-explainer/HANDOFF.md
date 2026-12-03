# HANDOFF: Fortnite explainer ("The ENTIRE History of Fortnite (Before It Ends)")

Branch `previews/doom-explainer`, folder `previews/fortnite-explainer/`. Draft PR #125 covers the branch. Nothing has been uploaded anywhere.
Deadline: the event is Sat Dec 5, 2026, 2 PM ET. The order is Shorts → long-form 16:9 → TikTok parts.

## Done
| Item | Where | Notes |
|---|---|---|
| Research, sources, script | `research.md`, `sources.md`, `script.md` | Script: 2,529 words, 12 chapters. Dec 5 verified as Epic's "Out of Time Chapter Finale Event". |
| 30 s proof | `proof/` | 30 fps, sha256 in `proof/*.sha256`. MAIN approved it. |
| Narration source | `audio/src/*.mp3` | 12 MP3s from MAIN (branch `claude/beautiful-hypatia-0w2o96`, commit 9cacb8bf). |
| Audio build | `audio/` | Built to `audio/build/` (gitignored, so rebuild it). See below. |
| Shot manifest timed to the real audio | `shot_manifest.json` | 317 shots, about 2.98 s average, 944.7 s total. |
| Shorts windows | `shorts.json` + `SHORTS.md` | 12 Shorts, 38–54 s. |

## Rebuild the audio (if `audio/build/` is missing; takes about 6 min)
```bash
cd previews/fortnite-explainer
# Whisper small.en: Hugging Face rate-limits the API here, so download the files directly
M=/tmp/whisper-small.en; mkdir -p $M; for f in config.json tokenizer.json vocabulary.txt model.bin; do curl -sSL -o $M/$f https://huggingface.co/Systran/faster-whisper-small.en/resolve/main/$f; done
pip install -q faster-whisper pyloudnorm soundfile
WHISPER_DIR=$M python3 audio/words.py        # raw word timings -> audio/build/raw_words_XX.json
python3 audio/build.py      # tighten pauses (0.35 s / 0.65 s), zero-crossing 15 ms xfades, one track -> narr.wav, words_final.json, beats.json
python3 audio/music.py      # original procedural score + SFX -> music.wav, sfx.wav
python3 audio/mix.py full   # -> mix_full.wav (measured -14.4 LUFS, TP -1.2 dBTP)
python3 tools/manifest.py   # re-times shot_manifest.json to beats.json
python3 tools/shorts_windows.py   # shorts.json (editorial overrides for S01/S07/S09 endings)
```
Spoken "[pause]" check: no "pause" tokens appear in any chapter. `build.py` cuts them if they ever do.

## Render
- **Engine:** `player.html` + `engine/` (three.js 0.170 copied into `node_modules/`; run `npm install` if it's missing). Chromium/Playwright are pre-installed; never run `playwright install`.
- **Modules:**
  - `engine/episode.js`: the timeline (templates per shot, variety rule, host lip sync from Whisper words, year cards, Short hook + yellow captions, Part tag + end card).
  - `engine/sets3d.js`: sets (studio, islandDay, islandDusk, blackhole/space, concert).
  - `engine/cast.js`: original puppets.
  - `engine/rig.js`: the face and body rig.
- **Renderer:** `render.mjs` is resumable. It works in 48-frame chunks under `build/parts_<out>_<f0>_<f1>/`, writes the final encode as H.264 High at 30 fps CFR with a 2 s GOP, and has a 90 s per-frame watchdog.

```bash
# one Short (render + audio slice mix + loop-clean + mux) -> shorts/Sxx_<slug>.mp4
bash tools/short.sh S10
# all Shorts in priority order (skips finished ones), git commit + push after each
bash tools/shorts_queue.sh            # progress: build/shorts_progress.txt, build/shorts_queue.log
# long-form 16:9 (about 28,300 frames; about 9 h on 4 CPUs)
node render.mjs --timeline engine/episode.js --workers 3 --out longform_video.mp4
#   then mux: ffmpeg -i build/longform_video.mp4 -i audio/build/mix_full.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart longform/fortnite_history_longform.mp4
# stills for review
node render.mjs --stills 0,300,600 --vertical --timeline engine/episode.js --short S01
```

**IMPORTANT (environment):** start long renders as a TRACKED background job (Bash `run_in_background`, timeout 7200000). A `nohup … &` process dies when the session idles and the container restarts. Jobs stop at 2 h; just relaunch the same command, because finished chunks are kept.

Speed: about 1.7 s/frame effective with 3 workers for Shorts (SS 1.25), so about 45 min per Short.

## Status at handoff (2026-12-02 19:20 UTC)
- Shorts queue running (S10 first, then S11, S12, S01…S09). Check `build/shorts_progress.txt`. Every Short is pushed the moment it's rendered.

## Left to do
1. Finish all 12 Shorts. Then set the STATUS.md first line to `STATE: shorts-ready` and push.
2. Run a Whisper check on the final mix: run `audio/words.py` with `OUTPREFIX=check_` on `mix_full.wav` (it needs an mp3/wav path argument) and compare it with the script text. Record the result in STATUS.md.
3. Long-form 16:9 render + mux with `mix_full.wav`. Also write an SRT from `audio/build/words_final.json`.
4. TikTok parts (one per chapter): make them from the long-form with ffmpeg, which is much cheaper than re-rendering. Use a vertical canvas with the 16:9 video centred on a blurred fill, a "Part N" tag, a hook on frame 1, an end card, and yellow captions (ASS via libass with Lilita One in `fonts/`). The episode engine also supports native parts via `tiktok.json` + `?part=` (`{id,t0,t1,hook,part,next}`) if time allows.
5. Set the STATUS.md first line to `STATE: ready`, then push.

## Rules carried from MAIN / the owner
- Original puppets only: no Epic skin designs, logos, wordmark, UI, music or emotes.
- Shorts:
  - titles of 60 characters or fewer;
  - no hashtags;
  - descriptions end "Voice is synthetic.";
  - no chapter cards;
  - hook on frame 1;
  - yellow captions in the safe zone;
  - loop-clean ending.
- Audio: -14 LUFS, true peak ≤ -1 dBTP; sparse original music and SFX.
- Do not generate audio. No YouTube downloads. No purchases. No model names in commits.
- S10–S12 and script CH11 were written before Dec 5. Recheck the performer, Captain X and the Infinite details if posting after the event.
