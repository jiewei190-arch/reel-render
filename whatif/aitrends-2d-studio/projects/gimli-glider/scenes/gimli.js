// The Gimli Glider: A Jet With No Fuel. Toon 3D + BEANMEN FX. Deadpan narrator; light and tense, never scary:
// no crash, no injuries, nobody hurt. A GENERIC toon jet (no airline logo or livery), generic toon pilots and passengers.
// s01 = frame 1 (the silent jet gliding toward a tiny runway, empty fuel gauge, NO FUEL); the last shots return to it -> loop.
import { registerShot } from '/engine/core.js';
import { camMove } from '/kits/toon3d/toon.js';
import { addPose, mixPose, idle, shrug } from '/kits/toon3d/rig.js';
import { shakeCam } from '/kits/toon3d/react.js';
import { drawInsert, voidBg, dimScene } from '/kits/toon3d/insert.js';
import { sunnyLook } from '/kits/toon3d/sky.js';
import {
  at, fxr, chip, stamp, topCaption, TXTsmall, fuelGauge, calendar, balance, tally,
  jet, pilot, cockpitSet, highSky, airfield, fuelTruck, person,
  THREE, anchor, POSE, EXPR, clamp, lerp, ease, prog, E, rng,
} from './_lib.js';

const gt = (info, t) => info.shot.start + t;
const look = (g, t, o = {}) => sunnyLook(g, t, { rays: o.rays ?? false, tint: o.tint ?? '#ffcf8a' });
const HOOK = [[['NO', '#ffffff'], ['FUEL', '#ff4a3a']]];
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// camera relative to the jet (jet flies toward -Z: rotation.y = PI)
const rel = (j, p) => j.position.clone().add(V(...p)).toArray();

// ---------------------------------------------------------------- frame 1: the silent glide toward a tiny runway
// jet altitude/position along the approach as a function of time u (s)
const approach = (u) => ({ z: 120 - u * 7, y: 15 - u * 0.55 });
function glideScene(T, o = {}) { const s = airfield(T, { seed: o.seed || 4, shadowSize: 30, target: [0, 0, 60] }); s.j = jet(); s.j.rotation.y = Math.PI; s.stage.add(s.j); s.stage.camera.far = 1500; s.stage.camera.updateProjectionMatrix(); return s; }
function glideAt(s, u, cam) { const a = approach(u); s.j.position.set(0, a.y, a.z); s.j.update(u, { fan: 0.02, pitch: -0.04, roll: Math.sin(u * 0.9) * 0.03 });
  s.stage.cam(rel(s.j, cam.pos), rel(s.j, cam.look), cam.fov); }
const F1 = { pos: [9, 7.5, 27], look: [-1, -7, -40], fov: 42 };
// the empty gauge, bottom-left, with the needle twitching at E
const gaugeInset = (g, t, o = {}) => fuelGauge(g, o.x ?? 760, o.y ?? 1110, o.r ?? 145, 0.0, { wobble: Math.sin(t * 13) * 0.04 + Math.sin(t * 5) * 0.03 });
registerShot('s01', { kind: '3d',
  init(T) { return glideScene(T); },
  draw(s, t, info) { glideAt(s, t, { ...F1, pos: [F1.pos[0] - t * 0.3, F1.pos[1], F1.pos[2] - t * 0.2] }); },
  overlay(g, t, info, s) { look(g, t, { rays: true }); topCaption(g, gt(info, t), HOOK, { until: info.dur, size: 130 }); gaugeInset(g, t); chip(g, '1983', 540, 450, t - at(info, '1983', 0.26), { size: 84, rot: 5 }); },
});
// s03 "a passenger jet ran out of fuel... in mid-air." cockpit: both pilots stare down at the gauge; double-take; "???"
function cockpit(T, o = {}) { const s = cockpitSet(T, o); return s; }
function seatPilots(s, t, o = {}) { for (const [b, i] of [[s.cap, 0], [s.fo, 1]]) { const k = o.grip ?? 0; b.pose(addPose(mixPose(POSE.sit, { ...POSE.sit, armL: [1.1, 0.15, 0], armR: [1.1, 0.15, 0], elbowL: 0.6, elbowR: 0.6 }, k), { ...idle(t, i + 2, 0.4), ...(o.delta?.[i] || {}) })); } }
registerShot('s03', { kind: '3d',
  init(T) { return cockpit(T); },
  draw(s, t, info) { const G = gt(info, t), m = at(info, 'mid', info.dur - 0.6); seatPilots(s, G, { delta: [{ headNod: 0.35 }, { headNod: 0.35 }] });
    const shocked = t > m; s.cap.face(shocked ? { ...EXPR.shocked, pupil: [0, -0.7] } : { ...EXPR.deadpan, pupil: [0, -0.9] }, G); s.fo.face(shocked ? { ...EXPR.shocked, pupil: [0, -0.7] } : { ...EXPR.suspicious, pupil: [0, -0.9] }, G);
    camMove(s.stage, t, [[0, { pos: [0, 2.1, 4.8], look: [0, 1.55, -0.3], fov: 50 }], [info.dur, { pos: [0, 2.1, 4.3], look: [0, 1.58, -0.3], fov: 50 }]]); shakeCam(s.stage, t, [{ fx: 'shake', at: m, amp: 0.03, dur: 0.25 }]); },
  overlay(g, t, info, s) { const m = at(info, 'mid', info.dur - 0.6); fuelGauge(g, 540, 1180, 150, 0, { wobble: Math.sin(t * 11) * 0.04 });
    fxr(g, t, s, [{ fx: 'question', on: 'cap', at: m + 0.05, until: info.dur }, { fx: 'question', on: 'fo', at: m + 0.15, until: info.dur }]); chip(g, 'RAN OUT OF FUEL', 540, 420, t - at(info, 'ran', 0.3), { size: 60, rot: -3, color: '#ff8a6a' }); },
});

// ---------------------------------------------------------------- the flight
// s04 "Air Canada Flight 143, a Boeing 767," cruising above a sea of clouds: FLIGHT 143 / BOEING 767
registerShot('s04', { kind: '3d',
  init(T) { const s = highSky(T, { seed: 6 }); s.j = jet(); s.stage.add(s.j); return s; },
  draw(s, t, info) { s.update(t + 7, 10); s.j.update(t, { fan: 1, roll: Math.sin(t * 0.8) * 0.03 }); const b = at(info, 'boeing', 2.0) - 0.08;
    if (t < b) camMove(s.stage, t, [[0, { pos: [12, 4, 16], look: [0, -0.5, 0], fov: 42 }], [b, { pos: [11, 3.7, 14.5], look: [0, -0.5, 0.3], fov: 42 }]]); else camMove(s.stage, t - b, [[0, { pos: [-9, -1.5, 11], look: [0, 0, 1.5], fov: 40 }], [2, { pos: [-8, -1.3, 9.5], look: [0, 0, 1.5], fov: 40 }]]); },
  overlay(g, t, info, s) { look(g, t, { rays: true }); chip(g, 'FLIGHT 143', 540, 400, t - at(info, 'flight', 0.3), { size: 76, rot: -4, color: '#ffffff' }); chip(g, 'BOEING 767', 540, 530, t - at(info, 'boeing', 1.0), { size: 66, rot: 3 }); },
});
// s05 "at about 41,000 feet." INSERT: the altitude counter
registerShot('s05', { kind: '3d',
  init(T) { const s = highSky(T, { seed: 7 }); s.j = jet(); s.stage.add(s.j); return s; },
  draw(s, t, info) { s.update(t + 9, 10); s.j.update(t, { fan: 1 }); camMove(s.stage, t, [[0, { pos: [-6, -6, 18], look: [0, 0, 0], fov: 40 }], [info.dur, { pos: [-5, -5.5, 16], look: [0, 0, 0], fov: 40 }]]); },
  overlay(g, t, info, s) { dimScene(g, 9, 0.5); drawInsert(g, { type: 'counter', value: 41000, from: 30000, suffix: ' FT', title: 'ALTITUDE', lines: ['about'], color: '#7ad0ff' }, t - 0.05); },
});

// ---------------------------------------------------------------- the cause
// s06 "The cause: a pounds-versus-kilograms mix-up," a fuel truck, a confused driver, a balance scale: LB vs KG
registerShot('s06', { kind: '3d',
  init(T) { const s = airfield(T, { seed: 8, target: [0, 0, 0], shadowSize: 10 }); s.tr = fuelTruck(); s.tr.position.set(1.4, 0, -1); s.tr.rotation.y = -0.6; s.stage.add(s.tr);
    s.d = person(2, { outfit: 'uniform', head: 'cap', headColor: '#d8c84a', colors: { main: '#e8a03a', legs: '#3a4a6a' } }); s.d.position.set(-0.9, 0, 1.0); s.d.rotation.y = 0.35; s.stage.add(s.d); return s; },
  draw(s, t, info) { const G = gt(info, t); s.d.pose(addPose(POSE.thinking, idle(G, 4))); s.d.face({ ...EXPR.suspicious, pupil: [0.4, 0.7] }, G);
    camMove(s.stage, t, [[0, { pos: [-0.6, 2.4, 9.0], look: [0.1, 1.7, 0], fov: 40 }], [info.dur, { pos: [-0.5, 2.4, 8.0], look: [0.1, 1.75, 0], fov: 40 }]]); },
  overlay(g, t, info, s) { look(g, t); const kg = at(info, 'kilograms', 1.0); const tilt = Math.sin(t * 5) * 0.9 * clamp(t / 0.4); balance(g, 540, 330, 0.85, tilt);
    stamp(g, 'LBS vs KG', 540, 650, t - kg, { size: 84, rot: -4, color: '#2a1c15' }); fxr(g, t, s, [{ fx: 'question', on: 'd', at: 0.3, until: info.dur }]); },
});
// s07 "plus a faulty fuel gauge." the gauge goes blank; a pilot taps it: FAULTY GAUGE
registerShot('s07', { draw(g, t, info) { voidBg(g, '#2a3a5a', '#0e1426'); const f = at(info, 'faulty', 0.4), blank = t > f && Math.floor(t * 9) % 4 !== 0;
  fuelGauge(g, 540, 860, 300, blank ? 0 : 0.7, { blank, wobble: blank ? 0 : Math.sin(t * 30) * 0.3 }); const tap = Math.max(0, Math.sin(t * 14)) * 30;
  g.save(); g.translate(830, 620 + tap); g.rotate(-0.5); g.fillStyle = '#f4d4b0'; g.strokeStyle = '#2a1c15'; g.lineWidth = 8; g.beginPath(); g.roundRect(-34, -150, 68, 190, 34); g.fill(); g.stroke(); g.restore();
  stamp(g, 'FAULTY GAUGE', 540, 380, t - f, { size: 80, rot: -4 }); } });
// s08 "Both engines quit." close on an engine: the fan spins down and stops: ENGINES QUIT
registerShot('s08', { kind: '3d',
  init(T) { const s = highSky(T, { seed: 9 }); s.j = jet(); s.stage.add(s.j); return s; },
  draw(s, t, info) { const q = at(info, 'quit', 0.6); const k = 1 - ease.out(prog(t, 0.0, q + 0.25)); s.update(t + 11, 10); s.j.update(t, { fan: k });
    camMove(s.stage, t, [[0, { pos: [4.6, -0.4, 7.0], look: [2.9, -1.05, 2.6], fov: 38 }], [info.dur, { pos: [4.3, -0.5, 6.3], look: [2.9, -1.05, 2.6], fov: 38 }]]); },
  overlay(g, t, info, s) { look(g, t); const q = at(info, 'quit', 0.6); stamp(g, 'ENGINES QUIT', 540, 400, t - q, { size: 90, rot: -5 }); if (t > q + 0.3) TXTsmall(g, '...', 540, 560, 90); },
});

// ---------------------------------------------------------------- the glide
// s09 "Captain Bob Pearson glided..." cockpit: the captain grips the yoke, sweat drops
registerShot('s09', { kind: '3d',
  init(T) { return cockpit(T); },
  draw(s, t, info) { const G = gt(info, t); seatPilots(s, G, { grip: 1, delta: [{ lean: 0.1 }, { headTurn: -0.5 }] }); s.cap.face({ ...EXPR.worried, pupil: [0, 0] }, G); s.fo.face({ ...EXPR.worried, pupil: [-0.8, 0] }, G);
    s.yokes.forEach((y, i) => { y.rotation.z = Math.sin(t * 3 + i) * 0.08; });
    camMove(s.stage, t, [[0, { pos: [-0.75, 2.0, 1.9], look: [-0.9, 1.75, -0.3], fov: 44 }], [info.dur, { pos: [-0.8, 2.0, 1.6], look: [-0.9, 1.78, -0.3], fov: 44 }]]); },
  overlay(g, t, info, s) { chip(g, 'CAPTAIN', 540, 420, t - 0.1, { size: 70, rot: -3, color: '#ffffff' }); fxr(g, t, s, [{ fx: 'sweat', on: 'cap', at: 0.2, until: info.dur }]); },
});
// s10 "...glided the plane toward Gimli." the silent jet, a glider silhouette against the sun: GLIDING
registerShot('s10', { kind: '3d',
  init(T) { const s = highSky(T, { seed: 10, light: 'dusk', bg: ['#e88a4a', '#f8c87a', '#fff0c8'] }); s.j = jet(); s.stage.add(s.j); return s; },
  draw(s, t, info) { s.update(t + 13, 6); s.j.update(t, { fan: 0.02, pitch: -0.05 }); s.j.position.y = -t * 0.6;
    camMove(s.stage, t, [[0, { pos: [0, -4, -26], look: [0, 0, 0], fov: 36 }], [info.dur, { pos: [1, -4.5, -23], look: [0, -0.8, 0], fov: 36 }]]); },
  overlay(g, t, info, s) { chip(g, 'GLIDING', 540, 420, t - 0.15, { size: 84, rot: -4 }); TXTsmall(g, '(no engines)', 540, 540, 46); },
});

// ---------------------------------------------------------------- Gimli
// s11 "Gimli was a former air base..." the old airfield ahead: hangar, tower: GIMLI / FORMER AIR BASE
registerShot('s11', { kind: '3d',
  init(T) { return glideScene(T, { seed: 11 }); },
  draw(s, t, info) { glideAt(s, 9 + t, { pos: [-10, 6, 22], look: [1, -8, -40], fov: 44 }); },
  overlay(g, t, info, s) { look(g, t, { rays: true }); stamp(g, 'GIMLI', 540, 380, t - 0.05, { size: 120, rot: -5, color: '#2a1c15' }); chip(g, 'FORMER AIR BASE', 540, 530, t - at(info, 'former', 0.6), { size: 56, rot: 3, color: '#ffffff' }); },
});
// s12 "...now a racetrack." on the ground: the painted checkered strip on the runway; the jet comes in over it; "?"
registerShot('s12', { kind: '3d',
  init(T) { const s = airfield(T, { seed: 12, target: [0, 0, -40], shadowSize: 14 }); s.j = jet(); s.j.rotation.y = Math.PI; s.stage.add(s.j); return s; },
  draw(s, t, info) { s.j.position.set(0, 12 - t * 2.4, 10 - t * 9); s.j.update(t, { fan: 0.02, pitch: 0.04 }); camMove(s.stage, t, [[0, { pos: [-9, 1.6, -52], look: [0, 4, -30], fov: 46 }], [info.dur, { pos: [-8.5, 1.5, -50], look: [0, 5, -28], fov: 46 }]]); },
  overlay(g, t, info, s) { look(g, t, { rays: true }); chip(g, 'RACETRACK', 540, 420, t - at(info, 'racetrack', 0.4), { size: 84, rot: -4, color: '#ffffff' }); fxr(g, t, s, [{ fx: 'question', on: s.j.position.clone().add(V(0, 1.5, 0)), at: at(info, 'racetrack', 0.4) + 0.25, until: info.dur, scale: 1.2 }]); },
});

// ---------------------------------------------------------------- the landing (cartoon-light: sparks, a skid, dust; nobody hurt)
// s13 "The nose gear would not lock." wheels down: the mains lock, the nose gear flops: NOSE GEAR FAILED
registerShot('s13', { kind: '3d',
  init(T) { const s = airfield(T, { seed: 13, target: [0, 0, -40], shadowSize: 14 }); s.j = jet(); s.j.rotation.y = Math.PI; s.stage.add(s.j); return s; },
  draw(s, t, info) { const n = at(info, 'lock', 1.0); s.j.position.set(0, 7 - t * 1.6, -20 - t * 6); s.j.update(t, { fan: 0.02, gear: ease.out(prog(t, 0.0, 0.5)), noseFlop: ease.out(prog(t, n - 0.3, n)), pitch: 0.05 });
    s.stage.cam(rel(s.j, [-5.5, -2.6, -8]), rel(s.j, [0, -1.6, 2.5]), 44); },
  overlay(g, t, info, s) { look(g, t); stamp(g, 'NOSE GEAR FAILED', 540, 400, t - at(info, 'lock', 1.0), { size: 72, rot: -4 }); fxr(g, t, s, [{ fx: 'exclaim', on: s.j.position.clone().add(V(0, 1.2, -4.5)), at: at(info, 'lock', 1.0), until: info.dur }]); },
});
// s14 "A guardrail helped stop the plane." nose down, skidding with sparks, it slows against the low centre guardrail; dust settles: GUARDRAIL
function sparks(g, x, y, t, k) { if (k <= 0) return; g.save(); g.lineCap = 'round'; for (let i = 0; i < 14; i++) { const r = rng(i * 7 + Math.floor(t * 20)); const a = -Math.PI * (0.15 + r() * 0.5), L = (40 + r() * 90) * k; g.strokeStyle = i % 2 ? '#ffd23a' : '#ff8a2a'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L * 1.6, y + Math.sin(a) * L); g.stroke(); } g.restore(); }
registerShot('s14', { kind: '3d',
  init(T) { const s = airfield(T, { seed: 14, target: [0, 0, -60], shadowSize: 16 }); s.j = jet(); s.j.rotation.y = Math.PI; s.stage.add(s.j); return s; },
  draw(s, t, info) { const k = ease.out(clamp(t / (info.dur * 0.8))); s.j.position.set(0, 2.25, -48 - k * 22); s.j.update(t, { fan: 0, gear: 1, noseFlop: 1, pitch: -0.18 });
    s.stage.cam([17, 4.5, -60], [0, 1.5, -60 - k * 12], 46); shakeCam(s.stage, t, [{ fx: 'shake', at: 0.05, amp: 0.05, dur: info.dur * 0.7 }]); },
  overlay(g, t, info, s) { look(g, t); const k = 1 - clamp(t / (info.dur * 0.8)); const nose = anchor(s.stage, s.j.position.clone().add(V(0, -1.2, -6.2))); sparks(g, nose.x, nose.y, t, k);
    if (t > info.dur * 0.6) { const a = t - info.dur * 0.6; g.save(); g.globalAlpha = clamp(1 - a * 0.8); g.fillStyle = '#efe2c8'; g.strokeStyle = '#2a1c15'; g.lineWidth = 6; for (let j = 0; j < 7; j++) { const r = (50 + 30 * Math.sin(j * 2.3)) * ease.out(clamp(a / 0.3)); g.beginPath(); g.arc(nose.x + Math.cos(j * 0.9) * 140, nose.y - 10 + Math.sin(j * 1.7) * 40, r, 0, 7); g.fill(); g.stroke(); } g.restore(); }
    chip(g, 'GUARDRAIL', 540, 420, t - at(info, 'guardrail', 0.3), { size: 84, rot: -4, color: '#c8ccd4' }); },
});

// ---------------------------------------------------------------- everyone OK
// s15 "69 people on board." passengers stepping off onto the grass + a plain tally: 69 ON BOARD / 0 DEATHS
function parked(T, o = {}) { const s = airfield(T, { seed: o.seed || 15, target: [0, 0, -70], shadowSize: 14 }); s.j = jet(); s.j.rotation.y = Math.PI; s.j.position.set(0, 2.25, -70); s.j.update(0, { fan: 0, gear: 1, noseFlop: 1, pitch: -0.18 }); s.stage.add(s.j);
  s.ps = []; for (let i = 0; i < 6; i++) { const p = person(i); s.stage.add(p); s.ps.push(p); } return s; }
function walkOff(s, G, t, happy = 0) { s.ps.forEach((p, i) => { const k = clamp(t * 0.8 - i * 0.12); p.position.set(5 + (i % 3) * 1.3 + k * 2.5, 0, -66 - Math.floor(i / 3) * 1.6 + (i % 2) * 0.4); p.rotation.y = 0.9;
  p.pose(happy > 0 ? addPose(POSE.armsUp, idle(G, i)) : addPose(POSE.stand, { ...idle(G, i), legL: [Math.sin(G * 9 + i) * 0.4, 0], legR: [-Math.sin(G * 9 + i) * 0.4, 0] })); p.face(happy > 0 ? EXPR.happy : EXPR.worried, G); }); }
registerShot('s15', { kind: '3d',
  init(T) { return parked(T); },
  draw(s, t, info) { const G = gt(info, t); walkOff(s, G, t + 1.5); s.stage.cam([16, 3.0, -56], [6, 1.6, -68], 42); },
  overlay(g, t, info, s) { look(g, t); dimScene(g, 4, 0.35); tally(g, t - 0.05, [['ON BOARD', '69'], ['DEATHS', '0', '#2a8a3a']], { y: 860 }); },
});
// s16 "Nobody died." the passengers cheer; sparkle: 69 ON BOARD
registerShot('s16', { kind: '3d',
  init(T) { return parked(T, { seed: 16 }); },
  draw(s, t, info) { const G = gt(info, t); walkOff(s, G, 3.5, 1); s.stage.cam([13, 2.4, -58], [7.5, 1.7, -66.5], 40); },
  overlay(g, t, info, s) { look(g, t, { rays: true }); stamp(g, '69 ON BOARD', 540, 400, t - 0.05, { size: 84, rot: -4, color: '#2a8a3a' }); fxr(g, t, s, s.ps.slice(0, 3).map((p, i) => ({ fx: 'sparkle', on: p, at: 0.15 + i * 0.1, until: info.dur, color: '#ffd23a' }))); },
});

// ---------------------------------------------------------------- 25 more years
// s17 "The jet was repaired and flew 25 more years." a sticking-plaster patch on the nose, then it takes off again: +25 YEARS
registerShot('s17', { kind: '3d',
  init(T) { const s = highSky(T, { seed: 17 }); s.j = jet(); s.stage.add(s.j); const patch = new THREE.Group(); for (const r of [0.6, -0.6]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.3, 0.05), new THREE.MeshToonMaterial({ color: '#e8c89a' })); b.rotation.z = r; patch.add(b); } patch.position.set(0.95, 0.1, 4.2); patch.rotation.y = Math.PI / 2; s.j.add(patch); return s; },
  draw(s, t, info) { s.update(t + 17, 10); s.j.update(t, { fan: 1, roll: Math.sin(t * 1.4) * 0.05 }); const c = at(info, 'flew', 1.6) - 0.08;
    if (t < c) camMove(s.stage, t, [[0, { pos: [7, 1.2, 9], look: [0.5, 0.2, 3.5], fov: 38 }], [c, { pos: [6.2, 1.1, 8], look: [0.5, 0.2, 3.5], fov: 38 }]]); else camMove(s.stage, t - c, [[0, { pos: [14, 4, 14], look: [0, -0.5, 0], fov: 42 }], [2, { pos: [12, 3.5, 12], look: [0, -0.5, 0], fov: 42 }]]); },
  overlay(g, t, info, s) { look(g, t, { rays: true }); chip(g, 'REPAIRED', 540, 400, t - at(info, 'repaired', 0.5), { size: 74, rot: -4, color: '#ffffff' }); stamp(g, '+25 YEARS', 540, 540, t - at(info, '25', 1.2), { size: 90, rot: 4, color: '#2a8a3a' });
    fxr(g, t, s, [{ fx: 'sparkle', on: s.j.position.clone().add(V(0.9, 0.4, 4.2)), at: at(info, 'repaired', 0.5), color: '#ffffff' }]); },
});
// s18 "A jet with no fuel," the jet flies away into a sunset
registerShot('s18', { kind: '3d',
  init(T) { const s = highSky(T, { seed: 18, light: 'dusk', bg: ['#6a4a9a', '#e88a5a', '#ffd08a'] }); s.j = jet(); s.stage.add(s.j); return s; },
  draw(s, t, info) { s.update(t + 21, 6); s.j.update(t, { fan: 1 }); s.j.position.set(0, t * 0.5, t * 7); camMove(s.stage, t, [[0, { pos: [-3, 1.5, -16], look: [0, 0, 6], fov: 40 }], [info.dur, { pos: [-3, 1.5, -14], look: [0, 1, 14], fov: 40 }]]); },
  overlay(g, t, info, s) { g.save(); const gr = g.createRadialGradient(540, 760, 40, 540, 760, 520); gr.addColorStop(0, 'rgba(255,230,150,0.55)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, E.W, E.H); g.restore(); },
});
// s19 "...and a landing on a racetrack." the gauge again: the needle drops to E: NO FUEL
registerShot('s19', { kind: '3d',
  init(T) { return glideScene(T, { seed: 19 }); },
  draw(s, t, info) { glideAt(s, 1.2 + t * 0.5, { pos: [12, 9, 32], look: [-1, -7, -40], fov: 42 }); },
  overlay(g, t, info, s) { look(g, t, { rays: true }); dimScene(g, 5, 0.35); const lv = 0.55 * (1 - ease.inOut(prog(t, 0.2, 1.1))); fuelGauge(g, 540, 820, 260, lv, { wobble: lv < 0.02 ? Math.sin(t * 13) * 0.04 : 0 });
    stamp(g, 'NO FUEL', 540, 1260, t - 1.2, { size: 100, rot: -5 }); chip(g, 'RACETRACK LANDING', 540, 420, t - at(info, 'landing', 0.6), { size: 56, rot: 3, color: '#ffffff' }); },
});
// s20 "Subscribe for more." closer: back to frame 1's glide framing -> hard cut to s01 (loop)
registerShot('s20', { kind: '3d',
  init(T) { return glideScene(T); },
  draw(s, t, info) { const u = t - info.dur; const k = ease.inOut(clamp(t / info.dur)); glideAt(s, Math.max(0, u + 0.0), { pos: [lerp(13, F1.pos[0], k), lerp(10, F1.pos[1], k), lerp(34, F1.pos[2], k)], look: F1.look, fov: F1.fov }); },
  overlay(g, t, info, s) { look(g, t, { rays: true }); gaugeInset(g, t); },
});
