// Stable shots: s03 (Frank the stable hand), s04 (STABLE HAND card), s14 (dusk: his folded silks on the bench)
import { registerShot, ease, prog, clamp, lerp, E, alpha } from '/engine/core.js';
import { toonStage, camMove } from '/kits/toon3d/toon.js';
import { POSE, EXPR, addPose, mixPose, idle, walk, WALK_STRIDE } from '/kits/toon3d/rig.js';
import * as PR from '/kits/toon3d/props.js';
import { SETS } from '/kits/toon3d/sets.js';
import { insertShot } from '/kits/toon3d/insert.js';
import { frankWork, trainer, sweetKiss, SILK } from './_lib.js';

const barn = {
  init(T) { const st = toonStage(T, { light: 'warm', fov: 42, shadowSize: 8, target: [-1, 0, -1] }); const set = SETS.stable(st, {});
    const f = frankWork(); f.position.set(-1.4, 0, 0.9); f.rotation.y = 0.55; st.add(f); const sh = PR.shovel(); st.add(sh);
    const h = sweetKiss({ saddle: false, scale: 1.0 }); h.position.set(0, 0, -4.25); st.add(h);
    const tr = [trainer(0), trainer(1)]; tr.forEach(x => { x.rotation.y = Math.PI / 2; st.add(x); });
    return { stage: st, set, f, sh, h, tr, v1: new f.position.constructor(), v2: new f.position.constructor() }; },
  draw(s, t, info) { s.set.update(t); const u = t * 0.9 * Math.PI * 2, k = 0.5 + 0.5 * Math.sin(u);
    const scoop = { ...POSE.shovel, lean: 0.55, armL: [0.6, 0.05, 0.3], armR: [0.3, 0.1, 0.4], elbowL: 0.5, elbowR: 0.6, kneeL: 0.45, kneeR: 0.2 };
    const lift = { ...POSE.shovel, lean: 0.05, armL: [1.25, 0.05, 0.3], armR: [0.95, 0.1, 0.4], elbowL: 0.9, elbowR: 1.0 };
    s.f.pose(addPose(mixPose(scoop, lift, k), idle(t, 2))); s.f.face({ ...EXPR.neutral, lid: 0.35, pupil: [0, -0.3] }, t);
    s.f.hand.L.getWorldPosition(s.v1); s.f.hand.R.getWorldPosition(s.v2); s.sh.position.copy(s.v1).add(s.v2).multiplyScalar(0.5); s.sh.position.y -= 0.6;
    s.sh.rotation.set(0, s.f.rotation.y, 0); s.sh.rotateX(0.6 + 0.4 * (1 - k)); s.sh.position.y = Math.max(s.sh.position.y, 0.05);
    s.h.update(t, { lid: 0.3, look: [0.4, -0.1], headTurn: 0.2, nod: 0.5 });
    s.tr.forEach((x, i) => { const tt = t + i * 0.6; x.position.set(-6 + (tt + 0.5) * 1.6 * WALK_STRIDE + i * 1.3, 0, -1.6 - i * 0.5); x.pose(walk(tt, { speed: 1.6 })); x.face({ ...EXPR.neutral, talk: i === 0 ? 0.5 : 0 }, tt); });
    camMove(s.stage, t, [[0, { pos: [-0.6, 2.4, 7.4], look: [-0.9, 1.6, -0.6], fov: 44 }], [info.dur + 2.75, { pos: [-0.8, 2.3, 6.4], look: [-1.0, 1.5, -0.4], fov: 42 }]]); },
};
registerShot('s03', { kind: '3d', init: barn.init, draw: barn.draw });
insertShot('s04', { scene: { init: barn.init, draw: (s, t, info) => barn.draw(s, t + 2.3, info) },
  insert: { type: 'bigtext', kicker: 'FRANK HAYES', title: 'STABLE HAND', lines: ['wins: 0'], size: 150 } });

// s14 "He was buried in his racing silks." — dusk in the empty stable: the folded silks and his cap on the bench. Quiet, warm.
registerShot('s14', { kind: '3d',
  init(T) { const st = toonStage(T, { light: 'dusk', fov: 34, shadowSize: 5, target: [3, 0, 0.6], bg: ['#1a1420', '#3a2420'] }); const set = SETS.stable(st, { dusk: true });
    const by = set.bench.seatY; const silks = PR.foldedSilks(SILK).at(2.75, by, 0.62, 0.12); st.add(silks); const cap = PR.jockeyCap({ color: SILK.main, color2: SILK.stripe }).at(3.55, by + 0.02, 0.6, -0.5); cap.scale.setScalar(0.62); st.add(cap);
    return { stage: st, set }; },
  draw(s, t, info) { s.set.update(t); camMove(s.stage, t, [[0, { pos: [4.6, 1.75, 4.4], look: [3.0, 0.75, 0.6], fov: 36 }], [info.dur, { pos: [4.15, 1.6, 3.6], look: [3.05, 0.78, 0.6], fov: 34 }]]); },
  overlay(g, t) { g.save(); g.globalCompositeOperation = 'screen'; const gr = g.createRadialGradient(E.W * 0.5, E.H * 0.5, 0, E.W * 0.5, E.H * 0.5, E.W * 0.9); gr.addColorStop(0, alpha('#ffb060', 0.28 + 0.04 * Math.sin(t * 2))); gr.addColorStop(1, alpha('#ffb060', 0)); g.fillStyle = gr; g.fillRect(0, 0, E.W, E.H); g.restore();
    g.save(); const v = g.createRadialGradient(E.W / 2, E.H * 0.48, E.W * 0.4, E.W / 2, E.H * 0.48, E.W * 1.2); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,6,12,.55)'); g.fillStyle = v; g.fillRect(0, 0, E.W, E.H); g.restore(); },
});
