# Doctor Doom explainer: 2D SVG puppet production

An original fan-history explainer. The visual grammar follows `research/doom-kit/` (flat 2D puppets with large oval eyes, a green hood, cloak and tunic, a gray mask with rectangular eyes and a slotted grille, gold clasps, muted layered sets and selective glow).
- All artwork is new vector code: no copied panel art, no actor likeness, no Marvel logos.
- The narration is new; no other creator's narration was seen or used.

## Layout
| Path | What |
|---|---|
| `engine/core.js` | Deterministic helpers: keyframes, easing, seeded RNG, blink scheduler (2.5–5.5 s gaps, 5-frame blink), breathing |
| `engine/palette.js` | Color tokens. `SAMPLED` = the kit's preview approximations; the rest are derived shading and scene families |
| `engine/rig.js` | Layered rigs: Doom (masked: front, 3/4, seated, back), young Victor (camp/college), Cynthia, Reed (hero/college), Werner, villager generator. 8 expressions, 12 mouth shapes (visemes for lip-sync), 12 arm poses with shoulder/elbow/wrist pivots and hand anchors |
| `engine/sets.js` | Background modules, each split into depth layers: cosmos, village square, warm tent, green throne hall + throne prop, origin lab + portal, dusk balcony, snow memorial, classroom |
| `engine/fx.js` | Green magic, glow, arcs, flames, flecks/snow, globe prop, flash |
| `engine/stage.js` | Parallax camera, actor placement, contact shadows, name labels, proof badge |
| `engine/proof.js` | The 30 s proof timeline (6 shots) |
| `player.html` / `render.mjs` | Headless-Chromium frame renderer, piped to ffmpeg (resumable chunks, parallel workers) |
| `tools/rigsheet.mjs` | Exports character/expression/pose sheets (`assets/characters/*.svg`, PNG previews in `assets/previews/`) |
| `tools/export.mjs` | Exports editable full-frame SVGs of the proof stills and every background module |
| `tools/manifest.py` | Builds `shot_manifest.json` from `script.md` |
| `proof/` | `doom_silent_visual_proof.mp4` + sha256, 6 stills (PNG + editable SVG), contact sheet |
| `script.md`, `sources.md` | Narration (2,708 words, about 13:32 at 200 wpm) and claim-by-claim sources with COMICS/OFFICIAL/REPORTED/THEORY labels |
| `shot_manifest.json` | 324 shots, timings estimated at 200 wpm (to be re-timed to the real audio) |

## Commands
```bash
node render.mjs                                  # build/proof_silent.mp4 (720 frames, ~32 s on 4 cores)
node render.mjs --stills 60,170,290,400,540,690  # stills + contact sheet
node tools/rigsheet.mjs                          # character sheets
node tools/export.mjs                            # editable SVG sources
python3 tools/manifest.py                        # shot manifest from script.md
```
Chromium/Playwright are pre-installed; do not run `playwright install`.

## Honesty notes
- Every rig number, timing and easing value is an implementation choice, not a measurement of the reference (only 320×180 storyboard stills were available).
- Label font: **Nunito 900, used as a substitute** (SIL OFL, `fonts/LICENSE`). The source's font is unknown.
- The proof is silent. The narration (ElevenLabs "Clark", eleven_v4) has not been generated; MAIN generates it after the owner approves the credits.
