**Project objective**

Help Jie build original illustrated story Shorts with a free local toolchain. Target machine from prior context: Windows, RTX 4060, 32 GB RAM. Measure the actual machine before selecting settings. Use this project, not a new generic implementation.

**Operating constraints**

- New paid API spending is zero. Use local inference and local rendering. Do not enable ComfyUI Partner/API nodes, hosted generation, paid voices, subscriptions, trials requiring billing, or cloud GPUs as a shortcut. Do not claim this removes any cost of an existing Claude plan.
- Install free prerequisites and official local software as needed within the user's setup request. Use existing installations when compatible. Keep ComfyUI, FramePack, and this project's Python environments separate.
- Start with `START_HERE.md`, `docs/INSTALL_WINDOWS.md`, and `docs/VALIDATION.md`. Run `tools/doctor.py`. Inspect disk space, GPU VRAM, Python version, FFmpeg, and running model processes. Keep GPU-heavy stages sequential.
- Do not change system-wide security settings or unrelated project files. If a script is blocked, inspect it and run its individual setup commands instead of lowering machine-wide execution policy.
- Retrieve current official documentation if an interface changes. Ask the user only for an actual missing decision or interactive OS/license/login step that cannot be completed within their authorization. Continue independent work while a GPU job runs.

**Execution sequence**

1. Run the Windows core setup and `tools/smoke_test.py`. The smoke test is deliberately labeled and uses no model downloads. Fix real errors. Do not call its test-card video an illustrated sample.
2. Install or reuse official ComfyUI Portable. Download the SDXL base checkpoint with `tools/download_sdxl.py`, or the model publisher's official download. Configure localhost only. No paid/custom nodes are needed for the initial workflow.
3. Start ComfyUI and run `tools/generate_stills.py --list-checkpoints`. Generate the three stills for `projects/first_test/project.json`. SDXL base is a starting point, not a guarantee of a polished house style. Inspect at phone size and improve prompts before generating more shots. Do not pretend matching seeds ensure identity.
4. Install local Kokoro and its documented Windows espeak-ng dependency. Run `tools/make_voice.py`; CPU inference keeps VRAM available. Listen to pronunciation and pacing if audio playback is available. If not, state that listening is still required. A user recording is also acceptable; keep it as per-shot audio at the manifest paths.
5. Render with `tools/render.py`. Actual narration determines shot duration. Captions are short phrases displayed for their shot; this starter does not claim word-level caption alignment. Start with `--width 540`, then export full 1080×1920 after review.
6. Close/unload ComfyUI's GPU model before FramePack. Follow `docs/FRAMEPACK.md` to make one roughly five-second shot from an approved still. The starter intentionally uses FramePack's documented local UI; it contains no guessed Gradio predict endpoint. If a supported local API is exposed, inspect its real schema before adapting it.
7. Copy a usable clip to `assets/video/shot_02.mp4`, add `"video": "assets/video/shot_02.mp4"` to shot 02, and rerender. Reject a clip if it damages geometry, continuity, or style. The renderer holds a short clip's final frame to cover longer narration and logs the hold; inspect that choice.
8. Review the opening, clarity, captions, audio, and ending. Save honest findings to `output/review.md`, including actual generation time and limitations. Do not publish automatically.

**Creative direction**

Use cinematic editorial illustrations: readable silhouettes, textured ink contours, restrained shading, midnight navy/amber/brick-red palette, and one clear action per shot. Develop an original identity. The reference channel was inspected through artwork, descriptions, and transcripts; exact animation and sound were not verified. No promise of matching its quality or performance has been established.

The first test uses a documented maple-syrup theft. Its court source and factual boundaries are in `projects/first_test/STORY.md`. Keep currency Canadian and keep illustrative staging distinct from evidence. Do not invent dialogue, methods, witness details, or earnings.

**Reusable project design**

Retain source notes, script, prompts, approved assets, per-asset provenance, the manifest, renders, and review notes. Use the included cache behavior and regenerate only deliberate changes. Fix a bug in the existing tool rather than silently substituting a paid service. The initial workflow needs no skill installation or external messaging tools.

**Completion criteria**

A real narrated illustrated MP4 exists; its media properties pass checks; its content has been reviewed to the extent available; all remaining sensory or hardware checks are clearly named. A storyboard, missing-asset list, silent test-card render, or screenshot is not completion of the illustrated pilot.
