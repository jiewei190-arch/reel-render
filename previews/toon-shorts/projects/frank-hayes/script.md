# Frank Hayes, the jockey who won after he died (toon3d Short, slug `frank-hayes`)
**Title (≤60):** He Won a Horse Race After He Died
**Format:** 1080x1920, about 37 s, voice Liam (deadpan), toon3d kit, music bed `toon3d:upbeat` (stops dead at the reveal) → `toon3d:mystery`.
**Frame-1 hook line (VO):** "In 1923, a man won a horse race. He'd died before the finish line."
**Hook caption (frame 1):** `WON THE RACE. ALREADY DEAD.`

## VO (101 words)
1. In 1923, a man won a horse race. He'd died before the finish line.
## beat
2. Frank Hayes wasn't really a jockey. He was a stable hand who'd never won a race.
3. At Belmont Park in New York, he finally got his shot, on a horse called Sweet Kiss. Twenty-to-one.
4. Somewhere in the race, his heart gave out. Most likely a heart attack.
5. But he stayed in the saddle.
6. Sweet Kiss cleared the last jump... and won. By a head.
## beat
7. Nobody noticed until they came over to congratulate him.
8. He was buried in his racing silks.
9. And Sweet Kiss? She never raced again.

## Shot list (12 shots)
New set for step 2: **`racetrack`**, a sunny steeplechase course. It has a white rail (`fence`), grass, a hedge jump (`rbox` + noise), a grandstand silhouette full of instanced beans, a finish post and a winner's-circle flower ring. `LIGHT.sunny` + `sunnySky`.

The horse is new: `animals.js horse()`, in the bean style of `emu()`, with a gallop cycle and a soft head nod. Frank is an original bean: silks (`outfit: 'tee'` with a stripe), a cap (`head: 'cap'`) and a thin moustache optional. **No death shown graphically:** his slump is a gentle forward lean with closed eyes, then cut away.

| # | VO | Set / camera | Cast + action | Kit FX / inserts | SFX |
|---|---|---|---|---|---|
| 1 | 1 | Finish line, low angle | Horse + rider cross the line; the rider is slumped forward, still. Crowd cheers | Hook caption, `godrays` | `toon3d:crowd`, `toon3d:horn` |
| 2 | beat | Close on the rider (from the side, cap low) | No movement; the horse snorts | none | none |
| 3 | 2 | Stable | Frank shovels hay; trainers walk past | Insert `bigtext {kicker: 'FRANK HAYES', title: 'STABLE HAND', lines: ['wins: 0']}` | `toon3d:scratch` |
| 4 | 3a | Paddock | Frank meets the horse; she nuzzles his cap off | `hearts` on the horse | `toon3d:pop` |
| 5 | 3b | Grandstand | Odds board (an insert) | Insert `versus {title: 'ODDS', lines: ['SWEET KISS', '20 : 1'], colorL: '#ff5a4a'}` | `toon3d:cash` |
| 6 | 4a | Race, tracking shot | Horses gallop; Frank bouncing, `EXPR.happy` | `speedlines` | `toon3d:footsteps` (fast), music up |
| 7 | 4b | Close, tight | Frank's eyes close; he leans forward. Music cuts | `heartbeat` single pulse, `flash` dim | `toon3d:heartbeat` → silence |
| 8 | 5 | Side tracking | The horse keeps running, rider limp but upright in the saddle | Insert `document {title: 'CAUSE', lines: ['most likely a heart attack'], highlight: 0}` | `toon3d:wind` |
| 9 | 6 | The last jump: slow motion, then real speed to the finish post | The horse clears the jump, nose ahead at the line | `speedlines`, freeze-frame photo-finish line | `toon3d:whoosh`, `toon3d:ding` |
| 10 | beat + 7 | Winner's circle | Officials (beans) approach smiling with a flower ring, then stop: `EXPR.shocked` | `exclaim` ×2 | `toon3d:gasp` |
| 11 | 8 | Quiet, dusk, soft | A folded silk shirt on a bench with his cap (no body, no funeral scene) | `glow` warm | `toon3d:chime` (soft), `toon3d:sad` bed |
| 12 | 9 | Empty pasture at sunset | Sweet Kiss grazing alone, looks at the lens | `question`; end card | silence |

## Facts and hedges
- The race was on 4 June 1923 at Belmont Park, New York: a steeplechase on Sweet Kiss at 20–1. They won by a head.
- Hayes was a stable hand and trainer, not a professional jockey. He had never won a race. Guinness calls him a jockey; the VO says "wasn't really a jockey", which matches Wikipedia.
- The cause was a suspected heart attack, hence "most likely". Popular claims about crash dieting to make weight are **omitted** because they're unverified.
- His age is usually given as 22, but some 1923 papers said 35; age is omitted.
- He was buried in his racing silks. Sweet Kiss never raced again.
- Snopes notes that photos often attached to this story are not of Hayes. We use none.

## Sources
- Snopes, "Did a Dead Jockey Win a Race at Belmont in 1923?": https://www.snopes.com/fact-check/dead-jockey-win-belmont-1923/
- Guinness World Records, "First deceased jockey to win a race": https://www.guinnessworldrecords.com/world-records/first-deceased-jockey-to-win-a-race/
- Wikipedia, "Frank Hayes (jockey)": https://en.wikipedia.org/wiki/Frank_Hayes_(jockey)
- CNN (2018), "Frank Hayes: Sweet Kiss at Belmont Park": https://amp.cnn.com/cnn/2018/12/10/sport/frank-hayes-sweet-kiss-belmont-park-intl-spt

## Description
In June 1923, stable hand Frank Hayes rode a 20-to-1 outsider at Belmont Park and won his first race. He'd already died in the saddle.
Sources: Snopes; Guinness World Records; Wikipedia; CNN.
Voice is synthetic.
