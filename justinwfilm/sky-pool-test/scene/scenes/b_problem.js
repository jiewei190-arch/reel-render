// s05-s11: the neighbor laughs, the ceiling cracks and sags, the weight explained
import { registerShot, rng } from '/engine/core.js';
import { world, floatAt, poolTop, camMove, drift, add3, key, ease, clamp, lerp, POSE, EXPR, addPose, mixPose, idle, IN_RING, NX } from './_lib.js';
import { laughing, adult, PEOPLE } from '/kits/explainer3d/adult.js';
import { mat, rbox, box, cyl, ball, stage, ground, blob, THREE } from '/kits/explainer3d/stage.js';
import { car, ladder, mug, sagAt } from '/kits/explainer3d/set.js';

const lemonade = () => { const g = new THREE.Group(); g.add(cyl(0.04, 0.035, 0.13, mat('#fff3a8', { opacity: 0.85 }), 0, -0.05, 0.03, 14)); g.add(cyl(0.004, 0.004, 0.16, '#ff6f61', 0.015, 0.02, 0.03, 6)); return g; };
function seatNeighbor(w) { const n = w.neighbor; n.position.set(6.4, 0, -1.55); n.rotation.y = 0; n.hold('R', lemonade()); return n; }

// s05 — the neighbor laughs from his lawn chair; the sky pool behind him
registerShot('s05', { kind: '3d',
  init(T) { const w = world(T, { neighbor: true, hero: true, ring: true, target: [4, 2, -3], shadowSize: 9 }); seatNeighbor(w); return { stage: w.st, w }; },
  draw(s, t, info) { const w = s.w; w.house.update(t); floatAt(w, 0.6, -1.6, t, 1.2, 1.2);
    w.hero.pose(addPose(IN_RING, idle(t, 2))).face(EXPR.relaxed, t);
    w.neighbor.pose(addPose(POSE.sit, { ...laughing(t, 1), armR: [0.9, 0.2, 0], elbowR: 1.4, armL: [0.55, 0.1, 0], elbowL: 1.5 })).face(EXPR.laugh, t);
    camMove(s.stage, t, [[0, { pos: [7.7, 1.85, 3.9], look: [5.7, 1.6, -1.6], fov: 40 }], [info.dur, { pos: [7.5, 1.8, 3.2], look: [5.8, 1.55, -1.6], fov: 40 }]], ease.sine); } });

// s06 — "Careful, pal. Don't swim into your kitchen." pointing up at the roof
registerShot('s06', { kind: '3d',
  init(T) { const w = world(T, { neighbor: true, target: [6, 1, -2.5], shadowSize: 5 }); seatNeighbor(w); w.neighbor.hand.R.clear(); w.neighbor.hold('L', lemonade()); return { stage: w.st, w }; },
  draw(s, t, info) { const w = s.w; w.house.update(t);
    const k = ease.out(clamp(t / 0.5));
    w.neighbor.pose(mixPose(addPose(POSE.sit, { armL: [0.5, 0.15, 0], elbowL: 0.7 }), addPose(POSE.sit, { armR: [0.7, 2.3, 0], elbowR: 0.2, armL: [0.5, 0.15, 0], elbowL: 0.7, headTurn: -0.45, headNod: -0.1, lean: -0.05, twist: -0.15 }), k))
      .face({ ...EXPR.talk, mouth: 'grin', brow: 0.5, squint: 0.3 }, t);
    camMove(s.stage, t, [[0, { pos: [6.75, 1.45, 1.4], look: [6.3, 1.3, -1.6], fov: 36 }], [info.dur, { pos: [6.7, 1.42, 0.9], look: [6.3, 1.32, -1.6], fov: 36 }]], ease.sine); } });

// a jagged ceiling crack (on the drywall underside), revealed by k 0..1
function crack(y, seed = 3) {
  const g = new THREE.Group(); const r = rng(seed); const m = mat('#3a2a22', { rough: 0.9 }); const segs = [];
  let x = -3.2, z = -2.3;
  for (let i = 0; i < 26; i++) { const nx = x + 0.18 + r() * 0.12, nz = z + (r() - 0.5) * 0.3; const L = Math.hypot(nx - x, nz - z); const s = box(L, 0.012, 0.03 + r() * 0.02, m, (x + nx) / 2, y, (z + nz) / 2); s.rotation.y = -Math.atan2(nz - z, nx - x); s.castShadow = false; g.add(s); segs.push(s);
    if (i % 5 === 3) { const bz = nz + (r() - 0.5) * 0.6; const b = box(0.35, 0.01, 0.02, m, nx + 0.1, y, (nz + bz) / 2); b.rotation.y = -Math.atan2(bz - nz, 0.3); g.add(b); segs.push(b); } x = nx; z = nz; }
  g.userData.reveal = (k) => segs.forEach((s, i) => { s.visible = i / segs.length < k; }); g.userData.reveal(0); return g;
}
const crumbs = (n, seed) => { const g = new THREE.Group(); const r = rng(seed); for (let i = 0; i < n; i++) { const b = ball(0.018 + r() * 0.02, '#f4f1ea', 0, 0, 0, 8); b.userData.p = [-2.6 + r() * 3.5, -2.2 - r() * 0.6, r() * 1.2, 0.6 + r() * 0.6]; g.add(b); } 
  g.userData.update = (t, y0) => g.children.forEach(b => { const [x, z, d, sp] = b.userData.p; const u = ((t * sp + d) % 1.4); b.position.set(x, y0 - u * u * 2.2, z); b.visible = u < 1.3; }); return g; };

// s07 — next morning: hero with coffee, a crack runs across the living room ceiling
registerShot('s07', { kind: '3d',
  init(T) { const w = world(T, { hero: true, target: [-1.5, 2, -3], shadowSize: 6 }); const C0 = w.house.C0; const c = crack(C0 - 0.004); w.st.add(c); const cr = crumbs(14, 4); w.st.add(cr);
    w.hero.position.set(-1.0, w.house.FL, -1.9); w.hero.rotation.y = -0.2; w.hero.hold('R', mug()).position.set(0.02, -0.06, 0.05); return { stage: w.st, w, c, cr }; },
  draw(s, t, info) { const w = s.w; w.house.update(t); const k = ease.out(clamp((t - 0.2) / 2.0)); s.c.userData.reveal(k); s.cr.userData.update(t, w.house.C0 - 0.02); s.cr.visible = t > 0.8;
    const look = ease.inOut(clamp((t - 0.3) / 0.7));
    w.hero.pose(mixPose(addPose(POSE.holdCup, idle(t, 5)), addPose(POSE.holdCup, { headNod: -0.62, lean: -0.1, headTurn: -0.15 }), look)).face(look > 0.5 ? EXPR.worried : EXPR.neutral, t);
    camMove(s.stage, t, [[0, { pos: [-0.2, 1.35, 3.8], look: [-1.3, 2.25, -2.4], fov: 42 }], [info.dur, { pos: [-0.35, 1.25, 3.1], look: [-1.3, 2.35, -2.4], fov: 42 }]], ease.sine); } });

// s08 — wide cutaway: the ceiling bows down under the pool
registerShot('s08', { kind: '3d',
  init(T) { const w = world(T, { hero: true, target: [0, 2.5, -3], shadowSize: 8 }); const c = crack(w.house.C0 - 0.004); c.userData.reveal(1); w.st.add(c); w.c = c;
    w.hero.position.set(-1.2, w.house.FL, -1.9); w.hero.rotation.y = 0.1; return { stage: w.st, w }; },
  draw(s, t, info) { const w = s.w; const sag = 0.42 * ease.inOut(clamp(t / (info.dur * 0.9)));
    w.house.setSag(sag); w.house.update(t, { slosh: 0.12 * Math.sin(t * 2), amp: 0.04 });
    w.c.position.y = -sag * 0.95;
    w.hero.pose(addPose(POSE.shocked, { headNod: -0.5, lean: -0.12 })).face(EXPR.shocked, t);
    const d = drift(t, 0.04, 5); camMove(s.stage, t, [[0, { pos: add3([0, 3.0, 19.5], d), look: [0, 2.3, -2.5], fov: 38 }], [info.dur, { pos: add3([0, 3.1, 17.5], d), look: [0, 2.6, -2.5], fov: 38 }]], ease.sine); } });

// s09 — analogy: a big cube of water drops on a plank and bends it
function plankBend(m, amp, L) { const p = m.geometry.attributes.position, o = m.userData.orig; for (let i = 0; i < p.count; i++) { const x = o[i * 3]; p.array[i * 3 + 1] = o[i * 3 + 1] - amp * Math.max(0, 1 - (2 * x / L) ** 2); } p.needsUpdate = true; m.geometry.computeVertexNormals(); }
registerShot('s09', { kind: '3d',
  init(T) { const st = stage(T, { look: 'studio', fov: 36, target: [0, 1, 0], shadowSize: 5 }); st.add(ground(60, 60, '#cfe0d4'));
    for (const sx of [-1, 1]) st.add(rbox(0.7, 1.0, 1.1, mat('#b9b6b0'), sx * 1.9, 0.5, 0, 0.04));
    const plank = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 1.0, 40, 1, 1), mat('#c99a63')); plank.position.y = 1.06; plank.castShadow = plank.receiveShadow = true; plank.userData.orig = plank.geometry.attributes.position.array.slice(); st.add(plank);
    const cube = new THREE.Group(); const cm = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1, 6, 6, 6), mat('#48c4ea', { opacity: 0.82, rough: 0.08 })); cm.position.y = 0.5; cm.castShadow = true; cube.add(cm);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(1.002, 0.06, 1.002), mat('#bdeefa', { opacity: 0.7 })); hl.position.y = 0.97; cube.add(hl); st.add(cube);
    return { stage: st, plank, cube }; },
  draw(s, t, info) { const land = 0.45; const fall = clamp(t / land); const y0 = 1.12;
    let bend = 0, sq = 1;
    if (t < land) { s.cube.position.y = lerp(4.5, y0, ease.in(fall)); }
    else { const u = t - land; bend = 0.32 * (1 - Math.exp(-u * 6) * Math.cos(u * 16)); sq = 1 - 0.12 * Math.exp(-u * 7) * Math.cos(u * 18); s.cube.position.y = y0 - bend; }
    s.cube.scale.set(2 - sq, sq, 2 - sq); plankBend(s.plank, bend, 3.8);
    camMove(s.stage, t, [[0, { pos: [0.8, 3.2, 13.5], look: [0, 1.6, 0], fov: 36 }], [info.dur, { pos: [0.4, 3.0, 12.2], look: [0, 1.4, 0], fov: 36 }]], ease.sine); } });

// s10 — ten cars stacked on the roof instead of the pool; the roof dips with each one
const CAR_COLS = ['#d9443f', '#3f7fd9', '#f2c14e', '#4fb07a', '#f2f2f2', '#8e5cc2', '#ff8a3a', '#2f3640', '#5fc7d9', '#e86a9a'];
registerShot('s10', { kind: '3d',
  init(T) { const w = world(T, { house: { roofPool: false }, target: [0, 4, -3], shadowSize: 10 }); const cars = [];
    for (let i = 0; i < 10; i++) { const c = car(CAR_COLS[i]); c.userData.x = i % 2 ? 1.05 : -1.05; c.userData.lvl = Math.floor(i / 2); c.userData.tl = 0.15 + i * 0.2; c.rotation.y = (i % 3 - 1) * 0.06; w.st.add(c); cars.push(c); }
    return { stage: w.st, w, cars }; },
  draw(s, t, info) { const w = s.w; const H = w.house; let landed = 0;
    for (const c of s.cars) { const u = clamp((t - c.userData.tl + 0.35) / 0.35); if (u >= 1) landed++; }
    const sag = 0.05 * landed; H.setSag(sag);
    for (const c of s.cars) { const u = clamp((t - c.userData.tl + 0.35) / 0.35); const base = H.RT + c.userData.lvl * 1.37 - sagAt(c.userData.x, sag, H.hw);
      c.position.set(c.userData.x, base + (1 - ease.in(u)) * 7, -3.5); c.visible = u > 0; }
    const d = drift(t, 0.04, 6); camMove(s.stage, t, [[0, { pos: add3([0, 5.2, 26], d), look: [0, 4.6, -3], fov: 38 }], [info.dur, { pos: add3([0, 5.4, 24], d), look: [0, 4.9, -3], fov: 38 }]], ease.sine); } });

// s11 — the roof was built for a little snow and a guy with a ladder
registerShot('s11', { kind: '3d',
  init(T) { const w = world(T, { hero: true, house: { roofPool: false }, target: [-2, 3, -2], shadowSize: 7, look: 'morning' }); const H = w.house;
    const snow = rbox(H.W - 0.46, 0.14, H.D - 0.25, '#fbfdff', 0, H.RT + 0.07, -H.D / 2 + 0.005, 0.06); w.st.add(snow);
    const lad = ladder(4.1); lad.position.set(-4.5, 0, -0.9); lad.rotation.z = -0.165; w.st.add(lad);
    const flakes = new THREE.Group(); const r = rng(9); for (let i = 0; i < 90; i++) { const f = ball(0.03 + r() * 0.025, '#ffffff', 0, 0, 0, 6); f.castShadow = false; f.userData.p = [-7 + r() * 10, -4 + r() * 5, r() * 8, 0.6 + r() * 0.5]; flakes.add(f); } w.st.add(flakes);
    w.hero.rotation.y = Math.PI / 2; return { stage: w.st, w, flakes }; },
  draw(s, t, info) { const w = s.w; const H = w.house;
    s.flakes.children.forEach(f => { const [x, z, ph, sp] = f.userData.p; const y = 9 - ((t * sp + ph) % 9); f.position.set(x + Math.sin(t + ph) * 0.2, y, z); });
    const rung = Math.floor(clamp(t / info.dur) * 3) * 0.3 + ease.inOut((clamp(t / info.dur) * 3) % 1) * 0.3; const y = 1.45 + rung;
    w.hero.position.set(-4.5 + 0.165 * (y + 1.0) - 0.42, y, -0.9);
    const ph = Math.sin(t * 5); w.hero.pose(addPose(POSE.climb, { armL: [2.0 + ph * 0.25, 0.25, 0], armR: [1.8 - ph * 0.25, 0.25, 0], legL: [0.6 + ph * 0.3, 0.08], legR: [0.3 - ph * 0.3, 0.05], kneeL: 1.0 + ph * 0.3, kneeR: 0.8 - ph * 0.3, lean: 0.1 })).face(EXPR.happy, t);
    camMove(s.stage, t, [[0, { pos: [-3.4, 4.0, 11.0], look: [-2.9, 3.0, -1.5], fov: 40 }], [info.dur, { pos: [-3.5, 4.0, 9.8], look: [-3.0, 3.1, -1.5], fov: 40 }]], ease.sine); } });
