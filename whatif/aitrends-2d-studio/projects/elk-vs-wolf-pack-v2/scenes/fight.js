// Elk vs Wolf Pack v2 — no narration, ~70 % fight. 29 quick shots (0.7-2.4 s). Every move is a real elk/wolf behaviour:
// circling + testing, a lunge at the flank and the bull spinning to face it, antler sweep, rear-up + front-hoof strike, wolves
// trying to split the herd, a second wave, the bull charging, the pack scattering and retreating. NO GORE: no bite ever lands;
// hits = impact stars, white impact frames, dust, dirt, recoil; the losers limp off. Shot times live in story/shots.json.
import { registerShot, clamp, lerp, ease, prog } from '/engine/core.js';
import { camMove } from '/kits/toon3d/toon.js';
import { shakeCam, project } from '/kits/toon3d/react.js';
import { animal } from './_animals.js';
import { meadow, stage, titleCard, roundBanner, impact, dizzy, dust, slam, whiteFrame, speedLines, debris, makeWarp, YEL } from './_lib.js';

const SC = { elk: 0.7, wolf: 0.55, cow: 0.62, calf: 0.4 }, R = Math.PI / 2;
const POOL = {};
async function pool(id, spec) {
  const p = { elk: null, w: [], cows: [], calf: null };
  if (spec.elk) p.elk = await animal('elk', { scale: SC.elk });
  for (let i = 0; i < (spec.wolf || 0); i++) p.w.push(await animal('wolf', { scale: SC.wolf }));
  for (let i = 0; i < (spec.cow || 0); i++) p.cows.push(await animal('cow', { scale: SC.cow }));
  if (spec.calf) p.calf = await animal('cow', { scale: SC.calf });
  POOL[id] = p;
}
const pl = (o, x, z, ry, y = 0) => { o.position.set(x, y, z); o.rotation.order = 'YXZ'; o.rotation.set(0, ry, 0); return o; };
const faceTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
// a tumble: backwards flip-ish hop (k 0..1), pitch + small roll; nobody is hurt, they bounce and get up
const tumble = (o, k, amt = 1) => { const s = Math.sin(Math.PI * clamp(k)); o.rotation.x = -s * 1.0 * amt; o.rotation.z = s * 0.35 * amt; o.position.y = s * 0.75 * amt; };
const limp = (o, t) => { o.position.y = Math.abs(Math.sin(t * 7)) * 0.06; o.rotation.z = Math.sin(t * 7) * 0.05; };

const F1 = { elk: [-1.35, 1.3], elkRy: R * 0.62, wolves: [[0.9, 3.0], [2.3, 1.0], [2.6, -1.9]] };
const F1CAM = { pos: [0.2, 1.9, 13.6], look: [0.2, 2.6, 0], fov: 44 };
const SH = {};
function tag(g, s, p, txt, col, age) { if (age < 0) return; const a = project(s.stage, p), k = ease.outBack(prog(age, 0, 0.2)); g.save(); g.translate(a.x, a.y); g.scale(k, k); g.fillStyle = col; g.beginPath(); g.roundRect(-140, -44, 280, 88, 22); g.fill(); g.lineWidth = 7; g.strokeStyle = '#1c1412'; g.stroke(); g.font = '900 48px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1c1412'; g.fillText(txt, 0, 3); g.restore(); }
// def(id, poolSpec, { ramp, setup, draw(s, t, tw, info), cam(t, tw, info) -> keys, overlay(g, t, tw, info, s), shake: [[t, amp]] })
function def(id, spec, o) { SH[id] = { spec, o }; }

// ------------------------------------------------------------------ OPEN: 1.2 s standoff + WHO WINS?
def('f01', { elk: 1, wolf: 3 }, {
  draw(s, t) { pl(s.elk, ...F1.elk, F1.elkRy); s.elk.anim([{ clip: 'Idle', t: t + 0.4 }]);
    s.w.forEach((w, i) => { pl(w, ...F1.wolves[i], faceTo(F1.wolves[i], F1.elk)); w.anim([{ clip: 'Idle_2_HeadLow', t: t + i * 0.9 }]); }); },
  cam: (t, tw, i) => [[0, F1CAM], [i.dur, { pos: [0.2, 1.85, 12.9], look: [0.2, 2.55, 0], fov: 44 }]],
  overlay(g, t) { titleCard(g, t, { static: true }); },
});
// ------------------------------------------------------------------ TALE OF THE TAPE: 1-second slams
def('f02', { elk: 1 }, {
  draw(s, t) { pl(s.elk, 0, 0, R * 0.4); s.elk.anim([{ clip: 'Idle_2', t: t + 1.2 }]); },
  cam: (t, tw, i) => [[0, { pos: [2.4, 0.4, 7.8], look: [0, 2.9, 0], fov: 44 }], [i.dur, { pos: [2.0, 0.4, 7.1], look: [0, 2.9, 0], fov: 44 }]],
  overlay(g, t) { slam(g, t - 0.05, '700 LB', { sub: 'BULL ELK', dur: 0.85, y: 300 }); },
});
def('f03', { elk: 1 }, {
  draw(s, t) { pl(s.elk, 0, 0, R * 0.25); s.elk.anim([{ clip: 'Attack_Headbutt', t: 0.05 + t * 0.9, loop: false }]); },
  cam: (t, tw, i) => [[0, { pos: [1.4, 2.4, 4.6], look: [0, 3.0, 0.4], fov: 40 }], [i.dur, { pos: [1.1, 2.4, 4.1], look: [0, 3.0, 0.4], fov: 40 }]],
  overlay(g, t) { slam(g, t - 0.03, '30 LB', { sub: 'OF ANTLERS', dur: 0.77, y: 300 }); },
  shake: [[0.45, 0.04]],
});
def('f04', { wolf: 1 }, {
  draw(s, t) { pl(s.w[0], 0, 0, -0.55); s.w[0].anim([{ clip: 'Attack', t: 0.2 + t * 0.8, loop: false }]); },
  cam: (t, tw, i) => [[0, { pos: [0.5, 1.15, 4.4], look: [-0.5, 1.45, 0.9], fov: 38 }], [i.dur, { pos: [0.3, 1.15, 3.8], look: [-0.5, 1.45, 0.9], fov: 34 }]],
  overlay(g, t) { slam(g, t - 0.05, '110 LB', { sub: 'GRAY WOLF', dur: 0.85, y: 300, color: '#9fd0ff' }); },
});
def('f05', { wolf: 4 }, {
  draw(s, t) { const X = [-1.7, 0.0, 1.6, 0.7], Z0 = [-9, -7.5, -8.5, -10.5];
    s.w.forEach((w, i) => { pl(w, X[i], Z0[i] + t * 9.5, 0); w.anim([{ clip: 'Gallop', t: t + i * 0.13 }]); }); },
  cam: (t, tw, i) => [[0, { pos: [0, 0.55, 3.2], look: [0, 1.1, -6], fov: 46 }], [i.dur, { pos: [0, 0.5, 2.6], look: [0, 1.1, -6], fov: 46 }]],
  overlay(g, t, tw, i, s) { speedLines(g, t, { cy: 1000, alpha: 0.45 }); dust(g, s.stage, s.w.map((w, k) => [w.position.x, w.position.z - 0.6, 0.15 + k * 0.1, 0.6]), t); slam(g, t - 0.05, '35 MPH', { sub: 'WOLF TOP SPEED', dur: 0.95, y: 300, color: '#9fd0ff' }); },
  shake: [[0.0, 0.03], [0.5, 0.03]],
});
// ------------------------------------------------------------------ ROUND 1: circle and test
def('f06', { elk: 1, wolf: 6 }, {
  draw(s, t) {
    s.w.forEach((w, i) => { const a = i * (Math.PI * 2 / 6) + t * 0.55, rad = 5.0 + (i % 2) * 0.7; const x = Math.cos(a) * rad, z = Math.sin(a) * rad * 0.8;
      pl(w, x, z, Math.atan2(-Math.sin(a), 0.8 * Math.cos(a))); w.anim([{ clip: 'Walk', t: t * 1.3 + i * 0.3 }]); });
    const near = s.w[Math.floor(t * 1.6) % 6].position; pl(s.elk, 0, 0, lerp(R * 0.8, faceTo([0, 0], [near.x, near.z]), 0.6)); s.elk.anim([{ clip: 'Idle_Headlow', t }]);
  },
  cam: (t, tw, i) => [[0, { pos: [-3.5, 9.0, 9.5], look: [0, 0.6, 0], fov: 44 }], [i.dur, { pos: [-1.5, 8.2, 10.5], look: [0, 0.6, 0], fov: 44 }]],
  overlay(g, t) { roundBanner(g, t - 0.05, 1, { dur: 1.35, sub: 'THE TEST' }); },
});
def('f07', { elk: 1, wolf: 1 }, {
  draw(s, t) { pl(s.w[0], lerp(-2.6, 1.6, t / 1.3), 2.6, R); s.w[0].anim([{ clip: 'Walk', t: t * 1.1 }]);
    pl(s.elk, -0.6, -2.0, faceTo([-0.6, -2.0], [s.w[0].position.x, 2.6]) * 0.6 + R * 0.4); s.elk.anim([{ clip: 'Idle_Headlow', t: t + 0.7 }]); },
  cam: (t, tw, i) => [[0, { pos: [2.0, 0.55, 7.4], look: [-0.4, 1.4, 0], fov: 40 }], [i.dur, { pos: [1.6, 0.5, 6.8], look: [-0.2, 1.4, 0], fov: 40 }]],
});
// lunge at the flank — the bite never lands: the bull spins away first
def('f08', { elk: 1, wolf: 1 }, {
  draw(s, t) { pl(s.elk, 0.4, 0, R); s.elk.anim([{ clip: 'Idle', t: t + 2 }]);
    const k = ease.in(prog(t, 0.25, 0.95)); pl(s.w[0], lerp(-3.6, -1.6, k), lerp(1.4, 0.7, k), R - 0.3);
    s.w[0].anim(t < 0.25 ? [{ clip: 'Idle_2_HeadLow', t }] : [{ clip: 'Attack', t: (t - 0.25) * 1.2, loop: false }]); },
  cam: (t, tw, i) => [[0, { pos: [-1.2, 1.3, 9.6], look: [-1.2, 1.6, 0.4], fov: 46 }], [i.dur, { pos: [-1.3, 1.2, 8.8], look: [-1.3, 1.6, 0.4], fov: 44 }]],
  overlay(g, t, tw, i, s) { speedLines(g, t, { dir: 1, alpha: 0.35 * prog(t, 0.3, 0.6) }); },
});
def('f09', { elk: 1, wolf: 1 }, {
  draw(s, t) { const k = ease.inOut(prog(t, 0.0, 0.42)); pl(s.elk, 0.4, 0, lerp(R, -R + 0.25, k)); s.elk.anim([{ clip: 'Attack_Headbutt', t: 0.1 + t * 0.9, loop: false }]);
    const b = ease.out(prog(t, 0.3, 0.9)); pl(s.w[0], lerp(-1.5, -3.1, b), 0.7, R - 0.2); s.w[0].anim([{ clip: 'Idle_HitReact1', t: Math.max(0, t - 0.3) * 0.9, loop: false }]); },
  cam: (t, tw, i) => [[0, { pos: [1.4, 1.2, 7.0], look: [-0.6, 1.4, 0], fov: 42 }], [i.dur, { pos: [1.1, 1.1, 6.6], look: [-0.8, 1.4, 0], fov: 42 }]],
  overlay(g, t, tw, i, s) { dust(g, s.stage, [[0.4, 0.2, 0.05, 1.3], [-1.6, 0.7, 0.35, 0.9]], t); debris(g, s.stage, [[0.4, 0.3, 0.08, 16], [-1.8, 0.7, 0.4, 10]], t); },
  shake: [[0.3, 0.07]],
});
def('f10', { wolf: 1 }, {
  draw(s, t) { pl(s.w[0], 0, 0, R * 0.7); s.w[0].anim([{ clip: 'Idle_HitReact2', t: t * 0.8, loop: false }]); },
  cam: (t, tw, i) => [[0, { pos: [2.0, 1.0, 3.6], look: [0.6, 1.0, 0.4], fov: 40 }], [0.12, { pos: [2.0, 1.0, 3.6], look: [0.7, 1.05, 0.6], fov: 24 }], [i.dur, { pos: [1.95, 1.0, 3.5], look: [0.7, 1.05, 0.6], fov: 23 }]],
  shake: [[0.1, 0.03]],
});
// ------------------------------------------------------------------ ROUND 2: antlers
def('f11', { elk: 1 }, {
  draw(s, t) { pl(s.elk, 0, 0, R * 0.55); s.elk.anim([{ clip: 'Idle_Headlow', t: t * 1.6 }]); },
  cam: (t, tw, i) => [[0, { pos: [2.0, 1.4, 5.6], look: [0.2, 2.6, 0], fov: 40 }], [i.dur, { pos: [1.8, 1.3, 5.0], look: [0.2, 2.5, 0], fov: 40 }]],
  overlay(g, t) { roundBanner(g, t - 0.03, 2, { dur: 0.67, sub: 'ANTLERS DOWN' }); },
});
// antler sweep, SLOW-MO, wolf tumbles back
const HIT12 = 1.0;
def('f12', { elk: 1, wolf: 1 }, {
  ramp: [[0.8, 1.6, 0.22]],
  draw(s, t, tw) { pl(s.elk, -1.0, 0, R); s.elk.anim(tw < HIT12 - 0.45 ? [{ clip: 'Idle_Headlow', t: tw }] : [{ clip: 'Attack_Headbutt', t: tw - (HIT12 - 0.45), loop: false }]);
    const w = s.w[0], ln = ease.in(prog(tw, 0.3, HIT12)), tb = prog(tw, HIT12, HIT12 + 0.75);
    pl(w, lerp(2.6, 1.15, ln) + ease.out(tb) * 2.6, 0.3, -R); if (tb > 0 && tb < 1) tumble(w, tb, 1);
    w.anim(tw < 0.3 ? [{ clip: 'Idle_2_HeadLow', t: tw }] : tw < HIT12 ? [{ clip: 'Attack', t: (tw - 0.3) * 1.3, loop: false }] : [{ clip: 'Idle_HitReact2', t: (tw - HIT12) * 0.8, loop: false }]); },
  cam: (t, tw, i) => [[0, { pos: [0.4, 0.75, 6.6], look: [0.4, 1.4, 0], fov: 42 }], [0.9, { pos: [0.5, 0.7, 5.6], look: [0.5, 1.4, 0], fov: 40 }], [i.dur, { pos: [0.9, 0.8, 6.3], look: [1.1, 1.3, 0], fov: 42 }]],
  overlay(g, t, tw, i, s) { const th = s.warp.inv(HIT12); impact(g, s.stage, [0.9, 1.4, 0.3], tw - HIT12, { size: 1.2, dur: 0.6 }); whiteFrame(g, t - th);
    dust(g, s.stage, [[2.4, 0.3, HIT12 + 0.5, 1.2]], tw); debris(g, s.stage, [[2.4, 0.3, HIT12 + 0.55, 18]], tw); },
  shakeW: [[HIT12, 0.12]],
});
def('f13', { elk: 1, wolf: 1 }, {
  draw(s, t) { const w = s.w[0]; pl(w, 1.2 + t * 1.2, -0.2, R * 0.8); limp(w, t); w.anim(t < 0.35 ? [{ clip: 'Idle_HitReact1', t: 0.2 + t, loop: false }] : [{ clip: 'Walk', t: t * 0.7 }]);
    pl(s.elk, -1.8, 1.4, R * 0.9); s.elk.anim([{ clip: 'Idle_2', t: t + 0.3 }]); },
  cam: (t, tw, i) => [[0, { pos: [-0.8, 1.2, 7.4], look: [0.8, 1.3, 0], fov: 42 }], [i.dur, { pos: [-0.5, 1.2, 7.0], look: [1.2, 1.3, 0], fov: 42 }]],
  overlay(g, t, tw, i, s) { dizzy(g, s.stage, [s.w[0].position.x + 0.8, 1.55, -0.2], t, { dur: 0.9 }); },
});
// rear-up + front-hoof strike, SLOW-MO, impact frame
const HIT14 = 1.45;
def('f14', { elk: 1, wolf: 1 }, {
  ramp: [[0.35, 0.95, 0.35], [1.3, 1.85, 0.2]],
  draw(s, t, tw) { pl(s.elk, 0, 0, R);
    s.elk.anim(tw < 0.15 ? [{ clip: 'Idle_Headlow', t: tw }] : tw < HIT14 - 0.4 ? [{ clip: 'Jump_toIdle', t: Math.min(0.75, (tw - 0.15) * 0.8), loop: false }] : [{ clip: 'Attack_Kick', t: 0.05 + (tw - (HIT14 - 0.4)), loop: false }]);
    const w = s.w[0], ln = ease.in(prog(tw, 0.7, HIT14)), kb = prog(tw, HIT14, HIT14 + 0.6);
    pl(w, lerp(2.6, 1.55, ln) + ease.out(kb) * 1.8, 0.1, -R); if (kb > 0 && kb < 1) tumble(w, kb, 0.6);
    w.anim(tw < 0.7 ? [{ clip: 'Idle_2_HeadLow', t: tw }] : tw < HIT14 ? [{ clip: 'Attack', t: (tw - 0.7) * 1.2, loop: false }] : [{ clip: 'Idle_HitReact2', t: (tw - HIT14) * 0.9, loop: false }]); },
  cam: (t, tw, i) => [[0, { pos: [1.0, 0.3, 6.2], look: [0.6, 2.0, 0], fov: 44 }], [1.2, { pos: [0.9, 0.3, 5.4], look: [0.6, 2.2, 0], fov: 42 }], [i.dur, { pos: [1.2, 0.35, 5.8], look: [0.9, 1.9, 0], fov: 44 }]],
  overlay(g, t, tw, i, s) { const th = s.warp.inv(HIT14); impact(g, s.stage, [1.3, 1.2, 0.1], tw - HIT14, { size: 1.3, dur: 0.55 }); whiteFrame(g, t - th);
    dust(g, s.stage, [[0.6, 0.2, 0.2, 1.1], [1.0, 0.2, HIT14, 1.4]], tw); debris(g, s.stage, [[1.0, 0.2, HIT14, 22, '#7a5a3a', 1.3]], tw); },
  shakeW: [[HIT14, 0.14]],
});
def('f15', { elk: 1, wolf: 1 }, {
  draw(s, t) { const w = s.w[0]; pl(w, 0.6 + t * 1.1, 0, -R + 0.3); w.anim([{ clip: 'Idle_HitReact1', t: t * 0.8, loop: false }]);
    pl(s.elk, -2.3, 0.6, R); s.elk.anim([{ clip: 'Jump_toIdle', t: 0.9 + t * 0.7, loop: false }]); },
  cam: (t, tw, i) => [[0, { pos: [1.6, 0.9, 5.6], look: [0.4, 1.1, 0], fov: 42 }], [0.15, { pos: [1.6, 0.9, 5.6], look: [0.7, 1.1, 0], fov: 30 }], [i.dur, { pos: [1.6, 0.9, 5.4], look: [0.9, 1.1, 0], fov: 29 }]],
  overlay(g, t, tw, i, s) { dizzy(g, s.stage, [s.w[0].position.x + 0.2, 1.5, 0], t, { dur: 0.9 }); debris(g, s.stage, [[0.4, 0, 0.0, 12]], t); },
  shake: [[0.0, 0.05]],
});
// ------------------------------------------------------------------ ROUND 3: splitting the herd
const HERD = [[-3.2, -1.2], [-4.0, 0.5], [-2.8, 1.7]];
def('f16', { elk: 1, wolf: 4, cow: 2, calf: 1 }, {
  draw(s, t) { pl(s.elk, 0.4, 0, R); s.elk.anim([{ clip: 'Idle_2', t }]);
    [...s.cows, s.calf].forEach((c, i) => { pl(c, ...HERD[i], R * 0.8); c.anim([{ clip: 'Idle', t: t + i }]); });
    s.w.forEach((w, i) => { pl(w, 4.2 + (i % 2) * 1.2 - t * 1.0, -2 + i * 1.3, -R); w.anim([{ clip: 'Walk', t: t + i * 0.2 }]); }); },
  cam: (t, tw, i) => [[0, { pos: [2.5, 8.0, 10.5], look: [0, 0.4, 0], fov: 44 }], [i.dur, { pos: [2.2, 7.6, 10.0], look: [0, 0.4, 0], fov: 44 }]],
  overlay(g, t) { roundBanner(g, t - 0.03, 3, { dur: 0.67, sub: 'SPLIT THE HERD' }); },
});
def('f17', { elk: 1, wolf: 2, cow: 2, calf: 1 }, {
  draw(s, t) { pl(s.elk, 0.6, -0.4, R * 0.6); s.elk.anim([{ clip: 'Idle_Headlow', t }]);
    const flee = ease.in(prog(t, 0.4, 1.7)); [...s.cows, s.calf].forEach((c, i) => { pl(c, HERD[i][0] - flee * 2.6, HERD[i][1] - flee * 0.6, -R * 0.85); c.anim([{ clip: flee > 0.05 ? 'Gallop' : 'Idle', t: t + i * 0.2 }]); });
    s.w.forEach((w, i) => { const a = prog(t, 0, 1.7); const x = lerp(4.5 + i, -1.4 + i * 0.4, a), z = lerp(-2.6 + i * 0.8, 2.4 - i * 0.6, a) + Math.sin(a * Math.PI) * 1.2;
      pl(w, x, z, faceTo([x, z], [-1.6, 2.8])); w.anim([{ clip: 'Gallop', t: t + i * 0.2 }]); }); },
  cam: (t, tw, i) => [[0, { pos: [1.8, 7.4, 10.8], look: [0.2, 0.2, 0.4], fov: 46 }], [i.dur, { pos: [1.2, 7.0, 10.2], look: [0.0, 0.2, 0.5], fov: 46 }]],
  overlay(g, t, tw, i, s) { dust(g, s.stage, s.w.map((w, k) => [w.position.x, w.position.z, 0.2 + k * 0.25, 0.7]), t); },
});
def('f18', { elk: 1, wolf: 2, calf: 1 }, {
  draw(s, t) { const k = ease.inOut(prog(t, 0, 0.9)); pl(s.elk, lerp(1.6, -0.6, k), lerp(-0.6, 1.4, k), faceTo([1.6, -0.6], [-0.6, 1.4]) * (1 - k) + R * k);
    s.elk.anim(k < 1 ? [{ clip: 'Gallop', t }] : [{ clip: 'Attack_Headbutt', t: (t - 0.9) * 1.2, loop: false }]);
    pl(s.calf, -2.8, 1.8, -R); s.calf.anim([{ clip: 'Gallop', t }]);
    s.w.forEach((w, i) => { const skid = ease.out(prog(t, 0.85, 1.5)); pl(w, 1.0 + i * 0.9 + skid * 2.4, 2.6 - i * 1.4, lerp(-R, R, skid)); w.anim(skid > 0 && skid < 0.5 ? [{ clip: 'Idle_HitReact1', t: (t - 0.85), loop: false }] : [{ clip: 'Gallop', t: t + i * 0.2 }]); }); },
  cam: (t, tw, i) => [[0, { pos: [1.2, 1.3, 9.4], look: [0.4, 1.3, 0.8], fov: 42 }], [i.dur, { pos: [0.4, 1.2, 8.6], look: [-0.2, 1.4, 0.8], fov: 42 }]],
  overlay(g, t, tw, i, s) { speedLines(g, t, { dir: -1, alpha: 0.4 * (1 - prog(t, 0.8, 1.0)) }); dust(g, s.stage, [[-0.4, 1.4, 0.9, 1.3], [1.6, 2.6, 1.0, 1.0]], t); debris(g, s.stage, [[1.6, 2.4, 1.0, 14]], t); },
  shake: [[0.9, 0.06]],
});
// ------------------------------------------------------------------ SECOND WAVE
def('f19', { elk: 1, wolf: 3 }, {
  draw(s, t) { pl(s.elk, -0.6, 0, R); s.elk.anim([{ clip: 'Idle_Headlow', t }]);
    const S = [[5.5, -2.6], [6.0, 0.4], [5.0, 2.8]], E = [[1.6, -1.6], [1.9, 0.2], [1.5, 1.8]];
    s.w.forEach((w, i) => { const k = ease.out(prog(t, 0.05 * i, 0.85)); const x = lerp(S[i][0], E[i][0], k), z = lerp(S[i][1], E[i][1], k); pl(w, x, z, faceTo([x, z], [-0.6, 0]));
      w.anim(k < 0.95 ? [{ clip: 'Gallop', t: t + i * 0.15 }] : [{ clip: 'Idle_2_HeadLow', t }]); }); },
  cam: (t, tw, i) => [[0, { pos: [0.6, 1.6, 10.8], look: [1.0, 1.6, 0], fov: 44 }], [i.dur, { pos: [0.6, 1.5, 9.8], look: [1.0, 1.6, 0], fov: 44 }]],
  overlay(g, t, tw, i, s) { slam(g, t - 0.05, 'SECOND WAVE', { dur: 0.9, y: 320, size: 130 }); dust(g, s.stage, s.w.map((w, k) => [w.position.x, w.position.z, 0.75, 0.9]), t); },
});
def('f20', { elk: 1, wolf: 2 }, {
  draw(s, t) { pl(s.elk, -0.4, 0, R); s.elk.anim(t < 0.1 ? [{ clip: 'Idle_Headlow', t }] : [{ clip: 'Attack_Kick', t: t - 0.1, loop: false }]);
    const w = s.w[0], ln = ease.in(prog(t, 0, 0.5)), kb = prog(t, 0.52, 1.1); pl(w, lerp(2.2, 1.2, ln) + ease.out(kb) * 2.2, 0.2, -R); if (kb > 0 && kb < 1) tumble(w, kb, 0.8);
    w.anim(t < 0.52 ? [{ clip: 'Attack', t: t * 1.4, loop: false }] : [{ clip: 'Idle_HitReact2', t: t - 0.52, loop: false }]);
    pl(s.w[1], 3.2, -1.8, -R - 0.3); s.w[1].anim([{ clip: 'Idle_2_HeadLow', t }]); },
  cam: (t, tw, i) => [[0, { pos: [0.7, 0.8, 5.2], look: [0.7, 1.4, 0], fov: 42 }], [i.dur, { pos: [0.9, 0.8, 5.6], look: [1.1, 1.3, 0], fov: 42 }]],
  overlay(g, t, tw, i, s) { impact(g, s.stage, [0.9, 1.0, 0.2], t - 0.52, { size: 1.0 }); whiteFrame(g, t - 0.52); debris(g, s.stage, [[1.0, 0.2, 0.52, 16]], t); dust(g, s.stage, [[2.6, 0.2, 0.8, 1]], t); },
  shake: [[0.52, 0.1]],
});
const HIT21 = 0.95;
def('f21', { elk: 1, wolf: 2 }, {
  ramp: [[0.55, 1.15, 0.25]],
  draw(s, t, tw) { pl(s.elk, -0.4, 0, R * 0.7); s.elk.anim(tw < HIT21 - 0.45 ? [{ clip: 'Idle_Headlow', t: tw }] : [{ clip: 'Attack_Headbutt', t: tw - (HIT21 - 0.45), loop: false }]);
    const w = s.w[0], ln = ease.in(prog(tw, 0.1, HIT21)), tb = prog(tw, HIT21, HIT21 + 0.7); pl(w, lerp(2.4, 1.0, ln) + ease.out(tb) * 2.4, lerp(1.8, 1.0, ln) + tb * 0.8, faceTo([2.4, 1.8], [-0.4, 0]));
    if (tb > 0 && tb < 1) tumble(w, tb, 1.1); w.anim(tw < HIT21 ? [{ clip: 'Attack', t: tw * 1.2, loop: false }] : [{ clip: 'Idle_HitReact1', t: tw - HIT21, loop: false }]);
    pl(s.w[1], 3.6, -1.4, -R); s.w[1].anim([{ clip: 'Idle_2_HeadLow', t: tw }]); },
  cam: (t, tw, i) => [[0, { pos: [-0.8, 0.45, 5.4], look: [0.8, 1.7, 0.4], fov: 44 }], [i.dur, { pos: [-0.6, 0.45, 4.9], look: [1.0, 1.7, 0.4], fov: 42 }]],
  overlay(g, t, tw, i, s) { const th = s.warp.inv(HIT21); impact(g, s.stage, [0.8, 1.5, 0.8], tw - HIT21, { size: 1.15, rot: -0.3 }); whiteFrame(g, t - th); dust(g, s.stage, [[2.6, 1.6, HIT21 + 0.5, 1.2]], tw); debris(g, s.stage, [[2.6, 1.6, HIT21 + 0.55, 16, '#7a5a3a']], tw); },
  shakeW: [[HIT21, 0.12]],
});
def('f22', { elk: 1, wolf: 3 }, {
  draw(s, t) { pl(s.elk, -2.6, 1.2, R); s.elk.anim([{ clip: 'Idle_2', t: t + 0.5 }]);
    s.w.forEach((w, i) => { pl(w, 1.6 + i * 0.9 + t * 0.6, -1.2 + i * 1.1, -R + 0.2); w.anim([{ clip: 'Idle_HitReact1', t: 0.1 + t * 0.6 + i * 0.1, loop: false }]); }); },
  cam: (t, tw, i) => [[0, { pos: [0.0, 1.2, 8.5], look: [1.6, 1.0, 0], fov: 42 }], [0.15, { pos: [0.0, 1.2, 8.5], look: [2.4, 1.0, 0], fov: 28 }], [i.dur, { pos: [0.1, 1.2, 8.3], look: [2.6, 1.0, 0], fov: 27 }]],
  overlay(g, t) { slam(g, t - 0.12, '?!', { dur: 0.8, y: 520, size: 170, rot: 0.08 }); },
});
// ------------------------------------------------------------------ THE CHARGE
def('f23', { elk: 1, wolf: 3 }, {
  draw(s, t) { const x = -6 + t * 5.2; pl(s.elk, x, 0.4, R * 0.85); s.elk.anim([{ clip: 'Gallop', t }]);
    s.w.forEach((w, i) => { pl(w, 3.2 + i * 0.8, -1.4 + i * 1.3, -R); w.anim([{ clip: t > 1.0 ? 'Idle_HitReact2' : 'Idle_2_HeadLow', t: t > 1.0 ? t - 1.0 : t + i, loop: t <= 1.0 }]); }); },
  cam: (t, tw, i) => [[0, { pos: [3.8, 0.6, 5.2], look: [-3, 2.3, 0.4], fov: 46 }], [i.dur, { pos: [4.2, 0.6, 5.6], look: [1.0, 2.3, 0.4], fov: 46 }]],
  overlay(g, t, tw, i, s) { speedLines(g, t, { cx: 420, cy: 900, alpha: 0.5 }); dust(g, s.stage, [0.2, 0.5, 0.8, 1.1, 1.4].map(k => [-6 + k * 5.2 - 0.8, 0.4, k, 1.0]), t); debris(g, s.stage, [0.3, 0.9, 1.4].map(k => [-6 + k * 5.2 - 0.6, 0.4, k, 10]), t);
    slam(g, t - 0.1, 'CHARGE!', { dur: 1.2, y: 330, size: 150 }); },
  shake: [[0.1, 0.05], [0.5, 0.05], [0.9, 0.06], [1.3, 0.07]],
});
def('f24', { elk: 1, wolf: 5 }, {
  draw(s, t) { const ex = lerp(-3.4, 0.6, ease.out(prog(t, 0, 1.2))); pl(s.elk, ex, 0, R); s.elk.anim(t < 1.1 ? [{ clip: 'Gallop', t }] : [{ clip: 'Idle_Headlow', t }]);
    s.w.forEach((w, i) => { const a = -1.2 + i * 0.6, k = ease.out(prog(t, 0.2 + i * 0.05, 1.7)); const x = 2.2 + Math.cos(a) * k * 6, z = Math.sin(a) * k * 5;
      pl(w, x, z, Math.atan2(Math.cos(a), Math.sin(a))); w.anim(k < 0.02 ? [{ clip: 'Idle_HitReact1', t, loop: false }] : [{ clip: 'Gallop', t: t + i * 0.13 }]); }); },
  cam: (t, tw, i) => [[0, { pos: [0.5, 6.5, 9.0], look: [1.2, 0.4, 0], fov: 44 }], [i.dur, { pos: [0.8, 7.2, 10.0], look: [1.6, 0.4, 0], fov: 44 }]],
  overlay(g, t, tw, i, s) { dust(g, s.stage, [[2.2, 0, 0.3, 1.8], [ -0.6, 0, 0.6, 1.2]], t); debris(g, s.stage, [[2.2, 0, 0.32, 24, '#7a5a3a', 1.2]], t); slam(g, t - 0.25, 'SCATTER', { dur: 1.2, y: 300, size: 140, color: '#9fd0ff' }); },
  shake: [[0.3, 0.06]],
});
def('f25', { elk: 1, wolf: 3 }, {
  draw(s, t) { pl(s.elk, -2.4, 1.6, faceTo([-2.4, 1.6], [4, -4])); s.elk.anim([{ clip: t < 0.9 ? 'Idle_2' : 'Idle', t: t + 1 }]);
    s.w.forEach((w, i) => { const x = 2.0 + i * 1.4 + t * (i === 1 ? 0.9 : 2.6), z = -2.5 - i * 1.4 - t * (i === 1 ? 0.6 : 1.8); pl(w, x, z, faceTo([0, 0], [1, -0.7]));
      if (i === 1) { limp(w, t); w.anim([{ clip: 'Walk', t: t * 0.7 }]); w.rotation.y += Math.sin(t * 2) * 0.4; } else w.anim([{ clip: 'Gallop', t: t + i * 0.2 }]); }); },
  cam: (t, tw, i) => [[0, { pos: [-1.0, 2.0, 10.4], look: [0.4, 1.3, -2.6], fov: 46 }], [i.dur, { pos: [-0.8, 2.0, 10.0], look: [0.9, 1.3, -3.0], fov: 46 }]],
});
// ------------------------------------------------------------------ THE REAL-WORLD TWIST + VERDICT (text stamps)
def('f26', { wolf: 7 }, {
  draw(s, t) { const front = [[5.4, -5.4], [6.2, -4.6], [6.6, -6.2], [5.8, -6.8]], back = [[10.4, -5.2], [11.2, -6.4], [10.6, -7.6]];
    s.w.forEach((w, i) => { if (i < 4) { pl(w, ...front[i], -R + 0.3); w.anim([{ clip: 'Idle_2_HeadLow', t: t + i }]); }
      else { const k = i - 4; pl(w, ...back[k], -R + 1.4 + k * 0.5); w.anim([{ clip: k === 1 ? 'Eating' : 'Idle_2', t: t + k }]); } }); },
  cam: (t, tw, i) => [[0, { pos: [5.0, 3.4, 8.6], look: [8.2, 0.5, -6.0], fov: 40 }], [i.dur, { pos: [5.0, 3.3, 8.2], look: [8.2, 0.5, -6.0], fov: 39 }]],
  overlay(g, t, tw, i, s) { tag(g, s, [5.9, 1.6, -5.8], '4 HUNT', YEL, t - 0.15); tag(g, s, [10.8, 1.6, -6.4], 'SLACKING', '#9fd0ff', t - 0.45); slam(g, t - 0.05, 'PAST 4 WOLVES', { sub: 'EXTRAS SLACK OFF', dur: 1.0, y: 320, size: 120 }); slam(g, t - 1.05, 'BIGGER ≠ BETTER', { dur: 0.95, y: 320, size: 120 }); },
});
def('f27', { elk: 1, wolf: 3 }, {
  draw(s, t) { pl(s.elk, -2.4, 1.6, faceTo([-2.4, 1.6], [5, -9])); s.elk.anim([{ clip: 'Idle', t: t + 3 }]);
    s.w.forEach((w, i) => { pl(w, 5 + i * 1.6 + t * 1.5, -9 - i - t * 1.2, faceTo([0, 0], [1, -0.8])); w.anim([{ clip: 'Walk', t: t + i * 0.3 }]); }); },
  cam: (t, tw, i) => [[0, { pos: [-1.2, 2.0, 10.4], look: [1.2, 1.3, -4], fov: 46 }], [i.dur, { pos: [-1.0, 2.0, 10.0], look: [1.6, 1.3, -4.4], fov: 46 }]],
  overlay(g, t) { slam(g, t - 0.05, 'MOST HUNTS FAIL', { sub: 'IN REAL LIFE', dur: 1.35, y: 320, size: 120, subSize: 40 }); },
});
def('f28', { elk: 1 }, {
  draw(s, t) { pl(s.elk, 0, 0, R * 0.45); s.elk.anim(t < 1.4 ? [{ clip: 'Idle_2', t: t + 0.2 }] : [{ clip: 'Idle', t }]); },
  cam: (t, tw, i) => [[0, { pos: [2.2, 0.35, 5.6], look: [0, 2.6, 0], fov: 44 }], [i.dur, { pos: [0.9, 0.35, 5.9], look: [0, 2.6, 0], fov: 44 }]],
  overlay(g, t) { slam(g, t - 0.06, 'WINNER', { sub: 'THE HEALTHY BULL', dur: 2.3, y: 330, size: 190 }); speedLines(g, t, { cy: 700, alpha: 0.35 * (1 - prog(t, 0.1, 0.6)) }); },
  shake: [[0.06, 0.06]],
});
// last beat: dolly back into frame 1's exact layout while the pack slinks back in -> loops into f01
def('f29', { elk: 1, wolf: 3 }, {
  draw(s, t, tw, info) { pl(s.elk, ...F1.elk, F1.elkRy); s.elk.anim([{ clip: 'Idle', t: t + 0.4 - info.dur }]);
    s.w.forEach((w, i) => { const k = ease.out(prog(t, 0, info.dur - 0.08)), [x, z] = F1.wolves[i]; pl(w, lerp(x + 3.5, x, k), z, k < 0.85 ? -R : faceTo(F1.wolves[i], F1.elk));
      w.anim(k < 0.95 ? [{ clip: 'Walk', t: t + i * 0.3 }] : [{ clip: 'Idle_2_HeadLow', t: t + i * 0.9 - info.dur }]); }); },
  cam: (t, tw, i) => [[0, { pos: [-0.2, 1.6, 9.0], look: [-0.6, 2.2, 0.6], fov: 42 }], [i.dur - 0.04, F1CAM]],
});

// ------------------------------------------------------------------ register (one clone pool per shot, built at load)
for (const [id, { spec }] of Object.entries(SH)) await pool(id, spec);
for (const [id, { o }] of Object.entries(SH)) {
  registerShot(id, { kind: '3d',
    init(T) { const st = stage(T, { shadowSize: 14 }); const set = meadow(st); const P = POOL[id];
      [P.elk, ...P.w, ...P.cows, P.calf].forEach(a => a && st.add(a)); return { stage: st, set, ...P, warp: makeWarp(o.ramp || []) }; },
    draw(s, t, info) { const tw = s.warp(t); o.draw(s, t, tw, info); camMove(s.stage, t, o.cam(t, tw, info));
      const sh = [...(o.shake || []).map(([a, amp]) => ({ fx: 'shake', at: a, amp, dur: 0.3 })), ...(o.shakeW || []).map(([a, amp]) => ({ fx: 'shake', at: s.warp.inv(a), amp, dur: 0.35 }))];
      if (sh.length) shakeCam(s.stage, t, sh); },
    overlay(g, t, info, s) { o.overlay?.(g, t, s.warp(t), info, s); },
  });
}
