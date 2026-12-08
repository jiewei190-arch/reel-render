"""Shared local-only project helpers. No paid service integrations."""
from __future__ import annotations

import json
import math
import os
from pathlib import Path
import shutil
import subprocess
from urllib.parse import urlparse
from urllib.request import HTTPRedirectHandler, Request, build_opener

ROOT = Path(__file__).resolve().parents[1]


def project_path(value: str | Path) -> Path:
    path = (ROOT / value).resolve()
    if not path.is_relative_to(ROOT):
        raise ValueError(f"Keep project assets inside this folder: {value}")
    return path


def load_project(value: str | Path) -> dict:
    data = json.loads(project_path(value).read_text(encoding="utf-8-sig"))
    if data.get("version") != 1 or not data.get("shots"):
        raise ValueError("Expected version 1 and a nonempty shots list.")
    ids = [shot["id"] for shot in data["shots"]]
    if len(ids) != len(set(ids)):
        raise ValueError("Shot IDs must be unique.")
    return data


def executable(name: str) -> str:
    configured = os.environ.get(f"STUDIO_{name.upper()}")
    found = configured or shutil.which(name)
    if not found or (configured and not Path(configured).is_file()):
        raise RuntimeError(f"Missing {name}. Install FFmpeg or set STUDIO_{name.upper()} to its executable.")
    return found


def run(args: list[str]) -> subprocess.CompletedProcess:
    result = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if result.returncode:
        raise RuntimeError(f"{Path(args[0]).name} failed:\n{result.stderr[-6000:]}")
    return result


def probe(path: Path) -> dict:
    return json.loads(run([executable("ffprobe"), "-v", "error", "-show_streams",
                           "-show_format", "-of", "json", str(path)]).stdout)


def duration(path: Path) -> float:
    value = float(probe(path)["format"]["duration"])
    if not math.isfinite(value) or value <= 0:
        raise ValueError(f"Invalid media duration: {path.name}")
    return value


def local_base(value: str) -> str:
    parsed = urlparse(value)
    if (parsed.scheme != "http" or parsed.hostname not in {"127.0.0.1", "localhost", "::1"}
            or parsed.username or parsed.password or parsed.query or parsed.fragment
            or parsed.path not in {"", "/"}):
        raise ValueError("Only an HTTP loopback server is supported, e.g. http://127.0.0.1:8188")
    return value.rstrip("/")


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise RuntimeError("The local server attempted a redirect; refusing to follow it.")


def local_request(base: str, route: str, payload: dict | None = None) -> bytes:
    base = local_base(base)
    if not route.startswith("/") or route.startswith("//"):
        raise ValueError("Invalid local API route.")
    body = None if payload is None else json.dumps(payload).encode("utf-8")
    req = Request(base + route, data=body,
                  headers={"Content-Type": "application/json"} if body is not None else {})
    with build_opener(NoRedirect).open(req, timeout=30) as response:
        return response.read()


def local_json(base: str, route: str, payload: dict | None = None) -> dict:
    return json.loads(local_request(base, route, payload))
