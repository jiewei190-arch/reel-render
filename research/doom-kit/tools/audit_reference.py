#!/usr/bin/env python3
"""Audit a LOCAL video. This utility never downloads media.

Requirements: Python 3.9+, Pillow, ffmpeg and ffprobe on PATH.
Default: scan every decoded video frame, export 2 fps samples, a 12 fps
opening, scene-change candidates and contact sheets. --every-frame also
exports every decoded frame. Exporting is not the same as visual review.
"""
import argparse
import csv
from fractions import Fraction
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys


def run(command, log_path=None):
    if log_path:
        with log_path.open('w', encoding='utf-8') as log:
            result = subprocess.run(command, stdout=subprocess.DEVNULL,
                                    stderr=log, text=True)
        if result.returncode:
            tail = log_path.read_text(encoding='utf-8', errors='replace')[-4000:]
            raise RuntimeError(f'Command failed; see {log_path}\n{tail}')
        return None
    return subprocess.check_output(command, text=True)


def sha256(path):
    digest = hashlib.sha256()
    with path.open('rb') as f:
        for part in iter(lambda: f.read(1024 * 1024), b''):
            digest.update(part)
    return digest.hexdigest()


def checksum_rows(path):
    time_base = None
    index = 0
    for line in path.read_text().splitlines():
        if line.startswith('#tb 0:'):
            time_base = Fraction(line.split(':', 1)[1].strip())
        if line.startswith('#') or not line.strip():
            continue
        fields = [p.strip() for p in line.split(',')]
        if len(fields) != 6 or time_base is None:
            raise ValueError('Unrecognized framemd5 structure')
        yield {'decoded_index': index, 'pts': int(fields[2]),
               'timestamp_seconds': float(int(fields[2]) * time_base),
               'duration_ticks': int(fields[3]), 'md5': fields[5]}
        index += 1


def parse_showinfo(path):
    result = []
    pattern = re.compile(r'\bn:\s*(\d+)\s+pts:\s*(-?\d+)\s+pts_time:([\d.eE+\-]+)')
    for line in path.read_text(errors='replace').splitlines():
        match = pattern.search(line)
        if match:
            result.append({'export_index': int(match[1]),
                           'timestamp_seconds': float(match[3])})
    return result


def write_csv(path, rows, fieldnames):
    with path.open('w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


def export_frames(source, out, kind, scale, fps=None, opening_seconds=None,
                  scene_threshold=None):
    directory = out / kind
    directory.mkdir()
    vf = []
    if fps is not None:
        vf.append(f'fps={fps}')
    if scene_threshold is not None:
        vf.append(f"select='gt(scene,{scene_threshold})'")
    vf.extend([scale, 'showinfo'])
    log = out / 'logs' / f'{kind}.log'
    command = ['ffmpeg', '-nostdin', '-hide_banner', '-y', '-copyts',
               '-i', str(source), '-map', '0:v:0', '-an', '-sn']
    if opening_seconds is not None:
        command.extend(['-t', str(opening_seconds)])
    command.extend(['-vf', ','.join(vf), '-fps_mode', 'passthrough',
                    '-q:v', '2', str(directory / 'frame_%07d.jpg')])
    run(command, log)
    times = parse_showinfo(log)
    images = sorted(directory.glob('frame_*.jpg'))
    if len(times) != len(images):
        raise ValueError(f'{kind}: {len(times)} timestamps for {len(images)} images')
    for rec, image in zip(times, images):
        rec['image'] = str(image.relative_to(out))
        rec['timestamp_kind'] = ('resampled_output_grid' if fps is not None
                                 else 'preserved_frame_pts')
        rec['visually_reviewed'] = False
    write_csv(out / f'{kind}_index.csv', times,
              ['export_index', 'timestamp_seconds', 'image', 'timestamp_kind',
               'visually_reviewed'])
    return times


def sheets(out, kind, records):
    from PIL import Image, ImageDraw, ImageFont
    directory = out / 'contact_sheets' / kind
    directory.mkdir(parents=True)
    try:
        font = ImageFont.truetype('DejaVuSans.ttf', 15)
    except OSError:
        font = ImageFont.load_default()
    for page, offset in enumerate(range(0, len(records), 12)):
        subset = records[offset:offset + 12]
        sheet = Image.new('RGB', (960, 840), '#f4f1e8')
        draw = ImageDraw.Draw(sheet)
        for j, rec in enumerate(subset):
            image = Image.open(out / rec['image']).convert('RGB')
            image.thumbnail((320, 180))
            x, y = (j % 3) * 320, (j // 3) * 210
            sheet.paste(image, (x + (320 - image.width) // 2, y))
            t = rec['timestamp_seconds']
            label = f"#{rec['export_index']:06d}  {t:.3f}s"
            draw.text((x + 5, y + 185), label, fill='#202c33', font=font)
        sheet.save(directory / f'sheet_{page:05d}.jpg', quality=90)
    return (len(records) + 11) // 12


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('video', type=Path)
    parser.add_argument('--output', type=Path, default=Path('full_audit'))
    parser.add_argument('--sample-fps', type=float, default=2)
    parser.add_argument('--opening-fps', type=float, default=12)
    parser.add_argument('--opening-seconds', type=float, default=33)
    parser.add_argument('--scene-threshold', type=float, default=0.22)
    parser.add_argument('--width', type=int, default=640,
                        help='Maximum output width; images are never enlarged')
    parser.add_argument('--every-frame', action='store_true')
    args = parser.parse_args()
    source = args.video.expanduser().resolve()
    out = args.output.expanduser().resolve()
    if not source.is_file():
        parser.error('Input must be an existing local file')
    if not (0 < args.sample_fps <= 120 and 0 < args.opening_fps <= 120):
        parser.error('Frame sample rates must be in (0, 120]')
    if args.width < 32 or args.width > 7680 or args.opening_seconds <= 0:
        parser.error('Invalid image width or opening duration')
    if not 0 < args.scene_threshold < 1:
        parser.error('Scene threshold must be between 0 and 1')
    if out.exists() and (not out.is_dir() or any(out.iterdir())):
        parser.error('Use an empty output directory to preserve existing work')
    for binary in ['ffmpeg', 'ffprobe']:
        if not shutil.which(binary):
            parser.error(f'{binary} is required on PATH')
    try:
        import PIL  # noqa: F401
    except ImportError:
        parser.error('Pillow is required: python -m pip install Pillow')
    out.mkdir(parents=True, exist_ok=True)
    (out / 'logs').mkdir()
    metadata = json.loads(run(['ffprobe', '-v', 'error', '-show_streams',
                               '-show_format', '-of', 'json', str(source)]))
    (out / 'probe.json').write_text(json.dumps(metadata, indent=2))
    ledger = out / 'all_decoded_frames.framemd5'
    print('Decoding every frame into a checksum and timestamp ledger...', flush=True)
    run(['ffmpeg', '-nostdin', '-hide_banner', '-y', '-copyts', '-i', str(source),
         '-map', '0:v:0', '-an', '-sn', '-fps_mode', 'passthrough',
         '-f', 'framemd5', str(ledger)], out / 'logs/checksums.log')
    decoded = list(checksum_rows(ledger))
    if not decoded:
        raise ValueError('No video frames decoded')
    write_csv(out / 'all_decoded_frame_times.csv', decoded,
              ['decoded_index', 'pts', 'timestamp_seconds', 'duration_ticks', 'md5'])
    scale = f"scale=w='min({args.width},iw)':h=-2"
    exports = {}
    print('Exporting regular samples, opening frames and scene candidates...', flush=True)
    exports['samples'] = export_frames(source, out, 'samples', scale,
                                      fps=args.sample_fps)
    exports['opening'] = export_frames(source, out, 'opening', scale,
                                      fps=args.opening_fps,
                                      opening_seconds=args.opening_seconds)
    exports['scene_candidates'] = export_frames(
        source, out, 'scene_candidates', scale,
        scene_threshold=args.scene_threshold)
    if args.every_frame:
        print('Exporting every decoded frame; this can create a large folder...', flush=True)
        exports['every_frame'] = export_frames(source, out, 'every_frame', scale)
        if len(exports['every_frame']) != len(decoded):
            raise ValueError('Every-frame export count differs from checksum ledger')
    counts = {}
    for kind, records in exports.items():
        counts[kind] = {'images': len(records),
                        'contact_sheets': sheets(out, kind, records)}
    manifest = {
        'input_local_file': str(source), 'input_sha256': sha256(source),
        'input_size_bytes': source.stat().st_size,
        'decoded_frame_count': len(decoded),
        'decoded_first_timestamp_seconds': decoded[0]['timestamp_seconds'],
        'decoded_last_timestamp_seconds': decoded[-1]['timestamp_seconds'],
        'all_frames_decoded': True, 'all_frames_exported': args.every_frame,
        'all_frames_visually_reviewed': False,
        'audio_reviewed': False, 'exports': counts,
        'settings': {k: v for k, v in vars(args).items()
                     if k not in ['video', 'output']},
        'notes': [
            'Checksum decoding proves processing, not visual inspection.',
            'Scene candidates are threshold detections, not a verified cut list.',
            'Regular/opening samples have resampled grid timestamps.',
            'Scene/every-frame exports retain source-frame presentation timestamps.',
            'Output scaling affects detail; use --width 1920 when needed.',
            'Repeated decoded checksums alone do not establish character animation cadence.'
        ]
    }
    (out / 'audit_manifest.json').write_text(json.dumps(manifest, indent=2))
    print(json.dumps({'output': str(out), 'decoded_frames': len(decoded),
                      'exports': counts}, indent=2))


if __name__ == '__main__':
    try:
        main()
    except (RuntimeError, ValueError, subprocess.CalledProcessError) as exc:
        print(f'Audit failed: {exc}', file=sys.stderr)
        sys.exit(1)
