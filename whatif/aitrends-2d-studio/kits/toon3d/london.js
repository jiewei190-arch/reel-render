// kits/toon3d/london.js — Georgian London pack for the Toon 3D style (London Beer Flood Short, 1814).
// Props: brick textures, `terrace` (soot-brick house front with sash windows, door + fanlight, parapet, chimneys, optional basement),
// `vat` (giant timber vat: staves + iron hoops, can burst), `brickPanel` (a wall section made of loose bricks that bulge and burst),
// `horseshoeSign` (generic brewery sign), `lantern`, `laundryLine`, `railing`, `topHat`, `bowler`, `coinPouch`, `ledger`, `ladder`, `catwalk`.
// Sets (also added to SETS): `georgianStreet`, `brewery` (vat hall), `breweryYard` (exterior + burstable wall), `woodRoom` ('court' | 'office').
// Everything original and generic: no real brand names or logos. Same conventions as props.js / sets.js
// (feet on y = 0, facing +Z, .at(x, y, z, rotY), sets return { group, spots, cams, update(t), fx, ... }).
//
//   import { SETS } from '/kits/toon3d/sets.js'; import '/kits/toon3d/london.js';   // registers the sets
//   const set = SETS.georgianStreet(st, { seed: 2 });   or   import * as LDN from '/kits/toon3d/london.js'; LDN.vat({ h: 9 })
import { THREE, toon, flat, canvasTex, outline, rbox, box, cyl, ball, torus, blob } from './toon.js';
import * as PR from './props.js';
import * as FX from './fx.js';
import { SETS } from './sets.js';
import { shadeHex } from './rig.js';
import { rng, clamp, noise } from '/engine/core.js';

const G = PR.propGroup;
const done = (g, px = 2.6) => { outline(g, { px }); return g; };
const _tx = new Map(); const cached = (k, f) => (_tx.has(k) ? _tx.get(k) : (_tx.set(k, f()), _tx.get(k)));
const rep = (t, r) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(...r); return c; };
const texFloor = (w, d, tex) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), PR.texMat(tex)); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.userData.noOutline = true; return m; };
const fxList = () => { const L = []; L.run = (t) => L.forEach(f => f.update(t)); return L; };

// ---------- textures ----------
function drawBricks(g, x0, y0, w, h, base, soot, r, bw = 32, bh = 14) {
  g.fillStyle = shadeHex(base, 0.35); g.fillRect(x0, y0, w, h);   // mortar
  for (let j = 0; j * bh < h; j++) { const off = j % 2 ? bw / 2 : 0; for (let i = -1; i * bw < w; i++) { const k = (r() - 0.5) * 0.16 - soot * (0.25 + r() * 0.25) * (1 - (j * bh) / h * 0.6); g.fillStyle = shadeHex(base, k); g.fillRect(x0 + i * bw + off + 1.5, y0 + j * bh + 1.5, bw - 3, bh - 3); } }
}
export const LTEX = {
  // brick(base, rep, soot 0..1): stretcher bond, mortar lines, soot darkening toward the top
  brick: (base = '#9a5a3e', r = [2, 2], soot = 0.3) => rep(cached(`br${base}${soot}`, () => canvasTex(256, 256, (g, w, h) => drawBricks(g, 0, 0, w, h, base, soot, rng(4)))), r),
  flag: (base = '#a8a092', r = [3, 3]) => rep(cached(`fl${base}`, () => canvasTex(256, 256, (g, w, h) => { const rr = rng(6); g.fillStyle = shadeHex(base, -0.3); g.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = shadeHex(base, (rr() - 0.5) * 0.16); g.fillRect(i * 64 + 2, j * 64 + 2 + (i % 2) * 10, 60, 60); } })), r),
  panel: (base = '#7a4e2e', r = [2, 1]) => rep(cached(`pn${base}`, () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = shadeHex(base, -0.25); g.fillRect(0, h * 0.62, w, 8); g.fillRect(0, h - 10, w, 10);
    for (let i = 0; i < 2; i++) { const x = 14 + i * 128; g.strokeStyle = shadeHex(base, -0.3); g.lineWidth = 6; g.strokeRect(x, 16, 100, h * 0.55); g.strokeStyle = shadeHex(base, 0.18); g.lineWidth = 3; g.strokeRect(x + 6, 22, 88, h * 0.55 - 12); g.strokeStyle = shadeHex(base, -0.3); g.lineWidth = 6; g.strokeRect(x, h * 0.66, 100, h * 0.28); } })), r),
  boards: (base = '#8a6040', r = [3, 3]) => rep(PR.TEX.planks(base, [1, 1], 6), r),
};

// terrace house front texture: bricks + sash windows (glazing bars, pale frames), lit or dark glass
function frontTex(o) {
  const { w, h, floors, bays, color, soot, lit, seed, door } = o;
  return cached(`fr${w}${h}${floors}${bays}${color}${soot}${lit}${seed}${door}`, () => canvasTex(512, Math.round(512 * h / w), (g, W, H) => {
    const r = rng(seed); drawBricks(g, 0, 0, W, H, color, soot, r, 26, 11);
    const fh = H / (floors + 0.35), ww = W / bays * 0.42, glassD = '#2a3038', glassL = '#ffc76a';
    for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) {
      if (door && f === 0 && b === door - 1) continue;
      const cx = (b + 0.5) * W / bays, top = H - (f + 1) * fh + fh * 0.18, wh = fh * (f === 1 ? 0.66 : 0.58);
      g.fillStyle = shadeHex(color, -0.45); g.fillRect(cx - ww / 2 - 6, top - 6, ww + 12, wh + 12);   // reveal
      const on = lit && r() < 0.55; g.fillStyle = on ? glassL : glassD; g.fillRect(cx - ww / 2, top, ww, wh);
      if (!on) { g.fillStyle = 'rgba(170,200,230,.22)'; g.beginPath(); g.moveTo(cx - ww / 2, top + wh * 0.5); g.lineTo(cx + ww / 2, top); g.lineTo(cx + ww / 2, top + wh * 0.25); g.lineTo(cx - ww / 2, top + wh * 0.75); g.fill(); }
      g.strokeStyle = '#ece4d4'; g.lineWidth = 5; g.strokeRect(cx - ww / 2, top, ww, wh); g.lineWidth = 3; g.beginPath();
      for (let k = 1; k < 3; k++) { g.moveTo(cx - ww / 2 + (k * ww) / 3, top); g.lineTo(cx - ww / 2 + (k * ww) / 3, top + wh); }
      for (let k = 1; k < 4; k++) { g.moveTo(cx - ww / 2, top + (k * wh) / 4); g.lineTo(cx + ww / 2, top + (k * wh) / 4); } g.stroke();
      g.fillStyle = shadeHex(color, 0.25); g.fillRect(cx - ww / 2 - 8, top - 14, ww + 16, 9);   // flat brick arch
    }
    g.fillStyle = shadeHex(color, -0.35); g.fillRect(0, H - fh * 0.06 - fh * floors, W, 6);
  }));
}

// ---------- props ----------
// terrace({ w, h, floors, bays, d, color, soot, door: bay index 1.. | 0, doorColor, lit, basement: depth | 0, chimney, seed })
// A Georgian terrace house front facing +Z. With basement > 0 the wall continues down to y = -basement with a basement window.
export function terrace(o = {}) {
  const { w = 4.6, h = 8.2, floors = 3, bays = 2, d = 4, color = '#8a5038', soot = 0.35, door = 1, doorColor = '#2a3a34', lit = false, basement = 0, chimney = true, seed = 1, parapet = true } = o;
  const g = G(); const tex = frontTex({ w, h, floors, bays, color, soot, lit, seed, door });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), PR.texMat(tex)); front.position.set(0, h / 2, 0.001); front.receiveShadow = true; front.userData.noOutline = true; g.add(front);
  const blk = new THREE.Mesh(new THREE.BoxGeometry(w, h + basement, d), PR.texMat(LTEX.brick(color, [w / 2, (h + basement) / 2], soot))); blk.position.set(0, (h - basement) / 2, -d / 2); blk.castShadow = blk.receiveShadow = true; blk.userData.noOutline = true; g.add(blk);
  const P = G(); g.add(P);
  const fh = h / (floors + 0.35);
  if (door) { const dx = -w / 2 + (door - 0.5) * w / bays; P.add(rbox(1.1, 2.3, 0.14, doorColor, dx, 1.15, 0.05, 0.03), rbox(1.36, 0.16, 0.24, '#ece4d4', dx, 2.95, 0.08, 0.03), rbox(0.2, 2.5, 0.2, '#ece4d4', dx - 0.68, 1.25, 0.08, 0.04), rbox(0.2, 2.5, 0.2, '#ece4d4', dx + 0.68, 1.25, 0.08, 0.04));
    const fan = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20, 0, Math.PI), flat(lit ? '#ffc76a' : '#2a3038')); fan.position.set(dx, 2.36, 0.03); fan.userData.noOutline = true; P.add(fan); P.add(ball(0.06, '#c9a14a', dx + 0.32, 1.15, 0.14, 8)); P.add(rbox(1.5, 0.12, 0.5, '#bdb6a8', dx, 0.06, 0.25, 0.02)); }
  for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) { if (door && f === 0 && b === door - 1) continue; const cx = -w / 2 + (b + 0.5) * w / bays, top = h - (f + 1) * fh + fh * 0.18, wh = fh * (f === 1 ? 0.66 : 0.58);
    P.add(rbox(w / bays * 0.52, 0.1, 0.22, '#d6cfc0', cx, h - top - wh / (512 / 512) - 0.06 + 0 * wh, 0.1, 0.02)); }
  if (parapet) P.add(rbox(w + 0.04, 0.35, 0.4, shadeHex(color, -0.15), 0, h + 0.17, -0.12, 0.03), rbox(w + 0.1, 0.1, 0.5, '#cfc8b8', 0, h - fh * 0.06 - 0.05, 0.05, 0.02));
  if (chimney) { const cx = (rng(seed)() - 0.5) * w * 0.5; P.add(rbox(1.2, 1.4, 0.8, shadeHex(color, -0.1), cx, h + 0.7, -d * 0.55, 0.04)); for (let i = 0; i < 3; i++) P.add(cyl(0.12, 0.15, 0.45, '#b8643a', cx - 0.35 + i * 0.35, h + 1.6, -d * 0.55, 10)); }
  if (basement) { const bw = 1.4, bh = Math.min(1.4, basement * 0.62); const win = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), flat('#20262c')); win.position.set(w / 4, -basement + 0.25 + bh / 2, 0.01); win.userData.noOutline = true; P.add(win);
    for (let k = 1; k < 3; k++) P.add(box(0.05, bh, 0.05, '#ece4d4', w / 4 - bw / 2 + k * bw / 3, -basement + 0.25 + bh / 2, 0.03)); P.add(box(bw, 0.05, 0.05, '#ece4d4', w / 4, -basement + 0.25 + bh / 2, 0.03));
    g.basementWin = new THREE.Vector3(w / 4, -basement + 0.25 + bh / 2, 0.05); }
  outline(P, { px: 2.2 });
  return g;
}

// vat({ h, r, n, color, hoops, seed }) — a giant timber vat: n staves on pivots (so it can burst), iron hoops, rim, plinth.
// .setBurst(k, age) splays the staves outward (k 0..1) and throws the hoops; .staves, .hoops; .liquidTop (y of the beer inside)
export function vat(o = {}) {
  const { h = 9, r = 2.4, n = 22, color = '#8a5a34', hoops = 6, seed = 3, plinth = true } = o; const rr = rng(seed); const g = G();
  const sw = (2 * Math.PI * r) / n * 1.02, tex = PR.TEX.planks(color, [1, 1], 1);
  const staves = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const pv = new THREE.Group(); pv.position.set(Math.sin(a) * r, plinth ? 0.35 : 0, Math.cos(a) * r); pv.rotation.y = a; g.add(pv);
    const s = rbox(sw, h, 0.16, shadeHex(color, (rr() - 0.5) * 0.14), 0, h / 2, 0, 0.04); pv.add(s); staves.push({ pv, a, k: 0.6 + rr() * 0.6, tw: (rr() - 0.5) * 0.5 }); }
  const inner = cyl(r - 0.05, r - 0.05, h * 0.96, shadeHex(color, -0.35), 0, (plinth ? 0.35 : 0) + h * 0.48, 0, 28); inner.userData.noOutline = true; g.add(inner);
  const HO = []; for (let j = 0; j < hoops; j++) { const y = (plinth ? 0.35 : 0) + 0.5 + (j * (h - 1)) / (hoops - 1); const hp = torus(r + 0.1, 0.075, '#34302e', 0, y, 0); hp.rotation.x = Math.PI / 2; g.add(hp); HO.push({ m: hp, y, vx: (rr() - 0.5) * 2, vz: 1 + rr(), spin: (rr() - 0.5) * 6 }); }
  const rim = torus(r + 0.02, 0.11, shadeHex(color, -0.15), 0, (plinth ? 0.35 : 0) + h, 0); rim.rotation.x = Math.PI / 2; g.add(rim);
  if (plinth) g.add(rbox(r * 2 + 0.8, 0.35, r * 2 + 0.8, '#6a5a4a', 0, 0.175, 0, 0.05));
  done(g, 2.2);
  g.staves = staves; g.hoops = HO; g.h = h; g.r = r; g.top = (plinth ? 0.35 : 0) + h;
  g.setBurst = (k, age = 0) => {
    for (const s of staves) { const kk = clamp(k * s.k); s.pv.rotation.x = kk * 1.25; s.pv.rotation.z = kk * s.tw; s.pv.position.y = (plinth ? 0.35 : 0) - kk * 0.2; }
    rim.visible = k < 0.05; inner.visible = k < 0.4; if (inner.userData.hull) inner.userData.hull.visible = inner.visible; if (rim.userData.hull) rim.userData.hull.visible = rim.visible;
    for (const q of HO) { if (k <= 0) { q.m.position.set(0, q.y, 0); q.m.rotation.set(Math.PI / 2, 0, 0); continue; } const a = age; q.m.position.set(q.vx * a * 3, Math.max(0.1, q.y + 3 * a - 4.9 * a * a), q.vz * a * 3); q.m.rotation.set(Math.PI / 2 + q.spin * a, q.spin * a * 0.5, 0); }
  };
  return g;
}

// brickPanel({ cols, rows, bw, bh, color, seed }) — a wall section of loose bricks (centred on x, bottom at y = 0, face at z = 0).
// .setBulge(k) pushes the middle outward (+Z); .burst(age) throws the bricks (ballistic, they land and tumble); .reset()
export function brickPanel(o = {}) {
  const { cols = 9, rows = 12, bw = 0.5, bh = 0.25, d = 0.36, color = '#8a5038', seed = 9, soot = 0.3 } = o; const r = rng(seed); const g = G(); const B = [];
  const W = cols * bw, H = rows * bh;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols + (j % 2); i++) {
    const off = j % 2 ? -bw / 2 : 0; const x = -W / 2 + off + (i + 0.5) * bw, y = (j + 0.5) * bh; if (x < -W / 2 || x > W / 2) continue;
    const m = rbox(bw * 0.94, bh * 0.88, d, shadeHex(color, (r() - 0.5) * 0.18 - soot * 0.3 * (y / H)), x, y, -d / 2, 0.02); g.add(m);
    B.push({ m, x, y, nx: (2 * x) / W, ny: (2 * y) / H - 1, vx: (x / W) * (2 + r() * 2), vy: 1 + r() * 3, vz: 3.5 + r() * 4, sx: (r() - 0.5) * 9, sy: (r() - 0.5) * 9 });
  }
  const back = box(W, H, 0.05, '#1a120e', 0, H / 2, -d - 0.02); back.userData.noOutline = true; g.add(back);
  done(g, 1.8); g.bricks = B; g.W = W; g.H = H;
  g.setBulge = (k) => { for (const b of B) { const f = Math.max(0, 1 - b.nx * b.nx - b.ny * b.ny); b.m.position.set(b.x, b.y, -d / 2 + k * f * 0.9); b.m.rotation.set(0, 0, 0); } };
  g.burst = (age) => { for (const b of B) { const f = Math.max(0, 1 - b.nx * b.nx - b.ny * b.ny); if (f < 0.12) { b.m.position.set(b.x, b.y, -d / 2); continue; } const a = Math.max(0, age - (1 - f) * 0.12);
    let y = b.y + b.vy * a - 4.9 * a * a; const land = y < bh / 2; y = Math.max(bh / 2, y); const ta = land ? Math.min(a, (b.vy + Math.sqrt(b.vy * b.vy + 9.8 * (b.y - bh / 2))) / 9.8) : a;
    b.m.position.set(b.x + b.vx * ta, y, -d / 2 + b.vz * ta * f); b.m.rotation.set(b.sx * ta, b.sy * ta, 0); } };
  g.reset = () => g.setBulge(0); g.reset(); return g;
}

// horseshoeSign({ txt, color }) — a hanging board on an iron bracket with a gold horseshoe emblem (generic, no real logo)
export function horseshoeSign(o = {}) {
  const { txt = 'BREWERY', color = '#2f4a3a', gold = '#d8b04a' } = o; const g = G();
  g.add(box(0.08, 0.08, 1.6, '#2a2422', 0, 2.1, 0.8), cyl(0.02, 0.02, 0.5, '#2a2422', -0.6, 1.88, 1.4, 6), cyl(0.02, 0.02, 0.5, '#2a2422', 0.6, 1.88, 1.4, 6));
  const board = rbox(1.7, 1.25, 0.1, color, 0, 1.0, 1.4, 0.05); g.add(board);
  const t = cached(`sg${txt}${color}`, () => canvasTex(512, 160, (x, W, H) => { x.fillStyle = color; x.fillRect(0, 0, W, H); x.fillStyle = gold; x.font = '900 88px Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, W / 2, H / 2 + 6); }));
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.45), toon('#ffffff', { map: t })); lab.position.set(0, 0.62, 1.46); lab.userData.noOutline = true; g.add(lab);
  const shoe = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.075, 10, 24, Math.PI * 1.45), toon(gold)); shoe.rotation.z = Math.PI / 2 + (Math.PI * 2 - Math.PI * 1.45) / 2 - Math.PI; shoe.position.set(0, 1.22, 1.47); shoe.castShadow = true; g.add(shoe);
  for (let i = 0; i < 6; i++) { const a = -Math.PI * 0.1 + (i / 5) * Math.PI * 1.2 + Math.PI * 0.95; g.add(ball(0.03, '#6a5420', Math.cos(a) * 0.3, 1.22 + Math.sin(a) * 0.3, 1.53, 6)); }
  return done(g, 2.2);
}
export const lantern = (o = {}) => { const { lit = true } = o; const g = G(rbox(0.32, 0.42, 0.32, '#2a2422', 0, 0.21, 0, 0.03), cyl(0.04, 0.2, 0.14, '#2a2422', 0, 0.48, 0, 8), torus(0.07, 0.015, '#2a2422', 0, 0.6, 0));
  const gl = box(0.26, 0.34, 0.33, lit ? '#ffd27a' : '#2a3038', 0, 0.21, 0); gl.material = flat(lit ? '#ffd27a' : '#2a3038'); g.add(gl); gl.userData.noOutline = true; g.flameAt = new THREE.Vector3(0, 0.22, 0); return done(g, 2); };
// laundryLine({ len, n, seed, colors }) — a line strung along X with cloths; .update(t) makes them sway
export function laundryLine(o = {}) {
  const { len = 6.8, n = 5, seed = 2, colors = ['#e8e2d2', '#c8b48a', '#a8b8c8', '#d8c8b8', '#8a9a7a', '#c89a8a'] } = o; const r = rng(seed); const g = G(cyl(0.012, 0.012, len, '#5a504a', 0, 0, 0, 5).rotateZ(Math.PI / 2)); const cl = [];
  for (let i = 0; i < n; i++) { const pv = new THREE.Group(); pv.position.set(-len / 2 + (i + 0.5 + (r() - 0.5) * 0.4) * len / n, 0, 0); const cw = 0.5 + r() * 0.5, ch = 0.5 + r() * 0.6; pv.add(rbox(cw, ch, 0.03, colors[Math.floor(r() * colors.length)], 0, -ch / 2, 0, 0.01)); g.add(pv); cl.push({ pv, ph: r() * 6 }); }
  done(g, 1.6); g.update = (t) => cl.forEach(c => { c.pv.rotation.x = Math.sin(t * 1.6 + c.ph) * 0.12; }); return g;
}
export const railing = (o = {}) => { const { len = 6, h = 1.1, gap = 0.18 } = o; const g = G(cyl(0.025, 0.025, len, '#1e1c1e', 0, h, 0, 6).rotateZ(Math.PI / 2), cyl(0.02, 0.02, len, '#1e1c1e', 0, 0.12, 0, 6).rotateZ(Math.PI / 2));
  for (let x = -len / 2; x <= len / 2 + 1e-3; x += gap) { g.add(cyl(0.016, 0.016, h + 0.1, '#1e1c1e', x, (h + 0.1) / 2, 0, 5)); const sp = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 6), toon('#1e1c1e')); sp.position.set(x, h + 0.16, 0); g.add(sp); } return done(g, 1.4); };
export const topHat = (o = {}) => { const { color = '#22201f', band = '#5a3a2a' } = o; return done(G(cyl(0.42, 0.42, 0.04, color, 0, 0.02, 0, 24), cyl(0.27, 0.25, 0.55, color, 0, 0.3, 0, 22), cyl(0.255, 0.255, 0.09, band, 0, 0.09, 0, 22)), 2.4); };
export const bowler = (o = {}) => { const { color = '#3a2e26' } = o; const dome = ball(0.28, color, 0, 0.05, 0, 20); dome.scale.set(1, 0.85, 1); return done(G(cyl(0.4, 0.4, 0.035, color, 0, 0.02, 0, 24), dome), 2.4); };
// put a hat on a bean's head (parts.head is centred on the head; R = 0.48)
export function wearHat(b, hat, o = {}) { const { y = 0.36, tilt = -0.08, scale = 1 } = o; hat.position.set(0, y, -0.02); hat.rotation.set(tilt, 0, 0); hat.scale.setScalar(scale); b.parts.head.add(hat); return hat; }
export const coinPouch = (o = {}) => { const { color = '#8a6a3a' } = o; const g = G(); const b = ball(0.2, color, 0, 0.19, 0, 16); b.scale.set(1, 0.95, 0.9); g.add(b, cyl(0.06, 0.09, 0.1, color, 0, 0.4, 0, 10), torus(0.065, 0.018, '#d8b04a', 0, 0.37, 0).rotateX(Math.PI / 2));
  for (let i = 0; i < 3; i++) g.add(cyl(0.07, 0.07, 0.02, '#e8c24a', -0.12 + i * 0.12, 0.44 + i * 0.02, 0.05, 14).rotateX(1.1)); return done(g, 2.2); };
export const coin = () => done(G(cyl(0.09, 0.09, 0.025, '#e8c24a', 0, 0.0125, 0, 16)), 1.6);
export const ledger = (o = {}) => { const g = G(rbox(0.7, 0.08, 0.5, '#5a2a22', 0, 0.04, 0, 0.02), box(0.66, 0.06, 0.46, '#efe6cf', 0.01, 0.05, 0)); return done(g, 1.8); };
export const ladder = (o = {}) => { const { h = 6, w = 0.6 } = o; const g = G(cyl(0.04, 0.04, h, '#7a5a3a', -w / 2, h / 2, 0, 6), cyl(0.04, 0.04, h, '#7a5a3a', w / 2, h / 2, 0, 6)); for (let y = 0.35; y < h; y += 0.42) g.add(cyl(0.03, 0.03, w, '#8a6a48', 0, y, 0, 6).rotateZ(Math.PI / 2)); return done(g, 1.8); };
// catwalk along X at height y with posts and a rail
export const catwalk = (o = {}) => { const { len = 16, y = 6, d = 1.4 } = o; const g = G(rbox(len, 0.16, d, '#7a5a3a', 0, y, 0, 0.03), cyl(0.035, 0.035, len, '#3a2e26', 0, y + 1.0, d / 2 - 0.05, 6).rotateZ(Math.PI / 2));
  for (let x = -len / 2; x <= len / 2 + 1e-3; x += 2) g.add(cyl(0.03, 0.03, 1.0, '#3a2e26', x, y + 0.5, d / 2 - 0.05, 6), box(0.18, y, 0.18, '#5a4030', x, y / 2, -d / 2 + 0.1)); return done(g, 1.8); };

// ---------- sets ----------
// GEORGIAN STREET (St Giles, 1814): a narrow cobbled street running into -Z between soot-brick terraces, laundry lines across,
// a sunken basement "area" with railings and steps along the LEFT houses. Options: { seed, dusk, lit, laundry, far }
// Extras: houses (left/right arrays), basements (world points of the left basement windows), areaX, streetW.
export function georgianStreet(st, o = {}) {
  const { seed = 2, dusk = false, lit = dusk, laundry = true, len = 46, z0 = 8 } = o; const r = rng(seed); const g = new THREE.Group(); st.add(g); const fx = fxList();
  const half = 2.0, padR = 1.3, padL = 0.55, area = 1.1, bdep = 1.8; const xL = -half - padL - area, xR = half + padR; const zc = z0 - len / 2;
  const road = texFloor(half * 2, len, PR.TEX.cobble(dusk ? '#7a7268' : '#8e8676', [3, len / 2])); road.position.set(0, 0, zc); g.add(road);
  const pr = texFloor(padR, len, LTEX.flag('#a39c90', [1, len / 1.5])); pr.position.set(half + padR / 2, 0.08, zc); g.add(pr); g.add(Object.assign(box(0.12, 0.16, len, '#8a8478', half + 0.06, 0.08, zc), { userData: { noOutline: true } }));
  const pl = texFloor(padL, len, LTEX.flag('#a39c90', [1, len / 1.5])); pl.position.set(-half - padL / 2, 0.08, zc); g.add(pl);
  // the sunken area in front of the left houses (floor at -bdep), retaining wall at x = -half - padL
  const af = texFloor(area, len, LTEX.flag('#7a746a', [1, len / 1.5])); af.position.set(-half - padL - area / 2, -bdep, zc); g.add(af);
  const rw = new THREE.Mesh(new THREE.BoxGeometry(0.12, bdep, len), PR.texMat(LTEX.brick('#7a4a36', [len / 2, 1], 0.5))); rw.position.set(-half - padL - 0.06, -bdep / 2, zc); rw.receiveShadow = true; rw.userData.noOutline = true; g.add(rw);
  const rails = []; for (let z = z0 - 1; z > z0 - len + 2; z -= 6) { const rl = railing({ len: 5.6 }).at(-half - padL + 0.02, 0.08, z - 2.8, Math.PI / 2); g.add(rl); rails.push(rl); }
  const cols = ['#8a5038', '#7a4a3a', '#94603e', '#6e4636', '#8a5a44', '#7e5240'], doors = ['#2a3a34', '#3a2a2a', '#2a2e3a', '#4a3424'];
  const left = [], right = [], basements = []; const hw = 4.8;
  for (let i = 0, z = z0 - 0.2; z > z0 - len; i++, z -= hw) {
    const hl = terrace({ w: hw, h: 7.6 + (i % 3) * 0.7, color: cols[(i + 1) % cols.length], doorColor: doors[i % 4], seed: seed * 10 + i, lit: lit && r() < 0.8, basement: bdep, soot: 0.3 + r() * 0.2 }).at(xL, 0, z - hw / 2, Math.PI / 2); g.add(hl); left.push(hl);
    if (hl.basementWin) { const v = hl.basementWin.clone(); hl.updateMatrixWorld(true); basements.push(hl.localToWorld(v)); }
    const hr = terrace({ w: hw, h: 7.2 + ((i + 1) % 3) * 0.8, color: cols[(i + 3) % cols.length], doorColor: doors[(i + 2) % 4], seed: seed * 20 + i, lit: lit && r() < 0.8, soot: 0.3 + r() * 0.2, door: 2 }).at(xR, 0.08, z - hw / 2, -Math.PI / 2); g.add(hr); right.push(hr);
  }
  // steps down into the area (every other house)
  for (let i = 0; i < left.length; i += 2) { const zs = z0 - 0.2 - i * hw - 1.0; for (let k = 0; k < 6; k++) g.add(Object.assign(rbox(area * 0.9, 0.3, 0.32, '#8a847a', -half - padL - area / 2, -bdep + 0.15 + k * 0.3, zs - 0.32 * (6 - k), 0.02), { castShadow: true })); }
  // far end: a house closing the street + a plain spire on the skyline
  g.add(terrace({ w: 9, h: 9, bays: 3, color: '#7a4a3a', seed: seed + 77, lit, door: 2 }).at(0, 0, z0 - len, 0));
  const sp = G(rbox(2.2, 8, 2.2, '#b8ae9c', 0, 4, 0, 0.05), new THREE.Mesh(new THREE.ConeGeometry(1.2, 6, 8), toon('#a8a090')).translateY(11)); outline(sp, { px: 2 }); sp.position.set(6, 6, z0 - len - 14); g.add(sp);
  if (laundry) for (let k = 0; k < 4; k++) { const ll = laundryLine({ len: xR - xL, seed: seed + k, n: 4 + k % 3 }).at((xL + xR) / 2, 4.8 + (k % 2) * 1.1, z0 - 7 - k * 8.5); g.add(ll); fx.push(ll); }
  // street clutter
  g.add(PR.barrel({ color: '#7a5030' }).at(half + 0.7, 0.08, z0 - 4.2), PR.crate({ s: 0.7 }).at(half + 0.75, 0.08, z0 - 5.2, 0.4), PR.cart({ color: '#7a5a3a' }).at(half - 0.6, 0, z0 - 15, Math.PI / 2 + 0.2));
  const lamp = G(cyl(0.05, 0.06, 3.2, '#1e1c1e', 0, 1.6, 0, 8), lantern({ lit })); lamp.children[1].position.y = 3.2; outline(lamp.children[0], { px: 1.8 }); lamp.position.set(half + 0.25, 0.08, z0 - 9); g.add(lamp);
  return {
    group: g, fx, update: fx.run, left, right, basements, areaX: -half - padL - area / 2, areaY: -bdep, streetW: half * 2, xL, xR,
    spots: { center: [0, 2], left: [-1.1, 2], right: [1.1, 2], far: [0, -12], pavement: [half + 0.6, 1] },
    cams: { wide: { pos: [0, 2.4, 10], look: [0, 3.5, -10], fov: 50 }, low: { pos: [0.4, 0.5, 7], look: [0, 4.2, -8], fov: 56 }, medium: { pos: [0, 2.0, 6.5], look: [0, 1.8, 1.5], fov: 36 } },
  };
}

// BREWERY VAT HALL: a tall timber-and-brick hall, a row of giant vats on plinths, a catwalk along the back, barrels and ladders,
// high windows with soft light shafts. Options: { seed, vats: [[x, z, h, r], ...] }. Extras: vats (array), hero (= vats[0]).
export function brewery(st, o = {}) {
  const { seed = 5, vats: VP = [[-1.6, -1.5, 9.5, 2.5], [4.6, -2.6, 8.6, 2.2], [-8.0, -2.8, 8.8, 2.3], [10.2, -4.2, 8.0, 2.1]] } = o; const r = rng(seed); const g = new THREE.Group(); st.add(g); const fx = fxList();
  const fl = texFloor(40, 24, LTEX.flag('#9a9284', [10, 6])); fl.position.z = 2; g.add(fl);
  const back = new THREE.Mesh(new THREE.BoxGeometry(44, 18, 0.6), PR.texMat(LTEX.brick('#8a5038', [14, 6], 0.25))); back.position.set(0, 9, -8.3); back.receiveShadow = true; back.userData.noOutline = true; g.add(back);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(0.6, 18, 24), PR.texMat(LTEX.brick('#7a4a36', [8, 6], 0.25))); sw.position.set(s * 16, 9, 2); sw.receiveShadow = true; sw.userData.noOutline = true; g.add(sw); }
  // high arched windows with light shafts
  for (let i = 0; i < 5; i++) { const x = -12 + i * 6; const w = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3.6), flat('#f4e2b8')); w.position.set(x, 12.5, -7.98); w.userData.noOutline = true; g.add(w);
    const shaft = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 16), new THREE.MeshBasicMaterial({ map: canvasTex(32, 128, (x2, W, H) => { const gr = x2.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,236,200,.5)'); gr.addColorStop(1, 'rgba(255,236,200,0)'); x2.fillStyle = gr; x2.fillRect(0, 0, W, H); }), transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
    shaft.position.set(x + 2.6, 7, -4.8); shaft.rotation.set(-0.45, 0, 0.5); shaft.userData.noOutline = true; g.add(shaft); }
  // timber roof structure
  for (let x = -14; x <= 14; x += 4) g.add(Object.assign(box(0.5, 0.6, 24, '#5a4030', x, 15.4, 2), { castShadow: false }));
  const posts = G(); for (const x of [-12, -5, 1.6, 7.6, 13]) posts.add(rbox(0.55, 15.6, 0.55, '#6a4a30', x, 7.8, -6.8, 0.04)); posts.add(rbox(30, 0.6, 0.6, '#5a4030', 0, 15.2, -6.8, 0.04)); outline(posts, { px: 2 }); g.add(posts);
  g.add(catwalk({ len: 28, y: 9.4, d: 1.6 }).at(0, 0, -6.6));
  const vats = VP.map(([x, z, h, rr2], i) => { const v = vat({ h, r: rr2, seed: seed + i, color: ['#8a5a34', '#7e5430', '#8e6038', '#86582f'][i % 4] }).at(x, 0, z); g.add(v); return v; });
  g.add(ladder({ h: 9.6 }).at(VP[0][0] + VP[0][3] + 0.35, 0, VP[0][1] + 0.6, -0.3));
  // barrels and sacks
  for (let i = 0; i < 6; i++) g.add(PR.barrel({ color: '#7a5030' }).at(7.5 + (i % 3) * 0.85, i < 3 ? 0 : 0.9, 3.0 + (i % 2) * 0.1));
  g.add(PR.barrel().at(-6.0, 0, 2.6), PR.barrel().at(-5.2, 0, 3.1), PR.sack({ color: '#c9b083' }).at(-6.6, 0, 3.6), PR.sack({ color: '#bfa478' }).at(-5.9, 0, 4.0, 0.6), PR.crate().at(9.8, 0, 1.4, 0.3));
  return {
    group: g, fx, update: fx.run, vats, hero: vats[0],
    spots: { hero: [VP[0][0], VP[0][1] + VP[0][3] + 1.4], left: [-4.5, 2], right: [2.2, 2.2], barrels: [7.6, 4.4] },
    cams: { wide: { pos: [0, 4, 22], look: [0, 5, -2], fov: 46 }, low: { pos: [0.5, 0.5, 6], look: [-1.6, 7, -1.5], fov: 60 } },
  };
}

// BREWERY YARD (exterior): the brewery's tall brick front with big timber doors and high windows, the hanging sign, a cobbled
// yard with barrels and a dray cart. A section of plain wall at panelX is a brickPanel (o.panel: true) that can bulge and burst.
export function breweryYard(st, o = {}) {
  const { seed = 6, panel = true, panelX = 5.2, sign = true } = o; const g = new THREE.Group(); st.add(g); const fx = fxList();
  const fl = texFloor(46, 30, PR.TEX.cobble('#8e8676', [12, 8])); fl.position.z = 6; g.add(fl);
  const W = 26, H = 12, wallC = '#8a5038';
  // wall with a hole for the panel: left part, right part, above part
  const pw = 4.5, ph = 3.0; const mat = (w, h) => PR.texMat(LTEX.brick(wallC, [w / 2, h / 2], 0.3));
  const parts = [[-W / 2, panelX - pw / 2, 0, H], [panelX + pw / 2, W / 2, 0, H], [panelX - pw / 2, panelX + pw / 2, ph, H]];
  for (const [x0, x1, y0, y1] of parts) { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, 1), mat(x1 - x0, y1 - y0)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, -0.5); m.castShadow = m.receiveShadow = true; m.userData.noOutline = true; g.add(m); }
  const pan = brickPanel({ cols: 9, rows: 12, bw: pw / 9, bh: ph / 12, d: 1.0, color: wallC, seed }); pan.position.set(panelX, 0, 0); g.add(pan);
  pan.visible = panel;
  const P = G();
  P.add(rbox(W + 0.4, 0.5, 1.4, '#cfc8b8', 0, H + 0.25, -0.3, 0.04), rbox(W, 0.25, 0.3, '#cfc8b8', 0, 4.2, 0.1, 0.03));
  // big arched doors
  P.add(rbox(4.2, 5.2, 0.2, '#4a3424', -3.0, 2.6, 0.05, 0.04), rbox(0.08, 5.0, 0.25, '#2a1e16', -3.0, 2.5, 0.1, 0.02), rbox(4.8, 0.4, 0.4, '#cfc8b8', -3.0, 5.4, 0.1, 0.04));
  for (const y of [1.2, 3.8]) P.add(rbox(4.0, 0.14, 0.26, '#2a2422', -3.0, y, 0.15, 0.02));
  for (let i = 0; i < 5; i++) { const x = -10.5 + i * 5.2; if (Math.abs(x - panelX) < 2.6) continue; P.add(box(1.6, 2.8, 0.06, '#2a3038', x, 8.4, 0.02), rbox(1.9, 0.18, 0.3, '#cfc8b8', x, 6.9, 0.12, 0.02), rbox(1.9, 0.3, 0.3, '#cfc8b8', x, 9.95, 0.12, 0.02)); }
  outline(P, { px: 2.2 }); g.add(P);
  if (sign) g.add(horseshoeSign().at(-0.2, 3.4, 0, 0));
  // neighbouring terraces on both sides (set back), the yard clutter
  g.add(terrace({ w: 6, h: 8, bays: 2, color: '#7a4a3a', seed: seed + 3 }).at(-W / 2 - 3.2, 0, 1.5, 0), terrace({ w: 6, h: 8.6, bays: 2, color: '#8a5a44', seed: seed + 4 }).at(W / 2 + 3.2, 0, 1.5, 0));
  const cartG = PR.cart({ color: '#6a4a30' }).at(-8.2, 0, 4.0, 0.25); g.add(cartG); g.add(PR.barrel().at(-8.4, 1.05, 3.8), PR.barrel().at(-7.6, 1.05, 4.0));
  for (let i = 0; i < 4; i++) g.add(PR.barrel({ color: '#7a5030' }).at(1.6 + i * 0.85, 0, 1.2 + (i % 2) * 0.2));
  return {
    group: g, fx, update: fx.run, panel: pan, panelX,
    spots: { door: [-3, 2.2], barrels: [2.6, 2.8], cart: [-8, 5], panel: [panelX, 3] },
    cams: { wide: { pos: [0, 3, 18], look: [0, 4.5, 0], fov: 46 }, sign: { pos: [1.2, 2.6, 8], look: [-0.2, 4.2, 1.4], fov: 40 } },
  };
}

// WOOD-PANELLED ROOM: { kind: 'court' (judge's bench, jury benches, tall windows) | 'office' (desk, ledger, strongbox, shelves) }
export function woodRoom(st, o = {}) {
  const { kind = 'court', seed = 3 } = o; const g = new THREE.Group(); st.add(g); const fx = fxList(); const Wd = 14, Dp = 9, Hh = 6.5;
  g.add(texFloor(Wd, Dp + 6, LTEX.boards('#7a5236', [4, 4])));
  const pm = PR.texMat(LTEX.panel(kind === 'court' ? '#6e4428' : '#7a5030', [5, 1]));
  const back = new THREE.Mesh(new THREE.PlaneGeometry(Wd, Hh), pm); back.position.set(0, Hh / 2, -Dp / 2); back.receiveShadow = true; g.add(back);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(Dp + 6, Hh), pm); sw.rotation.y = -s * Math.PI / 2; sw.position.set(s * Wd / 2, Hh / 2, 0.5); sw.receiveShadow = true; g.add(sw); }
  const P = G();
  for (const x of [-4.6, 4.6]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3), flat('#e8eef0')); w.position.set(x, 3.6, -Dp / 2 + 0.02); w.userData.noOutline = true; g.add(w); P.add(rbox(1.8, 0.16, 0.3, '#d8cfb8', x, 2.0, -Dp / 2 + 0.12, 0.02)); for (let k = 1; k < 3; k++) P.add(box(0.05, 3, 0.05, '#efe8d8', x - 0.75 + k * 0.5, 3.6, -Dp / 2 + 0.05)); }
  if (kind === 'court') {
    P.add(rbox(5.0, 2.0, 1.2, '#5a3820', 0, 1.0, -3.0, 0.05), rbox(5.3, 0.16, 1.4, '#4a2e1a', 0, 2.05, -3.0, 0.04), rbox(2.0, 0.45, 1.0, '#5a3820', 0, 0.225, -3.9, 0.04));
    P.add(rbox(1.3, 2.6, 0.25, '#7a2a2a', 0, 3.4, -4.25, 0.05), rbox(1.5, 0.2, 0.4, '#d8b04a', 0, 4.8, -4.2, 0.04));
    for (let row = 0; row < 2; row++) P.add(rbox(1.0, 0.5 + row * 0.5, 4.6, '#5a3820', -4.6 - row * 1.1, 0.25 + row * 0.25, -0.6, 0.04), rbox(0.2, 1.1, 4.6, '#4a2e1a', -4.0 - row * 1.1, 0.55 + row * 0.25, -0.6, 0.03));
    P.add(PR.papers({ n: 4, spread: 1.2, seed }).at(0.5, 2.14, -3.0), PR.lamp().at(-1.6, 2.13, -3.0));
  } else {
    P.add(PR.table({ w: 2.6, d: 1.2, h: 1.0, color: '#5a3820' }).at(0, 0, -1.2), ledger().at(-0.4, 1.06, -1.1, 0.2), PR.lamp().at(0.9, 1.06, -1.3));
    P.add(rbox(1.3, 0.9, 0.8, '#3a3a3e', 3.6, 0.45, -2.6, 0.06), rbox(1.36, 0.12, 0.86, '#d8b04a', 3.6, 0.92, -2.6, 0.03));
    P.add(PR.shelf({ seed, w: 2.2 }).at(-4.6, 0, -3.4, 0.25), PR.barrel().at(-2.8, 0, -3.6), PR.plant().at(5.6, 0, -3.6));
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), toon('#ffffff', { map: canvasTex(140, 100, (x, W, H) => { x.fillStyle = '#e8dcbc'; x.fillRect(0, 0, W, H); x.fillStyle = '#7a5030'; x.fillRect(48, 18, 44, 70); x.strokeStyle = '#2a2422'; x.lineWidth = 4; for (const y of [30, 52, 74]) { x.beginPath(); x.moveTo(46, y); x.lineTo(94, y); x.stroke(); } }) })); pic.position.set(0, 3.8, -Dp / 2 + 0.04); g.add(pic);
    P.add(rbox(1.6, 1.2, 0.08, '#c9a14a', 0, 3.8, -Dp / 2 + 0.01, 0.03));
  }
  outline(P, { px: 2.2 }); g.add(P);
  return {
    group: g, fx, update: fx.run,
    spots: kind === 'court' ? { judge: [0, -3.4], juryA: [-4.6, -0.6], juryB: [-5.7, -0.6], dock: [2.6, 1.2] } : { desk: [0, -2.4], front: [0, 0.4], visitor: [1.6, 0.2] },
    cams: { wide: { pos: [0, 3, 10], look: [0, 2, -2], fov: 46 }, medium: { pos: [0, 2.2, 5.2], look: [0, 2, -1], fov: 34 } },
  };
}

Object.assign(SETS, { georgianStreet, brewery, breweryYard, woodRoom });
export { SETS };
