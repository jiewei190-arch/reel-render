// s07 council chamber, s10 dusk silhouettes in the square, s12 the road to the shrine at dawn.
import { registerShot, ease, prog, clamp, lerp, E } from '/engine/core.js';
import { toonStage, camMove, drift } from '/kits/toon3d/toon.js';
import { POSE, EXPR, idle, addPose, mixPose, mixExpr, walk, point, nod, WALK_STRIDE } from '/kits/toon3d/rig.js';
import { sunnySky, sunnyLook } from '/kits/toon3d/sky.js';
import { reactions } from '/kits/toon3d/react.js';
import { dimScene } from '/kits/toon3d/insert.js';
import { SETS } from '/kits/toon3d/sets.js';
import * as PR from '/kits/toon3d/props.js';
import { THREE, MP, timeOfDay, at, dancer, folk, councillor, dance, SIT_GROUND, card } from './_lib.js';

const v = new THREE.Vector3();
const SEAT = 0.65 - 0.8;   // stool seat top - 0.8

// s07 "So the city tried a cure. They hired musicians." — three councillors at the table; the middle one stands and points: music!
registerShot('s07', { kind: '3d',
  init(T) { const st = toonStage(T, { light: 'warm', fov: 38, shadowSize: 7, target: [0, 0, -1.5] }); const set = SETS.councilRoom(st);
    const cs = [councillor(1), councillor(0), councillor(2)]; cs.forEach((b, i) => { b.position.set((i - 1) * 1.5, SEAT, -2.0); st.add(b); });
    return { stage: st, set, cs, mid: cs[1] }; },
  draw(s, t, info) { const h = at(info, 'hired', 2.1), m = at(info, 'musicians', 2.35);
    const up = ease.inOut(prog(t, h - 0.45, h)); const pk = ease.out(prog(t, m - 0.2, m + 0.1));
    s.cs.forEach((b, i) => { if (i === 1) return; b.pose(addPose(POSE.sit, { ...idle(t, i + 4), ...nod(t, 0.05 * prog(t, 0.3, 1.4) * (1 - prog(t, 1.6, 1.9)), 1.4), headTurn: 0.35 * (i ? -1 : 1) * up })); b.face(mixExpr(EXPR.thinking ?? EXPR.neutral, EXPR.happy, pk), t); });
    s.mid.position.y = lerp(SEAT, 0, up); s.mid.position.z = lerp(-2.0, -1.75, up);
    s.mid.pose(mixPose(addPose(POSE.sit, { ...idle(t, 2), ...nod(t, 0.05 * prog(t, 0.3, 1.4), 1.4) }), addPose(point(POSE.stand, 'R', pk, { up: 0.55 }), idle(t, 2)), up));
    s.mid.face(mixExpr(mixExpr(EXPR.neutral, EXPR.suspicious, prog(t, 0.4, 1.0)), EXPR.grin, pk), t);
    camMove(s.stage, t, [[0, { pos: [0.2, 2.35, 6.0], look: [0, 1.75, -1.6], fov: 38 }], [info.dur, { pos: [0.1, 2.3, 5.0], look: [0, 1.9, -1.6], fov: 36 }]]); },
  overlay(g, t, info, s) { const m = at(info, 'musicians', 2.35); reactions(g, t, s, [{ fx: 'exclaim', on: 'mid', at: m - 0.05 }]); },
});

// s10 "Later accounts claim people danced until they died. Historians still argue about that."
// dusk, backlit silhouettes slowing down; one sinks to sit. No bodies, no gore. Then the DOCUMENT insert.
registerShot('s10', { kind: '3d',
  init(T) { const st = toonStage(T, { light: 'dusk', fov: 44, shadowSize: 12, target: [0, 0, -2], bg: ['#2a2050', '#b8503a', '#f5a050'], key: ['#ffb070', 2.2, [-3, 6, -12]], ambient: 1.0 });
    const set = SETS.medievalSquare(st, { stall: true });
    const ds = []; const X = [-3.6, -2.3, -1.1, 0.1, 1.3, 2.5, 3.7]; X.forEach((x, i) => { const b = i === 3 ? dancer({ silhouette: true, silhouetteColor: '#1d1420' }) : folk(i * 3 + 1, { silhouette: true, silhouetteColor: '#1d1420' }); b.position.set(x, 0, -2.2 - (i % 2) * 0.9); b.rotation.y = (i - 3) * 0.08; b.ph = i * 0.37; st.add(b); ds.push(b); });
    const sun = PR.propGroup(); const disc = new THREE.Mesh(new THREE.CircleGeometry(4, 32), new THREE.MeshBasicMaterial({ color: '#ffd28a', fog: false })); disc.position.set(-6, 4.5, -60); disc.userData.noOutline = true; st.add(disc);
    return { stage: st, set, ds }; },
  draw(s, t, info) { const sitI = 2; const slow = prog(t, 0, 3.0);
    s.ds.forEach((b, i) => { const sp = lerp(3.0, 1.1, slow) + (i % 3) * 0.1; const tired = ease.inOut(prog(t, 0.3, 3.2)) * 0.85;
      let p = dance(b.ph + t * sp / 3.0 * 1.0, { speed: 3.0, seed: i, tired });
      if (i === sitI) { const k = ease.inOut(prog(t, 1.2, 2.1)); p = mixPose(p, SIT_GROUND.pose, k); b.position.y = lerp(0, SIT_GROUND.y, k); }
      b.pose(p); });
    const d = drift(t, 0.03, 9); camMove(s.stage, t, [[0, { pos: [0.3 + d[0], 1.0 + d[1], 9.5], look: [0, 2.3, -3], fov: 46 }], [info.dur, { pos: [0.1, 1.0, 8.0], look: [0, 2.2, -3], fov: 44 }]]); },
  overlay(g, t, info) { const h = at(info, 'historians', 3.6);
    if (t >= h - 0.1) { dimScene(g, 6, 0.4 * prog(t, h - 0.1, h + 0.2)); card(g, { type: 'document', title: 'LATER ACCOUNTS', lines: ['"danced to death"', 'records then: unclear'], highlight: 1, color: '#f2c230' }, t - h + 0.1, 0.9, 0.36); } },
});

// s12 "and sent the dancers to a shrine." — dawn road; a cart of exhausted dancers rolls toward a small chapel, feet still twitching
registerShot('s12', { kind: '3d',
  init(T) { const st = toonStage(T, { light: 'dawn', fov: 40, shadowSize: 9, target: [0, 0, -4] }); const sky = sunnySky(st, { clouds: 7, seed: 5 }); timeOfDay(st, sky, 1, 'sunny', 'dawn');
    const set = SETS.countryRoad(st);
    const cart = PR.cart({ color: '#8a5a32' }); cart.scale.setScalar(1.5); cart.rotation.y = -Math.PI / 2; st.add(cart);
    const riders = [dancer(), folk(3)]; riders.forEach(b => st.add(b));
    const carter = folk(0, { seed: 140 }); carter.rotation.y = Math.PI; st.add(carter);
    return { stage: st, sky, set, cart, riders, carter, r0: riders[0], r1: riders[1] }; },
  draw(s, t, info) { s.sky.update(t);
    const z = lerp(-1.5, -4.0, t / info.dur); s.cart.position.set(0, 0, z); s.cart.rotation.z = Math.sin(t * 9) * 0.006;
    const top = 1.05 * 1.5;
    s.riders.forEach((b, i) => { b.position.set((i ? 0.36 : -0.36), top - 0.8 + Math.abs(Math.sin(t * 9 + i)) * 0.01, z + 0.55); b.rotation.y = 0;
      const tw = Math.max(0, Math.sin(t * 13 + i * 2)) * 0.25; b.pose({ ...POSE.sit, legL: [1.25, 0.14], legR: [1.25, 0.1], kneeL: 0.35 + tw, kneeR: 0.35 + Math.max(0, Math.sin(t * 11 + i)) * 0.25, armL: [0.25, 0.25, 0], armR: [0.25, 0.25, 0], headTilt: i ? 0.35 : -0.35, headNod: 0.3, side: i ? 0.1 : -0.1 });
      b.face(EXPR.asleep, t, { blink: false }); });
    s.carter.position.set(0.0, 0, z - 2.5); s.carter.pose(walk(t, { speed: 1.25, base: POSE.stand })); s.carter.pose({ ...walk(t, { speed: 1.25 }), armL: [0.3, 0.2, 0], armR: [0.3, 0.2, 0], elbowL: 0.4, elbowR: 0.4, lean: 0.2 });
    camMove(s.stage, t, [[0, { pos: [3.4, 3.0, 7.6], look: [0, 1.5, -4.0], fov: 40 }], [info.dur, { pos: [3.0, 2.9, 6.2], look: [0, 1.5, -5.5], fov: 40 }]]); },
  overlay(g, t, info, s) { reactions(g, t, s, [{ fx: 'zzz', on: 'r0', at: 0.1 }, { fx: 'zzz', on: 'r1', at: 0.5 }]); sunnyLook(g, t, { rays: false, tint: '#ffb88a', tintAmount: 0.16 }); },
});
