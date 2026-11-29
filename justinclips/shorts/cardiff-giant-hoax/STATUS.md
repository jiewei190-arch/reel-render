STATE: ready

# The Cardiff Giant — status

- `video.mp4`: 1080×1920, 24 fps, 777 frames, **32.38 s** (kit target ~20–35 s), H.264 + AAC, 15.5 MB. sha256 in `video.sha256`.
  Rendered in full in the cloud (whatif/aitrends-2d-studio, Toon 3D, SwiftShader, 3 workers, 10m43s).
- Audio: **-14.14 LUFS integrated, true peak -1.70 dBTP** (ffmpeg loudnorm measurement on the final file). audio/mix.py (music kit bed
  `curious` at -21 dB, ducked under the voice; kit SFX on beats/words), then justinclips/tools/finish_short.py: measured gain to -14 LUFS +
  alimiter (0.8) → muxed with -c:v copy and -t = the video length.
- Voice: Chatterbox D2 (exaggeration 0.3, cfg 0.3) via whatif/voice/chatterbox_d2.py (raw take 35.95 s, seed 7 except line 4 = seed 11).
  Tightened by projects/cardiff-giant-hoax/tighten_vo.py at atempo 1.06: gaps 0.26 s, internal pauses ≤ 0.24 s, the "..." beats kept at
  0.45–0.5 s (lines 7 and 9), +0.25 s before the loop line, +0.15 s before the closer → 32.3 s. Per-line QA passed on every line except line 5,
  where Whisper writes "$23,000" for "23,000 dollars" (format only, same words).
- **Whisper QA** (faster-whisper small.en, beam 5) on the final video.mp4: **104/104 script words** (numbers spelled out, "$" and "P.T."
  normalised). Heard: "...In 1869, well-diggers dug it up. A syndicate reportedly paid $23,000 for a share. P.T. Barnum offered $50,000.
  They said no..." Numbers/years are spoken as words, captions show digits (1869, 23,000, 50,000).
  One thing worth a listen: line 9's last part "...a fake." comes out with a slight rising (question-like) intonation; Whisper writes "A fake?".
- Contact sheet (`contact_sheet.png`, made from the final file with justinclips/tools/contact_sheet.py; checked): frame 1 is already moving
  (shovel scraping, dirt flying, frozen farmhands with ! and sweat, gasping crowd) with the kit hook caption **BURIED GIANT?** centre-top,
  below the top bar; word captions (y 0.72) and stamps/chips stay out of the Shorts UI zones (top bar, right buttons, bottom title area);
  the LAST frame = frame 1's camera and poses → hard cut back to frame 1 loops cleanly.
  Known small things left: in s07's punch-in a queue member's head sits large in the foreground; in s12 the two giants are partly hidden
  behind the owner and the showman; Hull's beard reads as a dark chin.
- Kit rules: hook caption on frame 1; kit captions used: BURIED GIANT? / LOST AN ARGUMENT / SO HE BUILT ONE / BURIED IT / 1869 / PAY TO LOOK /
  BARNUM'S COPY / SUED FOR 'FAKE' / FAKE IS FAKE (tiny, on the gavel) / LOST AN ARGUMENT (loop shot, same pose as shot 2).
  17 shots, cut every 0.9–3.3 s (avg 1.9 s); reaction FX after the reveals (!, ???, sweat, steam, sparkles, shake, flash);
  closer "Subscribe for more." 1.29 s, then the hard cut to frame 1.
- Shot times: s01 0.00–1.49 · s02 1.49–2.56 · s03 2.56–3.96 · s04 3.96–6.10 · s05 6.10–8.08 · s06 8.08–10.78 · s07 10.78–14.04 · s08 14.04–15.86 ·
  s09 15.86–16.80 · s10 16.80–18.62 · s11 18.62–20.94 · s12 20.94–22.71 · s12b 22.71–24.26 · s13 24.26–26.61 · s14 26.61–28.06 · s15 28.06–31.08 · s16 31.08–32.38
- Nothing was posted, uploaded or logged in anywhere. No real people's likenesses, logos or flags; the "sucker born every minute" line is not used.

## Wording changes vs the kit (fact re-check, see sources.md)
- Kit line 3 "In 1869, George Hull had one carved from gypsum, buried it on a farm in Cardiff, New York, and had well diggers dig it up."
  → split into "George Hull had one carved from gypsum, and buried on a farm in Cardiff, New York." + "In 1869, well diggers dug it up."
  Wikipedia (and the Popular Science reprint on hoaxes.org): carved and buried in **1868** (burial late November 1868); only the discovery
  (October 16, 1869) was in 1869. The kit's caption 1869 stays on the dig-up shot, as in its shot list.
- Kit line 4 "A syndicate paid twenty-three thousand dollars for a share" → "A syndicate **reportedly** paid 23,000 dollars for a share":
  $23,000 is Wikipedia's figure; the second source gives $37,500 (for the giant) / $30,000 (a part interest).
- Kit line 5 (Barnum offered 50,000) kept: Wikipedia "$50,000 for the giant"; the reprint "reportedly over $50,000"; hoaxes.org says
  $60,000 for a three-month lease. All agree they refused.
- Lines 8–9 (the lawsuit and the judge) kept as in the kit: Wikipedia states both; hoaxes.org confirms the owners' lawsuit and that the judge
  would not hear it unless the original's genuineness was proven.
- Title shortened from 66 to 57 characters (UPLOAD.md).

## Rebuild (from whatif/aitrends-2d-studio; P=projects/cardiff-giant-hoax; Python tools in ~/.venvs/chatterbox from whatif/voice/setup_chatterbox.sh)
    ~/.venvs/chatterbox/bin/python ../voice/chatterbox_d2.py $P/input/voice_script.md $P/input/voiceover_raw.wav $P/input/voice_plain.txt --gap 0.3 --comma 0.15 --lead 0.15
    BEATS='{"10": 0.25, "11": 0.15}' MAXQ_LINE='{"7": 0.45, "9": 0.5}' ~/.venvs/chatterbox/bin/python $P/tighten_vo.py 1.06     # -> input/voiceover.wav (32.3 s)
    ~/.venvs/chatterbox/bin/python tools/transcribe.py --project $P --script $P/input/script.txt --lang en --model small
    python3 $P/make_shots.py                                   # shots_def.py + words.json -> story/shots.json
    CHROMIUM_PATH=/opt/pw-browsers/chromium node render.mjs --project $P --out $P/build/video_silent.mp4 --workers 3
    cd ../.. && python3 justinclips/tools/finish_short.py cardiff-giant-hoax   # mix, -14 LUFS master, mux, sha256, contact sheet

Deliverables: script.md, sources.md, UPLOAD.md, STATUS.md, contact_sheet.png (from the final), video.mp4, video.sha256.
