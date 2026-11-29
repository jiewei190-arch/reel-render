STATE: ready

# Green Eggs and Ham Started as a $50 Bet — status (Kit 5 of batch8-nov29_owner.pdf, pages 25–30)

- `video.mp4`: 1080×1920, 24 fps, 731 frames, **30.46 s** (kit target 20–35 s), H.264 + AAC. sha256 in `video.sha256`. Rendered in full in the cloud
  (Toon 3D, 4 workers, 8m09s).
- Audio: **-14.2 LUFS integrated, true peak -2.5 dBTP** (ffmpeg ebur128 on the final file). audio/mix.py (music `toon3d:curious` -22 dB, kit SFX on words,
  one original synthesized `sfx/slap.wav` from make_sfx.py for the frame-1 slap), then the house master step (`alimiter=limit=0.6` + `loudnorm=I=-14:TP=-1.5`).
- Voice: Chatterbox D2 (exaggeration 0.3, cfg 0.3) via whatif/voice/chatterbox_d2.py (copied from origin/voice-test), local, no API keys. Raw take 32.7 s.
  QA flags: lines 2 and 9 = spelling only (Whisper writes "$50"); line 4 "Seuss took the bet." misheard on seeds 7/11/23 ("Suze", "bat") → re-taken
  with seeds 31/47/59, seed 59 word-for-word, spliced in with splice_vo.py. Tightened by tighten_vo.py: atempo 1.06, 0.22 s gaps, a 0.95 s held beat
  before line 5 (the NOTES. CHARTS. montage), 0.3 s lead so the slap lands first → 30.59 s of voice.
- **Whisper QA** (small.en, beam 5) on the final video.mp4 reads the whole script word for word, incl. "Dr. Seuss's publisher, Bennett Cerf", "1960",
  "By the end of 2000 ... over 8 million copies", "Count them. It really is 50." and the closer "Subscribe for more." (28.6–29.6 s, ~1.0 s).
  Numbers are spelled out in the TTS text, captions show digits.
- Contact sheet (contact_sheet.png, from the final file via justinclips/tools/contact_sheet.py): frame 1 / 1.5 s / 3.3 s with the Shorts UI zones,
  the last frame next to frame 1, one frame per shot. Checked: frame 1 is already moving (the bill slaps the desk on frame 3, SLAP! burst, camera push)
  with the hook caption "A KIDS' CLASSIC started as a / $50 BET" centre-top under the top bar; word captions (y 0.72) and chips clear of the right
  buttons and bottom area; the last frame = frame 1's camera with the arm wound up → hard cut to the slap (loop). Fixed after the preview sheets:
  frame 1 missed the author (camera too tight), cameras inside characters (s03/s05/s06/s12), a giant book slab (s08), author out of frame (s17), the
  publisher's buttoned "uniform" read like a police uniform (now a plain dark suit), a tie floating at knee height (removed).
  Known small thing left: s03 crops the top of the author's head.
- Shots (18 + 1 internal hard cut in s04, avg ~1.6 s): s01 0.00 · s02 1.48 · s03 3.10 · s04 5.60 (cut on "bet") · s05 8.94 · s06 11.26 · s07 12.16 ·
  s08 13.34 · s09 14.80 · s10 16.50 · s11 18.72 · s12 20.76 · s13 22.57 · s14 24.16 · s15 25.30 · s16 26.58 · s17 27.62 · s18 28.50–30.42.
  Reaction FX after the reveals (double-take "?", eyebrow + "!", sweat drops, sparkle, stamps). Payoff "Count them. It really is 50." (counter 1→50).
- Kit captions used as on-screen stamps/chips: $50 BET / 50 WORDS / 'YOU CAN'T' / NOTES. CHARTS. / 1960 / 8 MILLION+ / NO DEEP MEANING / JUST A BET
  (+ BET ACCEPTED, 50 DOLLARS from the shot list).
- Copyright: no Dr. Seuss characters, striped hat, art style, cover, page art or rhymes. Generic toon author (green tee, glasses) and toon publisher
  (dark suit), a plain green book with no cover art, blank/numbered word cards, a plate of green eggs and ham, and a $50 bill that is NOT a real
  banknote design (no portrait/seal: "50" and a star). No logos, no real likenesses, no channel name.
- Nothing was posted, uploaded or logged in anywhere.

## Fact-check (sources.md): Wikipedia (kit source) + Brian Jay Jones, "Sixty Years of Green Eggs and Ham" (2020)
- 50 distinct words, Aug 12 1960, the $50 bet, charts/checklists, 8,143,088 copies by the end of 2000, "no deeper meaning": all hold in Wikipedia;
  bet, date, charts/checklists and the quote also in Jones.
- **Changed: "editor" → "publisher"** (script lines 3 and 8, and the description line). Wikipedia calls Cerf "his editor", but Seuss's own quote
  ("Bennett Cerf, my publisher, bet me fifty bucks") and Jones ("his friend and publisher at Random House") call him publisher; the video follows those.
- "Over 8 million" is kept as the kit's dated figure ("by the end of 2000"); Jones notes current totals are reported very differently.
- Kept out per the kit: who paid the bet, the best-seller rankings, any current sales total. Dramatized per the kit: the "YOU CAN'T." bubble and the handshake.

## Title
Kit title "Green Eggs and Ham: Dr. Seuss Wrote It Using Only 50 Words for a $50 Bet" is 74 chars → shortened to
"Green Eggs and Ham: Dr. Seuss Used 50 Words for a $50 Bet 🥚" (59 incl. emoji). See UPLOAD.md.

## Rebuild (from whatif/aitrends-2d-studio; P=projects/green-eggs-50-bet; Python tools in ~/.venvs/chatterbox via whatif/voice/setup_chatterbox.sh)
    ~/.venvs/chatterbox/bin/python ../voice/chatterbox_d2.py $P/input/voice_script.md $P/input/voiceover_raw.wav $P/input/voice_plain.txt --gap 0.3 --comma 0.15 --lead 0.15
    ~/.venvs/chatterbox/bin/python ../voice/chatterbox_d2.py $P/input/fix4.md $P/input/fix4.wav $P/input/fix4.txt --gap 0.3 --lead 0.15 --seeds 31,47,59
    ~/.venvs/chatterbox/bin/python $P/splice_vo.py 4 fix4.wav && ~/.venvs/chatterbox/bin/python $P/tighten_vo.py 1.06    # -> input/voiceover.wav
    ~/.venvs/chatterbox/bin/python tools/transcribe.py --project $P --script $P/input/script.txt --lang en --model small
    python3 $P/make_shots.py && python3 $P/make_sfx.py           # story/shots.json (timing from the voice), sfx/slap.wav
    CHROMIUM_PATH=/opt/pw-browsers/chromium node render.mjs --project $P --out $P/build/video_silent.mp4 --workers 4
    ~/.venvs/chatterbox/bin/python audio/mix.py --project $P --video $P/build/video_silent.mp4
    ffmpeg -i $P/build/mix.wav -af "alimiter=limit=0.6:attack=3:release=60:level=false,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 $P/build/mix_master.wav
    ffmpeg -i $P/build/video_silent.mp4 -i $P/build/mix_master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -t 30.458 -movflags +faststart ../../justinclips/shorts/green-eggs-50-bet/video.mp4

Deliverables: script.md, sources.md, UPLOAD.md, STATUS.md, contact_sheet.png (from the final), video.mp4, video.sha256.
