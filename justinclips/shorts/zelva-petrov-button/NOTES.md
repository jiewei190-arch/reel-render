# NOTES: models, licences, tools (all free, local, CPU)

| Part | What | Licence | Commercial use |
|---|---|---|---|
| Image base | `stabilityai/stable-diffusion-xl-base-1.0` (text encoders, VAE, tokenizers, scheduler; fp16 files, run in bf16/fp32) | CreativeML Open RAIL++-M | Yes, subject to the use-based restrictions in the licence |
| Image UNet | `ByteDance/SDXL-Lightning`, `sdxl_lightning_4step_unet.safetensors`, 4 steps, CFG 0, Euler "trailing" | openrail++ (per the model card) | Yes, same terms |
| Voice | `hexgrad/Kokoro-82M`, voice `am_onyx`, speed 1.1 | Apache-2.0 | Yes |
| Word timings | faster-whisper `small.en` (int8, CPU) | MIT | Yes |
| Title font | Anton (Google Fonts) | SIL OFL 1.1 (`project/Anton-OFL.txt`) | Yes |
| Caption font | DejaVu Sans Bold (system) | Bitstream Vera / DejaVu licence | Yes |
| Music | Synthesized in numpy by `project/code/music.py` (drone, pad, pulse, noise); no samples | Original | Yes |

All weights came from the official Hugging Face repos without a login. No paid APIs, keys, hosted generation or partner nodes were used.

## Adapting the owner's package
`tools/free_video_studio` (branch `claude/beautiful-hypatia-0w2o96`) targets ComfyUI + SDXL on a Windows GPU. Here the same ideas run on Linux CPU:
- `generate_stills.py` (ComfyUI client) became `project/code/gen.py`: diffusers called directly, SDXL-Lightning UNet in bf16 on the CPU's AMX units, VAE in fp32.
- `make_voice.py` became `project/code/voice.py` (same Kokoro pipeline, one continuous take with per-line timings) plus `words.py` (faster-whisper word timings, which the original renderer does not have).
- `render.py` became `project/code/render.py` + `edit.py`: Ken Burns on every still, word-synced captions, title card, grain and vignette, piped to ffmpeg.
- I kept the package's rules: $0, local, no partner nodes, text only as overlays, honest review.

## Reproduce
Scripts hard-code the session scratch path; change `S` at the top of each. Order: `gen.py shotsA.json` / `shotsB.json` → choose `picks.json` → `voice.py lines.json vo.wav am_onyx 1.1` → `words.py` → `music.py 81 53.2 60.3 music.wav` → `edit.py picks.json edit.json` → `render.py edit.json` → loudnorm/mux (see STATUS.md).
