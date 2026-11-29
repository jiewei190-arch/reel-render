# Tutorials and practitioner pipeline for painted adult-cartoon true-story Shorts with Claude

Research date: 2026-11-29. Labels: **[C]** = confirmed in a cited source. **[I]** = my inference.

## Q1. Which tutorials show "Claude makes cartoon story Shorts", with their tools, cost and time?

### Takeaway
The viral "Claude-only cartoon Shorts" tutorials from Oct-Nov 2026 mostly use a **pure-code route**: three.js scenes rendered in Remotion, with 2D ink-outline characters in a painted 3D town. They use no image or video model. The most cited one, the sozai.app "ONLY Claude" video, reports **about $6 in API tokens (about 10M tokens) and about 27.5 minutes per 65-second Short**. The **image route** (Nano Banana Pro/2 or Seedream frames, animated in Remotion or by image-to-video) is documented in separate guides (learnwithhasan, michydev, Zelva's own toolset). It is closer to the painted Zelva look.

### Cited Findings
**A. "I Tried Making Viral Cartoon Shorts Using ONLY Claude" (sozai.app transcript; creator not named in the transcript)**
- [C] Only "Claude" is named, run "with the Claude subscription you already have" and "all runs on your own computer". It uses a pre-built template that "already comes with a bunch of sets", characters and sound. — [sozai transcript](https://sozai.app/transcript/tried-making-viral-cartoon-shorts-using-only-claude/)
- [C] Steps: (1) pick a topic and a length of 65 s ("if you make them longer they tend to do better"); (2) approve the script, then pick a voice ("we're going to use Christopher for this template. Or, you can just go ahead and upload your own recording"); (3) a storyboard gives "a full-on breakdown of exactly how each shot is going to look"; (4) Claude builds the scenes and checks the actual frames for errors such as floating props; (5) a low-detail preview playback; (6) fix (a floating cup); (7) export at 1080p, 1440p or 4K, which took about 2 minutes. — [sozai](https://sozai.app/transcript/tried-making-viral-cartoon-shorts-using-only-claude/)
- [C] Cost: about $0.61 and under 4 minutes up to the storyboard; $5.23 and about 9M tokens before export; **about $6 and about 10M tokens in total at API prices**. Time: about 13 minutes of generation and **about 27.5 minutes total**. — [sozai](https://sozai.app/transcript/tried-making-viral-cartoon-shorts-using-only-claude/)
- [C] Captions are one word at a time. The output is described as 3D scenes with constant camera movement. The reference channel had 31M views in about 2 weeks. Of 40 analysed shots, 22 passed 1M views and 7 passed 10M, at about $0.13 RPM. — [sozai](https://sozai.app/transcript/tried-making-viral-cartoon-shorts-using-only-claude/)
- [I] The "sets", 3D scenes, constant camera glides and local render match the mromidev `cartoon-3d-short` skill (below), so this video is very likely a run of that skill or a derivative of it.

**B. "How to Make Viral Animated Shorts Using Claude (Full Workflow)" by Mr omi, and the repo mromidev/claude-animated-shorts**
- [C] Claude analysed 20 reference shorts (about 18 minutes, more than 32,000 frames). It found a script structure of hook, escalating details, explanatory pivot and payoff. It also built contact sheets and tools to measure cuts, image shift, brightness, contrast and saturation, and found motion in about 65% of frames. — [youtubesummary](https://youtubesummary.com/summary/OtbLL6OBNE4)
- [C] Early tests ran in Blender. Production moved to three.js with Remotion rendering frame by frame, using free 3D assets, procedural textures and a custom edge-detection pass for ink outlines. **Seven specialist agents** (colour, outlines, lighting/shadows, textures, characters, depth/framing, motion), a sound agent and 4 revision agents each worked on their own project copy, and their changes were merged afterwards. — [youtubesummary](https://youtubesummary.com/summary/OtbLL6OBNE4)
- [C] Repo: a free MIT skill for 55-70 s vertical shorts with "2D characters in a 3D world", ink outlines, a painted town, lens blur, gliding cameras, a march score and SFX, "with no AI video generator". Pipeline: topic and facts → script → voice → shot plan in `story.ts` → stills → renders, with agents checking frames against the style reports. Final output is 2K with a mix. It needs Remotion + `@remotion/three`, Node, Python 3 and ffmpeg. Install to `~/.claude/skills/cartoon-3d-short/`, and set `REMOTION_TMP` to a big drive because `public/` (about 1.3 GB) is copied on every bundle. About 5.6k stars. — [GitHub](https://github.com/mromidev/claude-animated-shorts)
- [C] The repo gained about 2,200 stars in the first week of Nov 2026. It includes 7 measured style reports and a `STYLE_BIBLE.md`. Its sample short is "The Bridge That Fell for a Song" (67 s). Each 2K render pass takes "real minutes". The page does not document the TTS engine or captions. — [explainx.ai, 8 Nov 2026](https://explainx.ai/blog/claude-animated-shorts-remotion-threejs-agent-skill-github-trending-guide-2026)
- [C] A related bundle is fahniazz/claude-shorts-skills: a three.js + Remotion cartoon-3d-short skill plus word-synced green-screen captions, with "No AI video generator". — [GitHub](https://github.com/fahniazz/claude-shorts-skills)
- [C] An AI Fire guide (19 Nov 2026, paywalled) has 5 steps: install the free skill → first 3D animation → characters and scenes → refine → export. Its script formula is Paradox, Tension, Pivot, Twist, and it calls a "reusable character library and style guide" the "biggest time-saver". — [aifire](https://www.aifire.co/p/how-to-make-3d-animated-ai-youtube-shorts-with-claude-code)

**C. learnwithhasan, "How to Make Faceless YouTube Shorts With Claude Code" (30 Jul 2026)**
- [C] Repo hassancs91/claude-faceless-shorts-creator (MIT). Flow: a one-sentence brief → Claude writes a plan (hook, beat sheet, narration lines, word count) → you approve → Claude writes the animation code and renders test frames at phone size → Remotion renders → **ElevenLabs narration with per-word timings for captions** (default voice "Liam") → SFX mix → 1080x1920 mp4. **Gemini images** are used for image-based or collage tracks, and **fal.ai** video clips for a third track. — [learnwithhasan](https://learnwithhasan.com/guide/how-to-make-faceless-youtube-shorts-with-claude-code/)
- [C] Costs: Claude Pro about $20/month; ElevenLabs per character; Gemini and fal.ai usage-based, with fal the most expensive per second; Remotion free for teams of 3 or fewer. No per-video total is given. Shorts run 38-42 s and setup takes about 30 minutes. — [learnwithhasan](https://learnwithhasan.com/guide/how-to-make-faceless-youtube-shorts-with-claude-code/)

**D. Zelva Studio itself**
- [C] Zelva.tv says it works "with and without" AI, combining 3D, compositing and editing with AI generation. It lists **AI image: Midjourney, Seedream 5.5, ChatGPT, Nano Banana 2.1** and **AI video: ComfyUI, Seedance 2.5, MiniMax H3, Kling 4**, plus Cinema 4D, Blender, Premiere, After Effects and Photoshop. The founder, Andrea, has 15+ years in film and animation. — [Zelva About](https://zelva.tv/about)
- [I] The Zelva look (painted frames, warm cinematic light) is therefore most likely image-model stills plus I2V or AE compositing, not the three.js code route. I found no Zelva tutorial or breakdown.

**E. Other image-route references**
- [C] A Remotion + Nano Banana Pro pipeline made a 90 s video using a reference image to keep the face and clothes stable, with narration from Gemini TTS. — [note.com (Shirai)](https://note.com/o_ob/n/naf118dec6d9e?hl=en)
- [C] A LinkedIn-reported claymation-ad system: Claude plans a 9-shot storyboard and writes the script and VO, Nano Banana Pro makes every frame, and Kling 3.0 animates. — reported via [search summary of MindStudio/LinkedIn results](https://www.mindstudio.ai/blog/how-to-make-ai-short-film-under-200-claude-seedance) (secondary; I did not open the original post)

### Inferences
- [I] There are two distinct "Claude cartoon Shorts" schools. (1) The **code-3D school** (mromidev): cheap per video (only Claude tokens or a subscription), with a consistent look by construction, but a 3D-town look and not truly "painted". (2) The **image school** (Gemini/Nano Banana or Seedream + Remotion, optional I2V): closer to Zelva, with a per-image cost and the work of keeping characters consistent.

### Gaps
- The sozai creator's name, and the TTS engine behind the voice "Christopher", are not stated.
- I found no dedicated Zelva-style "painted stills + Claude" YouTube tutorial with a cost breakdown. Reddit and X threads did not surface in my searches.

## Q2. How do practitioners keep characters consistent across 15-30 shots?

### Takeaway
On the image route, the consensus method is a **locked reference set (about 5 identity images) plus a fixed text "character card"**, reused on every generation and never regenerated from text alone. The code route gets consistency for free because characters are reusable assets or code.

### Cited Findings
- [C] Nano Banana Pro accepts up to 14 reference images, but only about **5 carry character identity** (up to 6 for objects and 3 for style). Build a 5-image set in one session: a front neutral anchor, 3/4 left, 3/4 right, a face close-up and a full body. Paste wardrobe and lighting strings word for word into every prompt. Prompt by framing ("chest-up, subject on right third") rather than emotion adjectives. Common drift points are hair volume, jaw width and wardrobe. — [michydev, Aug 2026](https://www.michydev.com/nano-banana-pro-consistent-character-thumbnail-to-reel/)
- [C] learnwithhasan stores each character as **a reference image plus `character.json`** and "never regenerated from a text description". — [learnwithhasan](https://learnwithhasan.com/guide/how-to-make-faceless-youtube-shorts-with-claude-code/)
- [C] Storyboard guides recommend changing only the camera angle and framing between generations, and suggest 8-14 frames for 30-45 s. — [apiyi guide](https://help.apiyi.com/en/nano-banana-pro-ai-video-storyboard-character-consistency-guide-en.html), [search summary](https://www.michydev.com/nano-banana-pro-consistent-character-thumbnail-to-reel/)
- [C] Code route: characters are built once (Claude made several facial expressions; agents fixed proportions) and reused. — [youtubesummary](https://youtubesummary.com/summary/OtbLL6OBNE4); a "reusable character library and style guide" — [aifire](https://www.aifire.co/p/how-to-make-3d-animated-ai-youtube-shorts-with-claude-code)

### Inferences
- [I] For 15-30 shots, generate a character sheet first (turnaround plus 4-6 expressions), then feed it as reference to every shot. Have Claude keep a `characters.json` with a wardrobe and palette string per character, and run a QA pass in which Claude views each frame against the sheet and regenerates drifted ones. Budget about 1.3-1.5x the generations.
- [I] A local LoRA (SDXL) is the strongest consistency method on our own hardware, but it costs setup time. A reference-image API (Nano Banana) is faster to start.

### Gaps
- I found no source that measured drift rates across 20+ shots, and no IP-Adapter versus LoRA comparison for cartoon characters.

## Q3. How are still frames animated?

### Takeaway
There are three tiers: (1) **code camera moves** (Ken Burns push/pan, plus slow glides) in Remotion; (2) **2.5D parallax** from depth maps or layer separation (DepthFlow, Depth Anything V2, or three.js planes); (3) **image-to-video** (Kling 3.0/4, Seedance, Runway), with minimal motion and the still as the start frame. The viral Claude tutorials use tier 1/2-style glides in three.js. The Zelva-style toolset includes tier 3.

### Cited Findings
- [C] mromidev: "gliding cameras" that travel between moments rather than cut. The first version was too abrupt, so agents slowed the glides. Motion appears in about 65% of reference frames. — [youtubesummary](https://youtubesummary.com/summary/OtbLL6OBNE4), [GitHub](https://github.com/mromidev/claude-animated-shorts)
- [C] The I2V approach uses the 9:16 still as the **start frame**, with Kling for people plus camera moves and Runway for slow restrained face moves. Keep it to one camera move and one subject action, for example a slow push-in of about 20%. — [michydev](https://www.michydev.com/nano-banana-pro-consistent-character-thumbnail-to-reel/)
- [C] **DepthFlow** (open source, PyPI) turns an image into 2.5D parallax video, and a ComfyUI workflow uses a Depth Anything V2 model. Parallax-Maker uses depth plus segmentation plus inpainting to build layered "cards". The manual Live2D-style method splits layers and hand-paints the hidden areas. Depth models trained on photos are less reliable on anime-style art. — [DepthFlow GitHub](https://github.com/lloydjf/DepthFlow), [ComfyAI DepthFlow workflow](https://comfyai.run/download/workflow/Depthflow%20Example%20Workflow/1bd00017-36d5-9f4f-287b-01c3378e8b24), [Parallax-Maker](https://socket.dev/pypi/package/parallax-maker), [arXiv 2602.03749](https://arxiv.org/pdf/2602.03749)
- [C] In learnwithhasan's collage track, a camera moves across paper layers, and the default track is code-drawn layers on a timeline. — [learnwithhasan](https://learnwithhasan.com/guide/how-to-make-faceless-youtube-shorts-with-claude-code/)

### Inferences
- [I] For our three.js engine: put each still (or its separated layers: background, mid, character cut-out via background removal, foreground) on planes at different Z, or displace a single plane by a Depth Anything depth map. A slow dolly or orbit then gives parallax. Code-driven blinks and breathing are possible on a separated character layer: a sine scale of about 1% on the torso for breathing, and a swapped eyes-closed frame (generated as an edit of the same image) for blinks. No source documented the blink technique; it is my design.
- [I] Hybrid: use I2V only for 2-4 "hero" shots (hook, climax) and code parallax for the rest. This keeps cost down while adding life.

### Gaps
- I found no tutorial that does code-based blink/breath on AI stills in Remotion. I also found no Reddit thread comparing parallax against I2V on retention.

## Q4. Realistic cost per 60-90 s Short: image route vs pure code

### Takeaway
**Pure code:** about $6 in Claude API tokens per Short (sozai), or about $0 marginal on a Claude subscription, plus TTS. **Image route, stills only:** about $0.70-$4 for 20-30 frames including retries, plus TTS and Claude. **Adding I2V on every shot:** another $5-$10+ per Short with no retries; plan for $10-$20 once retries are included.

### Cited Findings
- [C] Pure-code Short (65 s): about $6 and about 10M tokens at API prices, about 27.5 minutes. — [sozai](https://sozai.app/transcript/tried-making-viral-cartoon-shorts-using-only-claude/)
- [C] Nano Banana Pro (Gemini 3 Pro Image), Google API: about **$0.134 per image at 1K/2K** and about $0.24 at 4K. Batch is half price ($0.067 / $0.12). Treat a $0.039 figure as old Nano Banana 2.5 Flash pricing. — [search summary citing Google docs and magichour](https://magichour.ai/blog/nano-banana-pro-pricing), [Google docs](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/gemini/3-pro-image)
- [C] Nano Banana 2 (Google, token-billed): about $0.067 at 1K, **$0.101 at 2K** and $0.151 at 4K. On fal, NB2 is $0.08 at 1K, Seedream 5.0 Lite **$0.035/image flat** and Seedream 5.0 Pro $0.0675 below 1536 px; Atlas Cloud claims $0.045. — [decrypt](https://decrypt.co/359700), [fal.ai comparison](https://fal.ai/learn/devs/seedream-5-0-pro-vs-nano-banana-2), [Atlas Cloud (promotional)](https://www.atlascloud.ai/blog/ai-updates/seedream-5-0-pro-price)
- [C] Kling I2V: 3.0 Standard about $0.071-0.084/s; 3.0 Pro about $0.096-0.112/s at 1080p; 4.0 about $0.157/s at 720p and $0.235/s at 1080p. Effective cost is total charges divided by approved seconds, because of retries. — [Atlas Cloud Kling](https://www.atlascloud.ai/blog/tips/kling-ai-api-pricing), [aimlapi Kling 4](https://aimlapi.com/models/klingai-video-v4-image-to-video), [Kling 4 calculator](https://www.atlascloud.ai/blog/tips/kling-4.0-video-cost-calculator)
- [C] Remotion is free for individuals and teams of 3 or fewer. — [learnwithhasan](https://learnwithhasan.com/guide/how-to-make-faceless-youtube-shorts-with-claude-code/)

### Inferences (worked estimates)
- [I] For 25 stills at 2K plus 40% retries (35 generations): NB Pro $4.69, NB Pro batch $2.35, NB2 $3.54, Seedream Lite $1.23.
- [I] I2V on 75 s of footage: Kling 3.0 Std $5.3-6.3, Kling 4 1080p $17.6, before retries. I2V on only 4 hero shots of 5 s each (20 s): Kling 3.0 Std about $1.4-1.7.
- [I] Claude: on a Max/Pro subscription the marginal cost is about $0 within limits. At API prices, assume $2-6 per Short, depending on how much agentic frame-QA loops run.
- [I] TTS: Chatterbox or Kokoro locally costs $0. ElevenLabs is billed per character (a 75 s script is about 1,000-1,200 characters), so it is small on any paid tier.
- [I] Totals per Short: **code route** about $0-6; **image + code parallax** about $1.5-5 plus Claude; **image + full I2V** about $8-25.

### Gaps
- ElevenLabs' exact per-character price in Nov 2026 was not retrieved. Kling 4 official pricing is flagged as unconfirmed by the calculator source.

## Q5. Fit with our setup (Claude Code, Remotion + three.js, Node/Python, RTX 4060 8 GB, cloud Linux, Chatterbox/Kokoro, ElevenLabs), and local image generation on a 4060

### Takeaway
Almost all of the pipeline fits our existing stack: Claude Code orchestration, Remotion + three.js render and parallax, local TTS with word timings, and code captions. The only external dependency is image generation. **SDXL (plus a character LoRA or IP-Adapter) runs on an RTX 4060 at about 12-22 s per 1024² image**, so 30 frames take about 10 minutes. Full Flux.1 Dev does not fit well. FP8 or GGUF Flux is slow and tight, and **FLUX.2 Klein 4B** is the suggested Flux-family option for 8 GB.

### Cited Findings
- [C] RTX 4060: SDXL takes about 15.9 s per image at 20 steps (1.72 it/s, ComfyUI discussion 2970); other sources say 14-22 s at 1024², and a Forge guide says about 12 s for SDXL and about 45 s for Flux FP8. SDXL needs about 7-8 GB at FP16, which is "tight with LoRAs + ControlNet". Full Flux.1 Dev does not fit; GGUF Q4 is "very tight at 1024x1024"; with Forge FP8, "do not expect to stack LoRAs". **FLUX.2 Klein 4B fits even at Q8_0.** — [search summary of computingforgeeks / localaimaster / bestgpuforai / willitrunai](https://localaimaster.com/gpu/best-ai-models-rtx-4060), [willitrunai](https://willitrunai.com/blog/image-generation-vram-guide-2026), [bestgpuforai](https://bestgpuforai.com/articles/best-gpu-for-forge-ui/)
- [C] The mromidev skill needs only Node, Python 3, ffmpeg and Remotion + `@remotion/three`, with no GPU model server. Renders take "real minutes" at 2K, and `REMOTION_TMP` should go on a big drive. — [explainx.ai](https://explainx.ai/blog/claude-animated-shorts-remotion-threejs-agent-skill-github-trending-guide-2026)
- [C] Word-synced captions come from TTS per-word timings (ElevenLabs in learnwithhasan). — [learnwithhasan](https://learnwithhasan.com/guide/how-to-make-faceless-youtube-shorts-with-claude-code/)

### Inferences: recommended pipeline for our setup
1. **Research and script (Claude Code, cloud or PC):** a true story with fact-check sources. Use the hook → escalation → pivot → payoff structure (mromidev) or Paradox/Tension/Pivot/Twist (AI Fire), at about 170-230 words for 60-90 s.
2. **Voice:** Chatterbox or Kokoro locally for drafts and cheap runs; ElevenLabs for finals. Get word timestamps from the ElevenLabs alignment API, or run WhisperX forced alignment on local TTS output (cloud container or 4060).
3. **Shot plan (`story.ts`/JSON):** 18-28 shots, each with duration from the audio, a camera move (push, pan, orbit, dolly), the characters present, the prompt, and the layer plan. This follows mromidev's "camera plan as data".
4. **Character bible:** a 5-image reference set per character plus a `characters.json` with fixed wardrobe, palette and lighting strings, and a global style string ("painted adult-cartoon, warm cinematic rim light, ...").
5. **Stills:** either (a) the API route, Nano Banana Pro/2 with the reference set (best identity lock, about $2-5 per Short), or Seedream 5 Lite for cheap backgrounds; or (b) the local route on the 4060, SDXL with a painted-style checkpoint plus a per-character LoRA (trained in the cloud or overnight) and/or IP-Adapter, at about $0 and about 10 minutes for 30 frames. LoRA training on 8 GB is unverified, so a cloud Linux GPU is safer for training.
6. **QA:** Claude views each frame (contact sheets) against the bible and regenerates drift and artefacts, as the mromidev and sozai frame checks do.
7. **Layering:** background removal for the character layer, plus Depth Anything V2 (on the 4060 or CPU in the cloud) for depth or layer split; inpaint the plates where needed.
8. **Animation in Remotion + three.js:** layered planes or depth-displaced planes with slow glides (Ken Burns plus parallax); code-based breathing and blinks on character layers; optional Kling 3.0 Std I2V for 2-4 hero shots, about $1.5-2.
9. **Captions:** bold yellow, word by word, from timestamps (Remotion component), plus SFX and music mix with ducking (mromidev `templates/audio/`).
10. **Render:** a 1080x1920 mp4 at 30 fps, rendered on the PC or in cloud containers (CPU render is fine; no GPU needed for Remotion).
- [I] Option: start by installing mromidev `cartoon-3d-short` as a working baseline for agents, QA and audio, then swap its 3D-town scene stage for image-plane parallax to get the painted look.

### Gaps
- I found no measured data on IP-Adapter inference or SDXL LoRA training on an 8 GB 4060. Most 4060 timings are secondary or estimated.
- I found no source on local I2V (for example Wan) on 8 GB, so it is not assessed.
