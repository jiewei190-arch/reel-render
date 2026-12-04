"""CPU-only regression checks for the render guards and local API boundary."""
from __future__ import annotations

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import io
import json
from pathlib import Path
import sys
import tempfile
import threading
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from PIL import Image
from common import ROOT, local_base, project_path
from generate_stills import run_generation, validate_workflow, workflow
from render import render, shot_duration


class ProjectTests(unittest.TestCase):
    def test_external_server_is_rejected(self):
        for value in ["https://api.example.com", "http://example.com", "http://127.0.0.1.evil.test",
                      "http://user:pass@localhost:8188", "file:///tmp", "http://localhost:8188/path"]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                local_base(value)
        self.assertEqual(local_base("http://127.0.0.1:8188/"), "http://127.0.0.1:8188")

    def test_project_path_cannot_escape(self):
        with self.assertRaises(ValueError):
            project_path("../outside.wav")

    def test_paid_or_unknown_node_is_rejected(self):
        with self.assertRaises(ValueError):
            validate_workflow({"1": {"class_type": "HostedVideoGeneration", "inputs": {}}})

    def test_narration_cannot_be_silently_truncated(self):
        with patch("render.duration", return_value=5.5), self.assertRaises(ValueError):
            shot_duration({"id": "long_voice", "duration": 4}, Path("voice.wav"), 30)

    def test_invalid_durations_are_rejected(self):
        for value in [float("nan"), float("inf"), -1, 0, 121]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                shot_duration({"id": "invalid", "duration": value}, None, 30)

    def test_auto_duration_uses_audio_and_frame_boundary(self):
        with patch("render.duration", return_value=3.141):
            self.assertAlmostEqual(shot_duration({"id": "measured", "duration": "auto"}, Path("voice.wav"), 30), 3.3)

    def test_production_silent_fallback_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "Silent fallback"):
            render("projects/first_test/project.json", "output/should_not_exist.mp4", allow_silent=True)

    def test_missing_narration_stops_production(self):
        # Deterministic even if a user later creates the actual pilot's audio.
        data = {"version": 1, "shots": [{"id": "missing", "audio": "output/not_a_real_voice.wav"}]}
        with patch("render.load_project", return_value=data), patch("render.executable", return_value="ffmpeg"):
            with self.assertRaisesRegex(FileNotFoundError, "Missing narration"):
                render("unused.json", "output/should_not_exist.mp4")


class LocalApiTests(unittest.TestCase):
    def test_submit_poll_download_with_local_server(self):
        image_bytes = io.BytesIO()
        Image.new("RGB", (64, 96), "#FFC859").save(image_bytes, format="PNG")
        fixture = image_bytes.getvalue()
        received = []

        class Handler(BaseHTTPRequestHandler):
            def log_message(self, *args):
                pass

            def reply(self, content, content_type="application/json"):
                self.send_response(200)
                self.send_header("Content-Type", content_type)
                self.send_header("Content-Length", str(len(content)))
                self.end_headers()
                self.wfile.write(content)

            def do_POST(self):
                received.append(json.loads(self.rfile.read(int(self.headers["Content-Length"]))))
                self.reply(b'{"prompt_id":"test-job"}')

            def do_GET(self):
                if self.path == "/history/test-job":
                    self.reply(json.dumps({"test-job": {"status": {"completed": True},
                               "outputs": {"7": {"images": [{"filename": "test.png", "subfolder": "", "type": "output"}]}}}}).encode())
                elif self.path.startswith("/view?"):
                    self.reply(fixture, "image/png")
                else:
                    self.send_error(404)

        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            with tempfile.TemporaryDirectory() as temp:
                output = Path(temp) / "image.png"
                graph = workflow("test.safetensors", "test prompt", "text", 1, 576, 1024, 20)
                receipt = run_generation(f"http://127.0.0.1:{server.server_port}", graph, output, timeout=2)
                self.assertEqual(receipt["prompt_id"], "test-job")
                with Image.open(output) as image:
                    self.assertEqual(image.size, (64, 96))
                self.assertEqual(received[0]["prompt"], graph)
                self.assertNotIn("extra_data", received[0])
        finally:
            server.shutdown()
            server.server_close()
            thread.join(timeout=2)


if __name__ == "__main__":
    unittest.main()
