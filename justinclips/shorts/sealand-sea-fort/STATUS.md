STATE: ready

# Sealand: The 'Country' on a Sea Fort — status

- `video.mp4`: 1080×1920, 24 fps, 844 frames, **35.17 s** (kit target ~20–35 s; the kit's 10 lines + closer at a readable pace), H.264 + AAC, 17.9 MB.
  sha256 in `video.sha256`. Rendered in full in the cloud (whatif/aitrends-2d-studio, Toon 3D, SwiftShader, 4 workers, 11m25s).
- Audio: **-14.14 LUFS integrated, true peak -1.40 dBTP** (ffmpeg loudnorm measurement on the final file). audio/mix.py (music kit bed
  `mystery` at -21 dB, ducked under the voice; kit SFX on beats/words), then justinclips/tools/finish_short.py (measured gain to -14 LUFS +
  alimiter 0.8, mux with -c:v copy and -t = the video length).
- Voice: Chatterbox D2 (exaggeration 0.3, cfg 0.3) via whatif/voice/chatterbox_d2.py, raw take 41.0 s (seed 7). Two lines re-taken and
  spliced (splice_vo.py; the original take is kept as input/voiceover_raw.orig.wav):
  line 3 with the TTS spelling "Sea Land" (Whisper heard "Sealand" as "sealant"; the re-take reads "Sealand"), line 2 with seeds 5/13/29/41
  (seed 5 kept). Tightened by tighten_vo.py: atempo 1.12 (line 2 at 1.02 and line 3 at 1.04 so the name stays clear), gaps 0.22 s, the "..."
  beats kept at 0.4 s (lines 3 and 9), +0.2 s before the loop line → 35.0 s.
- **Whisper QA** (faster-whisper small.en, beam 5) on the final video.mp4: 107 of 109 script words (quote marks normalised). The two misses are
  transcription artefacts, not wrong words: "sea fort" written as one word ("seafoort") and "Paddy" written "Patti" (US flap-T homophone;
  every one of 7 takes gave "Patti"). **Worth one listen at ~1.8 s and ~4.3 s before upload.** Years spoken as words, captions show
  digits (1967, 1978, 2024). The voice script spells "unrecognized" (z) for the TTS/QA; captions keep the kit's "unrecognised".
- Contact sheet (`contact_sheet.png`, made from the final file with justinclips/tools/contact_sheet.py; checked): frame 1 is already moving
  (the flag is being planted, waves, sparkles) with the kit hook caption **HIS OWN 'COUNTRY'** centre-top below the top bar; the small
  UNRECOGNISED MICRONATION tag sits just under the top bar in every shot; word captions (y 0.72) and stamps stay clear of the Shorts UI zones;
  the LAST frame = frame 1's camera and pose → hard cut back to frame 1 loops (the flag lifts and is planted again).
  Known small things left: the crown clips the top of some close-ups; the NOBLE TITLES stamp lands behind the crown for its first frames.
- Kit rules: captions HIS OWN 'COUNTRY' / 1967 / PIRATE RADIO / SEALAND / UNRECOGNISED / WARNING SHOTS / COURT / FLAG. ANTHEM. PASSPORTS. /
  1978 COUP / NOBLE TITLES / UNRECOGNISED (pull-back to the fort from shot 1). 'Country' is always in quote marks (hook, line 9 caption,
  checklist). The resident count is shown as "AS OF 2024". 18 shots, cut every 1.1–2.9 s (avg 2.0 s); reaction FX after the reveals
  (!!, sweat, sparkles, shake, speed lines, flash); closer "Subscribe for more." 1.33 s, then the hard cut to frame 1.
- Shot times: s01 0.00–2.72 · s01b 2.72–4.24 · s02 4.24–7.14 · s03 7.14–9.22 · s04 9.22–10.62 · s05 10.62–13.44 · s06 13.44–15.58 · s07 15.58–16.78 ·
  s08 16.78–18.91 · s08b 18.91–20.33 · s09 20.33–22.57 · s09b 22.57–23.70 · s10 23.70–25.60 · s11 25.60–28.20 · s12 28.20–30.23 · s12b 30.23–31.64 ·
  s13 31.64–33.82 · s14 33.82–35.17
- No real flags or logos: the flag is a made-up homemade one (yellow, a big S), not Sealand's real flag; all people are generic toons
  (no likenesses); nobody is shown hurt, no weapon is shown (the warning shots are a tiny puff + "pop").
- Nothing was posted, uploaded or logged in anywhere.

## Wording changes vs the kit (fact re-check, see sources.md)
- Line 1 "a man took over an abandoned sea fort and declared it a country" → "a man declared a disused sea fort his own country":
  the fort was decommissioned but not empty (line 2: he took it from pirate radio broadcasters), and HM Fort Roughs (Wikipedia) dates
  the first landing to 1966; the 2 September 1967 declaration is in both articles. Title: "an Abandoned" dropped too (also needed for ≤60 chars).
- Line 6 "German mercenaries" → "German and Dutch mercenaries" (Wikipedia: "hired several German and Dutch mercenaries"; HM Fort Roughs: "some
  other Germans and Dutchmen").
- Line 9 caption shows 'country' in quote marks (the kit: no claim that Sealand is a legal country).
- Second source: independent news pages (BBC, Guardian, NYT, Atlantic, CBS, NPR, Britannica, Atlas Obscura) could not be fetched from this
  cloud environment, so the second check is the separate Wikipedia article on the fort (with its own book source). Noble titles and the
  2024 resident count are confirmed by the Sealand article only. Worth a human spot-check against a news source.

## Rebuild (from whatif/aitrends-2d-studio; P=projects/sealand-sea-fort; Python tools in ~/.venvs/chatterbox from whatif/voice/setup_chatterbox.sh)
    ~/.venvs/chatterbox/bin/python ../voice/chatterbox_d2.py $P/input/voice_script.md $P/input/voiceover_raw.wav $P/input/voice_plain.txt --gap 0.3 --comma 0.15 --lead 0.15
    ~/.venvs/chatterbox/bin/python ../voice/chatterbox_d2.py $P/input/fix3.md $P/input/fix3.wav --gap 0.3 --lead 0.0
    ~/.venvs/chatterbox/bin/python ../voice/chatterbox_d2.py $P/input/fix2.md $P/input/fix2.wav --gap 0.3 --lead 0.0 --seeds 5,13,29,41
    ~/.venvs/chatterbox/bin/python $P/splice_vo.py 3 fix3.wav 2 fix2.wav
    GAP=0.22 SPEED_LINE='{"2": 1.02, "3": 1.04}' BEATS='{"10": 0.2, "11": 0.12}' MAXQ_LINE='{"3": 0.4, "9": 0.4}' ~/.venvs/chatterbox/bin/python $P/tighten_vo.py 1.12
    ~/.venvs/chatterbox/bin/python tools/transcribe.py --project $P --script $P/input/script.txt --lang en --model small
    python3 $P/make_shots.py
    CHROMIUM_PATH=/opt/pw-browsers/chromium node render.mjs --project $P --out $P/build/video_silent.mp4 --workers 4
    cd ../.. && python3 justinclips/tools/finish_short.py sealand-sea-fort

Deliverables: script.md, sources.md, UPLOAD.md, STATUS.md, contact_sheet.png (from the final), video.mp4, video.sha256.
