# Violet Jessop, "Miss Unsinkable" (toon3d Short, slug `violet-jessop`)
**Title (≤60):** She Survived the Titanic and Both Its Sister Ships
**Format:** 1080x1920, about 40 s, voice Liam (deadpan), toon3d kit, music bed `toon3d:tense` → `toon3d:warm` at the end.
**Frame-1 hook line (VO):** "This woman was aboard three ship disasters. She walked away from all of them."
**Hook caption (frame 1):** `3 DISASTERS. 1 SURVIVOR.`

## VO (96 words)
1. This woman was aboard three ship disasters. She walked away from all of them.
## beat
2. Violet Jessop worked at sea as a stewardess.
3. 1911. Her ship, the Olympic, collides with a warship. She's fine.
4. 1912. She moves to the Olympic's brand-new sister ship. The Titanic.
5. It sinks. She survives in a lifeboat.
6. 1916. World War One. She's a nurse on the third sister, the Britannic.
7. It hits a mine. Her lifeboat drifts toward the propellers, so she jumps.
8. She hits her head... and survives. Again.
## beat
9. Her nickname? Miss Unsinkable.
10. And she went back to sea. For decades.

## Shot list (13 shots)
New sets for step 2:
- **`linerDeck`:** a white deck rail, a funnel and lifeboat davits.
- **`linerCabin`:** a stewardess pantry and corridor with portholes.
- **`openSea`:** a water plane, `sunnySky` / night, and a big liner silhouette built from `rbox` hull + `cyl` funnels.

All original, generic ships; no real photos and no line logos. Violet is an original bean: `outfit: 'uniform'` (stewardess dress, white apron = `colors.trim`), `hair: 'bun'`, small cap.

| # | VO | Set / camera | Cast + action | Kit FX / inserts | SFX |
|---|---|---|---|---|---|
| 1 | 1 | Open sea, three liner silhouettes in a row, slow pan to Violet on a deck | Violet stands, `EXPR.deadpan`, holding a tea tray | Hook caption | `toon3d:horn`, `toon3d:riser` |
| 2 | beat | Close on Violet | Single blink at the lens | none | none |
| 3 | 2 | Cabin corridor | Violet walks (`walk`) with towels, nods to passengers (beans) | none | `toon3d:footsteps` |
| 4 | 3 | Sea, 1911: a grey warship bow bumps the liner side | Deck beans wobble (`tremble`); Violet calmly keeps pouring tea | Insert `timeline {title: 'SHIP 1', lines: ['1911 · OLYMPIC', 'collision', 'no deaths']}`, `shake` | `toon3d:crash`, `toon3d:metal` |
| 5 | 4 | Dock: Violet carries a suitcase up a gangplank to the second liner (the name is spoken only, never painted on the hull) | Suitcase bounce; `EXPR.happy` | Insert `bigtext {kicker: '1912', title: 'TITANIC'}` | `toon3d:whoosh`, `toon3d:bell` |
| 6 | 5 | Night sea: the liner silhouette tilts; an iceberg silhouette; lifeboat lowered | Violet in a lifeboat with silhouette passengers, wrapped in a blanket | `glow` lanterns, `smoke` mist. **No drowning shown** | `toon3d:rumble`, `toon3d:water` |
| 7 | 5b | Lifeboat close | Violet, `EXPR.worried` → relieved exhale | `sweat` | `toon3d:wind` |
| 8 | 6 | Hospital-ship deck (white hull, red cross on a flag only) | Violet in a nurse cap folding bandages | Insert `bigtext {kicker: '1916', title: 'BRITANNIC'}` | `toon3d:whoosh` |
| 9 | 7a | Underwater-blue flash, a mine silhouette, a boom | Deck tilts | `flash`, `shake`, `smoke` | `toon3d:boom` |
| 10 | 7b | Lifeboat on the water, big propeller silhouettes turning in the foreground | Violet looks at the props (`EXPR.shocked`), then jumps; cut on the splash | `exclaim`, splash particles (`smoke` coloured white) | `toon3d:splash`, `toon3d:gasp` |
| 11 | 8 | Calm water, Violet bobbing up | Holds her head (`POSE.facepalm`), dizzy | `stars` over her head | `toon3d:boing` (soft), `toon3d:pop` |
| 12 | beat + 9 | Studio-black backdrop | Violet salutes, deadpan | Insert `bigtext {title: 'MISS UNSINKABLE'}` + `sparkle` | `toon3d:stamp`, `toon3d:success` |
| 13 | 10 | Sunny deck, years later (grey hair) | Violet walks off with a tea tray, waves; the end card holds | `godrays` | `toon3d:horn` |

## Facts and hedges
- **Olympic–HMS Hawke collision:** 20 September 1911. No deaths; the Olympic limped back to port. Jessop was aboard as a stewardess.
- **Titanic:** she joined as a stewardess and survived the sinking (15 April 1912) in a lifeboat. Her memoir says she was handed a baby to hold; this is omitted from the VO.
- **HMHS Britannic:** struck a mine on 21 November 1916. Jessop was serving as a stewardess with the Red Cross aboard the hospital ship; the VO says "nurse", as most sources do. She jumped from a lifeboat being drawn toward the propellers and suffered a head injury. Accounts of its severity vary.
- She kept working at sea until about 1950, so "for decades" is accurate.

## Sources
- Wikipedia, "Violet Jessop": https://en.wikipedia.org/wiki/Violet_Jessop
- National Geographic, "Titanic woman survivor": https://www.nationalgeographic.com/magazine/article/titanic-woman-survivor-nurse-illness-unsinkable
- Mental Floss, "The Unsinkable Violet Jessop": https://www.mentalfloss.com/history/titanic/unsinkable-violet-jessop
- History UK, "Unsinkable Violet Jessop": https://www.history.co.uk/articles/unsinkable-violet-jessop

## Description
Violet Jessop was aboard the Olympic when it collided with a warship in 1911, survived the Titanic in 1912, and jumped from a lifeboat as the Britannic sank in 1916. Then she went back to sea.
Sources: Wikipedia; National Geographic; Mental Floss; History UK.
Voice is synthetic.
