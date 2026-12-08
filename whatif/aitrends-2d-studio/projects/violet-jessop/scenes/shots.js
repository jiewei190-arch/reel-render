// Violet Jessop, "Miss Unsinkable": all shots. Times inside draw()/overlay() are shot-local; word cues come from timeline/words.json.
import { registerShot, ease, prog, clamp, lerp, E } from '/engine/core.js';
import { toonStage, camMove, drift } from '/kits/toon3d/toon.js';
import { POSE, EXPR, idle, addPose, mixPose, mixExpr, walk, tremble, nod, WALK_STRIDE, bean } from '/kits/toon3d/rig.js';
import * as FX from '/kits/toon3d/fx.js';
import { reactions, shakeCam, godRays } from '/kits/toon3d/react.js';
import { insertShot, dimScene, drawInsert } from '/kits/toon3d/insert.js';
import { sunnyLook } from '/kits/toon3d/sky.js';
import { THREE, SH, at, violet, passenger, PZ, withArms, atHand, betweenHands, dayStage, nightStage, hookTitle, tag, stampTitle } from './_lib.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ------------------------------------------------------------------ scene builders (one per location)
// open sea by day: three generic liners in a row (the third one white, a hospital ship)
function threeShips(T) {
  const { st, sky } = dayStage(T, { fov: 40, shadowSize: 40, target: [0, 0, -30], clouds: 9, seed: 7 });
  const sea = SH.openSea(st, { ships: [{ x: 2, z: -25, ry: 0.8, s: 0.7 }, { x: -1, z: -58, ry: 0.8, s: 0.7 }, { x: -4, z: -91, ry: 0.8, s: 0.7, hospital: true }] });
  return { stage: st, sky, sea };
}
function deck(T, o = {}) {
  const { st, sky } = dayStage(T, { fov: 34, shadowSize: 9, target: [0, 0, -0.5], clouds: 8, seed: o.seed || 3 });
  const set = SH.linerDeck(st, { hospital: o.hospital });
  const vi = violet({ nurse: o.hospital, old: o.old }); vi.position.set(0, 0, 0.3); st.add(vi);
  return { stage: st, sky, set, vi };
}

// ------------------------------------------------------------------ s01 HOOK: three liners at sea (frame 1 = hook caption)
registerShot('s01', { kind: '3d',
  init(T) { return threeShips(T); },
  draw(s, t, info) { s.sea.update(t); s.sky.update(t); s.sea.ships.forEach((sh, i) => { sh.rotation.z = Math.sin(t * 0.9 + i) * 0.006; sh.position.y = Math.sin(t * 1.1 + i * 2) * 0.08; });
    camMove(s.stage, t, [[0, { pos: [0, 30, 26], look: [-1, 0, -62], fov: 44 }], [info.dur, { pos: [0, 28, 22], look: [-1, 0, -62], fov: 43 }]], ease.sine); },
  overlay(g, t, info, s) { sunnyLook(g, t, { rays: false, tintAmount: 0.15 });
    // numbered markers over each ship on "three"
    const k0 = at(info, 'three', 1.0); s.sea.ships.forEach((sh, i) => { const k = ease.outBack(clamp((t - k0 - i * 0.18) / 0.3)); if (k <= 0) return; const p = V(sh.position.x, 8.6, sh.position.z).project(s.stage.camera); const x = (p.x + 1) / 2 * E.W, y = (1 - p.y) / 2 * E.H;
      g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#f2c230'; g.strokeStyle = '#2a1c15'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); g.stroke(); g.font = '900 60px "Nunito"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a1c15'; g.fillText(String(i + 1), 0, 3); g.restore(); });
    hookTitle(g, t, ['3 DISASTERS.', '1 SURVIVOR.'], { y: 0.2, alpha: 1 - prog(t, info.dur - 0.25, info.dur) }); },
});

// s02 "She walked away from all of them." — on deck, slow push from the sea to Violet holding a tea tray, deadpan
registerShot('s02', { kind: '3d',
  init(T) { const s = deck(T); s.tray = SH.teaTray(); s.stage.add(s.tray); return s; },
  draw(s, t, info) { s.set.update(t); s.sky.update(t);
    s.vi.pose(addPose(withArms(POSE.stand, PZ.trayL), idle(t, 4))); atHand(s.vi, s.tray, 'L', [0.06, 0.07, 0.08]); s.vi.face({ ...EXPR.deadpan, pupil: [0, 0] }, t);
    camMove(s.stage, t, [[0, { pos: [-2.6, 3.0, 9.0], look: [-1.0, 2.2, -4], fov: 40 }], [info.dur, { pos: [0.1, 2.15, 5.0], look: [0, 1.75, 0], fov: 34 }]], ease.inOut); },
  overlay(g, t) { sunnyLook(g, t, { rays: false, tintAmount: 0.15 }); },
});
// s03 (beat) — close-up, one slow blink straight down the lens
registerShot('s03', { kind: '3d',
  init(T) { const s = deck(T); s.tray = SH.teaTray(); s.stage.add(s.tray); return s; },
  draw(s, t, info) { s.set.update(t + 2); s.vi.pose(addPose(withArms(POSE.stand, PZ.trayL), idle(t + 2, 4)));
    atHand(s.vi, s.tray, 'L', [0.06, 0.07, 0.08]); const bl = Math.sin(Math.PI * prog(t, 0.18, 0.5));
    s.vi.face({ ...EXPR.deadpan, lid: lerp(0.45, 1, bl), pupil: [0, 0.02] }, null);
    s.stage.cam([0, 2.05, 3.7], [0, 1.95, 0.3], 30 - t * 1.0); },
  overlay(g, t) { sunnyLook(g, t, { rays: false, tintAmount: 0.12 }); },
});

// s04 "Violet Jessop worked at sea as a stewardess." — the cabin corridor: she walks toward camera with towels, nods to passengers
registerShot('s04', { kind: '3d',
  init(T) { const st = toonStage(T, { light: 'warm', fov: 46, shadowSize: 7, target: [0, 0, -2], key: ['#fff1d8', 1.6, [-2, 10, 4]], fill: ['#ffe8c8', 0.55, [2, 4, 6]] });
    const set = SH.linerCabin(st); const vi = violet(); st.add(vi); const tw = SH.towelStack(); st.add(tw);
    const p1 = passenger(0); p1.position.set(-1.35, 0, -3.2); p1.rotation.y = 0.9; const p2 = passenger(1); p2.position.set(1.35, 0, -0.9); p2.rotation.y = -0.9; st.add(p1, p2);
    return { stage: st, set, vi, tw, p1, p2 }; },
  draw(s, t, info) { const z = -5.6 + t * 1.6 * WALK_STRIDE * 0.9; s.vi.position.set(0, 0, z);
    const passing = (pz) => Math.exp(-((z - pz) ** 2) / 0.8);
    const turn = -0.55 * passing(-3.2) + 0.55 * passing(-0.9), nd = 0.22 * Math.max(passing(-3.2), passing(-0.9));
    const w = walk(t, { speed: 1.6, amp: 0.8 }); s.vi.pose({ ...w, ...POSE.holdFront, armL: [0.95, 0.2, 0.4], armR: [0.95, 0.2, 0.4], elbowL: 1.2, elbowR: 1.2, headTurn: turn, headNod: nd * 0.6 });
    betweenHands(s.vi, s.tw, [0, 0.02, 0.06]); s.vi.face({ ...EXPR.neutral, lower: 0.2 + nd, mouth: nd > 0.1 ? 'smile' : 'line', pupil: [turn * 1.4, 0] }, t);
    s.p1.pose(addPose(POSE.relaxed, idle(t, 2))); s.p1.face(EXPR.neutral, t); s.p2.pose(addPose(POSE.handsHips, idle(t, 5))); s.p2.face(EXPR.happy, t);
    s.stage.cam([0.5, 2.05, z + 5.0], [0, 1.65, z - 0.5], 46); },
});

// s05 "1911." — SHIP 1 timeline card over the sea
const oneLiner = { init(T) { const { st, sky } = dayStage(T, { fov: 36, shadowSize: 30, target: [0, 0, 0], seed: 9 }); const sea = SH.openSea(st, { ships: [{ x: 0, z: 0, ry: 0 }] }); return { stage: st, sky, sea }; },
  draw(s, t) { s.sea.update(t); s.sky.update(t); camMove(s.stage, t, [[0, { pos: [8, 6, 52], look: [0, 4, 0], fov: 40 }], [2, { pos: [4, 6, 48], look: [0, 4, 0], fov: 40 }]]); } };
insertShot('s05', { scene: oneLiner, insert: { type: 'bigtext', kicker: 'SHIP 1 · 1911', title: 'OLYMPIC', lines: ['collision', 'no deaths'] } });

// s06 "Her ship, the Olympic, collides with a warship." — a grey warship's bow bumps the liner's side
registerShot('s06', { kind: '3d',
  init(T) { const { st, sky } = dayStage(T, { fov: 40, shadowSize: 30, target: [-6, 0, 8], seed: 9 });
    const sea = SH.openSea(st, { ships: [{ x: 0, z: 0, ry: 0 }] }); const war = SH.liner({ warship: true, len: 30, fb: 3.4 }); war.rotation.y = Math.PI / 2; st.add(war);
    const splash = FX.smoke({ size: 1.2, rise: 0.6, count: 10, seed: 21, life: 1.6, spread: 2.0, color: '#ffffff' }); st.add(splash);
    return { stage: st, sky, sea, war, splash }; },
  draw(s, t, info) { s.sea.update(t); s.sky.update(t); const hit = at(info, 'collides', 1.35);
    const zc = 2.3 + 15 - 0.4; const z = t < hit ? lerp(zc + 14, zc, ease.out(prog(t, 0, hit))) : zc + 0.9 * ease.out(prog(t, hit, hit + 1.2));
    s.war.position.set(-9, 0, z); const rock = t > hit ? Math.sin((t - hit) * 7) * Math.exp(-(t - hit) * 2) : 0; s.sea.ships[0].rotation.x = rock * 0.03; s.war.rotation.z = rock * 0.02;
    s.splash.position.set(-9, 0.6, 2.6); s.splash.visible = t > hit; s.splash.update(t - hit + 0.2);
    const FXL = [{ fx: 'shake', at: hit, amp: 0.5, dur: 0.6 }];
    camMove(s.stage, t, [[0, { pos: [26, 12, 46], look: [-6, 3, 6], fov: 42 }], [info.dur, { pos: [22, 11, 40], look: [-7, 3, 6], fov: 40 }]]); shakeCam(s.stage, t, FXL); },
  overlay(g, t, info) { sunnyLook(g, t, { rays: false, tintAmount: 0.15 }); const hit = at(info, 'collides', 1.35); if (t > hit && t < hit + 0.25) { g.fillStyle = `rgba(255,255,255,${0.5 * (1 - (t - hit) / 0.25)})`; g.fillRect(0, 0, E.W, E.H); } },
});

// s07 "She's fine." — on deck the passengers wobble; Violet calmly keeps pouring tea
registerShot('s07', { kind: '3d',
  init(T) { const s = deck(T); s.vi.position.set(0.3, 0, 0.2); s.tray = SH.teaTray(); s.stage.add(s.tray); s.pot = s.tray.pot; s.tray.remove(s.pot); s.stage.add(s.pot);
    s.p1 = passenger(2); s.p1.position.set(-1.15, 0, -1.3); s.p1.rotation.y = 0.4; s.p2 = passenger(1, { seed: 77 }); s.p2.position.set(1.45, 0, -1.5); s.p2.rotation.y = -0.4; s.stage.add(s.p1, s.p2);
    s.stream = SH.lantern(); s.stream.visible = false; return s; },
  draw(s, t, info) { s.set.update(t); s.sky.update(t);
    const pp = withArms(withArms(POSE.stand, PZ.trayL), { armR: [0.95, 0.3, 0.2], elbowR: 0.7 }); s.vi.pose(addPose(pp, idle(t, 4)));
    atHand(s.vi, s.tray, 'L', [0.06, 0.07, 0.08]); atHand(s.vi, s.pot, 'R', [0.02, -0.06, 0.06]); s.pot.rotation.z = -0.55 - 0.1 * Math.sin(t * 2);
    s.vi.face({ ...EXPR.deadpan, pupil: [0, -0.35], lid: 0.55 }, t);
    const w = Math.exp(-t * 0.6);
    s.p1.pose(addPose(POSE.panic, tremble(t, 3 * w + 0.6))); s.p1.face(EXPR.panic, t); s.p2.pose(addPose(POSE.armsUp, tremble(t + 1, 3 * w + 0.6))); s.p2.face(EXPR.shocked, t);
    const d = drift(t, 0.03, 4); s.stage.cam([0.3 + d[0] + Math.sin(t * 40) * 0.03 * w, 2.3 + d[1], 7.6], [0.2, 1.5, -0.5], 42); },
  overlay(g, t, info, s) { sunnyLook(g, t, { rays: false, tintAmount: 0.15 }); reactions(g, t, s, [{ fx: 'sweat', on: 'p1', at: 0.05 }, { fx: 'exclaim', on: 'p2', at: 0.1, until: 1.0 }]); },
});

// s08 "1912. She moves to the Olympic's brand-new sister ship." — up the gangplank with a suitcase
const dockScene = { init(T) { const { st, sky } = dayStage(T, { fov: 44, shadowSize: 9, target: [0, 1, -2], seed: 12, fog: [60, 400, '#d6e6f2'] });
    const set = SH.dockside(st); const vi = violet(); vi.rotation.y = Math.PI / 2; st.add(vi); const sc = SH.suitcase(); vi.hold('R', sc); sc.position.set(0, -0.02, 0.0);
    const p = passenger(3); p.position.set(-6.2, 0, 1.2); p.rotation.y = 0.6; st.add(p); return { stage: st, sky, set, vi, sc, p }; },
  place(s, t) { // walk: quay (x = -5.4) -> plank start -> up the plank
    const sp = 1.7 * WALK_STRIDE * 0.95, d = Math.max(0, t) * sp, A = s.set.plankStart, B = s.set.plankTop; const x0 = -5.4, flat = A.x - x0; let pos;
    if (d < flat) pos = V(x0 + d, 0, A.z); else { const u = Math.min(1, (d - flat) / A.distanceTo(B)); pos = A.clone().lerp(B, u); pos.y += 0.06; }
    s.vi.position.copy(pos); const w = walk(t, { speed: 1.7, amp: 0.9 }); w.armR = [0.1, 0.1, 0]; w.elbowR = 0.1; w.lean = d > flat ? 0.12 : 0.02; s.vi.pose(w);
    s.sc.rotation.z = Math.sin(t * 1.7 * Math.PI * 2) * 0.12; s.vi.face(EXPR.happy, t); s.p.pose(addPose(POSE.relaxed, idle(t))); s.p.face(EXPR.neutral, t); return pos; },
  draw(s, t, info) { s.set.update(t); s.sky.update(t); const pos = dockScene.place(s, t);
    s.stage.cam([pos.x * 0.6 + 0.4, 2.6 + pos.y * 0.5, 10.5], [pos.x * 0.75, 2.0 + pos.y * 0.7, -3.4], 44); } };
registerShot('s08', { kind: '3d', init: dockScene.init, draw: dockScene.draw,
  overlay(g, t, info) { sunnyLook(g, t, { rays: false, tintAmount: 0.15 }); const k = prog(t, at(info, '1912', 0.15) - 0.05, at(info, '1912', 0.15) + 0.25) * (1 - prog(t, 1.6, 1.9)); tag(g, '1912', k, 0.13); } });
// s09 "The Titanic." — big-text insert while she reaches the door
insertShot('s09', { scene: { init: dockScene.init, draw(s, t, info) { dockScene.draw(s, t + 3.95, info); } }, insert: { type: 'bigtext', kicker: '1912', title: 'TITANIC' }, dim: 0.45 });

// s10 "It sinks." — night: the liner tilts by the bow beyond an iceberg; a lifeboat rows clear. Silhouettes only.
registerShot('s10', { kind: '3d',
  init(T) { const st = nightStage(T, { fov: 40, shadowSize: 30, target: [0, 0, -20] });
    const sea = SH.openSea(st, { night: true, ships: [{ x: 4, z: -40, ry: 0.12, night: true }] }); const ice = SH.iceberg({ s: 7, seed: 5, color: '#cfe0f0' }); ice.position.set(-7, -1, -16); ice.scale.setScalar(4); st.add(ice);
    const lb = SH.lifeboat({ len: 3.4 }); lb.position.set(-3, -0.25, 6); lb.rotation.y = 0.4; st.add(lb); const lt = SH.lantern(); lt.position.set(-2.2, 0.6, 6.3); st.add(lt);
    const mist = { update() {} };
    const rowers = [0, 1].map(i => { const b = bean({ silhouette: true, seed: 90 + i, shadowBlob: false }); b.position.set(-3.6 + i * 1.2, -0.25 + 0.53 + 0.05, 6.1 - i * 0.4); b.rotation.y = 0.4; b.pose(POSE.sit); st.add(b); return b; });
    return { stage: st, sea, ice, lb, mist, lt, rowers }; },
  draw(s, t, info) { s.sea.update(t); s.mist.update(t + 4); const sh = s.sea.ships[0]; sh.rotation.z = -0.06 - t * 0.04; sh.position.y = -0.3 - t * 0.5;
    s.lb.position.y = -0.25 + Math.sin(t * 1.6) * 0.05;
    camMove(s.stage, t, [[0, { pos: [2, 3.0, 22], look: [2, 4.5, -30], fov: 42 }], [info.dur, { pos: [1.5, 2.8, 19.5], look: [2, 4.2, -30], fov: 41 }]]); },
});
// s11 "She survives in a lifeboat." — close in the lifeboat: blanket, lantern; worried -> relieved exhale
registerShot('s11', { kind: '3d',
  init(T) { const st = nightStage(T, { fov: 34, shadowSize: 5, target: [0, 0, 0] }); const sea = SH.ocean({ night: true, rep: 60 }); st.add(sea);
    const lb = SH.lifeboat({ len: 4.0 }); lb.position.set(0, -0.3, 0); st.add(lb);
    const vi = violet({ blanket: true }); vi.position.set(0.3, -0.3 + 0.53 - 0.82 + 0.05, 0.1); vi.rotation.y = 0.1; st.add(vi);
    const others = [0, 1, 2].map(i => { const b = bean({ silhouette: true, seed: 95 + i, shadowBlob: false, hair: ['bun', 'bowl', 'long'][i] }); b.position.set([-1.1, 1.3, -0.4][i], -0.3 + 0.53 - 0.82 + 0.05, [-0.2, -0.3, -0.45][i]); b.rotation.y = [0.3, -0.4, 0.1][i]; b.pose(POSE.sit); st.add(b); return b; });
    const lt = SH.lantern(); lt.position.set(-0.6, 0.35, 0.5); st.add(lt); const key = new THREE.PointLight(new THREE.Color('#ffb860'), 6, 6, 1.6); key.position.set(-0.6, 1.1, 0.9); st.add(key);
    const mist = { update() {} };
    return { stage: st, sea, lb, vi, others, lt, mist }; },
  draw(s, t, info) { s.sea.update(t); s.mist.update(t + 3); const bob = Math.sin(t * 1.5) * 0.04; s.lb.position.y = -0.3 + bob;
    const rel = ease.inOut(prog(t, at(info, 'lifeboat', 1.0) - 0.1, at(info, 'lifeboat', 1.0) + 0.6));
    s.vi.position.y = -0.3 + 0.53 - 0.82 + 0.05 + bob; s.others.forEach(b => { b.position.y = -0.3 + 0.53 - 0.82 + 0.05 + bob; });
    s.vi.pose(addPose(withArms(POSE.sit, { armL: [0.7, 0.1, 0.6], elbowL: 1.6, armR: [0.7, 0.1, 0.6], elbowR: 1.6 }), { shrugY: 0.04 * (1 - rel) + 0.03 * Math.sin(Math.PI * rel), headNod: -0.05 * rel, ...tremble(t, 1 - rel) }));
    s.vi.face(mixExpr({ ...EXPR.worried, pupil: [0.4, 0.1] }, { ...EXPR.deadpan, lid: 0.62, mouth: 'o', mouthW: 0.7 }, rel), t);
    s.stage.cam([0.5, 2.1, 5.4 - t * 0.15], [0.2, 1.2, 0], 36); },
  overlay(g, t, info, s) { reactions(g, t, s, [{ fx: 'sweat', on: 'vi', at: 0.1, until: at(info, 'lifeboat', 1.0) }]); },
});

// s12 "1916. World War One." — a white hospital ship at sea (red cross on a flag only)
registerShot('s12', { kind: '3d',
  init(T) { const { st, sky } = dayStage(T, { fov: 38, shadowSize: 30, seed: 14 }); const sea = SH.openSea(st, { ships: [{ x: 0, z: 0, ry: -0.18, hospital: true }] });
    const fl = SH.flag({ w: 3.0, h: 2.0, pole: 4.5 }); fl.position.set(-19, 4.2, 0); sea.ships[0].add(fl); return { stage: st, sky, sea, fl }; },
  draw(s, t, info) { s.sea.update(t); s.sky.update(t); s.fl.update(t); s.sea.ships[0].position.y = Math.sin(t * 1.1) * 0.08;
    camMove(s.stage, t, [[0, { pos: [-30, 8, 44], look: [-4, 5, 0], fov: 42 }], [info.dur, { pos: [-24, 7, 38], look: [-5, 5, 0], fov: 40 }]]); },
  overlay(g, t, info) { sunnyLook(g, t, { rays: { from: [E.W * 0.05, -E.H * 0.05] }, tintAmount: 0.15 }); const k = prog(t, 0.0, 0.25); tag(g, '1916', k, 0.13); const k2 = prog(t, at(info, 'World', 1.3) - 0.05, at(info, 'World', 1.3) + 0.25); tag(g, 'WORLD WAR ONE', k2, 0.2, 50); },
});
// s13 "She's a nurse on the third sister," — hospital-ship deck: Violet in a nurse veil folds bandages
const nurseDeck = { init(T) { const s = deck(T, { hospital: true, seed: 6 }); s.vi.position.set(0.9, 0, -0.85); s.bd = SH.bandages(); s.stage.add(s.bd); return s; },
  draw(s, t) { s.set.update(t); s.sky.update(t); const f = Math.sin(t * 4);
    s.vi.pose(addPose(withArms(POSE.stand, { armL: [0.9, 0.25, 0.3], elbowL: 0.9 + 0.25 * f, armR: [0.9, 0.25, 0.3], elbowR: 0.9 - 0.25 * f, headNod: 0.28 }), idle(t, 3)));
    betweenHands(s.vi, s.bd, [0, -0.02, 0.06]); s.bd.rotation.y = f * 0.2; s.vi.face({ ...EXPR.neutral, lid: 0.5, pupil: [0, -0.6] }, t);
    camMove(s.stage, t, [[0, { pos: [2.2, 2.4, 5.0], look: [0.8, 1.6, -1.2], fov: 36 }], [2.5, { pos: [1.7, 2.3, 4.2], look: [0.8, 1.7, -1.0], fov: 34 }]]); } };
registerShot('s13', { kind: '3d', init: nurseDeck.init, draw: nurseDeck.draw, overlay(g, t) { sunnyLook(g, t, { rays: false, tintAmount: 0.15 }); } });
// s14 "the Britannic." — big-text insert
insertShot('s14', { scene: { init: nurseDeck.init, draw(s, t, info) { nurseDeck.draw(s, t + 1.76, info); } }, insert: { type: 'bigtext', kicker: '1916', title: 'BRITANNIC' }, dim: 0.45 });

// s15 "It hits a mine." — underwater blue, the hull passes over a mine: flash, boom
registerShot('s15', { kind: '3d',
  init(T) { const st = toonStage(T, { light: 'day', fov: 44, shadowSize: 12, target: [0, 0, 0], bg: ['#0d4a78', '#0a3458', '#061c34'], fog: [6, 40, '#0b3a62'], key: ['#bfe6ff', 1.4, [0, 12, 4]], fill: ['#4aa0d8', 0.6, [4, 2, 6]] });
    const mn = SH.mine({ r: 0.9 }); mn.position.set(0, 0, -2); st.add(mn);
    const hull = new THREE.Mesh(new THREE.BoxGeometry(60, 6, 9), new THREE.MeshBasicMaterial({ color: '#0a1420' })); hull.position.set(0, 6.0, -4); st.add(hull);
    const sm = FX.smoke({ size: 1.6, rise: 1.2, count: 14, seed: 33, life: 1.6, spread: 1.6, color: '#d8eef8' }); sm.position.set(0, 1.2, -2); st.add(sm);
    return { stage: st, mn, hull, sm }; },
  draw(s, t, info) { const hit = at(info, 'mine', 0.56); s.hull.position.x = 30 - t * 9; s.mn.position.y = Math.sin(t * 1.2) * 0.1; s.mn.visible = t < hit + 0.05;
    s.sm.visible = t > hit; s.sm.update(t - hit + 0.05);
    s.stage.cam([0.4, 0.4, 7.5 - t * 0.6], [0, 1.6, -2], 44); shakeCam(s.stage, t, [{ fx: 'shake', at: hit, amp: 0.35, dur: 0.6 }]); },
  overlay(g, t, info, s) { godRays(g, t, { from: [E.W * 0.6, -E.H * 0.1], color: '#bfe8ff', strength: 0.6 }); const hit = at(info, 'mine', 0.56);
    if (t > hit) { const k = Math.max(0, 1 - (t - hit) / 0.35); g.fillStyle = `rgba(255,250,235,${k})`; g.fillRect(0, 0, E.W, E.H); } },
});

// s16 "Her lifeboat drifts toward the propellers, so she jumps." — huge screws turning in the foreground, the boat drifts in; she leaps
registerShot('s16', { kind: '3d',
  init(T) { const { st, sky } = dayStage(T, { fov: 44, shadowSize: 14, target: [0, 0, -6], seed: 21, fog: [40, 300, '#c8d8e4'] });
    const sea = SH.ocean({ rep: 50 }); st.add(sea);
    const props = [-1, 1].map(sx => { const p = SH.propeller({ r: 1.5 }); p.position.set(sx * 1.85, 0.55, 3.2); p.rotation.y = Math.PI; st.add(p); return p; });
    const stern = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 8), new THREE.MeshToonMaterial({ color: '#3a3840' })); stern.position.set(0, 5.4, 6.5); st.add(stern);
    const lb = SH.lifeboat({ len: 3.6 }); lb.rotation.y = 0.25; st.add(lb);
    const vi = violet({ nurse: true }); st.add(vi); const pax = [0, 1].map(i => { const b = passenger(i + 2, { seed: 120 + i }); b.pose(POSE.sit); st.add(b); return b; });
    const splash = FX.smoke({ size: 0.9, rise: 0.8, count: 12, seed: 41, life: 1.2, spread: 1.2, color: '#ffffff' }); st.add(splash);
    return { stage: st, sky, sea, props, stern, lb, vi, pax, splash }; },
  draw(s, t, info) { s.sea.update(t); s.sky.update(t); s.props.forEach((p, i) => p.spin((i ? -1 : 1) * t * 2.2));
    const jt = at(info, 'jumps', 2.79), shock = at(info, 'propellers', 1.75);
    const bz = -9 + t * 1.6, bob = Math.sin(t * 1.7) * 0.05; s.lb.position.set(0.6, -0.28 + bob, bz);
    const seat = (dx, dz) => V(0.6 + dx * Math.cos(0.25) + dz * Math.sin(0.25), -0.28 + bob + 0.53 - 0.82 + 0.05, bz - dx * Math.sin(0.25) + dz * Math.cos(0.25));
    s.pax[0].position.copy(seat(-1.0, 0)); s.pax[1].position.copy(seat(1.05, 0)); s.pax.forEach((b, i) => { b.rotation.y = 0.25; b.face(t > shock ? EXPR.panic : EXPR.worried, t); b.pose(addPose(POSE.sit, t > shock ? tremble(t + i, 2) : {})); });
    const sp = seat(0, 0); const u = prog(t, jt - 0.1, jt + 0.4);
    if (t < jt - 0.1) { s.vi.position.copy(sp); s.vi.rotation.y = 0.25; s.vi.pose(addPose(POSE.sit, t > shock ? { headTurn: -0.1 } : {})); s.vi.face(t > shock ? { ...EXPR.shocked, pupil: [0, 0.1] } : EXPR.worried, t); }
    else { s.vi.position.set(sp.x + 1.6 * u, sp.y + 0.82 + Math.sin(Math.PI * u) * 1.3 - u * 1.4, sp.z + 0.8 * u); s.vi.rotation.y = 0.25 - 0.9 * u; s.vi.pose(mixPose(POSE.sit, POSE.armsUp, ease.out(prog(t, jt - 0.1, jt + 0.1)))); s.vi.face(EXPR.panic, t); }
    s.splash.position.set(sp.x + 1.6, 0.2, sp.z + 0.8); s.splash.visible = t > jt + 0.32; s.splash.update(t - jt - 0.3);
    camMove(s.stage, t, [[0, { pos: [0.3, 1.5, 9.8], look: [0.4, 1.0, -5], fov: 44 }], [info.dur, { pos: [0.4, 1.5, 9.0], look: [0.6, 0.9, -5], fov: 42 }]]); },
  overlay(g, t, info, s) { sunnyLook(g, t, { rays: false, tintAmount: 0.12 }); reactions(g, t, s, [{ fx: 'exclaim', on: 'vi', at: at(info, 'propellers', 1.75), until: at(info, 'jumps', 2.79) - 0.1 }]); },
});

// s17 "She hits her head... and survives. Again." — bobbing up in calm water, holding her head, dizzy; then a deadpan look
registerShot('s17', { kind: '3d',
  init(T) { const { st, sky } = dayStage(T, { fov: 32, shadowSize: 6, target: [0, 0, 0], seed: 23 }); const sea = SH.ocean({ rep: 80 }); st.add(sea);
    const vi = violet({ nurse: true }); st.add(vi); const ring = SH.foam(1.1, 0.7); st.add(ring); const ring2 = SH.foam(1.8, 0.4); st.add(ring2);
    const lb = SH.lifeboat({ len: 3.6 }); lb.position.set(-3.2, -0.28, -5.5); lb.rotation.y = 0.6; st.add(lb);
    const splash = FX.smoke({ size: 0.9, rise: 0.7, count: 12, seed: 43, life: 1.0, spread: 1.0, color: '#ffffff' }); splash.position.set(0, 0.2, 0); st.add(splash);
    return { stage: st, sky, sea, vi, ring, ring2, lb, splash }; },
  draw(s, t, info) { s.sea.update(t); s.sky.update(t); const surv = at(info, 'survives', 2.05), ag = at(info, 'Again', 3.29);
    const up = ease.outBack(prog(t, 0.0, 0.5)); s.vi.position.set(0, lerp(-2.6, -1.18, up) + Math.sin(t * 2) * 0.05, 0); s.lb.position.y = -0.28 + Math.sin(t * 1.4) * 0.05;
    s.ring.scale.setScalar(1 + t * 0.3); s.ring.material.opacity = 0.7 * Math.max(0.25, 1 - t * 0.4); s.ring2.scale.setScalar(1 + t * 0.5); s.ring2.material.opacity = 0.4 * Math.max(0, 1 - t * 0.35);
    s.splash.visible = t < 1.0; s.splash.update(t + 0.1);
    const hold = 1 - ease.inOut(prog(t, surv - 0.1, surv + 0.4)); const dz = Math.sin(t * 5) * 0.12 * hold;
    s.vi.pose(addPose(mixPose(withArms(POSE.stand, { armL: [0.6, 0.9, 0], elbowL: 0.6, armR: [0.6, 0.9, 0], elbowR: 0.6 }), withArms(POSE.stand, PZ.holdHead), hold), { headTilt: dz, side: dz * 0.4 }));
    s.vi.face(t < ag ? mixExpr({ ...EXPR.worried, lid: 0.35, mouth: 'wavy', pupil: [Math.sin(t * 6) * 0.5, Math.cos(t * 6) * 0.3] }, { ...EXPR.deadpan, lid: 0.5 }, 1 - hold) : { ...EXPR.deadpan, lid: 0.52, pupil: [0, 0] }, t);
    const ag2 = ease.inOut(prog(t, ag - 0.1, ag + 0.4));
    camMove(s.stage, t, [[0, { pos: [0.6, 1.0, 6.2], look: [0, 0.9, 0], fov: 34 }], [info.dur, { pos: [0.3, 1.0, 5.0], look: [0, 1.0, 0], fov: 32 }]]); s.stage.camera.fov = lerp(s.stage.camera.fov, 26, ag2); s.stage.camera.updateProjectionMatrix(); },
  overlay(g, t, info, s) { sunnyLook(g, t, { rays: false, tintAmount: 0.12 }); const surv = at(info, 'survives', 2.05); reactions(g, t, s, [{ fx: 'stars', on: 'vi', at: at(info, 'hits', 0.56), until: surv }]); },
});

// s18 "Her nickname? Miss Unsinkable." — studio black, a spotlight; Violet salutes, deadpan; stamped title
registerShot('s18', { kind: '3d',
  init(T) { const st = toonStage(T, { light: 'warm', fov: 32, shadowSize: 4, target: [0, 0, 0], bg: ['#0c0a12', '#16121e', '#0c0a12'], key: ['#fff1dc', 2.2, [-2, 10, 6]], fill: ['#c8b8ff', 0.25, [6, 3, 6]], ambient: 0.6 });
    const fl = new THREE.Mesh(new THREE.CircleGeometry(40, 40), new THREE.MeshToonMaterial({ color: '#1a1622' })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; st.add(fl);
    const pool = FX.glow(4.5, '#ffe6b8', 0.35); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.02; st.add(pool);
    const vi = violet({ nurse: false }); st.add(vi); return { stage: st, vi }; },
  draw(s, t, info) { const m = at(info, 'Miss', 1.09); const k = ease.outBack(prog(t, m - 0.15, m + 0.2));
    s.vi.pose(addPose(mixPose(POSE.attention, withArms(POSE.attention, PZ.salute), k), idle(t, 2, 0.5))); s.vi.face({ ...EXPR.deadpan, pupil: [0, 0], lid: 0.5 }, t);
    camMove(s.stage, t, [[0, { pos: [0, 1.75, 7.8], look: [0, 1.45, 0], fov: 32 }], [info.dur, { pos: [0, 1.75, 6.9], look: [0, 1.5, 0], fov: 31 }]]); },
  overlay(g, t, info, s) { const m = at(info, 'Miss', 1.09); stampTitle(g, t - m, ['MISS', 'UNSINKABLE'], { y: 0.2, size: 140 }); reactions(g, t, s, [{ fx: 'sparkle', on: 'vi', at: m + 0.1, scale: 1.4 }]); },
});

// s19 "And she went back to sea. For decades." — years later (grey hair), sunny deck, tea tray, a wave, god rays
registerShot('s19', { kind: '3d',
  init(T) { const s = deck(T, { old: true, seed: 25 }); s.tray = SH.teaTray(); s.stage.add(s.tray); s.p1 = passenger(4); s.p1.position.set(-3.0, 0, 1.6); s.p1.rotation.y = 0.8; s.stage.add(s.p1); return s; },
  draw(s, t, info) { s.set.update(t); s.sky.update(t); const wv = at(info, 'decades', 1.95) - 0.6; const stop = Math.min(t, wv);
    s.vi.position.set(-1.6 + stop * 1.05, 0, 0.6); s.vi.rotation.y = t < wv ? Math.PI / 2 - 0.3 : lerp(Math.PI / 2 - 0.3, 0.15, ease.inOut(prog(t, wv, wv + 0.4)));
    const w = t < wv ? walk(t, { speed: 1.4, amp: 0.7 }) : addPose(POSE.stand, idle(t, 3)); const wave = t > wv + 0.2 ? PZ.wave(t) : {};
    s.vi.pose({ ...w, ...PZ.trayL, ...wave }); atHand(s.vi, s.tray, 'L', [0.06, 0.07, 0.08]); s.vi.face(t > wv ? { ...EXPR.happy, pupil: [0, 0] } : EXPR.happy, t);
    s.p1.pose(addPose(POSE.relaxed, idle(t, 6))); s.p1.face(EXPR.happy, t);
    camMove(s.stage, t, [[0, { pos: [-0.8, 2.3, 7.4], look: [-0.6, 1.7, -0.5], fov: 38 }], [info.dur, { pos: [0.6, 2.2, 6.2], look: [0.6, 1.75, 0], fov: 36 }]]); },
  overlay(g, t, info) { sunnyLook(g, t, { rays: { from: [-0.05 * E.W, -0.06 * E.H], strength: 0.9 }, tintAmount: 0.2 }); tag(g, 'YEARS LATER', prog(t, 0.05, 0.35), 0.13, 50); },
});
