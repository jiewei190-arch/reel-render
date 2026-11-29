STATE: ready

# Sir Nils Olav: The Knighted Penguin — status

- `video.mp4`: 1080×1920, 24 fps, 745 frames, **31.03 s** (kit: 20–35 s), H.264 + AAC, 17 MB. sha256 in `video.sha256`. Rendered in full in the cloud
  (Toon 3D, SwiftShader, 4 workers, ~9 min). Muxed with `-t` = the video length (no frame loss).
- Audio: **-14.0 LUFS integrated, true peak -2.4 dBTP** (ffmpeg ebur128 on the final file). audio/mix.py (music `toon3d:curious` -22 dB, kit SFX
  on words/beats: sword taps, stamps, pops, footsteps, coins, chime), then the master step (`alimiter=limit=0.6` + `loudnorm=I=-13.6:TP=-1.5`).
  SFX are all from the kit's procedurally generated BEANMEN library (toon3d:*); no recordings.
- Voice: Chatterbox D2 (exaggeration 0.3, cfg 0.3) via whatif/voice/chatterbox_d2.py, raw take 33.7 s, tightened by tighten_vo.py at atempo 1.06
  (gaps 0.28 s, the "knighted... at the zoo" beat kept, a held beat before the loop line and the closer) → 30.8 s of voice.
  Per-line Whisper QA: 9 of 11 lines word for word; lines 3 and 5 were flagged only for spelling ("Kings" for "King's", "Sargent" for "Sergeant"):
  the audio says the right words.
- **Whisper QA** (small.en, beam 5) on the final video.mp4 reads all 86 words of the script (apostrophe-only difference: "Kings Guard").
  Closer "Subscribe for more." = 1.17 s of speech (< 1.5 s), then a hard cut back to frame 1. Numbers spoken as words, captions show digits (1972, 2008).
- Contact sheet (contact_sheet.png, from the final file via justinclips/tools/contact_sheet.py): frame 1 / 1.5 s / 3.3 s with the Shorts UI zones,
  the last frame next to frame 1, one frame per shot. Checked: frame 1 is already moving (the sword is mid-tap, sparkles) with the hook caption
  SIR PENGUIN centre-top below the top bar; the word captions (y 0.72) and all chips are clear of the right buttons and the bottom area; the last
  frame = frame 1's camera and pose (loop). Fixed after the first sheets: the penguin's yellow chest patch swallowed its face (resized, bigger head
  and bill), cameras too tight for 9:16 (s04, s06, s08, s13–s15), the EDINBURGH ZOO board text clipped, the "???" penguins hidden behind the hats
  (s10 now has three penguins by the rail), and four kit captions (EDINBURGH ZOO, LANCE CORPORAL, PROMOTED. AGAIN., AT THE ZOO) sitting in the
  Shorts bottom UI zone (moved up; re-rendered). Known small thing left: the MASCOT chip touches the guard's "!" in s05.
- Rules: kit hook caption on frame 1; kit captions all on screen (SIR PENGUIN / EDINBURGH ZOO / LANCE CORPORAL / PROMOTED. AGAIN. / KNIGHTED 2008 /
  MAJOR GENERAL / NILS ×3, plus INSPECTION and SALUTE from the shot list); 17 shots + 1 internal hard cut (s06 on "lance"), average 1.8 s;
  reaction FX after the reveals (sweat, "!", "???", sparkles); loop per the kit (last line = first line, back to the sword tap, closer lands on
  frame 1's framing). Generic toon guards (plain dark uniforms, plain tall black hats: no crests, badges, plumes or flags); generic toon penguin.
- Shot times: s01 0.00–1.51 · s02 1.51–2.82 · s03 2.82–4.56 · s04 4.56–6.18 · s05 6.18–8.72 · s06 8.72–11.76 · s07 11.76–13.86 · s08 13.86–15.34 ·
  s09 15.34–16.83 · s10 16.83–18.36 · s11 18.36–20.77 · s12 20.77–22.46 · s13 22.46–24.86 · s14 24.86–25.92 · s15 25.92–28.11 · s16 28.11–29.64 ·
  s17 29.64–31.03
- Nothing was posted, uploaded or logged in anywhere.

## Fact re-check (kit sources + Guinness World Records 2023; details in sources.md)
- Lines 2–8 hold against Wikipedia and Guinness World Records (2023): king penguin at Edinburgh Zoo; mascot of the Norwegian King's Guard;
  lance corporal on adoption in 1972; corporal 1982, sergeant 1987, promoted when the Guard returned to the zoo; knighted at the zoo on
  15 Aug 2008; major general in 2023; Baron of Bouvet Island; the name has passed through three king penguins.
- **Changed: line 9.** The kit's "The guards still salute him." is not stated in any source I could read (Wikipedia, Guinness, Mental Floss).
  Wikipedia does say he "inspects troops of the King's Guard" (2008 ceremony photo), so line 9 is now "He even inspects the troops."
  The salute exchange stays on screen only as the kit's flagged cartoon staging (s15).
- The BBC and Guardian 2008 kit sources refused automated reading from this environment; their knighthood facts are covered by Wikipedia
  (which cites the BBC piece) and the Guinness article.
- Kept out, per the kit: "highest-ranking penguin" (Guinness) is not in the script; it is only in the pinned comment, attributed to Guinness.
  Which individual penguin held the title when is not stated. "Outranks a lot of people" is the kit's joke framing, with no number attached.

## Rebuild (from whatif/aitrends-2d-studio; P=projects/sir-nils-olav-penguin; Python tools in ~/.venvs/chatterbox)
    ~/.venvs/chatterbox/bin/python ../voice/chatterbox_d2.py $P/input/voice_script.md $P/input/voiceover_raw.wav $P/input/voice_plain.txt --gap 0.3 --comma 0.15 --lead 0.15
    ~/.venvs/chatterbox/bin/python $P/tighten_vo.py 1.06                     # -> input/voiceover.wav (30.9 s)
    ~/.venvs/chatterbox/bin/python tools/transcribe.py --project $P --script $P/input/script.txt --lang en --model small
    python3 $P/make_shots.py                                                  # -> story/shots.json
    CHROMIUM_PATH=/opt/pw-browsers/chromium node render.mjs --project $P --out $P/build/video_silent.mp4 --workers 4
    ~/.venvs/chatterbox/bin/python audio/mix.py --project $P
    ffmpeg -i $P/build/mix.wav -af "alimiter=limit=0.6:attack=3:release=60:level=false,loudnorm=I=-13.6:TP=-1.5:LRA=11" -ar 48000 $P/build/mix_master.wav
    ffmpeg -i $P/build/video_silent.mp4 -i $P/build/mix_master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -t 31.03 ../../justinclips/shorts/sir-nils-olav-penguin/video.mp4

Deliverables: script.md, sources.md, UPLOAD.md, STATUS.md, contact_sheet.png (from the final), video.mp4, video.sha256.
