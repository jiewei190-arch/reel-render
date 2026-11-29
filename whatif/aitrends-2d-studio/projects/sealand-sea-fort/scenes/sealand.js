// Sealand — Toon 3D + BEANMEN FX. Deadpan narrator; the toons carry the jokes (a paper crown, a homemade flag, DJs' double-take,
// a mop vs a helicopter, a "certificate" stall, one lonely resident). The flag is made up; no real flags or logos. The word
// UNRECOGNISED stays on screen (a small tag under the top bar in every shot) and COUNTRY is always in quote marks.
// s01 = frame 1 (crowned man plants a homemade flag on a rusty sea fort, caption HIS OWN 'COUNTRY'); s14 lands on frame 1's framing -> loop.
import { registerShot, wordTime } from '/engine/core.js';
import { camMove } from '/kits/toon3d/toon.js';
import { addPose, idle, shrug, point, shake } from '/kits/toon3d/rig.js';
import { shakeCam } from '/kits/toon3d/react.js';
import {
  at, fxr, chip, stamp, hookCaption, TXT, cardSign, roomSet, bench, judge,
  seaSet, seaFort, homeFlag, king, son, dj, micStand, workman, boat, heli, merc, mop, icon, honestyTag, DECK,
  THREE, anchor, rng, ball, cyl, rbox, POSE, EXPR, clamp, lerp, ease, prog, E,
} from './_lib.js';

const gt = (info, t) => info.shot.start + t;
const P = (s, p) => anchor(s.stage, p);
const tag = (g) => honestyTag(g, 1);
// shot-local time of a word searched from a global time (so a split shot keeps earlier pops on screen)
const atG = (info, word, from, fb = 0) => { const w = wordTime(word, from); return w == null ? fb : w - info.shot.start; };
const LINE5 = 16.6, LINE9 = 28.0;

// ---------------------------------------------------------------- the fort (frame 1 + loop)
const F1 = { pos: [1.0, 7.6, 13.6], look: [0.4, 6.1, 0], fov: 40 };
const F1b = { pos: [0.95, 7.5, 12.6], look: [0.45, 6.15, 0], fov: 40 };
function fortScene(T, o = {}) { const s = seaSet(T, o); s.fort = seaFort(); s.stage.add(s.fort); s.k = king(); s.k.position.set(0.7, DECK, 0.6); s.k.rotation.y = -0.3; s.stage.add(s.k);
  s.flag = homeFlag(); s.flag.position.set(1.7, DECK, 0.5); s.stage.add(s.flag); return s; }
// plant: 0 = flag held high, about to go in .. 1 = planted
function kingPlant(s, t, G) { const k = ease.outBack(prog(((G % 6) + 6) % 6, 0.15, 0.55)); s.flag.position.y = DECK + (1 - k) * 0.6; s.flag.rotation.z = (1 - k) * 0.3; s.flag.update(G);
  s.k.pose(addPose(POSE.stand, { ...idle(G), armL: [1.4 - k * 0.6, 0.5, 0], elbowL: 0.3, armR: [0.3, 0.2, 0], lean: -0.05 })); s.k.face(k > 0.9 ? { ...EXPR.smug, pupil: [0, 0] } : EXPR.happy, G); }
// s01 "In 1967, a man declared a disused" — FRAME 1
registerShot('s01', { kind: '3d',
  init(T) { return fortScene(T); },
  draw(s, t, info) { const G = gt(info, t); s.update(G); kingPlant(s, t, G); camMove(s.stage, t, [[0, F1], [info.dur, F1b]], ease.out); },
  overlay(g, t, info, s) { tag(g); hookCaption(g, gt(info, t), [['HIS OWN', '#ffffff']], [["'COUNTRY'", '#ffd23a']], { until: 3.0, size: 110 }); fxr(g, t, s, [{ fx: 'sparkle', on: 'k', at: 0.5 }]); },
});
// s01b "sea fort his own country." — closer: he stands proud by his flag; 1967
registerShot('s01b', { kind: '3d',
  init(T) { return fortScene(T); },
  draw(s, t, info) { const G = gt(info, t); s.update(G); s.flag.update(G); s.k.pose(addPose(POSE.handsHips, idle(G))); s.k.face({ ...EXPR.smug, pupil: [0, 0] }, G);
    camMove(s.stage, t, [[0, { pos: [1.0, 7.4, 6.6], look: [1.0, 7.0, 0.5], fov: 36 }], [info.dur, { pos: [1.0, 7.4, 6.0], look: [1.0, 7.05, 0.5], fov: 36 }]]); },
  overlay(g, t, info, s) { tag(g); stamp(g, '1967', 540, 380, t - 0.05, { size: 120, rot: -6, color: '#2a1c15' }); },
});

// ---------------------------------------------------------------- the takeover
function djs(s) { s.d = [dj(0), dj(1)]; s.d[0].position.set(-2.3, DECK, 0.7); s.d[1].position.set(-1.0, DECK, 0.9); s.d.forEach(b => { b.rotation.y = 0.5; s.stage.add(b); });
  s.mics = [micStand(), micStand()]; s.mics[0].position.set(-1.9, DECK, 1.1); s.mics[1].position.set(-0.6, DECK, 1.3); s.stage.add(...s.mics); }
// s02 "Paddy Roy Bates seized the old World War Two platform" — a little boat chugs up to the fort; the DJs on deck
registerShot('s02', { kind: '3d',
  init(T) { const s = fortScene(T); s.k.visible = false; s.flag.visible = false; djs(s); s.b = boat(); s.b.position.set(6, 0, 4.0); s.b.rotation.y = 0.35; s.stage.add(s.b); s.k2 = king(); s.k2.scale.setScalar(0.9); s.b.add(s.k2); s.k2.position.set(-0.4, s.b.seat, 0); s.k2.rotation.y = Math.PI / 2; return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); const k = ease.out(prog(t, 0, info.dur)); s.b.position.set(lerp(7.5, 1.6, k), Math.sin(G * 2) * 0.08, lerp(5.0, 3.0, k)); s.b.rotation.z = Math.sin(G * 2.3) * 0.04;
    s.k2.pose(point(addPose(POSE.sit, {}), 'L', 1, { up: 0.6 })); s.k2.face(EXPR.grin, G); s.d.forEach((b, i) => { b.pose(addPose(POSE.holdFront, idle(G, i))); b.face(EXPR.happy, G); });
    camMove(s.stage, t, [[0, { pos: [3.0, 5.0, 15.5], look: [1.2, 3.8, 1.0], fov: 42 }], [info.dur, { pos: [2.6, 4.9, 14.5], look: [1.0, 3.9, 1.0], fov: 42 }]]); },
  overlay(g, t, info, s) { tag(g); chip(g, 'PADDY ROY BATES', 540, 330, t - 0.1, { size: 60, rot: -3 }); chip(g, 'WWII SEA FORT', 540, 460, t - at(info, 'platform', 1.4), { size: 54, color: '#ffffff', rot: 3 }); },
});
// s03 "from pirate radio broadcasters." — the DJs look up from their mics: a crowned man is climbing their ladder. PIRATE RADIO
registerShot('s03', { kind: '3d',
  init(T) { const s = fortScene(T); s.flag.visible = false; djs(s); s.k.position.set(0.0, DECK - 1.2, 2.05); s.k.rotation.y = Math.PI; return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); const c = Math.min(1.2, t * 0.9); s.k.position.y = DECK - 1.6 + c; s.k.pose(addPose(POSE.armsUp, { legL: [Math.sin(t * 8) * 0.5, 0], legR: [-Math.sin(t * 8) * 0.5, 0] })); s.k.face(EXPR.grin, G);
    const up = at(info, 'pirate', 0.3); s.d.forEach((b, i) => { b.rotation.y = t > up ? 0.5 + 0.9 * ease.out(prog(t, up, up + 0.25)) : 0.5; b.pose(t > up ? addPose(POSE.panic, {}) : addPose(POSE.holdFront, { headNod: 0.3 })); b.face(t > up + 0.1 ? EXPR.shocked : EXPR.happy, G); });
    camMove(s.stage, t, [[0, { pos: [-0.6, 7.6, 8.2], look: [-0.9, 5.9, 0.8], fov: 40 }], [info.dur, { pos: [-0.6, 7.5, 7.5], look: [-0.9, 5.95, 0.8], fov: 40 }]]); },
  overlay(g, t, info, s) { tag(g); const up = at(info, 'pirate', 0.3); stamp(g, 'PIRATE RADIO', 540, 360, t - up, { size: 84, rot: -5 }); fxr(g, t, s, s.d.map((_, i) => ({ fx: 'exclaim', on: s.d[i], at: up + 0.1 + i * 0.08, until: info.dur }))); },
});
// s04 "It is called Sealand." — on deck with a handmade sign: SEALAND (the name, not a claim)
registerShot('s04', { kind: '3d',
  init(T) { const s = fortScene(T); s.sign = cardSign('SEALAND', { w: 1.8, h: 0.7 }); s.sign.position.set(-0.6, DECK, 0.7); s.sign.rotation.y = 0.15; s.stage.add(s.sign); s.k.position.set(0.7, DECK, 0.9); return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); s.flag.update(G); s.k.pose(point(addPose(POSE.stand, idle(G)), 'L', ease.out(prog(t, 0, 0.3)), { across: 0.3 })); s.k.face(EXPR.grin, G);
    camMove(s.stage, t, [[0, { pos: [0.2, 7.3, 8.4], look: [0.1, 6.5, 0.6], fov: 38 }], [info.dur, { pos: [0.2, 7.3, 7.8], look: [0.1, 6.55, 0.6], fov: 38 }]]); },
  overlay(g, t, info, s) { tag(g); stamp(g, 'SEALAND', 540, 360, t - at(info, 'sealand', 0.6), { size: 110, rot: -5, color: '#2a5ac8' }); fxr(g, t, s, [{ fx: 'sparkle', on: 'k', at: 0.2 }]); },
});
// s05 "It is unrecognised... but it does not care." — UNRECOGNISED slams down; he shrugs and sips his tea
registerShot('s05', { kind: '3d',
  init(T) { const s = fortScene(T); s.k.position.set(0.3, DECK, 0.9); s.k.rotation.y = 0; s.mug = cyl(0.11, 0.1, 0.22, '#f4f2ec'); s.k.hold('R', s.mug); return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); s.flag.update(G); const b = at(info, 'but', 1.2), sip = prog(t, b + 0.3, b + 0.6);
    s.k.pose(t < b ? addPose(POSE.stand, { armR: [0.6, 0.2, 0], elbowR: 1.2 }) : shrug(addPose(POSE.stand, { armR: [0.6 + sip * 0.9, 0.2, 0], elbowR: 1.2 + sip * 0.9 }), 1 - sip)); s.k.face(sip > 0.5 ? { ...EXPR.asleep, mouth: 'line' } : { ...EXPR.deadpan, pupil: [0, 0] }, G);
    camMove(s.stage, t, [[0, { pos: [0.3, 7.6, 6.4], look: [0.3, 7.25, 0.9], fov: 36 }], [info.dur, { pos: [0.3, 7.6, 5.9], look: [0.3, 7.25, 0.9], fov: 36 }]]); shakeCam(s.stage, t, [{ fx: 'shake', at: at(info, 'unrecognised', 0.1) + 0.1, amp: 0.05, dur: 0.25 }]); },
  overlay(g, t, info, s) { tag(g); const u = at(info, 'unrecognised', 0.1) + 0.1, b = at(info, 'but', 1.2); stamp(g, 'UNRECOGNISED', 540, 360, t - u, { size: 92, rot: -6 }); chip(g, 'DOES NOT CARE', 540, 500, t - b - 0.4, { size: 56, color: '#ffffff', rot: 3 }); },
});

// ---------------------------------------------------------------- warning shots + court
// s06 "His son fired warning shots at British workmen." — a workmen's boat; a tiny puff from the deck; they duck. WARNING SHOTS
registerShot('s06', { kind: '3d',
  init(T) { const s = fortScene(T); s.k.visible = false; s.flag.visible = false; s.sn = son(); s.sn.position.set(1.8, DECK, 1.3); s.sn.rotation.y = 0.9; s.stage.add(s.sn);
    s.b = boat({ color: '#e8a03a', trim: '#2a4a6a' }); s.b.position.set(5.6, 0, 4.4); s.b.rotation.y = 0.5; s.stage.add(s.b); s.w = [workman(0), workman(1)]; s.w.forEach((w, i) => { s.b.add(w); w.position.set(-0.5 + i * 0.9, s.b.seat, 0); w.rotation.y = -Math.PI / 2 + 0.6; w.scale.setScalar(0.85); }); return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); const f = at(info, 'warning', 0.8); const duck = ease.out(prog(t, f + 0.15, f + 0.35)); s.b.position.y = Math.sin(G * 2) * 0.08;
    s.w.forEach((w, i) => { w.pose(addPose(POSE.sit, { bob: -duck * 0.35, armL: [duck * 2.6, 0.3, 0], armR: [duck * 2.6, 0.3, 0], lean: duck * 0.5 })); w.face(duck > 0.3 ? EXPR.panic : EXPR.bored, G); });
    s.sn.pose(addPose(POSE.stand, { armR: [1.5, 0.1, 0], elbowR: 0.2 })); s.sn.face(EXPR.angry, G);
    camMove(s.stage, t, [[0, { pos: [3.4, 5.0, 14.0], look: [4.0, 3.4, 2.6], fov: 46 }], [info.dur, { pos: [3.4, 4.9, 13.2], look: [4.0, 3.4, 2.6], fov: 46 }]]); },
  overlay(g, t, info, s) { tag(g); const f = at(info, 'warning', 0.8), a = t - f; const p = P(s, [2.5, DECK + 1.3, 1.6]);
    if (a > 0 && a < 0.9) { g.save(); g.globalAlpha = clamp(1.2 - a * 1.4); g.fillStyle = '#ffffff'; g.strokeStyle = '#2a1c15'; g.lineWidth = 5; for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(p.x + j * 22 + a * 60, p.y - j * 10 - a * 40, 18 + a * 30, 0, 7); g.fill(); g.stroke(); } g.restore(); chip(g, 'pop', p.x + 90, p.y - 70, a, { size: 40, color: '#ffffff', rot: 8 }); }
    stamp(g, 'WARNING SHOTS', 540, 360, t - f - 0.1, { size: 84, rot: -5 }); chip(g, 'BRITISH WORKMEN', 540, 500, t - at(info, 'british', 1.5), { size: 52, color: '#ffffff', rot: 3 });
    fxr(g, t, s, s.w.map((w, i) => ({ fx: 'sweat', on: w, at: f + 0.3, until: info.dur }))); },
});
// s07 "That ended up in court." — a judge stamps a case file with a tiny homemade flag on the desk. COURT
registerShot('s07', { kind: '3d',
  init(T) { const s = roomSet(T, { wall: '#c8a878', floor: '#7a5a3e', panels: '#a8865a' }); s.bn = bench(); s.bn.position.set(0, 0, -1.2); s.stage.add(s.bn); s.j = judge(); s.j.position.set(0, 0.9, -1.7); s.stage.add(s.j);
    s.fl = homeFlag(); s.fl.scale.setScalar(0.25); s.fl.position.set(-0.9, 1.73, -0.9); s.stage.add(s.fl); return s; },
  draw(s, t, info) { const G = gt(info, t); s.fl.update(G); const c = at(info, 'court', 0.6); const up = t < c ? ease.out(prog(t, 0, c)) : 1 - ease.in(prog(t, c, c + 0.08));
    s.j.pose(addPose(POSE.sit, { armR: [0.9 + up * 1.3, 0.2, 0], elbowR: 0.8 })); s.j.face({ ...EXPR.deadpan, pupil: [0, -0.6], lid: 0.5 }, G);
    camMove(s.stage, t, [[0, { pos: [0, 3.0, 4.6], look: [0, 2.3, -1.4], fov: 38 }], [info.dur, { pos: [0, 3.0, 4.1], look: [0, 2.3, -1.4], fov: 38 }]]); shakeCam(s.stage, t, [{ fx: 'shake', at: at(info, 'court', 0.6) + 0.08, amp: 0.04, dur: 0.2 }]); },
  overlay(g, t, info, s) { tag(g); const c = at(info, 'court', 0.6) + 0.08; g.save(); g.translate(540, 1180); g.rotate(-0.05); g.fillStyle = '#e8d8a8'; g.strokeStyle = '#2a1c15'; g.lineWidth = 8; g.beginPath(); g.roundRect(-230, -110, 460, 220, 12); g.fill(); g.stroke(); TXT(g, 'CASE FILE', 0, -50, 46, { color: '#2a1c15' }); g.restore();
    stamp(g, 'COURT', 540, 1200, t - c, { size: 90, rot: -10, color: '#c8302a' }); },
});

// ---------------------------------------------------------------- a 'country' kit
// s08 "Then came a constitution, a flag, an anthem and passports." — they pop onto the fort one by one
const S08 = { kind: '3d',
  init(T) { return fortScene(T, { seed: 5 }); },
  draw(s, t, info) { const G = gt(info, t); s.update(G); s.flag.update(G); s.k.pose(addPose(POSE.armsUp, idle(G))); s.k.face(EXPR.grin, G); const b = info.shot.id === 's08b';
    camMove(s.stage, t, b ? [[0, { pos: [0.7, 7.4, 7.6], look: [0.5, 6.4, 0.5], fov: 40 }], [info.dur, { pos: [0.7, 7.4, 7.0], look: [0.5, 6.45, 0.5], fov: 40 }]] : [[0, { pos: [0.6, 6.6, 12.4], look: [0.3, 5.3, 0], fov: 40 }], [info.dur, { pos: [0.6, 6.6, 11.6], look: [0.3, 5.35, 0], fov: 40 }]]); },
  overlay(g, t, info, s) { tag(g); const c = atG(info, 'constitution', LINE5, 0.2), f = atG(info, 'flag', LINE5, 0.8), a = atG(info, 'anthem', LINE5, 1.2), p = atG(info, 'passports', LINE5, 1.6);
    g.save(); if (t > c) { const k = ease.outBack(clamp((t - c) / 0.3)); g.translate(220, 640); g.scale(k, k); g.fillStyle = '#fbf6ea'; g.strokeStyle = '#2a1c15'; g.lineWidth = 7; g.beginPath(); g.roundRect(-110, -80, 220, 160, 10); g.fill(); g.stroke(); TXT(g, 'CONSTITUTION', 0, -40, 26, { color: '#2a1c15' }); for (let i = 0; i < 4; i++) g.fillRect(-80, -10 + i * 20, 160 - (i % 2) * 40, 6); } g.restore();
    icon(g, 'flag', 860, 640, 1.2, t - f, { rot: 6 }); icon(g, 'music', 300, 1000, 1.1, t - a, { rot: -6 }); icon(g, 'passport', 800, 1000, 1.1, t - p, { rot: 8 });
    stamp(g, 'FLAG. ANTHEM. PASSPORTS.', 540, 380, t - p, { size: 56, rot: -4, color: '#2a5ac8' }); },
};
registerShot('s08', S08); registerShot('s08b', S08);

// s09 "In 1978, German and Dutch mercenaries tried a coup." — a helicopter, masked men on a rope... and the king with a mop. 1978 COUP
const S09 = { kind: '3d',
  init(T) { const s = fortScene(T, { seed: 7 }); s.h = heli(); s.h.position.set(-0.6, DECK + 6.0, -0.6); s.h.rotation.y = 0.3; s.stage.add(s.h); s.rope = cyl(0.03, 0.03, 3.4, '#c8a46a', -0.4, DECK + 3.4, -0.4, 6); s.stage.add(s.rope);
    s.m = [merc(0), merc(1)]; s.m.forEach((m, i) => { m.position.set(-0.4, DECK + 2.2 + i * 1.6, -0.25); m.scale.setScalar(0.8); s.stage.add(m); }); s.mp = mop(); s.k.hold('R', s.mp); s.k.position.set(1.4, DECK, 0.9); return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); s.flag.update(G); s.h.update(G); s.h.position.y = DECK + 6.0 + Math.sin(G * 2) * 0.15;
    s.m.forEach((m, i) => { m.pose(addPose(POSE.armsUp, { legL: [0.4, 0], legR: [-0.2, 0], bob: Math.sin(G * 3 + i) * 0.05 })); m.face(EXPR.angry, G); });
    s.k.pose(addPose(POSE.stand, { armR: [2.2 + Math.sin(t * 10) * 0.5, 0.4, 0], elbowR: 0.3, armL: [0.4, 0.3, 0], lean: -0.1 })); s.k.face(EXPR.angry, G); s.k.rotation.y = -0.6;
    camMove(s.stage, t, info.shot.id === 's09b' ? [[0, { pos: [2.6, 7.2, 5.6], look: [1.2, 7.0, 0.6], fov: 40 }], [info.dur, { pos: [2.5, 7.2, 5.1], look: [1.2, 7.05, 0.6], fov: 40 }]] : [[0, { pos: [1.2, 8.0, 13.0], look: [0.4, 7.6, 0], fov: 44 }], [info.dur, { pos: [1.2, 8.0, 12.2], look: [0.4, 7.6, 0], fov: 44 }]]); shakeCam(s.stage, t, [{ fx: 'shake', at: 0, amp: 0.025, dur: info.dur }]); },
  overlay(g, t, info, s) { tag(g); if (info.shot.id === 's09b') { stamp(g, 'COUP', 540, 380, -1); chip(g, 'TRIED', 540, 380, t - 0.05, { size: 70, color: '#ff6a4a', rot: -4 }); fxr(g, t, s, [{ fx: 'sweat', on: s.m[0], at: 0.2, until: info.dur }]); return; } stamp(g, '1978 COUP', 540, 380, t - 0.05, { size: 100, rot: -6 }); chip(g, 'GERMAN + DUTCH MERCENARIES', 540, 520, t - at(info, 'german', 0.4), { size: 44, color: '#ffffff', rot: 3 });
    fxr(g, t, s, [{ fx: 'exclaim', on: 'k', at: 0.3, until: info.dur }, { fx: 'speedlines', at: 0.0, until: info.dur }]); },
};
registerShot('s09', S09); registerShot('s09b', S09);

// s10 "Today, it sells noble titles." — a little stall on the deck: a LORD certificate with a price tag. NOBLE TITLES
registerShot('s10', { kind: '3d',
  init(T) { const s = fortScene(T, { seed: 9 }); s.k.position.set(-0.6, DECK, 0.7); s.k.rotation.y = 0.3; s.st = rbox(1.6, 0.9, 0.8, '#b8402e', 0.8, DECK + 0.45, 0.9, 0.05); s.stage.add(s.st); return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); s.flag.update(G); s.k.pose(point(addPose(POSE.stand, idle(G)), 'L', 0.8, { across: 0.2 })); s.k.face(EXPR.grin, G);
    camMove(s.stage, t, [[0, { pos: [0.2, 7.2, 7.4], look: [0.2, 6.4, 0.7], fov: 38 }], [info.dur, { pos: [0.2, 7.2, 6.8], look: [0.2, 6.45, 0.7], fov: 38 }]]); },
  overlay(g, t, info, s) { tag(g); const n = at(info, 'noble', 0.6); icon(g, 'cert', 600, 1040, 1.1, t - 0.1, { rot: -4 }); icon(g, 'tag', 820, 1200, 1.0, t - n + 0.1, { rot: 12 }); stamp(g, 'NOBLE TITLES', 540, 380, t - n, { size: 90, rot: -5, color: '#c8961a' }); },
});
// s11 "As of 2024, it has one permanent resident." — one person on the whole deck, waving at nobody
registerShot('s11', { kind: '3d',
  init(T) { const s = fortScene(T, { seed: 11 }); s.k.visible = false; s.flag.position.set(-2.6, DECK, 1.2); s.r = son({ scale: 1, seed: 44, colors: { main: '#7a8a5a', print: '#7a8a5a', legs: '#3a3a4a' } }); s.r.position.set(1.0, DECK, 1.0); s.stage.add(s.r); return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); s.flag.update(G); s.r.pose(addPose(POSE.stand, { armR: [0.2, 2.4 + Math.sin(t * 9) * 0.35, 0], elbowR: 0.3 })); s.r.face(EXPR.happy, G);
    camMove(s.stage, t, [[0, { pos: [1.2, 7.2, 8.6], look: [0.6, 6.3, 0.6], fov: 40 }], [info.dur, { pos: [1.2, 7.4, 10.4], look: [0.6, 6.1, 0.6], fov: 40 }]]); },
  overlay(g, t, info, s) { tag(g); chip(g, 'AS OF 2024', 540, 360, t - 0.05, { size: 56, color: '#ffffff', rot: -3 }); chip(g, '1 PERMANENT RESIDENT', 540, 490, t - at(info, 'one', 1.0), { size: 56, rot: 3 }); },
});
// s12 "A 'country' with a coup, a flag... and one resident." — his checklist; the last line ticks: 1
const S12 = { kind: '3d',
  init(T) { const s = fortScene(T, { seed: 12 }); s.k.position.set(0.3, DECK, 1.0); s.k.rotation.y = 0; return s; },
  draw(s, t, info) { const G = gt(info, t); s.update(G); s.flag.update(G); s.k.pose(addPose(POSE.handsHips, idle(G))); const b = info.shot.id === 's12b'; s.k.face(b ? { ...EXPR.deadpan, pupil: [0, 0] } : EXPR.smug, G);
    camMove(s.stage, t, b ? [[0, { pos: [0.72, 7.5, 4.8], look: [0.72, 7.2, 1.0], fov: 34 }], [info.dur, { pos: [0.72, 7.5, 4.5], look: [0.72, 7.2, 1.0], fov: 34 }]] : [[0, { pos: [0.85, 7.4, 6.4], look: [0.85, 6.8, 1.0], fov: 38 }], [info.dur, { pos: [0.85, 7.4, 5.9], look: [0.85, 6.85, 1.0], fov: 38 }]]); },
  overlay(g, t, info, s) { tag(g); const rows = [["'COUNTRY'", LINE9 - info.shot.start], ['COUP', atG(info, 'coup', LINE9, 0.8)], ['FLAG', atG(info, 'flag', LINE9, 1.4)], ['RESIDENTS: 1', atG(info, 'resident', LINE9, 2.4)]];
    const k0 = info.shot.id === 's12b' ? 1 : null;
    g.save(); g.translate(690, 900); const k = (k0 ?? ease.outBack(clamp(t / 0.3))) * 0.74; g.scale(k, k); g.fillStyle = '#fbf6ea'; g.strokeStyle = '#2a1c15'; g.lineWidth = 8; g.beginPath(); g.roundRect(-300, -190, 600, 380, 20); g.fill(); g.stroke();
    rows.forEach(([r, a], i) => { if (t < a) return; const y = -120 + i * 82; g.font = '900 54px Nunito'; g.textAlign = 'left'; g.fillStyle = i === 3 ? '#c8302a' : '#2a1c15'; g.fillText(r, -200, y + 18); TXT(g, '✓', -250, y, 54, { color: '#2a8a3a' }); }); g.restore(); },
};
registerShot('s12', S12); registerShot('s12b', S12);

// s13 "It all started with a rusty fort." — the camera pulls back to the lonely fort from shot 1
registerShot('s13', { kind: '3d',
  init(T) { return fortScene(T); },
  draw(s, t, info) { const G = gt(info, t); s.update(G); s.flag.update(G); s.k.pose(addPose(POSE.stand, idle(G))); s.k.face(EXPR.smug, G);
    camMove(s.stage, t, [[0, { pos: [0.8, 6.6, 9.0], look: [0.4, 5.6, 0], fov: 40 }], [info.dur, { pos: [1.2, 9.0, 24], look: [0.3, 4.2, 0], fov: 40 }]], ease.inOut); },
  overlay(g, t, info, s) { tag(g); stamp(g, 'UNRECOGNISED', 540, 380, t - at(info, 'rusty', 1.0), { size: 90, rot: -6 }); },
});
// s14 "Subscribe for more." — dolly into frame 1's exact framing; the flag lifts again -> hard cut to frame 1 (loop)
registerShot('s14', { kind: '3d',
  init(T) { return fortScene(T); },
  draw(s, t, info) { const G = t - info.dur; s.update(gt(info, t)); kingPlant(s, t, G); camMove(s.stage, t, [[0, { pos: [1.3, 8.2, 19.0], look: [0.3, 4.6, 0], fov: 40 }], [info.dur, F1]], ease.inOut); },
  overlay(g, t, info, s) { tag(g); },
});

