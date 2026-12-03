STATE: proof-ready

# MOTE: Tiny Field Log. Engine, fixed frame, and Log #001 silent proof
Look stills for approval are in `ep001/stills_look/`: `frame1.png`, `mote_closeup.png`, `mote_character_sheet.png`, `mote_write.png`.
**Silent proof:** `ep001/proof_silent.mp4` (1080x1920, 30 fps CFR, H.264, 42.0 s, no audio).
**Stills:** `ep001/stills/` (01_frame1, 02_mote_closeup, 03_polyp_reveal, 04_end_card).
**Frame SFX:** `audio/frame_sfx.py` writes `audio/stamp.wav` and `audio/jingle.wav`.

## Known items for the VO pass
- Beats are cut to estimated VO lengths. Re-time `VO` in `ep001/timeline.js` from the real VO's Whisper word times; captions follow automatically.
- On the end card, the VO captions duplicate the CTA pill ("Follow so you…"). Hide captions once the CTA shows, or drop the pill.
- The proof is silent. Mix the frame SFX (stamp at 0.13 s, jingle at 36.15 s) under the VO.

- **Riso post stack** (`engine/riso.js`): tilt-shift → 4-ink separation (#FF48B0 / #00A3B4 / #FFD23F / navy #1F2A44 on paper #F3EEE3) → per-ink rotated halftone → per-frame misregistration jitter → Sobel ink lines → paper grain and fibres.
- **Mote rig** (`engine/mote.js`): an original character. Poses: idle, cling, ride, hop, jaw, duck, write (plus point and wave).
- **Fixed frame** (`engine/frame.js`): parameterised stamp slam, title card, corner log tag, yellow-on-navy word-pop captions, and the NEXT LOG end card with CTA.
- **Log #001 timeline** (`ep001/timeline.js`): beats are cut to estimated VO lengths and get re-timed to the real VO later.

Zero credits used. Nothing has been uploaded.
