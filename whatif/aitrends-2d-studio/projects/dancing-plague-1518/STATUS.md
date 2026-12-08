# dancing-plague-1518 — STATUS: ready for review

**Video:** `out/dancing-plague-1518.mp4`. 1080x1920, 30 fps, H.264 (CRF 20) + AAC 192k. 40.40 s (VO 39.31 s plus a 1.09 s end card). 1212 frames, ~29.6 MB.
**Stills:** `out/stills/` (6).

## Audio
- VO: `input/voiceover.mp3`, unaltered (the final file from `justinclips/toon-batch1/vo/`). Alignment: 99/99 script words (100 %).
- Music bed: `toon3d:mystery`, set to -17 dB under the VO and ducked a further -9 dB while the voice speaks (envelope sidechain in `audio/mix.py`).
- SFX: 25 kit cues (`toon3d:*`) placed relative to the voice level, so they sit below the VO.
- Master: two-pass ffmpeg loudnorm. Measured with ebur128 on the final mp4: **-14.3 LUFS integrated, true peak -1.1 dBTP**, LRA ~4 LU. The file has an AAC audio stream.

## Shots (13, contiguous, retimed to words.json)
| id | time | content |
|---|---|---|
| s01 | 0.00-4.62 | low wide push-in, lone dancer, staring townsfolk, god rays. Hook caption "THEY COULDN'T STOP" is on screen from frame 1 |
| s02 | 4.62-5.25 | beat: bystander deadpan at the lens, `question` |
| s03 | 5.25-7.25 | high establishing wide + bigtext STRASBOURG / JULY 1518 |
| s04 | 7.25-11.35 | she walks in and starts dancing. Sky cycles sunny → dusk twice with a DAY 1/2/3 tag. Face goes to panic |
| s05 | 11.35-15.55 | crowd joins in waves. Counter DANCERS 1→34 "in about a week", then ~400 "by some accounts / estimates vary". A back row pops in on "hundreds" |
| s06 | 15.55-18.70 | faces (sad, worried, deadpan; no smiles, sweat), then the camera drops to the stomping feet with speedlines |
| s07 | 18.70-21.80 | council chamber: one councillor stands and points on "musicians" (`exclaim`) |
| s08 | 21.80-25.55 | the stage pops in plank by plank (3x pop + success), then a drummer and piper play (`sparkle`). A councillor looks smug |
| s09 | 25.55-27.15 | "It made it worse": the crowd doubles and mobs the stage, `flash` + shake. Councillors go from shocked to facepalm |
| s10 | 27.15-32.60 | dusk, backlit silhouettes slowing down, one sits on the ground (no bodies, no gore). Document card: "danced to death" / "records then: unclear" |
| s11 | 32.60-35.25 | the crier nails NO PUBLIC DANCING to a door (2 knocks), then BANNED card + stamp |
| s12 | 35.25-37.30 | dawn road: a cart of sleeping dancers (feet twitching, `zzz`) heads to a small chapel |
| s13 | 37.30-40.40 | push in on the first dancer, who shrugs and stares at the lens (`question`). End card "WHY?" on black |

## New kit code
`kits/toon3d/medieval.js` registers on `SETS`, so it is reusable by any project:
- Sets: `medievalSquare` (half-timbered houses round a cobbled square, fountain, market stall, cathedral spire, buildable stage, notice door), `councilRoom` (plain plaster, plank floor, oak table, stools, window, candles, plain cloth with no heraldry), `countryRoad` (dirt road, grass, trees, fence, chapel/shrine, hills).
- Props `MP.*`: `timberHouse` (built on `props.facade` with a timber-frame face and a gable roof), `fountain`, `spire`, `stage` (`.build(k)`), `drum`, `pipe`, `stick`, `hammer`, `notice`, `tree`, `chapel`, `bench`, `candle`. Textures `MTEX.timber/dirt/grass/notice/cloth`.
- `timeOfDay(st, sky, k, from, to)` blends lights and the sunnySky dome. Adds `LIGHT.dawn`.
- Project helpers (`scenes/_lib.js`): `dance()` (in-place stepping at double speed, arms up, `tired` blend), `SIT_GROUND`, cast factories (dancer, folk, councillor, musician, crier), the hook caption, and `card()` (insert cards scaled away from the caption zone).

## Deviations from script.md
- Council chamber is a new `councilRoom` set rather than a re-dressed `SETS.romanHouse`. romanHouse hard-codes Roman frescoes and mosaics.
- s06 shows the faces first, then the feet, to follow the VO order ("No smiles. Just feet...").
- The script's shot 3 is split into s03 (bigtext insert) and s04 (the dancer + sky cycle), so there are 13 shots, not 12. The bigtext adds a "Holy Roman Empire" line.
- Counters: 1→34 "in about a week", then "~400 / estimates vary" on "hundreds". This replaces the plain text "some say ~400".
- End card reads "THE DANCING PLAGUE OF 1518 / WHY? / still unexplained".
- s07 uses `toon3d:ding`. s08 uses `toon3d:success` as the "upbeat sting" (the upbeat track is a music bed, not an SFX).
- The crowd is regular bean instances (up to ~30 on screen), not GPU instancing.

## Description
In July 1518, a woman in Strasbourg started dancing in the street, and within weeks dozens, maybe hundreds, joined her. The city's cure made it worse. Historians still argue over what really happened.
Sources: Britannica; History.com; National Geographic; The Public Domain Review.
Voice is synthetic.
