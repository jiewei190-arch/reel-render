# Local reference audit

Requires Python 3.9+, Pillow, FFmpeg and ffprobe. Supply an existing local video file. This utility does not download from YouTube.

Default command:

    python audit_reference.py reference.mp4 --output full_audit

Export every decoded frame:

    python audit_reference.py reference.mp4 --output full_audit_all --every-frame

Options: --sample-fps 2, --opening-fps 12, --opening-seconds 33, --scene-threshold 0.22, --width 640. Use --width 1920 for larger analysis images; existing source pixels are never enlarged. The output directory must be empty. Every-frame exports can create a large folder.

The manifest separates decoding, exporting and visual review. It never automatically marks the video as visually reviewed. Scene detections are candidates, not a verified cut list. Grid samples have output-grid timestamps; source-PTS exports are labeled separately. Open the contact sheets and native-cadence sequences to assess motion.

Validation performed here: a synthetic two-second 24 fps red/blue clip with a known cut at 1.000 seconds. The utility decoded 48 frames, exported all 48 in every-frame mode, exported 4 regular samples, 24 opening samples and one scene candidate at 1.000 seconds. This confirms basic operation only; it was not run on the inaccessible reference video.
