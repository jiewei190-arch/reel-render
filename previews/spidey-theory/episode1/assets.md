# Episode 1: asset build list (new sets, props, characters)

## Build status (asset library v1)
**All 16 new sets plus the graphic stage and all 6 new characters are built. 23 set builders in total.**
- Code: `engine/sets_ep1.js` and `engine/puppet.js`.
- One still per set and one turnaround per character: `assets_preview/`.
- Overview sheets: `sets_sheet.png` and `cast_sheet.png`.

| Shot-list name | Builder (`sets.<name>` in player.html) | Notes / refs for shot code |
|---|---|---|
| peterRoom | `peterRoom` | `refs.bricks` (scattered, hidden), `refs.ball`, `refs.box`, `refs.window`, `refs.lamp` |
| void | `void` (= `voidStage`) | flat paper stage for chapter, film and diagram cards (2D overlays drawn on top) |
| europeStreet | `europeStreet` | `refs.boat`, `refs.drones` (hidden), `refs.smoke` (illusion smoke; set its opacity per shot) |
| lolaHome | `lolaHome` | `refs.portalAt` (where to place the sling-ring portal) |
| coffeeShop | `coffeeShop` | `refs.pennant` (generic "mit", hidden), 3-chair table = the empty third chair |
| statue | `statue` | `refs.cracks` (multiverse cracks), `refs.workLight` |
| computerLab | `computerLab` | `refs.nedScreen`, the door light |
| newsSet | `newsSet` | `refs.screenTex` (redraw for "breaking" / name crash-zoom) |
| monument / monumentElevator | `monument`, `monumentElevator` | elevator: `refs.purple` (backpack glow), `refs.hatchLight` |
| kitchen | `kitchen` | `refs.envelopes` (3) |
| sanctum / sanctumBasement | `sanctum`, `sanctumBasement` | basement: `refs.cells`, `refs.crack` (hidden) |
| interrogation | `interrogation` | `refs.stamp` ("dropped", hidden) |
| nedApt | `nedApt` | housewarming: streamers, balloons, moving boxes |
| gym | `gym` | `refs.spots`, `refs.particles` (blip-return motes; opacity per shot) |
| schoolExt (day) / bus bay (night) | `schoolExt`, `schoolNight` | night: `refs.buses` |
| classroom / cafeteria | `classroom`, `cafeteria` | |
| plane | `planeCabin` | |
| hotelRoom | `hotelRoom` | `refs.cables` (the suit hack) |
| bridgeNight | `bridgeNight` | `refs.drones`, `refs.monster` (giant illusion) |
| city | pilot `canyon` | reuse |

- **New characters:** `CAST.may`, `CAST.happy`, `CAST.strange`, `CAST.betty`, `CAST.lola`, `CAST.illusionist`.
- **New rig features:**
  - tops: `cardigan`, `robe`;
  - `cape` and `collar`, `tie`, `earpiece`;
  - hair styles: `long`, `bob` (+ `headband`), `perm`, `swept` (+ `temples`), plus `glassesUp`;
  - `beard: 'goatee'`;
  - `age` lines;
  - `hat: 'bowl'` (the original smoke-filled helmet).
- **Dev tools:**
  - `episode1/turnaround.html?c=<cast>` renders a turnaround (screenshot it with `PAGE=episode1/turnaround.html node rigshot.mjs out.png c=may`);
  - `node episode1/setshot.mjs out.png "set|x,y,z,tx,ty,tz,fov"` renders a set still;
  - `player.html?set=<name>&cam=…` previews a set.

All assets are original designs in the pilot's style:
- three.js sets with soft GTAO;
- Canvas2D puppet cards;
- lowercase cream tags.

Rules for every new asset:
- No actor likeness, film frames, logos, title cards or real-brand packaging.
- Real landmarks appear only as generic silhouettes.
- Shot counts below come from `src/ep1.txt` (pictures per set, before the per-chapter normalisation).

## Reused from the pilot (no build needed)
| Set | Uses | Notes |
|---|---|---|
| nedRoom | 55 | Add a corkboard with red string (ch 9), a framed photo with an empty gap (cold open / ch 7) and a second empty gaming chair (running gag). |
| hallway (Midtown) | 28 | Add a wall calendar ("five years later") and phones lighting up (ch 5). |
| spell | 11 | As is. Add a variant where the rings sweep the city (ch 7). |
| rooftop | 6 | Add a snow variant (ch 7, ch 9). |
| apartment (Peter, post-spell) | 4 | As is (thread spools insert). |
| canyon (city swing) | 3 | Add a snow variant. The "city" pictures (7) reuse this set with crowd and billboard cards. |

## New sets (16 + 2 graphic stages), by priority (most shots first)
| Set | Uses | Description / key props |
|---|---|---|
| **peterRoom** | 52 | May's Queens apartment, Peter's small bedroom:<br>- slanted ceiling Spidey can crawl on;<br>- window that slides up;<br>- bed, desk, laptop and cables;<br>- the suit on a chair;<br>- scattered grey bricks plus a grey brick-ball "space station" (generic, no set branding);<br>- lamp to knock over. |
| **void** (graphic stage) | 47 | Flat chapter-card and diagram stage:<br>- chapter cards "N · title" in our tag style;<br>- film cards (title text only, no logos);<br>- checklists, comic-panel frames, stamps ("fan theory", "dropped"), compass arrows, sticky notes, memory cards. |
| europeStreet | 18 | Generic canal-side old town (not a real landmark):<br>- café table and chairs;<br>- gondola, side street;<br>- drone swarm;<br>- green-smoke illusion FX. |
| lolaHome | 13 | Cosy family living room:<br>- sofa, framed photos, a shelf of trinkets, a tea set, warm lamp;<br>- space for 1–2 sling-ring portals (reuse the pilot's portal FX). |
| coffeeShop | 13 | Small shop:<br>- counter, register with a generic "mit" pennant;<br>- three-seat table (the empty third chair);<br>- door bell, window for an outside-looking-in shot. |
| statue | 10 | A big generic green statue silhouette under scaffolding at night:<br>- crates, plank walkways;<br>- a sky with multiverse cracks;<br>- a Mirror-Dimension-style portal pop. |
| computerLab | 6 | Rows of beige monitors, door with a window, a headset. |
| newsSet | 5 | Original loud newscaster desk:<br>- a "breaking" lower third (our design);<br>- a screen showing a blurry clip and a name crash-zoom. |
| monument + monumentElevator | 3 + 5 | Generic white obelisk exterior; small elevator interior with a hatch; X-ray belt insert. |
| kitchen | 5 | Table with three envelopes (no university crests); letters. |
| sanctum + sanctumBasement | 5 + 2 | Big round window with snow; stairs; a pedestal book.<br>Basement: glowing cell row with original silhouettes. |
| interrogation | 4 | One lamp, metal table, "dropped" stamp. |
| nedApt | 4 | Fresh apartment, moving boxes, streamers (BND housewarming). |
| gym | 4 | Dance night: streamers, disco ball, snack table.<br>Also used for the blip-return particles. |
| schoolExt | 3 | Generic science-school steps plus a night bus bay (yellow buses). |
| classroom / cafeteria | 3 / 3 | Lab benches, goggles; lunch tables. |
| plane | 3 | Cabin seat pair, window with a map line. |
| hotelRoom | 2 | Hotel bed, laptop, suit cables (the DC hack). |
| bridgeNight | 2 | Generic night bridge, drones, the giant illusion monster. |
| heistBoard / phoneScreen (inserts) | 1 / 1 | Blueprint with red string; a phone with an "eyepatch" caller icon (no character art). |

## New characters (puppet cards, same rig)
| Character | Uses | Design notes (original caricature, iconic traits only, no likeness) |
|---|---|---|
| Aunt May | 1+ | Warm, dark-haired, glasses on her head, cardigan. Her empty cardigan on a chair is the ch 7 insert. |
| Happy Hogan | 1 | Dark suit, earpiece, perpetual sigh, phone in hand. |
| Doctor Strange (original caricature) | 5 | Red cape, blue robe, grey temples, goatee shape. No film costume details beyond colour blocking. |
| Betty Brant | 6 | Blonde bob, headband, pastel cardigan, news-anchor posture. |
| The Illusionist (Mysterio-style, ORIGINAL) | 3 | Fishbowl helmet with green smoke inside, green-and-gold cape, no emblems or logos. |
| Ned's lola (grandmother) | 2 | Short grey hair, cardigan, teacup, unflappable. |
| Teacher | 2 | Generic: tie, mug, arms crossed. |
| Newscaster (original) | 1 | Loud, flat-top hair, jabbing finger. Not a likeness of any character. |
| Generic goon | 1 | Hoodie and mask, stuck to a bus by webbing. |
| Classmates / crowd | 9 | 4–6 recoloured background kids. |
| Spider-Man variants | 1 | Two extra suit colourways for the "three Spider-Men" (original colour blocking, not the film suits). |

**Existing puppets reused:**
- peter (`peterB`, `peterBk`);
- spidey;
- ned, `nedDesk`;
- mj.

Ned needs new poses:
- a spin in the chair;
- a twirl (sling ring);
- a pinky promise;
- a lip-zip;
- a detective hat and a wizard hat (graphic stage).

## Render split suggestion (MAIN's parallel cloud sessions)
One chapter per session. Every chapter opens on a void-stage chapter card, so the chapters cut together cleanly.

Build the shared assets first in one commit, so every session renders from the same engine:
- peterRoom, void, europeStreet, lolaHome, coffeeShop, statue;
- the new cast.

The pilot measured ~4.1 s/frame per worker. 13.4 min is ~19,300 frames, ≈ 7.3 h with 3 workers in one session, or ≈ 45–60 min per chapter in parallel.
