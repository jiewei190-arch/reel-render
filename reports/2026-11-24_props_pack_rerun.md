# Props-pack re-run of the 7 failed Shorts (2026-11-24)

Engine: rr-all at engine/all df75a30b (props pack + catalog); bot at 3377f2d6 (subjects check). Voices kept, no new ElevenLabs.
All 7 passed the subjects check before the run. Gate: editor hook >= 6 AND overall >= 6 (best round kept).

| Channel | Short | Best round kept | Hook | Overall | Gate | Video |
|---|---|---|---|---|---|---|
| CoW | solid-gold-rooster-case | round 1 | 6 | 5 | FAIL | C:\Users\jiewe\Videos\CourtOfWeird\solid-gold-rooster-case\video.mp4 |
| CoW | hawkins-v-mcgee-hairy-hand | round 1 | 6.5 | 5.5 | FAIL (CoW 5.5, reported) | C:\Users\jiewe\Videos\CourtOfWeird\hawkins-v-mcgee-hairy-hand\video.mp4 |
| CoW | monkey-selfie-copyright-lawsuit | round 2 (first review) | 6 | 5 | FAIL | C:\Users\jiewe\Videos\CourtOfWeird\monkey-selfie-copyright-lawsuit\video.mp4 |
| CoW | lucy-v-zehmer-guest-check | not re-run | - | - | NOT RUN | Claude API error |
| CoW | sherwood-walker-pregnant-cow | not re-run | - | - | NOT RUN | Claude API error |
| BDB | juicero-hand-squeeze-press | not re-run | - | - | NOT RUN | Claude API error |
| BDB | zune-frozen-leap-year | not re-run | - | - | NOT RUN | Claude API error |

Notes
- Hawkins was reviewed twice (two review passes in the log). The kept round reads hook 6.5 / overall 5.5. The earlier pass scored hook 5.5 / overall 6.
- From about 10:00 every Claude CLI call returned `terminal_reason: api_error`, so the recipe and review stages for the last 4 failed. Their render stage re-rendered the OLD recipes, so those outputs are not props-pack versions and were not scored.
- Claude spend this run: about $19.4 (key slot 2). ElevenLabs: 0.
- Nothing was uploaded or scheduled.
