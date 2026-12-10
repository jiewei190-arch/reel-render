// s01-s04: the hook and building the pool
import { registerShot } from '/engine/core.js';
import { world, floatAt, poolTop, CAM, camMove, drift, add3, key, ease, clamp, lerp, POSE, EXPR, addPose, idle, IN_RING } from './_lib.js';
import { hose } from '/kits/explainer3d/set.js';
import { mat, THREE } from '/kits/explainer3d/stage.js';

// s01 — wide cutaway: the sky pool, hero floating
registerShot('s01', { kind: '3d',
  init(T) { const w = world(T, { hero: true, ring: true, sunglasses: true }); return { stage: w.st, w }; },
  draw(s, t, info) { const w = s.w; w.house.update(t, { amp: 0.035 }); floatAt(w, 0.4, -1.5, t);
    w.hero.pose(addPose(IN_RING, idle(t, 2))).face(EXPR.relaxed, t);
    const d = drift(t, 0.05, 2); camMove(s.stage, t, [[0, { pos: add3([0, 3.2, 21], d), look: [0, 2.2, -2.5], fov: 38 }], [info.dur, { pos: add3([0, 3.4, 18.5], d), look: [0, 2.5, -2.5], fov: 38 }]], ease.sine); } });

// s02 — close: hero in the ring, sunglasses, smiling
registerShot('s02', { kind: '3d',
  init(T) { const w = world(T, { hero: true, ring: true, sunglasses: true, target: [0, 4.5, -1.5], shadowSize: 6 }); return { stage: w.st, w }; },
  draw(s, t, info) { const w = s.w; w.house.update(t, { amp: 0.035 }); floatAt(w, 0.3, -1.4, t, 1.2, 0.5);
    w.hero.pose(addPose(IN_RING, { ...idle(t, 4), armR: [0.25, 1.1 + Math.sin(t * 2) * 0.05, 0], elbowR: 1.0, headTilt: 0.08 })).face(EXPR.grin, t);
    const top = poolTop(w.house);
    camMove(s.stage, t, [[0, { pos: [2.3, top + 1.0, 2.4], look: [0.25, top + 0.35, -1.4], fov: 34 }], [info.dur, { pos: [1.6, top + 0.9, 2.0], look: [0.25, top + 0.4, -1.4], fov: 34 }]], ease.sine); } });

// s03 — cutaway: the pool walls rise out of the flat roof, hero proud beside them
registerShot('s03', { kind: '3d',
  init(T) { const w = world(T, { hero: true, target: [0, 3.5, -2], shadowSize: 7 }); w.house.water.setLevel(0); w.hero.position.set(-2.95, w.house.RT, -1.3); w.hero.rotation.y = 0.35; return { stage: w.st, w }; },
  draw(s, t, info) { const w = s.w; w.house.setBuild(ease.out(clamp(t / (info.dur * 0.85))));
    w.hero.pose(addPose(POSE.handsHips, idle(t, 1))).face(EXPR.happy, t);
    camMove(s.stage, t, [[0, { pos: [-0.9, 5.6, 17.5], look: [-0.6, 3.9, -1.6], fov: 38 }], [info.dur, { pos: [-0.8, 5.3, 15.8], look: [-0.6, 3.9, -1.6], fov: 38 }]], ease.sine); } });

// s04 — the garden hose fills it: water rises in the cross-section
registerShot('s04', { kind: '3d',
  init(T) { const w = world(T, { hero: true, target: [0, 3.5, -2], shadowSize: 7 }); const H = w.house; const R = H.RT;
    w.hero.position.set(-3.0, R, -1.0); w.hero.rotation.y = 1.25;
    const hz = -0.9; w.st.add(hose([[-6, 0.05, 1.2], [-4.6, 0.05, hz], [-4.1, 0.3, hz], [-4.05, 2.0, hz], [-4.0, R + 0.25, hz], [-3.8, R + 0.45, hz], [-3.3, R + 0.9, hz + 0.15], [-2.75, R + 1.05, hz + 0.1]]));
    const stream = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-2.55, R + 1.08, hz + 0.1), new THREE.Vector3(-1.6, R + 1.7, hz + 0.05), new THREE.Vector3(-0.9, R + 0.3, hz - 0.1)), 30, 0.045, 8, false), mat('#8fdcf5', { opacity: 0.8, emissive: '#5fc0e8', ei: 0.2 }));
    w.st.add(stream); return { stage: w.st, w, stream }; },
  draw(s, t, info) { const w = s.w; const lvl = lerp(0.05, 1.05, ease.inOut(clamp(t / info.dur)));
    w.house.water.setLevel(lvl); w.house.update(t, { amp: 0.05 });
    w.hero.pose(addPose(POSE.stand, { armR: [1.2, 0.25, 0], elbowR: 0.5, armL: [0.3, 0.15, 0], elbowL: 0.4, ...idle(t, 3) })).face(EXPR.happy, t);
    s.stream.scale.y = 1 + Math.sin(t * 20) * 0.02;
    camMove(s.stage, t, [[0, { pos: [-0.6, 5.2, 12.5], look: [-1.3, 4.1, -1.4], fov: 38 }], [info.dur, { pos: [-0.9, 5.0, 11.2], look: [-1.3, 4.1, -1.4], fov: 38 }]], ease.sine); } });
