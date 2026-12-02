// Episode 1 · CHAPTER 6 "ned does magic" — shot file (ids = episode1/shotlist.md ch6-001…028), same contract as coldopen.js.
// Graphics (chapter card, rune rings, sparks, comic panels, the wizard hat, stamps) are drawn per shot in OUR tag style:
// every shot is wrapped by fxShot(), whose camFn runs a per-frame `pre` (3D tweaks: lola's-home portals, spell rings,
// basement crack) and whose label getter draws a 2D `post` overlay on the graded frame (same layer as the pilot's tags).
// All characters are our own caricatures (no likeness); masked "other Peters" use original colourways; no logos.
import { THREE, glowSprite, hash } from '../world.js';
import { poseAt, POSES, CAST, at } from '../puppet.js';
import { SHOTS as P, C, card, life, tilt } from '../shots.js';
export { REG, U } from '../shots.js';
const NE = CAST.ned, PE = CAST.peter, ST = CAST.strange, LO = CAST.lola, SP = CAST.spidey;
// two "other Peters": original suit colourways (not any film suit)
const SPV1 = { ...SP, coat: '#2a8a86', coat2: '#1e6a66', skin: '#2a8a86', boots: '#2a8a86', shirt: '#2a8a86', trim: '#2a8a86', suitBlue: '#e8a23a', pants: '#e8a23a' };
const SPV2 = { ...SP, coat: '#7a3aa8', coat2: '#5a2a80', skin: '#7a3aa8', boots: '#7a3aa8', shirt: '#7a3aa8', trim: '#7a3aa8', suitBlue: '#eceae4', pants: '#eceae4' };

// ---------- timeline (shot durations, so camFn's k becomes shot time) ----------
const BD = new URLSearchParams(location.search).get('build') || 'build';
const TL = await (await fetch(`${BD}/tl.json`)).json();
const DUR = Object.fromEntries(TL.shots.map(s => [s.id, s.end - s.start]));
const I = () => window.__internals;
const sm = k => k * k * (3 - 2 * k), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), eo = k => 1 - Math.pow(1 - cl(k), 3);
const pop = k => { k = cl(k); return 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2); };
let T = 0;

// ---------- 3D extras (built on first use, reset every frame so chunked renders stay deterministic) ----------
const X = {};
function portal(scene, { inner = '#3a5a9a', r = 0.9 } = {}) {   // same look as the pilot's sling-ring portal
  const g = new THREE.Group(); const N = 170, pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#ffa63a', size: 0.07, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); g.add(pts);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 6, 48), new THREE.MeshBasicMaterial({ color: '#ffcf6a', fog: false })); g.add(rim);
  const gl = glowSprite('#ff9a2a', 3.4 * r, 0.6); g.add(gl);
  const inn = new THREE.Mesh(new THREE.CircleGeometry(r * 0.98, 40), new THREE.MeshBasicMaterial({ color: inner, transparent: true, opacity: 0.6, fog: false })); g.add(inn);
  const roofT = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 512; const k = c.getContext('2d'), R2 = 256; k.fillStyle = '#1c2650'; k.fillRect(0, 0, 512, 512); k.fillStyle = '#f6f2e0'; k.beginPath(); k.arc(380, 120, 26, 0, 7); k.fill();
    for (let i = 0; i < 9; i++) { const bx = i * 58, bh = 160 + hash(i, 61) * 200; k.fillStyle = '#0e1430'; k.fillRect(bx, 512 - bh, 54, bh); k.fillStyle = '#ffd27a'; for (let j = 0; j < 10; j++) if (hash(i * 9 + j, 62) > 0.5) k.fillRect(bx + 10 + (j % 2) * 22, 512 - bh + 14 + Math.floor(j / 2) * 30, 10, 14); }
    k.fillStyle = '#2a2a3a'; k.fillRect(0, 420, 512, 92); return c; })()); roofT.colorSpace = THREE.SRGBColorSpace;
  const roof = new THREE.Mesh(new THREE.CircleGeometry(r * 0.97, 40), new THREE.MeshBasicMaterial({ map: roofT, fog: false, toneMapped: false })); roof.position.z = 0.005; roof.visible = false; g.add(roof);
  const light = new THREE.PointLight('#ffa63a', 0, 5, 1.5); scene.add(light); scene.add(g); g.visible = false;
  const o = { g, light, inn, roof, set(on, t = 0, s = 1, pos) { g.visible = on && s > 0.01; light.intensity = on ? 3 * cl(s) : 0; if (pos) { g.position.set(...pos); light.position.set(pos[0], pos[1], pos[2] + 0.4); } g.scale.setScalar(Math.max(0.001, s));
    if (!g.visible) return; const p = pg.attributes.position; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + t * 3 + hash(i, 2) * 0.3, rr = r + (hash(i, 3) - 0.5) * 0.12 * r + Math.sin(t * 9 + i) * 0.02; p.setXYZ(i, Math.cos(a) * rr, Math.sin(a) * rr, (hash(i, 4) - 0.5) * 0.1); } p.needsUpdate = true; rim.rotation.z = t; } };
  return o;
}
function lola() { if (!X.lola) { const S = I().sets.lolaHome.scene; X.lola = [portal(S), portal(S, { inner: '#24306a' })]; } return X.lola; }
function spellRings() { const r = I().sets.spell.refs.rings; if (!X.rings) X.rings = r.map(m => m.position.clone()); return r; }
function resetFx() {
  if (X.lola) X.lola.forEach(p => { p.set(false); p.roof.visible = false; });
  if (X.rings) I().sets.spell.refs.rings.forEach((m, i) => { m.visible = true; m.position.copy(X.rings[i]); m.scale.setScalar(1); });
  if (X.crack) I().sets.sanctumBasement.refs.crack.visible = false;
}
const crack = (on) => { X.crack = true; I().sets.sanctumBasement.refs.crack.visible = on; };

// ---------- shot wrapper ----------
function fxShot(id, base, { pre, post, label } = {}) {
  const sh = { ...base }; delete sh.label; const d = DUR[id] || 2, cam = base.cam, lab = label !== undefined ? label : (base.label || null);
  sh.camFn = k => { T = k * d; resetFx(); if (pre) pre(T); const e = sm(k); return { p: cam.p.map((x, j) => x + (cam.p2[j] - x) * e), l: cam.l.map((x, j) => x + (cam.l2[j] - x) * e), fov: cam.fov }; };
  Object.defineProperty(sh, 'label', { enumerable: true, configurable: true, get() { if (post) { const { ctx } = I(); ctx.save(); post(ctx, T, ctx.canvas.width, ctx.canvas.height, ctx.canvas.height > ctx.canvas.width); ctx.restore(); } return lab; } });
  return sh;
}
const proj = v => I().project(v);

// ---------- 2D overlay kit (our tag style: Lilita, cream tag, red rivet, dark-brown ink) ----------
function tag(ctx, text, x, y, size, { rot = -0.04, k = 1, fg = '#3a1a12', bg = '#fbf0d8', lip = '#e8d6b0', rivet = '#c8322e', maxW = 1e9 } = {}) {
  if (k <= 0) return; ctx.save(); ctx.font = `${size}px Lilita`; let tw = ctx.measureText(text).width; if (tw + size * 1.15 > maxW) { size *= maxW / (tw + size * 1.15); ctx.font = `${size}px Lilita`; tw = ctx.measureText(text).width; }
  const pw = tw + size * 1.15, ph = size * 1.3; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(pop(k), pop(k));
  ctx.shadowColor = 'rgba(20,8,4,.5)'; ctx.shadowBlur = size * 0.16; ctx.shadowOffsetY = size * 0.07; ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph * 0.28); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = lip; ctx.beginPath(); ctx.roundRect(-pw / 2, ph / 2 - ph * 0.14, pw, ph * 0.14, [0, 0, ph * 0.28, ph * 0.28]); ctx.fill();
  ctx.fillStyle = rivet; ctx.beginPath(); ctx.arc(-pw / 2 + size * 0.32, -ph * 0.02, size * 0.11, 0, 7); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, size * 0.2, -ph * 0.06); ctx.restore();
}
function sparks(ctx, x, y, r, t, { n = 26, col = '255,190,80', seed = 1, size = 1, spread = 1 } = {}) {   // additive twinkles orbiting/bursting from a point
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const ph = (t * (0.7 + hash(i, seed) * 0.8) + hash(i, seed + 1)) % 1, a = hash(i, seed + 2) * 6.283 + t * 0.6, d = r * (0.25 + ph * spread), sz = size * (3 + 7 * hash(i, seed + 3)) * (1 - ph) * (0.6 + 0.4 * Math.sin(t * 13 + i));
    if (sz <= 0.3) continue; const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d - ph * r * 0.3; const gr = ctx.createRadialGradient(px, py, 0, px, py, sz * 3); gr.addColorStop(0, `rgba(255,250,220,.95)`); gr.addColorStop(0.3, `rgba(${col},.7)`); gr.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = gr; ctx.fillRect(px - sz * 3, py - sz * 3, sz * 6, sz * 6);
    if (i % 3 === 0) { ctx.strokeStyle = `rgba(255,245,210,${0.8 * (1 - ph)})`; ctx.lineWidth = Math.max(1, sz * 0.35); ctx.beginPath(); ctx.moveTo(px - sz * 2.2, py); ctx.lineTo(px + sz * 2.2, py); ctx.moveTo(px, py - sz * 2.2); ctx.lineTo(px, py + sz * 2.2); ctx.stroke(); } }
  ctx.restore();
}
function glow(ctx, x, y, r, col = '255,170,60', a = 0.6) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
function runeRing(ctx, x, y, r, t, { a = 1, sq = 0.38, rot = 0.6, glyphs = true } = {}) {   // a flattened golden rune ring (generic, ours)
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.scale(1, sq); ctx.globalAlpha = a;
  for (const [rr, lw, al] of [[r, r * 0.05, 0.35], [r, r * 0.018, 1], [r * 0.82, r * 0.012, 0.8]]) { ctx.strokeStyle = `rgba(255,196,90,${al})`; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0, 0, rr, 0, 7); ctx.stroke(); }
  if (glyphs) { ctx.fillStyle = 'rgba(255,214,120,.9)'; ctx.font = `${r * 0.13}px Lilita`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const G = '△◇○✦⊕⋈☉'; for (let i = 0; i < 18; i++) { const an = i / 18 * 6.283 + t * rot; ctx.fillText(G[i % G.length], Math.cos(an) * r * 0.91, Math.sin(an) * r * 0.91); } }
  ctx.restore();
}
function cracks(ctx, W, H, t, { seed = 3, n = 4, y0 = 0.05, y1 = 0.5, k = 1 } = {}) {   // glowing multiverse cracks across the sky
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round';
  for (let c = 0; c < n; c++) { const L = cl(k * 1.4 - c * 0.15); if (L <= 0) continue; const pts = []; let x = W * (0.1 + 0.8 * hash(c, seed)), y = H * (y0 + (y1 - y0) * hash(c, seed + 1)); const dir = hash(c, seed + 2) * 6.283; const segs = 9;
    for (let i = 0; i <= segs * L; i++) { pts.push([x, y]); const a = dir + (hash(i + c * 20, seed + 3) - 0.5) * 1.6; x += Math.cos(a) * W * 0.045; y += Math.sin(a) * W * 0.03; }
    for (const [lw, col] of [[W * 0.018, 'rgba(200,96,255,.25)'], [W * 0.007, 'rgba(220,150,255,.7)'], [W * 0.0025, 'rgba(255,240,255,1)']]) { ctx.strokeStyle = col; ctx.lineWidth = lw * (0.85 + 0.15 * Math.sin(t * 8 + c)); ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke(); } }
  ctx.restore();
}
function panel(ctx, x, y, w, h, { col = '#fbf0d8', ink = '#3a1a12', rot = 0, text = '', size = 60, k = 1, dots = '#d8463a' } = {}) {   // blank comic-panel frame (our colours)
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.shadowColor = 'rgba(20,8,4,.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  ctx.fillStyle = col; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip(); ctx.fillStyle = dots; ctx.globalAlpha = 0.22; for (let i = 0; i < 14; i++) for (let j = 0; j < 14; j++) { const r = Math.max(0, 5.5 - (i + j) * 0.45) * w / 400; if (r > 0) { ctx.beginPath(); ctx.arc(w / 2 - 14 - i * 22 * w / 400, -h / 2 + 14 + j * 22 * w / 400, r, 0, 7); ctx.fill(); } } ctx.restore();
  ctx.strokeStyle = ink; ctx.lineWidth = Math.max(6, w * 0.022); ctx.strokeRect(-w / 2, -h / 2, w, h);
  if (text) { ctx.fillStyle = ink; ctx.font = `${size}px Lilita`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 0); }
  ctx.restore();
}
function stamp(ctx, text, x, y, size, k, { col = '#c8322e', rot = -0.14 } = {}) {   // rubber stamp ("fan theory", "retconned")
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const s = 1 + 0.6 * Math.pow(1 - cl(k * 1.6), 2); ctx.scale(s, s); ctx.globalAlpha = cl(k * 2);
  ctx.font = `${size}px Lilita`; const tw = ctx.measureText(text).width; ctx.strokeStyle = col; ctx.lineWidth = size * 0.09; ctx.beginPath(); ctx.roundRect(-tw / 2 - size * 0.35, -size * 0.72, tw + size * 0.7, size * 1.38, size * 0.2); ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.02); ctx.restore();
}
function wizardHat(ctx, x, y, s, t) {   // simple cone hat with stars (generic, ours) — (x,y) = brim centre on the head
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12 + Math.sin(t * 2) * 0.03); ctx.shadowColor = 'rgba(20,8,4,.4)'; ctx.shadowBlur = 14 * s; ctx.shadowOffsetY = 6 * s;
  ctx.fillStyle = '#3a3a9a'; ctx.beginPath(); ctx.moveTo(-120 * s, -10 * s); ctx.quadraticCurveTo(-30 * s, -150 * s, 30 * s, -300 * s); ctx.quadraticCurveTo(70 * s, -300 * s, 95 * s, -270 * s); ctx.quadraticCurveTo(60 * s, -250 * s, 50 * s, -220 * s); ctx.quadraticCurveTo(80 * s, -110 * s, 120 * s, -10 * s); ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#4a4ab4'; ctx.beginPath(); ctx.ellipse(0, -6 * s, 165 * s, 34 * s, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#e8b84a'; ctx.fillRect(-112 * s, -48 * s, 224 * s, 26 * s);
  ctx.fillStyle = '#f2d470'; ctx.font = `${44 * s}px Lilita`; ctx.textAlign = 'center'; for (const [sx, sy] of [[-20, -110], [25, -175], [-45, -60], [40, -80]]) ctx.fillText('✦', sx * s, sy * s);
  ctx.restore();
}
const S1 = (W, H) => Math.min(W, H) / 1080;

// ---------- cast helpers ----------
const lolaSofa = (key, x, st) => card(LO, key, x, -1.92, 'seated', 1.0, st, { y: 0.1 });
const nedSofa = (key, x, st) => card(NE, key, x, -1.9, 'seated', 1.0, st, { y: 0.06 });
const TWO = { ua: [0.6, 0.6], fa: [2.3, 2.3], h: ['point', 'point'] };   // both index fingers up: "two"
const RAISE = { ua: [1.2, 1.2], fa: [1.6, 1.6], h: ['open', 'open'] };    // both palms raised to the rings
const RING_HAND = { ua: [0.12, 0.55], fa: [0.08, 1.9], h: ['side', 'open'] }; // open palm held up toward camera

// ---------- shots ----------
export const SHOTS = {
  // 1 · chapter card: "6 · ned does magic", sparks spell out the title
  'ch6-001': fxShot('ch6-001', { set: 'void', cam: C([0, 1.45, 5.2], [0, 1.25, 0], 0.08, 40),
    cast: [card(NE, 'ned', 0, 0.2, 'full', 0.9, t => ({ ...life(t, 601), pose: poseAt(t, [[0, 'rest'], [1.6, 'pointUp']]), brow: at(t, [[0, 'neutral'], [1.6, 'raised']]), mouth: 'grin', look: [0.2, -0.6], tilt: tilt(t, 0.03) }))] }, {
    post(ctx, t, W, H, V) { const s = S1(W, H), cx = V ? W * 0.45 : W / 2, cy = V ? H * 0.37 : H * 0.2;
      if (V) { const hp = proj([0.34, 1.62, 0.2]); sparks(ctx, hp[0], hp[1], 90 * s, t, { n: 16, seed: 11, size: s }); sparks(ctx, cx, H * 0.45, W * 0.3, t * 0.7, { n: 18, seed: 9, size: 1.2 * s, spread: 0.6 }); return; }
      const title = '6 · ned does magic', rev = cl((t - 0.15) / 1.9); ctx.save(); ctx.font = `${(V ? 104 : 128) * s}px Lilita`; const full = ctx.measureText(title).width; ctx.restore();
      // tag body sized to the full title; text revealed letter by letter with a spark at the pen point
      const size = (V ? 104 : 128) * s * Math.min(1, (W * 0.86) / (full + 150 * s)); ctx.save(); ctx.font = `${size}px Lilita`; const tw = ctx.measureText(title).width; const pw = tw + size * 1.15, ph = size * 1.3, k = eo(t / 0.3);
      ctx.translate(cx, cy); ctx.rotate(-0.03); ctx.scale(pop(k), pop(k)); ctx.shadowColor = 'rgba(20,8,4,.5)'; ctx.shadowBlur = 20 * s; ctx.shadowOffsetY = 9 * s; ctx.fillStyle = '#fbf0d8'; ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph * 0.28); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#e8d6b0'; ctx.beginPath(); ctx.roundRect(-pw / 2, ph / 2 - ph * 0.14, pw, ph * 0.14, [0, 0, ph * 0.28, ph * 0.28]); ctx.fill(); ctx.fillStyle = '#c8322e'; ctx.beginPath(); ctx.arc(-pw / 2 + size * 0.32, -ph * 0.02, size * 0.11, 0, 7); ctx.fill();
      const x0 = -tw / 2 + size * 0.2; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; let x = x0, pen = null; const nIn = Math.floor(rev * title.length + 0.001);
      for (let i = 0; i < title.length; i++) { const ch = title[i], cw = ctx.measureText(ch).width; if (i < nIn) { ctx.fillStyle = i === 0 ? '#c8322e' : '#3a1a12'; ctx.fillText(ch, x, -ph * 0.06); } if (i === nIn) pen = x; x += cw; }
      ctx.restore(); if (pen !== null && rev < 1) sparks(ctx, cx + pen * pop(k), cy - 6 * s, 70 * s, t, { n: 22, seed: 4 });
      sparks(ctx, cx, cy, pw * 0.55, t * 0.7, { n: 18, seed: 9, size: 1.2 * s, spread: 0.6 });
      const hp = proj([0.34, 1.62, 0.2]); sparks(ctx, hp[0], hp[1], 90 * s, t, { n: 16, seed: 11, size: s }); } }),

  // 2 · Peter asks Strange for a spell
  'ch6-002': fxShot('ch6-002', { set: 'sanctum', cam: C([0.2, 1.5, 4.3], [0.1, 1.35, -0.6], 0.07, 36),
    cast: [card(PE, 'peterF', -0.75, -0.7, 'full', 0.8, t => ({ ...life(t, 602), pose: poseAt(t, [[0, 'rest'], [0.5, 'palms']]), brow: 'worried', mouth: at(t, [[0, 'flat'], [0.5, 'o'], [1.4, 'flat']]), look: [0.8, -0.1], turn: 0.25 })),
      card(ST, 'strange', 0.85, -0.9, 'full', 0.8, t => ({ ...life(t, 603), pose: poseAt(t, [[0, 'rest'], [1.2, 'chin']]), brow: at(t, [[0, 'neutral'], [1.2, 'smug']]), mouth: 'flat', look: [-0.8, 0], flip: true }))] }, {
    label: { text: 'doctor strange', world: [0.85, 1.85, -0.9], side: 'right', from: 0.6 } }),
  // 3 · low angle: Strange raises both hands, rune rings ignite
  'ch6-003': fxShot('ch6-003', { set: 'sanctum', cam: C([0.4, 0.75, 2.9], [0.1, 1.75, -0.4], 0.06, 40),
    cast: [card(ST, 'strange', 0.1, -0.4, 'full', 1.0, t => ({ ...life(t, 604), pose: poseAt(t, [[0, 'rest'], [0.35, RAISE]]), brow: 'angry', mouth: 'clench', look: [0, -0.3], tilt: tilt(t, 0.02) }))] }, {
    post(ctx, t, W, H, V) { const s = S1(W, H), ig = eo((t - 0.45) / 0.5); if (ig <= 0) return; const c = proj([0.1, 1.95, -0.25]), r = 330 * s * ig;
      glow(ctx, c[0], c[1], r * 1.3, '255,170,60', 0.35 * ig); runeRing(ctx, c[0], c[1], r, t, { a: ig, sq: 0.42 }); runeRing(ctx, c[0], c[1] + 40 * s, r * 0.66, -t * 1.3, { a: ig * 0.9, sq: 0.42 });
      for (const sx of [-1, 1]) { const h = proj([0.1 + sx * 0.36, 1.78, -0.3]); sparks(ctx, h[0], h[1], 80 * s, t, { n: 14, seed: 5 + sx, size: s }); } } }),

  // 4 · inside the golden rings, Peter holds up one finger: "wait"
  'ch6-004': fxShot('ch6-004', { set: 'spell', cam: C([0.4, 1.4, 3.8], [0, 1.3, -0.5], 0.08),
    cast: [card(PE, 'peterF', 0, 0.4, 'full', 0.8, t => ({ ...life(t, 605), pose: poseAt(t, [[0, 'rest'], [1.0, 'finger']]), brow: at(t, [[0, 'worried'], [1.0, 'raised']]), mouth: at(t, [[0, 'flat'], [1.0, 'o']]), look: [0.6, -0.3], turn: 0.2 }))] }),
  // 4b · "keeps adding exceptions" (bust, finger up)
  'ch6-004b': fxShot('ch6-004b', { ...P.s09a }),
  // 5 · rings stutter and flicker → Strange's irritated side-eye
  'ch6-005': fxShot('ch6-005', { set: 'spell', cam: C([0.1, 1.5, 1.95], [0, 1.45, 0.4], 0.06),
    cast: [card(ST, 'strangeB', 0, 0.4, 'bust', 1.6, t => ({ ...life(t, 606), pose: POSES.rest, brow: at(t, [[0, 'neutral'], [0.6, 'angry']]), mouth: at(t, [[0, 'flat'], [0.6, 'frown']]), look: at(t, [[0, [0, 0]], [0.6, [-0.9, 0.05]]]), lid: 0.35, tilt: -0.04 }))] }, {
    pre(t) { spellRings().forEach((m, i) => { m.visible = Math.sin(t * 31 + i * 2.1) + Math.sin(t * 13 + i) > -0.6; }); } }),
  // 5b · "Not Ned. Not May." — Peter keeps counting exceptions, rings flickering behind him
  'ch6-005b': fxShot('ch6-005b', { set: 'spell', cam: C([0.1, 1.45, 1.9], [0, 1.42, 0.4], 0.06),
    cast: [card(PE, 'peterB', 0, 0.4, 'bust', 1.5, t => ({ ...life(t, 607), pose: poseAt(t, [[0, 'finger'], [0.7, TWO]]), brow: 'raised', mouth: at(t, [[0, 'o'], [0.4, 'flat'], [0.75, 'o']]), look: [0.6, -0.3], tilt: 0.06 }))] }, {
    pre(t) { spellRings().forEach((m, i) => { m.visible = Math.sin(t * 27 + i * 1.7) + Math.sin(t * 11 + i) > -0.9; }); } }),
  // 6 · the rings crack apart
  'ch6-006': fxShot('ch6-006', { ...P.s09b, cam: C([0.3, 1.6, 5.2], [0, 1.4, -0.5], 0.12, 36) }, {
    pre(t) { const k = eo((t - 0.4) / 1.6); spellRings().forEach((m, i) => { m.position.x = X.rings[i].x + (i - 1 || 0.6) * 1.4 * k; m.position.y = X.rings[i].y + (i === 1 ? -0.4 : 0.3) * k; m.scale.setScalar(1 + 0.25 * k); m.visible = !(k > 0.6 && Math.sin(t * 40 + i) > 0.6); }); } }),
  // 7 · basement: a glowing crack in the air
  'ch6-007': fxShot('ch6-007', { set: 'sanctumBasement', cam: C([0.9, 1.45, 2.6], [0.35, 1.35, -0.6], 0.09, 38) }, {
    pre(t) { crack(true); const c = I().sets.sanctumBasement.refs.crack; c.scale.setScalar(0.6 + 0.4 * eo(t / 1.2)); },
    post(ctx, t, W, H) { const p = proj([0.4, 1.4, -0.6]); glow(ctx, p[0], p[1], 260 * S1(W, H), '200,96,255', 0.35 + 0.1 * Math.sin(t * 6)); sparks(ctx, p[0], p[1], 140 * S1(W, H), t, { n: 18, col: '210,140,255', seed: 21, size: S1(W, H) }); } }),
  // 8 · city: portal cracks across the sky (+ a swing through)
  'ch6-008': fxShot('ch6-008', { ...P.s05 }, { post(ctx, t, W, H) { cracks(ctx, W, H, t, { seed: 3, n: 4, k: eo(t / 1.4) }); } }),
  'ch6-008b': fxShot('ch6-008b', { ...P.s16b }, { post(ctx, t, W, H) { cracks(ctx, W, H, t, { seed: 7, n: 5, k: 1 }); } }),
  // 9 · a row of locked glowing cells, original silhouettes behind the glass ("including some villains")
  'ch6-009': fxShot('ch6-009', { set: 'sanctumBasement', cam: C([-1.6, 1.5, 3.4], [0.4, 1.25, -2.6], 0.08, 44) }),
  // 10 · macro insert: the sling ring on Peter's palm
  'ch6-010': fxShot('ch6-010', { set: 'sanctum', cam: C([0.6, 1.42, 1.85], [0.5, 1.35, 0], 0.08),
    cast: [card(PE, 'peterB', 0.3, 0, 'bust', 1.6, t => ({ ...life(t, 608), pose: poseAt(t, [[0, 'rest'], [0.3, RING_HAND]]), brow: 'raised', mouth: at(t, [[0, 'flat'], [0.9, 'o']]), look: [-0.7, 0.3], tilt: -0.05 + tilt(t, 0.02) }))] }, {
    post(ctx, t, W, H, V) { const k = eo((t - 0.45) / 0.3); if (k <= 0) return; const s = S1(W, H), p = proj(V ? RINGPT_V : RINGPT); glow(ctx, p[0], p[1], 120 * s, '255,190,80', 0.5 * k);
      ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(pop(k), pop(k)); ctx.rotate(-0.3); for (const [r, lw, c] of [[40, 15, '#8a5a10'], [40, 10, '#e8b84a'], [40, 3, '#fff0b0']]) { ctx.strokeStyle = c; ctx.lineWidth = lw * s; ctx.beginPath(); ctx.ellipse(0, 0, r * s * 1.35, r * s * 0.95, 0, 0, 7); ctx.stroke(); }
      ctx.strokeStyle = '#e8b84a'; ctx.lineWidth = 9 * s; ctx.beginPath(); ctx.ellipse(54 * s, -2 * s, 26 * s, 34 * s, 0, 0, 7); ctx.stroke(); ctx.restore(); sparks(ctx, p[0], p[1], 80 * s, t, { n: 10, seed: 31, size: s * 0.8 }); if (V) tag(ctx, 'sling ring', W * 0.45, H * 0.13, 110 * s, { k: eo((t - 0.7) / 0.3) }); },
    label: { text: 'sling ring', world: null, side: 'right', from: 0.7 } }),
  // 11 · diagram: ring + hand twirl = portal
  'ch6-011': fxShot('ch6-011', { set: 'void', cam: C([0, 1.5, 5.4], [0, 1.4, 0], 0.05, 40) }, {
    post(ctx, t, W, H, V) { const s = S1(W, H) * (V ? 1.0 : 1.45), cy = V ? H * 0.45 : H * 0.47, xs = V ? [W * 0.43, W * 0.43, W * 0.43] : [W * 0.2, W * 0.5, W * 0.8], ys = V ? [cy - 420 * s, cy, cy + 420 * s] : [cy, cy, cy];
      const k1 = eo(t / 0.3), k2 = eo((t - 0.6) / 0.3), k3 = eo((t - 1.25) / 0.35);
      // 1: the ring
      if (k1 > 0) { ctx.save(); ctx.translate(xs[0], ys[0]); ctx.scale(pop(k1), pop(k1)); ctx.fillStyle = '#fbf0d8'; ctx.shadowColor = 'rgba(20,8,4,.4)'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(0, 0, 150 * s, 0, 7); ctx.fill(); ctx.shadowColor = 'transparent';
        for (const [lw, c] of [[30, '#8a5a10'], [20, '#e8b84a']]) { ctx.strokeStyle = c; ctx.lineWidth = lw * s; ctx.beginPath(); ctx.ellipse(-22 * s, 0, 62 * s, 50 * s, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.ellipse(52 * s, 0, 34 * s, 44 * s, 0, 0, 7); ctx.stroke(); }
        ctx.fillStyle = '#3a1a12'; ctx.font = `${44 * s}px Lilita`; ctx.textAlign = 'center'; ctx.fillText('ring', 0, 118 * s); ctx.restore(); }
      // 2: hand twirl (curved arrow loop)
      if (k2 > 0) { ctx.save(); ctx.translate(xs[1], ys[1]); ctx.scale(pop(k2), pop(k2)); ctx.fillStyle = '#fbf0d8'; ctx.shadowColor = 'rgba(20,8,4,.4)'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(0, 0, 150 * s, 0, 7); ctx.fill(); ctx.shadowColor = 'transparent';
        const a0 = -Math.PI * 0.2, a1 = a0 + Math.PI * 1.7 * cl((t - 0.6) / 0.6); ctx.strokeStyle = '#c8322e'; ctx.lineWidth = 16 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -8 * s, 78 * s, a0, a1); ctx.stroke();
        const ax = Math.cos(a1) * 78 * s, ay = Math.sin(a1) * 78 * s - 8 * s, ta = a1 + Math.PI / 2; ctx.fillStyle = '#c8322e'; ctx.beginPath(); ctx.moveTo(ax + Math.cos(ta) * 30 * s, ay + Math.sin(ta) * 30 * s); ctx.lineTo(ax + Math.cos(ta + 2.2) * 26 * s, ay + Math.sin(ta + 2.2) * 26 * s); ctx.lineTo(ax + Math.cos(ta - 2.2) * 26 * s, ay + Math.sin(ta - 2.2) * 26 * s); ctx.fill();
        ctx.fillStyle = '#3a1a12'; ctx.font = `${44 * s}px Lilita`; ctx.textAlign = 'center'; ctx.fillText('twirl', 0, 118 * s); ctx.restore(); }
      // 3: portal (sparking circle)
      if (k3 > 0) { const r = 120 * s * pop(k3); glow(ctx, xs[2], ys[2], r * 1.8, '255,150,50', 0.45); ctx.save(); ctx.fillStyle = 'rgba(58,90,154,.85)'; ctx.beginPath(); ctx.arc(xs[2], ys[2], r, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffcf6a'; ctx.lineWidth = 8 * s; ctx.stroke(); ctx.restore();
        sparks(ctx, xs[2], ys[2], r * 1.05, t, { n: 40, seed: 12, size: s, spread: 0.25 }); ctx.save(); ctx.fillStyle = '#3a1a12'; ctx.font = `${44 * s}px Lilita`; ctx.textAlign = 'center'; ctx.fillText('portal', xs[2], ys[2] + 175 * s); ctx.restore(); }
      // operators
      ctx.save(); ctx.fillStyle = '#c8322e'; ctx.font = `${120 * s}px Lilita`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (k2 > 0) ctx.fillText('+', (xs[0] + xs[1]) / 2, (ys[0] + ys[1]) / 2); if (k3 > 0) ctx.fillText('=', (xs[1] + xs[2]) / 2, (ys[1] + ys[2]) / 2); ctx.restore(); } }),

  // 12 · lola's living room: Ned and his grandmother on the sofa
  'ch6-012': fxShot('ch6-012', { set: 'lolaHome', cam: C([0.3, 1.35, 2.2], [-0.6, 1.0, -1.8], 0.07, 40),
    cast: [lolaSofa('lola', -1.35, t => ({ ...life(t, 609), pose: POSES.hold, brow: 'neutral', mouth: 'smile', look: [0.6, 0], tilt: tilt(t, 0.02) })),
      card(NE, 'ned', 0.05, -1.3, 'full', 0.8, t => ({ ...life(t, 610), pose: poseAt(t, [[0, 'rest'], [1.6, 'ok']]), brow: 'raised', mouth: 'grin', look: [0.2, -0.3], turn: -0.1 }))] }, {
    label: { text: "ned's lola", world: [-1.35, 1.3, -1.92], side: 'left', from: 0.4 } }),
  // 13 · close-up: slides the ring on, deep breath
  'ch6-013': fxShot('ch6-013', { set: 'lolaHome', cam: C([0.35, 1.47, 0.62], [0.15, 1.42, -1.35], 0.1),
    cast: [card(NE, 'nedB', 0.15, -1.35, 'bust', 1.6, t => ({ ...life(t, 611), pose: poseAt(t, [[0, 'ok'], [1.5, 'fist']]), brow: at(t, [[0, 'worried'], [1.5, 'neutral'], [2.4, 'smug']]), mouth: at(t, [[0, 'flat'], [1.5, 'o'], [2.4, 'smile']]), look: at(t, [[0, [0.3, 0.4]], [1.5, [0, 0]]]), lean: at(t, [[0, 0], [1.5, -0.04]]), tilt: tilt(t, 0.02) }))] }),
  // 14 · a sparking orange circle opens in front of him → mouth 'o', eyebrows to the ceiling
  'ch6-014': fxShot('ch6-014', { set: 'lolaHome', cam: C([1.6, 1.45, 2.4], [0.0, 1.3, -1.2], 0.08, 38),
    cast: [card(NE, 'ned', 0.9, -0.9, 'full', 0.85, t => ({ ...life(t, 612), pose: poseAt(t, [[0, 'point'], [0.45, 'recoil']]), brow: at(t, [[0, 'raised'], [0.45, 'shock']]), browAmt: 1.2, mouth: 'o', look: [-0.8, 0], flip: true, lean: 0.04 }))] }, {
    pre(t) { const k = cl(t / 0.4); lola()[0].set(true, t, k * (1 + 0.1 * Math.max(0, 1 - t / 0.4)), [-0.5, 1.35, -1.6]); } }),
  // 15 · two portals at once, grinning
  'ch6-015': fxShot('ch6-015', { set: 'lolaHome', cam: C([0.4, 1.6, 4.4], [0.0, 1.3, -1.4], 0.06, 40),
    cast: [card(NE, 'ned', 0.2, -0.5, 'full', 0.8, t => ({ ...life(t, 613), pose: poseAt(t, [[0, 'point'], [1.2, 'handsUp']]), brow: 'raised', mouth: 'grin', look: at(t, [[0, [-0.8, 0]], [1.2, [0.8, 0]]]), lean: 0.02 }))] }, {
    pre(t) { const [a, b] = lola(); a.set(true, t, 1, [-1.5, 1.35, -1.6]); b.set(true, t + 1, cl((t - 1.0) / 0.4), [1.8, 1.35, -1.7]); } }),
  // 16 · Lola calmly sips tea
  'ch6-016': fxShot('ch6-016', { set: 'lolaHome', cam: C([-0.9, 1.25, -0.2], [-1.35, 1.12, -1.92], 0.06),
    cast: [lolaSofa('lolaB', -1.35, t => ({ ...life(t, 614), pose: poseAt(t, [[0, 'hold'], [0.5, 'chin'], [1.7, 'hold']]), brow: 'neutral', lid: 0.45, mouth: at(t, [[0, 'smile'], [0.5, 'flat'], [1.7, 'smile']]), look: [0.5, 0], tilt: tilt(t, 0.015) }))] }, {
    pre(t) { lola()[0].set(true, t, 1, [0.8, 1.4, -2.6]); },
    post(ctx, t, W, H) { const s = S1(W, H), up = at(t, [[0, 0], [0.5, 1], [1.7, 0]]), k = up ? eo((t - 0.5) / 0.25) : 1 - eo((t - 1.7) / 0.25), p = proj([-1.35 + 0.15 * U2, 0.95 + 0.33 * k, -1.85]);
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(-0.15 * k); const w = 70 * s; ctx.fillStyle = '#f2efe6'; ctx.strokeStyle = '#3a1a12'; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(-w, -w * 0.6); ctx.lineTo(w, -w * 0.6); ctx.quadraticCurveTo(w * 0.95, w * 0.7, 0, w * 0.75); ctx.quadraticCurveTo(-w * 0.95, w * 0.7, -w, -w * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(w * 1.05, 0, w * 0.32, w * 0.36, 0, 0, 7); ctx.stroke(); ctx.fillStyle = '#c8463a'; ctx.fillRect(-w * 0.8, -w * 0.15, w * 1.6, w * 0.16); ctx.restore();
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const x = p[0] - 30 * s + i * 30 * s, ph = (t * 0.8 + i * 0.33) % 1; ctx.globalAlpha = 0.6 * Math.sin(ph * Math.PI); ctx.beginPath(); ctx.moveTo(x, p[1] - 60 * s - ph * 60 * s); ctx.bezierCurveTo(x + 15 * s, p[1] - 85 * s - ph * 60 * s, x - 15 * s, p[1] - 105 * s - ph * 60 * s, x, p[1] - 130 * s - ph * 60 * s); ctx.stroke(); } ctx.restore(); } }),
  // 17 · a portal shows a rooftop at night; a different masked figure steps through (original suit)
  'ch6-017': fxShot('ch6-017', { set: 'lolaHome', cam: C([1.4, 1.5, 4.0], [0.0, 1.25, -1.6], 0.06, 40),
    cast: [{ ...card(SPV1, 'spideyV1', 0, -1.6, 'full', 0.8, t => ({ ...life(t, 615), pose: poseAt(t, [[0, 'rest'], [1.8, 'wave']]), brow: 'raised', tilt: tilt(t, 0.03) })), get z() { return -1.75 + 0.9 * eo((T - 0.3) / 1.4); } },
      card(NE, 'ned', 1.6, -0.2, 'full', 0.8, t => ({ ...life(t, 616), pose: poseAt(t, [[0, 'rest'], [0.9, 'recoil']]), brow: at(t, [[0, 'raised'], [0.9, 'shock']]), mouth: 'o', look: [-0.8, 0], flip: true }))] }, {
    pre(t) { lola()[0].set(true, t, 1.05, [0, 1.25, -1.8]); lola()[0].roof.visible = true; } }),
  // 18 · close-up: counts on fingers — one, two
  'ch6-018': fxShot('ch6-018', { set: 'lolaHome', cam: C([1.75, 1.43, 1.75], [1.6, 1.4, -0.2], 0.08),
    cast: [card(NE, 'nedB', 1.6, -0.2, 'bust', 1.6, t => ({ ...life(t, 617), pose: poseAt(t, [[0, 'rest'], [0.3, 'finger'], [1.55, TWO]]), brow: at(t, [[0, 'raised'], [1.55, 'shock']]), mouth: at(t, [[0, 'o'], [1.0, 'flat'], [1.55, 'o']]), look: [-0.4, -0.1], tilt: tilt(t, 0.03) }))] }, {
    post(ctx, t, W, H, V) { const s = S1(W, H); const x = V ? W * 0.74 : W * 0.78; tag(ctx, '1', x, H * 0.3, 120 * s, { k: eo((t - 0.45) / 0.25), rot: 0.06 }); tag(ctx, '2', x, H * 0.3 + 190 * s, 120 * s, { k: eo((t - 1.7) / 0.25), rot: -0.05 }); } }),
  // 19 · insert: a dusty book on a pedestal, "years of training" bookmark
  'ch6-019': fxShot('ch6-019', { set: 'sanctum', cam: C([-1.75, 1.6, -0.6], [-2.4, 1.05, -1.6], 0.1, 36) }, {
    post(ctx, t, W, H) { const p = proj([-2.4, 1.15, -1.6]); for (let i = 0; i < 24; i++) { const ph = (t * 0.25 + hash(i, 71)) % 1; ctx.save(); ctx.fillStyle = `rgba(255,236,200,${0.5 * Math.sin(ph * Math.PI)})`; ctx.beginPath(); ctx.arc(p[0] + (hash(i, 72) - 0.5) * 500 * S1(W, H), p[1] - ph * 260 * S1(W, H), 3 * S1(W, H), 0, 7); ctx.fill(); ctx.restore(); } },
    label: { text: 'years of training', world: [-2.4, 1.12, -1.6], side: 'right', from: 0.5 } }),
  // 20 · Ned leans back on the sofa, hands behind his head ("in a living room. in socks.")
  'ch6-020': fxShot('ch6-020', { set: 'lolaHome', cam: C([0.2, 1.4, 1.0], [-0.15, 1.05, -1.9], 0.06, 38),
    cast: [nedSofa('nedSofa', -0.15, t => ({ ...life(t, 618), pose: POSES.headHold, brow: 'smug', mouth: 'grin', lid: 0.3, look: [0.4, -0.2], lean: -0.06, tilt: 0.05 + tilt(t, 0.02) }))] }, {
    pre(t) { lola()[0].set(true, t, 0.45, [1.3, 1.3, -2.3]); } }),
  'ch6-020b': fxShot('ch6-020b', { set: 'lolaHome', cam: C([1.7, 0.85, 1.9], [0.1, 0.8, -1.1], 0.06, 44),
    cast: [card(NE, 'ned', 0.1, -1.1, 'full', 0.8, t => ({ ...life(t, 619), pose: POSES.hips, brow: 'smug', mouth: 'grin', look: [0.6, -0.2], tilt: 0.04 }))] }, {
    post(ctx, t, W, H) { const s = S1(W, H), p = proj([0.1, 0.08, -1.1]); tag(ctx, 'in socks', p[0] + 330 * s, p[1] - 160 * s, 96 * s, { k: eo((t - 0.6) / 0.3), rot: 0.05 }); } }),

  // 21–23 · "fans noticed something": blank comic-panel frames slide in (our colours)
  'ch6-021': fxShot('ch6-021', { set: 'void', cam: C([0, 1.5, 5.4], [0, 1.4, 0], 0.05, 40) }, {
    post(ctx, t, W, H, V) { const s = S1(W, H); const L = V ? [[0.43, 0.42, 0.62, 0.17, -0.05, '#fbf0d8'], [0.43, 0.6, 0.62, 0.17, 0.04, '#f2c14e'], [0.43, 0.24 + 0.0, 0.0, 0.0, 0, '']] : [[0.27, 0.45, 0.24, 0.55, -0.06, '#fbf0d8'], [0.5, 0.5, 0.2, 0.62, 0.03, '#f2c14e'], [0.73, 0.45, 0.24, 0.55, -0.02, '#9ac8e8']];
      L.forEach(([x, y, w, h, r, c], i) => { if (!w) return; const k = eo((t - i * 0.3) / 0.45); panel(ctx, W * x + (1 - k) * W * (i % 2 ? 1 : -1), H * y, W * w, (V ? W : H) * h * (V ? 1 : 1), { col: c, rot: r, k }); });
      stamp(ctx, 'fans noticed', W * (V ? 0.43 : 0.5), H * (V ? 0.51 : 0.5), (V ? 92 : 110) * s, eo((t - 1.0) / 0.3)); } }),
  'ch6-022': fxShot('ch6-022', { set: 'void', cam: C([0.0, 1.43, 1.9], [0.0, 1.4, 0], 0.07),
    cast: [card(NE, 'nedB', 0, 0, 'bust', 1.6, t => ({ ...life(t, 620), pose: poseAt(t, [[0, 'rest'], [0.9, 'chin']]), brow: at(t, [[0, 'raised'], [0.9, 'smug']]), mouth: at(t, [[0, 'o'], [0.9, 'flat']]), look: [-0.5, -0.2], tilt: tilt(t, 0.03) }))] }, {
    post(ctx, t, W, H, V) { const s = S1(W, H); panel(ctx, W * (V ? 0.2 : 0.16), H * 0.28, W * (V ? 0.3 : 0.18), (V ? W * 0.36 : H * 0.36), { col: '#fbf0d8', rot: -0.08, k: 1, text: '?', size: 140 * s });
      panel(ctx, W * (V ? 0.72 : 0.84), H * (V ? 0.3 : 0.34), W * (V ? 0.26 : 0.16), (V ? W * 0.32 : H * 0.32), { col: '#f2c14e', rot: 0.06, k: eo((t - 0.4) / 0.4), text: 'long', size: 70 * s }); } }),
  'ch6-023': fxShot('ch6-023', { set: 'void', cam: C([1.2, 1.7, -2.0], [0, 1.4, 3], 0.05, 40) }, {
    post(ctx, t, W, H, V) { const s = S1(W, H); const k1 = eo(t / 0.4), k2 = eo((t - 1.15) / 0.35);
      panel(ctx, W * (V ? 0.43 : 0.34) - (1 - k1) * W, H * (V ? 0.36 : 0.48), W * (V ? 0.66 : 0.34), V ? W * 0.5 : H * 0.6, { col: '#9ac8e8', rot: 0.04, k: k1, text: '', size: 120 * s });
      panel(ctx, W * (V ? 0.43 : 0.66) + (1 - k2) * W, H * (V ? 0.58 : 0.5), W * (V ? 0.6 : 0.3), V ? W * 0.42 : H * 0.55, { col: '#fbf0d8', rot: -0.05, k: k2 });
      tag(ctx, 'the 80s', W * (V ? 0.43 : 0.34), H * (V ? 0.36 : 0.48), 110 * s, { k: eo((t - 1.1) / 0.3), rot: -0.05 }); } }),
  // 24–26 · Ned in a wizard hat, sparkles ("in the comics")
  'ch6-024': fxShot('ch6-024', { set: 'void', cam: C([0, 1.4, 4.4], [0, 1.15, 0], 0.07, 40),
    cast: [card(NE, 'ned', 0, 0.2, 'full', 0.9, t => ({ ...life(t, 621), pose: poseAt(t, [[0, 'rest'], [0.5, 'pointUp']]), brow: 'smug', mouth: 'grin', look: [0.3, -0.3], tilt: tilt(t, 0.03) }))] }, {
    post(ctx, t, W, H) { const s = S1(W, H), h = proj(HAT_FULL), r = Math.abs(proj([0.3, HAT_FULL[1], HAT_FULL[2]])[0] - h[0]) / 0.3 * 0.0026; wizardHat(ctx, h[0], h[1], r, t); const f = proj([0.3, 1.0, 0.2]); sparks(ctx, f[0], f[1], 120 * s, t, { n: 24, seed: 41, size: s }); sparks(ctx, W / 2, H * 0.45, W * 0.3, t * 0.5, { n: 18, seed: 42, size: s * 1.2, spread: 0.7 }); },
    label: { text: 'in the comics', world: [0.25, 1.35, 0.2], side: 'left', from: 0.4 } }),
  'ch6-025': fxShot('ch6-025', { set: 'void', cam: C([0.0, 1.5, 2.4], [0.0, 1.45, 0], 0.12),
    cast: [card(NE, 'nedB', 0, 0, 'bust', 1.6, t => ({ ...life(t, 622), pose: poseAt(t, [[0, 'rest'], [0.6, 'ok']]), brow: at(t, [[0, 'smug'], [0.3, 'raised']]), mouth: at(t, [[0, 'grin'], [0.3, 'o'], [1.2, 'grin']]), look: [0.4, -0.1], tilt: 0.05 + tilt(t, 0.02) }))] }, {
    post(ctx, t, W, H, V) { const s = S1(W, H), h = proj(HAT_BUST), r = Math.abs(proj([0.3, HAT_BUST[1], HAT_BUST[2]])[0] - h[0]) / 0.3 * 0.0026 * (V ? 0.72 : 1); wizardHat(ctx, h[0], h[1] - (V ? H * 0.08 : 0), r, t); sparks(ctx, h[0], h[1] - 200 * s, 260 * s, t, { n: 22, seed: 43, size: s * 1.2 });
      stamp(ctx, 'retconned', V ? W * 0.43 : W * 0.75, V ? H * 0.8 : H * 0.62, (V ? 84 : 110) * s, eo((t - 0.2) / 0.3)); } }),
  'ch6-026': fxShot('ch6-026', { set: 'void', cam: C([0.3, 1.35, 1.95], [0.25, 1.28, 0], 0.08),
    cast: [card(NE, 'nedB', 0, 0, 'bust', 1.6, t => ({ ...life(t, 623), pose: poseAt(t, [[0, 'rest'], [0.2, 'finger']]), brow: 'raised', mouth: 'o', look: [0.6, -0.5], tilt: 0.04 }))] }, {
    post(ctx, t, W, H) { const s = S1(W, H), f = proj(FINGER_BUST); glow(ctx, f[0], f[1], 200 * s, '255,170,60', 0.5); sparks(ctx, f[0], f[1], 160 * s, t, { n: 30, seed: 44, size: 1.3 * s }); },
    label: { text: 'apprentice', world: null, side: 'left', from: 0.5 } }),
  // 27 · close-up: holds his hand up, sparks flicker on his fingertips ("a lot of people thought...") — fan theory
  'ch6-027': fxShot('ch6-027', { set: 'nedRoom', cam: C([0.6, 1.42, 1.95], [0.6, 1.4, 0], 0.08),
    cast: [card(NE, 'nedB', 0.6, 0, 'bust', 1.6, t => ({ ...life(t, 624), pose: poseAt(t, [[0, 'rest'], [0.3, 'finger']]), brow: at(t, [[0, 'raised'], [1.9, 'smug']]), mouth: at(t, [[0, 'o'], [1.9, 'grin']]), look: [0.5, -0.4], tilt: 0.05 + tilt(t, 0.02) }))] }, {
    post(ctx, t, W, H, V) { const s = S1(W, H), f = proj([FINGER_BUST[0] + 0.6, FINGER_BUST[1], FINGER_BUST[2]]), fl = 0.6 + 0.4 * Math.sin(t * 17) * Math.sin(t * 5.3); glow(ctx, f[0], f[1], 160 * s, '255,170,60', 0.45 * fl); sparks(ctx, f[0], f[1], 110 * s, t, { n: 20, seed: 45, size: s * fl });
      stamp(ctx, 'fan theory', V ? W * 0.43 : W * 0.8, V ? H * 0.3 : H * 0.2, (V ? 90 : 96) * s, eo((t - 0.5) / 0.3), { rot: -0.1 }); } }),
  // 28 · insert: the empty chair, a faint spark hovering over it
  'ch6-028': fxShot('ch6-028', { ...P.s14a, cam: C([-0.55, 1.4, 0.75], [-1.6, 1.0, -1.25], 0.1, 36) }, {
    post(ctx, t, W, H) { const s = S1(W, H), p = proj([-1.6, 1.35 + 0.04 * Math.sin(t * 2), -1.2]), fl = 0.55 + 0.45 * Math.sin(t * 3.1) * Math.sin(t * 1.7 + 1); glow(ctx, p[0], p[1], 220 * s, '255,170,60', 0.5 * fl + 0.2); sparks(ctx, p[0], p[1], 90 * s, t, { n: 10, seed: 46, size: 0.9 * s }); } }),
};
// tuned overlay anchors (world points; checked on stills)
var RINGPT_V = [0.45, 1.0, 0.15], V0 = () => I().ctx.canvas.height > I().ctx.canvas.width, RINGPT = [0.95, 1.12, 0.02], U2 = 1, HAT_FULL = [0, 1.33, 0.2], HAT_BUST = [0, 1.5, 0], FINGER_BUST = [0.55, 1.03, 0.02];
// labels that point at an overlay prop
SHOTS['ch6-010'] && Object.defineProperty(SHOTS['ch6-010'], 'label', { enumerable: true, configurable: true, get: (g => () => { g(); if (V0()) return null; const R0 = RINGPT; return { text: 'sling ring', world: [R0[0], R0[1] + 0.06, R0[2]], side: V0() ? 'left' : 'right', from: 0.7 }; })(Object.getOwnPropertyDescriptor(SHOTS['ch6-010'], 'label').get) });
SHOTS['ch6-026'] && Object.defineProperty(SHOTS['ch6-026'], 'label', { enumerable: true, configurable: true, get: (g => () => { g(); return { text: 'apprentice', world: [FINGER_BUST[0], FINGER_BUST[1] + 0.05, FINGER_BUST[2]], side: 'left', from: 0.5 }; })(Object.getOwnPropertyDescriptor(SHOTS['ch6-026'], 'label').get) });
