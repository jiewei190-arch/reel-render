// "A Teen Stayed Awake 11 Days for a Science Fair" — all 13 shots (toon3d kit, kind:'3d'). Timing comes from story/shots.json;
// beats inside a shot are pinned to spoken words with at(info, 'word').
import { registerShot, E, ease, prog, clamp, lerp, noise } from '/engine/core.js';
import { toonStage, camMove, drift, toon } from '/kits/toon3d/toon.js';
import { bean } from '/kits/toon3d/rig.js';
import { POSE, EXPR, idle, addPose, mixPose, mixExpr, point, tremble, nod, shake } from '/kits/toon3d/rig.js';
import { reactions, shakeCam } from '/kits/toon3d/react.js';
import { dimScene, drawInsert, voidBg } from '/kits/toon3d/insert.js';
import { SETS60, P60 } from './sets/sixties.js';
import { THREE, at, randy, setBags, friendA, friendB, researcher, hipPivot, lieBack, hook, topCounter, tag, listCard, stamp, bigZ } from './_lib.js';

const SEAT = 0.02;                       // root y for sitting on the bed (mattress top 0.82 - 0.8)
const SIT = { ...POSE.sit, armL: [0.35, 0.2, 0], armR: [0.35, 0.2, 0], elbowL: 0.4, elbowR: 0.4 };
const SLUMP = { ...SIT, lean: 0.12, headNod: 0.12, shrugY: -0.02 };

// ---------- the bedroom (shots 1, 2, 4, 5, 10, 11, 12) ----------
function bedroomScene(T, o = {}) {
  const night = o.time !== 'morning';
  const st = toonStage(T, night ? { light: 'night', ambient: 1.25, key: ['#b8c4f0', 1.25, [6, 12, 6]], fill: ['#ffb070', 0.35, [0, 3, 8]], fov: 38, shadowSize: 7, target: [0, 0, -1.8], bg: '#141a3a' }
                                : { light: 'warm', fov: 38, shadowSize: 7, target: [0, 0, -1.8], key: ['#fff0d8', 2.6, [-6, 9, 7]] });
  const set = SETS60.bedroom(st, { time: o.time || 'night', spin: o.spin || 0 });
  const r = randy({ old: o.old, bags: o.bags }); r.position.set(o.rx ?? 0.0, SEAT, -2.05); st.add(r);
  return { stage: st, set, r };
}
const sitR = (s, t, p = SIT, seed = 4, amp = 0.7) => s.r.pose(addPose(p, idle(t, seed, amp)));

// s01 "In 1964, a seventeen-year-old stayed awake for eleven days." — push in on Randy on the bed, eyes wide, clock spinning; hook + counter
const HOOK = [['11 DAYS.', '#ffd25a', 170], ['NO SLEEP.', '#ffffff', 150]];
registerShot('s01', { kind: '3d',
  init(T) { return bedroomScene(T); },
  draw(s, t, info) { s.set.update(t); s.set.clock.set(1 + t * 2.6); s.set.calendar.show(1);
    s.r.pose(addPose({ ...SIT, armL: [0.6, 0.35, 0.3], armR: [0.6, 0.35, 0.3], elbowL: 1.1, elbowR: 1.1 }, { ...idle(t, 4, 0.6), ...tremble(t, 0.6) }));
    s.r.face({ ...EXPR.shocked, mouth: 'line', mouthW: 0.7, pupilSize: 0.6, pupil: [0, 0.05] }, t, { blink: false });
    camMove(s.stage, t, [[0, { pos: [0.05, 2.45, 6.6], look: [-0.05, 2.35, -2.3], fov: 40 }], [info.dur, { pos: [0.05, 2.3, 4.1], look: [-0.05, 2.25, -2.3], fov: 38 }]], ease.sine); },
  overlay(g, t, info) { hook(g, t, HOOK, 1 - prog(t, info.dur - 0.35, info.dur), 0.205);
    topCounter(g, 264 * ease.inOut(prog(t, 0.3, info.dur - 0.2)), { k: 1, y: 0.075 }); },
});

// s02 "For a science fair." — close: one very slow blink (lid 0.9), zzz drifting up, then the eyes SNAP open (the zzz pops)
registerShot('s02', { kind: '3d',
  init(T) { return bedroomScene(T); },
  draw(s, t, info) { s.set.update(t); s.set.clock.set(3.1 + t * 0.05); s.set.calendar.show(1);
    const snap = 1.25, droop = ease.inOut(prog(t, 0.05, 1.0)) * (t < snap ? 1 : 0);
    sitR(s, t, mixPose(SIT, SLUMP, droop), 4, 0.5);
    s.r.face(t < snap ? mixExpr({ ...EXPR.deadpan, lid: 0.35 }, { ...EXPR.asleep, lid: 0.92, mouth: 'line' }, droop) : mixExpr(EXPR.shocked, { ...EXPR.shocked, lid: 0.05, pupilSize: 0.55, mouth: 'line', mouthW: 0.6 }, prog(t, snap, snap + 0.3)), t, { blink: false });
    const j = t > snap && t < snap + 0.25 ? Math.sin((t - snap) * 60) * 0.02 * (1 - (t - snap) / 0.25) : 0;
    camMove(s.stage, t, [[0, { pos: [0.2, 2.25, 2.3], look: [0.0, 2.1, -2.05], fov: 32 }], [info.dur, { pos: [0.15, 2.2, 1.7], look: [0.0, 2.1, -2.05], fov: 31 }]], ease.sine); s.stage.camera.position.x += j; },
  overlay(g, t, info, s) { reactions(g, t, s, [{ fx: 'zzz', on: 'r', at: 0.35, until: 1.15, scale: 0.9 }, { fx: 'exclaim', on: 'r', at: 1.27, until: 2.1, scale: 0.8 }]);
    const snap = 1.25; if (t > snap - 0.02 && t < snap + 0.3) { const k = (t - snap + 0.02) / 0.32; g.save(); g.globalAlpha = (1 - k) * 0.9; g.strokeStyle = '#ffffff'; g.lineWidth = 10 * (1 - k); g.beginPath(); g.arc(E.W * 0.63, E.H * 0.22, 40 + k * 140, 0, Math.PI * 2); g.stroke(); g.restore(); } },
});

// s03 "Randy Gardner and two friends in San Diego wanted to know what happens if you just... don't sleep." — science fair,
// three beans at the hero board; a friend taps the big "?" on "know"; "???" over Randy; on "don't sleep" Randy turns to the lens
registerShot('s03', { kind: '3d',
  init(T) { const st = toonStage(T, { light: 'warm', fov: 42, shadowSize: 8, target: [0, 0, -1.5] }); const set = SETS60.scienceFair(st);
    const r = randy(); r.position.set(-0.85, 0, -0.75); r.rotation.y = 0.25; st.add(r);
    const a = friendA(); a.position.set(1.45, 0, -1.75); a.rotation.y = -1.05; st.add(a);
    const b = friendB(); b.position.set(-1.75, 0, -1.65); b.rotation.y = 0.55; st.add(b);
    return { stage: st, set, r, a, b }; },
  draw(s, t, info) { s.set.update(t); const know = at(info, 'know', 2.6), what = at(info, 'what', 2.8), dont = at(info, "don't", 4.1);
    const k = ease.out(prog(t, know - 0.35, know)); const jab = t > know ? Math.max(0, Math.sin((t - know) * 16)) * 0.12 * (1 - prog(t, know, know + 0.6)) : 0;
    s.a.pose(addPose(point(POSE.stand, 'L', k * 0.9, { up: -0.15, across: 0.05 }), { ...idle(t, 6), lean: jab }));
    s.a.face({ ...EXPR.happy, talk: t > 0.3 && t < know ? 0.8 : 0, pupil: [0.4, 0] }, t);
    s.b.pose(addPose(POSE.thinking, idle(t, 9))); s.b.face({ ...EXPR.neutral, pupil: [0.5, 0.15], lid: 0.32 }, t);
    const turn = ease.inOut(prog(t, dont - 0.25, dont + 0.15));
    s.r.rotation.y = lerp(0.65, 0.12, turn); s.r.pose(addPose(POSE.handsHips, { ...idle(t, 3), headTurn: lerp(0.45, 0, turn), headTilt: t > what && t < dont ? 0.12 : 0 }));
    s.r.face(turn > 0.5 ? { ...EXPR.deadpan, lid: 0.3, pupil: [0, 0] } : { ...EXPR.worried, pupil: [0.6, 0.1] }, t);
    camMove(s.stage, t, [[0, { pos: [0.05, 2.95, 7.2], look: [0.05, 1.65, -1.6], fov: 42 }], [info.dur, { pos: [-0.1, 2.6, 5.2], look: [-0.1, 1.75, -1.4], fov: 40 }]], ease.sine); },
  overlay(g, t, info, s) { const san = at(info, 'San', 1.4), know = at(info, 'know', 2.6), what = at(info, 'what', 2.8), dont = at(info, "don't", 4.1);
    tag(g, 'SAN DIEGO', ease.out(prog(t, san - 0.1, san + 0.2)) * (1 - prog(t, info.dur - 0.3, info.dur)), 0.1);
    reactions(g, t, s, [{ fx: 'question', on: 'r', at: what, until: dont - 0.15, scale: 0.9 }, { fx: 'sparkle', on: [0, 1.75, -2.35], at: know, until: know + 0.5, scale: 0.6 }]); },
});

// s04 "His friends took shifts keeping him awake." — three quick shifts (hard reframes): flashlight, record, poke. The calendar tears each time
const SHIFT = [{ cam: { pos: [-0.35, 2.45, 6.1], look: [-0.15, 1.95, -2.1], fov: 40 } }, { cam: { pos: [1.65, 2.45, 6.1], look: [1.7, 1.95, -2.1], fov: 40 } }, { cam: { pos: [0.55, 2.35, 5.4], look: [0.55, 1.95, -2.1], fov: 38 } }];
registerShot('s04', { kind: '3d',
  init(T) { const s = bedroomScene(T, { spin: 1 }); s.a = friendA(); s.stage.add(s.a); s.b = friendB(); s.stage.add(s.b); s.fl = P60.flashlight(); s.stage.add(s.fl); return s; },
  draw(s, t, info) { s.set.update(t); const d = info.dur, b1 = d / 3, b2 = 2 * d / 3, beat = t < b1 ? 0 : t < b2 ? 1 : 2, lt = t - [0, b1, b2][beat];
    s.set.clock.set(4 + t * 3); s.set.calendar.show(2 + beat, clamp(lt / 0.45));
    sitR(s, t, SLUMP, 4, 0.5); setBags(s.r, 0.25 + beat * 0.1);
    const v = new THREE.Vector3();
    // friend A: flashlight (beat 0) then poke (beat 2); friend B at the record player (beat 1)
    s.fl.visible = beat === 0; s.a.visible = beat !== 1; s.b.visible = beat !== 0;
    if (beat === 0) { s.a.position.set(-1.45, 0, -0.95); s.a.rotation.y = 1.15; s.a.pose(addPose(point(POSE.stand, 'R', 1, { up: 0.05 }), idle(t, 6))); s.a.face({ ...EXPR.grin, pupil: [-0.3, 0] }, t);
      s.a.updateMatrixWorld(true); s.a.hand.R.getWorldPosition(v); s.fl.position.copy(v); s.fl.lookAt(0, 2.15, -2.0); s.fl.setOn(clamp(lt / 0.1));
      s.r.face({ ...EXPR.deadpan, lid: 0.62, lidAngle: -0.1, mouth: 'frown', pupil: [-0.4, 0] }, t); }
    if (beat === 1) { s.b.position.set(2.15, 0, -1.65); s.b.rotation.y = 1.05; s.b.pose(addPose(point(POSE.stand, 'L', 1, { up: -0.55 }), { ...idle(t, 8), ...nod(t, 0.08, 2) })); s.b.face({ ...EXPR.happy, pupil: [0.2, 0] }, t);
      s.r.face({ ...EXPR.bored, lid: 0.7, pupil: [0.6, 0] }, t); }
    if (beat === 2) { s.a.position.set(1.0, 0, -1.4); s.a.rotation.y = -1.0; const pk = Math.max(0, Math.sin(lt * 14)) * (lt < 0.5 ? 1 : 0); s.a.pose(addPose(point(POSE.stand, 'R', 0.7 + pk * 0.3, { up: -0.45 }), { ...idle(t, 6), lean: pk * 0.1 })); s.a.face({ ...EXPR.smug }, t);
      s.b.position.set(2.2, 0, -1.9); s.b.rotation.y = -0.5; s.b.pose(addPose(POSE.relaxed, idle(t, 8))); s.b.face(EXPR.happy, t);
      const jolt = ease.outBack(prog(lt, 0.05, 0.3)); s.r.pose(addPose(mixPose(SLUMP, { ...SIT, armL: [0.5, 0.9, 0], armR: [0.5, 0.9, 0], elbowL: 0.6, elbowR: 0.6 }, jolt), { bob: Math.sin(Math.PI * clamp(lt / 0.3)) * 0.06 }));
      s.r.face(mixExpr({ ...EXPR.bored, lid: 0.7 }, { ...EXPR.shocked, mouth: 'line' }, jolt), t, { blink: false }); }
    s.stage.cam(SHIFT[beat].cam.pos, SHIFT[beat].cam.look, SHIFT[beat].cam.fov); const dz = lt * 0.25; s.stage.camera.translateZ(-dz); },
  overlay(g, t, info, s) { const d = info.dur; reactions(g, t, s, [{ fx: 'exclaim', on: 'r', at: 2 * d / 3 + 0.08, until: d, scale: 0.9 }, { fx: 'sweat', on: 'r', at: 0.15, until: d / 3, scale: 0.7 }]); },
});

// s05 "Then it got weird. His memory slipped." — close on Randy, day 4: bored, heavy lids, dark bags; then the DAY 4+ list
registerShot('s05', { kind: '3d',
  init(T) { const s = bedroomScene(T, { bags: true }); return s; },
  draw(s, t, info) { s.set.update(t); s.set.clock.set(4.6 + t * 0.03); s.set.calendar.show(4); setBags(s.r, 1);
    sitR(s, t, { ...SLUMP, headTilt: 0.12 + Math.sin(t * 0.9) * 0.05 }, 4, 0.8); s.r.face({ ...EXPR.bored, lid: 0.66, lidAngle: -0.12, brow: -0.3, pupil: [0.1, -0.15], mouth: 'wavy', mouthW: 0.7 }, t);
    camMove(s.stage, t, [[0, { pos: [0.3, 2.2, 1.35], look: [0.0, 2.05, -2.05], fov: 31 }], [info.dur, { pos: [0.22, 2.17, 0.85], look: [0.0, 2.07, -2.05], fov: 30 }]], ease.sine); },
  overlay(g, t, info) { const weird = at(info, 'weird', 1.2), mem = at(info, 'memory', 2.3);
    const t0 = Math.max(weird + 0.25, mem - 0.4); if (t > t0) dimScene(g, 9 * clamp((t - t0) / 0.3), 0.5 * clamp((t - t0) / 0.3));
    listCard(g, t, t0, 'DAY 4+', ['memory slipping', 'moody', 'seeing things'], [mem, mem + 0.5, mem + 0.8]); },
});

// s06 "He got moody." — the kitchen: Randy stares the fridge down, suspicious, with the fridge hum
registerShot('s06', { kind: '3d',
  init(T) { const st = toonStage(T, { light: 'warm', fov: 38, shadowSize: 7, target: [0.8, 0, -2] }); const set = SETS60.kitchen(st);
    const r = randy({ bags: true }); r.position.set(0.35, 0, -1.05); r.rotation.y = 0.55; st.add(r); return { stage: st, set, r }; },
  draw(s, t, info) { s.set.update(t); setBags(s.r, 1); s.set.clock.set(7.4);
    const sq = ease.inOut(prog(t, 0.1, 0.6)); s.r.pose(addPose(POSE.handsHips, { ...idle(t, 3), headTurn: 0.35, lean: 0.05 + sq * 0.06, headNod: 0.05 }));
    s.r.face(mixExpr({ ...EXPR.bored, pupil: [0.7, 0] }, { ...EXPR.suspicious, lid: 0.66, pupil: [0.95, -0.05], brow: -0.35, browAngle: 0.35, mouth: 'frown' }, sq), t);
    s.set.fridge.position.x = 2.0 + Math.sin(t * 90) * 0.004 * sq;
    camMove(s.stage, t, [[0, { pos: [0.75, 2.2, 4.4], look: [1.05, 1.75, -1.9], fov: 40 }], [info.dur, { pos: [0.7, 2.15, 3.7], look: [1.0, 1.8, -1.9], fov: 39 }]], ease.sine); },
  overlay(g, t, info, s) { reactions(g, t, s, [{ fx: 'ripples', on: s.set.fridge, at: 0.3, height: 1.6, scale: 0.7 }]); },
});

// s07 "He saw things that weren't there." — dusk street: the street sign wobbles, becomes a person-shaped silhouette, then snaps back
registerShot('s07', { kind: '3d',
  init(T) { const st = toonStage(T, { light: 'dusk', fov: 36, shadowSize: 9, target: [0.8, 0, 1.2] }); const set = SETS60.duskStreet(st);
    const r = randy({ bags: true }); r.position.set(-0.55, 0, 2.7); r.rotation.y = 2.6; st.add(r);
    const ghost = (await_ghost()); ghost.position.set(1.2, 0.14, 0.2); ghost.rotation.y = -0.25; ghost.scale.setScalar(1.12); st.add(ghost);
    return { stage: st, set, r, ghost }; },
  draw(s, t, info) { s.set.update(t); s.set.lamps.forEach(l => l.setOn(1));
    const th = at(info, 'things', 0.5), there = at(info, 'there', 1.2); const on = t > th - 0.05 && t < there + 0.25; const wob = t < th ? prog(t, 0, th) : 0;
    s.set.sign.board.rotation.z = Math.sin(t * 13) * 0.18 * wob; s.set.sign.board.scale.y = 1 + Math.sin(t * 9) * 0.25 * wob;
    s.set.sign.visible = !on; s.ghost.visible = on; s.ghost.pose(addPose(POSE.attention, { ...idle(t, 2), side: Math.sin(t * 7) * 0.05 })); s.ghost.face(EXPR.neutral, t);
    s.r.pose(addPose(POSE.stand, idle(t, 3))); s.r.face(EXPR.suspicious, t);
    const z = ease.inOut(prog(t, th - 0.1, th + 0.5)) * (1 - ease.inOut(prog(t, there + 0.2, there + 0.45)));
    camMove(s.stage, t, [[0, { pos: [-2.0, 2.75, 7.6], look: [0.8, 1.9, 0.2], fov: 36 }], [info.dur, { pos: [-1.8, 2.7, 7.1], look: [0.8, 1.9, 0.2], fov: 35 }]], ease.sine);
    s.stage.camera.fov -= z * 6; s.stage.camera.updateProjectionMatrix(); },
  overlay(g, t, info, s) { const th = at(info, 'things', 0.5), there = at(info, 'there', 1.2);
    reactions(g, t, s, [{ fx: 'ripples', on: [1.2, 0.2, 0.2], at: th - 0.05, until: there + 0.2, atFeet: true, scale: 1.2 }, { fx: 'flash', at: th - 0.05, dur: 0.2 }, { fx: 'flash', at: there + 0.25, dur: 0.2 }, { fx: 'question', on: 'r', at: there + 0.3, scale: 0.9 }]);
    if (s.ghost.visible) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(120,90,170,.25)'; g.fillRect(0, 0, E.W, E.H); g.restore(); } },
});
function await_ghost() { return bean({ name: 'Ghost', outfit: 'tee', silhouette: true, silhouetteColor: '#191324', hair: 'bowl', seed: 77 }); }

// s08 "A sleep researcher from Stanford drove down to watch." — night road, the researcher at the wheel, leaning in happily; title card
function carScene(T) { const st = toonStage(T, { light: 'night', ambient: 1.2, fov: 36, shadowSize: 8, target: [0, 0, 0], bg: ['#0a0f2a', '#1a2050', '#2a2a5a'] }); const set = SETS60.nightRoad(st, { speed: 10 });
  const car = P60.sedan({ color: '#7aa0c8' }); st.add(car); const d = researcher({ scale: 0.85 }); d.position.set(0.38, 0.15, -0.05); car.add(d); return { stage: st, set, car, d }; }
const carDraw = (s, t) => { s.set.update(t); s.car.drive(t * 10); s.car.position.y = Math.abs(noise(t * 4, 2)) * 0.04;
  s.d.pose(addPose({ ...POSE.sit, armL: [1.05, 0.1, 0.2], armR: [1.05, 0.1, 0.2], elbowL: 0.6, elbowR: 0.6 }, { ...idle(t, 5), lean: 0.18 + Math.sin(t * 1.5) * 0.03, headNod: -0.05 }));
  s.d.face({ ...EXPR.happy, lower: 0.5, pupil: [0, 0] }, t); };
registerShot('s08', { kind: '3d',
  init(T) { return carScene(T); },
  draw(s, t, info) { carDraw(s, t); camMove(s.stage, t, [[0, { pos: [2.9, 2.35, 6.8], look: [0.2, 1.7, 0.2], fov: 36 }], [info.dur, { pos: [2.4, 2.25, 5.4], look: [0.3, 1.8, 0.2], fov: 34 }]], ease.sine); },
  overlay(g, t, info) { const st = at(info, 'Stanford', 1.2) - 0.1; if (t < st) return; const k = clamp((t - st) / 0.3); dimScene(g, 9 * k, 0.5 * k);
    drawInsert(g, { type: 'bigtext', kicker: 'STANFORD', title: 'SLEEP', lines: ['RESEARCHER'], size: 190, color: '#8fd0ff' }, t - st); },
});

// s09 "Randy beat him at pinball." — two pinball cabinets; Randy's lights up, stars + sparkle, the researcher facepalms
registerShot('s09', { kind: '3d',
  init(T) { const st = toonStage(T, { light: 'night', ambient: 1.3, key: ['#e0c8ff', 1.3, [4, 10, 8]], fill: ['#ff7ac0', 0.6, [-6, 4, 6]], fov: 44, shadowSize: 7, target: [0, 0, -3], bg: '#1a1030' });
    const flags = {}; const set = SETS60.arcade(st, flags); set.flags = flags;
    const r = randy({ bags: true }); r.position.set(-1.05, 0, -3.75); st.add(r); const d = researcher(); d.position.set(1.05, 0, -3.75); st.add(d);
    return { stage: st, set, r, d }; },
  draw(s, t, info) { const win = at(info, 'beat', 0.45); const w = ease.out(prog(t, win, win + 0.25));
    s.set.machines[0].update(t, w * (0.6 + 0.4 * Math.sin(t * 20))); s.set.machines[1].update(t + 1.3, 0);
    const flip = (sd) => ({ elbowL: 0.9 + Math.max(0, Math.sin(t * 13 + sd)) * 0.25, elbowR: 0.9 + Math.max(0, Math.sin(t * 11 + sd * 2)) * 0.25 });
    const PLAY = { ...POSE.holdFront, armL: [0.95, 0.3, 0.4], armR: [0.95, 0.3, 0.4], lean: 0.12, headNod: 0.18 };
    s.r.pose(t < win ? addPose(PLAY, { ...flip(0), ...idle(t, 3) }) : addPose(mixPose(PLAY, POSE.armsUp, w), { bob: Math.abs(Math.sin(t * 9)) * 0.08 * w }));
    s.r.face(t < win ? { ...EXPR.deadpan, lid: 0.55, pupil: [0, -0.5] } : { ...EXPR.grin, lid: 0.45, lower: 0.5 }, t);
    const fp = ease.inOut(prog(t, win + 0.35, win + 0.7));
    s.d.pose(t < win + 0.35 ? addPose(PLAY, { ...flip(1.7), ...idle(t, 5) }) : addPose(mixPose(PLAY, POSE.facepalm, fp), idle(t, 5))); s.d.face(t < win + 0.2 ? { ...EXPR.happy, pupil: [0, -0.5] } : mixExpr(EXPR.shocked, EXPR.deadpan, fp), t);
    camMove(s.stage, t, [[0, { pos: [0, 3.4, 3.6], look: [0, 1.95, -3.7], fov: 48 }], [info.dur, { pos: [-0.1, 3.25, 2.9], look: [-0.05, 2.0, -3.7], fov: 46 }]], ease.sine); },
  overlay(g, t, info, s) { const win = at(info, 'beat', 0.45); reactions(g, t, s, [{ fx: 'stars', on: 'r', at: win + 0.05, scale: 0.9 }, { fx: 'sparkle', on: 'r', at: win, scale: 0.9 }, { fx: 'sweat', on: 'd', at: win + 0.6, scale: 0.8 }]); },
});

// s10 "After two hundred and sixty-four hours, he stopped." — morning, calendar day 11; counter freezes at 264; Randy topples into the pillow
registerShot('s10', { kind: '3d',
  init(T) { const s = bedroomScene(T, { time: 'morning', bags: true }); s.stage.scene.remove(s.r); s.piv = hipPivot(s.r); s.piv.position.set(-0.1, SEAT + 0.9, -2.05); s.stage.add(s.piv); return s; },
  draw(s, t, info) { s.set.update(t); s.set.clock.set(7.2 + t * 0.02); s.set.calendar.show(11); setBags(s.r, 1); const stop = at(info, 'stopped', 2.4);
    const fall = ease.in(prog(t, stop - 0.05, stop + 0.38)); s.piv.rotation.z = fall * 1.27; s.piv.position.y = SEAT + 0.9 + Math.sin(Math.PI * clamp((t - stop - 0.38) / 0.2)) * 0.04 * (t > stop + 0.38 ? 1 : 0);
    s.r.pose(addPose(mixPose(SLUMP, { ...SIT, armL: [0.2, 0.5, 0], armR: [0.6, 0.3, 0], headNod: 0.05 }, fall), { ...idle(t, 4, 1 - fall), side: Math.sin(t * 2.2) * 0.06 * (1 - fall) }));
    s.r.face(fall > 0.6 ? { ...EXPR.asleep, mouth: 'o', mouthW: 0.5 } : { ...EXPR.bored, lid: 0.78 + 0.1 * Math.sin(t * 2.6), lidAngle: -0.1, pupil: [0, -0.2] }, t, { blink: false });
    camMove(s.stage, t, [[0, { pos: [-0.2, 2.5, 5.4], look: [-0.35, 1.75, -2.2], fov: 40 }], [info.dur, { pos: [-0.35, 2.4, 4.6], look: [-0.5, 1.55, -2.2], fov: 39 }]], ease.sine); },
  overlay(g, t, info, s) { const sf = at(info, 'sixty-four', 0.9), stop = at(info, 'stopped', 2.4); const v = lerp(240, 264, ease.out(prog(t, 0, sf + 0.25)));
    topCounter(g, v, { k: 1, y: 0.075, gold: t > sf + 0.2 });
    reactions(g, t, s, [{ fx: 'shake', at: stop + 0.38, amp: 0.05, dur: 0.3 }]); if (t > stop + 0.45) { bigZ(g, E.W * 0.36, E.H * 0.38, t, clamp((t - stop - 0.45) / 0.3), 1.2); } },
});

// s11 "He slept about fourteen hours." — same frame, time-lapse: the light shaft sweeps, the clock spins; "~14 HOURS" up top
registerShot('s11', { kind: '3d',
  init(T) { const s = bedroomScene(T, { time: 'morning' }); s.stage.scene.remove(s.r); s.piv = hipPivot(s.r); s.piv.position.set(-0.1, SEAT + 0.9, -2.05); s.piv.rotation.z = 1.27; s.stage.add(s.piv); return s; },
  draw(s, t, info) { s.set.update(t); s.set.clock.set(7.5 + t * 6.5); s.set.calendar.show(11); setBags(s.r, 1 - prog(t, 0, info.dur) * 0.6);
    const k = prog(t, 0, info.dur); s.set.shaft.position.x = lerp(-3.2, 2.6, k); s.set.shaft.rotation.z = lerp(0.9, -0.6, k); s.set.shaft.material.opacity = 0.55 * Math.sin(Math.PI * clamp(k * 1.1)) + 0.1;
    s.stage.key.intensity = 2.6 * (0.75 + 0.25 * Math.sin(k * Math.PI)); const kp = [-6 + 12 * k, 9, 7]; s.stage.key.position.set(kp[0], kp[1], kp[2] - 1.8);
    s.set.window.material.color.set(new THREE.Color('#ffe3a8').lerp(new THREE.Color('#ff9a5a'), k));
    s.r.pose(addPose({ ...SIT, armL: [0.2, 0.5, 0], armR: [0.6, 0.3, 0], headNod: 0.05 }, { bob: Math.sin(t * 2.5) * 0.01 })); s.r.face({ ...EXPR.asleep, mouth: 'o', mouthW: 0.5 + 0.1 * Math.sin(t * 2.5) }, t, { blink: false });
    s.stage.cam([-0.35, 2.4, 4.6], [-0.5, 1.55, -2.2], 39); },
  overlay(g, t, info) { bigZ(g, E.W * 0.3, E.H * 0.52, t, 1, 1.0); const k = clamp(t / 0.3); g.save(); g.translate(0, -E.H * 0.24); drawInsert(g, { type: 'bigtext', title: '~14 HOURS', lines: ['of sleep'], size: 150 }, t - 0.05); g.restore(); },
});

// s12 "Decades later, he said he'd struggled with insomnia for years." — the same room at night, years on: grey-haired Randy lies awake
registerShot('s12', { kind: '3d',
  init(T) { const s = bedroomScene(T, { old: true, bags: true }); s.stage.scene.remove(s.r); s.piv = hipPivot(s.r); s.piv.position.set(-0.12, 1.2, -2.6); lieBack(s.piv); s.stage.add(s.piv);
    s.blanket = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.18, 1.3), toon('#c8553d')); s.blanket.position.set(0.48, 1.12, -2.6); s.blanket.castShadow = true; s.stage.add(s.blanket); return s; },
  draw(s, t, info) { s.set.update(t); s.set.clock.set(3.0 + t * 0.02); s.set.calendar.show(1); setBags(s.r, 0.8);
    s.r.pose({ ...POSE.stand, armL: [0.1, 0.25, 0], armR: [0.1, 0.25, 0], legL: [0, 0.03], legR: [0, 0.03], headNod: -0.08 });
    const blinkAt = [1.4, 3.1]; const bl = blinkAt.some(b => t > b && t < b + 0.22) ? 1 : 0;
    s.r.face({ ...EXPR.neutral, lid: bl ? 0.95 : 0.04, pupil: [0, 0.55], pupilSize: 0.7, brow: 0.15, browAngle: -0.25, mouth: 'line', mouthW: 0.7 }, t, { blink: false });
    camMove(s.stage, t, [[0, { pos: [0.1, 5.4, 1.9], look: [-0.75, 1.15, -2.6], fov: 38 }], [info.dur, { pos: [-0.1, 4.9, 1.0], look: [-0.85, 1.2, -2.6], fov: 36 }]], ease.sine); },
  overlay(g, t, info) { tag(g, 'DECADES LATER', ease.out(prog(t, 0.05, 0.35)) * (1 - prog(t, info.dur - 0.3, info.dur)), 0.1); },
});

// s13 "And Guinness? It won't even accept the record anymore." — a records document + a red NOT ACCEPTED stamp; end hold
registerShot('s13', {
  draw(g, t, info) { voidBg(g, '#2a2230', '#0e0a12'); const acc = at(info, 'accept', 1.6);
    g.save(); g.translate(0, -E.H * 0.02); drawInsert(g, { type: 'document', title: 'WORLD RECORDS', lines: ['Category:', 'sleep deprivation', 'Status:', 'no longer accepted'], highlight: 3, color: '#f2c230' }, t); g.restore();
    stamp(g, 'NOT ACCEPTED', t - acc, E.W / 2, E.H * 0.5, -0.22); },
});
