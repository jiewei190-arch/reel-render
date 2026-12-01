# HANDOFF: the 5-channel YouTube studio (state as of Nov 30, 2026)

Read this first. It replaces the chat history of the MAIN session. It holds no passwords, keys or tokens. The owner pastes keys into `bot/.env` on the PC himself.
(The older `HANDOFF.md` is a different, earlier project: howitreallyworkstudio. Leave it alone.)
Companion docs: `CHANNELS.md` (channel table + pipeline), `reports/Viral Claude cartoon Shorts method.md` (cartoon research).

## 1. Who does what

| Session | Where | Role |
|---|---|---|
| **MAIN** | cloud, branch `claude/beautiful-hypatia-0w2o96` | plans, writes scripts and briefs, reviews videos, spawns cloud builders, relays to Creator, reports to the owner |
| **Creator** ("Reel creator") | the owner's Windows PC (RTX 4060, 32 GB), session `session_01D7r6b7vCmyhxxtdAqZ5VX2` | GPU renders, ElevenLabs voicing, YouTube Studio uploads/scheduling in Chrome, local tools |
| **Cloud builders** | fresh `create_session` sessions on `jiewei190-arch/reel-render` | build Justin clips Shorts end to end (Toon 3D + free Chatterbox voice), push to `justinclips/<slug>` |

- Creator only acts on spend, installs, uploads and scheduling **after the owner types OK in Creator's own chat**. MAIN cannot approve on the owner's behalf. Tell the owner the exact sentence to type.
- MAIN talks to Creator with `send_message` (`priority: now` for urgent). Creator replies arrive as cross-session messages.
- Cloud builders report by pushing a branch with `STATUS.md` whose first line is `STATE: ready`. Check with `git ls-remote` / `git fetch`, then verify `video.sha256`.
- MAIN's own scheduled check-ins (`send_later`) have been failing with ACCESS_DENIED. Don't rely on them; check when the owner asks "any update?".
- When a cloud builder finishes, archive it (`archive_session`). One old session ("Block Money toolkit") can only be archived by the owner from a trusted device.

## 2. Standing rules (owner)

- **No posting without the owner's OK.** Uploads are scheduled, never published immediately. Verify the channel name/ID on the Studio page. Use pickers only for scheduling, and reload after 60 s to verify.
- No tags or hashtags. Made for kids: No. Altered/synthetic: No on YouTube for our code-drawn cartoons. Painted AI-image videos (Zelva-style) are pending the owner's call; MAIN proposed Yes.
- Descriptions: the video's line + Sources + "Voice is synthetic." (+ the channel pitch where used).
- Every claim sourced and hedged ("reportedly", "according to"). On-screen numbers must match the narration. No invented headlines. Crime labels only where the sources say so.
- No whispering voices. Sparse SFX. No motion blur. No real logos/trademark art. No voice cloning of real people. No copying creators' scripts or footage.
- Never send scam/debt-demand-sounding lines to ElevenLabs (voice-safety screen). Never send the n-word through ElevenLabs. TikTok captions are censored.
- Law = stories, never legal advice. Cyber = story level, no how-to.
- Don't spend credits without approval. Never print or commit keys. Keep personal details private. Never touch `rr-v1`.
- Before pushing: run the repo's quick checks. Don't put model names in commits/PRs.
- The owner prefers **free** tools (no paid AI plans). Claude subscription usage is fine.

## 3. Channels

| Channel | ID | Status |
|---|---|---|
| Justin clips | UCGrP6kWa753YodKHZ5bCJnw | **The engine that works.** Cloud-built Toon 3D Shorts, free voice. Breakouts: jellyfish (~15K), Russian Woodpecker (1.8K in 26 h, 77% stayed, still climbing). Funny + factual is the winning direction. |
| Court Of Weird | UCir_oBtYEpBO3pLv1riPCeA | law3d via reelbot on the PC, ElevenLabs Nichalia. Pearson ~1.2K. |
| BillionDollarBlunders | UCaLzfoL-LX1PMDx93Xlr03Q | biz3d via reelbot, ElevenLabs Steven. |
| Block Money | UC9vwlwhchNKGNuLyd5ReXRA | stalled since Nov 21 (repeated premises). The owner never typed the OK to swap the 4 repeat Shorts, so they stay scheduled. |
| ScamFilesTV | UCsGTYs_RLdxx7CRc1gtLwJg | paused (no feed traffic); decide on a fresh channel. |
| TikTok "My Homie Wildin" | (owner posts from phone) | low-poly storytime kit (`engine/storytime`), ElevenLabs Gerald + Tyler, cursing allowed (no slurs/n-word/sexual content). |

YouTube Partner Program bar doubles on **Feb 1, 2027** (8,000 watch hours / 2,000 subs, or 20M Shorts views). Long videos are the watch-hours route.

## 4. Scheduled / finished, as of Nov 30

**Justin clips, scheduled** (2 a day, 12:00 + 19:00 ET), each with English subs + es/pt/hi/id/de/fr titles and descriptions. The list is in `justinclips/schedule/batch-nov28.tsv`: octopus, wood frog, naked mole-rat, Greenland shark, mantis shrimp, axolotl, Earth stops spinning, Moon vanishes, black hole, Pando (Nov 28 → Dec 2). Pinned comments are NOT posted yet (YouTube blocks comments before a video is live). Their text is in each `UPLOAD.md`.

**Justin clips, ready but NOT scheduled (15).** Each is on branch `justinclips/<slug>`, `justinclips/shorts/<slug>/video.mp4`:
- Funny batch (Woodpecker formula): spaghetti-tree-hoax, man-vs-horse-marathon, wow-signal, the-bloop, tv-signal-hijack-1987, boring-and-dull, project-pigeon, wrong-way-corrigan, toledo-war, hiccups-68-years.
- The owner's Batch 8 kits (`justinclips/briefs/batch8-nov29_owner.pdf`): cardiff-giant-hoax, sealand-sea-fort, sir-nils-olav-penguin, gimli-glider, green-eggs-50-bet.
- Next step: make SRT + translations (`justinclips/i18n/make_srt.py` from `timeline/sentences.json`, plus a `translations.json` entry), then have Creator schedule Dec 3 → Dec 10 after the owner says "schedule them".
- Notes: hiccups shows "393,853,589+" mid-count (Guinness says ~430M). Sealand's second source was only Wikipedia; the owner should spot-check it.

**Already posted on Justin clips — never redo:** acoustic-kitty, exploding-whale, and everything in `justinclips/schedule/*.json` (check before picking topics).

**My Homie Wildin:**
- eps 1-5 are on `engine/storytime` (recipes + audio). Eps 6-8 were rendered on the PC (maybe not pushed).
- Eps 9-13 scripts are in `finance/shorts/homie-batch-ep9-13/SCRIPTS.md` (jar air, fake sub, talent show speaker, spelling bee, drafted). Creator is waiting for the owner's ElevenLabs OK.
- Creator was asked to push all final episode MP4s to branch `tiktok/homie-finals` so MAIN can send them to the owner.
- MAIN doesn't know which episodes the owner has already posted; ask him.

## 5. Pipelines

- **Justin clips (cloud, free):**
  - Template branches: `justinclips/russian-woodpecker`, `justinclips/hiccups-68-years`, `justinclips/green-children-woolpit` (its STATUS.md documents the full process).
  - Kit `origin/iawaken/toon3d-fx` (`whatif/aitrends-2d-studio`, three.js). Voice: Chatterbox D2 (`origin/voice-test`). Builder: `justinclips/tools/build_short.py`.
  - Brief template: see the funny-batch prompts in this session (hook ≤12 words, signature gag in 2 s, mystery → "But here's the part…" → reveal, loop to frame 1, 40-48 s, or the kit's length for owner kits).
  - One cloud session per 2 Shorts takes about 2 h.
- **reelbot (PC):** `bot/` (script + fact ledger + subject check + voice + recipe + render + editor gate hook ≥6 / overall ≥6). Engine `engine/all` (Remotion + R3F, law3d/biz3d/cyber3d/doc kits, props pack of 86 props + `catalog.json`).
  - **Blocked:** both Anthropic API key slots are out of credit. The fix is for the owner to log the PC's Claude Code into his subscription (`claude /logout`, then `claude /login`, choosing the subscription) and to run with `REELBOT_CLAUDE_BACKEND=cli`, which `bot/reelbot/claude.py` already supports. Until then, no reelbot runs: 7 stuck CoW/BDB Shorts and the 15-Short PC batch are waiting.
- **Storytime (PC):** `engine/storytime`, `tools/storytime_build.mjs`, `npx remotion render src/index.storytime.ts <Id> ... --gl=angle`.

## 6. In progress right now

1. **Zelva Studio-style Short (top priority, on Creator).**
   - Reference: youtube.com/@zelvastudio. It's painted adult-cartoon true stories, 14 Shorts / ~9.5M views in 12 days. Zelva's own site lists Midjourney/Seedream/Nano Banana/Kling/Seedance, not Claude.
   - The owner wants it **free**, so it uses his package `tools/free_video_studio/` (local ComfyUI + SDXL, Kokoro voice, FramePack image-to-video; loopback only, $0 API; MAIN reviewed the code).
   - Story: Stanislav Petrov 1983, "The Man Who Didn't Press the Button ☢️".
   - Output: `research/zelva-style/petrov/` on Creator's branch.
   - It needs the owner's install OK in Creator's chat.
2. **Cloud prototype `session_01D7r6b9K6xTwP27qRjBc3bB`:** the best painted look drawn in pure code (p5.brush / ClaudeAnimationBase ideas), branch `proto/flat2d`. It was resumed after a pause.
3. **Cloud session `session_01D7r6bCCLWLnTCpqi7Wd2tG`:** claude-animated-shorts kit test, **paused by the owner**. Archive it unless he wants the code-only baseline.
4. **Creator research:** `research/zelva/` (frames + notes from watching Zelva in Chrome). It may or may not have run.

**Dec 1 update: the Zelva-style experiment is CLOSED.**
- 4 free cloud SDXL Shorts were built: branches `justinclips/zelva-{petrov-button,annie-niagara,togo-serum-run,garbo-double-agent}`.
- The owner judged them "nowhere near" the reference. **Decision: stay with Toon 3D.**
- The code-drawn prototype (`proto/flat2d`) is also dropped. All those sessions are archived.
- Don't re-propose image-model or code-drawn painted styles unless the owner asks.

## 7. Ideas queued (not started)

- **Long-form "sleep" video for watch hours:** "2 Hours of the Weirdest True History to Fall Asleep To", built from Justin topics with a calm voice and slow visuals. From the Blake Ryan video: long and sleep content gives high RPM and watch hours. Avoid his copyrighted-footage and ad-spam tactics.
- A/B test titles and thumbnails with YouTube Test & Compare on every video.
- Pinned comments on Justin Shorts once each one is live.
- Craft Anything (`storytold/craft-anything`) is on the watchlist in `tools/clipping_toolkit/README.md`; not for now.

## 8. Gotchas

- The cloud disk fills up. Clear the scratchpad's big folders (venvs, video copies) when `df` shows <1 GB.
- YouTube blocks downloads from the cloud ("Sign in to confirm you're not a bot"). Don't work around it; have Creator watch in Chrome.
- vidIQ is out of credits. Higgsfield is on the free plan (6 credits).
- `git show <branch>:<file>` needs `refs/remotes/origin/<branch>` fetched first. Fetch each branch explicitly.
- Builders sometimes pick topics the channel already posted. Check `justinclips/schedule/*.json` and `git ls-remote 'refs/heads/justinclips/*'` before assigning.
