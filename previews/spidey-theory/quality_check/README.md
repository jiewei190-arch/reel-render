# Quality check (before the full render)

## Stills
4 upgraded stills, 1920×1080:
1. Ned's room, wide.
2. Rooftop wide with Spider-Man (back view).
3. Ned close-up with the name tag.
4. Masked Spider-Man close-up.

`compare.png` shows them above the reference style board. The reference is for internal comparison only.

## Upgrades applied
- **Supersampling:** the 3D set renders at 1.5× (2880×1620) and is downscaled with high-quality filtering, so edges stay smooth. Puppet cards are high-resolution Canvas2D textures.
- **Ambient occlusion:** a GTAO pass, subtle, so corners, under-shelf areas and object contacts darken softly. Puppets, glow sprites, particles and other transparent effects are kept out of the AO pass, so there are no halos or dark squares. Every prop also has a soft contact-shadow blob.
- **Grade:**
  - ACES filmic tone mapping on the set (puppets keep their flat colours);
  - soft bloom only on bright sources (lamps, string lights, monitors, windows);
  - per-set warm/cool split toning;
  - a subtle vignette.
- **Depth of field on close-ups only:** the set is blurred and the puppet is composited crisp on top.
- **Sets:** denser 2–3-tone props.
  - *Ned's room:* framed photos with mats, a "midtown" pennant, cables, sticky notes, cans, a pencil cup, a headphone stand, a bean bag, a comics stack, a guitar, plants, the brick-built rocket, the app monitor.
  - *Rooftop:* an original "sal's slices" billboard, steam-vent puffs, distant water towers, two atmospheric haze layers between depth rows, dark foreground vent pipes.
- **Characters:**
  - inner-ear shapes, a neck shadow under the chin, mirrored brows so neutral and raised no longer read as angry;
  - jeans seams and cuffs;
  - the fist hand closed onto the wrist.
- **Spider-Man:** the mask's web grid now follows the head's curvature, with bowed radial lines, flattened rings and soft spherical shading. Lenses are white with thick black borders and a subtle highlight; their shape changes with expression.
- **Animation:**
  - gestures ease out with a small overshoot and settle (0.24 s);
  - blinks are 2–3 frames closed, every 3–4.5 s;
  - idle breathing and sway on everyone; hoodie strings and beard/hair have secondary motion.

## Self-check at 100 % zoom: fixed before delivery
- A see-through puppet: background AO was darkening across Ned. Fixed by compositing puppets as a crisp layer on top.
- Dark squares around the string lights and smoke. Fixed by excluding sprites and transparent objects from AO.
- A floating dark pennant wedge, a rock-like bean bag, an antenna crossing the billboard, and a fist detached from the wrist.

## Known limits
- Puppets are composited on top of the set. Nothing in the set can pass in front of a character; the shots are framed so nothing needs to.
- Swiftshader software rendering costs ≈ 4 s per frame on this container.
