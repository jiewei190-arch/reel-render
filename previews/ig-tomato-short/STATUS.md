STATE: ready

# "Dull blade vs 24 tomatoes": animated Short
Nothing has been uploaded. Zero credits were used: there's no voice and no generated media; all audio is procedural numpy.

## Deliverables
- **`short.mp4`:**
  - 1080x1920, 30 fps CFR, H.264 High, 46.0 s, 1380 frames, 0 irregular frame gaps.
  - Audio: AAC, -14.2 LUFS, true peak -1.3 dBTP.
  - Loop-clean: the last 0.4 s dissolves into frame 1, and the audio seam is room tone with short fades.
- **`stills/`:** `01_frame1_hook.png`, `02_payoff.png`, `03_bow.png`.
- **`payoff_preview.mp4`:** the early preview of the money shot (33–42 s).

## Beats (as built)
| Time | Beat |
|---|---|
| 0–4 s | Hook text "DULL BLADE vs 24 TOMATOES" on frame 1. The swipe bonks off the tomatoes and one rolls away whole. Sensei raises an eyebrow. |
| 4–9 s | The chef bites the cord and crosses the tasuki, with speed lines and a snap flash. Then a hero pose with a blade glint. |
| 9–26 s | Sharpening on 400 / 1000 / 6000 stones, with floating grit labels. Wide, side and macro shots. Slurry and sparkle glints. The edge highlight brightens on each stone. Ends on a mirror-glint reveal. |
| 26–33 s | Paper test: the hanging sheet slices into drifting pieces, then the paper tube splits. |
| 33–42 s | Payoff: one sweep, a freeze, then a slow-mo ripple as all 24 tomatoes fall into halves with juice droplets. Ends on a top-down hero shot. |
| 42–46 s | Sensei bows, palms together, with a bell. The chef's blade glints, then the video loops. |

**Captions** (yellow, safe zone): "Doesn't even cut." / "Ritual first." / "Coarse…" "Medium…" "Mirror." / "The paper test." / "One swing." / "Sensei approves."

## Originality
- **Characters:** the chef wears an indigo apron-coat with a white headband and rope tasuki. The sensei has a white beard and a grey kimono with hakama.
- **No likeness:** nothing copies the reel creator's look (bleached spiky hair, red happi coat, white tasuki).
- **Audio:** none from the reel, and no copyrighted music.

## Rebuild
```bash
node render.mjs --vertical --ss 1.25 --workers 3 --out short_video.mp4   # about 22 min
python3 audio/sfx.py                                                     # -> audio/build/mix.wav
```
Then do the loop-clean blend and mux. The ffmpeg command for that is in the commit history; it's the same as Fortnite's `tools/short.sh`.
