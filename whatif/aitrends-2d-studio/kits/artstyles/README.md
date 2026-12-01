# kits/artstyles — 8 signature-look candidates for the Toon 3D shorts

Same scene, eight looks: bull elk vs a three-wolf pack in a mountain meadow (Quaternius CC0 Stag/Wolf from
`projects/elk-vs-wolf-pack/models`). Lead wolf lunges, elk rears and strikes, wolf recoils, camera pushes in. 3.5 s.
Everything is code: three.js G-buffer + GLSL post passes + Canvas2D overlays. No AI images, no paid tools.

```
node kits/artstyles/render.mjs --style 4-popup-papercraft --still 1.4 --out previews/styles/4-popup-papercraft.png
node kits/artstyles/render.mjs --style 4-popup-papercraft --video --out previews/styles/4-popup-papercraft.mp4
node kits/artstyles/grid.mjs previews/styles          # 4x2 labelled grid of the stills
```
Uses the pre-installed Chromium at `/opt/pw-browsers/chromium` (override with `CHROMIUM_PATH`), SwiftShader GL,
ffmpeg on PATH. Never run `playwright install`. `--scale 0.5` for quick checks.

## Files
- `scene.js` — the comparison scene (meadow, faceted mountains, pines, clouds, animals) + deterministic `update(t)`.
  Every mesh carries `userData.role` (ROLE enum), `inst` (which animal / tree) and `part` (antlers = 10).
- `core.js` — per frame G-buffer: `rt.color` (lit Lambert, shadows, sky gradient; MSAA), `rt.normal` (view normals),
  `rt.id` (role/inst/part as RGB bytes + depth texture). Helpers: `fsq(frag, uniforms)` fullscreen pass with GLSL
  helpers (`idAt`, `roleAt`, `idEdge`, `nEdge`, `linDepth`, `fbm`, `hash`…), `blur(tex, div, radius, iters)`,
  `overlay` (2D canvas uploaded as `tOverlay`), `project(world)` and `boneWorld(animal, 'Head')`.
- `styles/<n>-<name>.js` — one module per look: `{ id, name, fps, sky?, material?(role, srcColor, mesh, i), setup(core) }`.
  `material()` is the colour-pass material override hook; `setup()` builds the post passes and returns `render(t)`.

## Adopting a look in the Toon 3D kit
The modules only read the three G-buffer targets, so porting = render the shot's scene into the same three targets
(swap each mesh's material for the ID / normal variants exactly like `core.js gbuffer()`), tag meshes with
`userData.role`, then call the style's passes instead of the kit's EffectComposer. Overlay-driven extras (blueprint
labels, puppet pins/rods, pop-up tabs, neon headline) read bone positions, so they work on any rigged animal.
