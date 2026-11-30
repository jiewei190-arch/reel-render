STATE: ready

# She Went Over Niagara Falls in a Barrel at 63: status

- `video.mp4`: 1080x1920, 30 fps, 79.27 s, H.264 (2-pass 5 Mbps, 51 MB) + AAC 48 kHz. **-14.0 LUFS integrated, true peak -1.3 dBTP.** sha256 in `video.sha256`.
- Built entirely in this cloud container on CPU (4 vCPU Xeon with AMX-bf16, 15 GB RAM, no GPU). $0: no paid API, no keys, no hosted generation, no sign-ups. Nothing was posted or uploaded.

## Models and licences
| Part | Model / asset | Licence |
|---|---|---|
| Images | Stability AI **SDXL base 1.0** (text encoders, VAE) + ByteDance **SDXL-Lightning 4-step UNet**, run with diffusers in bf16 | Both **CreativeML Open RAIL++-M**, which allows commercial use subject to its use restrictions. Downloaded from the official Hugging Face repos without logging in. |
| Voice | **Kokoro-82M** (hexgrad), voice `am_onyx`, speed 0.95, CPU | Apache-2.0 |
| Word timings | **faster-whisper** `small.en` (int8, CPU) | MIT |
| Music | Original score synthesized in numpy (`project/music.py`): low drone, heartbeat pulse in the build-up, boom at the drop, sparse bell notes at the end | Original, no third-party audio |
| Font | Anton (Google Fonts) | SIL OFL 1.1 (`project/Anton-OFL.txt`) |

## Numbers
- **Seconds per image:** median **69 s** per 768x1344 frame (4 steps, CFG 2-3, so two UNet passes per step). With CFG 0 it was about 57 s. 68 images in total, including 4 style-test rounds and 2 re-roll rounds; 81.6 min of pure generation.
- **Total wall time:** about 2 h 10 min, from the first package install to the final encode.
- Whisper aligned 183 of 185 script words. Every shot is 2.5-4.9 s long, with a Ken Burns push-in, pull-out or pan on each one (frame 1 is a slow push-in on the close-up).

## Pipeline (`project/`)
`gen.py` (SDXL + Lightning; 75-token chunked prompts, so the style text is no longer cut off by CLIP's 77-token limit; fp32 VAE decode) → `voice.py` (Kokoro per line + fixed pauses with a 2.5 s minimum per shot → faster-whisper word timings mapped to the script's spelling) → `music.py` → `render.py` (PIL Ken Burns from a 1.18x Lanczos upscale, word-synced 1-3 word yellow Anton captions with a dark outline at 65.5% of the height, clear of the Shorts UI; frame-1 title card; vignette + moving film grain) → `mix.py` (music 20 dB under the voice, two-pass loudnorm to -14 LUFS / TP -1.5). `picks.json` records which candidate was used for each shot. `gen_log.json` records the prompt, seed and time for every image.

## Frame review (every frame was inspected)
Rejected and re-rolled: s01 (a doubled set of eyes behind glasses), s02, s06 and s23 (off-model: hat or coloured clothes), s05 (a tray full of coins contradicts "savings gone"), s13 (drew a bicycle instead of a pump), s14, s16 and s18 (barrel or rescuers missing), s20 (young and off-model). There was no gore and no garbled text. Hands were checked on s05, s08, s19 and s24.

Known compromises that stayed in:
- **s16** ("the barrel went over the edge") shows the falls in dramatic light without the barrel. Three rolls never put the barrel on the brink. s14 (barrel in the rapids) and s18 (barrel recovered) carry it.
- **s20** doesn't show the bandage: she is dazed on the rocks beside the open barrel. The injury stays implied only.
- **s23** shows Annie counting banknotes at a desk; the detective isn't visible.
- **s06** and **s24** give Annie a hat or glasses; s01 and s21 also have glasses.
- No parallax: every shot is a single-layer Ken Burns move.

## Look vs Zelva: honest assessment
- **Close:** flat 2D cel shading, bold black outlines, warm sunset gradients, a muted retro palette, big-nosed and wrinkled caricature faces, grain. Frame 1 is a big close-up with a big Anton title card. The yellow outlined captions and the deep serious narrator match the format. `style_check.png` puts the Zelva thumbnails, the style tests and the final frames side by side.
- **Short of Zelva:** character consistency is the big gap. Annie's hair, glasses and wardrobe drift between shots, because this has no character LoRA or IP-Adapter, only a fixed text description, and Lightning at low CFG follows details loosely. Linework is less refined and some frames lean toward a woodcut or poster look (s15, s16, s21). Composition control is weaker: props go missing, as listed above. Zelva's frames have a more coherent single art direction and more expressive acting.
- **To close the gap:** train a small Annie LoRA, or use IP-Adapter from one approved face; use 2 candidates for every shot; run on a GPU so CFG 5+ at 20-30 steps is affordable.

## Not checked
Nobody has listened to the audio: this container has no playback, so Kokoro's pronunciation and pacing were checked only through Whisper's transcript, which matched the script. Someone should listen before posting.
