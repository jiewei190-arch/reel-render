**Windows setup for Claude**

Use the paths on the actual PC. Commands below assume a terminal in the extracted project folder. Keep new API spending at zero. The local components do not need generation credits; existing hardware, electricity, and any Claude subscription remain separate costs.

**1. Core tools**

Use Python 3.11 or 3.12 for this project's virtual environment. Do not reuse the Python embedded in ComfyUI or FramePack. The bootstrap can install missing Python and FFmpeg through WinGet:

```powershell
.\setup.ps1 -InstallPrerequisites
.\.venv\Scripts\python.exe tools\doctor.py
.\.venv\Scripts\python.exe tools\smoke_test.py
```

If PowerShell blocks the script, inspect `setup.ps1` and execute its individual commands in the terminal. Do not lower machine-wide execution policy. For example, after Python and FFmpeg are installed:

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe tools\smoke_test.py
```

If FFmpeg is missing, its documented download page is https://www.ffmpeg.org/download.html. The WinGet package used by the bootstrap is `Gyan.FFmpeg`, published in Microsoft's package repository. Open a fresh terminal if its PATH update has not appeared. `STUDIO_FFMPEG` and `STUDIO_FFPROBE` can point to full executable paths instead.

The smoke test produces `output/technical_test.mp4`: 15 seconds at 540×960 with silent audio and an explicit technical label. This checks local rendering only.

**2. Local illustrations**

Read the current official guide: https://docs.comfy.org/installation/comfyui_portable_windows. Download the NVIDIA portable build compatible with the installed driver and extract it outside this project, for example under `C:\AI\apps`. Reuse a suitable existing installation.

The portable distribution has its own Python. Start it with its documented NVIDIA launcher and keep the server on loopback. The project client expects `http://127.0.0.1:8188`.

Install the small download helper dependency in the project environment:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-download.txt
.\.venv\Scripts\python.exe tools\download_sdxl.py --comfy-root "C:\AI\apps\ComfyUI_windows_portable\ComfyUI"
```

The final path must be the real ComfyUI folder containing `main.py` and `models`. The helper downloads `sd_xl_base_1.0.safetensors` from `stabilityai/stable-diffusion-xl-base-1.0`, approximately 7 GB. See its publisher's model card and license: https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0. No refiner or community checkpoint is required initially.

Refresh/restart ComfyUI after adding the checkpoint. Then:

```powershell
.\.venv\Scripts\python.exe tools\generate_stills.py --list-checkpoints
.\.venv\Scripts\python.exe tools\generate_stills.py
```

The generated files go to `assets/images/shot_01.png` through `shot_03.png`. The client builds a basic workflow from six built-in node classes and polls the actual local job. It does not call a hosted API. A readable template is also in `workflows/sdxl_local_api.json`.

For out-of-memory errors, stop competing GPU applications, reduce to one image, and use ComfyUI's current low-memory guidance. A lower-resolution retry is:

```powershell
.\.venv\Scripts\python.exe tools\generate_stills.py --width 576 --height 1024 --steps 20
```

Existing images are kept unless `--force` is supplied. Inspect before overwriting. Native image generation at lower resolution followed by a 1080p export is an upscale, not new detail.

**3. Local narration**

Official project: https://github.com/hexgrad/kokoro. Its README includes Windows instructions for installing espeak-ng from the linked official releases. Use the appropriate x64 MSI on a normal x64 Windows PC. If the DLL is not found, inspect the installed paths and current upstream instructions rather than downloading an arbitrary DLL.

Install CPU PyTorch and the voice dependencies inside this project environment:

```powershell
.\.venv\Scripts\python.exe -m pip install torch --index-url https://download.pytorch.org/whl/cpu
.\.venv\Scripts\python.exe -m pip install -r requirements-voice.txt
.\.venv\Scripts\python.exe tools\make_voice.py
```

The first run downloads Kokoro model/voice assets. Later inference is local. This script explicitly chooses CPU and creates a WAV per shot. Change to another supported American English voice using `--voice`; inspect the publisher's voice list first. A recording saved at each manifest audio path is a free alternative if the user prefers it. Do not change voices mid-episode.

**4. First illustrated render**

```powershell
.\.venv\Scripts\python.exe tools\render.py --width 540 --out output\first_test_preview.mp4
.\.venv\Scripts\python.exe tools\render.py --out output\first_test.mp4
```

Shot duration is computed from the actual narration with a short tail. Captions are phrase-level overlays, not guessed word timestamps. Review speech, source accuracy, framing, and caption placement on a phone. The preview step should be reviewed before the full export.

**5. One real motion shot**

Use `docs/FRAMEPACK.md`. Stop/unload ComfyUI's model first so both generators do not compete for VRAM. Copy a usable clip into `assets/video/shot_02.mp4`, then add this field to shot 02 in the manifest:

```json
"video": "assets/video/shot_02.mp4"
```

The renderer uses a specified video in preference to the still and ignores the video model's audio. Re-render and compare to the illustrated version. Remove the field if the clip makes the episode worse.

**Completion record**

Write `output/review.md` with the output path, actual durations, render/generation times, image model, motion model if used, and remaining review items. Record charges as zero only if no paid service was called. Do not claim FramePack or Windows setup passed just because the renderer passed on another machine.
