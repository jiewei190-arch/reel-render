**Practical recovery steps**

| Symptom | Next step |
| --- | --- |
| Python command opens Microsoft Store | Use an installed Python launcher/interpreter; run the bootstrap with `-InstallPrerequisites` if needed. |
| FFmpeg is installed but not detected | Open a fresh terminal; inspect PATH or set full paths in `STUDIO_FFMPEG` and `STUDIO_FFPROBE`. |
| ComfyUI connection refused | Start its local NVIDIA launcher, check its console and actual port; use `--server` for another loopback port. |
| Checkpoint not found | Run `--list-checkpoints`, use the exact returned name, and refresh ComfyUI after the download. |
| CUDA out of memory | Stop competing GPU models; use batch size one and lower image dimensions. Consult current upstream low-memory settings. |
| Image job timed out | Inspect ComfyUI's queue before resubmitting. It may still be running. |
| Kokoro cannot load espeak | Follow its official Windows espeak-ng instructions; verify architecture, installation, and DLL paths. |
| Kokoro fails due to package versions | Inspect the actual traceback and upstream README. Keep dependency fixes inside the project venv and record them. |
| Render stops for missing narration | Generate the per-shot WAVs or supply recordings. Production renders intentionally fail instead of substituting silence. |
| Narration exceeds a fixed shot | Use `duration: "auto"`, revise the speech, or intentionally lengthen the shot. |
| Long freeze after a motion clip | The renderer logs a held tail. Generate a longer clip, shorten speech, or split the shot. |
| Too many caption lines | Shorten the phrase or split the shot. Captions are short summaries, not whole paragraphs. |
| FramePack motion changes the drawing | Simplify the action, test another take, or retain the original still. |
| FramePack is slow | Measure an initial short shot before committing to a long run. Do not apply a different GPU's benchmark to this PC. |

Do not solve a local error by silently switching to a paid service. Keep a useful still-image render while troubleshooting motion separately.
