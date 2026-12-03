STATE: proof-ready

# Doom explainer: stages 1–5 status (2026-12-02)

## Proof
- File: `proof/doom_silent_visual_proof.mp4`
- **sha256 `eeae426b2dd82865d12a40b5721294bec7ce3289fa573c03678f35283e8ecfa6`**
- H.264, yuv420p, 1920×1080, 24 fps, 720 frames, 30.000 s, 12.7 MB. Silent. Labeled "SILENT VISUAL PROOF" on every frame.
- ffmpeg blackdetect found no black frames.

| Shot | Frames | Set | What it exercises |
|---|---|---|---|
| 01 cosmic wide | 0–95 | cosmos | 5 parallax depths, twinkling stars, comet and ship. Doom raises a power hand with anticipation and overshoot; green magic tracks the hand anchor. |
| 02 village / back view | 96–215 | village square | Doom back view raises one hand (restrained). 6 villagers plus a child react on staggered cues (shock jump, bow, folded arms, child hides). Eyelines follow Doom. Foreground barrel, crates and cart wheel occlude. |
| 03 face close-up | 216–311 | warm tent | Young Victor: neutral → half-lidded suspicion (hand to chin) → shock → teeth-grin. Pupils, lids, brows and mouth act independently; blinks; green spark rises in his hand; "victor" name label with curved arrow. |
| 04 throne medium | 312–431 | green throne hall | Seated Doom. Left hand rests on the armrest; the globe tracks the right-hand anchor and spins. Head turn, eye shift, brows harden; candles flicker. |
| 05 lab / portal | 432–599 | origin lab | College Victor drives the portal. The portal interior and a horned silhouette sit behind the steel ring; arcs; magic in front of the hand; foreground console occludes. Surge flash and camera shake; eyes closed, then shock. |
| 06 two-character reaction | 600–719 | dusk balcony | Reed talks (deterministic chatter mouth) and shrugs. Doom keeps arms folded, makes an aside eye-roll to camera, then points (anticipation). Reed recoils in shock. The camera alternates attention, then holds the final pose. |

- Stills: `proof/stills/f060…f690` (PNG plus the editable full-frame SVG).
- Contact sheet: `proof/contact_sheet.png`.
- Rig sheets: `assets/previews/*.png`, with SVG sources in `assets/characters/`.
- Backgrounds: `assets/backgrounds/*.svg` (8 modules).

## Self-review against the preview sheets (stage 3)
Fixed before the final render:
1. **Proportions.** Heads are about 0.36–0.40 of height and eye span about 0.69 of head width, inside the kit's 55–70% estimate. The hair fringe was raised so lifted brows aren't hidden. Cynthia's fringe was opened so her brows show.
2. **Expressions.** A fully closed eye left a ghost ring; closed eyes now draw a single lid curve. Lashes were simplified from crosses to single flicks. Reed's gray temple patches read as horns and were shrunk.
3. **Framing.** The face close-up started out as a full-body shot; it was pushed to head-and-shoulders (5.6×). The throne "medium" was too wide; it now runs at about 2.1×.
4. **Layer overlaps.**
   - The balcony rail sat in front of both actors and hid them. It now sits behind them, as in the reference balcony shots, and the pillar and lantern remain the foreground occluders.
   - The throne seat front was moved behind the seated legs. The armrests were lowered from above the shoulders to forearm height, so the hand rests on one.
5. **Gestures.** Doom's back-view arm read as a stick; it now lifts up and out. Victor's lab off-hand had a lever-pull with no lever; it is now a clenched fist.
6. **Labels.** The Reed label sat over the moon and pointed at empty sky. The label was moved to point at Reed's head, and the moon was moved off to the side.
7. **Stills.** The final still caught Reed mid-blink, so it was swapped for f690.

Known limits, not fixed in the proof:
- Masked-Doom expressions are subtler than the organic faces (eye-hole shape, pupils, brow plates, grille squash) because the mask is metal by design.
- The back view is one silhouette, without a turnaround animation.
- Feet are planted with contact shadows; no walk cycles yet.

## Script (stage 4)
- `script.md`: 14 chapters, 186 beats, 2,708 narration words, about 13:32 at 200 wpm. The cold open sets up the contradiction: the villain who saved what was left of the multiverse, and a boy trying to rescue his mother from Hell.
- `sources.md`: every beat mapped to URL(s) with a COMICS/OFFICIAL/REPORTED/THEORY label.
  - Marvel.com and the Marvel Database blocked direct fetches. Those claims rest on search snippets plus fetched secondary sources, and are marked (S) or (F).
  - Variant retellings (how bad the scar is, Werner's death, who restored Doom's face in 2015) are called out as such.
- **MCU, checked live 2026-12-02.** Robert Downey Jr. as Doom was announced at SDCC on July 27, 2024 (OFFICIAL). Avengers: Doomsday is dated December 18, 2026 and is not released yet (REPORTED). **Beat B13.05 must be rewritten if the video publishes after December 18.**

## Shot manifest (stage 5)
- `shot_manifest.json`: 324 shots over an estimated 816 s, average 2.52 s (0.9–4.2 s).
  - Long beats are split at clause boundaries; follow-up segments switch to a reaction, close or insert framing.
  - No two consecutive shots share both set and framing.
  - Each shot records start/end (s and frames), narration segment, set and status, actors with pose, face, eyeline and position, camera framing and move, props, fx, and transition.
- **Timings are 200 wpm estimates. Stage 6 must re-time to word timestamps from the real audio.**
- Sets still to build before the full render: `mountain_camp`, `infernal_hall`, `tibet_monastery`, `celestial_palace`, `city_rooftop`.
- Characters still to build: Baron, Doctor Strange, monks, Doombots, and the Mephisto and Beyonder silhouettes. The villager generator and Doom rig cover the bases.

## Blocked / waiting
- **Narration audio:** not generated, by instruction. MAIN generates it (ElevenLabs "Clark" `q6K6eJHlET6X3ASlVWD9`, eleven_v4) after the owner approves the credits, and sends the files for stages 6–7 (lip sync, full render, Shorts, TikTok parts).
- Nothing purchased. No YouTube downloads.

## PARKED (2026-12-02): owner switched topics to Fortnite
- A v2 rebuild on the spidey-theory three.js engine had started; it is **work in progress, not rendered**. What exists:
  - `v2/engine/world.js`: the spidey kit, with the Card swapped for an SVG-rasterizing card.
  - `v2/engine/sets3d.js`: 6 low-poly 3D sets (cosmos, village, tent, throne hall, lab/portal, balcony).
  - Rig upgrades in `engine/rig.js`:
    - hood sway and a cloak-hem wave (secondary motion);
    - a rebuilt back view: shoulders, peaked hood, cape folds, sleeve-draped arm;
    - a bent-elbow point with a wrist break.
- Still to do: the v2 player/renderer, a 30 fps timeline, the proof render and smoothness QA.
- `script.md`, `sources.md` and `shot_manifest.json` stay as they are.
