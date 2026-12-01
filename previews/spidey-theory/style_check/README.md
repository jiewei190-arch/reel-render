# Style checkpoint: "Does Ned Secretly Remember…?" (pre-pilot)

STATE: style check delivered. **Waiting for MAIN's go before building the full pilot.** No research or script has been started for the pilot yet.

## Files
| File | What |
|---|---|
| `frame1_closeup.png` | Close-up of our Peter design: "ok" pinch gesture, raised brow, head tilt, our name tag + curved arrow. Rooftop at dusk behind him. |
| `frame2_twoshot.png` | Two-shot in Ned's bedroom. Peter (palms up, worried brows, frown) and our Ned design (shocked recoil, brows up, "o" mouth). |
| `frame3_wide_rooftop.png` | Wide establishing shot of a city rooftop at dusk, the two from behind, in three parallax depth rows of skyline. Water tower, string lights, AC units, vents, antenna, chairs, crates, gulls, smoke plumes, low-poly clouds, sun. |
| `frame4_ned_room.png` | Dense interior, Ned's bedroom, 40+ props. Desk with two glowing monitors, gaming chair with headset ("guy in the chair"), warm desk-lamp key light with halo, string lights, shelves of brick sets and figures, original posters (saturn / robot club / rocket), corkboard of notes, a night-city window with a moonlight shaft, bed, rug, laundry basket, backpack, sneakers, plant, bin, clock, books, controller, snacks, floating dust. |
| `motion_test_closeup.mp4` (+ .sha256) | 7.5 s, 1920×1080, 24 fps, silent. Close-up motion: breathing + sway, two blinks, brow changes (neutral → raised → smug), mouth swaps, gesture changes (rest → finger raised → "ok" pinch, 0.18 s ease-out then hold), eye direction changes, a slow push-in (~2.4 %/s), floating dust, and the name tag popping in with a bounce at 5.2 s. |
| `compare.png` | Our 4 frames above the reference style board. The reference is for internal comparison only and is never used in the video. |

## Style-bible numbers applied (measured frame by frame; full study in `previews/vector-explainer/NOTES.md`)
- **Head** = 0.33 of standing height. **Shoulders** = 1.3× head width. **Legs** ≈ 0.30 of height. **Limb width** ≈ 0.22 of head width.
- **Hands** ≈ 0.30 H: mittens with drawn finger separations and a thumb. Shapes: side, open, point, fist, ok-pinch.
- **Eyes:** big white ovals, close together, spanning ≈ 0.8 of head width. Iris ≈ 0.30 of eye width with one glint. Thick floating brows ≈ 0.12 H above the eyes.
- **No outlines:** thin dark strokes only for folds, pockets, fingers and mouth. Flat colour + one soft gradient + a darker side.
- **Motion:**
  - head tilt ±4–6°, body lean ±2–3°;
  - blinks 0.15 s every 2–4 s;
  - pose changes 0.18 s ease-out, then hold;
  - brow/mouth swaps on the key word;
  - push-ins 2–4 %/s;
  - pop-ins overshoot to ≈ 1.1.
- **Sets:** 30–50 low-poly props, each with a lit and a dark face and a soft contact/AO blob. One mood light per set: warm key + glow halos. Floating dust.
- **Our own choices, distinct from the reference:**
  - our head shape (broad bean), small button nose, curved lids;
  - our hair shapes;
  - our cream-tag label (heavy lowercase, dark brown on cream with a red rivet, and a tapered hand-drawn arrow).

## Character design notes (likeness rules)
- **Peter (ours):** red hoodie as his signature colour, swoop of brown hair, jeans, red-accent sneakers. He is a generic cartoon teen with no actor likeness.
- **Ned (ours):** a mustard hoodie as his signature colour, a headset around his neck (for the "guy in the chair" gag), square glasses, buzz cut. He is also a generic cartoon design with no actor likeness.
- No logos, no film frames, no suit shown yet. The hero suit, when needed, will be an original simplified red/blue design in this style.

## Honest assessment of the style check
**Close to the reference:**
- character proportions and expressions;
- the two-shot acting;
- interior density and warmth (the bedroom frame is the strongest);
- the dusk palette;
- label and arrow callouts;
- constant small motion.

**Still behind:**
1. The skyline buildings are plain window-grid boxes. The reference's exteriors use more varied silhouettes and painted detail (cornices, signs, fire escapes).
2. Back views are a hair-blob head.
3. Props are primitive compared to the reference's 3–6-shape crafted props.
4. The rooftop floor reads a bit flat.

All four are fixable in the pilot without engine changes.

## IP note for the owner
- Peter Parker / Spider-Man and Ned Leeds are Marvel/Sony characters. This is fan-theory commentary made with our own original cartoon designs, and it carries no film footage, logos, music or quotes beyond a few words.
- Whether to monetize such videos is the owner's call; fair use is judged case by case.
- The earlier brief for this channel excluded Marvel/DC characters. This direction came from MAIN on the owner's behalf.

## Rebuild
`cd previews/spidey-theory && npm i && PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node render.mjs --stills 1,3,5,7 --format png` renders the frames (timeline in `build/tl.json`: close 0–2 s, two 2–4 s, wide 4–6 s, room 6–8 s, motion 8–15.5 s).

`node render.mjs --from 8 --to 15.5` renders the motion test.
