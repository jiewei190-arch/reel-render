# Viral "Claude drew every frame" cartoon Shorts trend (Nov 2026): sources and prompt

Research date: 2026-11-29. "Confirmed" means I fetched the page and read the wording myself. "Snippet" means I saw only a search-engine title or snippet; the page could not be fetched (X returns HTTP 402 or 451 to the fetch tool, and the Higgsfield and YouTube pages returned only metadata). "Likely" means an inference.

## 1. The "TOON" prompt from @sebastianhardy_ (Instagram): has it been reposted?

### Takeaway
I found no copy of Sebastian Hardy's "TOON" comment-to-DM prompt anywhere public. Searches for his name and handle, "comment TOON", and the carousel wording returned nothing. His carousel appears to repackage an existing open-source Claude skill workflow (mromidev/claude-animated-shorts, "cartoon-3d-short", or a fork of it) rather than an original prompt. That conclusion is an inference.

### Cited Findings
- **Searches for him: no results.** Searches for "sebastianhardy_ TOON prompt Claude cartoon" and "Sebastian Hardy" with AI marketing, Instagram and Claude returned no page that mentions the person or the handle. — [search results incl. gptprompts.ai](https://gptprompts.ai/toon-prompt-generator)
- **Closest "TOON"-named artifact (confirmed): "Maven Toon".** This is a Claude skill on GitHub by a different creator, "Maven" (Instagram @maven.iqq, YouTube maveniqq). What the page shows:
  - It writes and renders vertical 2D cartoon Shorts: "round-headed ink characters", parallax backgrounds and word-timed captions.
  - It runs in the **Claude app** with "Code execution and file creation" and "Use internet while making files" turned on. It also runs on a local CPU.
  - The engine is credited as "based on toon2d-shorts (MIT)".
  - The prompt text is in a PROMPTS.md file whose contents were not shown. The page says to type "continue" if the run stops before DONE.
  - It never mentions "comment TOON" or Sebastian Hardy.
  — [github.com/yousefbaritam123-lab/-](https://github.com/yousefbaritam123-lab/-)
- **Other copy-paste prompt pages for Claude cartoons (snippet).** A YouTube video titled "Can't Draw? Make a Cartoon With Claude AI Tonight (Free Prompt)", and an X post by @free_ai_guides, "How to make a cartoon explainer video with Claude". Neither is tied to Hardy. — [YouTube](https://www.youtube.com/watch?v=xZ88oatrXcI); [X @free_ai_guides](https://x.com/free_ai_guides/status/2107886470421750022)

### Inferences
- His wording ("Claude writes the story, designs the cast and draws every frame in code"; "no animator, no AI video tool") closely matches the README language of the mromidev skill and its forks (see section 4). Likely he hands out one of those skills, or a single-prompt wrapper around one, in DMs.
- "TOON" is probably just his ManyChat trigger keyword, not the name of a prompt that circulates elsewhere.

### Gaps
- Not found: the actual DM content, and any repost of it on Threads, Gumroad, Notion, Medium, LinkedIn or Reddit. The carousel's own caption could not be fetched.
- His claimed figures are unverified: "12 Shorts in under two weeks, 8.5M views"; 1.4M views on X; 14,800 saves. No source I found mentions the 8.5M figure.

## 2. The original X post with about 1.4M views (90-second cartoon, Skidmore "town bully" story)

### Takeaway
I could not identify the specific 1.4M-view X post or who made the Skidmore cartoon. The story itself is the real 1981 Ken Rex McElroy case in Skidmore, Missouri. True-crime and true-story cartoon Shorts like this are the format of the YouTube channel **RicksClips (@RicksClips3000)**, which a whole set of Claude skills copies. That makes the town-bully clip most likely a RicksClips-style Short made with one of those skills. This is an inference.

### Cited Findings
- **The real story (confirmed in search results).**
  - McElroy was Skidmore's "town bully" for decades.
  - He shot and wounded Ernest "Bo" Bowenkamp, the 70-year-old owner of the town grocery. This matches the "old shopkeeper" in the cartoon.
  - He was shot dead in broad daylight on July 10, 1981, and no one was convicted.
  — [historicmysteries.com](https://www.historicmysteries.com/major-crimes/ken-mcelroy-skidmore-missouri/10370/); [Inside Edition](https://www.insideedition.com/the-unsolved-murder-of-missouri-town-bully-ken-rex-mcelroy-no-one-saw-a-thing-54856)
- **RicksClips and the skills that copy it.**
  - A Higgsfield blog by @sanjii, "How to Make Viral Animated Shorts in Claude (Full Workflow)", credits @ricksclips3000 with Shorts of "20 million views, another 14 million, another 8 million, all in a single week" and "more than 200 million views in the last 30 days" (snippet). Its workflow is to upload `ricksclips-short-style.skill` under **Customize → Skills** in the Claude app. These are promotional numbers that I could not verify. — [Higgsfield @sanjii](https://higgsfield.ai/@sanjii/blogs/how-to-make-viral-animated-shorts-in-claude-full-workflow)
  - YouTube tutorials exist: "How to Make Viral Animated Shorts Like Ricks Clips Using Claude (Full Workflow)", plus a second version (snippet). — [YouTube _SSuuKSix5k](https://www.youtube.com/watch?v=_SSuuKSix5k); [YouTube _pFctgVLIEI](https://www.youtube.com/watch?v=_pFctgVLIEI)
- **Earlier viral "Claude drew every frame" posts on X (snippet titles).** The exact phrasing seems to come from Kevin Ngo (@kevin_t_ngo):
  - "Claude Opus 5 drew every frame of this animation using JavaScript. The life of a fruit fly." (reported at about 1.1M views). — [X](https://x.com/kevin_t_ngo/status/2099858454043349342)
  - "Claude Opus 5.5 drew every frame of this animation in JavaScript. Everyone in town sends Claude their requests, but one girl sends a question instead: 'What do you love?'" (569.8K views in one snippet; another summary said 1.8M). — [X](https://x.com/kevin_t_ngo/status/2102437977435893771)
  - These posts appear to date from around the Opus 5.5 launch (about late September 2026), not November.
- **Others reusing the phrase (snippet).**
  - @higgsfield_ai: "Claude Opus 5.5 drew every frame of this animation using JavaScript. It ends where it began." — [X](https://x.com/higgsfield_ai/status/2102588645937176625)
  - @vladdubchak_x: "Every frame and every sound in this cartoon is pure code Claude Opus 5.5 wrote from a single prompt (see comment)". — [X](https://x.com/vladdubchak_x/status/2102787071693758947)
  - @chetaslua: "Drew every frame of this animation using JS. The life of a Human. Two Prompts: literally 4 lines. Time: 2 Hours. Tokens: 27 Million. Thinking Effort: Max". — [X](https://x.com/chetaslua/status/2109244702235275680)
  - @EricBuess posted a roundup that credits several creators. — [X](https://x.com/EricBuess/status/2103226548413182366)
- **Revid's ranked "wall" of Opus 5.5 motion-graphics posts (confirmed, page read Nov 27, 2026).** It lists about 50 creators and view counts. For example:
  - @stephanlivera, "The showreel that started it", 1.7M
  - @donaldjewkes, "One prompt, twelve hours: an illustrated AI timeline", 3.4M
  - @rexan_wong, "How the one-prompt videos are really made", 551k

  It contains no town-bully, beach-rescue or Zerodha cartoon. — [revid.ai/claude-motion-graphics](https://www.revid.ai/claude-motion-graphics)

### Inferences
- Hardy's slide 01 (1.4M views on X, 14,800 saves) is probably a repost or screenshot of a RicksClips-style cartoon, possibly from a third-party account and not the creator's. The trend's November wave looks centred on true-story 3D cartoon Shorts (RicksClips style). It is distinct from the September wave of "drew every frame" motion graphics.

### Gaps
- The poster, URL and follow-up thread of the 1.4M-view town-bully cartoon remain unknown. X content could not be fetched, and I found no indexed text mentioning the Skidmore cartoon.

## 3. Who made the "Opus 5.5 run" beach-rescue cartoon and the Zerodha / Nithin Kamath founder-story cartoon?

### Takeaway
I could not identify either one.

### Cited Findings
- **Beach-rescue searches** turned up only unrelated items: a Claude-co-authored lifeguard stage in a game, and a code-generated Three.js Miami Beach scene. Neither is a story cartoon. — [GitHub Pixel-Fighter PR #81](https://github.com/vonduzenstudios-create/Pixel-Fighter/pull/81)
- **Zerodha searches** found Kamath inviting traders to show off Kite apps built with Claude Code and Codex. That is not a cartoon. — [NewsBytes](https://www.newsbytesapp.com/news/science/zerodha-founder-nithin-kamath-invites-traders-to-showcase-kite-apps/tldr)
- **A generic Short** titled "Claude Made This Cartoon in 90 Seconds" exists, but I could not see who made it or what it shows. — [YouTube Short](https://www.youtube.com/shorts/K-2tEivLFqE)

### Gaps
- Both creators are unknown. They may be Instagram or X reposts without indexed text.

## 4. Known prompt names and skills, and which Claude surface they use

### Takeaway
The dominant open-source origin is **mromidev/claude-animated-shorts**. It installs as a **Claude Code** skill named **`cartoon-3d-short`** and renders with three.js inside Remotion on the user's own PC. Many forks exist, including a 3D "RicksClips style" fork. Other lineages exist too, and they run on Claude Code, the Claude app with code execution, or HyperFrames. None of them uses the API directly or Claude Design.

### Cited Findings
- **mromidev/claude-animated-shorts (confirmed).**
  - It is described as a "Free Claude skill: viral animated story shorts (2D characters in a 3D world) with three.js + Remotion". Output is 55–70 second vertical shorts.
  - Install it to `~/.claude/skills/cartoon-3d-short/` and use it "In Claude Code" with the prompt: **"Use the cartoon short skill and make a short about …"**.
  - Pipeline: topic and facts → script → voice → shot plan in `story.ts` → stills → renders. It is "rendered with three.js inside Remotion on your own PC, with no AI video generator."
  - It needs Node, Python 3 and ffmpeg.
  - The repo has about 5.6k stars and 1.1k forks, under an MIT licence. Its example is a 67-second short about the 1831 Broughton bridge.
  - It credits a video, "How to Make Viral Animated Shorts Using Claude (Full Workflow)", as the source of the skill.
  - No date is visible on the page.
  — [GitHub](https://github.com/mromidev/claude-animated-shorts)
- **X promotion by @RoundtableSpace / 0xMarioNawfal (snippet).** "Animated story shorts are all over TikTok and Reels. This free Claude skill makes them on your own PC. You give it a topic. It writes the script, plans the shots and renders a 55-70 second vertical short: 2D characters in a colorful 3D world, painted town, gliding camera, musi…" — [X](https://x.com/RoundtableSpace/status/2117236532482396349)
- **thuann-vn/claude-3d-animated-shorts (confirmed).**
  - A fork of mromidev that moves the workflow to rigged 3D characters "in the RicksClips style — white-headed cartoon people with deadpan faces". It says it is not affiliated with the channel.
  - Prompt, used in Claude Code: "Use the 3D animated shorts skill and make a 40 s short about …".
  - It renders with three.js and a headless Chrome script (`render.cjs`) to MP4.
  - Other forks of the same skill exist: AahishAbbani, robbyrahmana, and ricksclips repos.
  — [GitHub thuann-vn](https://github.com/thuann-vn/claude-3d-animated-shorts); [GitHub robbyrahmana](https://github.com/robbyrahmana/claude-animated-shorts)
- **JohnHeibel/ClaudeAnimationBase (confirmed via AlphaSignal, Sep 24, 2026).**
  - A p5.js + p5.brush kit with the "Clawd" character, built with Claude Code and Opus 5.5 at xhigh reasoning.
  - Prompt: "Read `ANIMATION_GUIDE.md`, then make a 15-second video of Clawd trying to catch a butterfly." The demo was "one-shot in 25 minutes".
  — [AlphaSignal](https://alphasignal.ai/news/claudeanimationbase-turns-a-single-prompt-into-hand-painted-mp4-cartoons); [explainx.ai](https://explainx.ai/blog/how-opus-5-5-viral-videos-are-made-code-not-diffusion-2026)
- **famfamfam/code-cartoon (snippet).** "Claude Code skill that makes animated videos by writing code … Every frame is drawn by a program (canvas, three.js) and rendered to MP4 on your machine — no AI video models." — [GitHub](https://github.com/famfamfam/code-cartoon)
- **The `/animate` skill guide by Guilherme Paulino (@guipaulinooo) (confirmed).**
  - It runs in Claude Code (the Code tab or a terminal) with Opus 5.5 at High effort, and uses HeyGen's open-source HyperFrames.
  - It is a paid or promotional guide.
  — [claude-animate-guide.vercel.app](https://claude-animate-guide.vercel.app/)
- **Higgsfield variant (snippet).**
  - A RicksClips-style skill uploaded through Claude app **Customize → Skills**. — [Higgsfield @sanjii](https://higgsfield.ai/@sanjii/blogs/how-to-make-viral-animated-shorts-in-claude-full-workflow)
  - A separate Higgsfield post: "Claude Fable 5.2 Made a 3-Minute Cartoon in Code. Copy the Prompts". — [Higgsfield](https://higgsfield.ai/@higgsfield.studio/blogs/from-code-to-cartoon-how-claude-built-a-3-minute-film)

### Inferences
- "One prompt" in the trend in practice means a single trigger sentence on top of a long `SKILL.md`. The work runs as an agentic session in Claude Code or the Claude app with code execution, which writes and renders the code. It is not a single chat message, and artifacts are not used. "Free" refers to the open-source skill, but running it still needs a Claude plan that includes Claude Code or code execution.

### Gaps
- When mromidev's repo was created, and who made the "Full Workflow" video it credits, are not visible.

## 5. Zelva Studio (youtube.com/@zelvastudio, zelva.tv, TikTok @tinycactuss): owner statements about tools

### Takeaway
The owner, Andrea, describes herself as a filmmaker and animator who uses traditional software plus AI video and image tools. The site does not mention Claude or code-drawn animation.

### Cited Findings
- **About page quotes (confirmed):** "15+ years in film and animation." "I wasn't going to let AI take my job, so now we work together. I still create with and without it." "Give us a script and we'll bring it to life." — [zelva.tv/about](https://zelva.tv/about)
- **Tools listed (confirmed):**
  - Film and animation: Cinema 4D, Blender, Premiere, After Effects, Photoshop, Illustrator
  - AI video: ComfyUI, Seedance 2.5, MiniMax H3, Kling 4, "New models as they land"
  - AI image: Midjourney, Seedream 5.5, ChatGPT, Nano Banana 2.1

  Claude is not listed. — [zelva.tv/about](https://zelva.tv/about)
- **Tiny Cactuss:** The Work page lists "Tiny Cactuss" as a TikTok account (@tinycactuss) with about 40K followers (snippet). — [zelva.tv/work](https://zelva.tv/work)
- **YouTube channel:** @ZelvaStudio describes its creator as a filmmaker and animator by trade, with the contact hello@zelva.tv (snippet). — [YouTube @ZelvaStudio](https://www.youtube.com/@ZelvaStudio/shorts)

### Inferences
- Zelva's cartoons are likely made with Blender, Cinema 4D and AI video models, not Claude-written code. If Hardy's carousel uses Zelva clips, those clips are probably not examples of the Claude "drew every frame" method.

### Gaps
- I found no statement by the Zelva owner specifically about the Shorts in question.
