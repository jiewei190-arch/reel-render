"""Download the official SDXL checkpoint with Hugging Face's download/cache helper."""
from __future__ import annotations

import argparse
from pathlib import Path
import shutil


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--comfy-root", type=Path, required=True, help="ComfyUI directory containing main.py and models/")
    args = parser.parse_args()
    try:
        root = args.comfy_root.expanduser().resolve()
        if not (root / "main.py").is_file() or not (root / "models").is_dir():
            raise ValueError("Choose the actual ComfyUI folder, not the portable package's parent.")
        if shutil.disk_usage(root).free < 10 * 1024**3:
            raise RuntimeError("Leave at least 10 GiB free for this checkpoint download.")
        try:
            from huggingface_hub import hf_hub_download
        except ImportError as exc:
            raise RuntimeError("Install requirements-download.txt with the project Python first.") from exc
        target = root / "models" / "checkpoints"
        target.mkdir(parents=True, exist_ok=True)
        path = hf_hub_download(repo_id="stabilityai/stable-diffusion-xl-base-1.0",
                               filename="sd_xl_base_1.0.safetensors", local_dir=target)
        print(f"Checkpoint available: {path}\nRefresh/restart ComfyUI to discover it.")
    except Exception as exc:
        parser.exit(1, f"Download stopped: {exc}\n")


if __name__ == "__main__":
    main()
