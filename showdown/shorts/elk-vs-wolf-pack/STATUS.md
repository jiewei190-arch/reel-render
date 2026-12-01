STATE: ready

# Bull Elk vs Wolf Pack — status (Animal Survival Showdown #1, niche test)

- `video.mp4`: 1080×1920, 24 fps, 1145 frames, 47.72 s, H.264 + AAC, 27.5 MB. sha256 in `video.sha256`.
- Audio: mix.py master **-14.0 LUFS integrated, peak -1.2 dBFS** (ffmpeg ebur128 on the final file). Music: kit "upbeat" at -19 dB, 38 SFX cues
  (whooshes, impacts, punches, bells, crowd "ooh"/gasp).
- Voice: Chatterbox D2 (exaggeration 0.3, cfg 0.3), 12 lines, all QA OK; tightened to 47.4 s (1.08x, pauses capped 0.3 s).
  Line 12 reworded ("Winner: the healthy bull" → "The winner: a healthy bull elk") because Whisper heard "bull" as "bowl" on all 3 seeds.
- **Whisper QA (small.en) on the final mp4: 165/165 words match the script (100 %).**
- Contact sheet (`contact_sheet.png`, from the final file, every 2.4 s): checked; no dead frames, no clipped captions/cards; captions at 72 %
  height (clear of the Shorts UI); round banners and stat cards sit above the animals. The last frame lands on frame 1's layout (loop).
- Framing fixes from the WIP pass: frame 1 now shows the whole elk + three wolves; stat cards no longer cover the head/antlers;
  wolf-card notes moved to the label line (no overlap).
- Shots: s01 0.00–3.82 · s02 3.82–8.28 · s03 8.28–12.24 · s04 12.24–17.76 · s05 17.76–19.36 · s06 19.36–22.46 · s07 22.46–25.54 ·
  s08 25.54–28.76 · s09 28.76–30.90 · s10 30.90–37.22 · s11 37.22–41.96 · s12 41.96–47.72
- Facts: every number in sources.md with two sources; nothing invented; "about" on every figure. No gore: hits are stars/dust/recoil.
- Nothing was posted, uploaded or logged in anywhere. Cost: $0 (local Chatterbox, CC0 models, kit audio).

## Rebuild
See NOTES.md "Pipeline used" (project: whatif/aitrends-2d-studio/projects/elk-vs-wolf-pack).
