# NOTES — models, licences, pipeline

Everything ran on CPU in a cloud container (4-core Xeon with AMX-bf16, 15 GB RAM, no GPU). $0 spent: no paid APIs, no keys, no sign-ups, no hosted generation.

## Models and licences
| Component | Source (official, no login) | Licence | Commercial use |
|---|---|---|---|
| SDXL base 1.0 (text encoders, VAE, config) | huggingface.co/stabilityai/stable-diffusion-xl-base-1.0 | CreativeML Open RAIL++-M | Yes, subject to the licence's use restrictions |
| SDXL-Lightning 4-step UNet (`sdxl_lightning_4step_unet.safetensors`) | huggingface.co/ByteDance/SDXL-Lightning | openrail++ (per model card) | Yes, subject to the use restrictions |
| Kokoro-82M TTS, voice `am_onyx` | huggingface.co/hexgrad/Kokoro-82M | Apache-2.0 | Yes |
| faster-whisper `small.en` (word timings only) | Systran/faster-whisper-small.en | MIT | Yes |
| Anton (title), Montserrat (captions) | github.com/google/fonts | SIL OFL 1.1 | Yes |
| Music | Synthesised from scratch in `pipeline/music.py` (sine drone, filtered noise, pulse, hits); no samples | original | Yes |

Tried but not used: the `issaccyj/lora-sdxl-cartoonillustration` LoRA (openrail++), whose keys don't load in diffusers 0.43. The flat-cartoon look comes from prompt wording alone.

## Pipeline (adapted from tools/free_video_studio on origin/claude/beautiful-hypatia-0w2o96)
The owner's package targets ComfyUI + SDXL on a Windows GPU. Here it was ported to Linux CPU:
- `generate_stills.py` (ComfyUI client) → `pipeline/gen.py`: diffusers SDXL + Lightning UNet, bf16 on CPU, 4 steps, CFG 0, 768x1344 (SDXL's native bucket; 832x1472 produced a doubled head), Euler "trailing" scheduler.
- `make_voice.py` → `pipeline/voice.py`: same Kokoro per-shot WAV approach. Adds spoken respellings and trims silence.
- New: `pipeline/align.py` uses faster-whisper word timestamps for word-synced captions. The owner's renderer only had phrase captions.
- `render.py` → `pipeline/render.py`: Python/PIL frame renderer piped to FFmpeg. Smooth eased Ken Burns push-ins, pull-outs and pans on every still (Lanczos upscale to cover 1080x1920 with 12% headroom). Warm grade, vignette, animated film grain, title card, 1–3 word yellow captions with a pop-in. Music bed set 20 LU under the voice. Two-pass loudnorm to -14 LUFS / -1.5 dBTP. H.264 High (CRF 21, 6 Mb/s cap) + AAC 192k.
- Parallax: not done. Plain Ken Burns only. A depth/segmentation pass would have added model downloads and time.

## Consistency method
- A fixed character string is reused in every prompt. Garbo: "slim Spanish man with thin black moustache, slicked black hair, grey fedora, charcoal suit, red tie". Handler: "stern bald fat German officer with round glasses, plain grey uniform". British officer: "British officer with ginger moustache, plain khaki uniform".
- One fixed style line is appended to every prompt (see script.md). The subject comes first because CLIP truncates at 77 tokens. The first test put the style last, it was cut off, and the result came out photoreal.
- 2 candidates per shot, plus 3 extra for s15 and 6 for s19. Every frame was inspected. Rejected: s07_0 (malformed face), s14_1 (garbled text), s17_1 (SS-like peaked cap), s10_1 (garbled sign text), s03_0 (real-looking flag), both original s19 medals (semi-realistic, one doubled), and s15_0 (odd face).
