// Green Eggs and Ham started as a $50 bet — 18 shots, Toon 3D + BEANMEN FX. Deadpan narrator; the toons carry the jokes.
// Cast: a generic toon PUBLISHER (charcoal suit) and a generic toon AUTHOR (green cardigan, glasses). No book characters or art.
// s01 = frame 1 (the $50 bill SLAPS the desk, the author grins, hook caption "$50 BET"); s18 winds the slap back up on frame 1's
// camera -> hard cut -> s01's slap = loop.
import { registerShot } from '/engine/core.js';
import { camMove } from '/kits/toon3d/toon.js';
import { addPose, mixPose, idle, shrug, point } from '/kits/toon3d/rig.js';
import { shakeCam } from '/kits/toon3d/react.js';
import { voidBg } from '/kits/toon3d/insert.js';
import {
  at, fxr, chip, stamp, bubble, topCaption, bill2d, burst, card2d, vignette, richLine, TXT,
  publisher, author, officeSet, bill3d, cardStack, book, plate,
  THREE, anchor, POSE, EXPR, clamp, lerp, ease, prog, E, rng, rbox,
} from './_lib.js';

const gt = (info, t) => info.shot.start + t;
// ---------------------------------------------------------------- the office scene: publisher behind the desk (left), author at the right
const F1 = { pos: [0.35, 2.3, 8.0], look: [0.35, 1.35, 0], fov: 40 };
const F1b = { pos: [0.35, 2.25, 7.3], look: [0.35, 1.4, 0], fov: 40 };
function office(T, o = {}) { const s = officeSet(T, o); s.p = publisher(); s.p.position.set(-0.55, 0, -0.95); s.p.rotation.y = 0.25; s.a = author(); s.a.position.set(1.25, 0, 0.6); s.a.rotation.y = -0.7; s.stage.add(s.p, s.a); return s; }
// slap pose: k=0 arm raised high, k=1 palm flat on the bill
const SLAP_UP = addPose(POSE.stand, { armR: [2.7, 0.35, 0], elbowR: 0.5, lean: -0.05 });
const SLAP_DN = addPose(POSE.stand, { armR: [1.05, 0.1, 0], elbowR: 0.15, lean: 0.22, headNod: 0.12 });
const slapPose = (k) => mixPose(SLAP_UP, SLAP_DN, k);

// s01 FRAME 1 "Green Eggs and Ham only uses" — SLAP: the $50 bill hits the desk; author grins; hook caption
registerShot('s01', { kind: '3d',
  init(T) { return office(T); },
  draw(s, t, info) { const k = ease.in(prog(t, 0, 0.12)); s.p.pose(t < 0.12 ? slapPose(k) : addPose(SLAP_DN, idle(t, 2, 0.5))); s.p.face(EXPR.smug, t);
    s.a.pose(addPose(POSE.handsHips, idle(t, 5))); s.a.face(EXPR.grin, t); s.bill.position.y = 1.075 + (1 - k) * 0.5;
    camMove(s.stage, t, [[0, F1], [info.dur, F1b]], ease.out); shakeCam(s.stage, t, [{ fx: 'shake', at: 0.12, amp: 0.05, dur: 0.25 }]); },
  overlay(g, t, info, s) { const c = anchor(s.stage, [-0.15, 1.1, 0.25]); burst(g, c.x - 60, c.y - 150, t - 0.12, 'SLAP!', { s: 0.9 }); fxr(g, t, s, [{ fx: 'flash', at: 0.12, dur: 0.08 }, { fx: 'sparkle', on: 'a', at: 0.5, until: info.dur }]); topCaption(g, gt(info, t)); },
});
// s02 "50 different words." — a big 50 over a stack of word cards
registerShot('s02', { kind: '3d',
  init(T) { const s = office(T); s.cs = cardStack(16, { top: 'EGGS' }); s.cs.position.set(0.55, 1.07, 0.3); s.cs.scale.setScalar(1.2); s.group.add(s.cs); return s; },
  draw(s, t, info) { s.p.pose(addPose(SLAP_DN, idle(t, 2, 0.5))); s.p.face(EXPR.smug, t); s.a.pose(addPose(POSE.handsHips, idle(t, 5))); s.a.face(EXPR.happy, t);
    camMove(s.stage, t, [[0, { pos: [0.6, 1.95, 2.0], look: [0.55, 1.15, 0.3], fov: 38 }], [info.dur, { pos: [0.6, 1.85, 1.7], look: [0.55, 1.15, 0.3], fov: 38 }]]); },
  overlay(g, t, info, s) { topCaption(g, gt(info, t)); const f = at(info, '50', 0.05); const a = t - f; if (a > 0) { const k = ease.outBack(clamp(a / 0.3)); g.save(); g.translate(540, 820); g.scale(k, k); g.rotate(-0.06); TXT(g, '50', 0, 0, 380, { color: '#7aff6a', stroke: '#2a1c15' }); g.restore(); }
    chip(g, '50 WORDS', 540, 1180, t - at(info, 'words', 0.6), { size: 80, color: '#ffffff', rot: -3 }); },
});
// s03 "That is because of a $50 bet." — close on the bill; the author double-takes from bill to camera: "???"
registerShot('s03', { kind: '3d',
  init(T) { return office(T); },
  draw(s, t, info) { const b = at(info, 'bet', 1.2); s.p.pose(addPose(SLAP_DN, idle(t, 2, 0.5))); s.p.face(EXPR.smug, t);
    const dt = prog(t, b - 0.2, b + 0.05); s.a.pose(addPose(POSE.stand, { ...idle(t, 5), lean: dt > 0 && dt < 1 ? 0.1 : 0, headTurn: dt > 0 ? 0.6 : 0, bob: dt > 0 && t < b + 0.25 ? 0.05 : 0 })); s.a.face(dt > 0 ? { ...EXPR.shocked, pupil: [0, 0] } : { ...EXPR.suspicious, pupil: [-0.6, -0.6] }, t);
    camMove(s.stage, t, [[0, { pos: [0.45, 2.05, 4.7], look: [0.6, 1.5, 0.2], fov: 40 }], [info.dur, { pos: [0.45, 2.0, 4.3], look: [0.6, 1.55, 0.2], fov: 40 }]]); },
  overlay(g, t, info, s) { const b = at(info, 'bet', 1.2); fxr(g, t, s, [{ fx: 'question', on: 'a', at: b, until: info.dur }]); chip(g, '$50 BET', 540, 420, t - at(info, '$50', 0.6), { size: 90, color: '#7aff6a', rot: -4 }); },
});
// s04 "Dr. Seuss's publisher, Bennett Cerf, | bet him he could not write..." — wide: the publisher (generic toon) behind his desk;
// hard cut on "bet": close on him jabbing the paper: "YOU CAN'T." (dramatized, per the kit)
registerShot('s04', { kind: '3d',
  init(T) { return office(T); },
  draw(s, t, info) { const b = at(info, 'bet', 1.5) - 0.06; const j = Math.max(0, Math.sin(t * 9));
    if (t < b) { s.p.pose(addPose(POSE.handsHips, idle(t, 2))); s.p.face(EXPR.smug, t); camMove(s.stage, t, [[0, { pos: [-0.3, 2.1, 4.6], look: [-0.3, 1.6, -0.5], fov: 38 }], [b, { pos: [-0.3, 2.1, 4.2], look: [-0.3, 1.65, -0.5], fov: 38 }]]); }
    else { s.p.pose(point(addPose(POSE.stand, { lean: 0.18 }), 'R', 1, { up: -0.55 + j * 0.15 })); s.p.face(EXPR.smug, t); camMove(s.stage, t - b, [[0, { pos: [-0.9, 2.1, 2.9], look: [-0.4, 1.6, -0.3], fov: 38 }], [3, { pos: [-0.85, 2.05, 2.5], look: [-0.4, 1.6, -0.3], fov: 38 }]]); }
    s.a.pose(addPose(POSE.handsHips, idle(t, 5))); s.a.face(EXPR.neutral, t); },
  overlay(g, t, info, s) { const b = at(info, 'bet', 1.5) - 0.06; if (t < b) { chip(g, 'BENNETT CERF', 540, 400, t - at(info, 'bennett', 0.5), { size: 70, color: '#ffffff', rot: -3 }); chip(g, 'PUBLISHER', 540, 520, t - at(info, 'publisher', 0.3), { size: 56, color: '#ffd23a', rot: 3 }); return; }
    const c = anchor(s.stage, s.p); bubble(g, "YOU CAN'T.", c.x + 90, c.y - 140, t - at(info, 'not', b + 0.6) + 0.25, { size: 70, rot: -3 }); },
});
// s05 "...an engaging book with just 50 words." — the author raises one eyebrow; "JUST 50 WORDS"
registerShot('s05', { kind: '3d',
  init(T) { return office(T); },
  draw(s, t, info) { s.p.pose(addPose(POSE.handsHips, idle(t, 2))); s.p.face(EXPR.smug, t); const e = prog(t, 0.25, 0.45);
    s.a.pose(addPose(POSE.thinking, idle(t, 5))); s.a.face({ ...EXPR.suspicious, browL: 0.25 + e * 0.9, browR: -0.35, pupil: [0, 0] }, t);
    camMove(s.stage, t, [[0, { pos: [0.5, 2.2, 4.7], look: [1.2, 1.8, 0.6], fov: 34 }], [info.dur, { pos: [0.55, 2.2, 4.3], look: [1.2, 1.85, 0.6], fov: 34 }]]); },
  overlay(g, t, info, s) { chip(g, "'YOU CAN'T'", 540, 380, t - 0.05, { size: 72, color: '#ff8a6a', rot: -4 }); stamp(g, 'JUST 50 WORDS', 540, 1560, t - at(info, '50', 1.0), { size: 78, rot: -5, color: '#2a8a3a' }); fxr(g, t, s, [{ fx: 'exclaim', on: 'a', at: 0.45, until: 1.0 }]); },
});
// s06 "Seuss took the bet." — handshake across the desk, the bill between them; BET ACCEPTED
registerShot('s06', { kind: '3d',
  init(T) { const s = office(T); s.p.position.set(-0.45, 0, 0.95); s.p.rotation.y = Math.PI / 2 - 0.2; s.a.position.set(0.75, 0, 0.95); s.a.rotation.y = -Math.PI / 2 + 0.2; s.hb = bill3d(0.8); s.stage.add(s.hb); return s; },
  draw(s, t, info) { const sh = Math.sin(t * 14) * 0.08; const hp = addPose(POSE.stand, { armR: [1.15 + sh, 0.05, 0.2], elbowR: 0.3 });
    s.p.pose(addPose(hp, idle(t, 2))); s.a.pose(addPose(hp, idle(t, 5))); s.p.face(EXPR.smug, t); s.a.face(EXPR.grin, t);
    s.hb.position.set(0.15, 1.22 + sh * 0.3, 1.0); s.hb.rotation.set(Math.PI / 2 - 0.4, 0, 0.1);
    camMove(s.stage, t, [[0, { pos: [0.15, 1.95, 5.6], look: [0.15, 1.4, 0.9], fov: 38 }], [info.dur, { pos: [0.15, 1.9, 5.0], look: [0.15, 1.4, 0.9], fov: 38 }]]); },
  overlay(g, t, info, s) { stamp(g, 'BET ACCEPTED', 540, 400, t - at(info, 'took', 0.3), { size: 88, rot: -6, color: '#e8402a' }); fxr(g, t, s, [{ fx: 'sparkle', on: s.hb.position.clone(), at: 0.2, until: info.dur, color: '#7aff6a' }]); },
});
// s07 (held beat) — NOTES. CHARTS. the author buried under charts, checklists and sticky notes
registerShot('s07', { kind: '3d',
  init(T) { const s = office(T, { fov: 38 }); s.a.position.set(0.2, 0, -0.8); s.a.rotation.y = 0; s.p.visible = false; return s; },
  draw(s, t, info) { s.a.pose(addPose(POSE.facepalm, { ...idle(t, 5), bob: Math.sin(t * 20) * 0.01 })); s.a.face({ ...EXPR.worried, pupil: [0, -0.5] }, t);
    camMove(s.stage, t, [[0, { pos: [0.2, 2.1, 3.2], look: [0.2, 1.7, -0.8], fov: 38 }], [info.dur, { pos: [0.2, 2.05, 2.7], look: [0.2, 1.7, -0.8], fov: 38 }]]); },
  overlay(g, t, info, s) { const r = rng(7); const cols = ['#ffe66a', '#ff9ad0', '#8ae0ff', '#9aff8a'];
    for (let i = 0; i < 26; i++) { const t0 = i * 0.045; if (t < t0) continue; const k = ease.outBack(clamp((t - t0) / 0.15)); const x = 90 + r() * 900, y = 520 + r() * 1150, rot = (r() - 0.5) * 0.6; const kind = i % 4;
      g.save(); g.translate(x, y); g.scale(k, k); g.rotate(rot); if (kind === 0) { g.fillStyle = cols[i % 4]; g.strokeStyle = '#2a1c15'; g.lineWidth = 5; g.fillRect(-70, -70, 140, 140); g.strokeRect(-70, -70, 140, 140); g.lineWidth = 4; for (let l = 0; l < 3; l++) { g.beginPath(); g.moveTo(-50, -30 + l * 28); g.lineTo(40 - l * 15, -30 + l * 28); g.stroke(); } }
      else if (kind === 1) { g.fillStyle = '#fbf6ea'; g.strokeStyle = '#2a1c15'; g.lineWidth = 5; g.fillRect(-100, -75, 200, 150); g.strokeRect(-100, -75, 200, 150); for (let b = 0; b < 4; b++) { g.fillStyle = ['#e8402a', '#4a9ad8', '#2a8a3a', '#ffd23a'][b]; const h = 30 + ((i * 37 + b * 23) % 80); g.fillRect(-75 + b * 40, 55 - h, 28, h); } }
      else { g.fillStyle = '#fbf6ea'; g.strokeStyle = '#2a1c15'; g.lineWidth = 5; g.fillRect(-80, -100, 160, 200); g.strokeRect(-80, -100, 160, 200); for (let l = 0; l < 4; l++) { g.strokeRect(-60, -75 + l * 44, 24, 24); g.beginPath(); g.moveTo(-25, -63 + l * 44); g.lineTo(55, -63 + l * 44); g.stroke(); if (l < 2 + (i % 3)) { g.strokeStyle = '#2a8a3a'; g.lineWidth = 7; g.beginPath(); g.moveTo(-58, -62 + l * 44); g.lineTo(-48, -54 + l * 44); g.lineTo(-30, -78 + l * 44); g.stroke(); g.strokeStyle = '#2a1c15'; g.lineWidth = 5; } } }
      g.restore(); }
    richLine(g, [['NOTES.', '#ffe66a'], ['CHARTS.', '#8ae0ff']], 360, 110); fxr(g, t, s, [{ fx: 'sweat', on: 'a', at: 0.2, until: info.dur }]); },
});
// s08 "It came out in 1960." — calendar flips 1957..1960, then the book (plain cover) lands next to a plate of green eggs and ham
registerShot('s08', { kind: '3d',
  init(T) { const s = office(T); s.p.visible = false; s.a.visible = false; s.bk = book('#4a9a4a', { w: 0.55, h: 0.72, d: 0.12 }); s.bk.position.set(-0.25, 1.45, 0.3); s.bk.rotation.set(-0.12, 0.25, 0); s.pl = plate(); s.pl.position.set(0.5, 1.07, 0.45); s.pl.scale.setScalar(0.7); s.group.add(s.bk, s.pl); s.bill.visible = false; return s; },
  draw(s, t, info) { const y = at(info, '1960', 0.6); const k = ease.outBack(prog(t, y, y + 0.3)); s.bk.scale.setScalar(Math.max(0.001, k)); s.bk.rotation.y = 0.25 + Math.sin(t * 2) * 0.05; s.pl.visible = k > 0;
    camMove(s.stage, t, [[0, { pos: [0.15, 1.9, 3.9], look: [0.15, 1.35, 0.3], fov: 38 }], [info.dur, { pos: [0.15, 1.85, 3.5], look: [0.15, 1.35, 0.3], fov: 38 }]]); },
  overlay(g, t, info, s) { const y = at(info, '1960', 0.6); const yrs = ['1957', '1958', '1959', '1960']; const i = Math.min(3, Math.floor(clamp(t / Math.max(0.2, y)) * 3.999)); const yr = t >= y ? '1960' : yrs[i];
    g.save(); g.translate(540, 470); g.rotate(-0.04); g.fillStyle = '#fbf6ea'; g.strokeStyle = '#2a1c15'; g.lineWidth = 10; g.beginPath(); g.roundRect(-230, -150, 460, 300, 24); g.fill(); g.stroke(); g.fillStyle = '#e8402a'; g.beginPath(); g.roundRect(-230, -150, 460, 80, [24, 24, 0, 0]); g.fill(); g.stroke();
    const fl = (t * 4) % 1; TXT(g, yr, 0, 40, 150, { color: t >= y ? '#e8402a' : '#2a1c15', stroke: null }); g.restore();
    if (t >= y) fxr(g, t, s, [{ fx: 'sparkle', on: s.bk.position.clone(), at: y, until: info.dur }]); chip(g, 'THE BOOK', 300, 1560, t - y - 0.15, { size: 54, color: '#9aff8a', rot: -4 }); },
});
// s09 "By the end of 2000, it had sold" — books pile up into a wall; counter ticks
registerShot('s09', { kind: '3d',
  init(T) { const s = office(T); s.p.visible = false; s.a.position.set(1.6, 0, 1.2); s.a.rotation.y = -0.5; s.books = []; const r = rng(3); const cols = ['#4a9a4a', '#3a8a5a', '#5aaa4a', '#4a8a3a'];
    for (let i = 0; i < 84; i++) { const b = book(cols[i % 4], { w: 0.5, h: 0.12, d: 0.7 }); const col = i % 12, row = Math.floor(i / 12); b.position.set(-2.2 + col * 0.42 + (row % 2) * 0.1, 0.06 + row * 0.13, 0.6 + (r() - 0.5) * 0.1); b.rotation.y = (r() - 0.5) * 0.2; b.userData.t0 = 0.1 + i * 0.022; s.group.add(b); s.books.push(b); } return s; },
  draw(s, t, info) { s.books.forEach(b => { const k = ease.out(prog(t, b.userData.t0, b.userData.t0 + 0.2)); b.visible = k > 0; b.position.y = b.userData.y0 ?? (b.userData.y0 = b.position.y); b.position.y = b.userData.y0 + (1 - k) * 2.5; });
    s.a.pose(addPose(POSE.panic, idle(t, 5))); s.a.face(EXPR.shocked, t); camMove(s.stage, t, [[0, { pos: [-0.2, 1.4, 5.2], look: [-0.2, 0.8, 0.6], fov: 42 }], [info.dur, { pos: [-0.2, 1.5, 4.7], look: [-0.2, 0.85, 0.6], fov: 42 }]]); },
  overlay(g, t, info, s) { stamp(g, '2000', 540, 380, t - 0.05, { size: 100, rot: -6, color: '#2a1c15' }); },
});
// s10 "over 8 million copies." — the counter lands: 8 MILLION+
registerShot('s10', { draw(g, t, info) { voidBg(g, '#2a5a3a', '#0c1e14'); const r = rng(5);
  for (let i = 0; i < 40; i++) { const x = r() * E.W, y = ((r() * E.H + t * (300 + r() * 300)) % (E.H + 200)) - 100; card2d(g, x, y, 120, 160, '', { fill: ['#4a9a4a', '#3a8a5a', '#5aaa4a'][i % 3], rot: r() * 3 + t }); }
  const m = at(info, 'million', 0.7); const v = Math.round(8000000 * ease.out(clamp(t / Math.max(0.3, m + 0.1))));
  g.save(); g.translate(540, 860); g.rotate(-0.04); g.fillStyle = '#fbf6ea'; g.strokeStyle = '#2a1c15'; g.lineWidth = 12; g.beginPath(); g.roundRect(-440, -130, 880, 260, 34); g.fill(); g.stroke(); TXT(g, v.toLocaleString('en-US') + (t > m ? '+' : ''), 0, 10, 140, { color: '#2a8a3a', stroke: null }); g.restore();
  TXT(g, 'COPIES BY THE END OF 2000', 540, 1060, 50, { color: '#ffffff', stroke: '#2a1c15' }); stamp(g, '8 MILLION+', 540, 520, t - m, { size: 110, rot: -6, color: '#e8402a' }); } });
// s11 "Seuss said the book had no deeper meaning." — the author shrugs at a big DEEP MEANING? question mark
registerShot('s11', { kind: '3d',
  init(T) { const s = office(T); s.p.visible = false; s.a.position.set(0.2, 0, 0.6); s.a.rotation.y = -0.1; return s; },
  draw(s, t, info) { const n = at(info, 'no', 0.8); s.a.pose(t > n ? shrug(POSE.stand, ease.out(prog(t, n, n + 0.25))) : addPose(POSE.thinking, idle(t, 5))); s.a.face(t > n ? EXPR.deadpan : { ...EXPR.suspicious, pupil: [-0.6, 0.6] }, t);
    camMove(s.stage, t, [[0, { pos: [0.2, 2.1, 4.2], look: [0.2, 1.75, 0.6], fov: 38 }], [info.dur, { pos: [0.2, 2.1, 3.7], look: [0.2, 1.8, 0.6], fov: 38 }]]); },
  overlay(g, t, info, s) { const n = at(info, 'no', 0.8); const k = ease.outBack(clamp(t / 0.3)); g.save(); g.translate(250, 520); g.scale(k, k); g.rotate(-0.12 + Math.sin(t * 3) * 0.04); TXT(g, '?', 0, 0, 300, { color: '#ffd23a', stroke: '#2a1c15' }); g.restore();
    chip(g, 'DEEP MEANING?', 640, 420, t - 0.1, { size: 62, color: '#ffffff', rot: 4 }); if (t > n + 0.2) { g.save(); g.strokeStyle = '#e8402a'; g.lineWidth = 14; g.lineCap = 'round'; const p = clamp((t - n - 0.2) / 0.2); g.beginPath(); g.moveTo(400, 445); g.lineTo(400 + 480 * p, 395); g.stroke(); g.restore(); }
    stamp(g, 'NO DEEP MEANING', 540, 1570, t - at(info, 'meaning', 1.6), { size: 76, rot: -5, color: '#e8402a' }); },
});
// s12 "The only meaning was that his publisher bet him..." — speech bubble: JUST A BET.
registerShot('s12', { kind: '3d',
  init(T) { const s = office(T); s.p.visible = false; s.a.position.set(0.2, 0, 0.6); s.a.rotation.y = -0.1; return s; },
  draw(s, t, info) { s.a.pose(point(addPose(POSE.relaxed, idle(t, 5)), 'L', 1, { up: 0.2 })); s.a.face({ ...EXPR.deadpan, mouth: Math.sin(t * 14) > 0 && t < 1.2 ? 'o' : 'line', pupil: [0, 0] }, t);
    camMove(s.stage, t, [[0, { pos: [0.5, 2.1, 4.3], look: [0.2, 1.85, 0.6], fov: 36 }], [info.dur, { pos: [0.5, 2.1, 3.9], look: [0.2, 1.9, 0.6], fov: 36 }]]); },
  overlay(g, t, info, s) { const c = anchor(s.stage, s.a); bubble(g, 'JUST A BET.', c.x - 120, c.y - 170, t - 0.15, { size: 80, rot: -3, dir: -1 }); },
});
// s13 "fifty bucks." — the $50 bill floats down; the author's eyes go wide; JUST A BET
registerShot('s13', { draw(g, t, info) { voidBg(g, '#2a5a3a', '#0c1e14'); g.save(); g.globalAlpha = 0.25; const r = rng(2); for (let i = 0; i < 30; i++) TXT(g, '$', r() * E.W, ((r() * E.H + t * 220) % E.H), 90, { color: '#9aff8a', stroke: null }); g.restore();
  const k = ease.outBack(clamp(t / 0.35)); bill2d(g, 540, 820 + Math.sin(t * 3) * 20, 1.8 * k, Math.sin(t * 2.2) * 0.12);
  stamp(g, 'JUST A BET', 540, 1280, t - 0.25, { size: 100, rot: -5, color: '#e8402a' }); chip(g, 'FIFTY BUCKS', 540, 420, t - 0.05, { size: 70, color: '#9aff8a', rot: 3 }); } });
// s14 "50 words." — the word-card stack: 50
registerShot('s14', { kind: '3d',
  init(T) { const s = office(T); s.cs = cardStack(24, { top: 'HAM', seed: 9 }); s.cs.position.set(0.55, 1.07, 0.3); s.cs.scale.setScalar(1.2); s.group.add(s.cs); s.bill.visible = false; return s; },
  draw(s, t, info) { s.p.pose(addPose(POSE.handsHips, idle(t, 2))); s.p.face(EXPR.bored, t); s.a.pose(addPose(POSE.handsHips, idle(t, 5))); s.a.face(EXPR.smug, t);
    camMove(s.stage, t, [[0, { pos: [0.5, 1.75, 1.6], look: [0.55, 1.15, 0.3], fov: 40 }], [info.dur, { pos: [0.5, 1.7, 1.4], look: [0.55, 1.15, 0.3], fov: 40 }]]); },
  overlay(g, t, info, s) { stamp(g, '50 WORDS', 540, 420, t - 0.05, { size: 110, rot: -6, color: '#2a1c15' }); },
});
// s15 "50 dollars." — the bill on the desk, publisher's finger tapping it
registerShot('s15', { kind: '3d',
  init(T) { return office(T); },
  draw(s, t, info) { s.p.pose(addPose(SLAP_DN, { armR: [Math.max(0, Math.sin(t * 16)) * 0.12, 0, 0] })); s.p.face(EXPR.bored, t); s.a.pose(addPose(POSE.handsHips, idle(t, 5))); s.a.face(EXPR.smug, t);
    camMove(s.stage, t, [[0, { pos: [-0.1, 1.75, 1.5], look: [-0.15, 1.1, 0.2], fov: 40 }], [info.dur, { pos: [-0.1, 1.7, 1.3], look: [-0.15, 1.1, 0.2], fov: 40 }]]); },
  overlay(g, t, info, s) { stamp(g, '50 DOLLARS', 540, 420, t - 0.05, { size: 110, rot: 5, color: '#2a8a3a' }); },
});
// s16 "Count them." — 50 word cards flick onto a grid, a counter races 1..50
registerShot('s16', { draw(g, t, info) { voidBg(g, '#3a3050', '#140e1c'); const n = Math.min(50, Math.floor(t / 0.018)); const r = at(info, 'really', info.dur);
  for (let i = 0; i < n; i++) { const col = i % 5, row = Math.floor(i / 5); const a = t - i * 0.018; const k = ease.outBack(clamp(a / 0.12)); card2d(g, 160 + col * 190, 330 + row * 112, 170 * k, 92 * k, String(i + 1), { size: 46, fill: i === 49 ? '#9aff8a' : '#fbf6ea', rot: Math.sin(i * 2.7) * 0.05 }); }
  if (t > r) { stamp(g, 'IT REALLY IS 50', 540, 1600, t - r, { size: 86, rot: -5, color: '#2a8a3a' }); }
  TXT(g, `${n} / 50`, 540, 210, 90, { color: n >= 50 ? '#9aff8a' : '#ffffff', stroke: '#2a1c15' }); } });
// s17 "It really is 50." — the author's smug nod; publisher sweats
registerShot('s17', { kind: '3d',
  init(T) { return office(T); },
  draw(s, t, info) { s.p.pose(addPose(POSE.stand, idle(t, 2))); s.p.face({ ...EXPR.worried, pupil: [0.6, 0] }, t); s.a.pose(addPose(POSE.handsHips, { ...idle(t, 5), headNod: Math.sin(t * 8) * 0.08 })); s.a.face(EXPR.smug, t);
    camMove(s.stage, t, [[0, { pos: [0.35, 2.15, 5.6], look: [0.35, 1.6, 0], fov: 38 }], [info.dur, { pos: [0.35, 2.15, 5.0], look: [0.35, 1.65, 0], fov: 38 }]]); },
  overlay(g, t, info, s) { fxr(g, t, s, [{ fx: 'sweat', on: 'p', at: 0.1, until: info.dur }, { fx: 'sparkle', on: 'a', at: 0.1, until: info.dur }]); stamp(g, '50 ✓', 540, 400, t - 0.05, { size: 120, rot: -6, color: '#2a8a3a' }); },
});
// s18 "Subscribe for more." — back on frame 1's camera: the publisher winds the slap back up (hard cut -> s01's SLAP = loop)
registerShot('s18', { kind: '3d',
  init(T) { return office(T); },
  draw(s, t, info) { const k = ease.inOut(prog(t, 0.1, info.dur)); s.p.pose(slapPose(1 - k)); s.p.face(EXPR.smug, t); s.a.pose(addPose(POSE.handsHips, idle(t, 5))); s.a.face(k > 0.5 ? EXPR.grin : EXPR.happy, t);
    s.bill.position.y = 1.075 + k * 0.5; camMove(s.stage, t, [[0, { pos: [0.35, 2.4, 9.4], look: [0.35, 1.35, 0], fov: 40 }], [info.dur, F1]], ease.inOut); },
  overlay(g, t, info, s) { },
});
