# violet-jessop: render status

**Output:** `out/violet-jessop.mp4`, 1080x1920, 30 fps, H.264 (CRF 20) + AAC 192k, **41.45 s** (VO 40.75 s + 0.7 s tail), 21.0 MB.
Stills: `out/stills/` (6 frames, including frame 1 with the hook caption).

## Loudness (ffmpeg ebur128 on the final mp4)
- Integrated: **-14.1 LUFS**
- True peak: **-1.2 dBTP**
- LRA: 2.5 LU
- Mix: VO on top. The music bed is ducked about 9 dB under the voice by the VO envelope (audio/mix.py sidechain-style ducking). Kit SFX sit at -6 to -22 dB below the voice reference. The master is a two-pass loudnorm (`master.py`), because the single pass in mix.py landed at -14.8.

## Rebuild
```
python3 tools/transcribe.py --project projects/violet-jessop --script projects/violet-jessop/input/script.txt --lang en --model small   # 97% match (93/96)
python3 projects/violet-jessop/make_music.py          # build/music_bed.wav: toon3d:tense -> toon3d:warm crossfade at 35.4 s
CHROMIUM_PATH=/opt/pw-browsers/chromium node render.mjs --project projects/violet-jessop --workers 4 --crf 20
python3 audio/mix.py --project projects/violet-jessop --video /nonexistent && python3 projects/violet-jessop/master.py
```
Note: `timeline/words.json` has hand fixes from silence detection for these words: Violet, Jessop, 1911, Her, and, Again, Miss, For, decades. Re-running transcribe.py overwrites those fixes.

## New sets and props (`scenes/_ships.js`, written kit-style with the same API as kits/toon3d/sets.js, so it can move into the kit as-is)
- Sets: `linerDeck` (plank deck, white rail, funnel, vent, deckhouse wall with portholes, lifeboat on davits, sea below; `hospital` adds a red-cross flag and a bandage table), `linerCabin` (stewardess pantry + carpeted corridor, portholes, cabin doors, lamps), `openSea` (sea to the horizon + any number of liners), `dockside` (stone quay, a liner hull wall, a gangplank up to a door, bollards and cargo).
- Props: `liner` (generic extruded hull with raked bow, portholes, two-tier superstructure, 4 funnels; `hospital`, `warship` and `night` (lit) variants, `silhouette`), `ocean` (drifting wave texture), `foam`, `lifeboat`, `propeller`, `mine`, `iceberg`, `teaTray`/`teapot`/`cup`, `suitcase`, `towelStack`, `bandages`, `flag` (waving), `porthole`, `rail`, `davit`, `deckChair`, `lantern`.
- Cast (`scenes/_lib.js`): `violet()` is an original bean (navy dress, skirt, white apron/bib/collar, small white cap, bun). It has `nurse` (white veil), `old` (grey hair) and `blanket` options. There are also generic 1910s passengers. No real-person likeness, no line logos, and no names on the hulls.

## Deviations from script.md
- 19 shots instead of 13. The script's shots were split so that each insert card and beat lands on its word: a separate "1911" card; dock + a TITANIC card; sinking wide + lifeboat close; hospital ship exterior + nurse deck + a BRITANNIC card.
- Shot 4's insert is a `bigtext` card (`SHIP 1 · 1911 / OLYMPIC / collision / no deaths`) instead of a `timeline` card. The timeline card's lines reveal too slowly for the 1.35 s spent on "1911."
- Shot 9 (mine): it shows the underwater flash, the mine and the boom. The separate "deck tilts" beat was dropped because the shot is only ~1 s.
- Shot 12: MISS UNSINKABLE is a stamped title at the top (insert style, same font) rather than a centred `bigtext` card, so Violet's salute stays visible.
- The SFX `toon3d:wind`, `engine`, `click`, `paper`, `chime`, `ding` and `impact` were added in places. All SFX are kit SFX.
- Small tags were added: "1912", "1916", "WORLD WAR ONE", "YEARS LATER". There are also numbered markers 1-2-3 over the three ships in the hook.
- Captions are hidden only on the 1.35 s "1911" card (the card shows the word).

## Description (from script.md)
Violet Jessop was aboard the Olympic when it collided with a warship in 1911, survived the Titanic in 1912, and jumped from a lifeboat as the Britannic sank in 1916. Then she went back to sea.
Sources: Wikipedia; National Geographic; Mental Floss; History UK.
Voice is synthetic.
