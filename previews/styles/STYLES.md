# Signature-look candidates: Elk vs Wolf Pack, 8 styles

One scene rendered eight ways, so the looks can be compared directly. A bull elk faces three wolves in a mountain meadow. The lead wolf lunges, the elk rears and strikes with a front hoof, the wolf recoils, and the camera pushes in. Each clip is 3.5 s (84 frames, 1080x1920).
Every look is code only: three.js renders a G-buffer (lit colour, view normals, object/role IDs + depth), then GLSL post passes and Canvas2D overlays build the style. No AI image or video models, no paid tools. The models are the Quaternius CC0 Stag and Wolf.
The code is in `whatif/aitrends-2d-studio/kits/artstyles/` (README there). Each style is one module in `styles/<n>-<name>.js` with a material-override hook plus its post passes, so the chosen one can be lifted into the Toon 3D kit.

**Render time**: the wall time for one style rendered alone at 1080x1920, measured over 24 frames. The machine is a 4-core cloud container using CPU SwiftShader GL, with no GPU. The base scene with no style costs 290 ms per frame. Most of that is the screenshot readback and the JPEG encode, so a GPU machine will be far faster. The 12 fps styles only draw every other frame, so their cost per output frame is about half.
**Rating**: my honest 1–10 score for "would make a viewer stop scrolling".

| # | Style | ms/frame | Fast action | Stop-scroll |
|---|-------|---------:|-------------|:-----------:|
| 1 | Stained glass | 680 | Fair | 6 |
| 2 | Cross-stitch | 280 (12 fps) | Good | 7 |
| 3 | Blueprint | 420 | Very good | 8 |
| 4 | Pop-up papercraft | 310 (12 fps) | Very good | 9 |
| 5 | Shadow puppets | 490 | Very good | 8 |
| 6 | Woodblock print | 500 | Good | 7 |
| 7 | Neon sign | 700 | Very good | 8 |
| 8 | Ancient mosaic | 670 | Fair | 6 |

---

## 1. Stained glass
**How it's made**
- The frame is cut into screen-space Voronoi cells. Cells are about 44 px on the animals, 62 px on the landscape and 95 px in the sky.
- Each cell takes one colour from the lit colour pass, sampled at its seed point. If the seed falls on a different object, the pixel's own colour is quantized instead. Colours are pushed to 1.65× saturation, with a random tint and brightness per pane.
- The lead came is black and comes from three sources: the Voronoi border distance, the object silhouettes (ID edges, 6 px on animals) and the mountain facet creases.
- The glass body has fbm ripples, a few bubbles and darkening near the lead where the glass is thicker.
- A sun behind the window (upper right) backlights the panes. A two-scale bloom then spills light over the lead.

**Fast action**: Fair. The Voronoi grid is fixed to the screen, so the animals slide under the cells. It reads as a "living window" and looks deliberate, but small fast limbs break up into cells.
**Rating**: **6/10**. Rich and glowing, but the animals are the hardest to read of all eight. The style needs bigger animals, or animal cells aligned to body parts, before it can carry a Short.

## 2. Cross-stitch embroidery
**How it's made**
- The frame is a 15 px aida grid.
- Each cell samples the colour pass at its centre and snaps it to a 22-colour floss palette.
- Each stitch is drawn as two diagonal strands, bottom leg then top leg. The strands have a cylindrical sheen and a ply twist, and each casts a small shadow on the cloth.
- The cloth has its weave texture and a hole at every grid corner.
- Outlines are back-stitched along grid lines wherever an animal (or the mountain–sky edge) borders something else.
- The clip runs at 12 fps, and the stitches fill in at random over the first 0.9 s.

**Fast action**: Good. Motion snaps to the stitch grid, which feels like the image is re-stitching itself. The lunge stays readable.
**Rating**: **7/10**. Cozy, and the fill-in at the start is a strong hook. Detail is limited by the grid: antler tines come out chunky.

## 3. Blueprint / technical drawing
**How it's made**
- White lines on blueprint blue. The lines are ID silhouettes plus normal creases (facets show as construction lines).
- Shading becomes 45° hatching driven by N·L, with cross-hatching in deep shadow. Cast shadows on the ground are hatched from the colour pass.
- Behind everything is a drafting grid (24/120 px) and mottled paper.
- A Canvas2D drafting layer follows the bones every frame:
  - a dimension line "ANTLER SPAN 5 FT"
  - leader tags "BULL ELK / WT 700 LB / HT 5 FT @SHLDR" and "GRAY WOLF / WT 110 LB / TOP 35 MPH"
  - a dashed "LUNGE VECTOR" arrow
  - a "FIG. 3" header, a double border and a title block

**Fast action**: Very good. Line art stays crisp at any speed, and the labels track the animals.
**Rating**: **8/10**. Instantly "smart". The stat labels double as on-screen facts, which suits the showdown format.

## 4. Pop-up book papercraft
**How it's made**
- Every object becomes a flat cut-paper piece in a fixed paper colour. There are two tones, split by N·L, like a second sheet glued on top. Hand-picked details: pale rump paper, dark eye and hoof pieces.
- The pieces sit in depth layers: sky, clouds, mountains, hills, pines, ground, rocks, elk, then each wolf. Each layer casts a soft drop shadow on the layers behind it (7-tap, light from top-left).
- Cut edges are slightly ragged (noise jitter on the ID lookup) and catch a white paper-core highlight.
- Paper fibre and tooth texture covers everything.
- Folded glue tabs with dashed fold lines sit under each animal, positioned from the leg bones.
- The clip runs at 12 fps, held two frames per drawing, for stop-motion.

**Fast action**: Very good. The 12 fps hold makes the lunge feel hand-animated instead of choppy, and silhouettes stay clean.
**Rating**: **9/10**. My pick. It feels tactile and premium, nobody expects it from a nature short, and it is the cheapest to render.

## 5. Firelight shadow puppets
**How it's made**
- A mask pass splits the G-buffer into three groups:
  - Puppets on the screen: animals and rocks, razor-sharp and near-black.
  - Scenery held back from the screen: pines and hills, softer, about 60% dark.
  - Mountains as a translucent warm paper gel.
- The ground is a dark strip with a cut-paper grass edge.
- The screen is a backlit paper sheet with fibres and sheet seams. The fire flickers: brightness and the light's centre wobble with layered sines. A heavy vignette frames it, and light wraps round the silhouette edges.
- Drawn every frame from the bones:
  - brass joint pins with firelight leaking round them (shoulder, elbow, hip, knee, neck, head)
  - punched eye holes that glow
  - control rods running off the bottom of the frame

**Fast action**: Very good. Silhouettes are the most readable form there is, and the rear-and-strike reads instantly.
**Rating**: **8/10**. Moody and unusual. The bottom third is dark, which suits captions but loses some scene.

## 6. Woodblock print
**How it's made**
- A black key block draws thick outlines from ID edges and creases, wobbled with noise like a carved line.
- Colour blocks take one ink per subject from an 11-ink palette (indigo, pale blue, ochre, brown, sage, pine, grey, vermilion…), at most two tones each.
- The colour blocks are printed 3.5 px off-register from the key.
- Every ink is modulated by a stretched wood-grain fbm, with speckle where the block missed.
- Extras:
  - a graded band at the top of the sky
  - two procedural mist bands with carved outlines across the mountains
  - carved grass strokes on the meadow
  - a vermilion sun
  - a paper margin

**Fast action**: Good. The flat colour holds up, and the misregistration and grain are fixed to the screen so they don't shimmer.
**Rating**: **7/10**. Handsome and distinctive. The pale snow and paper-white antlers make the top half a little busy.

## 7. Neon sign
**How it's made**
- Tubes follow the ID silhouettes. Each edge is owned by the nearer object and takes that object's gas colour:
  - elk: orange
  - antlers: gold
  - wolves: cyan
  - far ridges: violet
  - near mountains: blue
  - near pines: green
  - clouds: pink
- Mountain ridge creases add extra tubes.
- Each tube has a white-hot core and a coloured body, plus two bloom halos (1/3 and 1/10 resolution). A soft tone-map makes the cores clip white.
- The wall is procedural brick that picks up the coloured spill.
- Flicker: the wolves' tube drops out for a few frames, the elk buzzes, and the headline blinks once.
- A neon headline "who wins? / ELK vs WOLF PACK" comes from a Canvas2D stroke fed into the same tube shader.

**Fast action**: Very good. Outlines move cleanly and bloom hides aliasing. The wolf flicker adds tension right at the lunge.
**Rating**: **8/10**. The highest-contrast look and pops on a phone. A built-in title sign is a natural hook.

## 8. Ancient mosaic
**How it's made**
- The frame is laid in square tesserae: 13 px on animals, 21 px elsewhere. Each tile has its own jitter, rotation (±6°) and size.
- Stones are chosen per subject from an earthy set: umber, ochre, terracotta, slate, olive, cream, greys. The tone (light/mid/dark) comes from N·L at the tile centre.
- Tiles whose centre sits on a subject outline become dark stones, so outlines are rows of tesserae.
- Each stone gets a bevel and a faint gloss.
- The grout gets ambient occlusion, and the floor gets wear.

**Fast action**: Fair. Tiles are fixed to the screen, so motion "re-tiles" every frame, which flickers a little at the edges during the lunge. It would be better at 12 fps or with slower action.
**Rating**: **6/10**. Authentic texture, but at phone size it reads close to pixel art. It needs bigger subjects and fewer, larger tiles in the background.

---

### Recommendation
1. **Pop-up papercraft (4)** as the signature look: the most original, cheap to render, and it reads at a glance.
2. **Blueprint (3)**, **neon (7)** or **shadow puppets (5)** as alternates, or as a "special episode" look.
