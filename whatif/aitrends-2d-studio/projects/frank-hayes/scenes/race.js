// Race shots (s01, s02, s07-s13): the sunny steeplechase course, Sweet Kiss + Frank, rivals, the finish, the winner's circle.
import { registerShot, ease, prog, clamp, lerp, E, text, alpha } from '/engine/core.js';
import { camMove } from '/kits/toon3d/toon.js';
import { POSE, EXPR, addPose, mixPose, mixExpr, idle, walk } from '/kits/toon3d/rig.js';
import * as PR from '/kits/toon3d/props.js';
import { reactions, shakeCam } from '/kits/toon3d/react.js';
import { insertShot, dimScene, drawInsert } from '/kits/toon3d/insert.js';
import { sunnyLook } from '/kits/toon3d/sky.js';
import { at, frank, rival, rivalHorse, sweetKiss, mount, ridePose, course, followLight, hookTitle, official } from './_lib.js';

const RAYS = { rays: { from: [-60, -80], strength: 0.8 }, tint: '#ffcf8a' };
const SLUMP_FACE = { ...EXPR.asleep, mouth: 'line', mouthW: 0.6, brow: -0.05 };
const RIDE_FACE = { ...EXPR.happy, lid: 0.22, pupil: [0, 0.1] };
const H = Math.PI / 2;   // horses face +X (gallop to screen right when the camera sits at +Z)

// a field of horses: Sweet Kiss (+ Frank) and n rivals; lanes/offsets in world units
function field(st, n = 2, o = {}) {
  const sk = sweetKiss(); sk.rotation.y = H; st.add(sk); const fr = mount(sk, frank()); const rs = [];
  for (let i = 0; i < n; i++) { const h = rivalHorse(i); h.rotation.y = H; st.add(h); const j = mount(h, rival(i)); rs.push({ h, j }); }
  return { sk, fr, rs };
}
function runField(s, t, x, o = {}) {
  const { lanes = [-1.6, 1.4], gaps = [-3.2, -5.4], slump = 1, g = 1, skLane = 0.2, speed = 2.1 } = o;
  s.sk.position.set(x, 0, skLane); s.sk.update(t, { gallop: g, speed, lid: 0.2, earsBack: 0.3 });
  s.fr.pose(ridePose(t, g, slump, speed)); s.fr.face(slump > 0.5 ? SLUMP_FACE : RIDE_FACE, slump > 0.5 ? null : t);
  s.rs.forEach((r, i) => { r.h.position.set(x + gaps[i], 0, lanes[i]); r.h.update(t, { gallop: g, speed: speed * (1 + i * 0.04), ph: 0.3 + i * 0.37, lid: 0.25 }); r.j.pose(ridePose(t + i * 0.2, g, 0, speed)); r.j.face({ ...EXPR.angry, lid: 0.3, mouth: 'line' }, t); });
}

// s01 "In 1923, a man won a horse race." — low angle by the rail at the finish; she crosses first, the rider slumped. Hook title on frame 1.
const V1 = 7.2;
registerShot('s01', { kind: '3d',
  init(T) { const s = course(T, { fov: 46, shadowSize: 12, nearRail: false }); Object.assign(s, field(s.stage, 2)); return s; },
  draw(s, t, info) { const tc = at(info, 'race', 2.36) - 0.1; const x = V1 * (t - tc); s.set.update(t, { cheer: 1 }); s.sky.update(t);
    runField(s, t, x, { gaps: [-2.6, -4.6], lanes: [-1.7, -0.2], skLane: 1.3 }); followLight(s.stage, x, 0);
    const cx = x + lerp(1.4, 0.2, ease.inOut(clamp(t / info.dur)));
    s.stage.cam([cx, 0.75, 11.5], [cx, 2.7, 0], 46); },
  overlay(g, t, info, s) { sunnyLook(g, t, RAYS); hookTitle(g, info.globalT); },
});

// s02 "He'd died before the finish line." — close from the side on the rider: cap low, eyes shut; the horse slows to a canter; a snort.
registerShot('s02', { kind: '3d',
  init(T) { const s = course(T, { fov: 32, shadowSize: 8, finishX: -40 }); Object.assign(s, field(s.stage, 0)); return s; },
  draw(s, t, info) { const g = lerp(0.75, 0.3, ease.inOut(clamp(t / info.dur))); const x = 3.2 * t + 1.5 * t * (1 - t / (2 * info.dur));
    s.set.update(t, { cheer: 0.6 }); s.sky.update(t); s.sk.position.set(x, 0, 0.6); s.sk.update(t, { gallop: g, speed: 1.6, lid: 0.3, headTurn: Math.sin(t * 2) * 0.1 });
    s.fr.pose(addPose(ridePose(t, g * 0.6, 1, 1.6), { headNod: -0.22, lean: -0.12 })); s.fr.face(SLUMP_FACE); followLight(s.stage, x, 0);
    const hp = s.fr.parts.head.getWorldPosition(s.v || (s.v = new s.fr.position.constructor()));
    camMove(s.stage, t, [[0, { pos: [hp.x + 1.9, hp.y + 0.05, hp.z + 5.6], look: [hp.x + 0.35, hp.y - 0.3, hp.z], fov: 36 }], [info.dur, { pos: [hp.x + 1.7, hp.y + 0.05, hp.z + 4.9], look: [hp.x + 0.35, hp.y - 0.25, hp.z], fov: 35 }]]); },
  overlay(g, t, info, s) { sunnyLook(g, t, { rays: false }); hookTitle(g, info.globalT, { a: clamp(1 - t / 0.35) }); },
});

// ---------- the race ----------
const V = 7.0;   // gallop speed (units/s)
// s07 "Somewhere in the race," — three-quarter tracking shot, the field at full gallop, Frank grinning; speed lines
registerShot('s07', { kind: '3d',
  init(T) { const s = course(T, { fov: 40, shadowSize: 12, finishX: -400, standX: 30 }); Object.assign(s, field(s.stage, 2)); return s; },
  draw(s, t, info) { const x = 10 + V * t; s.set.update(t, { cheer: 0.5 }); s.sky.update(t); runField(s, t, x, { slump: 0, gaps: [-1.6, -3.8], lanes: [-1.6, 1.9], skLane: 0.1 }); followLight(s.stage, x, 0);
    camMove(s.stage, t, [[0, { pos: [x + 4.2, 2.7, 7.4], look: [x + 0.2, 2.5, 0], fov: 40 }], [info.dur, { pos: [x + 3.8, 2.8, 6.6], look: [x + 0.2, 2.6, 0], fov: 38 }]]); },
  overlay(g, t, info, s) { sunnyLook(g, t, { rays: false }); reactions(g, t, s, [{ fx: 'speedlines', at: 0 }]); },
});
// close ride (s08, and behind the s09 card): tight on Frank's face as he rides; his eyes close, he folds forward
const closeRide = {
  init(T) { const s = course(T, { fov: 26, shadowSize: 6, finishX: -400, standX: 60 }); Object.assign(s, field(s.stage, 1)); s.v = new s.fr.position.constructor(); return s; },
  draw(s, t, info, k) { const x = 30 + V * t; s.set.update(t, { cheer: 0.3 }); s.sky.update(t);
    runField(s, t, x, { slump: 0, gaps: [-5.5], lanes: [-1.8], skLane: 0.2 }); followLight(s.stage, x, 0);
    s.fr.pose(ridePose(t, 1, k)); s.fr.face(mixExpr(RIDE_FACE, SLUMP_FACE, clamp(k * 1.6)), k > 0.6 ? null : t, { blink: k < 0.1 });
    const hp = s.fr.parts.head.getWorldPosition(s.v); s.stage.cam([hp.x + 2.6, hp.y + 0.2, hp.z + 2.6], [hp.x + 0.15, hp.y - 0.25, hp.z], 34 - k * 2); },
};
registerShot('s08', { kind: '3d', init: closeRide.init,
  draw(s, t, info) { const hb = at(info, 'heart', 0.03), go = at(info, 'gave', 0.29); closeRide.draw(s, t, info, ease.inOut(prog(t, go, go + 0.75))); },
  overlay(g, t, info) { const hb = at(info, 'heart', 0.03); sunnyLook(g, t, { rays: false, tintAmount: 0.15 });
    // a single heartbeat: a dark-red vignette pulse, then the light drains (no gore, nothing graphic)
    const p = Math.exp(-((t - hb - 0.08) ** 2) / 0.01) + 0.6 * Math.exp(-((t - hb - 0.36) ** 2) / 0.008);
    g.save(); const gr = g.createRadialGradient(E.W / 2, E.H * 0.42, E.W * 0.25, E.W / 2, E.H * 0.42, E.W * 1.05); gr.addColorStop(0, 'rgba(60,0,0,0)'); gr.addColorStop(1, alpha('#3a0608', clamp(0.75 * p))); g.fillStyle = gr; g.fillRect(0, 0, E.W, E.H);
    g.fillStyle = alpha('#0a0c18', 0.38 * ease.inOut(prog(t, 0.45, info.dur))); g.fillRect(0, 0, E.W, E.H); g.restore(); },
});
// s09 "Most likely a heart attack." — document card over the close ride (he is now slumped), blurred + dimmed
insertShot('s09', { scene: { init: closeRide.init, draw: (s, t, info) => closeRide.draw(s, t + 1.15, info, 1) },
  insert: { type: 'bigtext', kicker: 'CAUSE', title: 'HEART ATTACK', lines: ['(most likely)'], color: '#ff5a4a', size: 140 }, dim: 0.62 });

// s10 "But he stayed in the saddle." — side tracking: Sweet Kiss runs on alone, the rider limp but upright
registerShot('s10', { kind: '3d',
  init(T) { const s = course(T, { fov: 40, shadowSize: 10, finishX: -400, standX: 140 }); Object.assign(s, field(s.stage, 2)); return s; },
  draw(s, t, info) { const x = 60 + V * t; s.set.update(t, { cheer: 0.4 }); s.sky.update(t);
    runField(s, t, x, { slump: 0.88, gaps: [-6.5, -9.0], lanes: [-1.6, -0.4], skLane: 0.9 }); s.fr.pose(addPose(ridePose(t, 1, 0.88), { side: Math.sin(t * 4.2) * 0.05, headTilt: Math.sin(t * 4.2 + 1) * 0.06 })); followLight(s.stage, x, 0);
    camMove(s.stage, t, [[0, { pos: [x + 0.4, 2.3, 9.2], look: [x + 0.3, 2.45, 0], fov: 40 }], [info.dur, { pos: [x + 0.7, 2.35, 8.0], look: [x + 0.3, 2.5, 0], fov: 38 }]]); },
  overlay(g, t) { sunnyLook(g, t, RAYS); },
});

// s11 "Sweet Kiss cleared the last jump..." — the last hedge in slow motion (a speed ramp), then real speed
const XJ = 200;
function warp(t) { let tau = 0; const dt = 1 / 240; for (let u = 0; u < t; u += dt) { const slow = ease.inOut(prog(u, 0.42, 0.66)) * (1 - ease.inOut(prog(u, 1.55, 1.8))); tau += dt * (1 - 0.68 * slow); } return tau; }
registerShot('s11', { kind: '3d',
  init(T) { const s = course(T, { fov: 40, shadowSize: 9, finishX: -400, standX: XJ + 70, jumps: [XJ] }); Object.assign(s, field(s.stage, 0)); s.rig = new s.sk.constructor(); s.stage.scene.remove(s.sk); s.rig.add(s.sk); s.stage.add(s.rig); s.sk.position.set(0, 0, 0); return s; },
  draw(s, t, info) { const tau = warp(t); const x = XJ - 4.6 + V * tau; const p = clamp((x - (XJ - 2.3)) / 4.8); const air = p > 0 && p < 1;
    s.set.update(t, { cheer: 0.4 }); s.sky.update(t);
    s.rig.position.set(x, air ? 1.05 * Math.sin(Math.PI * p) : 0, 0.3); s.rig.rotation.z = air ? (0.5 - p) * 0.55 : 0;
    s.sk.update(tau, { gallop: 1, tuck: air ? Math.sin(Math.PI * p) ** 0.6 : 0, lid: 0.2, earsBack: 0.2 }); s.fr.pose(addPose(ridePose(tau, air ? 0.3 : 1, 0.9), { lean: air ? (p - 0.5) * 0.3 : 0 })); s.fr.face(SLUMP_FACE);
    followLight(s.stage, XJ, 0);
    const cx = lerp(x, XJ, 0.55); camMove(s.stage, t, [[0, { pos: [cx - 0.6, 1.5, 11.5], look: [cx, 2.7, 0], fov: 46 }], [info.dur, { pos: [cx + 0.2, 1.6, 10.5], look: [cx, 2.8, 0], fov: 44 }]]); },
  overlay(g, t, info, s) { sunnyLook(g, t, { rays: { from: [-60, -80], strength: 0.6 } }); const slow = ease.inOut(prog(t, 0.42, 0.66)) * (1 - ease.inOut(prog(t, 1.55, 1.8)));
    if (slow > 0) { g.save(); const gr = g.createRadialGradient(E.W / 2, E.H / 2, E.W * 0.35, E.W / 2, E.H / 2, E.W * 1.1); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, alpha('#101828', 0.45 * slow)); g.fillStyle = gr; g.fillRect(0, 0, E.W, E.H); g.restore(); }
    if (t > 1.75) reactions(g, t, s, [{ fx: 'speedlines', at: 1.75 }]); },
});

// s12 "and won. By a head." — at the finish post: Sweet Kiss's nose a head in front, then a photo-finish freeze
let _pf = null;
registerShot('s12', { kind: '3d',
  init(T) { const s = course(T, { fov: 38, shadowSize: 10, finishX: 0, nearRail: false }); Object.assign(s, field(s.stage, 1)); s.v = new s.fr.position.constructor();
    s.sk.position.set(0, 0, 0); s.sk.update(0, { gallop: 1 }); s.sk.updateMatrixWorld(true); s.N = s.sk.head.getWorldPosition(s.v).x + 0.62; return s; },
  draw(s, t, info) { const tc = at(info, 'by', 0.49) - 0.06; const tt = Math.min(t, tc); const x = V * (tt - tc) - s.N;
    s.set.update(tt, { cheer: 1 }); s.sky.update(tt); runField(s, tt, x, { slump: 0.9, gaps: [-0.55], lanes: [-1.5], skLane: 0.9 }); followLight(s.stage, 0, 0);
    const cx = x + s.N * 0.45; s.stage.cam([cx, 2.4, 10.5], [cx, 2.5, 0], 38); },
  overlay(g, t, info, s) { const tc = at(info, 'by', 0.49) - 0.06; sunnyLook(g, t, { rays: false });
    if (t >= tc) { const cv = g.canvas; if (!_pf) _pf = document.createElement('canvas'); _pf.width = cv.width; _pf.height = cv.height; const x = _pf.getContext('2d'); x.drawImage(cv, 0, 0);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'grayscale(1) sepia(0.55) contrast(1.12) brightness(1.02)'; g.drawImage(_pf, 0, 0); g.filter = 'none'; g.restore();
      const px = (() => { const v = new s.fr.position.constructor(0, 0, 0.9); v.project(s.stage.camera); return (v.x + 1) / 2 * E.W; })();
      const k = ease.out(prog(t, tc, tc + 0.25)); g.save(); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.globalAlpha = 0.9; g.beginPath(); g.moveTo(px, E.H * 0.24); g.lineTo(px, E.H * (0.24 + 0.58 * k)); g.stroke(); g.restore();
      g.save(); g.globalAlpha = clamp((t - tc) / 0.2); g.fillStyle = '#f4efe2'; g.strokeStyle = '#2a1c15'; g.lineWidth = 6; g.beginPath(); g.roundRect(E.W / 2 - 250, E.H * 0.13, 500, 104, 18); g.fill(); g.stroke();
      text(g, 'PHOTO FINISH', E.W / 2, E.H * 0.13 + 54, { size: 64, color: '#2a1c15', weight: 700 }); g.restore();
      const f = clamp(1 - (t - tc) / 0.22); if (f > 0) { g.fillStyle = alpha('#ffffff', 0.85 * f); g.fillRect(0, 0, E.W, E.H); } } },
});

// s13 "Nobody noticed until they came over to congratulate him." — the winner's circle: two officials bring the roses, then stop dead
const CZ = 9.2;
registerShot('s13', { kind: '3d',
  init(T) { const s = course(T, { fov: 36, shadowSize: 8, finishX: -3, circle: [0, CZ], target: [0.8, 0, CZ] }); const st = s.stage;
    s.sk = sweetKiss(); s.sk.position.set(-0.4, 0, CZ - 0.2); s.sk.rotation.y = -0.55; st.add(s.sk); s.fr = mount(s.sk, frank());
    s.o1 = official(0); s.o2 = official(1); st.add(s.o1, s.o2); s.wr = PR.wreath(); st.add(s.wr); s.v1 = new s.fr.position.constructor(); s.v2 = new s.fr.position.constructor(); return s; },
  draw(s, t, info) { const c = at(info, 'congratulate', 1.89); const stop = c - 0.45; s.set.update(t, { cheer: 0.25 }); s.sky.update(t);
    s.sk.update(t, { gallop: 0, lid: 0.3, look: [0.3, 0], headTurn: 0.15 }); s.fr.pose(addPose(POSE.slumped, { headNod: -0.05, lean: -0.08, kneeL: 0.2, kneeR: 0.2 })); s.fr.face(SLUMP_FACE);
    const ang = -1.95, dx = Math.sin(ang), dz = Math.cos(ang); const wk = Math.min(t, stop) * 1.6 * 1.05; const shock = ease.out(prog(t, c + 0.15, c + 0.45));
    [[s.o1, 3.9, 10.9, 0], [s.o2, 4.9, 10.0, 0.3]].forEach(([o, x0, z0, ph], i) => { const back = shock * 0.18; o.position.set(x0 + dx * (wk - back), 0, z0 + dz * (wk - back)); o.rotation.y = ang;
      const walking = t < stop; const base = i === 0 ? POSE.holdFront : POSE.relaxed;
      const p = walking ? walk(t + ph, { speed: 1.6, base }) : addPose(mixPose(base, i === 0 ? POSE.holdFront : POSE.panic, shock * (i === 0 ? 0 : 0.6)), idle(t, 3 + i));
      if (i === 0) { p.armL = POSE.holdFront.armL; p.armR = POSE.holdFront.armR; p.elbowL = POSE.holdFront.elbowL; p.elbowR = POSE.holdFront.elbowR; }
      o.pose(addPose(p, { lean: -shock * 0.12, headNod: -shock * 0.08 })); o.face(mixExpr({ ...EXPR.happy, talk: walking ? 0.4 : 0 }, EXPR.shocked, shock), t); });
    s.o1.hand.L.getWorldPosition(s.v1); s.o1.hand.R.getWorldPosition(s.v2); s.wr.position.set((s.v1.x + s.v2.x) / 2, (s.v1.y + s.v2.y) / 2 + 0.36, (s.v1.z + s.v2.z) / 2); s.wr.rotation.y = ang;
    followLight(s.stage, 0.8, CZ);
    camMove(s.stage, t, [[0, { pos: [1.4, 3.0, CZ + 14.5], look: [0.9, 2.4, CZ], fov: 40 }], [info.dur, { pos: [1.2, 2.95, CZ + 13.2], look: [0.8, 2.45, CZ], fov: 39 }]]); },
  overlay(g, t, info, s) { const c = at(info, 'congratulate', 1.89); sunnyLook(g, t, RAYS); reactions(g, t, s, [{ fx: 'exclaim', on: 'o1', at: c + 0.2 }, { fx: 'exclaim', on: 'o2', at: c + 0.32 }, { fx: 'sweat', on: 'o2', at: c + 0.5 }]); },
});
