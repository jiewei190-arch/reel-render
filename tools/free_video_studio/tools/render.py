"""Render still/video shots, phrase captions and per-shot narration with FFmpeg."""
from __future__ import annotations

import argparse
from fractions import Fraction
import json
import math
from pathlib import Path
import tempfile

from PIL import Image, ImageDraw, ImageFont

from common import ROOT, duration, executable, load_project, probe, project_path, run


def font_at(size: int):
    for path in [ROOT / "assets/fonts/house.ttf", Path("C:/Windows/Fonts/arialbd.ttf"),
                 Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
                 Path("/System/Library/Fonts/Supplemental/Arial Bold.ttf")]:
        if path.is_file():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default(size=size)


def caption_image(text: str, path: Path, width: int, height: int, technical: bool):
    image = Image.new("RGBA", (width, height))
    draw = ImageDraw.Draw(image)
    font = font_at(max(20, round(width * .052)))
    max_width = round(width * .80)
    lines: list[str] = []
    current = ""
    for word in text.split():
        candidate = (current + " " + word).strip()
        if draw.textbbox((0, 0), word, font=font)[2] > max_width:
            raise ValueError("A caption word is too long; shorten it or use a smaller house font.")
        if current and draw.textbbox((0, 0), candidate, font=font)[2] > max_width:
            lines.append(current)
            current = word
        else:
            current = candidate
    if current:
        lines.append(current)
    if len(lines) > 3:
        raise ValueError("Caption exceeds three lines; split the shot or shorten its caption.")
    line_height = round(width * .075)
    y = round(height * .77) - len(lines) * line_height
    for line in lines:
        draw.text((width / 2, y), line, font=font, fill="white", anchor="mt",
                  stroke_width=max(1, width // 240), stroke_fill="#111827")
        y += line_height
    if technical:
        draw.text((width / 2, height * .06), "TECHNICAL TEST ONLY", font=font,
                  fill="#FFC859", anchor="mt", stroke_width=2, stroke_fill="black")
    image.save(path)


def shot_duration(shot: dict, audio: Path | None, fps: int) -> float:
    requested = shot.get("duration", "auto")
    audio_seconds = duration(audio) if audio else None
    if requested == "auto":
        if audio_seconds is None:
            raise ValueError(f"{shot['id']}: auto duration requires narration.")
        value = audio_seconds + .15
    else:
        value = float(requested)
        if audio_seconds is not None and audio_seconds > value + .02:
            raise ValueError(f"{shot['id']}: narration is {audio_seconds:.2f}s but shot is {value:.2f}s. Use auto duration.")
    if not math.isfinite(value) or not .1 <= value <= 120:
        raise ValueError("Each shot must have a finite duration between 0.1 and 120 seconds.")
    return math.ceil(value * fps) / fps


def render(manifest: str, output: str, width: int | None = None, allow_silent: bool = False) -> dict:
    data = load_project(manifest)
    technical = bool(data.get("technical_test"))
    if allow_silent and not technical:
        raise ValueError("Silent fallback is reserved for labeled technical tests.")
    original_width, original_height = int(data.get("width", 1080)), int(data.get("height", 1920))
    w = width or original_width
    h = round(original_height * w / original_width / 2) * 2
    fps = int(data.get("fps", 30))
    if w < 128 or w > 3840 or w % 2 or h < 128 or fps not in {24, 25, 30, 60}:
        raise ValueError("Use even dimensions and a supported frame rate.")
    target = project_path(output)
    target.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg = executable("ffmpeg")
    with tempfile.TemporaryDirectory(prefix="studio-render-") as temp:
        work = Path(temp)
        parts = []
        timings = []
        elapsed = 0.0
        for index, shot in enumerate(data["shots"]):
            audio = project_path(shot["audio"]) if shot.get("audio") else None
            if audio and not audio.is_file():
                raise FileNotFoundError(f"Missing narration: {audio}. Run make_voice.py or record it.")
            if not audio and not (allow_silent and technical):
                raise ValueError(f"{shot['id']}: missing narration; production renders require audio.")
            seconds = shot_duration(shot, audio, fps)
            video = project_path(shot["video"]) if shot.get("video") else None
            image = project_path(shot["image"]) if shot.get("image") else None
            source = video or image
            if source is None or not source.is_file():
                raise FileNotFoundError(f"{shot['id']}: missing visual asset: {source}")
            caption = work / f"caption_{index:03}.png"
            caption_image(shot.get("caption", ""), caption, w, h, technical)
            args = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y"]
            if video:
                args += ["-i", str(source)]
            else:
                args += ["-loop", "1", "-framerate", str(fps), "-i", str(source)]
            args += ["-loop", "1", "-framerate", str(fps), "-i", str(caption)]
            if audio:
                args += ["-i", str(audio)]
            else:
                args += ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
            base = f"scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},setsar=1"
            if video:
                held = max(0., seconds - duration(video))
                if held > .1:
                    print(f"{shot['id']}: holding last video frame for {held:.2f}s; review this edit.", flush=True)
                base += f",fps={fps},tpad=stop_mode=clone:stop_duration={seconds:.6f}"
            else:
                mode = shot.get("motion", "zoom_in")
                frames = round(seconds * fps)
                expressions = {
                    "zoom_in": (f"1+0.07*on/{max(frames - 1, 1)}", "iw/2-iw/zoom/2", "ih/2-ih/zoom/2"),
                    "zoom_out": (f"1.07-0.07*on/{max(frames - 1, 1)}", "iw/2-iw/zoom/2", "ih/2-ih/zoom/2"),
                    "hold": ("1", "0", "0"),
                    "pan_right": ("1.08", f"(iw-iw/zoom)*on/{max(frames - 1, 1)}", "ih/2-ih/zoom/2"),
                    "pan_left": ("1.08", f"(iw-iw/zoom)*(1-on/{max(frames - 1, 1)})", "ih/2-ih/zoom/2"),
                }
                if mode not in expressions:
                    raise ValueError(f"Unknown motion: {mode}")
                z, x, y = expressions[mode]
                base += f",zoompan=z='{z}':x='{x}':y='{y}':d=1:s={w}x{h}:fps={fps}"
            filters = f"[0:v]{base},setpts=PTS-STARTPTS[b];[b][1:v]overlay=0:0:format=auto,format=yuv420p[v]"
            part = work / f"part_{index:03}.mp4"
            args += ["-filter_complex", filters, "-map", "[v]", "-map", "2:a:0",
                     "-t", f"{seconds:.6f}", "-r", str(fps), "-c:v", "libx264",
                     "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
                     "-af", "apad,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "2",
                     "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(part)]
            run(args)
            parts.append(part.name)
            timings.append({"id": shot["id"], "start": round(elapsed, 4), "duration": round(seconds, 4)})
            elapsed += seconds
            print(f"Rendered {shot['id']}: {seconds:.2f}s", flush=True)
        concat = work / "parts.txt"
        concat.write_text("".join(f"file '{name}'\n" for name in parts), encoding="utf-8")
        # Generated numeric names keep FFmpeg's concat file portable across Windows paths.
        run([ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "1",
             "-i", str(concat), "-map", "0:v:0", "-map", "0:a:0", "-c", "copy",
             "-movflags", "+faststart", str(target)])
    info = probe(target)
    visual = next(s for s in info["streams"] if s["codec_type"] == "video")
    if visual["width"] != w or visual["height"] != h or abs(float(info["format"]["duration"]) - elapsed) > .15:
        raise RuntimeError("Output dimensions or duration did not pass validation.")
    if abs(float(Fraction(visual["avg_frame_rate"])) - fps) > .01:
        raise RuntimeError("Unexpected output frame rate.")
    report = {"manifest": manifest, "output": str(target.relative_to(ROOT)), "width": w, "height": h,
              "fps": fps, "duration": float(info["format"]["duration"]), "technical_test": technical,
              "shots": timings, "new_api_charges_usd": 0,
              "review_required": ["Watch full edit", "Listen to narration", "Inspect captions on a phone"]}
    target.with_suffix(".render.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", default="projects/first_test/project.json")
    parser.add_argument("--out", default="output/first_test.mp4")
    parser.add_argument("--width", type=int, help="Optional smaller preview width, e.g. 540")
    parser.add_argument("--allow-silent", action="store_true", help="Only for manifests marked technical_test")
    args = parser.parse_args()
    try:
        print(json.dumps(render(args.project, args.out, args.width, args.allow_silent), indent=2))
    except (ValueError, RuntimeError, FileNotFoundError, KeyError) as exc:
        parser.exit(1, f"Render stopped: {exc}\n")


if __name__ == "__main__":
    main()
