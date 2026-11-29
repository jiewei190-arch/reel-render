// lib.js — tiny deterministic 2D "flat cartoon" toolkit on Canvas2D.
// Everything is a pure function of (frame, seed): no Math.random, no wall clock.
'use strict';
const W = 1080, H = 1920, FPS = 24;

// ---------- random / noise ----------
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash(n) { n = (n << 13) ^ n; return 1 - ((n * (n * n * 15731 + 789221) + 1376312589) & 0x7fffffff) / 1073741824; }
function noise1(x, s = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i + s * 9173) * (1 - u) + hash(i + 1 + s * 9173) * u; }
function fbm(x, s = 0) { return noise1(x, s) * 0.6 + noise1(x * 2.1, s + 3) * 0.3 + noise1(x * 4.3, s + 7) * 0.1; }
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---------- colour ----------
function hex(c) { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
function rgb(a, al = 1) { return al >= 1 ? `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})` : `rgba(${a[0] | 0},${a[1] | 0},${a[2] | 0},${al})`; }
function mix(c1, c2, t, al = 1) { const a = hex(c1), b = hex(c2); return rgb([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], al); }
function mixh(c1, c2, t) { const a = hex(c1), b = hex(c2); const h = v => Math.round(v).toString(16).padStart(2, '0'); return '#' + [0, 1, 2].map(i => h(lerp(a[i], b[i], t))).join(''); }
const shadeOf = (c, k = 0.35, tint = '#2a1b4a') => mixh(c, tint, k); // shadows go cool/purple, not grey
const rimOf = (c, k = 0.55, light = '#ffd9a0') => mixh(c, light, k);

// ---------- hand-drawn paths ----------
// Smooth closed (or open) curve through points (Catmull-Rom -> bezier), with seeded wobble.
// BOIL: live (animated) layers re-jitter their outlines every 3 frames, like hand-drawn line boil.
const BOIL = { k: 0, amt: 0 };
function blob(pts, jit = 0, seed = 1, closed = true) {
  const r = rng(seed); const p = []; const rb = rng((seed * 7919 + BOIL.k * 104729) | 0); const ba = BOIL.amt;
  for (let i = 0; i < pts.length; i += 2) p.push([pts[i] + (r() - 0.5) * jit + (ba ? (rb() - 0.5) * ba : 0), pts[i + 1] + (r() - 0.5) * jit + (ba ? (rb() - 0.5) * ba : 0)]);
  const n = p.length, P = new Path2D(); const g = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
  P.moveTo(p[0][0], p[0][1]);
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    P.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (closed) P.closePath(); return P;
}
// Polygon whose edges bow slightly (hand-ruled, not CAD).
function wpoly(pts, bow = 3, seed = 1, closed = true) {
  const r = rng(seed); const P = new Path2D(); const n = pts.length / 2;
  P.moveTo(pts[0], pts[1]);
  const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const ax = pts[2 * i], ay = pts[2 * i + 1], bx = pts[(2 * i + 2) % (2 * n)], by = pts[(2 * i + 3) % (2 * n)];
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1; const o = (r() - 0.5) * 2 * bow * Math.min(1, L / 120);
    P.quadraticCurveTo((ax + bx) / 2 - dy / L * o + (r() - 0.5) * bow, (ay + by) / 2 + dx / L * o, bx, by);
  }
  if (closed) P.closePath(); return P;
}
const wrect = (x, y, w, h, bow = 3, seed = 1) => wpoly([x, y, x + w, y, x + w, y + h, x, y + h], bow, seed);
function ellipse(cx, cy, rx, ry, jit = 0, seed = 1, n = 10) { const a = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; a.push(cx + Math.cos(t) * rx, cy + Math.sin(t) * ry); } return blob(a, jit, seed); }

// ---------- toon fill: base + cel shadow + rim light + outline ----------
// L = direction TO the key light (unit-ish), R = direction to the rim/back light.
function toon(ctx, P, o) {
  ctx.save();
  ctx.fillStyle = o.base; ctx.fill(P);
  ctx.save(); ctx.clip(P);
  if (o.inner) o.inner(ctx);
  if (o.wash !== 0 && WASH) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = o.wash ?? 0.5; ctx.fillStyle = pat(ctx, WASH); ctx.fill(P); ctx.restore(); }
  if (o.grad) { ctx.fillStyle = o.grad; ctx.fill(P); }
  if (o.shade && o.so) { const Q = new Path2D(); Q.addPath(P); Q.addPath(P, new DOMMatrix().translate(o.L[0] * o.so, o.L[1] * o.so)); ctx.fillStyle = o.shade; ctx.fill(Q, 'evenodd');
    if (o.hatch !== 0 && HATCH && o.so >= 10) { ctx.save(); ctx.clip(Q, 'evenodd'); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = o.hatch ?? 0.55; ctx.fillStyle = pat(ctx, HATCH); ctx.fill(P); ctx.restore(); } }
  if (o.shade2 && o.so2) { const Q = new Path2D(); Q.addPath(P); Q.addPath(P, new DOMMatrix().translate(o.L[0] * o.so2, o.L[1] * o.so2)); ctx.fillStyle = o.shade2; ctx.fill(Q, 'evenodd'); }
  if (o.rim && o.ro) { const Q = new Path2D(); Q.addPath(P); Q.addPath(P, new DOMMatrix().translate(-o.R[0] * o.ro, -o.R[1] * o.ro)); ctx.fillStyle = o.rim; ctx.fill(Q, 'evenodd'); }
  if (o.rim2 && o.ro2) { const Q = new Path2D(); Q.addPath(P); Q.addPath(P, new DOMMatrix().translate(-o.R2[0] * o.ro2, -o.R2[1] * o.ro2)); ctx.fillStyle = o.rim2; ctx.fill(Q, 'evenodd'); }
  if (o.after) o.after(ctx);
  if (o.pool !== 0) { ctx.lineJoin = 'round'; ctx.strokeStyle = o.poolc || 'rgba(70,25,50,0.16)'; ctx.lineWidth = o.pool || 12; ctx.stroke(P); } // watercolour edge pooling
  ctx.restore();
  if (o.line !== 0) { ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = o.ink || '#24140f'; ctx.lineWidth = o.line || 5; ctx.stroke(P); }
  ctx.restore();
}
function ink(ctx, P, w = 4, c = '#24140f') { ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(P); ctx.restore(); }
function fill(ctx, P, c) { ctx.fillStyle = c; ctx.fill(P); }
// tapered brush stroke along a polyline (thick in the middle, thin at the ends) - reads as hand-inked
function brush(ctx, pts, w, c, seed = 1) {
  const n = pts.length / 2; if (n < 2) return; const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); const dx = pts[2 * b] - pts[2 * a], dy = pts[2 * b + 1] - pts[2 * a + 1], d = Math.hypot(dx, dy) || 1;
    const t = i / (n - 1), ww = w * (0.25 + 0.75 * Math.sin(Math.PI * t)) / 2;
    L.push(pts[2 * i] - dy / d * ww, pts[2 * i + 1] + dx / d * ww); R.unshift(pts[2 * i] + dy / d * ww, pts[2 * i + 1] - dx / d * ww);
  }
  ctx.fillStyle = c; ctx.fill(blob(L.concat(R), 0, seed));
}

// ---------- gradients / glow ----------
function lin(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([t, c]) => g.addColorStop(t, c)); return g; }
function rad(ctx, x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([t, c]) => g.addColorStop(t, c)); return g; }
function glow(ctx, x, y, r, c, a = 1, mode = 'lighter') { ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a; ctx.fillStyle = rad(ctx, x, y, 0, r, [[0, c], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }

// ---------- canvases ----------
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// Static layers are rendered once (in world coords, with margin and supersampling) and then
// blitted with the per-frame camera transform. This keeps 1000s of shelf items cheap.
const LAYER_CACHE = new Map();
const MARGIN = 360, SS = 1.35;
function cachedLayer(key, draw) {
  if (LAYER_CACHE.has(key)) return LAYER_CACHE.get(key);
  const c = canvas(Math.ceil((W + 2 * MARGIN) * SS), Math.ceil((H + 2 * MARGIN) * SS)); const x = c.getContext('2d');
  x.scale(SS, SS); x.translate(MARGIN, MARGIN); draw(x); LAYER_CACHE.set(key, c); return c;
}
// camera: {x,y,z(zoom),rot}; p = parallax depth (0 = infinitely far, 1 = subject plane, >1 = foreground)
function camApply(ctx, cam, p) {
  const z = 1 + (cam.z - 1) * p;
  ctx.translate(W / 2, H / 2); if (cam.rot) ctx.rotate(cam.rot * p); ctx.scale(z, z); ctx.translate(-W / 2 - cam.x * p, -H / 2 - cam.y * p);
}
function drawLayer(ctx, cam, p, key, draw) { const c = cachedLayer(key, draw); ctx.save(); camApply(ctx, cam, p); ctx.drawImage(c, -MARGIN, -MARGIN, c.width / SS, c.height / SS); ctx.restore(); }
function liveLayer(ctx, cam, p, draw) { ctx.save(); camApply(ctx, cam, p); BOIL.amt = 2.2; draw(ctx); BOIL.amt = 0; ctx.restore(); }

// ---------- textures ----------
let GRAIN = null, PAPER = null, WASH = null, HATCH = null; const PATS = new WeakMap();
function pat(ctx, c) { let m = PATS.get(ctx); if (!m) PATS.set(ctx, m = new Map()); if (!m.has(c)) m.set(c, ctx.createPattern(c, 'repeat')); return m.get(c); }
function makeTextures() {
  const r = rng(77);
  GRAIN = []; for (let k = 0; k < 4; k++) { const c = canvas(384, 384), x = c.getContext('2d'); const id = x.createImageData(384, 384); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() - 0.5) * 190; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } x.putImageData(id, 0, 0); GRAIN.push(c); }
  // WASH: soft watercolour blotches + granulation, used multiplied inside every fill
  WASH = canvas(512, 512); { const x = WASH.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) { const px = r() * 512, py = r() * 512, rr = 20 + r() * 90; for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { x.fillStyle = rad(x, px + dx, py + dy, 0, rr, [[0, `rgba(${150 + r() * 60 | 0},${120 + r() * 60 | 0},${140 + r() * 60 | 0},${0.05 + r() * 0.08})`], [1, 'rgba(255,255,255,0)']]); x.fillRect(px + dx - rr, py + dy - rr, rr * 2, rr * 2); } }
    const id = x.getImageData(0, 0, 512, 512); for (let i = 0; i < id.data.length; i += 4) { const g = (r() - 0.5) * 22; id.data[i] += g; id.data[i + 1] += g; id.data[i + 2] += g; } x.putImageData(id, 0, 0); }
  // HATCH: loose diagonal pen hatching (white background so it can be multiplied)
  HATCH = canvas(256, 256); { const x = HATCH.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(70,40,90,0.55)'; x.lineCap = 'round';
    for (let k = -256; k < 512; k += 11) { x.lineWidth = 1.2 + r() * 1.3; x.beginPath(); const j = (r() - 0.5) * 4; x.moveTo(k + j, 256 + 4); x.lineTo(k + 256 + j + (r() - .5) * 6, -4); x.stroke(); } }
  PAPER = canvas(W, H); const x = PAPER.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { // paper fibres
    const px = r() * W, py = r() * H, a = r() * Math.PI, l = 8 + r() * 40; x.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.09)'; x.lineWidth = 0.6 + r() * 1.4; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l / 2 + (r() - .5) * 6, py + Math.sin(a) * l / 2 + (r() - .5) * 6, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
  }
  for (let i = 0; i < 220; i++) { const px = r() * W, py = r() * H, rr = 30 + r() * 160; x.fillStyle = rad(x, px, py, 0, rr, [[0, r() < .5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)'], [1, 'rgba(128,128,128,0)']]); x.fillRect(px - rr, py - rr, 2 * rr, 2 * rr); }
}

// ---------- post: bloom, grade, vignette, paper, grain ----------
const SMALL = { c: null };
function post(ctx, f, g) {
  // g: { warm:'#ff9a4a', warmA:.18, cool:'#1d2450', coolA:.25, bloom:.45, vig:.55, lift:'#2a1830' }
  const cv = ctx.canvas;
  if (g.bloom) {
    if (!SMALL.c) { SMALL.c = canvas(W / 4, H / 4); SMALL.b = canvas(W / 4, H / 4); }
    const s = SMALL.c.getContext('2d'); s.clearRect(0, 0, W / 4, H / 4); s.filter = 'brightness(0.9) contrast(1.9) saturate(1.4)'; s.drawImage(cv, 0, 0, W / 4, H / 4); s.filter = 'none';
    const b = SMALL.b.getContext('2d'); b.clearRect(0, 0, W / 4, H / 4); b.filter = 'blur(10px)'; b.drawImage(SMALL.c, 0, 0); b.filter = 'none';
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = g.bloom; ctx.drawImage(SMALL.b, 0, 0, W, H); ctx.restore();
  }
  ctx.save();
  // split-tone grade: cool shadows (multiply-ish via soft-light), warm highlights
  if (g.cool) { ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = g.coolA ?? 0.3; ctx.fillStyle = lin(ctx, 0, H, 0, 0, [[0, g.cool], [1, g.cool2 || g.cool]]); ctx.fillRect(0, 0, W, H); }
  if (g.warm) { ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = g.warmA ?? 0.25; ctx.fillStyle = rad(ctx, g.wx ?? W * 0.6, g.wy ?? H * 0.35, 0, H * 0.9, [[0, g.warm], [1, 'rgba(128,128,128,0)']]); ctx.fillRect(0, 0, W, H); }
  if (g.lift) { ctx.globalCompositeOperation = 'lighten'; ctx.globalAlpha = 1; ctx.fillStyle = g.lift; ctx.fillRect(0, 0, W, H); } // milky blacks = "printed" look
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 1;
  ctx.fillStyle = rad(ctx, W / 2, H * 0.48, H * 0.28, H * 0.75, [[0, 'rgba(255,255,255,1)'], [1, `rgba(${g.vigc || '40,20,40'},1)`]]); ctx.globalAlpha = g.vig ?? 0.5; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = g.paper ?? 0.35; ctx.drawImage(PAPER, 0, 0);
  const gr = GRAIN[f % 4]; const r = rng(f * 31 + 7); ctx.globalAlpha = g.grain ?? 0.07; ctx.translate(-r() * 384, -r() * 384);
  ctx.fillStyle = ctx.createPattern(gr, 'repeat'); ctx.fillRect(0, 0, W + 400, H + 400);
  ctx.restore();
}

// ---------- captions ----------
function caption(ctx, text, age) {
  if (!text) return;
  const pop = age < 4 ? [0.72, 1.12, 1.04, 1.0][age] : 1; // 4-frame pop-in
  ctx.save(); ctx.translate(W / 2, H * 0.775); ctx.scale(pop, pop); ctx.rotate(-0.012);
  let size = 132; ctx.font = `${size}px Luckiest`; while (ctx.measureText(text).width > W * 0.86) { size -= 4; ctx.font = `${size}px Luckiest`; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillText(text, 6, 14); // drop shadow
  ctx.strokeStyle = '#120a06'; ctx.lineWidth = size * 0.2; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = lin(ctx, 0, -size / 2, 0, size / 2, [[0, '#fff36b'], [0.55, '#ffd21f'], [1, '#ffb000']]); ctx.fillText(text, 0, 0);
  ctx.restore();
}
