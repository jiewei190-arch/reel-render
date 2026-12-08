# randy-gardner: STATUS

**Output:** `out/randy-gardner.mp4`, 1080x1920, 30 fps, H.264 CRF 20 + AAC 192 kbps (48 kHz), 16 MB. Stills are in `out/stills/` (6).
**Title:** A Teen Stayed Awake 11 Days for a Science Fair

## Numbers
- Duration: **39.60 s** (VO 38.84 s + 0.76 s tail). 13 shots, contiguous, last end = 39.60.
- Alignment: `tools/transcribe.py --model small` matched **93/100** script words (93%).
- Loudness (ffmpeg ebur128 on the final MP4): **-14.0 LUFS integrated, true peak -1.8 dBTP**, LRA 4.2 LU.
- Mix: VO on top. The music bed is ducked under the VO by the voice envelope, a sidechain-style duck of -9 dB (`audio/mix.py`). SFX (42 cues) sit below the VO. Mastering: `mix.py` writes `build/mix_raw.wav`, then volume +12.1 dB and `alimiter` (4x oversampled, ceiling 0.8) give -14.0 LUFS and TP ≤ -1.5 dBTP. The one-pass loudnorm in `mix.py` only reached -14.9 LUFS, so I replaced it with this gain + limiter step.
- Music: `toon3d:curious` crossfading into `toon3d:mystery` (2.5 s crossfade around 15 s, at "Then it got weird"). The bed is pre-built as `input/music_bed.wav`.

## New sets and props (reusable, kit-style: `scenes/sets/sixties.js`, exports `SETS60`, `P60`, `TEX60`)
- Sets: `bedroom` (1964 bedroom with times night/late/morning: window, lamp light pool + point light, morning light shaft), `scienceFair` (school gym, block walls, banner, 6 tables with tri-fold boards, hero board with a big "?", ribbon rosette), `arcade` (neon room, patterned carpet, two original pinball cabinets facing the back wall so the players face the camera), `kitchen` (60s checker floor, pastel fridge, counter, toaster, clock), `duskStreet` (suburb road, ranch houses, lamp posts, fictional "ELM AVE" sign), `nightRoad` (scrolling road for driving shots).
- Props: `bed`, `nightstand`, `tableLamp`, `wallClock` (`.set(hours)`), `calendar` (`.show(day, tear)` tear-off pages), `recordPlayer`, `rug60`, `flashlight` (beam), `fridge`, `counter`, `toaster`, `triFold`, `rosette`, `pinball`, `sedan` (open pillars so the driver reads), `lampPost`, `streetSign`, `ranchHouse`.
- Cast (`scenes/_lib.js`): Randy (rust tee, swoop hair; `old: true` gives grey hair; tired-eye bags come from darkened lower lids), two friends, and the researcher (labcoat + glasses). All are original beans with no likenesses.

## Deviations from script.md
- Shot 13 document title reads **"WORLD RECORDS"** instead of "GUINNESS" (no brand name rendered as a graphic; the VO and caption still say "Guinness"). Its lines are "Category: sleep deprivation / Status: no longer accepted", with a red "NOT ACCEPTED" stamp on "accept".
- Shot 8 bigtext is split as kicker STANFORD / SLEEP / RESEARCHER so it reads at phone size. The car is a new `sedan()` prop, not a re-dressed `truck()`.
- Shot 5 uses a word-timed list card (`listCard` in `_lib.js`), not the kit `list`, so each line appears with the VO.
- Shot 4 (2.3 s) is three hard reframes inside one shot (flashlight / record / poke). The calendar tears each time (day 2→3→4).
- Shot 10: the counter runs 240→264 and freezes gold on "sixty-four". Shot 1's counter runs 0→264 under the hook, at the top, small.
- Shot 11: "~14 HOURS / of sleep" is drawn at the top of the frame without dimming, so the time-lapse (clock spin, moving light shaft) stays visible.
- Pinball cabinets have no titles or logos (abstract starburst backglass, generic score digits).
- Captions sit at y = 0.77 (above the bottom 15% UI zone). The hook "11 DAYS. NO SLEEP." is fully drawn from frame 1 (fadeIn 0).

## Rebuild
```
export CHROMIUM_PATH=/opt/pw-browsers/chromium
node render.mjs --project projects/randy-gardner --workers 4 --crf 20        # ~5.5 min here
python3 audio/mix.py --project projects/randy-gardner --out projects/randy-gardner/out/randy-gardner.mp4
# master: build/mix_raw.wav -> aresample=192000,volume=12.1dB,alimiter=limit=0.80:attack=2:release=60:level=false,aresample=48000 -> remux
```

## Description
In 1964, 17-year-old Randy Gardner stayed awake for about 264 hours for a San Diego science fair, and a Stanford sleep researcher came to watch. Guinness won't accept the record anymore.
Sources: NPR (2024, 2017); Wikipedia.
Voice is synthetic.
