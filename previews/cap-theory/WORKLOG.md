# cap-theory WORKLOG (overnight job from MAIN; owner typed "Ok" in reel-creator chat 2026-12-02 = approval for voice + pushes)

Brief (MAIN): Rover-style long-form "Where Is Old Steve Rogers?", same pipeline as previews/spidey-theory (copied here). Deliverables under previews/cap-theory/episode1/:
1. script.md + sources.md (DONE, pushed 35be2162)
2. narration: ElevenLabs Clark q6K6eJHlET6X3ASlVWD9, eleven_v4, one take per section (11 takes generated on flow 6ZVtEQw69WsD5cAa2Pg9, ~12.3k credits)
   gen ids: coldopen D0FXKyLVVsGv2JeyrWtY, ch1 p24FIGP0qCejaseIDvgZ, ch2 XFLupW2bOSBzxZX1k57L, ch3 yhr1YrYCZMNjUWcAz8Hd, ch4 yxi52zw3TMtQfB4wJOBs,
   ch5 TqhacZ11oje3sXp4hUIR, ch6 VPeGEZNSTV7RHIj2eQZY, ch7 nbTmnKNOMaw3bN4VAdwz, ch8 wHNry4HqITEePeRgtp6A, ch9 Vcfgs4FAkXu453HFXSS5, ch10 nasjRYxtME8cht6Ecrcj
   -> save as audio/ep1/00_cold_open.mp3, 01_ch1.mp3 … 10_ch10.mp3 (creative_get_generations gives full_res_url)
   mix rules: one continuous track, pauses 0.3–0.4 (0.6–0.7 on [pause] beats), zero-crossing crossfades, Whisper check, -14 LUFS, TP <= -1
   -> `PYTHONUTF8=1 py -3.14 episode1/tools/build_audio.py` (needs faster_whisper: use C:/Users/jiewe/reel-render/voice_lab/.venv/Scripts/python.exe)
3. final/ep1_long.mp4 (16:9 1080p)  4. 10–12 Shorts + shorts/SHORTS.md (30–55 s, hook frame 1, yellow captions, loop-clean, titles <=60, desc ends "Voice is synthetic.")
5. tiktok/partNN.mp4 per chapter (Part N tag, hook frame 1, end card). Render order: Shorts first (they are cut from vertical parts), TikTok, long. Push after each file. STATUS.md first line `STATE: ready` + sha256/durations/LUFS. NO upload/scheduling.
Render: node render.mjs (Playwright chromium-1194 local cache; npm i --no-save playwright@1.56.1 done). Switch LAUNCH to GPU (--use-angle=d3d11) on this PC.
Cast added in engine/puppet.js via engine/cap_patch.py: steve, steveBeard, steveOld, steve1940, sam (wings), samCasual, bucky, peggy, tony(Howard/Tony), walker, isaiah, fan(v), critic; starShield(); st.prop 'shield'|'shieldUp'|'shieldBack'.
Sets needed (ep1.txt): lakeBench, theater, void, ice, timeline, museum, brooklyn, lab, stage, warForest, canyon, rooftop, hospital, airport, battlefield, porch, newsSet, hallway, tva, kitchen, comicShop.
Reply to MAIN: send_message to session_01D7r6b8XJewCLHRzMwe85ZV failed (not found) — retry via SendMessage/other transport.

## 2026-12-02 overnight build (Reel creator)
- MAIN approved script+sources (8c952b38) and asked for a CH8 "3 theories" Short as priority -> short01.
- Engine: engine/sets_cap.js (16 new sets, appended into sets_ep1.js by concatenating sets_ep1.base.js + sets_cap.js), engine/gfx_cap.js (2D graphics: chapter cards, timelines, doors, calendar, stamps, quote…),
  puppet props (card/baby/bundle/phone/hammer/briefcase, st.propY), player.html: set.refs.fx(sh.fx,t,k) + sh.gfx (under/over) + sh.gfx2.
- Shots: episode1/tools/gen_shots.py -> engine/ep1/cap_shots.js (all 301 ids; "b" cut-ins fall back to parent). Check sheets: episode1/tools/sheet.sh <sec>.
- render.mjs LAUNCH now GPU (d3d11); SWIFTSHADER=1 for the old path. Renders ~real time on the 4060.
- TikTok: tiktok/run_parts.sh (11 parts, one per section). Shorts: tiktok/make_shorts.py (12, from the parts).
