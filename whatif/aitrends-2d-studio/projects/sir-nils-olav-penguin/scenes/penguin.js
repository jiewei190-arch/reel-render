// Sir Nils Olav: The Knighted Penguin. Toon 3D + BEANMEN FX. Deadpan narrator; the toon penguin is unbothered and slightly smug,
// the generic guards do the double-takes and sweat. s01 = frame 1 (the sword tap, SIR PENGUIN caption); the last shots return to the
// sword-tap framing so the Short loops (the VO's last line = its first line).
import { registerShot } from '/engine/core.js';
import { camMove } from '/kits/toon3d/toon.js';
import { addPose, mixPose, idle } from '/kits/toon3d/rig.js';
import { shakeCam } from '/kits/toon3d/react.js';
import { voidBg } from '/kits/toon3d/insert.js';
import { sunnyLook } from '/kits/toon3d/sky.js';
import {
  at, fxr, chip, stamp, topCaption, TXTsmall, scrollCard, tag,
  penguin, guard, drillRifle, sword, holdAt, zooSet, nameBoard,
  THREE, anchor, POSE, EXPR, clamp, lerp, ease, prog, E,
} from './_lib.js';

const gt = (info, t) => info.shot.start + t;
const look = (g, t, o = {}) => sunnyLook(g, t, { rays: o.rays ?? false, tint: '#ffcf8a' });
const HOOK = [[['SIR', '#ffd23a'], ['PENGUIN', '#ffffff']]];
const ATTN = POSE.attention;
const SALUTE = { ...POSE.attention, armR: [1.7, 0.75, 0.35], elbowR: 2.25, headTilt: 0.05 };
const SWORD_ARM = { ...POSE.stand, armR: [1.05, 0.15, 0], elbowR: 0.15 };

// ---------------------------------------------------------------- the ceremony (frame 1 + loop)
const F1 = { pos: [0.1, 2.1, 8.6], look: [0.0, 1.35, 0], fov: 38 };
const F1b = { pos: [0.1, 2.05, 7.9], look: [0.0, 1.38, 0], fov: 38 };
// rows of guards at attention along the carpet; the knighting guard faces the penguin
function ceremony(T, o = {}) { const s = zooSet(T, { seed: o.seed || 4 }); s.p = penguin({ stripes: 3, medals: 6 }); s.p.position.set(0.55, 0, 0.5); s.p.rotation.y = -0.35; s.stage.add(s.p);
  s.k = guard(0); s.k.position.set(-0.85, 0, 0.3); s.k.rotation.y = Math.PI / 2 - 0.45; s.stage.add(s.k); s.sw = sword(); s.stage.add(s.sw);
  s.rows = []; for (let i = 0; i < 8; i++) { const sx = i < 4 ? -1 : 1, j = i % 4; const b = guard(i + 1); b.position.set(sx * (1.9 + (j % 2) * 0.15), 0, -0.6 - j * 1.25); b.rotation.y = -sx * 0.5; const r = drillRifle(); s.stage.add(b, r); s.rows.push([b, r]); }
  return s; }
function rowsAt(s, t) { s.rows.forEach(([b, r], i) => { b.pose(addPose(ATTN, idle(t, i, 0.25))); b.face(EXPR.deadpan, t); holdAt(b, 'R', r, [0, 1, 0.05]); r.position.y -= 0.35; }); }
// the knighting guard taps the penguin's shoulder (tap envelope from t: two taps a second)
function tap(s, t, k = 1) { s.k.pose(mixPose(POSE.stand, SWORD_ARM, k)); s.k.face(EXPR.deadpan, t);
  s.p.updateWorldMatrix(true, true); const sh = new THREE.Vector3(-0.32, 1.42, 0).applyMatrix4(s.p.matrixWorld); s.k.updateWorldMatrix(true, true); const h = new THREE.Vector3(); s.k.hand.R.getWorldPosition(h);
  const up = Math.max(0, Math.sin(t * Math.PI * 2.2)) * 0.28 * k; const d = sh.clone().add(new THREE.Vector3(0, up, 0)).sub(h); holdAt(s.k, 'R', s.sw, [d.x, d.y + (1 - k) * 2, d.z]); }
// s01 "This penguin outranks a lot of people." FRAME 1: the sword tap, rows of guards, SIR PENGUIN
registerShot('s01', { kind: '3d',
  init(T) { return ceremony(T); },
  draw(s, t, info) { const G = gt(info, t); s.update(G); rowsAt(s, G); tap(s, G); s.p.update(G, { lid: 0.45, puff: 0.3, look: [0.3, 0.2] }); camMove(s.stage, t, [[0, F1], [info.dur, F1b]], ease.out); },
  overlay(g, t, info, s) { look(g, t); topCaption(g, gt(info, t), HOOK, { until: 2.6 }); fxr(g, t, s, [{ fx: 'sparkle', on: 'p', at: 0.0, until: info.dur, color: '#ffd23a' }]); },
});
// s02 "...a lot of people." the guards at attention; eyes slide to the penguin; sweat
registerShot('s02', { kind: '3d',
  init(T) { const s = ceremony(T, { seed: 5 }); return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); rowsAt(s, G); tap(s, G, 0); s.rows.forEach(([b], i) => b.face({ ...EXPR.worried, pupil: [i < 4 ? 0.9 : -0.9, -0.3] }, null)); s.p.update(G, { lid: 0.45, puff: 0.3 });
    camMove(s.stage, t, [[0, { pos: [-2.6, 2.25, 2.6], look: [-2.0, 2.0, -1.4], fov: 36 }], [info.dur, { pos: [-2.5, 2.25, 2.2], look: [-2.0, 2.05, -1.4], fov: 36 }]]); },
  overlay(g, t, info, s) { look(g, t); fxr(g, t, s, [{ fx: 'sweat', on: s.rows[0][0], at: 0.25 }, { fx: 'sweat', on: s.rows[1][0], at: 0.45 }]); chip(g, 'OUTRANKED', 540, 420, t - 0.3, { size: 70, rot: -4, color: '#ff8a6a' }); },
});

// ---------------------------------------------------------------- who he is
// s03 "His name is Nils Olav." close-up of the penguin: slow blink, chin up
registerShot('s03', { kind: '3d',
  init(T) { const s = zooSet(T, { seed: 6, carpet: false }); s.p = penguin({ stripes: 0, medals: 0, sash: false }); s.p.position.set(0, 0, 0.6); s.stage.add(s.p); return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); s.p.update(G, { lid: 0.5, look: [0, 0], headTilt: 0.12 * ease.out(prog(t, 0.2, 0.7)) });
    camMove(s.stage, t, [[0, { pos: [0, 1.6, 3.2], look: [0, 1.45, 0.5], fov: 34 }], [info.dur, { pos: [0, 1.6, 2.8], look: [0, 1.48, 0.5], fov: 34 }]]); },
  overlay(g, t, info, s) { look(g, t); chip(g, 'NILS OLAV', 540, 420, t - at(info, 'nils', 0.5), { size: 84, rot: -4, color: '#ffffff' }); },
});
// s04 "He lives at Edinburgh Zoo." the penguin waddles past the EDINBURGH ZOO name board
registerShot('s04', { kind: '3d',
  init(T) { const s = zooSet(T, { seed: 7, carpet: false, board: [0.35, -2.4, 0] }); s.group.children[s.group.children.length - 1].scale.setScalar(0.72); s.p = penguin({ stripes: 0, medals: 0, sash: false }); s.p.rotation.y = Math.PI / 2; s.stage.add(s.p); return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); s.p.position.set(-2.2 + t * 1.15, 0, 0.4); s.p.update(G, { waddle: 1, lid: 0.35, flapL: 0.15, flapR: 0.15 });
    camMove(s.stage, t, [[0, { pos: [-0.2, 2.2, 8.2], look: [0.2, 1.7, -0.8], fov: 44 }], [info.dur, { pos: [0.6, 2.2, 7.8], look: [0.6, 1.7, -0.8], fov: 44 }]]); },
  overlay(g, t, info, s) { look(g, t, { rays: true }); chip(g, 'EDINBURGH ZOO', 540, 1580, t - at(info, 'edinburgh', 0.4), { size: 70, rot: 3, color: '#7ad08a' }); },
});
// s05 "He is the mascot of the Norwegian King's Guard." the penguin in front of a line of guards; one guard looks down... double-take
function lineup(T, o = {}) { const s = zooSet(T, { seed: o.seed || 8, carpet: false }); s.p = penguin({ stripes: o.stripes ?? 0, medals: o.medals ?? 0, sash: o.sash ?? false }); s.p.position.set(o.px ?? 0, 0, 1.0); s.stage.add(s.p);
  s.gs = []; for (let i = 0; i < 5; i++) { const b = guard(i + 2); b.position.set(-2.6 + i * 1.3, 0, -0.4); const r = drillRifle(); s.stage.add(b, r); s.gs.push([b, r]); } return s; }
function lineAt(s, t, faceFn) { s.gs.forEach(([b, r], i) => { b.pose(addPose(ATTN, idle(t, i + 3, 0.25))); b.face(faceFn ? faceFn(i) : EXPR.deadpan, t); holdAt(b, 'R', r, [0, 1, 0.05]); r.position.y -= 0.35; }); }
registerShot('s05', { kind: '3d',
  init(T) { return lineup(T); },
  draw(s, t, info) { const G = gt(info, t); s.update(G); const m = at(info, 'mascot', 0.5), dt = m + 0.35;
    lineAt(s, G, (i) => i === 2 && t > m ? (t < dt ? { ...EXPR.deadpan, pupil: [0, -0.9] } : { ...EXPR.shocked, pupil: [0, -0.9] }) : EXPR.deadpan); s.p.update(G, { lid: 0.4, puff: 0.2 * ease.out(prog(t, m, m + 0.3)) });
    camMove(s.stage, t, [[0, { pos: [0, 2.2, 7.0], look: [0, 1.5, 0], fov: 40 }], [info.dur, { pos: [0, 2.2, 6.3], look: [0, 1.55, 0], fov: 40 }]]); },
  overlay(g, t, info, s) { look(g, t); const m = at(info, 'mascot', 0.5); chip(g, 'MASCOT', 540, 420, t - m, { size: 84, rot: -4 }); chip(g, "NORWEGIAN KING'S GUARD", 540, 545, t - at(info, 'norwegian', m + 0.4), { size: 46, rot: 2, color: '#ffffff' });
    fxr(g, t, s, [{ fx: 'exclaim', on: s.gs[2][0], at: m + 0.35, until: info.dur }]); },
});

// ---------------------------------------------------------------- the ranks ladder
// s06 "In 1972, he started as a lance corporal." 1972 stamp; one tiny stripe; he puffs up next to a guard
registerShot('s06', { kind: '3d',
  init(T) { const s = lineup(T, { seed: 9, px: 0.6, stripes: 1 }); s.gs.forEach(([b, r], i) => { if (i !== 2) { b.visible = r.visible = false; } }); s.gs[2][0].position.x = -0.7; return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); lineAt(s, G, () => ({ ...EXPR.deadpan, pupil: [0.7, -0.7] })); const lc = at(info, 'lance', 1.0); s.p.rotation.y = -0.25;
    s.p.update(G, { lid: 0.45, puff: 0.35 * ease.outBack(prog(t, lc, lc + 0.3)), flapR: t > lc && t < lc + 0.5 ? 0.3 : 0 });
    if (t < lc - 0.05) camMove(s.stage, t, [[0, { pos: [0.1, 2.0, 5.4], look: [0, 1.45, 0.4], fov: 36 }], [lc, { pos: [0.1, 2.0, 5.0], look: [0, 1.45, 0.4], fov: 36 }]]);
    else camMove(s.stage, t - lc, [[0, { pos: [-0.3, 1.5, 4.0], look: [0.45, 1.05, 1.0], fov: 36 }], [2, { pos: [-0.25, 1.5, 3.6], look: [0.45, 1.05, 1.0], fov: 36 }]]); },
  overlay(g, t, info, s) { look(g, t); stamp(g, '1972', 540, 360, t - 0.05, { size: 120, rot: -6, color: '#2a1c15' }); chip(g, 'LANCE CORPORAL', 540, 1580, t - at(info, 'lance', 1.0), { size: 66, rot: -3 });
    const a = anchor(s.stage, s.p); fxr(g, t, s, [{ fx: 'sparkle', on: [s.p.position.x - 0.45, 1.0, s.p.position.z], at: at(info, 'lance', 1.0), color: '#ffd23a' }]); },
});
// s07 "Each time the Guard visited, he got promoted." the guards march in to visit; he stands proud
registerShot('s07', { kind: '3d',
  init(T) { return lineup(T, { seed: 10, stripes: 1 }); },
  draw(s, t, info) { const G = gt(info, t); s.update(G); const k = ease.out(prog(t, 0, 1.2));
    s.gs.forEach(([b, r], i) => { b.position.x = -2.6 + i * 1.3 - (1 - k) * 9; const marching = k < 1; b.pose(marching ? addPose(ATTN, { legL: [Math.sin(t * 10 + i) * 0.5, 0], legR: [-Math.sin(t * 10 + i) * 0.5, 0], bob: Math.abs(Math.sin(t * 10 + i)) * 0.05 }) : addPose(ATTN, idle(G, i, 0.25)));
      b.face(EXPR.deadpan, G); holdAt(b, 'R', r, [0, 1, 0.05]); r.position.y -= 0.35; });
    const pr = at(info, 'promoted', 1.4); s.p.update(G, { lid: 0.4, puff: 0.3 * ease.outBack(prog(t, pr, pr + 0.3)) });
    camMove(s.stage, t, [[0, { pos: [0, 2.4, 8.0], look: [0, 1.5, 0], fov: 40 }], [info.dur, { pos: [0, 2.35, 7.2], look: [0, 1.5, 0], fov: 40 }]]); },
  overlay(g, t, info, s) { look(g, t, { rays: true }); chip(g, 'VISIT', 540, 420, t - 0.3, { size: 70, rot: 3, color: '#ffffff', until: at(info, 'promoted', 1.4) - 0.3 }); chip(g, 'PROMOTED', 540, 420, t - at(info, 'promoted', 1.4), { size: 80, rot: -4, color: '#7ad08a' }); },
});
// s08 "Corporal. Sergeant." the stripes stack up on his flipper; he puffs up more each time: PROMOTED. AGAIN.
registerShot('s08', { kind: '3d',
  init(T) { const s = zooSet(T, { seed: 11, carpet: false }); s.p = penguin({ stripes: 1, medals: 0, sash: false }); s.p.position.set(0, 0, 0.6); s.p.rotation.y = 0.35; s.stage.add(s.p); return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); const c = at(info, 'corporal', 0.1), sg = at(info, 'sergeant', 0.8); s.p.setRank(t < c ? 1 : t < sg ? 2 : 3);
    const puff = 0.2 + 0.25 * ease.outBack(prog(t, c, c + 0.25)) + 0.3 * ease.outBack(prog(t, sg, sg + 0.25)); s.p.update(G, { lid: 0.5, puff, flapR: 0.25, look: [0.6, -0.6] });
    camMove(s.stage, t, [[0, { pos: [-1.2, 1.55, 4.0], look: [-0.15, 1.05, 0.5], fov: 36 }], [info.dur, { pos: [-1.1, 1.55, 3.6], look: [-0.15, 1.08, 0.5], fov: 36 }]]); },
  overlay(g, t, info, s) { look(g, t); const c = at(info, 'corporal', 0.1), sg = at(info, 'sergeant', 0.8); chip(g, 'CORPORAL', 540, 400, t - c, { size: 66, rot: -4, color: '#ffffff', until: sg - c - 0.05 });
    chip(g, 'SERGEANT', 540, 400, t - sg, { size: 66, rot: 3, color: '#ffffff' }); stamp(g, 'PROMOTED. AGAIN.', 540, 1580, t - sg - 0.3, { size: 70, rot: -4, color: '#2a8a3a' });
    fxr(g, t, s, [{ fx: 'sparkle', on: [-0.4, 1.0, 0.75], at: c, color: '#ffd23a' }, { fx: 'sparkle', on: [-0.4, 0.95, 0.75], at: sg, color: '#ffd23a' }]); },
});

// ---------------------------------------------------------------- knighted
// s09 "In 2008, he was knighted..." the sword tap, close: KNIGHTED 2008, a scroll unrolls
registerShot('s09', { kind: '3d',
  init(T) { return ceremony(T, { seed: 12 }); },
  draw(s, t, info) { const G = gt(info, t); s.update(G); rowsAt(s, G); tap(s, G); s.p.setMedals(3); s.p.update(G, { lid: 0.85, puff: 0.3, headTilt: -0.1 });
    camMove(s.stage, t, [[0, { pos: [0.9, 1.9, 3.6], look: [0.1, 1.45, 0.4], fov: 34 }], [info.dur, { pos: [0.85, 1.9, 3.2], look: [0.1, 1.48, 0.4], fov: 34 }]]); },
  overlay(g, t, info, s) { look(g, t, { rays: true }); stamp(g, 'KNIGHTED 2008', 540, 360, t - at(info, 'knighted', 0.6), { size: 84, rot: -5, color: '#c8961a' });
    scrollCard(g, 540, 1290, t - at(info, 'knighted', 0.6) - 0.2, [['SIR', 86, '#8a2a1a'], ['NILS OLAV', 70]], { w: 520, h: 300 }); },
});
// s10 "...at the zoo." wide: the ceremony at the penguin pool; the other penguins on the rocks: "???"
registerShot('s10', { kind: '3d',
  init(T) { const s = ceremony(T, { seed: 13 }); s.wit = [[-3.6, -3.0, 0.4], [3.5, -3.1, -0.4], [-4.7, -2.6, 0.7]].map(([x, z, r], i) => { const p = penguin({ seed: 40 + i, scale: 0.75, sash: false, medals: 0 }); p.position.set(x, 0, z); p.rotation.y = r; s.stage.add(p); return p; }); return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); rowsAt(s, G); tap(s, G); s.p.update(G, { lid: 0.85, puff: 0.3 }); s.wit.forEach((p, i) => p.update(G + i, { lid: 0.1, look: [p.position.x < 0 ? 0.8 : -0.8, -0.2] }));
    camMove(s.stage, t, [[0, { pos: [0, 7.5, 12.5], look: [0, 0.6, -5.5], fov: 44 }], [info.dur, { pos: [0, 7.2, 11.6], look: [0, 0.6, -5.5], fov: 44 }]]); },
  overlay(g, t, info, s) { look(g, t, { rays: true }); chip(g, 'AT THE ZOO', 540, 1580, t - at(info, 'zoo', 0.3), { size: 70, rot: 3, color: '#7ad08a' });
    fxr(g, t, s, s.wit.map((p, i) => ({ fx: 'question', on: p, at: 0.25 + i * 0.12, until: info.dur, scale: 0.8 }))); },
});

// ---------------------------------------------------------------- major general, baron
// s11 "Now he is Major General Sir Nils Olav," a medal pile on his chest; a tag swings: MAJOR GENERAL
registerShot('s11', { kind: '3d',
  init(T) { const s = zooSet(T, { seed: 14, carpet: false }); s.p = penguin({ stripes: 3, medals: 0 }); s.p.position.set(0, 0, 0.6); s.p.rotation.y = -0.3; s.stage.add(s.p); return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); s.p.setMedals(Math.min(6, Math.floor(t * 6))); s.p.update(G, { lid: 0.5, puff: 0.45, look: [0, 0] });
    camMove(s.stage, t, [[0, { pos: [0.3, 1.55, 3.4], look: [0.1, 1.2, 0.5], fov: 36 }], [info.dur, { pos: [0.3, 1.55, 3.0], look: [0.1, 1.22, 0.5], fov: 36 }]]); },
  overlay(g, t, info, s) { look(g, t); tag(g, 'MAJOR GENERAL', 540, 470, t - at(info, 'major', 0.2), { size: 66 }); fxr(g, t, s, [{ fx: 'sparkle', on: [0.15, 1.1, 1.0], at: 0.2, until: info.dur, color: '#ffd23a' }]); },
});
// s12 "Baron of Bouvet Island." a guard behind does a double-take: sweat; BARON OF BOUVET ISLAND
registerShot('s12', { kind: '3d',
  init(T) { const s = lineup(T, { seed: 15, stripes: 3, medals: 6, sash: true, px: 0.7 }); s.gs.forEach(([b, r], i) => { if (i !== 1) b.visible = r.visible = false; }); s.gs[1][0].position.x = -0.6; s.gs[1][0].position.z = 0.2; return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); const bn = at(info, 'baron', 0.2); lineAt(s, G, () => (t < bn + 0.25 ? EXPR.deadpan : { ...EXPR.shocked, pupil: [0.8, -0.6] })); s.gs[1][0].rotation.y = t < bn + 0.25 ? 0 : 0.5;
    s.p.rotation.y = -0.2; s.p.update(G, { lid: 0.55, puff: 0.45 });
    camMove(s.stage, t, [[0, { pos: [0.1, 2.0, 5.0], look: [0.1, 1.6, 0.4], fov: 36 }], [info.dur, { pos: [0.1, 2.0, 4.5], look: [0.1, 1.62, 0.4], fov: 36 }]]); shakeCam(s.stage, t, [{ fx: 'shake', at: bn + 0.25, amp: 0.04, dur: 0.25 }]); },
  overlay(g, t, info, s) { look(g, t); const bn = at(info, 'baron', 0.2); chip(g, 'BARON', 540, 400, t - bn, { size: 90, rot: -4 }); chip(g, 'OF BOUVET ISLAND', 540, 525, t - at(info, 'bouvet', bn + 0.3), { size: 54, rot: 2, color: '#ffffff' });
    fxr(g, t, s, [{ fx: 'exclaim', on: s.gs[1][0], at: bn + 0.25, until: bn + 0.9 }, { fx: 'sweat', on: s.gs[1][0], at: bn + 0.6, until: info.dur }]); },
});

// ---------------------------------------------------------------- three penguins, one name
// s13 "The name has passed through three penguins." three penguins in a row, the same name tag: NILS x3
registerShot('s13', { kind: '3d',
  init(T) { const s = zooSet(T, { seed: 16, carpet: false, flock: false }); s.ps = [-1, 0, 1].map((x, i) => { const p = penguin({ seed: 3 + i * 5, stripes: 0, medals: 0, sash: false, scale: 0.92 + i * 0.04 }); p.position.set(x * 1.15, 0, 0.6); p.rotation.y = -x * 0.15; s.stage.add(p); return p; }); return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); const th = at(info, 'three', 1.2); s.ps.forEach((p, i) => p.update(G + i * 0.7, { lid: 0.4, look: i === 1 && t > th ? [-0.9, 0] : [0, 0], headTurn: i === 1 && t > th + 0.4 ? 0.5 : 0 }));
    camMove(s.stage, t, [[0, { pos: [0, 1.9, 7.2], look: [0, 1.15, 0.5], fov: 40 }], [info.dur, { pos: [0, 1.9, 6.6], look: [0, 1.18, 0.5], fov: 40 }]]); },
  overlay(g, t, info, s) { look(g, t); s.ps.forEach((p, i) => { const a = anchor(s.stage, p); tag(g, 'NILS', a.fx, a.fy - 40 * a.sz, t - 0.15 - i * 0.22, { size: 44 }); });
    stamp(g, 'NILS ×3', 540, 380, t - at(info, 'three', 1.2), { size: 100, rot: -5, color: '#2a1c15' }); },
});

// ---------------------------------------------------------------- inspection + salute
// s14 "He even inspects the troops." he waddles down the line of guards; stops; stares up at one; that guard sweats: INSPECTION
registerShot('s14', { kind: '3d',
  init(T) { const s = lineup(T, { seed: 17, stripes: 3, medals: 6, sash: true }); s.p.rotation.y = Math.PI / 2; return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); const T1 = info.dur * 0.55, stop = Math.min(t, T1); s.p.position.set(0.55 - (T1 - stop) * 1.6, 0, 0.55); const walking = t < T1;
    s.p.rotation.y = walking ? Math.PI / 2 : lerp(Math.PI / 2, Math.PI * 0.95, ease.out(prog(t, T1, T1 + 0.2))); s.p.update(G, { waddle: walking ? 1 : 0, lid: 0.45, look: [0, 0.8] });
    lineAt(s, G, (i) => (i === 3 && t > T1 + 0.1 ? { ...EXPR.worried, pupil: [0, -0.9] } : EXPR.deadpan));
    camMove(s.stage, t, [[0, { pos: [-1.0, 2.0, 6.6], look: [-0.6, 1.5, 0], fov: 40 }], [info.dur, { pos: [0.5, 2.0, 5.8], look: [0.5, 1.6, 0], fov: 40 }]]); },
  overlay(g, t, info, s) { look(g, t); chip(g, 'INSPECTION', 540, 420, t - at(info, 'inspects', 0.4), { size: 76, rot: -4, color: '#ffffff' }); fxr(g, t, s, [{ fx: 'sweat', on: s.gs[3][0], at: info.dur * 0.55 + 0.15, until: info.dur }]); },
});
// s15 "This penguin outranks..." the guard salutes; the penguin salutes back with a flipper: SALUTE
registerShot('s15', { kind: '3d',
  init(T) { const s = lineup(T, { seed: 18, stripes: 3, medals: 6, sash: true, px: 0.75 }); s.gs.forEach(([b, r], i) => { if (i !== 1) b.visible = r.visible = false; }); s.gs[1][0].position.set(-0.55, 0, 0.6); s.gs[1][0].rotation.y = 0.45; s.p.position.x = 0.62; s.p.rotation.y = -0.55; return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); const k = ease.out(prog(t, 0.1, 0.35)), kp = ease.outBack(prog(t, 0.55, 0.8)); const [b, r] = s.gs[1];
    b.pose(mixPose(ATTN, SALUTE, k)); b.face(EXPR.deadpan, G); holdAt(b, 'L', r, [0, 1, 0.05]); r.visible = false; s.p.update(G, { lid: 0.5, salute: kp, puff: 0.4 });
    camMove(s.stage, t, [[0, { pos: [0, 1.95, 6.6], look: [0, 1.5, 0.6], fov: 38 }], [info.dur, { pos: [0, 1.95, 6.1], look: [0, 1.52, 0.6], fov: 38 }]]); },
  overlay(g, t, info, s) { look(g, t, { rays: true }); chip(g, 'SALUTE', 540, 420, t - 0.6, { size: 80, rot: 3, color: '#ffd23a' }); },
});
// s16 "...a lot of people." back to the sword tap (frame 1's set-up): SIR PENGUIN
registerShot('s16', { kind: '3d',
  init(T) { return ceremony(T); },
  draw(s, t, info) { const G = gt(info, t); s.update(G); rowsAt(s, G); tap(s, G); s.p.update(G, { lid: 0.45, puff: 0.3, look: [0.3, 0.2] }); camMove(s.stage, t, [[0, { pos: [0.5, 2.3, 9.6], look: [0.1, 1.3, 0], fov: 38 }], [info.dur, { pos: [0.35, 2.15, 8.4], look: [0.1, 1.32, 0], fov: 38 }]], ease.inOut); },
  overlay(g, t, info, s) { look(g, t); chip(g, 'SIR PENGUIN', 540, 420, t - 0.15, { size: 84, rot: -4 }); },
});
// s17 "Subscribe for more." closer: settles on frame 1's camera -> hard cut back to s01 (loop)
registerShot('s17', { kind: '3d',
  init(T) { return ceremony(T); },
  draw(s, t, info) { const G = gt(info, t); s.update(G); rowsAt(s, G); tap(s, G - info.shot.end); s.p.update(G, { lid: 0.45, puff: 0.3, look: [0.3, 0.2] }); camMove(s.stage, t, [[0, { pos: [0.35, 2.15, 8.4], look: [0.1, 1.32, 0], fov: 38 }], [info.dur, F1]], ease.inOut); },
  overlay(g, t, info, s) { look(g, t); },
});
