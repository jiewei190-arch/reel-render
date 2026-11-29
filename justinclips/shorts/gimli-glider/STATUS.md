STATE: ready

# The Gimli Glider: A Jet With No Fuel — status

- `video.mp4`: 1080×1920, 24 fps, 836 frames, **34.81 s** (kit: 20–35 s), H.264 + AAC. sha256 in `video.sha256`. Rendered in full in the cloud
  (Toon 3D, SwiftShader, 4 workers, ~7 min). Muxed with `-t` = the video length (no frame loss).
- Audio: **-14.0 LUFS integrated, true peak -2.8 dBTP** (ffmpeg ebur128 on the final file). audio/mix.py (music `toon3d:tense` -23 dB, kit SFX on
  words/beats: wind for the silent glide, beeps, knocks on the gauge, engine spin-down + fail, scratch/metal for the skid, success/crowd cheer),
  then the master step (`alimiter=limit=0.6` + `loudnorm=I=-13.9:TP=-1.5`). All SFX are from the kit's procedurally generated BEANMEN library.
- Voice: Chatterbox D2 (exaggeration 0.3, cfg 0.3) via whatif/voice/chatterbox_d2.py, raw take 38.7 s, tightened by tighten_vo.py at atempo 1.08
  (gaps 0.28 s, the two "..." beats kept, held beats after ENGINES QUIT, before the 69 reveal, the loop line and the closer) → 34.6 s of voice.
  Per-line Whisper QA: 10 of 11 lines word for word; line 2 was flagged only because Whisper writes "143 / 767 / 41,000" as digits while the TTS
  text spells them ("one forty-three", "seven sixty-seven", "forty-one thousand"). The voice script spells them that way on purpose
  (otherwise the TTS reads "one hundred forty-three"); the captions show the digits.
- **Whisper QA** (small.en, beam 5) on the final video.mp4 reads the script word for word except one word: with the music bed under it, it hears
  "at about 41,000 feet" as "had about 41,000 feet" (the voice-only pass heard "at about"). Closer "Subscribe for more." = 1.15 s of speech
  (< 1.5 s), then a hard cut back to frame 1.
- Contact sheet (contact_sheet.png, from the final file via justinclips/tools/contact_sheet.py): frame 1 / 1.5 s / 3.3 s with the Shorts UI zones,
  the last frame next to frame 1, one frame per shot. Checked: frame 1 is already moving (the jet glides, the needle twitches at E) with the hook
  caption NO FUEL centre-top below the top bar; word captions (y 0.72) and chips are clear of the right buttons and the bottom area; the last
  frame = frame 1's camera (loop). Fixed after the first sheets: the jet's own tail fin and then its wing filling the sky in frame 1 (camera
  moved up and back), a black sky past the camera's far plane, the cockpit camera too close to see the pilots' faces, the skid shot too tight,
  "LBS vs KG" in the bottom UI zone and "FAULTY GAUGE" touching the captions (moved up), the frame-1 gauge poking into the right-button zone
  (moved left; re-rendered).
- Rules: kit hook caption NO FUEL on frame 1; kit captions on screen: NO FUEL / 1983 / LBS vs KG / ENGINES QUIT / GLIDING / GIMLI /
  NOSE GEAR FAILED / GUARDRAIL / 69 ON BOARD; 19 shots + 2 internal hard cuts (s04 on "Boeing", s17 on "flew"), average 1.8 s; reaction FX after
  the reveals ("???", "!", sweat, sparkles, shake). Loop per the kit: line 10 echoes line 1, the gauge drops to E again (NO FUEL), and the closer
  settles on frame 1's framing. Generic toon jet (plain white, grey belly, plain blue-grey fin: no airline name, logo, livery or registration);
  generic toon pilots, driver and passengers. No crash or injury visuals: a cartoon skid with sparks and dust, then everybody walks off and cheers.
- Shot list change vs the kit: the kit's 3–6 s calendar beat (JULY 23, 1983) is folded into frame 1 as a "1983" chip, because the narrator says
  "1983" at 0.3 s. Shot ids keep the gap (no s02).
- Shot times: s01 0.00–1.97 · s03 1.97–4.52 · s04 4.52–7.62 · s05 7.62–9.72 · s06 9.72–12.36 · s07 12.36–13.98 · s08 13.98–15.34 · s09 15.34–16.65 ·
  s10 16.65–17.95 · s11 17.95–19.71 · s12 19.71–21.08 · s13 21.08–22.50 · s14 22.50–23.99 · s15 23.99–26.21 · s16 26.21–27.26 · s17 27.26–30.38 ·
  s18 30.38–31.64 · s19 31.64–33.40 · s20 33.40–34.81
- Nothing was posted, uploaded or logged in anywhere.

## Fact re-check (Wikipedia + AOPA Pilot 2000; details in sources.md)
- All ten lines hold, so no script line was changed. Nuances, kept within the kit's wording:
  - Line 2 "at about forty-one thousand feet": the emergency began at the 41,000 ft cruise and the glide started from there (Wikipedia);
    AOPA notes the fuel finally ran out as it descended, hence the kit's "about".
  - Line 3: Wikipedia lists more contributing factors (maintenance and procedure failures); the kit line names the two main ones, which both sources state.
  - Line 5: Captain Pearson flew the glide; First Officer Quintal proposed Gimli. "glided the plane toward Gimli" is accurate.
  - Line 6 "now a racetrack": part of the old base had become a racing complex, and the runway was used as a drag strip (Wikipedia, AOPA).
  - Line 8: 0 deaths, and 10 minor injuries, mostly from the evacuation slides. These aren't mentioned or shown.
  - Line 9: retired in 2008 per Wikipedia, so 25 more years. The AOPA article (2000) confirms it was repaired and back in service.
- The kit's "Excluded or flagged" items are out: no bicycles, no race in progress, no crowd; who made the unit error is not stated (the truck
  driver is a symbolic picture of the mix-up, per the kit).
- Extra-source note: CBC, FAA, NYT, Smithsonian and Wired pages refused automated reading from this environment; AOPA Pilot was readable.

## Rebuild (from whatif/aitrends-2d-studio; P=projects/gimli-glider; Python tools in ~/.venvs/chatterbox)
    ~/.venvs/chatterbox/bin/python ../voice/chatterbox_d2.py $P/input/voice_script.md $P/input/voiceover_raw.wav $P/input/voice_plain.txt --gap 0.3 --comma 0.15 --lead 0.15
    ~/.venvs/chatterbox/bin/python $P/tighten_vo.py 1.08                     # -> input/voiceover.wav (34.6 s)
    ~/.venvs/chatterbox/bin/python tools/transcribe.py --project $P --script $P/input/script.txt --lang en --model small   # script.txt keeps the digits
    python3 $P/make_shots.py                                                  # -> story/shots.json
    CHROMIUM_PATH=/opt/pw-browsers/chromium node render.mjs --project $P --out $P/build/video_silent.mp4 --workers 4
    ~/.venvs/chatterbox/bin/python audio/mix.py --project $P
    ffmpeg -i $P/build/mix.wav -af "alimiter=limit=0.6:attack=3:release=60:level=false,loudnorm=I=-13.9:TP=-1.5:LRA=11" -ar 48000 $P/build/mix_master.wav
    ffmpeg -i $P/build/video_silent.mp4 -i $P/build/mix_master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -t 34.81 ../../justinclips/shorts/gimli-glider/video.mp4

Deliverables: script.md, sources.md, UPLOAD.md, STATUS.md, contact_sheet.png (from the final), video.mp4, video.sha256.
