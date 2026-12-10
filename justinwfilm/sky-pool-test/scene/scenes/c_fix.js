// s12-s22: beams, leaning walls, columns, the true fact, the twist
import { registerShot, rng } from '/engine/core.js';
import { world, floatAt, poolTop, camMove, drift, add3, key, ease, clamp, lerp, POSE, EXPR, addPose, mixPose, idle, IN_RING, NX } from './_lib.js';
import { adult, PEOPLE } from '/kits/explainer3d/adult.js';
import { mat, rbox, box, cyl, ball, stage, ground, blob, THREE } from '/kits/explainer3d/stage.js';
import { ibeam, column, arrowDown, groundLayers, hotel, tree, dust, waterBox, ringFloat, TEX } from '/kits/explainer3d/set.js';

// steel beams wall to wall in the ceiling, attached to the roof so they follow it. k: 0..1 slide-in per beam
function beams(w) { const H = w.house; const y = H.C0 + 0.025 + 0.13; const list = [];
  for (const z of [0.1, -2.4, -4.7]) { const b = ibeam(H.W - 0.1, 0.24); b.position.set(0, y, z); H.roof.add(b); list.push(b); }
  return (t0 = -1, t = 0) => list.forEach((b, i) => { const k = t0 < 0 ? 1 : ease.out(clamp((t - t0 - i * 0.3) / 0.8)); b.position.x = lerp(-12, 0, k); }); }
function columns(w) { const H = w.house; const top = H.C0 + 0.02, bot = -2.0; const L = []; const F = [];
  for (const x of [-0.5, 1.0]) { const c = column(top - bot, 0.24, '#6f8fb0'); c.position.set(x, bot, 0.06); w.st.add(c); L.push(c); const f = rbox(1.0, 0.4, 1.0, mat('#b9b6b0'), x, bot - 0.2, 0.06, 0.03); w.st.add(f); F.push(f); }
  return (t0 = -1, t = 0) => L.forEach((c, i) => { const k = t0 < 0 ? 1 : ease.inOut(clamp((t - t0 - i * 0.35) / 1.6)); c.position.y = bot + (1 - k) * 7.5; F[i].scale.setScalar(Math.max(0.01, clamp((k - 0.85) / 0.15))); }); }

// s12 — drain the pool, slide steel beams in wall to wall
registerShot('s12', { kind: '3d',
  init(T) { const w = world(T, { target: [0, 3, -3], shadowSize: 9 }); const b = beams(w); return { stage: w.st, w, b }; },
  draw(s, t, info) { const w = s.w; const dr = clamp(t / 1.1); w.house.water.setLevel(lerp(1.2, 0, ease.inOut(dr))); w.house.setSag(lerp(0.3, 0.05, ease.inOut(dr))); w.house.update(t, { amp: 0.03 * (1 - dr) });
    s.b(1.2, t);
    const d = drift(t, 0.04, 8); camMove(s.stage, t, [[0, { pos: add3([0, 4.2, 17.5], d), look: [0, 3.0, -2.5], fov: 38 }], [info.dur, { pos: add3([0, 4.0, 15.5], d), look: [0, 3.2, -2.5], fov: 38 }]], ease.sine); } });

// s13 — a week later the side walls lean out
registerShot('s13', { kind: '3d',
  init(T) { const w = world(T, { hero: true, target: [0, 2.5, -3], shadowSize: 9 }); beams(w)(); w.hero.position.set(-1.6, w.house.FL, -1.6); return { stage: w.st, w }; },
  draw(s, t, info) { const w = s.w; const k = ease.inOut(clamp((t - 0.2) / (info.dur * 0.8))); w.house.setLean(0.075 * k); w.house.update(t);
    w.hero.position.x = -1.6 + 0.5 * k; w.hero.rotation.y = -0.5;
    w.hero.pose(mixPose(POSE.stand, addPose(POSE.shocked, { headTurn: 0.5 }), k)).face(k > 0.4 ? EXPR.worried : EXPR.neutral, t);
    const d = drift(t, 0.04, 9); camMove(s.stage, t, [[0, { pos: add3([0, 2.8, 18.5], d), look: [0, 2.4, -2.5], fov: 38 }], [info.dur, { pos: add3([0, 2.9, 16.8], d), look: [0, 2.5, -2.5], fov: 38 }]], ease.sine); } });

// s14 — the doors won't close: crooked frame, the door bounces back
registerShot('s14', { kind: '3d',
  init(T) { const w = world(T, { hero: true, target: [-2.5, 1.5, -2], shadowSize: 5 }); const H = w.house; const x0 = -H.hw + 0.23;
    const fr = new THREE.Group(); fr.position.set(x0, H.FL, -2.2); fr.rotation.x = 0.08; w.st.add(fr);
    for (const z of [-0.52, 0.52]) fr.add(rbox(0.1, 2.2, 0.08, '#ffffff', 0.02, 1.1, z, 0.01)); fr.add(rbox(0.1, 0.08, 1.12, '#ffffff', 0.02, 2.2, 0, 0.01));
    fr.add(box(0.02, 2.15, 0.98, '#4a3a30', -0.01, 1.08, 0));
    const hinge = new THREE.Group(); hinge.position.set(x0 + 0.03, H.FL + 0.02, -2.7); w.st.add(hinge);
    hinge.add(rbox(0.05, 2.08, 0.94, '#b98a52', 0, 1.04, 0.47, 0.015), ball(0.035, '#d9c27a', 0.05, 1.0, 0.85));
    w.hero.position.set(-2.4, H.FL, -1.75); w.hero.rotation.y = -Math.PI / 2 + 0.25; return { stage: w.st, w, hinge }; },
  draw(s, t, info) { const w = s.w; const ph = (t * 1.7) % 1; const push = ph < 0.45 ? ease.out(ph / 0.45) : 1 - ease.out((ph - 0.45) / 0.55) * 0.9;
    s.hinge.rotation.y = lerp(0.62, 0.2, push) + (push > 0.95 ? Math.sin(t * 40) * 0.02 : 0);
    w.hero.pose(addPose(POSE.push, { lean: 0.1 + push * 0.18, armL: [-0.2 + push * 0.2, 0, 0], armR: [-0.2 + push * 0.2, 0, 0] })).face(EXPR.annoyed, t);
    camMove(s.stage, t, [[0, { pos: [-0.4, 1.75, 2.2], look: [-3.0, 1.25, -2.2], fov: 42 }], [info.dur, { pos: [-0.6, 1.7, 1.6], look: [-3.0, 1.25, -2.2], fov: 42 }]], ease.sine); } });

// s15 — the beams push all the weight onto the walls: pressure arrows, walls bulge
registerShot('s15', { kind: '3d',
  init(T) { const w = world(T, { target: [0, 2.5, -3], shadowSize: 9 }); beams(w)(); const A = [];
    for (const [x, top, span] of [[-3.68, 5.4, 5.2], [3.68, 5.4, 5.2], [-1.0, 6.4, 2.4], [1.0, 6.4, 2.4]]) for (let k = 0; k < 2; k++) { const a = arrowDown(0.7); a.userData.p = [x, top, span, k * 0.5]; w.st.add(a); A.push(a); }
    return { stage: w.st, w, A }; },
  draw(s, t, info) { const w = s.w; w.house.setLean(0.05 + 0.025 * Math.sin(t * 6) ** 2); w.house.update(t);
    s.A.forEach(a => { const [x, top, span, ph] = a.userData.p; const u = (t * 0.9 + ph) % 1; a.position.set(x, top - u * span, 0.45); a.scale.setScalar(0.8 + 0.3 * Math.sin(u * Math.PI)); });
    const d = drift(t, 0.04, 10); camMove(s.stage, t, [[0, { pos: add3([0, 3.4, 20], d), look: [0, 2.9, -2.5], fov: 38 }], [info.dur, { pos: add3([0, 3.5, 18.3], d), look: [0, 3.0, -2.5], fov: 38 }]], ease.sine); } });

// s16 — analogy: books on a cardboard box, its sides bulge and it squashes
registerShot('s16', { kind: '3d',
  init(T) { const st = stage(T, { look: 'studio', fov: 36, target: [0, 0.8, 0], shadowSize: 4 }); st.add(ground(60, 60, '#d9e3ec'));
    const bx = new THREE.Group(); st.add(bx); bx.add(rbox(1.4, 1.0, 1.0, '#c79a5e', 0, 0.5, 0, 0.03), box(1.41, 0.08, 0.2, '#e2c48e', 0, 0.75, 0.0));
    const books = []; const cols = [['#d9443f', '#3f7fd9'], ['#4fb07a', '#f2c14e'], ['#8e5cc2', '#ff8a3a']];
    for (let i = 0; i < 3; i++) { const b = new THREE.Group(); b.add(rbox(1.25, 0.24, 0.92, cols[i][0], 0, 0.12, 0, 0.03), rbox(1.18, 0.2, 0.86, '#f6efdc', 0.04, 0.12, 0.0, 0.02), box(0.06, 0.245, 0.93, cols[i][1], -0.6, 0.12, 0)); b.rotation.y = (i - 1) * 0.12; st.add(b); books.push(b); }
    return { stage: st, bx, books }; },
  draw(s, t, info) { let landed = 0, wob = 0; s.books.forEach((b, i) => { const t0 = 0.15 + i * 0.35; const u = clamp((t - t0) / 0.3); if (u >= 1) { landed++; wob = Math.max(wob, Math.exp(-(t - t0 - 0.3) * 8)); } b.userData.u = u; });
    const sq = 1 - 0.09 * landed - 0.04 * wob * Math.sin(t * 30), bul = 1 + 0.06 * landed + 0.03 * wob;
    s.bx.scale.set(bul, sq, bul);
    s.books.forEach((b, i) => { const base = 1.0 * sq + i * 0.24; b.position.y = base + (1 - ease.in(b.userData.u)) * 4; b.visible = b.userData.u > 0; });
    camMove(s.stage, t, [[0, { pos: [0.6, 2.3, 7.4], look: [0, 1.0, 0], fov: 36 }], [info.dur, { pos: [0.3, 2.1, 6.6], look: [0, 1.0, 0], fov: 36 }]], ease.sine); } });

// s17 — thick steel columns go straight down through the house into the ground
registerShot('s17', { kind: '3d',
  init(T) { const w = world(T, { target: [0, 1.5, -2], shadowSize: 9 }); beams(w)(); w.house.water.setLevel(0); const c = columns(w); return { stage: w.st, w, c }; },
  draw(s, t, info) { s.c(0.2, t);
    const d = drift(t, 0.03, 11); camMove(s.stage, t, [[0, { pos: add3([0, 4.4, 19], d), look: [0, 3.0, -2], fov: 40 }], [info.dur, { pos: add3([0, 1.8, 18.5], d), look: [0, 0.9, -2], fov: 40 }]], ease.inOut); } });

// hotel world for s18/s19
function hotelWorld(T) { const st = stage(T, { look: 'sunny', fov: 40, target: [0, 15, -7], shadowSize: 30, shadowMap: 2048 }); st.add(groundLayers({ w: 160, d: 90, layers: [[0.14, '#6cbb47', 'grass'], [0.9, '#6e4a2e', 'soil'], [2.2, '#c8743a', 'clay'], [30, '#8f8d88', 'gravel']] }));
  const h = hotel({ floors: 11, columnColor: '#4f7fbf' }); st.add(h.group);
  for (const [x, z, s, sd] of [[-14, -6, 1.6, 1], [14, -8, 1.8, 2], [-20, -20, 2, 3], [22, -24, 2, 4], [-12, -30, 2.2, 5], [10, -34, 2.4, 6]]) { const tr = tree(s, sd); tr.position.set(x, 0, z); st.add(tr); }
  const pulses = h.columns.map(c => { const p = rbox(0.66, 1.6, 0.66, mat('#9fefff', { emissive: '#5fe0ff', ei: 1.2, opacity: 0.85 }), c.position.x, 0, -0.5, 0.05); st.add(p); return p; });
  return { stage: st, h, pulses }; }
// s18 — That's why hotels with rooftop pools have extra-strong columns
registerShot('s18', { kind: '3d',
  init(T) { const s = hotelWorld(T); s.pulses.forEach(p => { p.visible = false; }); return s; },
  draw(s, t, info) { s.h.water.update(t, { amp: 0.06 });
    camMove(s.stage, t, [[0, { pos: [0, 9, 62], look: [0, 13, -7], fov: 40 }], [info.dur, { pos: [0, 22, 60], look: [0, 27, -7], fov: 40 }]], ease.inOut); } });
// s19 — ...that carry the water all the way down to the ground
registerShot('s19', { kind: '3d',
  init(T) { return hotelWorld(T); },
  draw(s, t, info) { s.h.water.update(t, { amp: 0.06 }); const H = s.h.H;
    s.pulses.forEach((p, i) => { const u = (t * 0.55 + i * 0.07) % 1; p.position.y = H - u * (H + 6); p.visible = true; });
    camMove(s.stage, t, [[0, { pos: [0, 26, 58], look: [0, 24, -7], fov: 40 }], [info.dur, { pos: [0, 4, 50], look: [0, 1, -7], fov: 40 }]], ease.inOut); } });

// s20 — now you finally float in your sky pool (columns + beams in the cutaway)
registerShot('s20', { kind: '3d',
  init(T) { const w = world(T, { hero: true, ring: true, sunglasses: true, target: [0, 2.5, -2], shadowSize: 9 }); beams(w)(); columns(w)(); return { stage: w.st, w }; },
  draw(s, t, info) { const w = s.w; w.house.update(t, { amp: 0.035 }); floatAt(w, 0.3, -1.5, t, 1.2, 0.2);
    w.hero.pose(addPose(IN_RING, { ...idle(t, 6), armL: [0.2, 1.2, 0], armR: [0.2, 1.2, 0], elbowL: 1.6, elbowR: 1.6, headNod: -0.05 })).face(EXPR.relaxed, t);
    camMove(s.stage, t, [[0, { pos: [-4.5, 4.4, 15.5], look: [0, 3.0, -2], fov: 38 }], [info.dur, { pos: [-1.8, 4.7, 14.2], look: [0, 3.2, -2], fov: 38 }]], ease.sine); } });

// s21 — a crash next door: the hero turns, dust rises over the neighbor's roof
registerShot('s21', { kind: '3d',
  init(T) { const w = world(T, { hero: true, ring: true, sunglasses: true, nPool: true, chair: false, target: [5, 3.5, -3], shadowSize: 12 }); beams(w)(); columns(w)();
    const du = dust(18, 4.5, 7); du.position.set(NX, w.nb.RT + 0.5, -3); w.st.add(du); return { stage: w.st, w, du }; },
  draw(s, t, info) { const w = s.w; w.house.update(t); w.nb.update(t); floatAt(w, 0.3, -1.5, t, 1.2, 0.35);
    const k = clamp((t - 0.15) / 1.3); s.du.userData.update(Math.min(0.75, k)); w.nb.pool.position.y = w.nb.RT - ease.in(clamp(k * 3)) * 2.5; w.nb.pool.visible = k < 0.3;
    const tk = ease.out(clamp((t - 0.25) / 0.4));
    w.hero.pose(addPose(IN_RING, { headTurn: 1.1 * tk, twist: 0.3 * tk })).face(tk > 0.5 ? EXPR.shocked : EXPR.relaxed, t);
    camMove(s.stage, t, [[0, { pos: [-6.0, 7.0, 11.0], look: [5.0, 4.3, -3.0], fov: 52 }], [info.dur, { pos: [-5.6, 6.9, 10.2], look: [5.0, 4.3, -3.0], fov: 52 }]], ease.sine); } });

// s22 — his pool dropped through the roof: he's in his kitchen
registerShot('s22', { kind: '3d',
  init(T) { const w = world(T, { neighbor: true, chair: false, target: [NX, 1.5, -3], shadowSize: 7 }); const N = w.nb; N.roof.visible = false;
    // broken roof edges hanging in from the walls
    for (const sx of [-1, 1]) { const g = new THREE.Group(); g.position.set(NX + sx * (N.hw - 0.2), N.C0 + 0.15, 0); g.rotation.z = sx * 0.55; w.st.add(g);
      const L = 1.5; g.add(box(L, 0.025, N.D, '#f7f5f0', -sx * L / 2, -0.14, -N.D / 2), box(L, 0.26, N.D, mat('#f3a7b4'), -sx * L / 2, 0, -N.D / 2 - 0.004), box(L, 0.05, N.D, '#c9a46e', -sx * L / 2, 0.15, -N.D / 2)); }
    // the fallen pool, tilted, sitting on the crushed kitchen island
    const P = new THREE.Group(); P.position.set(NX + 1.7, N.FL, -3.0); P.rotation.set(0.05, 0.12, -0.1); w.st.add(P);
    const tile = new THREE.MeshStandardMaterial({ map: TEX.tiles([4, 2]), roughness: 0.6 });
    P.add(box(3.0, 0.12, 2.6, tile, 0, 0.06, 0)); for (const sx of [-1, 1]) P.add(box(0.14, 1.0, 2.6, '#eef1f2', sx * 1.5, 0.5, 0)); P.add(box(3.0, 1.0, 0.14, '#eef1f2', 0, 0.5, -1.3), box(3.0, 0.7, 0.14, '#eef1f2', 0, 0.35, 1.3));
    const pw = waterBox({ w: 2.85, d: 2.45, h: 0.8, x: 0, y: 0.12, z: 1.22, cut: false }); P.add(pw.group);
    const fl = waterBox({ w: N.W - 0.45, d: N.D - 0.3, h: 0.28, x: NX, y: N.FL, z: -0.02 }); w.st.add(fl.group);
    const ring = ringFloat('#f2c14e', 0.42); w.st.add(ring);
    const n = w.neighbor; n.position.set(NX + 1.6, N.FL + 0.12 + 0.8 - 1.05, -2.6); n.rotation.y = -0.35;
    ring.position.set(NX + 1.6, N.FL + 0.95, -2.55);
    const deb = []; const r = rng(4); for (let i = 0; i < 9; i++) { const c = rbox(0.25 + r() * 0.3, 0.08, 0.2 + r() * 0.3, i % 3 ? '#f7f5f0' : '#f3a7b4', NX - 2.8 + r() * 4, N.FL + 0.3, -1 - r() * 4, 0.02); c.rotation.set(r(), r() * 3, r()); w.st.add(c); deb.push(c); }
    const du = dust(12, 3.5, 3); du.position.set(NX + 1, N.C0, -3); w.st.add(du);
    return { stage: w.st, w, pw, fl, ring, n, deb, du }; },
  draw(s, t, info) { const w = s.w; s.pw.update(t, { amp: 0.05, slosh: 0.2 * Math.exp(-t) }); s.fl.update(t, { amp: 0.03 });
    s.du.userData.update(0.45 + clamp(t / info.dur) * 0.5);
    s.ring.rotation.set(Math.sin(t * 1.4) * 0.06, 0, Math.sin(t * 1.9) * 0.05); s.ring.position.y = w.nb.FL + 0.95 + Math.sin(t * 2) * 0.02;
    s.deb.forEach((c, i) => { c.position.y = w.nb.FL + 0.3 + Math.sin(t * 1.5 + i) * 0.02; });
    s.n.pose(addPose(IN_RING, { headTilt: 0.15, headNod: 0.05 + Math.sin(t * 1.2) * 0.04, armL: [0.3, 1.0, 0], armR: [0.3, 1.0, 0] })).face(EXPR.dazed, t);
    camMove(s.stage, t, [[0, { pos: [NX + 0.2, 3.6, 9.5], look: [NX + 1.0, 1.5, -3], fov: 40 }], [info.dur, { pos: [NX + 0.6, 3.2, 8.2], look: [NX + 1.3, 1.4, -3], fov: 40 }]], ease.sine); } });
