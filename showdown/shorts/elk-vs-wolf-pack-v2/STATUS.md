STATE: ready

# Bull Elk vs Wolf Pack v2 — status (no narration, more fighting)

- `video.mp4`: 1080×1920, 24 fps, 919 frames, **38.4 s**, H.264 + AAC. sha256 in `video.sha256`. v1 (`../elk-vs-wolf-pack/`) is unchanged.
- **No voice.** The story is told by text stamps (1-4 words), an original synthesized drum-driven score (100 bpm, D minor: taiko toms,
  kick/snare/hats, distorted bass ostinato, brass-ish stabs; `make_audio.py`) and synthesized SFX: wolf growls/snarls, elk bugle and grunt,
  hoof thuds, dirt, whooshes, big impacts, crowd "ooh"/"OHHH" (all original synths, no samples), plus a few kit sounds (bells, swoosh, rumble).
- Audio master: **-13.9 LUFS integrated, peak -1.6 dBFS** (ffmpeg ebur128 on the final file). mix.py's single-pass loudnorm overshot
  (-13.6 LUFS / +0.7 dBFS), so the mix was re-mastered with a limiter + two-pass loudnorm and re-muxed (video stream copied).
- **Fight share: 69 %** (f06-f25 = 26.6 s of 38.4 s), in the requested order: circle + test → lunge at the flank, the bull spins →
  antler sweep, a wolf tumbles back (slow-mo) → rear-up + front-hoof strike (slow-mo, white impact frame) → wolves try to split the herd,
  the bull cuts them off → second wave (kick, then antler hit in slow-mo) → the bull charges → the pack scatters and retreats (one limping).
- 29 shots of 0.7-2.4 s; 3 slow-mo hits with speed ramps; whipBlur/flash transitions; camera shake, white impact frames, impact stars,
  dust, kicked-up dirt/snow, speed lines, zoom punch-ins (f10, f15, f22). Low hero angles on the elk, close-ups on antlers and the wolf's face.
- Text stamps: WHO WINS? · 700 LB · 30 LB OF ANTLERS · 110 LB · 35 MPH · ROUND 1/2/3 · SECOND WAVE · CHARGE! · SCATTER · PAST 4 WOLVES ·
  BIGGER ≠ BETTER · MOST HUNTS FAIL · WINNER. Facts in sources.md.
- Opens on 1.2 s of standoff + WHO WINS?; ends on the WINNER slam, then a 1.2 s dolly back into frame 1's exact layout → loops.
- v1 fixes kept: the WHO WINS? title is fitted to 84 % of the frame width (no edge clipping); stat cards are now 1-second slams with no slide
  (no mid-slide frames), and round banners shrink/fade out instead of sliding off.
- No gore: no bite ever lands (the bull spins away / strikes first); hits are stars, dust and recoil; the wolves limp off; nobody dies.
- Contact sheet (`contact_sheet.png`, from the final file, every 1.6 s): checked. Blurred / white frames in it are the whipBlur and flash
  transitions and impact frames, as intended. Known small issues: in f03 (≈2.3 s) the swinging antler briefly fills the lens; some foot
  sliding while animals translate; s17-s18 herd shots are busy at phone size.
- Render: 8m52s full 1080×1920 with 4 workers (SwiftShader). Nothing was posted, uploaded or logged in anywhere. Cost: $0.

## Rebuild (from whatif/aitrends-2d-studio)
    python3 projects/elk-vs-wolf-pack-v2/build_shots.py                      # story/shots.json + config.json (shot list, SFX cues)
    ~/.venvs/chatterbox/bin/python projects/elk-vs-wolf-pack-v2/make_audio.py  # input/music.wav, input/silence.wav, sfx/*.wav
    CHROMIUM_PATH=/opt/pw-browsers/chromium node render.mjs --project projects/elk-vs-wolf-pack-v2 --workers 4 --out projects/elk-vs-wolf-pack-v2/build/video_silent.mp4
    ~/.venvs/chatterbox/bin/python audio/mix.py --project projects/elk-vs-wolf-pack-v2 --video projects/elk-vs-wolf-pack-v2/build/video_silent.mp4
    # then the limiter + two-pass loudnorm master (see git log of this commit / NOTES.md)
