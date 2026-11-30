STATE: ready

# STATUS: zelva-togo-serum-run

- **Video:** `video.mp4`, 68.1 s, 1080x1920, 30 fps, H.264/AAC, −14.1 LUFS integrated, peak −1.3 dBFS. 24 narrated shots (26 cuts), each 1.8–3.4 s, hook → escalation → twist → payoff.
- **Image model:** SDXL base 1.0 + SDXL-Lightning 4-step UNet (CreativeML Open RAIL++-M) + ntc-ai cartoon slider LoRA (MIT). Details and all licences are in `NOTES.md`.
- **Seconds per image:** median **40 s** at 832x1472 (4 steps, bf16, 4 CPU cores). 69 production candidates took 48.7 min of generation, plus about 10 style-test images.
- **Total wall time:** about 1 h 40 min from start to final render (setup and downloads about 15 min, style iteration about 15 min, generation about 50 min, voice/render/docs the rest). Full 1080p render took about 2.5 min.
- **Selection:** 2 candidates per shot, plus 3 more for re-rolled shots. I looked at every frame. Rejected: dog/human hybrid "musher" figures (s09, s17), eerie statue-faced men (s08), garbled newspaper text (s20), a dog-faced man (s23), cheerful smiling Togo for the hook (s01), and a live dog where a statue was meant (s02). Nothing gory; the sick children are only implied (boots + toy sled).
- **Facts:** every narrated claim is in Wikipedia plus HISTORY / NPS / Central Park Conservancy (`sources.md`). The ice breakup is hedged with "reportedly". The disputed ice-floe rescue story and the "inspired the Iditarod" claim were left out.
- **Style check:** `style_check.png` (Zelva refs above, our Togo frames below), made per MAIN's style correction.

## Honest look-vs-Zelva assessment
- **Close:** flat 2D cel-shaded cartoon, clean dark outlines, simple shapes, soft gradient sunset skies (pink/orange/teal), paper grain, a big bold title card on frame 1, yellow outlined 1-3-word captions, slow push-ins/pans on every shot.
- **Short of Zelva:**
  - The palette runs cooler and greyer: lots of snow and blue night. A few shots (s15, s17, s20) came out nearly monochrome.
  - Fewer shots have Zelva's warm cinematic key light and rim light.
  - The human faces are less "Zelva" (no consistent rosy-blush, dot-eye character design), and Seppala's look is not consistent from shot to shot.
  - Togo is the biggest weakness. He reads as "a black/grey/white husky with ice-blue eyes" (which matches NPS's description), but markings change between shots, and one shot gives him a scarf and medal.
  - Lightning at CFG 0 can't use negative prompts, and there is no character LoRA or IP-Adapter, so on-model consistency is roughly 6/10.
  - Backgrounds are simpler and less propped than Zelva's.
  - No parallax.
- **Overall:** clearly the same broad family (adult-animation flat cartoon), but noticeably less polished and less warm than Zelva. I'd rate it about 6/10 against the reference.
- **Next steps if wanted:** an IP-Adapter or a small Togo LoRA for consistency; a warmer colour grade; Lightning 8-step with light CFG so negatives work; depth-based 2-layer parallax.
- **Not verified:** I could not listen to the audio in this container. Voice timing, pronunciation ("Seppala", "Kaasen", "diphtheria") and the music mix were checked only by Whisper transcription and loudness meters. The owner should listen once before scheduling.
