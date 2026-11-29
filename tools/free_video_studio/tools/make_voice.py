"""Create one local Kokoro WAV per shot. CPU inference leaves VRAM free."""
from __future__ import annotations

import argparse
import hashlib
import json

from common import load_project, project_path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", default="projects/first_test/project.json")
    parser.add_argument("--voice", default="af_heart")
    parser.add_argument("--speed", type=float, default=1.0)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()
    try:
        if not .6 <= args.speed <= 1.5:
            raise ValueError("Use a voice speed between 0.6 and 1.5.")
        if not args.voice.startswith("a"):
            raise ValueError("This starter supports American English voices (a prefix).")
        try:
            import numpy as np
            import soundfile as sf
            from kokoro import KPipeline
        except ImportError as exc:
            raise RuntimeError("Install requirements-voice.txt first. Windows also needs espeak-ng; see docs/INSTALL_WINDOWS.md.") from exc
        project = load_project(args.project)
        pipeline = None
        for shot in project["shots"]:
            text = shot["narration"].strip()
            if not text:
                raise ValueError(f"Empty narration: {shot['id']}")
            output = project_path(shot["audio"])
            metadata = output.with_suffix(".provenance.json")
            fingerprint = hashlib.sha256(json.dumps([text, args.voice, args.speed]).encode()).hexdigest()
            if output.exists() and not args.force:
                if metadata.exists() and json.loads(metadata.read_text(encoding="utf-8")).get("fingerprint") == fingerprint:
                    print(f"Keeping cached voice: {output.name}")
                    continue
                raise ValueError(f"Existing audio differs or has no provenance: {output.name}. Keep the recording, or use --force to deliberately regenerate.")
            if pipeline is None:
                pipeline = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M", device="cpu")
            chunks = []
            for _graphemes, _phonemes, audio in pipeline(text, voice=args.voice, speed=args.speed):
                if audio is not None:
                    if hasattr(audio, "detach"):
                        audio = audio.detach().cpu().numpy()
                    chunks.append(np.asarray(audio, dtype=np.float32).reshape(-1))
            if not chunks:
                raise RuntimeError(f"No speech produced for {shot['id']}.")
            # Keep phrase-level timing exact; no invented word-level alignment.
            samples = np.concatenate([np.zeros(1200, dtype=np.float32), *chunks, np.zeros(2400, dtype=np.float32)])
            output.parent.mkdir(parents=True, exist_ok=True)
            sf.write(output, samples, 24000, subtype="PCM_16")
            metadata.write_text(json.dumps({"model": "hexgrad/Kokoro-82M", "voice": args.voice,
                                "text": text, "speed": args.speed, "fingerprint": fingerprint,
                                "duration": len(samples) / 24000, "inference_device": "cpu"}, indent=2), encoding="utf-8")
            print(f"Saved {output.name}: {len(samples)/24000:.2f}s", flush=True)
    except Exception as exc:
        parser.exit(1, f"Voice generation stopped: {exc}\n")


if __name__ == "__main__":
    main()
