STATE: ready

# STATUS — zelva-garbo-double-agent

- **Video:** `video.mp4`, 1080x1920, 30 fps, H.264 High + AAC 48 kHz, 77.25 s, 58 MB. Integrated loudness -14.3 LUFS (two-pass loudnorm target -14, TP -1.5). Checksum in `video.sha256`.
- **Edit:** 23 narration beats → 29 shots, from 1.3 s to 4.4 s (mostly 2.5–3.5 s). Hard cuts. An eased Ken Burns push-in, pull-out or pan on every shot. Title card "HE RAN / 27 FAKE SPIES" on frame 1. Word-synced yellow 1–3 word captions with a dark outline, centred at 66% of the height (clear of the Shorts title bar and right-hand buttons). Synthesised low tense bed 20 LU under the voice, with booms on hook, twist and payoff.
- **Image model:** SDXL base 1.0 + ByteDance SDXL-Lightning 4-step UNet. Both CreativeML Open RAIL++-M / openrail++, which allows commercial use under the use restrictions (see NOTES.md). bf16 on CPU, 4 steps, CFG 0, 768x1344, upscaled at render.
- **Seconds per image:** median 34.9 s (min 30.5 s) at 768x1344 on 4 CPU cores with AMX. 832x1472 took about 46 s. 55 production frames + 8 style tests were generated.
- **Voice:** Kokoro-82M `am_onyx`, speed 1.0, CPU. Word timings from faster-whisper small.en. A Whisper pass on the final mix reproduces the script word for word (MBE reads "MB-E").
- **Total wall time:** about 1 h 35 min, from first command to final render (setup and downloads ~10 min, style iteration ~20 min, generation ~35 min, two full renders ~8 min each).
- **Facts:** checked against Wikipedia, the National WWII Museum and History.com (see sources.md). Single-source claims are hedged with "reportedly" or dropped (for example "three times"). MI5, Britannica, National Archives and IWM pages returned 403 to the fetcher.
- **Not checked by a human:** nobody has listened to the audio. Intelligibility was checked by ASR only, so pacing and tone still need a listen. Captions and composition still need checking on a real phone with the Shorts UI on top.

## Look vs Zelva Studio — honest assessment
See `style_check.png` (top row: Zelva thumbnails; bottom row: this Short).
- **Same family:** flat 2D cel-shaded adult-animation look, bold black outlines, simple shapes, slightly exaggerated faces with wrinkles, muted retro palette, paper grain, big title card and yellow captions. After the owner's "cartoony" correction, it no longer reads as painterly or semi-real.
- **Weaker than Zelva:**
  1. Colour and light are flatter and greyer. Zelva uses saturated complementary colour and strong cinematic backlight and glow (fire, sunsets, sparkles). Ours relies on a post grade and has far less in-image lighting drama.
  2. Line work is thinner and more uniform. Their ink has more weight variation and hand-drawn texture.
  3. Character design is generic. Garbo stays recognisable (fedora, moustache, red tie, grey suit), but his face shape varies between shots, and the MI5 handler looks like a second Garbo.
  4. Lightning at CFG 0 follows prompts loosely. Some beats are illustrated loosely: the "Germans believed them" shot shows the handler reading rather than reacting, and the D-Day map is generic.
  5. No parallax or animated elements. Zelva-style shots often add particles and light motion.
- **Overall:** roughly 60–70% of the Zelva look at thumbnail size. It's clearly a cartoon in the same lane, but a level below their polish. The next upgrades would be a properly loading flat-cartoon LoRA or fine-tune, CFG with negatives (8-step Lightning, or base + LCM at more steps), and a fixed character reference via IP-Adapter for face consistency.
