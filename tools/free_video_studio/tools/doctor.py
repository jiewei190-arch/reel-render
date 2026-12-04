"""Report local capabilities without installing software or downloading models."""
from __future__ import annotations

import importlib.util
import json
import os
import platform
import shutil
import subprocess
import sys

from common import ROOT, local_json


def main():
    report = {"platform": platform.platform(), "python": sys.version.split()[0],
              "disk_free_gib": round(shutil.disk_usage(ROOT).free / 1024**3, 1),
              "ffmpeg": os.environ.get("STUDIO_FFMPEG") or shutil.which("ffmpeg"),
              "ffprobe": os.environ.get("STUDIO_FFPROBE") or shutil.which("ffprobe"),
              "pillow": bool(importlib.util.find_spec("PIL")),
              "kokoro": bool(importlib.util.find_spec("kokoro")), "gpu": "not detected",
              "comfyui": "not reachable", "new_api_charges_usd": 0}
    if shutil.which("nvidia-smi"):
        result = subprocess.run(["nvidia-smi", "--query-gpu=name,memory.total,driver_version", "--format=csv,noheader"],
                                capture_output=True, text=True, timeout=15)
        report["gpu"] = result.stdout.strip() or result.stderr.strip()
    try:
        stats = local_json("http://127.0.0.1:8188", "/system_stats")
        report["comfyui"] = {"reachable": True, "devices": stats.get("devices", [])}
    except Exception:
        pass
    (ROOT / "output").mkdir(exist_ok=True)
    (ROOT / "output/doctor.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
