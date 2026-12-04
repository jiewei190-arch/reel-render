"""Generate stills through a local ComfyUI using only six built-in node types."""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import time
from urllib.parse import urlencode
import uuid

from common import load_project, local_base, local_json, local_request, project_path

ALLOWED = {"CheckpointLoaderSimple", "EmptyLatentImage", "CLIPTextEncode", "KSampler", "VAEDecode", "SaveImage"}


def workflow(checkpoint: str, positive: str, negative: str, seed: int, width: int, height: int, steps: int) -> dict:
    graph = {
        "1": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": checkpoint}},
        "2": {"class_type": "EmptyLatentImage", "inputs": {"width": width, "height": height, "batch_size": 1}},
        "3": {"class_type": "CLIPTextEncode", "inputs": {"text": positive, "clip": ["1", 1]}},
        "4": {"class_type": "CLIPTextEncode", "inputs": {"text": negative, "clip": ["1", 1]}},
        "5": {"class_type": "KSampler", "inputs": {"seed": seed, "steps": steps, "cfg": 5.5,
              "sampler_name": "euler", "scheduler": "normal", "denoise": 1., "model": ["1", 0],
              "positive": ["3", 0], "negative": ["4", 0], "latent_image": ["2", 0]}},
        "6": {"class_type": "VAEDecode", "inputs": {"samples": ["5", 0], "vae": ["1", 2]}},
        "7": {"class_type": "SaveImage", "inputs": {"images": ["6", 0], "filename_prefix": "FreeVideoStudio"}},
    }
    validate_workflow(graph)
    return graph


def validate_workflow(graph: dict):
    if not graph or any(node.get("class_type") not in ALLOWED for node in graph.values()):
        raise ValueError("Workflow contains an unsupported node. Paid/API/custom nodes are not allowed.")


def run_generation(server: str, graph: dict, output: Path, timeout: float = 1200) -> dict:
    validate_workflow(graph)
    reply = local_json(server, "/prompt", {"prompt": graph, "client_id": str(uuid.uuid4())})
    if reply.get("node_errors"):
        raise RuntimeError(f"ComfyUI rejected node inputs: {reply['node_errors']}")
    prompt_id = reply.get("prompt_id")
    if not prompt_id:
        raise RuntimeError(f"No prompt ID returned: {reply}")
    deadline = time.monotonic() + timeout
    entry = None
    last_progress = 0.
    while time.monotonic() < deadline:
        entry = local_json(server, f"/history/{prompt_id}").get(prompt_id)
        if entry:
            status = entry.get("status", {})
            if status.get("status_str") == "error":
                raise RuntimeError(f"ComfyUI generation failed: {status.get('messages', [])}")
            images = entry.get("outputs", {}).get("7", {}).get("images", [])
            if images:
                item = images[0]
                query = urlencode({"filename": item["filename"], "subfolder": item.get("subfolder", ""),
                                   "type": item.get("type", "output")})
                content = local_request(server, "/view?" + query)
                from PIL import Image
                import io
                with Image.open(io.BytesIO(content)) as image:
                    image.load()
                    output.parent.mkdir(parents=True, exist_ok=True)
                    image.convert("RGB").save(output, format="PNG")
                return {"prompt_id": prompt_id, "graph": graph, "server": server}
            if status.get("completed"):
                raise RuntimeError("ComfyUI completed without an image on SaveImage node 7.")
        if time.monotonic() - last_progress > 15:
            print(f"Waiting for local ComfyUI job {prompt_id}...", flush=True)
            last_progress = time.monotonic()
        time.sleep(1)
    raise TimeoutError("Timed out waiting for ComfyUI. Check its console/queue before retrying; the job may still be running.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--server", default="http://127.0.0.1:8188")
    parser.add_argument("--project", default="projects/first_test/project.json")
    parser.add_argument("--checkpoint", default="sd_xl_base_1.0.safetensors")
    parser.add_argument("--width", type=int, default=768)
    parser.add_argument("--height", type=int, default=1344)
    parser.add_argument("--steps", type=int, default=24)
    parser.add_argument("--list-checkpoints", action="store_true")
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()
    try:
        server = local_base(args.server)
        info = local_json(server, "/object_info/CheckpointLoaderSimple")
        checkpoints = info["CheckpointLoaderSimple"]["input"]["required"]["ckpt_name"][0]
        if args.list_checkpoints:
            print(json.dumps(checkpoints, indent=2))
            return
        if args.checkpoint not in checkpoints:
            raise ValueError(f"Checkpoint not found: {args.checkpoint}. Available: {checkpoints}. See docs/INSTALL_WINDOWS.md.")
        if not (args.width % 64 == args.height % 64 == 0 and min(args.width, args.height) >= 256):
            raise ValueError("Image dimensions must be multiples of 64 and at least 256.")
        if args.width * args.height > 1536 * 1536 or not 1 <= args.steps <= 100:
            raise ValueError("Use a small image size and 1–100 steps for this starter project.")
        project = load_project(args.project)
        for index, shot in enumerate(project["shots"]):
            output = project_path(shot["image"])
            if output.exists() and not args.force:
                print(f"Keeping existing {output.name}; use --force to regenerate.")
                continue
            positive = project.get("style_prompt", "") + ". " + shot["image_prompt"]
            graph = workflow(args.checkpoint, positive, project.get("negative_prompt", ""),
                             int(shot.get("seed", 20261129 + index)), args.width, args.height, args.steps)
            receipt = run_generation(server, graph, output)
            receipt["sha256"] = hashlib.sha256(output.read_bytes()).hexdigest()
            output.with_suffix(".provenance.json").write_text(json.dumps(receipt, indent=2), encoding="utf-8")
            print(f"Saved {output}", flush=True)
    except Exception as exc:
        parser.exit(1, f"Image generation stopped: {exc}\n")


if __name__ == "__main__":
    main()
