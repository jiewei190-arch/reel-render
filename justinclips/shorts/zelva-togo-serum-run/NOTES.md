# NOTES: models, licences, pipeline

All of this ran on CPU in the cloud container (4 Xeon cores with AMX/bf16, 15 GB RAM, no GPU). It used no paid APIs, keys, sign-ups or hosted generation. All weights came from official Hugging Face repos without a login.

| Component | Source | Licence (commercial use) |
|---|---|---|
| Image base | `stabilityai/stable-diffusion-xl-base-1.0` (text encoders, VAE, tokenizers, config; fp16 files) | CreativeML Open RAIL++-M. Commercial use is allowed under its use restrictions. |
| 4-step UNet | `ByteDance/SDXL-Lightning`, `sdxl_lightning_4step_unet.safetensors` | CreativeML Open RAIL++-M (same as SDXL) |
| Cartoon style LoRA | `ntc-ai/SDXL-LoRA-slider.cartoon`, `cartoon.safetensors`, weight 2.0 | MIT |
| Voice | `hexgrad/Kokoro-82M`, voice `am_onyx`, speed 1.1 | Apache-2.0 |
| Word timings | faster-whisper `small.en` (Systran CTranslate2 conversion of OpenAI Whisper) | MIT |
| Caption/title font | Anton (Google Fonts, from `google/fonts`) | SIL OFL 1.1 |
| Music | Synthesized in numpy (`project/music.py`: D-minor pad, heartbeat pulse, filtered wind). No samples. | Original |

Tried and rejected: `ramel2/emotional-flat-illustration-sdxl-lora` (OpenRAIL-M) came out too greyscale. `issaccyj/lora-sdxl-cartoonillustration` would not load with peft (key mismatch). Plain SDXL-Lightning without a LoRA looked semi-photoreal.

## Pipeline (scripts in `project/`)
1. `gen.py`: diffusers SDXL pipeline in bf16 with the Lightning UNet and LoRA. 4 steps, guidance 0, "trailing" Euler, 832x1472. Prompt = style prefix + scene + suffix, kept under 77 CLIP tokens.
2. `voice.py`: one Kokoro WAV per shot. `assemble.py` trims silence, adds gaps and writes `timeline.json`. `words.py` produces word timings.
3. `render.py`: OpenCV per-frame Ken Burns on every still (eased push-in/out and pans; 2 of 24 shots cut to a second angle mid-line). It adds a vignette, film grain, a title card on shot 1 and word-synced captions at 70% height (above the Shorts UI), then pipes raw frames to ffmpeg. Two-layer parallax was **not** done.
4. Audio: voice normalized to −16 LUFS, music to −36 LUFS (about 20 dB under the voice), mixed, then two-pass loudnorm to −14 LUFS / −1.5 dBTP. Final encode: x264 CRF 22, capped at 6 Mbps to stay under GitHub's file limit.

Adapted from the owner's `tools/free_video_studio` (manifest per shot, Kokoro per-shot WAVs, narration-driven shot length, ffmpeg render, $0 rule). Its ComfyUI/Windows parts were replaced with direct diffusers on Linux CPU. Its renderer was replaced because it had phrase captions only, and this brief needs word-synced captions.
