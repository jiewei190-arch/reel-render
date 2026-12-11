# Kits and tech behind "Claude-made" cartoon story Shorts (late Nov 2026)

Method: both repos were cloned read-only (`git clone --depth 1`) into the scratchpad `kits/` folder and their README, SKILL.md/guide, source files and images were read. None of their code was run. Repo URLs: https://github.com/mromidev/claude-animated-shorts and https://github.com/JohnHeibel/ClaudeAnimationBase. Labels: **[C]** means confirmed by reading code or docs, **[I]** means inferred.

## Q1. mromidev/claude-animated-shorts (skill `cartoon-3d-short`): how are the characters and backgrounds made, what does SKILL.md say, and what does the output look like?

### Takeaway
Everything is drawn by code. Characters are Canvas2D vector drawings made with a custom `Pen` API and placed on camera-facing billboard cards. Ground and building textures are procedural Canvas2D "painted" textures. Some props are free Kenney CC0 low-poly `.glb` models, recoloured. All of it is rendered with three.js inside Remotion. The kit uses no image model and no video model. The look is flat "bean-head" stick-limb cartoon characters in a toon-shaded 3D town, the opposite of painted, detailed, wrinkled faces.

### Cited Findings
- README claim, quoted exactly: "Everything is rendered with three.js inside Remotion on your own PC, with no AI video generator." The README credits the video "How to Make Viral Animated Shorts Using Claude (Full Workflow)" **[C]** — [README](https://github.com/mromidev/claude-animated-shorts)
- The README never mentions an image model. A grep of `templates/` for openai, gemini, fal, replicate, imagen, flux, midjourney and stable found no hits. The only external asset loads are Kenney models: `loader.loadAsync(staticFile(\`bridge/kenney/${n}.glb\`))` in `world.ts` line 24 **[C]** — [repo templates/bridge/world.ts](https://github.com/mromidev/claude-animated-shorts)
- Characters: the header of `toon.ts` reads "Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas ... superellipse heads ..., bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline ..., deadpan lidded eyes, no blush, no catchlights. Design space 600 x 1000 units". Outfits are hex colour objects (e.g. `KID: { jacket: "#f08a2c", ... }`), and faces come from `faceFront`/`faceSide` functions **[C]** — [toon.ts](https://github.com/mromidev/claude-animated-shorts)
- Backgrounds: the header of `paint.ts` reads "Hand-painted look textures drawn on canvases (cached): grass, cobbles, stone courses, deck planks, water, river bed, roof tiles, bricks, plaster facades with windows/doors/timber frames". SKILL.md describes the file as "`paint.ts`: HD Canvas2D painted textures" and "`build.ts`: town, houses and Kenney CC0 kit props, recoloured" **[C]** — [SKILL.md](https://github.com/mromidev/claude-animated-shorts)
- SKILL.md step by step **[C]** — [SKILL.md](https://github.com/mromidev/claude-animated-shorts):
  1. Topic and facts.
  2. Script at ~3.7 words/s for 55-70 s, following the beat formula hook / setting / action / snap / "Luckily…Unluckily" / analogy / consequence / callback.
  3. Voice: "Record or generate `voice.wav`", then make word timings in `words.json` with any speech-to-text tool.
  4. Shot plan in `story.ts` (SHOTS, XFADE, CAMS, KICKS, DOF, FOREGROUND), with "Every visual reaction lands 0-3 frames before its word".
  5. World (lights/shade/build/paint/world.ts).
  6. Characters (toon/cast/cardshade.ts).
  7. Post: ink → lens blur → bloom → tone map → grade.
  8. Sound: an event table, synthesized SFX, and an original score made in Python.
  9. Look checks: stills and side-by-side sheets against reference frames, judged by an "Opus max verifier".
  10. Final render: `npx remotion render ... --scale 1.3333` for 1440x2560 output, then the QA script.
  11. Deliver.
- The skill's user rules include "No captions or labels in the video." It is not built for Zelva-style yellow word captions **[C]** — [SKILL.md](https://github.com/mromidev/claude-animated-shorts)
- Look targets in SKILL.md: "bean heads h/w .94, plum ink #241726 ... no blush, 14 expressions; adults 3.5 head-heights", "Stick limbs about 0.055 of head width, ink-dot hands", "No blush or eye highlights". Camera: "smootherstep glides 18-40 f, every hold creeps ... flip kicks ... 4-4.6° rolls" **[C]** — [SKILL.md](https://github.com/mromidev/claude-animated-shorts)
- After four verifier rounds the self-reported quality scores are "colour day 7, golden 5-6, lighting 5-6, ink 6, textures 5-6, characters 7, depth 6-7, composition 6-7" (out of 10) **[C]** — [SKILL.md](https://github.com/mromidev/claude-animated-shorts)
- Sample output: the repo contains no rendered video of its own. It ships 38 reference frames and 20 contact sheets from a privately studied channel. SKILL.md says "The style reference is a channel studied privately ... Never say the channel's name." Viewing `references/sheets/short01_sheet.jpg` shows a ship story drawn as white bean-head characters with dot eyes in a glossy, saturated toon-3D world, with small white per-word captions. That is the target style, not the kit's own output **[C, by viewing the image]** — [references/](https://github.com/mromidev/claude-animated-shorts)
- explainx.ai (Nov 8 2026) reports the repo "gained about 2,200 GitHub stars in the first week of November 2026". It also says "the scene graph is hand-authored TypeScript" and that the repo is "not a model release and not a hosted video API" — [explainx.ai](https://explainx.ai/blog/claude-animated-shorts-remotion-threejs-agent-skill-github-trending-guide-2026)

### Inferences
- [I] "Claude made it" here means Claude wrote TypeScript that draws the characters and builds the world. A Canvas2D `Pen` built from primitive curves cannot produce painterly skin, wrinkles, tear-streaked faces or a photoreal brass helmet at Zelva's level. The kit's own design rules forbid detail ("no blush, no catchlights", stick limbs).
- [I] The voice is not covered by the kit ("record or generate"), so users bring their own TTS such as ElevenLabs.

### Gaps
- I did not watch the YouTube workflow video credited in the README. The finished "Bridge" short itself is not in the repo.

## Q2. JohnHeibel/ClaudeAnimationBase (p5.js + p5.brush): the same questions

### Takeaway
This kit is also fully code-drawn. Claude writes p5.js scene code, and p5.brush adds watercolour washes, hatching and "boiling" ink lines. The output looks like a hand-painted children's cartoon: a blocky orange mascot ("Clawd") with slit eyes on cream paper. The guide explicitly bans 3D projection and text. The kit uses no image model and produces nothing near detailed adult-cartoon faces.

### Cited Findings
- README: "a small starter kit with code, instructions and assets for animating a character in p5.js and p5.brush with Claude Opus 5.5 ... All test videos were generated with Opus 5.5 on xhigh reasoning in Claude Code." It also says the kit is based on the music video "I'm Upping My P(doom)" **[C]** — [README](https://github.com/JohnHeibel/ClaudeAnimationBase)
- Dependencies are only `p5`, `p5.brush` and `puppeteer-core` (from package.json). `render.mjs` drives headless Chrome and ffmpeg to an MP4. A grep found no image-generation APIs **[C]** — [package.json](https://github.com/JohnHeibel/ClaudeAnimationBase)
- ANIMATION_GUIDE.md rules, quoted exactly:
  - "Paint everything with p5.brush through `paint()` and `inkLine()`. Characters get flat `wash` colour plus an ink outline. Backgrounds get soft watercolour `fill` shapes."
  - "Never use plain p5 shapes ... they look like 2000s Flash."
  - "The linework boils ... reseeded 12 times a second."
  - "Everything is flat 2D. Never project 3D."
  - "No text ... no captions, no titles, no labels."
  
  **[C]** — [ANIMATION_GUIDE.md](https://github.com/JohnHeibel/ClaudeAnimationBase)
- Guide workflow: write a storyboard in STORYBOARD.md with a logline, world, motif, arc and per-shot "reads" with timings, then build shot by shot, render contact sheets to self-check, and output `out/video.mp4`. It also lists animation principles (anticipation, squash, arcs, overlap) and "transitions always" **[C]** — [ANIMATION_GUIDE.md](https://github.com/JohnHeibel/ClaudeAnimationBase)
- `core.js` comment: "One call = one painted shape: optional flat wash, optional watercolor fill, optional hatch, optional ink outline." Hatching exists, but only as a fill style on code-defined polygons **[C]** — [src/core.js](https://github.com/JohnHeibel/ClaudeAnimationBase)
- Output look: `docs/emotions.jpg` shows 31 emotions of Clawd, a 10×6-unit orange box with four stubby legs, slit or dot eyes, watercolour texture and emotes such as hearts, a "!" and a bulb. The `clawd.js` header reads "The silhouette is blocky: a 10×6 body, four stubby legs, two little arm nubs and two slit eyes" **[C, by viewing the image]** — [docs/emotions.jpg](https://github.com/JohnHeibel/ClaudeAnimationBase)
- Render speed: "Without a dedicated GPU, p5.brush's watercolour fills make render times fairly slow, measured in seconds per frame" **[C]** — [README](https://github.com/JohnHeibel/ClaudeAnimationBase)
- AlphaSignal describes it as an "open-source kit for making hand-painted cartoons by prompting Claude Opus 5.5 to write p5.js code", MIT-licensed — [alphasignal.ai](https://alphasignal.ai/news/claudeanimationbase-turns-a-single-prompt-into-hand-painted-mp4-cartoons)

### Inferences
- [I] This kit gives a genuinely "Claude drew every frame" texture (brush, hatch, boil), but its complexity ceiling is mascot-level shapes. A wrinkled old man with a long white beard or a crying boy with a revolver would come out as simplified watercolour shapes, not Zelva-grade illustration.

### Gaps
- I found no public gallery of user-made outputs beyond the repo's docs images.

## Q3. Other repos or skills that explicitly reproduce "Claude drew every frame" story Shorts

### Takeaway
I found no public repo that explicitly targets the Zelva Studio look or the phrase "Claude drew every frame". The trending ecosystem is mromidev's skill plus forks and adjacent skills, and none of them showed evidence of producing painted, detailed adult-cartoon frames.

### Cited Findings
- `shorts-animados-claude` (luispablovillasenor-afk) is a Spanish fork "based on the free claude-animated-shorts skill by Mr omi" — [skillsllm.com](https://skillsllm.com/skill/shorts-animados-claude)
- Other listings turned up by the search: neur0map/clawvid, hassancs91/claude-faceless-shorts-creator, the Higgsfield "stickman cartoon" skill and the muapi youtube-shorts skill (generative-media skills that call external models) — [search listing: openskillindex](https://openskillindex.com/skills/neur0map-clawvid-clawvid), [learnwithhasan](https://learnwithhasan.com/guide/how-to-make-faceless-youtube-shorts-with-claude-code/), [higgsfield.ai](https://higgsfield.ai/skills/stickman-cartoon), [claudemarketplaces](https://claudemarketplaces.com/skills/samuraigpt/generative-media-skills/muapi-youtube-shorts)
- The transcript of the YouTube video "I Tried Making Viral Cartoon Shorts Using ONLY Claude" describes a 3D template pipeline ("remember by the way this is a 3d scene"; the template "already comes with a bunch of sets") modelled on "a channel making little 3D cartoon stories". It does not name an image model — [sozai.app transcript](https://sozai.app/transcript/tried-making-viral-cartoon-shorts-using-only-claude/)
- A search for "Zelva Studio" plus Claude returned nothing relevant. A search for "Claude drew every frame" returned no matching short — [search results; no source]

### Inferences
- [I] The three "Claude cartoon" lineages in public kits are: (a) 3D toon worlds with bean-head cards (mromidev, modelled on a specific channel's look), (b) p5.brush watercolour mascots (Heibel), and (c) skills that wrap external image or video generators (Higgsfield, muapi). Only (c) can yield painted, detailed faces.

### Gaps
- GitHub code search was not run directly, because the GitHub MCP connector failed to connect. A repo published days ago could be missed.
- I did not inspect clawvid's or the faceless-shorts repos' code.

## Q4. Can Claude (Opus 5.5 era) output images natively, or through Claude Design or artifacts?

### Takeaway
No. As of late 2026 Anthropic has shipped no image-generation model. Claude produces visuals only as code: SVG, HTML/canvas, inline charts and diagrams, and Claude Design prototypes. Raster illustration requires an external model connected through MCP or the API.

### Cited Findings
- Anthropic's own blog (Nate Parrott, Jul 24 2026), quoted exactly: "Claude Design doesn't have an image model and isn't built for image generation, so it's a poor fit for logo design" — [claude.com blog](https://claude.com/blog/how-the-product-designer-who-built-claude-design-uses-it-to-explore-ideas-before-building-them)
- The Claude Design launch (Apr 17 2026, Anthropic Labs, Opus 4.7) describes code-powered output: "Anyone can build code-powered prototypes with voice, video, shaders, 3D and built-in AI". Exports are "standalone HTML files". Images appear only as uploaded inputs — [anthropic.com](https://www.anthropic.com/news/claude-design-anthropic-labs)
- Since March 2026, Claude can "create custom charts, diagrams and other visualizations in-line", built from HTML/SVG — [eWeek](https://www.eweek.com/news/anthropic-claude-ai-interactive-visualizations-chat/) (secondary)
- Image generation through Claude goes through MCP connectors to third-party models with separate billing — [overchat.ai](https://overchat.ai/ai-hub/can-claude-ai-generate-images) (secondary)

### Inferences
- [I] Any Short credited as "made with Claude" that shows painterly raster faces almost certainly used an external image model (GPT Image, Nano Banana/Gemini, Flux, Midjourney, etc.) for the frames, with Claude as script writer, orchestrator and Remotion coder. Alternatively, "made with Claude" refers only to the code and edit layer.

### Gaps
- I did not verify whether any Anthropic image feature shipped between Oct and Nov 2026 beyond these sources. No primary announcement was found.

## Q5. Which approach can realistically produce Zelva-style painted faces?

### Takeaway
An image model plus a code-based animation layer. Code-drawn kits top out at flat or mascot characters. The workable pipeline:
1. Claude writes the script and shot prompts.
2. An image model renders consistent painted keyframes: the old man with the white beard and glowing coin bag, the crying boy with the revolver, the brass diving helmet.
3. Remotion or ffmpeg add Ken Burns or parallax camera moves, bold yellow per-word captions from word timings, title cards such as "NO MERCY", music and SFX.

The voice comes from TTS.

### Cited Findings
- mromidev's own target spec bans the needed detail ("No blush or eye highlights", stick limbs, bean heads), and its verifier scores top out around 5-7/10 against a much simpler reference style — [SKILL.md](https://github.com/mromidev/claude-animated-shorts)
- Heibel's kit forbids 3D and text and is built around simple shapes painted with p5.brush — [ANIMATION_GUIDE.md](https://github.com/JohnHeibel/ClaudeAnimationBase)
- Claude has no image model, so painterly raster frames need an external generator — [claude.com blog](https://claude.com/blog/how-the-product-designer-who-built-claude-design-uses-it-to-explore-ideas-before-building-them)

### Inferences
- [I] What each kit can still contribute:
  - mromidev: script beat formula, word-locked timing (reactions 0-3 f before the word), camera grammar (creeping push-ins, impact kicks, rolls), the synthesized audio mix, and the QA script.
  - Heibel: the storyboard "reads" discipline.
- [I] For a Zelva clone, replace the frame source with image-model stills (2-4 per beat, held character references for consistency). In Remotion, animate them with slow push-ins or pans, light parallax from layer separation, flash cuts and shake. Add yellow bold captions synced to `words.json`. Neither kit includes captions; both ban them by default.
- [I] Code-drawn could only approximate the look at a much lower level of detail (SVG/canvas with hatching). Detailed faces, tears and metallic props are realistically out of reach without an image model.

### Gaps
- I did not analyse Zelva Studio frames directly in this task; the look description comes from the assignment. No source found discloses Zelva's actual toolchain.
