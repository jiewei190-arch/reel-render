# Character-animation style samples: "…I'm okay" (banana-peel gag)

The same 5.6 s mini-scene in six styles (1080x1920, 24 fps, with sound):
1. A guy runs in and slips on a banana peel.
2. He flies up and lands flat on his back with a squash, an elastic bounce and dust.
3. He sits up dazed, with spiral eyes and circling stars.
4. He says "…I'm okay" with a weak thumbs-up, then passes out.

Each still shows the dazed sit-up (t = 3.35 s).

**Cost**: $0, and everything is code.
- Animation: one shared keyframed rig, `whatif/aitrends-2d-studio/kits/animstyles/rig.js`. It covers anticipation before the sit-up, stretch on take-off and fall, squash with elastic overshoot on landing, limbs that follow through, eases, held poses, eyes (wide / squeezed / spiral / half-lidded) and brows (raised / worried).
- Drawing: Canvas2D in `draw2d.js` for styles 1–5, three.js for style 6.
- Voice: Piper TTS running offline (free `en_US-ryan` voice), slowed slightly. Lip sync is driven by the voice's loudness envelope and word segments: the mouth opens with the volume, rounds on "o" and widens on "I'm" and "kay".
- Sound: the Toon 3D kit's generated SFX, a synthesized slide whistle, ragtime and chiptune, and the kit's music beds. It's mixed by `audio/mix.py` and normalized to -14 LUFS.

**Render time**: wall time per frame, including the screenshot, measured with three renders running at once on a 4-core cloud container with no GPU. The 12 fps styles only draw every other frame.

**Ratings**: my honest 1–10 for "looks like a real cartoon". All six were finished at a quick "sample" level, as MAIN asked.

| # | Style | Render ms/frame | Reusable for a 45 s Short with a recurring cast | Real-cartoon rating |
|---|-------|----:|---|:--:|
| 1 | 1930s rubber hose | 215 | High: same rig, new gags just need new keyframes | 7 |
| 2 | Modern flat TV cartoon | 37 (12 fps) | Very high: cheapest, and new characters are just colour + hair options | 7 |
| 3 | Construction-paper cut-out | 85 (12 fps) | Very high: pieces + pins hide stiff poses | 7 |
| 4 | Notebook doodle | 56 | Very high: the most forgiving style | 6 |
| 5 | 16-bit pixel sprite | 107 | High: game UI (HP bar, dialogue box) is a strong recurring format | 6 |
| 6 | Soft 3D toy | 397 | Medium: needs more modelling per new character (hands, clothes) | 6 |

## 1. 1930s rubber-hose
**How it's built**
- Black-and-white Canvas2D.
- Each limb is one noodle bezier with no elbow. He has white four-finger gloves with cuffs, pie-cut eyes, a black bean body with button shorts, a big nose and a little derby hat.
- Idle poses pulse on the ragtime beat at 2.2 beats per second.
- Film treatment: gate weave, exposure flicker, overlay grain, dust specks and scratches re-rolled every frame, and a heavy vignette. It ends on an iris-out on his face.
- Sound: synthesized ragtime (oom-pah piano), slide whistle on the flight, crackle, and a band-passed "old radio" voice.

**Honest take**: The style reads instantly and the iris-out sells it. It needs real hand-drawn-style poses (more rubbery arcs, extra bounce on every beat) to feel fully period.

## 2. Modern flat TV cartoon
**How it's built**
- Even 9 px outlines and flat bright fills, with big eyes, a tongue and a sweat drop.
- Drawn on twos (12 fps). The mouth snaps to 5 drawn shapes (rest, M, E, A, O).
- Motion lines, an impact star burst, outlined dust puffs.

**Honest take**: Clean and very cheap, and it's the easiest to scale to a 45 s episode. The guy's design is plain. It needs a stronger character silhouette (hair, proportions) to look like a real show.

## 3. Construction-paper cut-out
**How it's built**
- Every body part is a separate rigid paper piece with a drop shadow, pinned at the joints with brass fasteners. He uses replacement paper mouths.
- The scenery is torn-edge construction paper in layers, and a fibre texture is multiplied over the whole frame.
- Animated at 12 fps.

**Honest take**: Charming. The jerkiness reads as intentional. This is the style that best hides the limits of a procedural rig.

## 4. Notebook doodle
**How it's built**
- Blue ballpoint on lined paper (with margin and punch holes). Every stroke is re-traced with new hand jitter every 2 frames (the "boil"), and circles overshoot like a real pen.
- A stick-figure-plus guy with a full acting face.
- Scribbled dust, motion lines, a scrawled "BONK!" and doodled stars.

**Honest take**: Fun and authentic in motion thanks to the boil. The torso box reads a little stiff.

## 5. 16-bit pixel sprite
**How it's built**
- Everything is drawn into a 180x320 buffer and blown up 6x. The sprite is hard-thresholded, snapped to a 16-colour palette and given a 1 px outline.
- Poses update at 8 fps (sprite frames), but position moves every frame, like a game.
- The camera tracks the runner over four parallax layers, and the ground is brick.
- Game UI: an HP bar that drains on impact, a "K.O.!" star burst, and a typewriter dialogue box for "...I'M OKAY".
- Sound: chiptune bed, "boing" SFX and a bit-crushed voice.

**Honest take**: The game framing is a great hook. The sprite is scaled-down vector art rather than hand-pixelled, so it reads more "pixel filter" than true 16-bit.

## 6. Soft 3D toy (Toon 3D pushed further)
**How it's built**
- three.js. A vinyl-toy guy built from capsules and spheres on the same rig, turned 3/4 to camera.
- Oversized glossy eyes with highlights and lids, sculpted brows, and a morphing mouth from the voice envelope.
- Squash and stretch exaggerated 1.3x.
- A fresnel rim light on every material, soft shadows, a pastel set, 3D dust puffs and orbiting 3D stars.

**Honest take**: This was meant to be the most polished, but it needed the most tuning and got the least time. The 3/4 view sometimes puts the arm over the face, and the limbs are plain capsules. Of the six, it has the most potential with another pass.

## Recommendation
Take **paper cut-out (3)** or **flat TV (2)** forward for a recurring-cast Short: they're cheap, robust and forgiving. Use **rubber hose (1)** as the "special episode" look.
