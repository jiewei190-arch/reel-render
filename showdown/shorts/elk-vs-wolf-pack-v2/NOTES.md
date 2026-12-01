# NOTES — v2 (no narration, ~70 % fight)

- Models/licences: same as v1 (Quaternius "Ultimate Animated Animal Pack", CC0: Stag = bull elk, Wolf, Deer = cows/calf). See ../elk-vs-wolf-pack/NOTES.md.
- Code: `projects/elk-vs-wolf-pack-v2/scenes/fight.js` (29 shots declared with `def(id, pool, { draw, cam, overlay, ramp, shake })`),
  `_lib.js` adds `slam` (1-4 word stamps, width-fitted), `whiteFrame`, `speedLines`, `debris`, `makeWarp` (slow-mo windows with
  smooth speed ramps; animation runs on warped time, camera/text on real time; `warp.inv` lands the white frame on the hit).
- Clips used: elk Idle, Idle_2, Idle_Headlow, Walk, Gallop, Attack_Headbutt (antler sweep), Attack_Kick (front-hoof strike),
  Jump_toIdle (rear-up); wolf Idle_2_HeadLow, Walk, Gallop, Attack (lunge), Idle_HitReact1/2 (flinch), Eating, Idle_2.
  Tumbles are a scripted pitch/roll hop on top of HitReact; never Death.
- Audio: everything original. `make_audio.py` synthesizes the score (100 bpm) and 12 SFX with numpy/scipy (formant-filtered pulse
  trains for growls/snarls/crowd, a gliding harmonic tone for the bugle, pitched-sine + noise for thuds/impacts).
- Honest look: the fight reads clearly and the stamps carry the facts without a narrator; the slow-mo antler hit and the rear-up
  strike are the strongest beats. Weak spots: the animals' faces don't act, there's some foot sliding, and the herd shots are busy
  at phone size. The synthesized animal sounds are stylized (cartoon growls, whistle-like bugle), not realistic recordings.
