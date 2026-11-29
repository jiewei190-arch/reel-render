// The Cardiff Giant — 16 shots, Toon 3D + BEANMEN FX. Deadpan narrator; the toons carry the jokes (frozen farmhands, a crushed
// speech bubble, flying shovels, a "???" owner, a judge who does not blink). All people are generic toons; no logos, no flags.
// s01 = frame 1 (the dig: a shovel scrapes dirt off a giant stone face, caption BURIED GIANT?); s16 lands on frame 1's framing -> loop.
import { registerShot } from '/engine/core.js';
import { camMove } from '/kits/toon3d/toon.js';
import { addPose, mixPose, idle, shrug, point, shake } from '/kits/toon3d/rig.js';
import { shakeCam } from '/kits/toon3d/react.js';
import { sunnyLook } from '/kits/toon3d/sky.js';
import {
  at, fxr, chip, stamp, bubble, hookCaption, crushedBubble, steam, dirtSpray, moneyBag, TXT,
  giant, digPit, shovel, hull, preacher, farmhand, showman, owner, judge, townsfolk, gypsumBlock, mallet, tent, ropeLine, cardSign, roomSet, bench, gavel,
  farmSet, THREE, anchor, rng, ball, POSE, EXPR, clamp, lerp, ease, prog, E, DIRT,
} from './_lib.js';

const gt = (info, t) => info.shot.start + t;
const look = (g, t, o = {}) => sunnyLook(g, t, { rays: o.rays ?? false, tint: '#ffcf8a' });
const P = (s, p) => anchor(s.stage, p);

// ---------------------------------------------------------------- the dig (frame 1 + the loop closer)
const F1 = { pos: [1.5, 4.6, 6.6], look: [1.0, 0.5, -0.6], fov: 44 };
const F1b = { pos: [1.45, 4.3, 6.0], look: [1.05, 0.55, -0.6], fov: 44 };
function dig(T, o = {}) {
  const s = farmSet(T, { seed: o.seed || 4, barnX: -5.5 }); s.pit = digPit(); s.stage.add(s.pit);
  s.gi = giant(); s.gi.position.set(0, -0.12, 0); s.gi.head.rotation.x = 0.9; s.gi.head.scale.setScalar(1.25); s.stage.add(s.gi);
  // loose dirt still covering the legs and part of the chest
  s.clods = []; const r = rng(9); for (let i = 0; i < 16; i++) { const c = ball(0.28 + r() * 0.2, DIRT, -2.4 + r() * 2.8, 0.55, (r() - 0.5) * 1.2, 10); c.scale.y = 0.55; s.stage.add(c); s.clods.push(c); }
  s.sh = shovel(); s.stage.add(s.sh);
  s.h1 = farmhand(0); s.h1.position.set(2.7, 0, 0.9); s.h1.rotation.y = -1.0; s.h2 = farmhand(1); s.h2.position.set(-1.2, 0, 1.6); s.h2.rotation.y = 0.5; s.stage.add(s.h1, s.h2);
  s.rope = ropeLine(9, -2.6); s.stage.add(s.rope);
  s.crowd = []; for (let i = 0; i < 7; i++) { const b = townsfolk(i); b.position.set(-3.6 + i * 1.2, 0, -3.3 - (i % 2) * 0.5); s.stage.add(b); s.crowd.push(b); }
  return s;
}
// scrape: the shovel slides across the giant's face; freeze = 0..1 (farmhands + crowd go rigid with shock)
function digDraw(s, t, freeze = 1, scrape = 1) {
  const sw = Math.sin(t * 9) * 0.25 * scrape; s.sh.position.set(2.15 + sw, 0.62, 0.15); s.sh.rotation.set(0, 0, 1.05 + sw * 0.3);
  s.h1.pose(addPose(POSE.holdFront, { lean: 0.35, armL: [0.3 + sw, 0, 0], armR: [0.3 + sw, 0, 0], bob: -0.08 })); s.h1.face(freeze > 0.5 ? { ...EXPR.shocked, pupil: [0.6, -0.6] } : EXPR.neutral, t);
  s.h2.pose(freeze > 0.5 ? addPose(POSE.panic, { bob: 0.05 }) : addPose(POSE.stand, idle(t))); s.h2.face(freeze > 0.5 ? EXPR.shocked : EXPR.bored, t);
  s.crowd.forEach((b, i) => { b.pose(addPose(i % 2 ? POSE.panic : POSE.armsUp, { ...idle(t, i, 0.4), lean: 0.12 })); b.face(i % 3 === 1 ? EXPR.panic : EXPR.shocked, t); });
  s.clods.forEach((c, i) => { c.position.y = 0.55 - (i < 5 ? 0.25 * scrape : 0); });
}
// s01 "A man lost a Bible" — FRAME 1: the shovel scrapes a giant stone face; frozen farmhands, a gasping crowd; BURIED GIANT?
registerShot('s01', { kind: '3d',
  init(T) { return dig(T); },
  draw(s, t, info) { digDraw(s, gt(info, t)); camMove(s.stage, t, [[0, F1], [info.dur, F1b]], ease.out); },
  overlay(g, t, info, s) { look(g, t); const fp = P(s, [1.6, 0.7, 0.1]); dirtSpray(g, { x: fp.x, y: fp.y }, (t + 0.4) % 0.6, { n: 6, seed: Math.floor((t + 0.4) / 0.6) });
    fxr(g, t, s, [{ fx: 'exclaim', on: 'h1', at: 0.0, until: info.dur }, { fx: 'sweat', on: 'h2', at: 0.0, until: info.dur }]);
    hookCaption(g, gt(info, t), [['BURIED', '#ffffff'], ['GIANT?', '#ffd23a']], null, { until: 2.6, size: 112 }); },
});

// ---------------------------------------------------------------- the lost argument
const ARG_CAM = [{ pos: [0.6, 2.25, 4.6], look: [0.3, 1.85, 0], fov: 36 }, { pos: [0.6, 2.25, 4.1], look: [0.3, 1.9, 0], fov: 36 }];
function argue(T) { const s = farmSet(T, { seed: 11, barnX: 3.5 }); s.h = hull(); s.h.position.set(0.55, 0, 0.6); s.h.rotation.y = -0.35; s.p = preacher(); s.p.position.set(-1.4, 0, -1.2); s.p.rotation.y = 0.45;
  s.book = rbook(); s.p.hold('L', s.book); s.stage.add(s.h, s.p); return s; }
function rbook() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.1), new THREE.MeshToonMaterial({ color: '#5a2a22' })); b.castShadow = true; g.add(b); g.position.set(0, 0.1, 0.1); return g; }
function sulk(s, t) { s.h.pose(addPose(POSE.handsHips, { ...idle(t, 2, 0.4), headNod: 0.25, shrugY: 0.04, headTurn: -0.25 })); s.h.face({ ...EXPR.angry, mouth: 'frown', pupil: [-0.5, -0.4] }, t);
  s.p.pose(addPose(POSE.holdFront, idle(t, 5))); s.p.face(EXPR.smug, t); }
// s02 "argument." — Hull sulks, arms on hips; his speech bubble gets crushed; the winner looks smug behind him. LOST AN ARGUMENT
registerShot('s02', { kind: '3d',
  init(T) { return argue(T); },
  draw(s, t, info) { sulk(s, t); camMove(s.stage, t, [[0, ARG_CAM[0]], [info.dur, ARG_CAM[1]]]); },
  overlay(g, t, info, s) { look(g, t); const a = P(s, s.h); crushedBubble(g, 'GIANTS? NO WAY', a.x + 40, a.y - 130 * a.sz, ease.in(prog(t, 0.1, 0.6)), { size: 54 }); steam(g, a, t);
    hookCaption(g, gt(info, t), [['BURIED', '#ffffff'], ['GIANT?', '#ffd23a']], null, { until: 2.4, size: 112 }); stamp(g, 'LOST AN ARGUMENT', 540, 470, t - 0.05, { size: 70, rot: -5 }); },
});
// s03 "So he built a giant." — he grins, mallet up, beside a huge gypsum block with a GIANT sketch pinned on it. SO HE BUILT ONE
registerShot('s03', { kind: '3d',
  init(T) { const s = farmSet(T, { seed: 12, barnX: -4.5 }); s.h = hull(); s.h.position.set(-1.2, 0, 0.6); s.h.rotation.y = 0.35; s.m = mallet(); s.h.hold('R', s.m); s.b = gypsumBlock(); s.b.position.set(1.0, 0, -0.2); s.b.rotation.y = -0.25; s.stage.add(s.h, s.b); return s; },
  draw(s, t, info) { s.h.pose(addPose(POSE.stand, { ...idle(t), armR: [0.4, 0.3, 0], elbowR: 1.9, armL: [0, 0.2, 0], bob: Math.abs(Math.sin(t * 5)) * 0.04 })); s.h.face(EXPR.grin, t);
    camMove(s.stage, t, [[0, { pos: [-0.1, 2.6, 8.6], look: [-0.1, 1.3, 0], fov: 40 }], [info.dur, { pos: [-0.1, 2.55, 8.0], look: [-0.1, 1.35, 0], fov: 40 }]]); },
  overlay(g, t, info, s) { look(g, t, { rays: true }); fxr(g, t, s, [{ fx: 'sparkle', on: 'h', at: 0.15 }]); stamp(g, 'SO HE BUILT ONE', 540, 330, t - at(info, 'built', 0.3), { size: 76, rot: -4, color: '#2a8a3a' }); },
});
// s04 "George Hull had one carved from gypsum, and" — workshop: a carver chisels; the giant's shape appears on the block
registerShot('s04', { kind: '3d',
  init(T) { const s = roomSet(T, { wall: '#c8b08a', floor: '#8a6a4a' }); s.gi = giant(); s.gi.position.set(0, 0.55, -0.3); s.base = gypsumBlock({ w: 4.6, h: 0.55, d: 1.6 }); s.base.position.set(-0.4, 0, -0.3); s.stage.add(s.base, s.gi);
    s.h = hull(); s.h.position.set(1.9, 0, 1.0); s.h.rotation.y = -1.0; s.m = mallet(); s.h.hold('R', s.m); s.stage.add(s.h); return s; },
  draw(s, t, info) { const hit = Math.max(0, Math.sin(t * 11)); s.h.pose(addPose(POSE.stand, { armR: [1.2 + hit * 0.9, 0.2, 0], elbowR: 0.6, armL: [0.9, 0, 0], elbowL: 0.6, lean: 0.2 })); s.h.face({ ...EXPR.happy, pupil: [-0.4, -0.5] }, t);
    s.gi.scale.y = lerp(0.5, 1, ease.out(prog(t, 0, info.dur))); camMove(s.stage, t, [[0, { pos: [0.9, 3.4, 8.2], look: [0.6, 1.1, 0], fov: 42 }], [info.dur, { pos: [0.85, 3.3, 7.6], look: [0.6, 1.15, 0], fov: 42 }]]); },
  overlay(g, t, info, s) { const p = P(s, [1.9, 1.0, -0.1]); dirtSpray(g, p, (t % 0.57), { n: 7, seed: Math.floor(t / 0.57) + 3 });
    chip(g, 'GEORGE HULL', 540, 330, t - 0.05, { size: 64, rot: -3 }); chip(g, 'GYPSUM', 540, 470, t - at(info, 'gypsum', 1.4), { size: 60, color: '#f4f2ec', rot: 3 }); },
});
// s05 "buried on a farm in Cardiff, New York." — night: the stone man is tipped into a hole and covered. BURIED IT
registerShot('s05', { kind: '3d',
  init(T) { const s = farmSet(T, { seed: 13, barnX: -4.0 }); s.pit = digPit({ seed: 5 }); s.stage.add(s.pit); s.gi = giant(); s.stage.add(s.gi);
    s.h = hull(); s.h.position.set(-1.9, 0, 1.6); s.h.rotation.y = 0.6; s.f = farmhand(2); s.f.position.set(1.9, 0, 1.6); s.f.rotation.y = -0.6; s.sh = shovel(); s.f.hold('R', s.sh); s.stage.add(s.h, s.f); return s; },
  draw(s, t, info) { const k = ease.in(prog(t, 0.1, 0.7)); s.gi.position.set(0, lerp(1.2, -0.25, k), 0); s.gi.rotation.x = lerp(-0.9, 0, k);
    s.h.pose(t < 0.7 ? addPose(POSE.holdFront, { lean: 0.3 }) : addPose(POSE.stand, { armR: [0.2, 0.2, 0], elbowR: 2.4, headTurn: 0.4 })); s.h.face(t < 0.7 ? EXPR.worried : { ...EXPR.smug, pupil: [0.6, 0] }, t);
    s.f.pose(addPose(POSE.holdFront, { lean: 0.3 + Math.sin(t * 8) * 0.1 })); s.f.face(EXPR.bored, t);
    camMove(s.stage, t, [[0, { pos: [0, 4.2, 9.0], look: [0, 0.9, 0], fov: 44 }], [info.dur, { pos: [0, 4.0, 8.4], look: [0, 0.9, 0], fov: 44 }]]); shakeCam(s.stage, t, [{ fx: 'shake', at: 0.7, amp: 0.06, dur: 0.3 }]); },
  overlay(g, t, info, s) { g.save(); g.fillStyle = 'rgba(16,24,70,0.55)'; g.fillRect(0, 0, E.W, E.H); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(850, 260, 62, 0, 7); g.fill(); g.fillStyle = 'rgba(16,24,70,0.55)'; g.beginPath(); g.arc(878, 244, 54, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { const r = rng(i + 2); g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4 + i); g.beginPath(); g.arc(r() * E.W, r() * 560, 3 + r() * 3, 0, 7); g.fill(); } g.restore();
    const p = P(s, [2.0, 0.3, 0.6]); dirtSpray(g, p, (t % 0.7), { n: 6, seed: Math.floor(t / 0.7) + 9 });
    stamp(g, 'BURIED IT', 540, 360, t - 0.75, { size: 92, rot: -6, color: '#ffd23a' }); chip(g, 'CARDIFF, NEW YORK', 540, 500, t - at(info, 'cardiff', 1.2), { size: 54, color: '#ffffff', rot: 2 });
    fxr(g, t, s, [{ fx: 'zzz', on: 'f', at: 0.9, until: info.dur }]); },
});
// s06 "In 1869, well diggers dug it up." — CLANK: shovels hit stone, jaws drop, both shovels fly into the air. 1869
registerShot('s06', { kind: '3d',
  init(T) { const s = dig(T, { seed: 6 }); s.crowd.forEach(b => { b.visible = false; }); s.rope.visible = false; s.sh2 = shovel(); s.stage.add(s.sh2); return s; },
  draw(s, t, info) { const hit = at(info, 'dug', 1.0) - 0.05; const fly = prog(t, hit, hit + 0.9);
    digDraw(s, t, t > hit ? 1 : 0, t < hit ? 1 : 0); s.crowd.forEach(b => { b.visible = false; });
    if (fly > 0) { const e = ease.out(fly); s.sh.position.set(2.2 + e * 0.6, 0.62 + Math.sin(fly * Math.PI) * 3.2, 0.3); s.sh.rotation.z = 1.05 + fly * 9; s.sh2.position.set(-1.0 - e * 0.6, 0.6 + Math.sin(fly * Math.PI) * 2.8, 1.2); s.sh2.rotation.z = -fly * 8; }
    else { s.sh2.position.set(-0.6, 0.6, 1.0); s.sh2.rotation.set(0, 0, -0.9 + Math.sin(t * 9) * 0.2); }
    s.h2.pose(t > hit ? POSE.panic : addPose(POSE.holdFront, { lean: 0.3, armL: [0.3 + Math.sin(t * 9) * 0.2, 0, 0], armR: [0.3 + Math.sin(t * 9) * 0.2, 0, 0] }));
    camMove(s.stage, t, [[0, { pos: [0.6, 3.6, 8.6], look: [0.6, 1.0, 0.3], fov: 44 }], [info.dur, { pos: [0.6, 3.5, 8.0], look: [0.6, 1.05, 0.3], fov: 44 }]]); shakeCam(s.stage, t, [{ fx: 'shake', at: hit, amp: 0.08, dur: 0.35 }]); },
  overlay(g, t, info, s) { look(g, t); const hit = at(info, 'dug', 1.0) - 0.05; stamp(g, '1869', 540, 340, t - 0.05, { size: 120, rot: -6, color: '#2a1c15' });
    fxr(g, t, s, [{ fx: 'flash', at: hit, dur: 0.15 }, { fx: 'exclaim', on: 'h1', at: hit + 0.05, until: info.dur }, { fx: 'exclaim', on: 'h2', at: hit + 0.1, until: info.dur }]);
    if (t > hit && t < hit + 0.6) chip(g, 'CLANK!', 640, 900, t - hit, { size: 70, color: '#ffffff', rot: 8 }); },
});

// ---------------------------------------------------------------- pay to look
function show(T) { const s = farmSet(T, { seed: 7, barnX: -7 }); s.tent = tent(); s.tent.position.set(0, 0, -2.6); s.stage.add(s.tent);
  s.plat = gypsumBlock({ w: 4.6, h: 0.4, d: 1.8 }); s.plat.children[1].visible = false; s.plat.position.set(0, 0, -2.0); s.gi = giant(); s.gi.position.set(0, 0.35, -2.0); s.gi.rotation.x = -0.35; s.stage.add(s.plat, s.gi);
  s.sign = cardSign('SEE THE\nGIANT!', { w: 1.5, h: 0.8 }); s.sign.position.set(2.6, 0, 1.0); s.sign.rotation.y = -0.4; s.stage.add(s.sign);
  s.line = []; for (let i = 0; i < 5; i++) { const b = townsfolk(i + 2); b.position.set(-3.4 + i * 1.05, 0, 1.4 - i * 0.18); b.rotation.y = 1.2; s.stage.add(b); s.line.push(b); } return s; }
// s07 "A syndicate reportedly paid 23,000 dollars for a share." — a queue with coins, a cardboard sign, the giant in a tent. PAY TO LOOK
registerShot('s07', { kind: '3d',
  init(T) { return show(T); },
  draw(s, t, info) { s.line.forEach((b, i) => { b.pose(addPose(POSE.stand, { ...idle(t, i), armR: [1.0 + Math.sin(t * 6 + i) * 0.15, 0.1, 0], elbowR: 0.5 })); b.face(i % 2 ? EXPR.happy : EXPR.shocked, t); b.position.x = -3.4 + i * 1.05 + Math.min(0.5, t * 0.25); });
    const c = at(info, '23,000', 1.3) - 0.05; if (t < c) camMove(s.stage, t, [[0, { pos: [0.3, 3.0, 8.4], look: [0, 1.4, -0.8], fov: 42 }], [c, { pos: [0.3, 2.95, 7.9], look: [0, 1.4, -0.8], fov: 42 }]]);
    else camMove(s.stage, t - c, [[0, { pos: [2.4, 3.4, 2.6], look: [0.2, 0.6, -2.0], fov: 40 }], [2.5, { pos: [2.3, 3.3, 2.2], look: [0.2, 0.6, -2.0], fov: 40 }]]); },
  overlay(g, t, info, s) { look(g, t, { rays: true }); stamp(g, 'PAY TO LOOK', 540, 330, t - 0.05, { size: 84, rot: -5 });
    s.line.forEach((b, i) => { const a = P(s, b); g.save(); g.fillStyle = '#ffd23a'; g.strokeStyle = '#2a1c15'; g.lineWidth = 4; g.beginPath(); g.arc(a.cx + 60 * a.sz, a.cy + 150 * a.sz - Math.abs(Math.sin(t * 6 + i)) * 20, 14 * a.sz, 0, 7); g.fill(); g.stroke(); g.restore(); });
    chip(g, '$23,000 FOR A SHARE', 540, 480, t - at(info, '23', 1.0), { size: 56, color: '#7aff8a', rot: 3 }); },
});
// s08 "P. T. Barnum offered 50,000." — the showman waves a fat money bag
registerShot('s08', { kind: '3d',
  init(T) { const s = show(T); s.line.forEach(b => { b.visible = false; }); s.sm = showman(); s.sm.position.set(-0.8, 0, 1.4); s.sm.rotation.y = 0.35; s.ow = owner(); s.ow.position.set(1.1, 0, 1.3); s.ow.rotation.y = -0.6; s.stage.add(s.sm, s.ow); return s; },
  draw(s, t, info) { s.sm.pose(addPose(POSE.stand, { ...idle(t), armR: [2.4 + Math.sin(t * 7) * 0.25, 0.3, 0], elbowR: 0.4, lean: 0.1 })); s.sm.face({ ...EXPR.grin, pupil: [0.7, 0] }, t); s.ow.pose(addPose(POSE.stand, idle(t, 3))); s.ow.face(EXPR.suspicious, t);
    camMove(s.stage, t, [[0, { pos: [0.1, 2.5, 7.6], look: [0.1, 1.6, 0.8], fov: 40 }], [info.dur, { pos: [0.1, 2.45, 7.0], look: [0.1, 1.65, 0.8], fov: 40 }]]); },
  overlay(g, t, info, s) { look(g, t); const h = P(s, s.sm); moneyBag(g, 520, 700, 1.25, t - 0.1, '$50,000'); chip(g, 'P. T. BARNUM', 540, 330, t - 0.05, { size: 60, rot: -3 }); },
});
// s09 "They said no." — the owner: arms on hips, head shake. NO.
registerShot('s09', { kind: '3d',
  init(T) { const s = show(T); s.line.forEach(b => { b.visible = false; }); s.sm = showman(); s.sm.position.set(-0.9, 0, 1.4); s.sm.rotation.y = 0.5; s.ow = owner(); s.ow.position.set(0.8, 0, 1.3); s.ow.rotation.y = -0.3; s.stage.add(s.sm, s.ow); return s; },
  draw(s, t, info) { s.ow.pose(addPose(POSE.handsHips, shake(t))); s.ow.face({ ...EXPR.deadpan, pupil: [0, 0] }, t); s.sm.pose(addPose(POSE.stand, { armR: [1.2, 0.2, 0], elbowR: 0.4 })); s.sm.face(t > 0.4 ? EXPR.shocked : EXPR.grin, t);
    camMove(s.stage, t, [[0, { pos: [0.5, 2.4, 5.6], look: [0.2, 1.85, 1.0], fov: 38 }], [info.dur, { pos: [0.5, 2.4, 5.2], look: [0.2, 1.9, 1.0], fov: 38 }]]); },
  overlay(g, t, info, s) { look(g, t); stamp(g, 'NO.', 540, 360, t - 0.15, { size: 130, rot: -6 }); fxr(g, t, s, [{ fx: 'sweat', on: 'sm', at: 0.45, until: info.dur }]); },
});

// ---------------------------------------------------------------- Barnum's copy
function shop(T) { const s = roomSet(T, { wall: '#d8c8a8', floor: '#8a6a4a' }); s.sm = showman(); s.sm.position.set(-1.0, 0, 1.0); s.sm.rotation.y = 0.5; s.stage.add(s.sm); s.copy = standGiant({ white: true }); s.copy.position.set(0.9, 0, -0.6); s.copy.scale.setScalar(0.72); s.stage.add(s.copy); return s; }
export function standGiant(o = {}) { const g = new THREE.Group(); const gi = giant(o); gi.rotation.z = Math.PI / 2; gi.position.y = 3.0; g.add(gi); g.rotation.y = Math.PI / 2; g.head = gi.head; g.headR = 0.4; return g; }
// s10 "So Barnum made a plaster copy..." — POOF: a white plaster giant pops up in a workshop. BARNUM'S COPY
registerShot('s10', { kind: '3d',
  init(T) { return shop(T); },
  draw(s, t, info) { const pp = at(info, 'plaster', 0.6) - 0.1; const k = ease.outBack(prog(t, pp, pp + 0.35)); s.copy.scale.setScalar(0.72 * Math.max(0.001, k));
    s.sm.pose(t > pp ? addPose(POSE.armsUp, idle(t)) : addPose(POSE.stand, { armR: [1.6, 0.2, 0], elbowR: 0.3 })); s.sm.face(t > pp ? EXPR.grin : EXPR.smug, t);
    camMove(s.stage, t, [[0, { pos: [0.0, 2.4, 9.4], look: [0.0, 1.8, 0], fov: 44 }], [info.dur, { pos: [0.0, 2.4, 8.8], look: [0.0, 1.85, 0], fov: 44 }]]); },
  overlay(g, t, info, s) { const pp = at(info, 'plaster', 0.6) - 0.1, a = t - pp; if (a > 0 && a < 0.8) { const c = P(s, [0.9, 1.4, -0.6]); g.save(); g.globalAlpha = clamp(1.3 - a * 1.8); g.fillStyle = '#ffffff'; g.strokeStyle = '#2a1c15'; g.lineWidth = 6;
      for (let j = 0; j < 9; j++) { const r = (60 + 30 * Math.sin(j * 2.3)) * ease.out(clamp(a / 0.25)); g.beginPath(); g.arc(c.x + Math.cos(j * 0.7) * 200 * ease.out(clamp(a / 0.4)), c.y + Math.sin(j * 1.3) * 260 * ease.out(clamp(a / 0.4)), r, 0, 7); g.fill(); g.stroke(); } g.restore(); }
    chip(g, "BARNUM'S COPY", 540, 330, t - pp - 0.1, { size: 70, color: '#f4f2ec', rot: -4 }); fxr(g, t, s, [{ fx: 'sparkle', on: 'copy', at: pp + 0.3 }]); },
});
// s11 "and called HIS the real one." — he points at his copy under a sign THE REAL GIANT!; the owner at the door: ???
registerShot('s11', { kind: '3d',
  init(T) { const s = shop(T); s.sign = cardSign('THE REAL\nGIANT!', { w: 1.5, h: 0.8, ink: '#b8302a' }); s.sign.position.set(1.9, 0, -0.5); s.sign.rotation.y = -0.3; s.ow = owner(); s.ow.position.set(2.5, 0, 2.7); s.ow.rotation.y = -0.9; s.stage.add(s.sign, s.ow); return s; },
  draw(s, t, info) { s.sm.pose(point(addPose(POSE.stand, idle(t)), 'L', ease.out(prog(t, 0, 0.3)), { up: 0.3 })); s.sm.face(EXPR.smug, t); s.ow.pose(addPose(POSE.stand, idle(t, 4))); s.ow.face(t > 0.5 ? { ...EXPR.shocked, pupil: [0.3, 0] } : EXPR.neutral, t);
    camMove(s.stage, t, [[0, { pos: [0.7, 2.5, 10.4], look: [0.7, 1.9, 0], fov: 44 }], [info.dur, { pos: [0.7, 2.5, 9.8], look: [0.7, 1.95, 0], fov: 44 }]]); },
  overlay(g, t, info, s) { fxr(g, t, s, [{ fx: 'question', on: 'ow', at: 0.55, until: info.dur }, { fx: 'sweat', on: 'ow', at: 0.8, until: info.dur }]); chip(g, 'HIS = "REAL"', 540, 330, t - at(info, 'his', 0.2), { size: 66, rot: 3 }); },
});

// ---------------------------------------------------------------- court
function court(T) { const s = roomSet(T, { wall: '#c8a878', floor: '#7a5a3e', panels: '#a8865a' }); s.bn = bench(); s.bn.position.set(0, 0, -1.8); s.stage.add(s.bn);
  s.j = judge(); s.j.position.set(0, 0.9, -2.3); s.stage.add(s.j); s.gv = gavel(); s.gv.position.set(0.7, 1.86, -1.5); s.gv.rotation.z = Math.PI / 2; s.stage.add(s.gv);
  s.g1 = standGiant(); s.g1.position.set(-1.9, 0, -1.3); s.g1.scale.setScalar(0.62); s.g2 = standGiant({ white: true }); s.g2.position.set(1.9, 0, -1.3); s.g2.scale.setScalar(0.62); s.stage.add(s.g1, s.g2);
  s.ow = owner(); s.ow.position.set(-1.1, 0, 1.0); s.ow.rotation.y = 0.9; s.sm = showman(); s.sm.position.set(1.1, 0, 1.0); s.sm.rotation.y = -0.9; s.stage.add(s.ow, s.sm); return s; }
// s12 "The giant's part-owner sued Barnum for calling his giant a fake." — the owner jabs a finger at the showman; two giants. SUED FOR 'FAKE'
registerShot('s12', { kind: '3d',
  init(T) { return court(T); },
  draw(s, t, info) { s.ow.pose(point(addPose(POSE.stand, { lean: 0.15 }), 'R', 0.6 + 0.4 * Math.abs(Math.sin(t * 7)))); s.ow.face({ ...EXPR.angry, talk: 0.7 }, t); s.sm.pose(addPose(POSE.stand, { lean: -0.12, ...idle(t) })); s.sm.face(EXPR.worried, t);
    s.j.pose(addPose(POSE.sit, {})); s.j.face({ ...EXPR.bored, pupil: [-0.4, -0.3] }, t);
    camMove(s.stage, t, [[0, { pos: [0, 3.2, 10.0], look: [0, 1.7, -0.8], fov: 44 }], [info.dur, { pos: [0, 3.1, 9.3], look: [0, 1.75, -0.8], fov: 44 }]]); },
  overlay(g, t, info, s) { stamp(g, "SUED FOR 'FAKE'", 540, 330, t - at(info, 'sued', 0.5), { size: 78, rot: -5 }); fxr(g, t, s, [{ fx: 'sweat', on: 'sm', at: 0.6, until: info.dur }]); },
});
// s12b "calling his giant a fake." — close: the showman sweats while the owner's finger jabs in from the left
registerShot('s12b', { kind: '3d',
  init(T) { return court(T); },
  draw(s, t, info) { s.ow.pose(point(addPose(POSE.stand, { lean: 0.15 }), 'R', 0.6 + 0.4 * Math.abs(Math.sin(t * 7)))); s.ow.face({ ...EXPR.angry, talk: 0.7 }, t); s.sm.pose(addPose(POSE.stand, { lean: -0.15, shrugY: 0.06 })); s.sm.face({ ...EXPR.worried, pupil: [0.6, 0] }, t);
    camMove(s.stage, t, [[0, { pos: [0.2, 2.25, 4.0], look: [0.9, 2.0, 0.9], fov: 36 }], [info.dur, { pos: [0.25, 2.25, 3.6], look: [0.9, 2.02, 0.9], fov: 36 }]]); },
  overlay(g, t, info, s) { fxr(g, t, s, [{ fx: 'sweat', on: 'sm', at: 0.1, until: info.dur }]); chip(g, '"FAKE!"', 540, 330, t - at(info, 'fake', 0.9), { size: 70, color: '#ff6a4a', rot: -4 }); },
});
const JCAM = [{ pos: [0, 3.0, 2.6], look: [0, 3.0, -2.3], fov: 34 }, { pos: [0, 3.0, 2.1], look: [0, 3.0, -2.3], fov: 34 }];
// s13 "The judge said you cannot sue someone for calling a fake giant..." — the judge peers over his glasses
registerShot('s13', { kind: '3d',
  init(T) { return court(T); },
  draw(s, t, info) { s.j.pose(addPose(POSE.sit, { lean: 0.25, headNod: 0.25 })); s.j.face({ ...EXPR.deadpan, pupil: [0, 0.9], lid: 0.45, brow: 0.5 }, t);
    camMove(s.stage, t, [[0, JCAM[0]], [info.dur, JCAM[1]]]); },
  overlay(g, t, info, s) { chip(g, 'THE JUDGE', 540, 330, t - 0.05, { size: 60, color: '#ffffff', rot: -3 }); },
});
// s14 "...a fake." — BANG. The gavel drops; flat deadpan; a tiny caption: FAKE IS FAKE
registerShot('s14', { kind: '3d',
  init(T) { const s = court(T); s.j.hold('R', s.gv); s.gv.position.set(0, 0, 0); s.gv.rotation.set(0, 0, 0); return s; },
  draw(s, t, info) { const b = at(info, 'fake', 0.35) + 0.1; const up = t < b ? ease.out(prog(t, 0, b)) : 1 - ease.in(prog(t, b, b + 0.08));
    s.j.pose(addPose(POSE.sit, { armR: [0.9 + up * 1.4, 0.2, 0], elbowR: 0.8 })); s.j.face({ ...EXPR.deadpan, pupil: [0, 0], lid: 0.5 }, t);
    camMove(s.stage, t, [[0, { pos: [0.3, 2.9, 2.6], look: [0.2, 2.6, -2.0], fov: 36 }], [info.dur, { pos: [0.3, 2.9, 2.4], look: [0.2, 2.6, -2.0], fov: 36 }]]); shakeCam(s.stage, t, [{ fx: 'shake', at: b + 0.08, amp: 0.05, dur: 0.25 }]); },
  overlay(g, t, info, s) { const b = at(info, 'fake', 0.35) + 0.18; if (t > b && t < b + 0.5) chip(g, 'BANG!', 760, 900, t - b, { size: 70, color: '#ffffff', rot: 10 });
    stamp(g, 'FAKE IS FAKE', 540, 360, t - b, { size: 54, rot: -3, color: '#2a1c15' }); },
});
// s15 "All because a man lost a Bible argument." — back to Hull sulking, same pose as s02 (the loop line)
registerShot('s15', { kind: '3d',
  init(T) { return argue(T); },
  draw(s, t, info) { sulk(s, t); camMove(s.stage, t, [[0, ARG_CAM[0]], [info.dur, ARG_CAM[1]]]); },
  overlay(g, t, info, s) { look(g, t); const a = P(s, s.h); crushedBubble(g, 'GIANTS? NO WAY', a.x + 40, a.y - 130 * a.sz, ease.in(prog(t, 0.6, 1.2)), { size: 54 }); steam(g, a, t);
    stamp(g, 'LOST AN ARGUMENT', 540, 330, t - 0.1, { size: 72, rot: -5 }); },
});
// s16 "Subscribe for more." — the dig again, dollying into frame 1's exact framing -> hard cut to frame 1 (loop)
registerShot('s16', { kind: '3d',
  init(T) { return dig(T); },
  draw(s, t, info) { const G = t - info.dur; digDraw(s, G); camMove(s.stage, t, [[0, { pos: [1.7, 5.4, 8.6], look: [1.0, 0.5, -0.6], fov: 44 }], [info.dur, F1]], ease.inOut); },
  overlay(g, t, info, s) { look(g, t); },
});
