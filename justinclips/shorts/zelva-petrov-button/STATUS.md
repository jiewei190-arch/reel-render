STATE: ready

# zelva-petrov-button: status

- `video.mp4`: 1080x1920, 24 fps, 1910 frames, 79.58 s, H.264 (6 Mbps, 2-pass) + AAC 192k. sha256 in `video.sha256`. Integrated **-13.9 LUFS**, peak -1.4 dBFS. Voice ≈ -17 LUFS, music ≈ -36 LUFS (≈ 19-20 dB under).
- 25 shots of 2.5-4.5 s (two short beats of 1.6-2.3 s: "Then he waited.", "Then another."). Slow push-in, pull-out, pan or tilt on every shot (eased Ken Burns), hard cuts. No parallax: it wasn't cheap enough here.
- Frame 1: extreme close-up of Petrov + title card **HE DIDN'T / PRESS IT** (Anton overlay). Arc: hook → escalation (alarm, five missiles, orders) → twist (five makes no sense, empty radar, false alarm, sunlight on clouds) → payoff (reprimand, years of silence, "funny feeling").
- Captions: bold yellow, dark outline + soft shadow, 1-3 words, centred at 70 % height (clear of the Shorts UI), timed from faster-whisper word timings aligned to the script text (68 groups).
- Every narration fact is checked against Wikipedia + RFE/RL (+ Mental Floss) in `sources.md`. The reprimand is hedged ("reportedly") because accounts differ.

## Model, speed, time
- **Model:** SDXL base 1.0 + SDXL-Lightning 4-step UNet (both openrail++, commercial use allowed). Details in `NOTES.md`.
- **Seconds per image:** about 55-75 s per 832x1472 image on 4 CPU cores (bf16 on AMX). It reached 150-180 s while Kokoro or Whisper ran alongside.
- **Images made:** 46 shot candidates (2 per shot) + 4 rerolls + 8 style tests. 25 used.
- **Total wall time:** about 1 h 40 min from start to pushed video. That covers installing torch/diffusers/Kokoro and downloading about 6.5 GB of weights; rendering 1080p took 3 min.

## Review (I looked at every candidate and the final frames)
Rejected: the first s04 (a military plane, not an airliner), the first s06 (a sci-fi spaceship), the first s07/s09 (a flag-like patch on the uniform), seed-2 s03/s12 (Petrov without his moustache, off-model) and the seed-1 s20 (a second general who didn't match the first). The early painted-style tests were rejected because they drifted toward a real dictator's likeness. The owner's cartoon correction then produced the current style, shown in `style_check.png`.

Known nits:
- The s06 "satellite" still looks a little sci-fi.
- s23 shows a stylised Earth floating over a city, not a photographic view from orbit.
- The s20 general is alone in frame (the scolding is implied, Petrov isn't in it).
- Background screens and patches carry small blobs of pseudo-text (unreadable, not words).
- Petrov's face shifts a bit between shots (it's a text description, no LoRA/IP-adapter), but hair, moustache and shirt stay consistent.
- The older Petrov in s21/s22 has glasses in one shot.
- I couldn't listen to the audio in this container. Whisper reads back the whole script correctly (it hears "waited" as "whited", which suggests the line is clear). The owner should still give it a listen.

## Look vs Zelva (honest)
It's the same family: a flat 2D cel-shaded adult-animation look, clean black outlines, simple shapes, a muted retro palette, warm gradient skies, paper grain, and a big condensed title over a close-up on frame 1. It falls short in these ways:
- Zelva's faces are more stylised and expressive (blush circles, small dot eyes, exaggerated proportions); ours lean toward a generic 90s TV cartoon.
- Their lighting is warmer and more cinematic, and our close-ups have less rim light.
- Their characters are fully on-model from shot to shot; ours drift.
- Their compositions are designed; ours come from the model.
- There's no real animation (stills plus camera moves only).

On a phone in the feed it reads as a cartoon history Short in the same genre, not as a Zelva upload. A trained character/style LoRA would be the biggest upgrade, still free.
