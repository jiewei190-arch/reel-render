// Brewery shots: s03 the yard + "OCTOBER 1814" card, s04 the giant vat bursts, s05 the domino of vats, s06 PINTS counter,
// s07 the brewery wall bulges and bursts outward.
import { registerShot, ease, prog, clamp, lerp } from '/engine/core.js';
import { camMove, drift } from '/kits/toon3d/toon.js';
import { POSE, EXPR, addPose, mixPose, mixExpr, idle, walk, tremble } from '/kits/toon3d/rig.js';
import * as FX from '/kits/toon3d/fx.js';
import * as PR from '/kits/toon3d/props.js';
import * as LQ from '/kits/toon3d/liquid.js';
import { reactions, shakeCam } from '/kits/toon3d/react.js';
import { sunnyLook } from '/kits/toon3d/sky.js';
import { insertShot, dimScene, drawInsert } from '/kits/toon3d/insert.js';
import { THREE, at, CAST, hall, yard } from './_lib.js';

const TINT = { rays: false, tint: '#ffe2b0', tintAmount: 0.16 };
const FOAM = '#f3e7c6';

// s03 "October. The Horse Shoe Brewery." — the brewery yard under its sign; a worker rolls a barrel. Card: LONDON / OCTOBER 1814
registerShot('s03', { kind: '3d',
  init(T) {
    const s = yard(T, { target: [0, 0, 2] });
    s.w = CAST.worker(0); s.w.rotation.y = Math.PI / 2; s.stage.add(s.w);
    s.roll = new THREE.Group(); const lay = new THREE.Group(); lay.rotation.x = Math.PI / 2; const b = PR.barrel({ color: '#7a5030' }); b.position.y = -0.45; lay.add(b); s.roll.add(lay); s.stage.add(s.roll);
    return s;
  },
  draw(s, t, info) {
    s.set.update(t); s.sky.update(t);
    const x = -3.2 + t * 0.95; s.roll.position.set(x, 0.38, 2.6); s.roll.rotation.z = -(x + 3.2) / 0.38;
    s.w.position.set(x - 0.95, 0, 2.6); const p = walk(t, { speed: 1.25, amp: 0.65 }); s.w.pose({ ...p, armL: [1.25, 0.12, 0], armR: [1.25, 0.12, 0], elbowL: 0.35, elbowR: 0.35, lean: 0.38, headNod: -0.15 });
    s.w.face({ ...EXPR.deadpan, lid: 0.4 }, t);
    camMove(s.stage, t, [[0, { pos: [1.7, 2.3, 10.2], look: [-0.6, 3.3, 1.4], fov: 46 }], [info.dur, { pos: [1.4, 2.4, 9.2], look: [-0.5, 3.4, 1.4], fov: 45 }]], ease.sine);
  },
  overlay(g, t, info) { sunnyLook(g, t, TINT); const a = 1 - prog(t, 0.95, 1.25); if (a <= 0) return; g.save(); g.globalAlpha = a; dimScene(g, 9 * a, 0.5); drawInsert(g, { type: 'bigtext', kicker: 'LONDON', title: 'OCTOBER 1814' }, t + 0.05); g.restore(); },
});

// the vat hall with a worker at the hero vat (s04)
function vatScene(T) {
  const s = hall(T, { target: [-1, 0, 0] }); const v = s.set.hero;
  s.w = CAST.worker(1); s.w.position.set(0.9, 0, 2.3); s.w.rotation.y = -0.55; s.stage.add(s.w);
  s.leaks = [[-0.6, 3.4, 0.6, 0.12], [0.6, 5.1, 0.8, 0.1]].map(([dx, y, vz, r], i) => { const j = LQ.torrent({ from: [v.position.x + dx, y, v.position.z + v.r + 0.1], vel: [dx * 0.6, 0.6, 1.6 + vz], r, time: 1.0, seed: 20 + i, splashSize: 0.5 }); s.stage.add(j); return j; });
  s.gush = LQ.torrent({ from: [v.position.x + 0.3, 3.0, v.position.z + v.r + 0.15], vel: [0.6, 1.2, 4.2], r: 0.75, time: 1.2, seed: 25, splashSize: 1.3 }); s.stage.add(s.gush);
  s.foam = FX.smoke({ count: 10, size: 0.6, rise: 0.6, life: 2.0, spread: 2.2, color: FOAM, seed: 26 }); s.foam.position.set(v.position.x, 5.5, v.position.z + v.r); s.stage.add(s.foam);
  return s;
}
// s04 "A giant wooden vat of porter, over twenty feet tall, bursts." — low on the worker, crane up the vat; creaks, leaks, a hoop snaps
registerShot('s04', { kind: '3d',
  init(T) { return vatScene(T); },
  draw(s, t, info) {
    s.set.update(t); const v = s.set.hero; const tw = at(info, 'twenty', 2.2), b = at(info, 'bursts', 3.44);
    const age = t - b; const k = t < b ? 0 : 0.28 * ease.out(clamp(age / 0.6));
    v.setBurst(k, Math.max(0, age)); v.hoops.forEach((q, i) => { if (i < v.hoops.length - 1 || t < b) { q.m.position.set(0, q.y, 0); q.m.rotation.set(Math.PI / 2, 0, 0); } });
    // the top hoop snaps: tilts, then flies toward the camera
    if (t >= b) { const q = v.hoops[v.hoops.length - 1]; q.m.position.set(1.2 * age * 3, q.y + 4 * age - 4.9 * age * age, 2.4 * age * 3); q.m.rotation.set(Math.PI / 2 + age * 7, age * 3, 0); }
    s.leaks.forEach((j, i) => { j.setFlow(prog(t, tw + 0.3 + i * 0.35, tw + 0.8 + i * 0.35)); j.update(t); j.visible = t < b + 0.3; });
    s.gush.setFlow(prog(t, b + 0.02, b + 0.45)); s.gush.update(t); s.foam.visible = t > b; s.foam.update(Math.max(0, age) + 0.5);
    const look = ease.inOut(prog(t, 1.4, b - 0.15)); const shock = t > b + 0.05;
    s.w.pose(shock ? addPose(POSE.panic, tremble(t, 1.5)) : addPose(POSE.relaxed, { ...idle(t, 3), headNod: -0.55 * look, headTurn: -0.25 * look }));
    s.w.face(shock ? EXPR.shocked : mixExpr(EXPR.neutral, { ...EXPR.worried, pupil: [-0.2, 0.9] }, look), t);
    camMove(s.stage, t, [[0, { pos: [3.0, 1.9, 7.6], look: [0.0, 2.0, 0.5], fov: 44 }], [1.3, { pos: [2.9, 1.5, 7.4], look: [-0.2, 2.6, 0.2], fov: 46 }], [b - 0.1, { pos: [2.4, 0.7, 7.4], look: [-1.0, 7.8, -1.2], fov: 60 }], [info.dur, { pos: [2.4, 0.7, 7.6], look: [-1.0, 7.4, -1.2], fov: 62 }]]);
    shakeCam(s.stage, t, [{ at: b, amp: 0.12, dur: 0.7 }]);
  },
  overlay(g, t, info, s) { const b = at(info, 'bursts', 3.44); reactions(g, t, s, [{ fx: 'flash', at: b, dur: 0.22 }, { fx: 'exclaim', on: 'w', at: b + 0.05 }]); },
});

// s05 "It smashes the vats around it." — wide hall: a wave of porter knocks the next vats open like dominoes
function floodScene(T) {
  const s = hall(T, { target: [0, 0, 0] }); const V = s.set.vats;
  s.pool = LQ.beerPool({ w: 31, d: 16, flow: 0.9, seed: 5, patches: 40 }); s.pool.position.set(0, 0, 0); s.stage.add(s.pool);
  s.wave = LQ.beerWave({ w: 26, h: 2.8, seed: 5, back: 2 }); s.stage.add(s.wave);
  s.foam = V.map((v, i) => { const f = FX.smoke({ count: 10, size: 0.7, rise: 0.8, life: 2.2, spread: 2.5, color: FOAM, seed: 40 + i }); f.position.set(v.position.x, 3.5, v.position.z + 1); s.stage.add(f); return f; });
  s.jets = V.map((v, i) => { const j = LQ.torrent({ from: [v.position.x, 2.4, v.position.z + v.r], vel: [(i % 2 ? 1 : -1) * 0.8, 1.0, 3.6], r: 0.7, time: 1.1, seed: 50 + i, splashSize: 1.2 }); s.stage.add(j); return j; });
  return s;
}
function floodDraw(s, t, b2 = 0.55, b3 = 1.05) {
  s.set.update(t); const V = s.set.vats; const T0 = [-1, b2, b3, b3 + 0.35];
  V.forEach((v, i) => { const age = t - T0[i]; if (i === 0) { v.setBurst(1, 0.9); v.hoops.forEach(q => (q.m.visible = false)); } else v.setBurst(age < 0 ? 0 : ease.out(clamp(age / 0.5)), Math.max(0, age)); });
  s.jets.forEach((j, i) => { j.setFlow(i === 0 ? 1 : prog(t, T0[i], T0[i] + 0.35)); j.update(t + i * 0.2); });
  s.foam.forEach((f, i) => { f.visible = t > T0[i]; f.update(Math.max(0, t - T0[i]) + 0.3); });
  s.pool.setLevel(lerp(0.05, 0.9, ease.out(clamp(t / 4)))); s.pool.update(t);
  s.wave.position.set(-1, 0, 0.6 + t * 2.4); s.wave.update(t);
}
const S05 = (b2, b3) => [{ fx: 'shake', at: 0.05, amp: 0.08, dur: 0.5 }, { fx: 'shake', at: b2, amp: 0.1, dur: 0.5 }, { fx: 'shake', at: b3, amp: 0.1, dur: 0.5 }];
registerShot('s05', { kind: '3d',
  init(T) { return floodScene(T); },
  draw(s, t, info) {
    const b3 = at(info, 'vats', 1.03); floodDraw(s, t, 0.5, b3);
    camMove(s.stage, t, [[0, { pos: [0.8, 6.5, 22.5], look: [0, 4.2, -2], fov: 52 }], [info.dur, { pos: [0.4, 5.6, 19.5], look: [0, 4.0, -2], fov: 52 }]]);
    shakeCam(s.stage, t, S05(0.5, b3));
  },
});

// s06 "More than a million pints pour out at once." — counter card over the flooding hall
insertShot('s06', {
  scene: { init: floodScene, draw: (s, t) => { floodDraw(s, t + 2.1, 0.5, 1.03); s.stage.cam([0.2, 5.0, 17.5 - t * 0.4], [0, 3.6, -2], 52); } },
  insert: { type: 'counter', title: 'PINTS RELEASED', value: 1000000, suffix: '+', lines: ['over 128,000 gallons'], color: '#ffc63a' },
});

// s07 "The wave breaks through the brewery wall" — outside: the bricks bulge, then burst outward; porter pours into the yard
registerShot('s07', { kind: '3d',
  init(T) {
    const s = yard(T, { target: [4, 0, 2] }); const px = s.set.panelX;
    s.wave = LQ.beerWave({ w: 4.6, h: 3.1, seed: 7, back: 1.2 }); s.wave.position.set(px, 0, -1.6); s.stage.add(s.wave);
    s.jet = LQ.torrent({ from: [px, 1.4, 0.1], vel: [0, 0.8, 5.0], r: 0.9, time: 0.9, seed: 71, splashSize: 1.4 }); s.stage.add(s.jet);
    s.pool = LQ.beerPool({ w: 12, d: 10, flow: 2, seed: 7 }); s.pool.position.set(px, 0, 5); s.stage.add(s.pool);
    s.dust = FX.smoke({ count: 10, size: 0.5, rise: 0.6, life: 2, spread: 3.0, color: '#b9a48c', seed: 72 }); s.dust.position.set(px, 0.5, 0.8); s.stage.add(s.dust);
    return s;
  },
  draw(s, t, info) {
    s.set.update(t); s.sky.update(t); const P = s.set.panel; const b = at(info, 'through', 0.82) - 0.05;
    if (t < b) { const k = ease.in(prog(t, 0, b)); P.setBulge(k + Math.sin(t * 40) * 0.04 * k); } else P.burst(t - b);
    const age = t - b; s.jet.setFlow(prog(t, b + 0.05, b + 0.35)); s.jet.update(t);
    s.wave.visible = age > 0.05; s.wave.position.z = -1.6 + clamp(age / 1.1) * 4.5; s.wave.update(t); s.wave.scale.setScalar(0.7 + 0.3 * clamp(age / 0.5));
    s.pool.visible = age > 0.2; s.pool.setLevel(lerp(0.01, 0.35, clamp((age - 0.2) / 0.8))); s.pool.update(t);
    s.dust.visible = age > 0; s.dust.update(Math.max(0, age) + 0.2);
    const px = s.set.panelX; camMove(s.stage, t, [[0, { pos: [px + 2.6, 1.6, 10.5], look: [px - 0.2, 2.2, 0], fov: 50 }], [info.dur, { pos: [px + 3.0, 1.5, 11.5], look: [px - 0.2, 2.0, 0], fov: 52 }]]);
    shakeCam(s.stage, t, [{ at: 0.1, amp: 0.02, dur: b }, { at: b, amp: 0.12, dur: 0.7 }]);
  },
  overlay(g, t, info) { sunnyLook(g, t, TINT); },
});
