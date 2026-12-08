// kits/toon3d/sets.js — reusable furnished locations for the Toon 3D style (Ancient Rome pack).
// Each set builder adds itself to a stage and returns:
//   { group, spots: { name: [x, z] }, cams: { name: { pos, look, fov } }, update(t), ...extras }
// The camera looks from +Z toward -Z by default. Use set.cams.* as starting points; every shot can move them.
//
//   const st = toonStage(T, { light: 'warm', target: [0, 1, 0] });
//   const set = SETS.romanHouse(st, { papers: true });     set.update(t) in draw()
import { THREE, toon, floor, plane, rbox, box, cyl, blob, canvasTex, LIGHT, outline } from './toon.js';
import * as PR from './props.js';
import * as FX from './fx.js';
import { rng } from '/engine/core.js';
import { shadeHex } from './rig.js';

const texFloor = (w, d, tex) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), PR.texMat(tex)); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.userData.noOutline = true; return m; };
function wallBox(w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.receiveShadow = true; m.castShadow = true; m.userData.noOutline = true; return m; }
const fxList = () => { const L = []; L.run = (t) => L.forEach(f => f.update(t)); return L; };

// ---------------------------------------------------------------------------------------------
// ROMAN STREET: cobbled street running away from camera, portico of columns on the left,
// shop fronts on the right, a temple at the far end. Options: { time: 'day'|'dusk'|'night', fire: bool, smoke: bool, seed }
export function romanStreet(st, o = {}) {
  const { fire = false, smoke = fire, seed = 1 } = o; const r = rng(seed); const g = new THREE.Group(); st.add(g); const fx = fxList();
  g.add(texFloor(7, 60, PR.TEX.cobble('#b3a48c', [4, 30])));
  g.position.z = 0;
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 60), PR.texMat(PR.TEX.stone('#cdbb9a', [2, 30]))); c.position.set(s * 4.7, 0.1, 0); c.receiveShadow = true; g.add(c); }
  // left: portico columns + beam + back wall with doors
  for (let z = 3; z > -26; z -= 3.2) g.add(PR.column(5.0, { r: 0.3 }).at(-3.9, 0.2, z));
  g.add(rbox(0.9, 0.6, 60, '#e6dcc6', -3.9, 6.3, -10, 0.05));
  const lw = wallBox(0.5, 7.5, 60, PR.texMat(PR.TEX.plaster('#e2c9a0', [8, 1])), -6.2, 3.7, -10); g.add(lw);
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.15, 60), PR.texMat(PR.TEX.roof('#b5543a', [2, 24]))); roofL.position.set(-5, 6.9, -10); roofL.rotation.z = 0.25; roofL.castShadow = true; g.add(roofL);
  for (let z = 1.5; z > -26; z -= 6.4) g.add(PR.propGroup(rbox(0.1, 2.4, 1.2, '#5a3a22', -5.92, 1.4, z, 0.03)));
  // right: shop fronts with stalls and goods
  const cols = ['#e2c9a0', '#d8b48a', '#eadbb8', '#d4a888', '#e6cfa6'];
  for (let i = 0; i < 6; i++) { const z = 2 - i * 5; g.add(PR.facade({ w: 5, h: 4.4 + (i % 2) * 1.2, d: 3, color: cols[i % cols.length], trim: i % 2 ? '#8a3a2a' : '#b5543a', shop: true, windows: 2, seed: i }).at(6.2, 0.2, z, -Math.PI / 2)); }
  g.add(PR.stall({ seed: 3 }).at(3.6, 0.2, -1.5, -Math.PI / 2));
  g.add(PR.amphora({ color: '#b5653a' }).at(3.8, 0.2, 1.4), PR.amphora({ color: '#9a5030', h: 0.9 }).at(4.2, 0.2, 1.0));
  g.add(PR.crate().at(3.9, 0.2, -5.2, 0.3), PR.crate({ s: 0.6 }).at(3.95, 1.0, -5.2, 0.7), PR.barrel().at(3.7, 0.2, -6.4));
  g.add(PR.cart().at(2.2, 0, -9.5, 0.4), PR.plant().at(-3.2, 0.2, 1.4), PR.plant({ color: '#4f7a3a' }).at(-3.2, 0.2, -8.2));
  g.add(PR.banner({ txt: 'SPQR' }).at(-3.9, 5.9, -4.6));
  // far end: temple + a hint of hills
  g.add(PR.templeFront({ w: 8, h: 5 }).at(0, 0, -32));
  const hill = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon('#8aa06a')); hill.scale.set(1.4, 0.25, 0.5); hill.position.set(-10, 0, -70); hill.userData.noOutline = true; g.add(hill);
  if (fire) {
    const f1 = FX.fire({ size: 1.3, seed: 3, light: 6, lightRange: 10 }); f1.position.set(4.0, 0.2, -11); g.add(f1); fx.push(f1);
    const f2 = FX.fire({ size: 0.9, seed: 7 }); f2.position.set(-3.4, 0.2, -14); g.add(f2); fx.push(f2);
    g.add(FX.skyGlow({ w: 30, h: 22, opacity: 0.65 }).translateZ(-36));
  }
  if (smoke) { for (const [x, z, s] of [[4.6, -11, 1.2], [-4.5, -17, 1.0], [2, -26, 1.6]]) { const sm = FX.smoke({ size: s, seed: Math.round(x * 10 + z), rise: 1.1, life: 5 }); sm.position.set(x, 1.5, z); g.add(sm); fx.push(sm); } g.add(FX.embers({ area: [8, 6, 10] }).translateZ(-8)); fx.push(g.children[g.children.length - 1]); }
  return {
    group: g, fx, update: fx.run,
    spots: { center: [0, 0], left: [-1.6, 0], right: [1.6, 0], stall: [2.6, -1.5], far: [0, -8], portico: [-3.1, -2] },
    cams: { wide: { pos: [0, 2.6, 9], look: [0, 1.8, -6], fov: 40 }, medium: { pos: [0, 1.9, 5.2], look: [0, 1.6, 0], fov: 32 }, low: { pos: [0.6, 0.6, 5], look: [0, 2.6, -2], fov: 42 } },
  };
}

// ---------------------------------------------------------------------------------------------
// ROMAN HOUSE INTERIOR (domus room): fresco walls, mosaic floor, couch, table with fruit, scroll shelf, amphorae, lamp,
// a doorway (left) and a window (right). Options: { palace: bool (throne, purple curtains, gold), papers: bool, mess: bool, seed }
export function romanHouse(st, o = {}) {
  const { palace = false, papers = false, mess = false, seed = 2, window: winColor = '#bfe0ff' } = o; const g = new THREE.Group(); st.add(g); const fx = fxList();
  const W = 10, Dp = 7, H = 4.4;
  g.add(texFloor(W, Dp + 4, PR.TEX.mosaic(palace ? '#efe6d4' : '#e9dcc0', palace ? '#5a2a6a' : '#8a3a2a', [4, 4])));
  const fres = PR.texMat(PR.TEX.fresco(palace ? '#5a2a6a' : '#a8352a', 4));
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), fres); back.position.set(0, H / 2, -Dp / 2); back.receiveShadow = true; back.userData.noOutline = true; g.add(back);
  // left wall with a doorway, right wall with a window
  const side = PR.texMat(PR.TEX.fresco(palace ? '#2f4a3a' : '#2f4a3a', 3));
  const lw1 = new THREE.Mesh(new THREE.PlaneGeometry(Dp + 2, H), side); lw1.rotation.y = Math.PI / 2; lw1.position.set(-W / 2, H / 2, -0.5 + 1); lw1.receiveShadow = true; g.add(lw1);
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(Dp + 2, H), side); rw.rotation.y = -Math.PI / 2; rw.position.set(W / 2, H / 2, 0.5); rw.receiveShadow = true; g.add(rw);
  // doorway in the back wall (dark corridor) and a window with daylight
  g.add(box(1.5, 2.7, 0.05, '#3a2620', -3.2, 1.35, -Dp / 2 + 0.02), PR.column(2.6, { r: 0.1, color: '#e6dcc6' }).at(-4.05, 0, -Dp / 2 + 0.15), PR.column(2.6, { r: 0.1, color: '#e6dcc6' }).at(-2.35, 0, -Dp / 2 + 0.15));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(winColor) })); win.position.set(2.6, 2.6, -Dp / 2 + 0.02); win.userData.noOutline = true; g.add(win);
  for (let i = 0; i < 4; i++) g.add(box(0.06, 1.3, 0.06, '#3a2a24', 2.6 - 0.6 + i * 0.4, 2.6, -Dp / 2 + 0.05));
  g.add(PR.propGroup(box(1.9, 0.12, 0.25, '#e6dcc6', 2.6, 1.9, -Dp / 2 + 0.12)));
  // a soft shaft of window light on the floor (additive)
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3.2), new THREE.MeshBasicMaterial({ map: canvasTex(64, 128, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,240,210,.0)'); gr.addColorStop(0.4, 'rgba(255,240,210,.5)'); gr.addColorStop(1, 'rgba(255,240,210,.0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.rotation.z = 0.3; sh.position.set(2.2, 0.02, -1.4); sh.userData.noOutline = true; g.add(sh);
  g.add(PR.rug({ w: 3.6, d: 2.4, color: palace ? '#5a2a6a' : '#a8352a' }).at(0, 0, -0.4));
  if (palace) {
    g.add(PR.throne().at(0, 0, -2.6));
    for (const x of [-1.4, 1.4]) g.add(PR.curtain({ color: '#5a2a6a' }).at(x, 0, -Dp / 2 + 0.3));
    g.add(PR.banner({ color: '#5a2a6a', txt: 'SPQR', w: 1.0, h: 1.6 }).at(-4.0, 3.9, -Dp / 2 + 0.1), PR.banner({ color: '#5a2a6a', txt: 'SPQR', w: 1.0, h: 1.6 }).at(4.0, 3.9, -Dp / 2 + 0.1));
    g.add(PR.bust().at(-3.6, 0, -1.6, 0.4), PR.lampStand().at(3.3, 0, -2.2), PR.plant().at(-4.2, 0, 0.6), PR.amphora({ color: '#d4a73a', h: 0.9 }).at(4.2, 0, 0.4));
  } else {
    g.add(PR.couch().at(-2.6, 0, -2.4, 0.15), PR.table({ w: 1.6, d: 0.9, h: 0.9 }).at(0.6, 0, -2.2));
    g.add(PR.bowlFruit().at(0.4, 0.96, -2.2), PR.lamp().at(1.1, 0.96, -2.1), PR.scroll().at(0.9, 0.96, -2.45, 0.4));
    g.add(PR.shelf({ seed }).at(4.6, 0, -1.2, -Math.PI / 2), PR.lampStand().at(-4.2, 0, -1.0), PR.bust().at(3.9, 0, -2.9, -0.4));
    g.add(PR.amphora({ color: '#b5653a' }).at(-4.3, 0, 0.8), PR.amphora({ color: '#9a5030', h: 0.9 }).at(-3.8, 0, 1.3), PR.vase().at(2.3, 0, -3.0));
  }
  if (papers || mess) g.add(PR.papers({ n: 9, spread: 3, seed }).at(0, 0, 0.4));
  if (mess) { g.add(PR.scroll().at(-1.2, 0, 1.2, 1.1), PR.scroll().at(1.4, 0, 0.9, 0.3)); const fallen = PR.amphora({ color: '#b5653a', h: 0.8 }).at(1.6, 0.25, 1.6); fallen.rotation.z = Math.PI / 2; g.add(fallen); }
  return {
    group: g, fx, update: fx.run,
    spots: { center: [0, 0.3], left: [-1.4, 0.3], right: [1.4, 0.3], couch: [-2.6, -2.2], throne: [0, -2.5], door: [-3.2, -3.0], table: [0.6, -1.4] },
    cams: { wide: { pos: [0, 2.6, 8.5], look: [0, 1.6, -1.5], fov: 42 }, medium: { pos: [0, 1.9, 5], look: [0, 1.6, 0], fov: 32 }, close: { pos: [0, 2.05, 3.0], look: [0, 2.0, 0], fov: 30 } },
  };
}

// ---------------------------------------------------------------------------------------------
// CITY WALL + GATE, seen from INSIDE the city: crenellated wall, arched gate with two big doors (openable),
// flanking towers, wall torches. Beyond the gate: open country / night / fire glow.
// Options: { night: bool, fireBeyond: bool, torches: bool }. Extras: setDoors(k 0..1), doors, beyond (group behind the wall)
export function cityGate(st, o = {}) {
  const { night = true, fireBeyond = false, torches = true } = o; const g = new THREE.Group(); st.add(g); const fx = fxList();
  { const fl = texFloor(40, 30, PR.TEX.cobble(night ? '#8a8070' : '#b3a48c', [16, 12])); fl.position.z = 5; g.add(fl); }
  const road = texFloor(3.6, 30, PR.TEX.stone('#c2b294', [1, 8])); road.position.set(0, 0.01, 5); g.add(road);
  const gt = PR.gate({ w: 3.4, h: 4.6, wallW: 22, wallH: 7.5, depth: 1.8 }); g.add(gt);
  for (const s of [-1, 1]) g.add(PR.tower({ r: 1.9, h: 10 }).at(s * 4.2, 0, -0.6));
  // walkway + stairs hint
  g.add(rbox(22, 0.3, 1.0, '#b8a688', 0, 5.4, 0.45, 0.05));
  // beyond the wall
  const beyond = new THREE.Group(); g.add(beyond);
  { const fl = texFloor(40, 40, PR.TEX.cobble(night ? '#5a5048' : '#8a9a6a', [10, 10])); fl.position.z = -22; beyond.add(fl); }
  const hill = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon(night ? '#2a2a40' : '#7a9a5a')); hill.scale.set(1.2, 0.22, 0.4); hill.position.set(0, 0, -40); hill.userData.noOutline = true; beyond.add(hill);
  if (fireBeyond) { beyond.add(FX.skyGlow({ w: 40, h: 24, opacity: 0.8 }).translateZ(-30)); for (const [x, z, s, sd] of [[-2.5, -9, 1.4, 4], [2.8, -12, 1.8, 9], [0.4, -16, 1.2, 12]]) { const f = FX.fire({ size: s, seed: sd, tongues: 6, spread: 0.8 }); f.position.set(x, 0, z); beyond.add(f); fx.push(f); } const sm = FX.smoke({ size: 1.6, rise: 1.3, seed: 31, life: 6, spread: 3 }); sm.position.set(0, 1.5, -12); beyond.add(sm); fx.push(sm); }
  if (torches) for (const s of [-1, 1]) { const tc = PR.torch().at(s * 2.4, 3.4, 0.05); g.add(tc); const f = FX.fire({ size: 0.22, seed: s > 0 ? 2 : 5, tongues: 3, spread: 0.3, light: s > 0 ? 3.5 : 0, lightRange: 30 }); f.position.copy(tc.flameAt).add(tc.position); g.add(f); fx.push(f); }
  // props by the gate
  g.add(PR.barrel().at(-3.0, 0, 1.6), PR.crate().at(3.0, 0, 1.4, 0.2), PR.crate({ s: 0.6 }).at(3.0, 0.8, 1.4, 0.6), PR.stool().at(-2.0, 0, 1.9));
  g.add(PR.shield().at(-3.1, 0.75, 1.0, 0.5));
  const setDoors = (k) => { gt.doors[0].rotation.y = -k * 1.75; gt.doors[1].rotation.y = k * 1.75; };
  setDoors(o.open || 0);
  return {
    group: g, fx, update: fx.run, setDoors, doors: gt.doors, beyond, gate: gt,
    spots: { guard: [-2.4, 1.6], gate: [0, 0.6], left: [-1.4, 2.5], right: [1.4, 2.5], beyond: [0, -6] },
    cams: { wide: { pos: [0, 3.0, 14], look: [0, 3.0, 0], fov: 42 }, medium: { pos: [-1.5, 1.9, 6.5], look: [-1.6, 1.7, 0.5], fov: 32 }, low: { pos: [0.5, 0.5, 6.5], look: [0, 3.2, 0], fov: 46 } },
  };
}

// set stage lighting for a set mood: applyLight(st, 'night') — swaps key/fill/hemi/background in place
export function applyLight(st, name, extra = {}) {
  const L = { ...LIGHT[name], ...extra };
  st.hemi.color.set(L.sky); st.hemi.groundColor.set(L.ground); st.hemi.intensity = L.ambient;
  st.key.color.set(L.key[0]); st.key.intensity = L.key[1]; st.fill.color.set(L.fill[0]); st.fill.intensity = L.fill[1];
  if (L.bg) st.scene.background = Array.isArray(L.bg) ? canvasTex(4, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); L.bg.forEach((c, i) => gr.addColorStop(i / (L.bg.length - 1), c)); x.fillStyle = gr; x.fillRect(0, 0, w, h); }) : new THREE.Color(L.bg);
  st.exposure = L.exposure ?? 1;
}

// ---------------------------------------------------------------------------------------------
// OUTBACK WHEAT FARM (Western Australia, 1930s): ochre ground, a golden wheat field (instanced stalks), wire fence,
// windmill pump, gum trees, a tin-roof farmhouse, low hills. Options: { wheat: true, field: [w, d, z0], seed }
// Extras: windmill (.fan), wheatMesh. Spots: field, road, fence, house.
export function outbackFarm(st, o = {}) {
  const { wheat = true, seed = 4, field = [26, 22, -4] } = o; const g = new THREE.Group(); st.add(g); const fx = fxList(); const r = rng(seed);
  const dirt = PR.TEX.plaster('#c9965a', [8, 8]); const gr = texFloor(160, 160, dirt); gr.position.z = -40; g.add(gr);
  const road = texFloor(3.2, 120, PR.TEX.plaster('#b98a58', [1, 30])); road.position.set(-7, 0.01, -20); g.add(road);
  let wheatMesh = null;
  if (wheat) { const [fw, fd, fz] = field; const n = Math.round(fw * fd * 9); const geo = new THREE.ConeGeometry(0.06, 1.0, 4); geo.translate(0, 0.5, 0);
    wheatMesh = new THREE.InstancedMesh(geo, toon('#e0b452'), n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color(); const cs = ['#e0b452', '#d4a242', '#ebc468', '#c99a3a'];
    for (let i = 0; i < n; i++) { const x = (r() - 0.5) * fw, z = fz + (r() - 0.5) * fd; e.set((r() - 0.5) * 0.3, r() * 3, (r() - 0.5) * 0.3); q.setFromEuler(e); const h = 0.5 + r() * 0.3; m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(1, h, 1)); wheatMesh.setMatrixAt(i, m4); wheatMesh.setColorAt(i, col.set(cs[i % 4])); }
    wheatMesh.receiveShadow = true; wheatMesh.castShadow = false; g.add(wheatMesh);
    const fb = texFloor(fw, fd, PR.TEX.plaster('#c8a050', [4, 4])); fb.position.set(0, 0.008, fz); g.add(fb); }
  const fc = PR.fence({ len: 30 }).at(0, 0, field[2] + field[1] / 2 + 0.6); g.add(fc);
  const wm = PR.windmill({ h: 7 }).at(9, 0, -18, -0.4); g.add(wm); fx.push({ update: (t) => (wm.fan.rotation.z = t * 2.2) });
  g.add(PR.gumTree({ s: 1.3, seed: 2 }).at(-11, 0, -14), PR.gumTree({ s: 1.0, seed: 5 }).at(13, 0, -6), PR.gumTree({ s: 1.5, seed: 8 }).at(-16, 0, -32), PR.gumTree({ s: 1.1, seed: 9 }).at(18, 0, -30));
  // farmhouse with a corrugated tin roof
  const house = PR.facade({ w: 6, h: 3.2, d: 4, color: '#e8dcc0', trim: '#8a8a86', windows: 2 }).at(-14, 0, -24, 0.35); g.add(house);
  const hill = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon('#b88a5a')); hill.scale.set(1.6, 0.12, 0.4); hill.position.set(0, 0, -95); hill.userData.noOutline = true; g.add(hill);
  return {
    group: g, fx, update: fx.run, windmill: wm, wheatMesh,
    spots: { field: [0, -4], road: [-7, 2], fence: [0, field[2] + field[1] / 2 + 0.6], house: [-14, -21] },
    cams: { wide: { pos: [0, 3.2, 14], look: [0, 1.5, -4], fov: 44 }, low: { pos: [0.5, 0.6, 8], look: [0, 2.2, -2], fov: 46 } },
  };
}

// ---------------------------------------------------------------------------------------------
// RACING PACK (Frank Hayes Short). Textures for mown grass and a turf course.
const grassTex = (base = '#6fae4a', rep = [20, 20], stripes = true) => { const t = canvasTex(256, 256, (g, w, h) => { const r = rng(9); g.fillStyle = base; g.fillRect(0, 0, w, h);
  if (stripes) { g.fillStyle = shadeHex(base, 0.07); g.fillRect(0, 0, w / 2, h); } for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,220' : '20,60,10'},.06)`; g.fillRect(r() * w, r() * h, 2 + r() * 4, 6 + r() * 8); } }, { repeat: rep }); return t; };
function grassFloor(w, d, base, rep, stripes = true) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toon('#ffffff', { map: grassTex(base, rep, stripes) })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.userData.noOutline = true; return m; }
// instanced crowd of tiny beans (bodies + heads + hats) on tiers; update(t, cheer) bounces them
function beanCrowd(rows, o = {}) { const { seed = 5, colors = ['#c8322a', '#3f6fa8', '#e8c25a', '#f4f0e6', '#3f7a4a', '#7a4a8a', '#d8743a', '#2e3a52', '#f2b8a0'], skins = ['#f3dcc8', '#ecc9aa', '#d2a27e', '#a8714c', '#6e4630'], hats = 0.55 } = o; const r = rng(seed);
  const pts = []; rows.forEach(([x0, x1, y, z, gap]) => { for (let x = x0; x <= x1; x += gap) pts.push([x + (r() - 0.5) * gap * 0.35, y, z + (r() - 0.5) * 0.15]); });
  const n = pts.length; const bodyGeo = new THREE.CapsuleGeometry(0.2, 0.28, 4, 10); const headGeo = new THREE.SphereGeometry(0.2, 12, 10); const hatGeo = new THREE.CylinderGeometry(0.15, 0.2, 0.12, 12);
  const bodies = new THREE.InstancedMesh(bodyGeo, toon('#ffffff'), n), heads = new THREE.InstancedMesh(headGeo, toon('#ffffff'), n), hatM = new THREE.InstancedMesh(hatGeo, toon('#ffffff'), n);
  const col = new THREE.Color(), ph = [], hasHat = []; const m4 = new THREE.Matrix4();
  pts.forEach((p, i) => { bodies.setColorAt(i, col.set(colors[Math.floor(r() * colors.length)])); heads.setColorAt(i, col.set(skins[Math.floor(r() * skins.length)])); hatM.setColorAt(i, col.set(['#2a2428', '#6a5a48', '#e8dcc0', '#3a3a44'][Math.floor(r() * 4)])); ph.push(r() * 6.28); hasHat.push(r() < hats); });
  [bodies, heads, hatM].forEach(m => { m.castShadow = false; m.receiveShadow = true; m.userData.noOutline = true; });
  const grp = new THREE.Group(); grp.add(bodies, heads, hatM);
  const set = (t, cheer = 0) => { pts.forEach(([x, y, z], i) => { const b = cheer * Math.max(0, Math.sin(t * 9 + ph[i])) * 0.22 + Math.sin(t * 1.3 + ph[i]) * 0.015; m4.makeTranslation(x, y + 0.34 + b, z); bodies.setMatrixAt(i, m4); m4.makeTranslation(x, y + 0.86 + b, z); heads.setMatrixAt(i, m4);
    m4.makeTranslation(x, y + (hasHat[i] ? 1.04 : -5) + b, z); hatM.setMatrixAt(i, m4); }); bodies.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = hatM.instanceMatrix.needsUpdate = true; };
  set(0); grp.update = set; return grp; }
// a grandstand: stepped cream tiers full of instanced bean spectators, a slanted roof on posts with bunting.
export function grandstand(o = {}) { const { w = 34, tiers = 6, seed = 5, roof = true } = o; const g = new THREE.Group(); const rows = [];
  for (let i = 0; i < tiers; i++) { const y = 0.6 + i * 0.55, z = -i * 0.9; const st = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, 0.9), toon(i % 2 ? '#e8e0cc' : '#f2ecdc')); st.position.set(0, y - 0.275, z); st.receiveShadow = true; st.castShadow = true; st.userData.noOutline = true; g.add(st);
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, y - 0.55 > 0 ? y - 0.55 : 0.01, 0.9), toon('#d8ceb4')); base.position.set(0, (y - 0.55) / 2, z); base.userData.noOutline = true; g.add(base); rows.push([-w / 2 + 0.6, w / 2 - 0.6, y, z, 0.62]); }
  const front = new THREE.Mesh(new THREE.BoxGeometry(w, 0.7, 0.1), toon('#2f5a3e')); front.position.set(0, 0.35, 0.5); front.userData.noOutline = true; g.add(front);
  const back = new THREE.Mesh(new THREE.BoxGeometry(w, tiers * 0.55 + 3.6, 0.3), toon('#d8ceb4')); back.position.set(0, (tiers * 0.55 + 3.6) / 2, -tiers * 0.9); back.receiveShadow = true; back.userData.noOutline = true; g.add(back);
  const crowd = beanCrowd(rows, { seed }); g.add(crowd);
  if (roof) { const ry = tiers * 0.55 + 3.5; const rf = new THREE.Mesh(new THREE.BoxGeometry(w + 1, 0.18, tiers * 0.9 + 1.6), toon('#2f5a3e')); rf.position.set(0, ry, -tiers * 0.45 + 0.3); rf.rotation.x = -0.12; rf.castShadow = true; rf.userData.noOutline = true; g.add(rf);
    for (let x = -w / 2 + 1; x <= w / 2 - 0.9; x += 5.5) { const pst = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, ry, 8), toon('#f4f2ec')); pst.position.set(x, ry / 2, 0.9); pst.castShadow = true; pst.userData.noOutline = true; g.add(pst); }
    const r = rng(seed + 1), bcol = ['#c8322a', '#f2c230', '#3f6fa8', '#f4f0e6']; const flagGeo = new THREE.ConeGeometry(0.18, 0.42, 3); flagGeo.rotateX(Math.PI); const nF = Math.floor(w / 0.55); const flags = new THREE.InstancedMesh(flagGeo, toon('#ffffff'), nF); const m4 = new THREE.Matrix4(), c = new THREE.Color();
    for (let i = 0; i < nF; i++) { m4.makeTranslation(-w / 2 + 0.3 + i * 0.55, ry - 0.45 + Math.abs(Math.sin(i * 0.8)) * 0.08, 1.05); flags.setMatrixAt(i, m4); flags.setColorAt(i, c.set(bcol[i % 4])); } flags.userData.noOutline = true; g.add(flags); }
  g.crowd = crowd; return g; }
// hedge jump across the course (z from -w/2..w/2): wooden base board + bushy hedge (noise bumps on top)
export function hedgeJump(o = {}) { const { w = 6.6, h = 1.25, seed = 3, color = '#3f7a34' } = o; const r = rng(seed); const g = PR.propGroup();
  g.add(rbox(0.9, h * 0.8, w, color, 0, h * 0.4, 0, 0.12)); for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.32 + r() * 0.12, 12, 9), toon(shadeHex(color, (r() - 0.3) * 0.18))); b.position.set((r() - 0.5) * 0.4, h * 0.78 + r() * 0.12, -w / 2 + 0.3 + (i / 13) * (w - 0.6)); b.scale.y = 0.7; b.castShadow = true; g.add(b); }
  g.add(rbox(0.12, 0.45, w + 0.2, '#f4f2ec', 0.55, 0.22, 0, 0.03)); g.add(rbox(0.12, 0.45, w + 0.2, '#f4f2ec', -0.55, 0.22, 0, 0.03)); outlineGroup(g, 2.2); return g; }
function outlineGroup(g, px) { outline(g, { px }); }
const import_outline = (g, px) => outline(g, { px });
// finish post: tall white pole with a red-and-white disc (faces the course) + a white line across the turf
export function finishPost(o = {}) { const { w = 6.6, line = true } = o; const g = PR.propGroup(); g.add(cyl(0.1, 0.12, 4.2, '#f4f2ec', 0, 2.1, 0, 12));
  const discT = canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#f4f2ec'; x.fillRect(0, 0, W, H); x.fillStyle = '#c8282e'; x.beginPath(); x.moveTo(W / 2, H / 2); x.arc(W / 2, H / 2, W / 2, -Math.PI / 2, 0); x.lineTo(W / 2, H / 2); x.fill(); x.beginPath(); x.moveTo(W / 2, H / 2); x.arc(W / 2, H / 2, W / 2, Math.PI / 2, Math.PI); x.fill(); });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 32), [toon('#c8282e'), toon('#ffffff', { map: discT }), toon('#ffffff', { map: discT })]); disc.rotation.x = Math.PI / 2; disc.position.set(0, 4.4, 0); disc.castShadow = true; g.add(disc);
  import_outline(g, 2.4);
  if (line) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.22, w), toon('#f8f6ee')); l.rotation.x = -Math.PI / 2; l.position.set(0, 0.012, w / 2 + 0.9); l.userData.noOutline = true; l.receiveShadow = true; g.add(l); }
  return g; }

// RACETRACK: a sunny steeplechase course running along X (horses gallop toward +X). Turf strip z in [-w/2, w/2], white rails both
// sides (rail at -w/2-0.5 always; near rail optional), hedge jumps at `jumps` x positions, finish post at `finishX` on the far rail,
// grandstand of instanced beans behind the far rail around the finish, a tree line and hills beyond. `circle: [x, z]` adds a
// winner's circle (ring of flowers on the grass) off the course on the near side. update(t, { cheer }) bounces the crowd.
export function racetrack(st, o = {}) {
  const { len = 160, w = 6.6, jumps = [], finishX = 0, nearRail = true, stand = true, standX = finishX, seed = 6, circle = null, board = null } = o;
  const g = new THREE.Group(); st.add(g); const r = rng(seed);
  const grass = grassFloor(400, 300, '#5f9e3c', [50, 38], false); g.add(grass);
  const turf = grassFloor(len, w + 1.2, '#74b44a', [len / 4, 1]); turf.position.y = 0.004; g.add(turf);
  const railZ = [-(w / 2 + 0.6)].concat(nearRail ? [w / 2 + 0.6] : []);
  const postGeo = new THREE.CylinderGeometry(0.07, 0.07, 1.15, 8); postGeo.translate(0, 0.575, 0);
  for (const z of railZ) { const n = Math.floor(len / 2.4); const posts = new THREE.InstancedMesh(postGeo, toon('#f4f2ec'), n); const m4 = new THREE.Matrix4(); for (let i = 0; i < n; i++) { m4.makeTranslation(-len / 2 + i * 2.4, 0, z); posts.setMatrixAt(i, m4); } posts.castShadow = true; posts.userData.noOutline = true; g.add(posts);
    const rail = rbox(len, 0.14, 0.14, '#f8f6f0', 0, 1.15, z + (z > 0 ? 0.04 : -0.04), 0.05); rail.userData.outlinePx = 1.6; g.add(PR.propGroup(rail)); import_outline(rail, 1.6); }
  const J = jumps.map((x, i) => { const h = hedgeJump({ w: w + 0.4, seed: seed + i }); h.position.set(x, 0, 0); g.add(h); return h; });
  const post = finishPost({ w }); post.position.set(finishX, 0, -(w / 2 + 0.9)); g.add(post);
  let gs = null; if (stand) { gs = grandstand({ w: 40, seed }); gs.position.set(standX, 0, -(w / 2 + 6.5)); g.add(gs); }
  if (board) { const b = PR.oddsBoard(board); b.position.set(board.x ?? finishX - 9, 0, board.z ?? -(w / 2 + 3.2)); g.add(b); }
  // tree line + hills
  for (let i = 0; i < 26; i++) { const t = PR.roundTree({ s: 1.2 + r() * 0.6, seed: seed + i, color: ['#4f8a34', '#5f9a3e', '#46803a'][i % 3] }); t.position.set(-90 + i * 7 + r() * 3, 0, -34 - r() * 10); g.add(t); }
  const hill = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon('#7fa860')); hill.scale.set(2.4, 0.16, 0.5); hill.position.set(0, 0, -95); hill.userData.noOutline = true; g.add(hill);
  let ring = null;
  if (circle) { ring = new THREE.Group(); ring.position.set(circle[0], 0, circle[1]); g.add(ring); const R0 = 3.2;
    const turfC = new THREE.Mesh(new THREE.CircleGeometry(R0, 48), toon('#7cbc52')); turfC.rotation.x = -Math.PI / 2; turfC.position.y = 0.008; turfC.userData.noOutline = true; turfC.receiveShadow = true; ring.add(turfC);
    const fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 8, 6), toon('#ffffff'), 140); const m4 = new THREE.Matrix4(), c = new THREE.Color(), fc = ['#c8282e', '#f2c230', '#f4f0e6', '#e86a8a'];
    for (let i = 0; i < 140; i++) { const a = (i / 140) * Math.PI * 2, rr2 = R0 + 0.15 + (i % 2) * 0.22; m4.makeTranslation(Math.cos(a) * rr2, 0.16 + (i % 3) * 0.03, Math.sin(a) * rr2); fl.setMatrixAt(i, m4); fl.setColorAt(i, c.set(fc[i % 4])); } fl.userData.noOutline = true; fl.castShadow = true; ring.add(fl);
    const hedgeR = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.27, 0.16, 8, 64), toon('#3f7a34')); hedgeR.rotation.x = Math.PI / 2; hedgeR.position.y = 0.08; hedgeR.userData.noOutline = true; ring.add(hedgeR); }
  return { group: g, jumps: J, post, stand: gs, ring, update(t, u = {}) { gs?.crowd.update(t, u.cheer ?? 0); },
    spots: { finish: [finishX, 0], circle }, cams: { low: { pos: [finishX + 2, 0.6, 9], look: [finishX, 2.4, 0], fov: 44 } } };
}
// STABLE: a barn aisle interior. Plank walls, three stall bays with half doors (bays along the back wall, x = -4, 0, 4),
// a window with a warm light shaft, straw floor, hay bales, tools, a lantern and a bench. { dusk: warmer/darker, horseIn: bay index or null }
export function stable(st, o = {}) {
  const { seed = 7, dusk = false } = o; const g = new THREE.Group(); st.add(g); const fx = fxList();
  const fl = texFloor(30, 20, PR.TEX.plaster(dusk ? '#b8945a' : '#c8a868', [6, 4])); fl.position.z = -2; g.add(fl);
  const straw = new THREE.InstancedMesh(new THREE.BoxGeometry(0.32, 0.012, 0.03), toon('#e2c060'), 600); { const r = rng(seed), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < 600; i++) { e.set(0, r() * 3.14, 0); q.setFromEuler(e); m4.compose(new THREE.Vector3((r() - 0.5) * 16, 0.01, -4 + r() * 8), q, new THREE.Vector3(1, 1, 1)); straw.setMatrixAt(i, m4); } } straw.userData.noOutline = true; straw.receiveShadow = true; g.add(straw);
  const wallM = PR.texMat(PR.TEX.planks('#8a5a34', [6, 1], 10)); const back = wallBox(30, 6, 0.3, wallM, 0, 3, -5.2); g.add(back);
  for (const sx of [-1, 1]) g.add(wallBox(0.3, 6, 14, PR.texMat(PR.TEX.planks('#7a4e2e', [3, 1], 8)), sx * 8.5, 3, 0));
  const beam = rbox(30, 0.35, 0.35, '#5a3a22', 0, 5.2, -4.6, 0.04); g.add(PR.propGroup(beam)); import_outline(beam, 2);
  for (const x of [-4, 0, 4]) { const bay = PR.propGroup(rbox(0.22, 3.4, 0.22, '#5a3a22', x - 1.9, 1.7, -3.2, 0.03), rbox(0.22, 3.4, 0.22, '#5a3a22', x + 1.9, 1.7, -3.2, 0.03), rbox(3.6, 1.35, 0.12, '#9a6a3e', x, 0.7, -3.2, 0.03), rbox(3.6, 0.14, 0.18, '#5a3a22', x, 1.42, -3.2, 0.03), rbox(3.8, 0.2, 0.25, '#5a3a22', x, 3.4, -3.2, 0.03));
    for (const dx of [-1.2, 0, 1.2]) bay.add(rbox(0.05, 1.2, 0.04, '#6a4228', x + dx, 0.7, -3.13, 0.01)); import_outline(bay, 2.2); g.add(bay); }
  // window + light shaft on the back wall, upper right
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), toon(dusk ? '#ffb070' : '#fff1c8', { emissive: new THREE.Color(dusk ? '#ff9a50' : '#ffe8b0'), emissiveIntensity: 0.9 })); win.position.set(6.2, 4.2, -5.0); win.userData.noOutline = true; g.add(win);
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 7), new THREE.MeshBasicMaterial({ color: new THREE.Color(dusk ? '#ffb070' : '#fff0c8'), transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false })); shaft.position.set(4.8, 2.4, -2.6); shaft.rotation.set(-0.5, -0.3, 0.45); shaft.userData.noOutline = true; g.add(shaft);
  g.add(PR.hayBale().at(-6.6, 0, -1.6, 0.1), PR.hayBale().at(-6.4, 0, -0.6, -0.15), PR.hayBale().at(-6.5, 0.6, -1.1, 0.05), PR.hayBale().at(6.6, 0, 1.6, 0.3));
  const pf = PR.pitchfork().at(-5.4, 0, -4.7); pf.rotation.x = -0.18; g.add(pf); g.add(PR.bucket().at(2.2, 0, -2.6), PR.bucket({ color: '#8a6a4a' }).at(-1.9, 0, -2.5));
  const lan = PR.lantern().at(-2.0, 3.0, -3.05); g.add(lan); const lg = FX.glow(1.6, '#ffc060', dusk ? 0.55 : 0.3); lg.position.set(-2.0, 3.2, -2.95); g.add(lg);
  const bench = PR.bench({ w: 2.0 }).at(3.0, 0, 0.6, 0); g.add(bench);
  const loose = new THREE.Group(); { const r = rng(seed + 3); for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.025), toon('#e8c868')); s.position.set(-2.5 + (r() - 0.5) * 1.6, 0.02 + r() * 0.08, 0.6 + (r() - 0.5) * 1.2); s.rotation.set(r() * 0.4, r() * 3.14, r() * 0.4); s.userData.noOutline = true; s.castShadow = true; loose.add(s); } } g.add(loose);
  return { group: g, fx, update: fx.run, bench, spots: { aisle: [0, 0.4], bays: [[-4, -3.2], [0, -3.2], [4, -3.2]], bench: [3.0, 0.6], hay: [-2.5, 0.6] },
    cams: { wide: { pos: [0, 2.6, 9], look: [0, 1.6, -2], fov: 46 } } };
}
// PASTURE / PADDOCK: rolling grass, a post-and-rail fence across the middle distance, a big round tree, hills. `paddock: true` =
// white rails + a sign; otherwise plain wood rails. Light comes from the stage (use 'dusk' + sunnySky sunset colours for an evening).
export function pasture(st, o = {}) {
  const { seed = 8, paddock = false, fenceZ = -4, signTxt = null, signSub = '', signX = -3.2, tree = true } = o; const g = new THREE.Group(); st.add(g); const r = rng(seed);
  g.add(grassFloor(400, 300, paddock ? '#68a644' : '#6aa24a', [60, 45], paddock));
  const fence = PR.railFence({ len: 60, color: paddock ? '#f4f2ec' : '#8a6a4a', rails: paddock ? 2 : 3 }).at(0, 0, fenceZ); g.add(fence);
  if (signTxt) g.add(PR.sign({ txt: signTxt, sub: signSub, w: 3.4, h: 1.1 }).at(signX, 0, fenceZ - 0.3));
  if (tree) g.add(PR.roundTree({ s: 1.7, seed: seed }).at(7, 0, fenceZ - 9));
  for (let i = 0; i < 14; i++) { const t = PR.roundTree({ s: 1.1 + r() * 0.5, seed: seed + 10 + i, color: ['#4f8a34', '#5f9a3e', '#46803a'][i % 3] }); t.position.set(-60 + i * 9 + r() * 4, 0, -40 - r() * 10); g.add(t); }
  for (const [x, z, sx] of [[-40, -110, 1.6], [50, -120, 2.0]]) { const hill = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon('#6f9a58')); hill.scale.set(sx, 0.3, 0.6); hill.position.set(x, 0, z); hill.userData.noOutline = true; g.add(hill); }
  return { group: g, fence, update() {}, spots: { center: [0, 0] }, cams: { wide: { pos: [0, 2.4, 9], look: [0, 1.6, -2], fov: 40 } } };
}
export const SETS = { romanStreet, romanHouse, cityGate, outbackFarm, racetrack, stable, pasture };
