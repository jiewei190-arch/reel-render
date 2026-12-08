# The Dancing Plague of 1518 (toon3d Short, slug `dancing-plague-1518`)
**Title (≤60):** The Town That Couldn't Stop Dancing (1518)
**Format:** 1080x1920, about 38 s, voice Liam (deadpan, dry), toon3d kit, music bed `toon3d:mystery`.
**Frame-1 hook line (VO):** "In 1518, a town started dancing. And couldn't stop."
**Hook caption (frame 1):** `THEY COULDN'T STOP`

## VO (99 words). `## beat` = a beat of silence before the punchline
1. In 1518, a town started dancing. And couldn't stop.
## beat
2. July. Strasbourg. A woman steps into the street and starts to dance. For days.
3. Within a week, dozens join her. By some accounts, hundreds.
4. No smiles. Just feet that won't quit.
5. So the city tried a cure. They hired musicians. They built a stage. More dancing, they figured, would burn it out.
## beat
6. It made it worse.
7. Later accounts claim people danced until they died. Historians still argue about that.
8. In the end, the city banned public dancing and sent the dancers to a shrine.
9. And nobody knows why it started.

## Shot list (12 shots)
New set for step 2: **`medievalSquare`**, a half-timbered Strasbourg square. Build it from `props.facade` with timber trim, cobbles (`TEX.cobble`), a fountain built from `cyl`, a cathedral spire silhouette at the back and a market `stall`. Use `LIGHT.sunny` + `sunnySky` for day and `dusk` for the night shots.

| # | VO | Set / camera | Cast + action | Kit FX / inserts | SFX |
|---|---|---|---|---|---|
| 1 | 1 | Square, low wide, slow push-in | One woman bean (`outfit: 'robe'`, `head: 'hood'`) dancing alone: arms up, `walk` cycle at double speed. Townsfolk beans stare | Hook caption, `godrays` | `toon3d:riser` |
| 2 | beat | Same, frozen stillness | Everyone holds; she keeps dancing. Bystander `EXPR.deadpan` stare at the lens | `question` on a bystander | none |
| 3 | 2 | Medium on the dancer, day 1 → day 3 (sky shifts sunny → dusk → sunny) | Her face goes `EXPR.panic` while her feet keep going | Insert `bigtext {kicker: 'STRASBOURG', title: 'JULY 1518'}` | `toon3d:whoosh`, `toon3d:clock` |
| 4 | 3 | Wide square, crowd builds | Crowd of beans joins in waves (instanced, staggered `walk`/`armsUp`) | Insert `counter {title: 'DANCERS', from: 1, value: 34, lines: ['in about a week']}`, then text "some say ~400" | `toon3d:crowd`, `toon3d:footsteps` |
| 5 | 4 | Close on dancers' feet, then faces | Boots stomping; faces `EXPR.sad` and `EXPR.worried`, no smiles | `sweat`, `speedlines` | `toon3d:footsteps` |
| 6 | 5a | Council chamber (reuse `SETS.romanHouse` re-dressed: plain plaster, wooden table) | Three councillor beans (`outfit: 'robe'`) nod; one points: "music!" | `exclaim` on the pointer | `toon3d:ding` |
| 7 | 5b | Square: a wooden stage is built (a `rbox` platform pops in, plank by plank) | Musician beans with a drum (`cyl`) and pipes play | `sparkle` as the stage completes | `toon3d:pop` ×3, `toon3d:upbeat` sting |
| 8 | beat + 6 | Wide: the crowd doubles, chaos | Dancers flood the stage. Councillors `EXPR.shocked`, facepalm | `flash` on "worse", `shake` | `toon3d:boing`, `toon3d:fail` |
| 9 | 7 | Dusk, silhouettes | Dancers as `silhouette: true` against an orange sky, slowing. One sinks to sit. **No bodies, no gore** | Insert `document {title: 'LATER ACCOUNTS', lines: ['"danced to death"', 'contemporary records: unclear'], highlight: 1}` | `toon3d:suspense` |
| 10 | 8a | Square: a town crier bean nails a notice to a door | Notice reads `NO PUBLIC DANCING` | Insert `bigtext {title: 'BANNED'}` | `toon3d:stamp`, `toon3d:knock` |
| 11 | 8b | Road at dawn: a cart (`props.cart`) carries tired dancers toward a small chapel | Dancers slumped, asleep (`EXPR.asleep`), feet still twitching | `zzz` | `toon3d:creak` |
| 12 | 9 | Push in on the original dancer's face, then cut to a black end card | She shrugs (`shrug`), deadpan stare at the lens | `question`, then end card "WHY?" | `toon3d:suspense` → silence |

## Facts and hedges
- It began in July 1518 in Strasbourg (then part of the Holy Roman Empire) with a woman usually called Frau Troffea. Her name and spelling vary.
- About 30–40 people joined within a week. Estimates of the peak range from about 50 to about 400. The VO says "dozens", then "by some accounts, hundreds".
- The authorities hired musicians and set up a stage (and opened guild halls), believing more dancing would cure it. They later banned public dancing and took dancers to a shrine of St Vitus.
- **Deaths are disputed:** the claims come from later accounts; contemporary city records don't confirm them. The VO hedges this ("Later accounts claim... Historians still argue").
- The cause is unknown. The leading theory is mass psychogenic illness under famine and stress.

## Sources
- Britannica, "dancing plague of 1518": https://www.britannica.com/event/dancing-plague-of-1518
- History.com (Evan Andrews), "What Was the Dancing Plague of 1518?": https://www.history.com/articles/what-was-the-dancing-plague-of-1518
- National Geographic, "dancing plague of 1518 strasbourg choreomania": https://www.nationalgeographic.com/history/article/dancing-plague-of-1518-strasbourg-choreomania
- The Public Domain Review, "The Dancing Plague of 1518": https://publicdomainreview.org/essay/the-dancing-plague-of-1518

## Description
In July 1518, a woman in Strasbourg started dancing in the street, and within weeks dozens, maybe hundreds, joined her. The city's cure made it worse. Historians still argue over what really happened.
Sources: Britannica; History.com; National Geographic; The Public Domain Review.
Voice is synthetic.
