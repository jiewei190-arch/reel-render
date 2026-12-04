**FramePack: optional local motion**

Official project and Windows package link: https://github.com/lllyasviel/FramePack. Follow its current README. It documents RTX 40-series support, at least 6 GB VRAM, and more than 30 GB of model downloads. Actual speed and quality on this PC remain to be measured.

Use the official portable package, extract it under a separate applications folder, then follow the README's update/run instructions. Its Python environment must stay separate from this project and ComfyUI. Do not use a similarly named hosted website or enable a public sharing URL.

Generate one short test first:

1. Stop/unload other GPU models.
2. Open FramePack's local UI and upload `assets/images/shot_02.png`.
3. Begin with roughly five seconds and conservative defaults. Use the motion prompt below.
4. Inspect shape, material, continuity, and the full motion. Save a usable MP4 as `assets/video/shot_02.mp4`.
5. Add its `video` field in the project manifest and render again.

```text
A thin strand of amber maple syrup slowly pours from the stationary metal
scoop into the drum. The camera pushes forward gently. Preserve the ink
illustration style, colors, lighting, scoop shape, and drum geometry.
```

This is a proposed test prompt, not a validated quality claim. Keep the approved still as a fallback. Use a simpler action if the drawing deforms.

This package does not contain a fabricated FramePack API endpoint. Claude may inspect a real locally exposed API and adapt it after testing, or use the local UI if it has appropriate computer-control tools. Ordinary text chat cannot operate that UI on its own.
