# NOTES — can code alone draw the Zelva-style flat adult cartoon?

**Short answer:** it gets about 60–65% of the way, for free. The sets, lighting mood, captions and camera grammar are clearly
"the genre". The faces and bodies are where it still reads as *vector/flash cartoon* rather than *painted illustration*.

Deliverables: `out/test.mp4` (14 s, 1080x1920, 24 fps, 336 frames), `out/contact_sheet.png` (12 frames, checked by eye),
`out/rig_sheet.png` (4 characters × 3 expressions, same rig as the clip).

## Stack and sources
- Canvas2D in headless Chromium (playwright pre-installed) + ffmpeg. Everything is written from scratch in this folder.
  The earlier `whatif/aitrends-2d-studio/render.mjs` idea (deterministic `renderFrame(i)`, parallel workers, image2pipe) is reused in spirit.
- **Not used: JohnHeibel/ClaudeAnimationBase and mromidev/claude-animated-shorts.** MAIN suggested them, but attaching
  outside repos was refused in this session. I didn't try a workaround, so I never read or ran them and can't
  confirm their licences. I imitated the p5.brush idea natively instead: a watercolour wash texture multiplied into every fill,
  pen hatching clipped to the shadow shapes, darker edge "pooling", and line boil (outlines re-jitter every 3 frames).
  Worth a follow-up: if p5.brush's stroke and fill are better, the `toon()` call is the single place to swap it in.
- Free only: OFL fonts; no network at render time.

## What looks good
- **Sets and lighting.** Window god-ray + dust in the store, the backlit dusk street with double rim light and a long cast shadow,
  fire glow + bloom + embers + soft smoke, and the defocused fire bokeh behind the witness. The colour grade (warm highlights /
  cool purple shadows, lifted blacks, paper + grain) does a lot of work and is cheap.
- **Parallax and camera.** Cached static layers at different depths plus slow eased push-ins read as cinematic.
- **Faces have real acting range.** Brows with inner-end control (worry/anger), lids from closed to wide, gaze, blink,
  mouth shapes with teeth and tongue, nasolabial folds, crow's feet, forehead lines, blush, freckles, tears that slide, sweat
  and trembling lips. The witness close-up and the rig sheet are the best evidence.
- **Captions** match the format: Luckiest Guy, yellow gradient, thick dark stroke, a 4-frame pop, 1–3 words.
- **Speed.** 336 frames in **58 s** wall clock (4 Chromium workers, 4 vCPU); a single still takes about 0.1–0.2 s.

## What still looks like "programmer art" (honest gap vs Zelva)
1. **Faces are symmetric, frontal and built from primitives.** Zelva frames have 3/4 views, foreshortening, asymmetric
   expressions and painted skin with soft form shadows; ours are a cel shadow made by an offset copy of the head. Doing 3/4
   heads needs a turn parameter that slides features and changes the silhouette; that's the single biggest upgrade.
2. **Bodies are stiff.** The plaid man is a frontal stack of blobs with a bob-and-swing walk; hands are mittens. No real
   arm/leg IK, no overlapping action, and no cloth folds beyond a few brush lines.
3. **Shading is one hard step (plus hatching).** Zelva uses airbrushed gradients and painted highlights. The wash and pooling help,
   but the AI-painted thumbnails have far richer light (subsurface on skin, bounce light, specular on hair).
4. **Hair masses are helmet-like** (Ruth's bangs, Benny's cap of hair). Strand-group clumps with tapered tips would fix it.
5. **Props are generic.** Shelf goods are labelled boxes and jars; Zelva fills sets with specific readable clutter.
6. **Fire is stylised layered tongues.** It's good for a cartoon, but it lacks heat haze and secondary sparks and smoke detail.
7. Small bugs: the old man's neutral face with glasses reads slightly startled. The forearms on the counter are flat slabs.
   The kid silhouette in the fire shot gets lost.

Thumbnail-level detail (rich painted lighting, detailed faces) is **not** reachable in pure code without a lot of art time per
character. Motion-level quality, i.e. what the viewer sees at Shorts speed with captions over it, is much closer, and the
stylisation is consistent shot to shot, which AI video struggles with.

## What a full 60–90 s story with a recurring cast would take
| piece | state now | to production | estimate |
|---|---|---|---|
| Character rig | 4 heads × 6 expression presets, frontal bodies per scene | 3/4 turn param, shared body rig (torso/arms/hands with 2-bone IK, poses library), 6–8 mouth shapes for lip-sync to TTS timings, clothing presets | 4–6 days |
| Set library | 4 hand-coded sets | ~12 reusable sets (interiors, street, farm, night, beach, courtroom…) each with a day/dusk/night light rig | 0.5–1 day per set |
| Recipe/shot system | `shots.json`: scene, duration, cam from/to, captions | per-shot cast + positions + expression keys + actions (`walk`, `turn`, `point`), caption auto-timing from TTS word timestamps, transitions, SFX/music mix | 2–3 days |
| Look dev | wash/hatch/pool/boil + grade | 3/4 skin gradients, hair clumps, prop detail pass, fire/smoke/rain FX modules | 3–4 days |

Roughly **2–3 weeks** for one engineer to get a reusable pipeline where a new 75 s story is mostly a JSON recipe plus 0–2 new
sets. Render cost is negligible: about 7–10 min for a 90 s video on this 4-core box, and free.

## Next steps (in order of visual payoff)
1. Head turn (3/4) + asymmetric brows and mouth corners.
2. Soft form shading on skin: a gradient "occlusion" pass and a bounce-light colour from the set.
3. A body rig with hands (5 pose-able hand shapes) and a pose library.
4. Hair clump system; then a prop detail pass for the store.
5. Hook up TTS word timings → captions + mouth shapes.
