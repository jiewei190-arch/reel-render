# Doctor Doom explainer: visual study and Claude production brief

Reference: **The ENTIRE History Of DOCTOR DOOM**, Rover Explains. https://www.youtube.com/watch?v=ZfffqOOlLAY

Study date: December 2, 2026. Reference duration: 23:55.

## 1. What was actually inspected

144 YouTube-generated storyboard preview images, 320x180 each, at nominal 10-second intervals from approximately 00:00 through 23:50. All 144 were visually inspected. Twelve labeled contact sheets and all individual previews are included. This is broad visual coverage across the runtime, not an inspection of every source frame. Nominal preview positions are approximate and are not shot boundaries. Brief events between samples, the last five seconds, and exact transitions may be missed.

The full video stream could not be retrieved: browser playback stalled and direct media retrieval returned HTTP 403. Captions returned HTTP 429. The connected scene-analysis service did not start because it had no credits. No result from that service was used. Audio and transcript were not reviewed. No creator project files or workflow disclosure were available.

**Observed:** the rendered appearance at the sampled positions, palette relationships, visible poses, sets, props, facial states, screen layouts and recurring designs.

**Inferred:** reusable 2D puppet rigs, separated vector-like layers, composited effects and scene templates are a practical way to reproduce the appearance. The original file format, app, AI involvement and production team are unverified.

**Proposed:** the build architecture, rig hierarchy, easing, blink timing, mouth-shape system, render targets and new shot timings below. These are useful production decisions, not recovered settings.

## 2. The visual language

The strongest recurring feature is a flat illustrated 2D puppet aesthetic. Faces carry the performance: large off-white oval eyes, small dark pupils, heavy expressive brows, simple curved mouths, and deliberately exaggerated reactions. Bodies are compact, arms narrow and hands simplified. Silhouettes are usually formed by color boundaries. Dark linework is concentrated in faces, mask features, hair separations and selected costume details, rather than a heavy black stroke around every object.

Most surfaces use a base color plus one or two broad shadow/highlight shapes. Skin has warm peach and tan planes. Hair is a clean dark silhouette with a few broad facets. The gray mask uses rectangular eye openings, small pale pupils, brow planes, a simple nose and a slotted mouth grille. Green hood, green tunic, gray limbs, belt and two gold clasps make the main character immediately recognizable. A consistent head, hood and costume survive repeated changes of expression and setting.

The scene palette is controlled rather than uniformly bright. Village and camp scenes rely on muted sage, ochre, canvas, cream and brick. Night and cosmic scenes use navy and purple. The throne hall uses dark greens and gold. Hell concentrates orange, red and near-black. Bright cyan, lime, white and gold are reserved for power, energy, important props and focal highlights.

Backgrounds have enough detail to establish a world: repeated windows, bottles, books, flags, timber framing, floor seams, machinery and architecture. They remain simplified with large, readable shapes. Faceted mountains and crystals provide depth without realistic surface texture. Small specks/flecks are visible in multiple sampled scenes, but their movement and exact compositing method were not verified.

## 3. Character models and rigging

### Design targets

- Adult figures read as roughly 2.5-3 head units tall; heads occupy about one-third to two-fifths of full height. These are visual estimates, not recovered geometry.
- Keep eyes large and horizontally expressive. Their combined span can start around 55-70% of head width. Check each design against the previews rather than enforcing one ratio everywhere.
- Pupils, eyelids, eyebrows and mouth must be independently controllable. Half-lidded sarcasm, sudden round-eyed surprise, closed-eye frustration and teeth-gritting are distinct states.
- Build a clean front view, a mild three-quarter view and a distinct back view. A negative scale can mirror a pose but cannot replace every view; costume asymmetry and face placement still matter.
- Layer hood/cape, head, torso, upper/lower arms, hands, upper/lower legs and props separately. Set pivots at real joints and a stable ground anchor at the feet.
- Keep a coherent face across young, adult, unmasked, scarred and bandaged variants. Use alternate face art inside the same hood silhouette where appropriate.
- Background people and robot troops can reuse a base body, but change hair, brows, facial hair, clothing, height and pose. Avoid one identical generic face for the entire cast.

### Essential cast families

Victor/Doom and age/mask variants; family members; Reed and the superhero group; monks and scientists; guards and mechanical doubles; silver cosmic figure and enormous armored silhouette; red-caped sorcerer and mystics; red-costumed magic user; villagers, children and clinicians.

### Proposed rig and performance system

Store the exact layer order, variant names, expressions, mouth shapes and animation defaults in `specifications/character_rig.json`. Use shoulder/elbow/wrist pivots for gestures, a neck pivot for nods, and eyelid/eyebrow controls for reactions. A held globe or light must track a hand anchor, not a detached screen coordinate. A seated pose needs a separate pelvis/leg arrangement and convincing contact with the throne.

Suggested starting values at 24 fps: 6-12 frames for a principal hand gesture, 2-3 anticipation frames, 2-4 settling frames, blinks with a 2-3-frame closed hold, and varied 2.5-5.5-second gaps between blinks. A subtle 1-3-pixel breath can help an idle pose at 1080p. All these values are proposed; source motion was not measured.

Do not animate every body on a perpetual identical bob. Assign a reason to each movement: a word, a thought, a reaction, an action, or a change in attention. During a serious hold, a blink, eye shift or small hand tension can be enough.

## 4. Sampled palette

All values below come from compressed preview pixels. They are approximate sRGB starting points, not the creator's master hex codes. `palette.json` contains the source time, pixel region and sampling method for every value. Rectangular patches use median RGB; five additional material colors use a documented color filter within a region.

| Role | Preview approximation | Source preview |
| --- | --- | --- |
| Cloak mid green | `#4C804B` | ~00:20 |
| Hood inner shadow | `#101F11` | ~00:20 |
| Tunic green | `#337E3E` | ~00:20 |
| Mask gray | `#959CA2` | ~00:20 |
| Eye socket dark | `#161A19` | ~00:20 |
| Clasp gold | `#B99C3E` | ~00:20 |
| Globe blue | `#4B8DCE` | ~00:20 |
| Skin warm midtone | `#E9A073` | ~02:20 |
| Hair dark brown | `#34251E` | ~02:20 |
| Vest brick red | `#944033` | ~02:20 |
| Tent warm canvas | `#AA7E52` | ~02:20 |
| Camp grass | `#7E9163` | ~01:30 |
| Distant mountain green | `#84998E` | ~01:30 |
| Space navy | `#060A25` | ~07:30 |
| Rooftop blue gray | `#6F829C` | ~08:20 |
| City haze blue | `#7589A2` | ~08:20 |
| Alien ground ochre | `#B07C58` | ~11:10 |
| Energy warm core | `#FAEAC7` | ~11:10 |
| Mystic hall purple | `#6961A3` | ~15:00 |
| Eye cream | `#F1E1C1` | ~02:20 |
| Purple armor | `#523288` | ~07:30 |
| Crystal cyan | `#75CEBF` | ~11:10 |
| Fire orange | `#F2A94A` | ~01:20 |
| Palace ivory | `#EAE4D2` | ~19:50 |

Use scene-specific palettes. Do not turn every background into a bright green/gold room. A character's colors can shift slightly under a scene tint while retaining identity. Add effects as small intense focal areas so the original base colors remain readable.

## 5. Background construction and recurring sets

| Set | Example nominal times | Visible design | Proposed separation |
| --- | --- | --- | --- |
| Village square | 00:10, 05:50, 13:30 | Muted cream plaster, dark timber, brick-red roofs, green vines, colored striped awnings, gray cobbles. | Sky; distant roof line; facade modules; stalls/signs; ground; people; foreground prop. |
| Mountain camp | 01:30, 02:40 | Four faceted mountain layers, pine silhouettes, warm canvas tents with dark entrances, pennants, barrels, bench and stacked logs. | Sky; mountains; trees; tent bodies; flags; ground props; actors. |
| Warm tent / study | 01:00, 02:20, 15:40 | Ochre fabric panels, triangular navy opening, red geometric rug, shelf silhouettes, oversized glass bottles, lamp and books. | Canvas back wall; fabric entrance; shelves; bench; actors; front-edge props. |
| Snow / memorial / monastery | 01:50, 04:40, 05:20, 23:10 | Blue-gray jagged cliffs, dark fir triangles with broad white snow shelves, smooth boulders, occasional lanterns or stone marker. | Sky; rock planes; fir layers; architecture or memorial; ground; falling flecks. |
| Classroom / campus | 02:50, 03:10, 22:30 | Large green chalkboard, pale formulas, wood lower wall, paper charts, simple desks and noticeboards. | Wall and board; papers; desks; actors; selected foreground heads. |
| Origin laboratory | 03:20, 03:50, 23:40 | Brown-green room, circular steel portal, copper coil stacks, wires, bolts, books and bright green center. | Room; shelves; rear machine cables; portal ring; portal contents; actors; foreground machine. |
| Modern lab / hospital | 04:00, 14:20, 16:50 | Mint or pale blue walls, large windows and skyline; hospital bed, carts, monitor blocks; red-white rocket in science lab variant. | Exterior through window; walls; counters and machines; bed/cart; actors; effect. |
| Green throne hall | 07:50, 09:20, 10:40 | Dark green interior, tall green-gold diamond windows, symmetrical columns and candles, broad throne and central green aisle. | Rear wall; windows; columns; throne; ruler; visitors; foreground lamps. |
| Industrial / control rooms | 06:00, 12:50, 17:50 | Blue-gray beams and panels, large flat monitors, safety stripes, repeated small indicator screens and circular machinery. | Structural room; screen grid; equipment; robot instances; actors; screen overlays. |
| Space / alien ground | 00:00, 07:30, 11:10 | Navy star field and simple faceted planets; alien variant adds purple sky, rust soil, cyan crystal fans and drooping light plants. | Far stars; nebula shapes; planets; ground; crystals and plants; actors; bright effect. |
| Mystic / infernal halls | 15:00, 15:20, 16:10 | Mystic purple columns and rune discs; infernal variant uses orange-red angular peaks, black demon silhouette, braziers and cracked floor. | Backdrop disk; architecture; demon silhouette; side fires; floor marks; actors; energy. |
| Celestial palace / balcony | 00:20, 19:50, 23:50 | Cream columns, gold ribs and stairway, distant green throne, navy star sky; balcony variant reuses a rail against purple or warm mountains. | Sky; distant architecture; columns; stairs; throne/platform; actors; foreground railing. |

Build each set wider than the frame if camera moves are planned. Keep far background, midground, actor plane and foreground occluders separate. Reuse architecture with deliberate lighting/time-of-day variants: purple balcony versus warm orange balcony, mint hospital versus technical lab, and dark green throne hall versus cream celestial palace. A simple zoom into a detailed set can create a close shot; a tighter expression frame still needs intentional eyelines and composition.

## 6. Camera, layout and typography

The sampled footage alternates establishing wides, full-body stage compositions, two-character exchanges, face close-ups and object/diagram inserts. Most sampled views are frontal or shallow three-quarter staging. Symmetry makes throne and palace scenes feel authoritative; an off-center close-up and raised hand suit explanation; a huge cosmic figure with a tiny foreground figure creates scale.

This is evidence of framing choices, not a recovered motion path. For a new production, start with small 3-6% pushes over 3-6 seconds and use lateral movement only when it reveals information. These are proposed values. Use viewpoint changes and motivated cuts, then verify pacing against the actual narration.

Name labels in the sampled images are bold white sans-serif with curved white arrows. Other text is integrated into the world: news tickers, kiosk year plates, monitor schematics, chalk equations, warning signs and gravestone lettering. Avoid adding a constant giant subtitle block as if that were established by the reference. No exact font identification is possible from these small previews. Use a locally available rounded/bold sans-serif substitute and label it as a substitute.

At 1080p, a starting label size of 44-64 px and a 4-6 px curved arrow is sensible; test at phone size. Those numbers are production suggestions. Use separate text and arrow layers so their positions can be adjusted without redrawing the character.

## 7. Effects and lighting

- Green magic: white or pale yellow-green center; saturated green inner shape; broad translucent green halo. Keep the hand silhouette legible.
- Portals: separate metal frame, interior world, rim stroke, foreground arcs and light overlay. The demon seen inside the original laboratory portal must sit behind the ring.
- Cosmic power: simple circles, orbit paths, rays and geometric shells. The globe uses blue atmosphere/outline shapes; a hexagonal shell and purple rings are separate state variants.
- Gold beams and sphere: clear radial or vertical geometry with small bright cores and low-opacity spill. Keep nearby faces visible.
- Fire and smoke: use stylized flame polygons and rounded smoke masses consistent with the background art. Source loop length and animation cadence are unknown.
- Space: vary star size and density; use a small number of larger four-point highlights. Keep stars and planets behind the actor. The background is not just a plain gradient.
- Grounding: light contact shadows and shape-based occlusion where visible. The samples do not establish physically based lighting or a particular render engine.

## 8. Opening: what is visible and what remains unknown

| Nominal preview | Visible state | Reproduction lesson |
| --- | --- | --- |
| ~00:00 | Deep space with planets, tiny spacecraft and many stars. | Start with a designed environment that creates scale. |
| ~00:10 | Green cloaked back view faces a village crowd. | Reuse the hero silhouette and show other people's response. |
| ~00:20 | Masked ruler holds a globe in a cream, green and gold palace. | Character, prop and palette communicate authority at once. |
| ~00:30 | Two adjacent thrones and contrasting seated figures. | A two-character tableau creates a visible relationship. |

The chapter boundary at 00:33 is metadata, not an observed cut. The samples do not prove the exact order of intervening shots, their durations, camera movement or narration. Do not construct a supposed frame-accurate opening from these four images. For an original 30-second proof, create six fresh compositions and clearly label the chosen timings as new.

## 9. Reference structure

These intervals are chapter boundaries from page metadata. The descriptions below are paraphrased, and are not a transcript or a shot list.

| Metadata interval | Story phase |
| --- | --- |
| 00:00 - 00:33 | Cosmic authority and contrast |
| 00:33 - 02:46 | Childhood, family and loss |
| 02:46 - 05:09 | Study, invention and the mask |
| 05:09 - 06:18 | Return and rule |
| 06:18 - 09:19 | Scientific rivalry and stolen power |
| 09:19 - 10:40 | Threats to the throne |
| 10:40 - 12:36 | Cosmic power and its cost |
| 12:36 - 14:21 | Global control |
| 14:21 - 16:32 | A journey to recover his mother |
| 16:32 - 18:02 | Consequences and difficult choices |
| 18:02 - 19:04 | Unstable partnerships |
| 19:04 - 21:07 | Reshaping the world |
| 21:07 - 22:21 | Identity and vulnerability |
| 22:21 - 23:07 | A decisive sacrifice |
| 23:07 - 23:55 | What the mask represents |

The full 144-row still-observation ledger is in `visual_observations.csv` and `.json`. Each entry points to an individual preview and explicitly marks motion as unverified. Multiple different shots may occur within a 10-second gap.

## 10. A practical production route for Claude

The appearance is consistent with layered 2D character and background animation. A practical recreation route is: story outline -> newly written narration -> vector assets -> puppet/face states -> shot manifest -> deterministic animation -> audio-aligned mouths -> scene renders -> final assembly and review. This is a proposed process, not a claim about Rover Explains' actual software.

Use reusable SVG artwork and a frame-driven compositor. React/Remotion is a practical coding route when the local environment supports it; independent SVG groups allow controlled faces, hands, props and scenery. Official documentation supports frame-driven property interpolation and CLI rendering. A local SVG frame renderer plus FFmpeg is another route. Choose based on real installed capabilities. Do not hide a missing renderer behind an untested command or promise.

Suggested project structure:

```text
project/
  assets/characters/        layered editable SVG rigs and variants
  assets/backgrounds/       layered set modules
  assets/props/             reusable objects
  audio/                    original narration and local sound assets
  src/rigs/                 face, pose, joint and anchor controls
  src/sets/                 scene templates
  src/effects/              deterministic rings, glows and particles
  scenes/manifest.json      actual new shot timing and assignments
  renders/scenes/           scene chunks
  delivery/                 proof and full video
```

Every shot needs: ID, start/end frames, background and lighting variant, character IDs, positions, scale, pose and expression cues, hand attachments, camera transform, text/arrow overlays, effect cues and narration segment. All visuals must be a deterministic function of the current frame. Avoid wall-clock timers and unseeded random values.

Recommended output: 1920x1080 at 24 fps. This is a new delivery choice aligned with the selected reference stream's listed 24 fps; it is not evidence that all original artwork was animated on every frame. If using Remotion, keep package versions aligned, pin the actually installed versions, and test one short composition before a full render. Commands and licensing terms should be checked in the current official documentation when installing.

## 11. Proof first, then full-length production

Create a 30-second SILENT VISUAL PROOF with six fresh compositions: space wide; village back view; face close-up; throne-room medium; portal/laboratory scene; two-character reaction. The proposed proof should exercise independent eyes, brows, mouths, a hand gesture, a held prop, a foreground occlusion and at least one effect. Export an actual playable MP4, editable sources, six stills and a contact sheet.

Review it against the included reference previews. Correct head/eye ratios, silhouette, color balance, set detail, foot anchoring, expressions, joint gaps and prop alignment before scaling. Then write and verify the same subject's full story in original words, record/render narration, and create the final shot timing from that actual audio. Include the full life-stage arc rather than stretching six scenes into 24 minutes.

The new production's final narration, music and sound remain separate creative work. No claim is made here about the source voice, speaking rate, soundtrack, sound effects, loudness or lip-sync method because the audio was not accessible.

## 12. Quality gates

1. **Silhouette and face:** recognizably the same character in wide and close shots; independently expressive eyes/brows/mouth; age and scar variants retain identity.
2. **Sets:** correct palette family, enough distinguishing architecture/props, and real foreground/midground separation.
3. **Animation:** action follows an intentional cue; hands and props stay attached; feet do not float; seated bodies meet seats; no repeated identical bobbing across all actors.
4. **Continuity:** stable face, costume, scale, handedness, lighting and screen position unless the shot deliberately changes them.
5. **Effects:** bright but localized; faces and important hands remain legible; portals overlap correctly.
6. **Audio, if present:** mouths follow the actual voice; pauses read as pauses; music does not obscure words. Do not label an unvoiced proof as a finished narrated video.
7. **Render:** no missing fonts/assets, blank frames, mismatched chunk sizes, accidental transparent output, flicker or unfinished black endings. Verify with metadata and a visual review.
8. **Truthful completion:** distinguish completed visuals, proposed settings and unverified reference details. A file path or a script alone does not prove a rendered video exists.

## 13. Closing the frame-by-frame gap

Supply a local copy of the source video to Claude and run the included `tools/audit_reference.py`. Its default mode decodes the full video for a frame-checksum log and exports regular samples, dense opening frames, scene-change candidates and time-labeled contact sheets. `--every-frame` additionally exports every decoded frame and its timestamp index. It does not automatically mean a human/model has inspected every exported image. The resulting audit manifest states exactly what was decoded and exported.

```bash
python tools/audit_reference.py /path/to/reference.mp4 --output full_audit
python tools/audit_reference.py /path/to/reference.mp4 --output full_audit_every_frame --every-frame
```

Inspect transition neighborhoods at native cadence, mouth/hand changes during dialogue, held-frame cadence, moving background layers and the audio. Record actual observations separately from proposed animation settings. This file was tested on a short synthetic local clip only, not the inaccessible reference stream.

## 14. Sources and how to use this kit

- Primary visual source: https://www.youtube.com/watch?v=ZfffqOOlLAY . The images in `reference/` are analytical reference still previews attributed to Rover Explains, not production-ready assets for the new render.
- Implementation documentation, checked December 2, 2026: https://www.remotion.dev/docs/interpolate , https://www.remotion.dev/docs/spring , https://www.remotion.dev/docs/render , https://www.remotion.dev/docs/animating-properties . These document a suggested toolchain; they do not identify the creator's toolchain.
- FFmpeg/ffprobe are the local inspection tools used by the supplied audit utility. See https://ffmpeg.org/ffmpeg.html and https://ffmpeg.org/ffprobe.html when extending it.

Unzip this folder for Claude Desktop/Cowork. Give Claude access to the folder and paste `START_HERE_Claude.txt`. Claude should open the image files rather than treating this text as a substitute for visual references. It should build the proof, review it, and continue into full production using actual available tools. If a required capability is absent, it should finish independent work and state the specific missing step without pretending it completed the render.
