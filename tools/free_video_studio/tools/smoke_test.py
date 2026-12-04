"""Make a labeled 15-second technical render without AI models or network access."""
from __future__ import annotations

import json
from PIL import Image, ImageDraw

from common import ROOT
from render import font_at, render


def main():
    folder = ROOT / "assets/technical_test"
    folder.mkdir(parents=True, exist_ok=True)
    shots = []
    for index, color in enumerate(["#152437", "#5A2D2A", "#795B24"]):
        path = folder / f"card_{index + 1}.png"
        image = Image.new("RGB", (720, 1280), color)
        draw = ImageDraw.Draw(image)
        draw.rounded_rectangle((120, 300, 600, 850), radius=40, outline="#FFC859", width=12)
        draw.text((360, 500), f"{index + 1:02}", fill="#FFF5D9", font=font_at(160), anchor="mt")
        draw.text((360, 700), "Replace with original art", fill="white", font=font_at(32), anchor="mt")
        image.save(path)
        shots.append({"id": f"test_{index + 1}", "image": str(path.relative_to(ROOT)), "duration": 5,
                      "caption": ["A working local timeline", "Captions and camera motion", "Ready for real illustrations"][index],
                      "motion": ["zoom_in", "pan_right", "zoom_out"][index]})
    project = {"version": 1, "technical_test": True, "width": 1080, "height": 1920, "fps": 30, "shots": shots}
    manifest = ROOT / "output/technical_test.json"
    manifest.parent.mkdir(exist_ok=True)
    manifest.write_text(json.dumps(project, indent=2), encoding="utf-8")
    render(str(manifest.relative_to(ROOT)), "output/technical_test.mp4", width=540, allow_silent=True)
    print("Technical render passed. This is NOT a sample of the finished illustration quality.")


if __name__ == "__main__":
    main()
