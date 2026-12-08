STATE: paused

## PAUSED (owner request, 2026-12-03): hook-v2 rebuild of the long-form cold open is unfinished (WIP)
Owner feedback via MAIN: "I don't see an intro or a hook that makes me want to stay." The rebuild was paused before anything was rendered.

**Code written (WIP):**
- **`engine/coldopen.js`:** new 0–35 s cold open. The narration and its timing are unchanged.
  - Opens on the island torn into the black hole: a spinning bus and debris flying at the camera.
  - Text punches: "fortnite deleted itself", "2019", "millions watching", "2 DAYS. NO GAME.", "OUT OF TIME".
  - A fake "game gone" status screen (original UI).
  - Shocked crowd faces.
  - An island rebuild time-lapse.
  - A 1.2 s flash-forward tease: concert, giant, flipping island, mystery silhouette.
  - A countdown clock, "DEC 5 · 2 PM ET", with a red pulse.
  - The island cracking, then the clock hand hitting 12.
  - The title sting: "the ENTIRE history of FORTNITE (before it ends)".
- **`engine/sets3d.js`:** new set states.
  - Black hole: `rip` (island slab), `bus`, `fly`, `hum`.
  - Island: `build` (time-lapse), `flip`, `crack`.
- **`engine/episode.js`:** long-form only, so the Shorts are unchanged.
  - Uses the cold open for t < 35 s.
  - Adds 0.8 s chapter cards.
  - Forces an action template for the first shot of each chapter.

**Not done yet (resume here):**
1. Review stills. Run `node render.mjs --stills 0,30,75,…,1062 --cols 5 --ss 1.25 --timeline engine/episode.js`. The cold open has never been rendered, so expect fixes.
2. Audio: add original SFX in `audio/music.py`:
   - riser → hit on "here's how we got here" (~32.6 s);
   - clock ticks 22.4–29.6 s;
   - a boom at 29.64 s;
   - a hum or music drop during 11.2–16.5 s.

   Then run `mix.py full` again.
3. Render the 0–45 s preview, `--from 0 --to 1350 --ss 1.25`, and mux it to `longform/hook_v2_preview.mp4`. Set `STATE: hook-v2-preview`.
4. After approval:
   - Re-render the cold open chunks and the chunks around each chapter start (compare `PLAN()` old against new to find the shots whose template changed).
   - Re-encode, re-segment the long-form, and rebuild the TikTok parts.

The long-form, the Shorts and the TikTok parts that are already pushed are the pre-hook-v2 versions and are still valid.

## All deliverables done (2026-12-03 08:40 UTC). Nothing has been uploaded.
| Deliverable | Where | Specs |
|---|---|---|
| 12 Shorts | `shorts/S01–S12_*.mp4` (copy: `SHORTS.md`) | 1080×1920 30 fps, 38–52 s each |
| Long-form | `longform/segments/*.mp4`; run `bash longform/join.sh` to rebuild `fortnite_history_longform.mp4` | 16:9 1080p30, 944.7 s, 28,339 frames, 0 irregular frame gaps, -14.4 LUFS, TP -1.1 dBTP. Subtitles: `longform/fortnite_history_longform.srt` |
| 12 TikTok parts | `tiktok/Part_01–12_*.mp4` (hooks and titles: `tiktok_parts.json`) | 1080×1920 30 fps, one per chapter, 36–149 s |

- **Long-form split:** GitHub rejects files over 100 MB, so the 713 MB long-form is stored as 10 stream-copied segments. Rejoining them is lossless: the decoded video MD5 is identical to the original render.
- **TikTok parts:** each has a "PART N" tag, a hook on frame 1, yellow 1–3 word captions below the video, and an end card naming the next part.
- **Whisper check of the final mix** (`audio/build/mix_full.wav`, faster-whisper small.en):
  - 2,361 of 2,561 script words match exactly (92.2%).
  - Every remaining difference is either numerals ("2017" for "twenty seventeen", "8 3" for "eight point three") or a speech-recognition mishearing ("m m" for Eminem, "response" for respawns).
  - No missing or extra lines, and no spoken "[pause]".
- **Recheck after the event:** S10–S12, TikTok Part 11 and long-form CH11 were written before Dec 5. Recheck the performer, Captain X and the Infinite details if posting after the event.

## Shorts: done (2026-12-03 02:50 UTC)
All 12 are rendered with the upgraded character rig in `shorts/S01–S12_*.mp4`:
- 1080×1920, 30 fps CFR, H.264 High
- 38–52 s each
- -14 LUFS, true peak ≤ -1 dBTP
- hook on frame 1, yellow captions, loop-clean ending

Titles and descriptions are in `SHORTS.md`. Nothing has been uploaded.

Next: the long-form 16:9 1080p at full quality (rendering now), then the TikTok parts.

# Fortnite explainer: "The ENTIRE History of Fortnite (Before It Ends)"
Checked 2026-12-02.

## Script stage (ready for MAIN review and voicing)
- **`research.md`**: dated history timeline and the Dec 5 verification.
- **`sources.md`**: every claim with a URL and an OFFICIAL / REPORTED / COMMUNITY / THEORY label, plus an "Unverified / cut" section.
- **`script.md`**:
  - 12 chapters, 180 beats, **2,529 narration words, about 12:39 at 200 wpm**.
  - The cold open is the contradiction: "it keeps trying to delete itself".
  - 12 Shorts candidates (30–52 s, a frame-1 hook each, titles of 47 characters or fewer).
- **`shot_manifest.json`**: 317 shots, average 2.4 s (0.9–4.2 s), estimated at 200 wpm. It must be re-timed to the real audio once it exists.

## Dec 5, verified
| Item | Detail | Label |
|---|---|---|
| Event | Epic's "Out of Time Chapter Finale Event" | OFFICIAL (fortnite.com/news page, read via search; press read in full) |
| When | Sat Dec 5, 2026, 2:00 PM ET; doors open 1:20 PM ET; one time only | OFFICIAL |
| What ends | The Chapter 7 finale | OFFICIAL |
| Epic's wording | "end of an era" / "beginning of something new" | OFFICIAL |
| In-game message | "The epic conclusion of all Fortnite Chapters" | REPORTED |
| What's next | "Fortnite Infinite: Season 1"; what it changes is not yet explained by Epic | REPORTED |
| Shutdown? | No | — |

**CH11 (B11.06–B11.26) was written before the event. Recheck the performer, Captain X and the Infinite details if publishing after Dec 5.**

## IP limits
- Characters are original generic puppets: two recruits, a banana-suit guy, an armored knight, a DJ with a light-up helmet, a pastel llama piñata, a generic flying blue bus with a balloon, the storm wall.
- No Epic skin designs, logos, wordmark, UI, music or emotes. This is fan commentary.

## Proof (ready)
- File: `proof/fortnite_silent_visual_proof.mp4`
- **sha256 `485c9ea41fcae79691a648d7a1cfaf4cd60d479e0246255fb5ad6b08ef8c66a5`**
- Stills: `proof/stills/f075 … f885.png`. Contact sheet: `proof/contact_sheet.png`. 1-fps motion strip: `proof/motion_strip_1fps.png`.

| # | Time | Shot | What it shows |
|---|---|---|---|
| 1 | 0–5 s | Bus over the island | Aerial crane over a dense low-poly island. The flying bus and balloon sway on lagged springs; three recruits drop on gliders; "the bus" label. |
| 2 | 5–10 s | The storm closes | Ground level in the plaza. A lightning-streaked purple wall shrinks from radius 46 m to 15 m. The recruit glances back, double-takes (anticipation + overshoot) and points; the banana guy panics, his suit jiggling. |
| 3 | 10–15 s | The black hole | Accretion disk, island chunks and a tiny bus spiral in. A llama piñata tumbles toward the hole. Push-in with slight roll; white-out into the next shot. |
| 4 | 15–20 s | Live-event crowd | A giant DJ with LED-pixel eyes on stage; the crowd bounces at 120 bpm; beams, lasers, fireworks and confetti; the camera cranes up. |
| 5 | 20–25 s | Two-character reaction | The knight explains (plume overlap), cut to the banana's close-up with DOF (dry, then sad), then the payoff two-shot: the knight points and the banana recoils. |
| 6 | 25–30 s | Dec 5 tease | Dusk island, the bus parked, a rift tearing open in the sky, a recruit looking up. "DEC 5 / out of time: the end of an era" (Epic's verified wording). |

### Smoothness QA (the lag fix)
- **Encode:** 30 fps, every frame a fresh deterministic render (time-based animation, no holds on twos). H.264 **High**, yuv420p, CRF 17, `-preset slow`, constant frame rate.
- **GOP:** a fixed 2 s GOP: 15 keyframes in 30 s, `sc_threshold 0`, 2 B-frames. Chunks are encoded near-lossless (CRF 10) and the whole proof gets one final encode, so there are no GOP seams.
- **Measured:**
  - 900 frames, duration 30.000 s, avg_frame_rate 30/1.
  - Presentation timestamps: **0 irregular gaps** (all 1/30 s).
  - `mpdecimate`: **0 duplicate frames dropped** (900/900 kept).
  - Per-frame render log in `build/*.frametimes.json` (median ~7.5 s per frame on CPU SwiftShader, 3 workers). Render time doesn't affect playback.
- **Camera:** eased (cubic/sine) camera moves with subpixel positions. Supersampled at 1.5×.

### Self-review notes
- **Fixed during the build:**
  - The bloom washed out bright day scenes and left ghost edges through the puppets; it is now set per set (0.10 for day).
  - A purple "storm tint" sphere sat between camera and actors and veiled them; it was replaced by a screen tint.
  - The F1 camera looked at empty sky; it was reframed so the whole island shows under the bus.
  - The knight's nose guard was shortened so it no longer cuts across his eyes.
- **Render hang:** one mouth shape emitted a duplicate SVG attribute, so the browser could not decode that frame's puppet image and a worker hung. Fixed, and the renderer now fails loudly on any frame that errors or exceeds 90 s.
- **Known limits:**
  - The gliders in F1 are small at this framing.
  - The F6 rift is subtle behind the title.
  - There is no walk or run cycle yet; the characters act in place.

## Not done (by instruction / waiting)
- No narration audio. MAIN voices it with ElevenLabs after owner approval.
- Shorts first, then TikTok parts, then the long-form, once narration arrives.
- Sets still to build for the long-form: cosmos, lego_village, race_track, rocket_launch, save_the_world_fort, store_courtroom.
