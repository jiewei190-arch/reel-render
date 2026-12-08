# frank-hayes: STATUS (render ready for review)

**Title:** He Won a Horse Race After He Died
**File:** `out/frank-hayes.mp4`, 1080x1920, 30 fps, H.264 (CRF 20) + AAC 192k, 22.9 MB
**Duration:** 36.60 s (VO 35.32 s + 1.3 s tail for the end card)
**Stills:** `out/stills/` (6 frames: hook, paddock, cause card, last jump, photo finish, end card)

## Loudness (ffmpeg ebur128 on the final mp4)
- Integrated: **-14.3 LUFS** (target -14; two-pass linear loudnorm, held back slightly by the peak ceiling)
- True peak: **-1.3 dBTP** (ceiling -1.5 before AAC encoding)
- LRA: 4.2 LU
- Mix: VO on top. Music is sidechain-ducked under the VO (-9 dB on the voice envelope in `audio/mix.py`). SFX sit below the VO.

## Pipeline
- VO: `input/voiceover.mp3`, the final file from `claude/beautiful-hypatia-0w2o96` (`justinclips/toon-batch1/vo/frank-hayes.mp3`), not altered.
- `tools/transcribe.py --script input/script.txt --model small`: 100 of 101 words matched (99 %). Then `tools/beats.py`.
- `story/shots.json`: 15 contiguous shots retimed to `timeline/words.json`; the last shot ends at 36.6 s.
- Render: `node render.mjs --project projects/frank-hayes --workers 4 --crf 20` (5 min in the cloud), then `python3 audio/mix.py --project projects/frank-hayes --out out/frank-hayes.mp4`.

## New reusable kit code (kits/toon3d)
- `animals.js`: **`horse()`**, a toon racehorse in the bean style (lidded eyes, rounded forms, outline). It has a rotary gallop cycle, a soft head nod, a tail swish, a jump `tuck`, `graze`, `nuzzle` and `earsBack`. There is a saddle cloth with a number and a `seat` group, so a rider bean rides the gallop bob.
- `rig.js`: outfit **`silks`** (racing silks with a chest band and diamonds, white breeches, boots). Heads **`jockey`** (two-colour skull cap; detachable as `parts.hat`), **`bowler`** and **`flatcap`**. Poses **`ride`**, **`slumped`** and **`shovel`**.
- `props.js`: `hayBale`, `pitchfork`, `shovel`, `bucket`, `bench`, `lantern`, `railFence`, `roundTree`, `wreath` (roses), `foldedSilks`, `jockeyCap`, `oddsBoard`, `sign`.
- `sets.js`:
  - **`SETS.racetrack`**: a sunny steeplechase course along X. It has white rails, turf, `hedgeJump`s, a `finishPost` and finish line, and a `grandstand` of instanced bean spectators that cheer. Bunting, a tree line, an odds board and a winner's-circle flower ring are optional.
  - **`SETS.stable`**: barn aisle with stall bays, light shaft, straw, tools, lantern and bench. It has a `dusk` variant.
  - **`SETS.pasture`**: grass, post-and-rail fence (white paddock or wood), tree, hills and an optional sign.
- `audio/mix.py` (backward compatible):
  - `config.music.sections` puts several kit beds on one timeline, with fades, so a bed can stop dead.
  - Loudnorm is now two-pass (measure, then linear).

## Deviations from script.md
- 15 shots instead of 12. Shot 3's insert, the odds card and the cause card are separate shots so each lands on its words.
- Shot order: the cause card now lands on "Most likely a heart attack" (shot 9). It was planned for "But he stayed in the saddle". That shot is now the plain side-tracking shot with `toon3d:wind`.
- Cause card: changed from a `document` card to `bigtext` (kicker CAUSE, title HEART ATTACK, line "(most likely)"). The document card's 50 px body text was too small at phone size.
- Shot 2 runs under "He'd died before the finish line." (a close on the slumped rider). It is not a silent beat, because the VO has no real pause there.
- Music: `toon3d:upbeat` from 0 s, cut dead at 19.15 s (the reveal). Silence follows, with heartbeat and wind. `toon3d:mystery` runs from 21.3 to 30.6 s, then `toon3d:sad` from 30.3 s to the end (script shot 11).
- Shot 7: the "flash dim" is a single dark-red vignette pulse plus a slow darkening. The kit has no `heartbeat` FX.
- Shot 9 (photo finish): the freeze is sepia with a finish-line marker and a "PHOTO FINISH" tag.
- Shot 12: the end card reads "FRANK HAYES / Belmont Park · 4 June 1923". The odds board in the background uses invented rival horse names.
- The paddock sign reads "BELMONT PARK / NEW YORK · 1923" as plain text, with no logo.
- Style: no gore. His death is shown only as closed eyes and a forward slump, then cut away. Frank, the officials and the horses are original designs with no real likeness.

## Description
In June 1923, stable hand Frank Hayes rode a 20-to-1 outsider at Belmont Park and won his first race. He'd already died in the saddle.
Sources: Snopes; Guinness World Records; Wikipedia; CNN.
Voice is synthetic.
