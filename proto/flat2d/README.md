# proto/flat2d — flat "adult cartoon" look, 100% code

Canvas2D in headless Chromium → PNG frames → ffmpeg. No image models, no AI video, no paid services.
Fonts: Luckiest Guy and Anton (SIL OFL, from @fontsource). Deterministic: the same frame index always gives the same pixels.

```bash
cd proto/flat2d
node render.mjs                                  # full clip  -> out/test.mp4 (1080x1920, 24 fps, 336 frames)
node render.mjs --sheet                          # 12-frame contact sheet -> out/contact_sheet.png
node render.mjs --stills 1.2,5,9.5               # stills at given seconds -> out/stills/
node render.mjs --recipe rig_sheet.json --stills 0.3   # character/expression sheet -> out/rig/
# options: --workers 4  --crf 18 ; set CHROMIUM_PATH if playwright's bundled browser isn't found
```

| file | what |
|---|---|
| `lib.js` | toolkit: wobbly hand-drawn paths, `toon()` fill (base + cel shadow + hatching + rim light + 2nd rim + watercolour wash + edge pooling + ink line), line boil, cached parallax layers, post (bloom, split-tone grade, vignette, paper, grain), captions |
| `rig.js` | character rig: parametric face (eyes/lids/iris/catch-light, brows, nose types, mouth shapes with teeth/tongue, folds, wrinkles, blush, freckles, tears, sweat), `EXPR` presets + `exprMix`, `blinkAt`, four characters (`walt`, `hank`, `ruth`, `benny`) |
| `scenes/*.js` | one file per set: store, street, fire, witness (+ rigsheet) |
| `shots.json` | the recipe: scene, duration, camera from/to (x, y, zoom), captions with timings |
| `player.js` / `index.html` | maps frame → shot/time/camera/caption and draws it |
| `render.mjs` | headless renderer (parallel workers → ffmpeg concat) |
