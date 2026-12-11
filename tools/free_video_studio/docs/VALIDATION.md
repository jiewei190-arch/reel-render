**Validation completed for this package**

Checked November 29, 2026 in a Linux environment with Python 3.12 and FFmpeg. This environment is separate from the user's Windows PC.

| Check | Result |
| --- | --- |
| 15-second technical smoke render | Passed: 540×960, 30 fps, H.264/AAC; representative frames inspected |
| Still-image motion and phrase captions | Passed in the technical render |
| Mixed still/video assembly with separate audio | Passed: measured audio, video-tail hold, paths containing spaces |
| Nine CPU regression/contract checks | Passed using Python unittest |
| Local ComfyUI client submit/history/image-download flow | Passed against a loopback test server; no diffusion inference performed |
| Rejection of remote generation servers and unknown nodes | Passed |
| Missing narration / speech longer than a fixed shot | Correctly rejected |
| Windows PowerShell bootstrap | Written and reviewed; not executed on Windows here |
| Actual SDXL image generation | Not run; needs ComfyUI, model weights, and the target GPU |
| Actual Kokoro narration | Not run; needs voice dependencies, espeak configuration, and model download |
| Actual FramePack generation | Not run; needs the local application and model downloads |
| Final illustrated pilot quality | Not yet tested; the included technical cards are not production artwork |

The mixed-media integration fixture used a generated test tone, not spoken narration. It validates assembly and timing, not voice quality or pronunciation.

To repeat the lightweight checks after setup:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
.\.venv\Scripts\python.exe tools\smoke_test.py
```

After installing the real generators, record the first genuine runs and review in `output/review.md`. Do not upgrade any untested item in this table to passed without running it on the appropriate environment.
