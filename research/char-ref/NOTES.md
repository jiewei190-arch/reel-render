# Character reference: Capybluh "1s vs 1h" + the Claude/Blender tutorial (studied 2026-12-03)

Reference for technique only. We build our own original character. We don't copy Capybluh's or Roblox's look, and we use no real brands on screen.

## 1. The Short: https://youtube.com/shorts/xDnToe-5KYc
- **Channel:** Capybluh (@capybluh). Title "1s vs 1h", description `#shorts`, category Gaming. Uploaded Apr 29, 2026.
- **Stats:** 96.3M views, 784K likes, 6K comments. 56 s, 9:16.
- **Concept:** a hair dryer "cooks" a shrimp on a skewer for 1 second, then 1 minute, 10 minutes and 1 hour. After each round the blocky character tastes it and his face reacts.
- **On-screen tracker:** a "1s 1m 10m 1h" bar sits at the top the whole time. The current step lights up green, so the viewer always knows the structure and wants to see the last step.

### Transcript (Whisper, English; the only speech is an announcer reading the step)
| Time | Line |
|---|---|
| 0:00 | "One second." |
| 0:11 | "One minute." |
| 0:27 | "Ten minutes." |
| 0:43 | "One hour." |

Everything else is sound effects: the dryer whir, chewing, a crunch, the shrimp crumbling and reaction noises. There's no dialogue and no lip-sync, which is why it plays in every country.

### Shot by shot (2 fps contact sheet: `shrimp_contact_sheet_2fps.jpg`)
| Time | Beat |
|---|---|
| 0:00–0:02 | **Hook.** Angry face, already holding the shrimp; the dryer swings in from the side. "1s" is green. |
| 0:02–0:05 | Cut to the product close-up: a photoreal grey shrimp on a wooden skewer, with the dryer blasting it from the top right. |
| 0:05–0:11 | Back to the character, who bites. The raw shrimp comes alive, crawls on his head and face, and he freezes in blank shock with dot eyes. |
| 0:11–0:19 | "1m": a longer blast, and the shrimp turns half red. He bites, squints and chews with a disgusted face, then a wide-eyed "hmm". |
| 0:27–0:35 | "10m": the shrimp is bright red and perfect. He eats it with a calm face, then a big happy grin. |
| 0:43–0:56 | "1h": the shrimp is charred black. He picks it up, it crumbles to dust on his shirt, and he ends furious, glaring at the camera. |

- **Pacing:** one beat about every 2–4 s. Each round runs product close-up, then the character, then the bite, then the face. The ending is the worst outcome (burnt), so the joke peaks last.
- **Camera:** close medium framing. The character fills the frame, and the table edge sits at the bottom third. The camera moves in and out a little and cuts hard between the product and the character.

## 2. The character
- **What he is:** the stock blocky-avatar "noob": yellow cube head, blue torso, yellow arms, green legs. It's another company's design, so it's not something we should use.
- **3D, not AI video:** a clean Blender render (Cycles look) with soft bevelled edges and one strong key light from the upper left. Every block has a bright top and darker sides.
- **Arms:** rubbery, bending to reach.
- **Face:** a flat 2D drawing on the front of the head (thick black lines), swapped per expression: angry, blank dot eyes, chewing, squint, happy, furious. Between faces the eyes squeeze shut briefly, then the new face opens, so it never reads as a slideshow.
- **Same everywhere:** the same character in every video. Usually the same room (grey wall, wooden table) with photoreal props.
- **Personality:** a silent, expressive everyman, greedy and easily betrayed by food. All of the acting is in the face and the body.

## 3. The channel: https://www.youtube.com/@capybluh
- **Size and age:** 4.59M subscribers, 174 Shorts. First upload Apr 7, 2026, so the channel is under 8 months old.
- **Views:** about 78M a week (vidIQ panel). Uploads come about 5 a week, recently 1–2 a day.
- **Lengths:** 13–56 s.

### Top 15 Shorts (`top15.txt`)
| Short | Views | Format |
|---|---|---|
| Oreo 2000 vs 2026 vs 2050 | 283M | Era comparison |
| When were you the luckiest? | 265M | Relatable skit |
| What parents see vs what i see | 256M | Parents vs me |
| 1s vs 1h | 217M | Time test |
| Buldak 2000 vs 2026 vs 2050 | 175M | Era comparison |
| noob vs gugugaga penguin | 162M | Noob vs X |
| Noob vs Cactus | 148M | Noob vs X |
| The reason I couldn't help being late | 141M | Relatable skit |
| Donut 2000 vs 2026 vs 2050 | 139M | Era comparison |
| 1s vs 1m | 138M | Time test |
| What parents see vs what i see | 136M | Parents vs me |
| Drink vending process | 134M | Process skit |
| When i was a kid | 113M | Relatable skit |
| 1s vs 1h (this one) | 96M | Time test |
| When i was kid | 95M | Relatable skit |

### Recurring formats
- **"X 2000 vs 2026 vs 2050":** the product gets worse in each era (shrinkflation joke).
- **"1s vs 1m / 1s vs 1h":** the same action at increasing durations.
- **"What parents see vs what I see":** two views of the same moment.
- **"Noob vs X":** the character against an object or animal.
- **"When I was a kid", "Mom vs Dad":** relatable skits.

All have short, plain titles with no hashtags in the title (only `#shorts` in the description).

## 4. How it's made (the tutorial says it outright)
**Source:** https://youtu.be/8Yh85VRPjGo, Jack Bennett, "I Used Claude to Create Viral Roblox Content: Step-by-Step", 10:13. It ends with a pitch for his paid app "Creator IQ"; we don't need that.

1. **Study the reference.** Have Claude go through 5 reference Shorts frame by frame and write down the look:
   - one soft blocky character;
   - one fixed room;
   - a drawn-on cartoon face;
   - one product, with one label at the top.
2. **Build the character in Blender (scripted by Claude):**
   - head, body, two arms and two legs from blocks;
   - every edge rounded;
   - rubber-hose arms with IK, so a hand target drives the whole arm;
   - render a check picture after every step.
3. **Build the room once and reuse it:** a wooden table across the bottom, a grey sofa or wall behind, a window on the right, and the product prop.
4. **Make the face:**
   - a flat face texture with thick black lines, one sheet with every expression (happy, delighted, unimpressed, chewing, shocked, furious);
   - between expressions the eyes squeeze shut, then the new face opens;
   - add blinks, and eyes that follow the object.
5. **Light it:** one strong key from the upper left with weak fill, so each block has a bright top and dark sides. Without that it looks like a flat sticker. A good fix loop: render ours next to theirs in greyscale and list the differences.
6. **Animate:**
   - the whole body acts: the chest leans in, the head turns first, there's a small anticipation before every big move;
   - the character is never perfectly still.
7. **Write the Short:**
   - one idea in one line, then a beat sheet;
   - start each section wide, then jump in close on the reveal;
   - render small check stills of every key moment before the full render, which takes about 5 minutes.
8. **Fix and finish:** fix one thing at a time, never rebuild. Add the label at the top (year or time), music and plenty of sound effects, because the real ones are never quiet.

The tutorial says it takes 5+ hours by hand the first time and much less once the character, room, face sheet and lighting are saved as a reusable kit. That matches our setup: Blender, headless renders and the RTX 4060 are already here (`jobs/cutout3d`, `jobs/avatar`).

## 5. Our version (proposal)
**Rules:**
- An ORIGINAL character, recognisably ours, not the blocky avatar or any game character.
- Generic products only: no Oreo or other real logos.
- No speech except a one-word announcer per step (Kokoro, free).
- Same character and same room every time, with photoreal props.

**Three character directions to rough out in ChatGPT, then rebuild cleanly in Blender:**
1. **"Bloo":** a rounded cube-headed kid with a teal head, orange hoodie torso, stubby arms and grey trousers, and a single cowlick. Soft vinyl-toy look, drawn 2D face.
2. **"Taco":** a short capsule/bean body in warm orange with a tiny white chef apron, big flat cartoon eyes and mitten hands. Food tests fit him naturally.
3. **"Rex":** a chunky low-poly dino in lime green with a block body, small arms and a big head. Kids love it, and "Rex vs X" writes itself.

**ChatGPT prompt** (swap in the direction):
> Character design sheet for an ORIGINAL 3D cartoon mascot: [description]. Soft rounded block shapes like a vinyl toy, bevelled edges, matte plastic material, simple flat 2D cartoon face drawn on the front of the head with thick black lines. Front view, side view, back view, plus 8 face expressions (happy, delighted, unimpressed, chewing, shocked, furious, blank, squint). Neutral grey background, studio key light from upper left. Not based on any existing game or brand character.

**First test:** a "1s vs 1h" Short with a generic prop:
1. Pick the direction.
2. Build the kit in Blender: rig, face sheet, room, light.
3. Render the 4 key stills for approval.
4. Render the full 30–50 s Short.

## Files in this folder
- `channel_page.jpg`: channel header (4.59M subscribers, 174 videos, vidIQ panel).
- `short_oreo_2000_frame1.jpg`, `short_parents_see_frame1.jpg`, `short_noob_vs_cactus_frame1.jpg`: frame 1 of three top Shorts.
- `shrimp_01…11_*.jpg`: key frames of "1s vs 1h". `shrimp_06` is the character close-up with the chewing face.
- `shrimp_contact_sheet_2fps.jpg`: the whole Short at 2 fps.
- `top15.txt`: the 15 most-viewed Shorts (views | title | id).
