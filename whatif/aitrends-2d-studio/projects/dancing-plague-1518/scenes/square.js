// The square in daylight: s01-s06, s08, s09, s11, s13. Medieval Strasbourg-like square (kits/toon3d/medieval.js).
import { registerShot, ease, prog, clamp, lerp, E } from '/engine/core.js';
import { camMove, drift } from '/kits/toon3d/toon.js';
import { POSE, EXPR, idle, addPose, mixPose, mixExpr, walk, shrug, point, nod, tremble, WALK_STRIDE } from '/kits/toon3d/rig.js';
import { sunnyLook } from '/kits/toon3d/sky.js';
import { reactions, shakeCam } from '/kits/toon3d/react.js';
import { insertShot, dimScene, drawInsert } from '/kits/toon3d/insert.js';
import { THREE, MP, timeOfDay, at, dancer, folk, councillor, musician, crier, dance, square, crowd, hook, tag, card } from './_lib.js';

const v = new THREE.Vector3();
const stare = (b, t, k = 1) => b.face(mixExpr(EXPR.neutral, EXPR.deadpan, k), t);
// bystanders looking at the dancer (head turn toward [0,0])
function lookAt0(b, t, seed) { const p = addPose(POSE.relaxed, idle(t, seed)); return p; }

// --- base: the first dancer alone in the square + a few staring bystanders
function lonelyDancer(T, o = {}) {
  const s = square(T, o); const d = dancer(); s.stage.add(d); s.dancer = d;
  s.folk = crowd(s.stage, o.n ?? 7, { r0: 3.0, r1: 5.2, a0: 0.15, a1: Math.PI - 0.15, seed: 7 });
  return s;
}
function animLonely(s, t, o = {}) {
  s.dancer.pose(dance(t, { speed: 3.2 })); if (!o.noFace) s.dancer.face(o.face || mixExpr(EXPR.neutral, EXPR.worried, 0.4), t);
  s.folk.forEach((b, i) => { b.pose(addPose(POSE.relaxed, idle(t, i + 2))); stare(b, t); });
}

// s01 "In 1518, a town started dancing. And couldn't stop." — low wide push-in, hook caption on frame 1, god rays
registerShot('s01', { kind: '3d',
  init(T) { const s = lonelyDancer(T, { shadowSize: 12 }); return s; },
  draw(s, t, info) { s.sky.update(t); animLonely(s, t, { face: mixExpr(EXPR.neutral, EXPR.worried, prog(t, 2.5, 4)) });
    const d = drift(t, 0.03, 2); camMove(s.stage, t, [[0, { pos: [0.5 + d[0], 1.0 + d[1], 9.8], look: [0, 2.6, -3], fov: 50 }], [info.dur, { pos: [0.3, 1.2, 6.8], look: [0, 2.3, -2], fov: 46 }]]); },
  overlay(g, t, info) { sunnyLook(g, t, { rays: { from: [-60, -80] }, tint: '#ffcf8a' }); hook(g, t, 1 - prog(t, info.dur - 0.25, info.dur)); },
});
// s02 (beat) — frozen: a bystander stares into the lens; the dancer keeps going behind him
const FX02 = [{ fx: 'question', on: 'b', at: 0.08, scale: 0.9 }];
registerShot('s02', { kind: '3d',
  init(T) { const s = lonelyDancer(T, { n: 3 }); const b = folk(2, { seed: 77 }); b.position.set(1.5, 0, 1.6); b.rotation.y = 0.05; s.stage.add(b); s.b = b; return s; },
  draw(s, t, info) { animLonely(s, t + 4.6); s.b.pose(addPose(POSE.attention, { headTurn: 0.02 })); s.b.face({ ...EXPR.deadpan, pupil: [0, 0] }, t, { blink: false });
    camMove(s.stage, t, [[0, { pos: [1.2, 2.1, 6.9], look: [0.9, 1.85, 0.4], fov: 32 }], [info.dur, { pos: [1.2, 2.1, 6.6], look: [0.9, 1.85, 0.4], fov: 31 }]]); },
  overlay(g, t, i, s) { reactions(g, t, s, FX02); },
});
// s03 "July. Strasbourg." — high establishing wide, BIGTEXT insert over it
insertShot('s03', { insert: { type: 'bigtext', kicker: 'STRASBOURG', title: 'JULY 1518', lines: ['Holy Roman Empire'] }, dim: 0.42, blur: 7,
  scene: { init(T) { return lonelyDancer(T, { n: 6, shadowSize: 14 }); },
    draw(s, t, info) { s.sky.update(t + 5); animLonely(s, t + 5); camMove(s.stage, t, [[0, { pos: [-1.5, 7.5, 17], look: [0, 2.5, -6], fov: 50 }], [info.dur, { pos: [-1.0, 7.0, 15.5], look: [0, 2.5, -6], fov: 49 }]]); } } });

// s04 "A woman steps into the street and starts to dance. For days." — she walks in, starts, the sky cycles day -> dusk -> day
registerShot('s04', { kind: '3d',
  init(T) { const s = lonelyDancer(T, { n: 0, shadowSize: 8, target: [0, 0, 0] }); return s; },
  draw(s, t, info) {
    const st0 = at(info, 'starts', 1.6), f = at(info, 'for', 2.45);
    const walkK = prog(t, 0, st0 - 0.1); const x = lerp(-3.2, 0, ease.out(walkK));
    s.dancer.position.set(x, 0, 0);
    const turn = ease.inOut(prog(t, st0 - 0.4, st0)); s.dancer.rotation.y = lerp(Math.PI / 2 - 0.2, 0, turn);
    const dk = ease.inOut(prog(t, st0 - 0.15, st0 + 0.35));
    const pw = walk(t, { speed: 1.5 }), pd = dance(t, { speed: lerp(1.8, 3.2, prog(t, st0, f)) }); s.dancer.pose(walkK < 1 && dk === 0 ? pw : mixPose(pw, pd, dk));
    const u = prog(t, f - 0.05, info.dur - 0.15) * 2; const k = (1 - Math.cos(u * Math.PI * 2)) / 2;
    timeOfDay(s.stage, s.sky, k * 0.95, 'sunny', 'dusk'); s.sky.update(t);
    s.dancer.face(mixExpr(mixExpr(EXPR.neutral, EXPR.happy, prog(t, 0.2, 1.0) * (1 - prog(t, st0, f))), mixExpr(EXPR.worried, EXPR.panic, prog(t, f + 0.4, info.dur)), prog(t, st0 + 0.2, f + 0.3)), t);
    s.u = u; s.f = f;
    camMove(s.stage, t, [[0, { pos: [-0.8, 1.9, 6.8], look: [-0.9, 1.55, 0], fov: 36 }], [st0, { pos: [0.1, 1.9, 6.4], look: [0, 1.55, 0], fov: 35 }], [info.dur, { pos: [0.1, 1.95, 5.6], look: [0, 1.65, 0], fov: 34 }]]); },
  overlay(g, t, info, s) { const u = s.u ?? 0; if (t >= (s.f ?? 9) - 0.05) tag(g, u < 0.5 ? 'DAY 1' : u < 1.5 ? 'DAY 2' : 'DAY 3', prog(t, s.f - 0.05, s.f + 0.15), 0.15); },
});

// s05 "Within a week, dozens join her. By some accounts, hundreds." — the crowd joins in waves; counters
registerShot('s05', { kind: '3d',
  init(T) { const s = square(T, { shadowSize: 13, target: [0, 0, -2] }); const d = dancer(); s.stage.add(d); s.dancer = d;
    s.folk = crowd(s.stage, 16, { r0: 1.6, r1: 5.0, a0: -0.25, a1: Math.PI + 0.25, seed: 11 });
    s.more = []; for (let i = 0; i < 12; i++) { const b = folk(20 + i); b.position.set(-7 + (i % 6) * 2.6 + (i > 5 ? 1.3 : 0), 0, -5.6 - (i > 5 ? 2.0 : 0)); b.rotation.y = (i % 3 - 1) * 0.3; b.ph = i * 0.41; s.stage.add(b); s.more.push(b); }
    return s; },
  draw(s, t, info) { s.sky.update(t + 10); const h = at(info, 'hundreds', 3.4);
    s.dancer.pose(dance(t, { speed: 3.2 })); s.dancer.face(EXPR.worried, t);
    s.folk.forEach((b, i) => { const j = 0.15 + b.join * 1.6; const k = ease.inOut(prog(t, j, j + 0.35)); b.pose(mixPose(addPose(POSE.relaxed, idle(t, i)), dance(t + b.ph, { speed: 3.0 + (i % 3) * 0.2, seed: i }), k)); b.face(mixExpr(EXPR.deadpan, i % 2 ? EXPR.sad : EXPR.worried, k), t); });
    s.more.forEach((b, i) => { const a = prog(t, h - 0.25 + i * 0.04, h + 0.1 + i * 0.04); b.visible = a > 0; b.scale.setScalar(Math.max(0.001, ease.outBack(a))); b.pose(dance(t + b.ph, { speed: 3.1, seed: i + 5 })); b.face(i % 2 ? EXPR.sad : EXPR.worried, t); });
    camMove(s.stage, t, [[0, { pos: [0, 4.4, 14.5], look: [0, 1.5, -3], fov: 46 }], [info.dur, { pos: [0, 5.2, 16.5], look: [0, 1.4, -3.5], fov: 48 }]]); },
  overlay(g, t, info) { const dz = at(info, 'dozens', 1.25), h = at(info, 'hundreds', 3.4);
    if (t >= dz - 0.15 && t < h - 0.1) card(g, { type: 'counter', title: 'DANCERS', from: 1, value: 34, lines: ['in about a week'] }, t - dz + 0.15, 0.62, 0.24);
    if (t >= h - 0.1) card(g, { type: 'counter', title: 'BY SOME ACCOUNTS', from: 34, value: 400, prefix: '~', lines: ['estimates vary'], color: '#ff8a5a' }, t - h + 0.1, 0.62, 0.24); },
});

// s06 "No smiles. Just feet that won't quit." — faces (no smiles), then down to the stomping feet
const FX06 = [{ fx: 'sweat', on: 'a', at: 0.15, until: 1.3 }, { fx: 'sweat', on: 'c', at: 0.35, until: 1.3 }];
registerShot('s06', { kind: '3d',
  init(T) { const s = square(T, { shadowSize: 6, target: [0, 0, 0] }); s.a = folk(1); s.b = dancer(); s.c = folk(4); [s.a, s.b, s.c].forEach((b, i) => { b.position.set((i - 1) * 1.15, 0, i === 1 ? -0.15 : 0); b.rotation.y = (1 - i) * 0.12; s.stage.add(b); });
    s.bg = crowd(s.stage, 6, { r0: 3.2, r1: 4.5, a0: 0.4, a1: Math.PI - 0.4, seed: 21, i0: 8 }); return s; },
  draw(s, t, info) { const j = at(info, 'just', 1.25);
    [s.a, s.b, s.c].forEach((b, i) => b.pose(dance(t + i * 0.13, { speed: 3.3, seed: i * 2 })));
    s.a.face(EXPR.sad, t); s.b.face({ ...EXPR.deadpan, lid: 0.5, pupil: [0, 0] }, t); s.c.face(EXPR.worried, t);
    s.bg.forEach((b, i) => b.pose(dance(t + i * 0.3, { speed: 3.0, seed: i })));
    const k = ease.inOut(prog(t, j - 0.15, j + 0.45));
    s.stage.cam(...(() => { const A = { pos: [0, 2.05, 4.3], look: [0, 1.95, 0], fov: 36 }, B = { pos: [1.1, 0.55, 5.0], look: [1.1, 0.6, 0], fov: 24 }; const d = drift(t, 0.02, 4); return [[lerp(A.pos[0], B.pos[0], k) + d[0], lerp(A.pos[1], B.pos[1], k) + d[1], lerp(A.pos[2], B.pos[2], k) - t * 0.08], A.look.map((x, i) => lerp(x, B.look[i], k)), lerp(A.fov, B.fov, k)]; })());
    s.k = k; },
  overlay(g, t, info, s) { reactions(g, t, s, FX06); if (s.k > 0.6) reactions(g, t, s, [{ fx: 'speedlines', at: 0, scale: 1.0 }]); },
});

// s08 "They built a stage. More dancing, they figured, would burn it out." — the stage pops in plank by plank, musicians play
const FX08 = [];
registerShot('s08', { kind: '3d',
  init(T) { const s = square(T, { shadowSize: 11, target: [1, 0, -4], set: { stage: 0.0001 } }); s.set.stage.visible = true;
    s.mus = [musician(0), musician(1)]; s.drum = MP.drum(); s.pipe = MP.pipe(); s.stick = [MP.stick(), MP.stick()];
    s.mus.forEach((b, i) => { b.position.set(1.6 + (i ? 0.9 : -0.9), s.set.stage.top, -7.0); s.stage.add(b); });
    s.stage.add(s.drum, s.pipe, ...s.stick);
    s.d = [dancer(), folk(3), folk(6), folk(9)]; [[-0.6, -2.6], [1.3, -2.3], [3.0, -3.0], [-2.2, -3.4]].forEach(([x, z], i) => { s.d[i].position.set(x, 0, z); s.stage.add(s.d[i]); });
    s.cc = councillor(0); s.cc.position.set(3.4, 0, 2.4); s.cc.rotation.y = -0.6; s.stage.add(s.cc);
    return s; },
  draw(s, t, info) { s.sky.update(t + 14); const b0 = at(info, 'built', 0.3) - 0.05, bk = prog(t, b0, b0 + 1.3); s.set.stage.build(ease.linear(bk)); s.bk = bk;
    const mk = prog(t, b0 + 1.35, b0 + 1.7); s.mus.forEach((b, i) => { b.visible = mk > 0; b.scale.setScalar(Math.max(0.001, ease.outBack(mk))); });
    s.mus.forEach((b, i) => { b.position.y = s.set.stage.position.y + s.set.stage.top; });
    // drummer: alternating sticks; piper: pipe at the mouth, fingers wiggle (elbow)
    const ph = t * 4 * Math.PI; s.mus[0].pose(addPose(POSE.holdFront, { armL: [0.2 + Math.max(0, Math.sin(ph)) * 0.5, -0.1, 0], armR: [0.2 + Math.max(0, -Math.sin(ph)) * 0.5, -0.1, 0], bob: Math.abs(Math.sin(ph / 2)) * 0.03, headNod: Math.sin(ph) * 0.05 }));
    s.mus[0].face({ ...EXPR.happy, lid: 0.3 }, t);
    s.mus[1].pose(addPose(POSE.stand, { armR: [1.3, -0.25, 0.2], elbowR: 2.0, armL: [1.2, -0.1, 0.4], elbowL: 1.7 + Math.sin(t * 18) * 0.08, side: Math.sin(t * 3) * 0.05, headTilt: Math.sin(t * 3) * 0.08 }));
    s.mus[1].face({ ...EXPR.happy, mouth: 'o', mouthW: 0.5, lid: 0.45 }, t);
    for (const b of s.mus) b.updateMatrixWorld(true);
    s.mus[0].getWorldPosition(v); s.drum.position.set(v.x, v.y + 0.82, v.z + 0.45); s.drum.visible = s.mus[0].visible; s.drum.scale.copy(s.mus[0].scale);
    s.stick.forEach((k, i) => { s.mus[0].hand[i ? 'R' : 'L'].getWorldPosition(v); k.position.copy(v); k.rotation.set(1.1, 0, i ? -0.3 : 0.3); k.visible = s.mus[0].visible; k.scale.copy(s.mus[0].scale); });
    s.mus[1].hand.R.getWorldPosition(v); s.pipe.position.set(v.x - 0.05, v.y + 0.12, v.z + 0.05); s.pipe.rotation.set(-1.0, 0, 0.15); s.pipe.visible = s.mus[1].visible; s.pipe.scale.copy(s.mus[1].scale);
    s.d.forEach((b, i) => { b.pose(dance(t + i * 0.27, { speed: 3.1, seed: i })); b.face(i % 2 ? EXPR.sad : EXPR.worried, t); });
    const fg = at(info, 'figured', 2.3); s.cc.pose(addPose(mixPose(POSE.handsHips, POSE.thinking, prog(t, fg - 0.6, fg - 0.2)), { ...idle(t, 3), ...nod(t, 0.06 * prog(t, fg - 0.2, fg + 0.2), 1.6) })); s.cc.face(mixExpr(EXPR.neutral, EXPR.smug, prog(t, fg - 0.3, fg + 0.1)), t);
    camMove(s.stage, t, [[0, { pos: [2.2, 2.7, 10.5], look: [1.2, 1.9, -4.5], fov: 44 }], [info.dur, { pos: [2.0, 2.5, 9.0], look: [1.2, 1.9, -4.5], fov: 42 }]]); },
  overlay(g, t, info, s) { const b0 = at(info, 'built', 0.3) - 0.05; reactions(g, t, s, [{ fx: 'sparkle', on: [1.6, 1.6, -6.6], at: b0 + 1.3, until: b0 + 2.4, scale: 1.4 }]); sunnyLook(g, t, { rays: false }); },
});

// s09 "It made it worse." — beat of stillness, then: the crowd doubles, the stage is mobbed, flash + shake on "worse"
registerShot('s09', { kind: '3d',
  init(T) { const s = square(T, { shadowSize: 13, target: [0.5, 0, -3], set: { stage: 1 } });
    s.mus = [musician(0), musician(1)]; s.mus.forEach((b, i) => { b.position.set(1.6 + (i ? 1.2 : -1.2), s.set.stage.top, -7.4); s.stage.add(b); });
    s.on = [folk(12), folk(13), dancer({ seed: 22 }), folk(15)]; s.on.forEach((b, i) => { b.position.set(0.3 + i * 0.85, s.set.stage.top, -6.3 + (i % 2) * 0.3); s.stage.add(b); });
    s.c = crowd(s.stage, 18, { r0: 1.4, r1: 5.5, a0: -0.3, a1: Math.PI + 0.3, c: [0.6, -2.6], seed: 31, i0: 16 });
    s.cc = councillor(0); s.cc.position.set(-2.9, 0, 3.2); s.cc.rotation.y = 0.45; s.stage.add(s.cc);
    s.cc2 = councillor(1); s.cc2.position.set(-1.6, 0, 3.8); s.cc2.rotation.y = 0.2; s.stage.add(s.cc2);
    return s; },
  draw(s, t, info) { s.sky.update(t + 18); const w = at(info, 'worse', 0.85);
    const go = prog(t, 0.0, 0.25);
    [...s.on, ...s.c].forEach((b, i) => { b.pose(dance(t + i * 0.21, { speed: 3.4 + (i % 3) * 0.25, amp: 1.15, seed: i })); b.face(i % 3 ? EXPR.worried : EXPR.panic, t); });
    s.mus.forEach((b, i) => { b.pose(addPose(POSE.panic, tremble(t, 1.5))); b.face(EXPR.shocked, t); });
    const k = ease.out(prog(t, w - 0.1, w + 0.15)), fp = prog(t, w + 0.35, w + 0.65);
    s.cc.pose(addPose(mixPose(mixPose(POSE.handsHips, POSE.panic, k), POSE.facepalm, fp), tremble(t, k))); s.cc.face(mixExpr(mixExpr(EXPR.smug, EXPR.shocked, k), { ...EXPR.sad, lid: 0.7 }, fp), t);
    s.cc2.pose(addPose(mixPose(POSE.stand, POSE.panic, k), tremble(t, k * 1.4))); s.cc2.face(mixExpr(EXPR.neutral, EXPR.panic, k), t);
    camMove(s.stage, t, [[0, { pos: [-0.6, 2.6, 10.5], look: [0.4, 2.0, -3.5], fov: 46 }], [w, { pos: [-0.6, 2.6, 10.2], look: [0.4, 2.0, -3.5], fov: 46 }], [info.dur, { pos: [-0.9, 2.5, 9.0], look: [0.2, 2.0, -3.0], fov: 44 }]]);
    shakeCam(s.stage, t, [{ fx: 'shake', at: w, amp: 0.12, dur: 0.5 }]); s.w = w; },
  overlay(g, t, info, s) { reactions(g, t, s, [{ fx: 'flash', at: s.w ?? 0.85, dur: 0.25 }, { fx: 'exclaim', on: 'cc2', at: (s.w ?? 0.85) + 0.05, scale: 0.9 }]); sunnyLook(g, t, { rays: false }); },
});

// s11 "In the end, the city banned public dancing" — the crier nails the notice to a door; BANNED
registerShot('s11', { kind: '3d',
  init(T) { const s = square(T, { shadowSize: 8, target: [-8.5, 0, -8.5] }); s.cr = crier(); s.cr.position.set(-8.05, 0, -9.2); s.cr.rotation.y = -2.0; s.stage.add(s.cr);
    s.ham = MP.hammer(); s.stage.add(s.ham); s.bys = folk(5); s.bys.position.set(-9.7, 0, -6.8); s.bys.rotation.y = 1.3; s.stage.add(s.bys); return s; },
  draw(s, t, info) { s.sky.update(t + 22); const bn = at(info, 'banned', 1.3); const hits = [0.15, 0.55];
    const sw = hits.reduce((a, h) => a + Math.exp(-((t - h) ** 2) / 0.008), 0);
    const turn = ease.inOut(prog(t, bn - 0.35, bn + 0.05)); s.cr.rotation.y = lerp(-2.0, 0.25, turn);
    const p = addPose(mixPose(POSE.stand, { ...POSE.stand, armR: [1.5 + 0.4 * (1 - sw), 0.25, 0], elbowR: 0.6 + 0.6 * (1 - sw), armL: [1.25, 0.05, 0.2], elbowL: 0.5 }, 1 - turn), idle(t, 9)); s.cr.pose(mixPose(p, addPose(POSE.attention, idle(t, 9)), turn));
    s.cr.face(mixExpr(EXPR.neutral, { ...EXPR.deadpan, pupil: [0, 0] }, turn), t);
    s.set.notice.visible = t > 0.05; s.set.notice.scale.setScalar(ease.outBack(prog(t, 0.05, 0.25)));
    s.cr.updateMatrixWorld(true); s.cr.hand.R.getWorldPosition(v); s.ham.position.copy(v); s.ham.rotation.set(0, s.cr.rotation.y, 1.2 * (1 - turn) + 0.2); s.ham.visible = true;
    s.bys.pose(dance(t, { speed: 3.0, seed: 3, amp: 0.8 })); s.bys.face(mixExpr(EXPR.worried, EXPR.shocked, prog(t, bn, bn + 0.2)), t);
    camMove(s.stage, t, [[0, { pos: [-7.0, 2.0, -3.9], look: [-8.8, 1.6, -9.6], fov: 38 }], [info.dur, { pos: [-7.2, 2.0, -4.6], look: [-8.8, 1.65, -9.6], fov: 36 }]]); s.bn = bn; },
  overlay(g, t, info, s) { const bn = s.bn ?? 1.3; if (t >= bn - 0.05) { dimScene(g, 5, 0.35 * prog(t, bn - 0.05, bn + 0.15)); card(g, { type: 'bigtext', title: 'BANNED', lines: ['public dancing'], color: '#ff5a4a' }, t - bn + 0.05, 0.85, 0.36); } },
});

// s13 "And nobody knows why it started." — push in on the first dancer; she stops, shrugs, stares at us; end card WHY?
registerShot('s13', { kind: '3d',
  init(T) { const s = lonelyDancer(T, { n: 5, shadowSize: 6, target: [0, 0, 0] }); return s; },
  draw(s, t, info) { const w = at(info, 'why', 0.85); timeOfDay(s.stage, s.sky, 0.3, 'sunny', 'dusk'); s.sky.update(t + 26);
    const k = ease.inOut(prog(t, w - 0.35, w + 0.15));
    s.dancer.pose(mixPose(dance(t, { speed: 3.0 }), addPose(shrug(POSE.stand, 1), idle(t, 2)), k)); s.dancer.face(mixExpr(EXPR.worried, { ...EXPR.deadpan, pupil: [0, 0] }, k), t);
    s.folk.forEach((b, i) => { b.pose(dance(t + i * 0.4, { speed: 3.0, seed: i })); b.face(EXPR.sad, t); });
    camMove(s.stage, t, [[0, { pos: [0, 2.1, 5.2], look: [0, 1.85, 0], fov: 32 }], [info.dur, { pos: [0, 2.15, 3.6], look: [0, 2.0, 0], fov: 28 }]]); s.w = w; },
  overlay(g, t, info, s) { const w = s.w ?? 0.85; reactions(g, t, s, [{ fx: 'question', on: 'dancer', at: w + 0.1, until: 1.75 }]);
    const e = 1.85; if (t >= e) { const a = ease.out(prog(t, e, e + 0.35)); g.save(); g.globalAlpha = a; g.fillStyle = '#0d0a0c'; g.fillRect(0, 0, E.W, E.H); g.restore(); if (t >= e + 0.15) card(g, { type: 'bigtext', kicker: 'THE DANCING PLAGUE OF 1518', title: 'WHY?', lines: ['still unexplained'] }, t - e - 0.15, 0.9, 0.42); } },
});
