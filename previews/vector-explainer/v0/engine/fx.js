// engine/fx.js — lighting + particle modules. All particles are analytic (position = f(seed, time)), so frames are order-independent.
import { W, H, clamp, lerp, hash, rng, noise, fbm, rgba, rad, lin, TAU, ease, ramp } from './core.js';

// ---------- the core "flat vector" fill: base fill/gradient + inner shade + rim light, clipped to the shape ----------
// p: Path2D.  o: { fill, shade:{c,dx,dy}, rim:{c,dx,dy}, hi:{c,dx,dy}, line:{c,w} }
export function vshape(ctx, p, o) {
  ctx.fillStyle = o.fill; ctx.fill(p);
  if (o.shade || o.rim || o.hi) {
    ctx.save(); ctx.clip(p);
    for (const k of ['shade', 'rim', 'hi']) {
      const L = o[k]; if (!L) continue;
      // paint the layer colour everywhere, then knock it back out with an offset copy of the shape → crescent on one edge
      ctx.save(); ctx.globalCompositeOperation = k === 'shade' ? 'source-over' : 'lighter';
      const tmp = scratch(); const c = tmp.getContext('2d'); c.setTransform(ctx.getTransform()); c.clearRect(-1e5, -1e5, 2e5, 2e5);
      c.save(); c.resetTransform(); c.clearRect(0, 0, tmp.width, tmp.height); c.restore();
      c.fillStyle = L.c; c.fill(p); c.globalCompositeOperation = 'destination-out'; c.translate(L.dx, L.dy); c.fill(p);
      ctx.resetTransform(); ctx.globalAlpha = L.a ?? 1; ctx.filter = L.blur ? `blur(${L.blur}px)` : 'none'; ctx.drawImage(tmp, 0, 0); ctx.restore();
    }
    ctx.restore();
  }
  if (o.line) { ctx.save(); ctx.strokeStyle = o.line.c; ctx.lineWidth = o.line.w; ctx.lineJoin = 'round'; ctx.stroke(p); ctx.restore(); }
}
let _scr = null; function scratch() { if (!_scr) { _scr = document.createElement('canvas'); _scr.width = W; _scr.height = H; } return _scr; }
export function setScratchSize(w, h) { scratch(); _scr.width = w; _scr.height = h; }

// ---------- glow ----------
export function glow(ctx, x, y, r, c, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= a;
  ctx.fillStyle = rad(ctx, x, y, 0, r, [[0, rgba(c, 1)], [0.25, rgba(c, 0.45)], [1, rgba(c, 0)]]);
  ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
// blur-and-add bloom of an arbitrary drawing
export function bloom(ctx, fn, blur = 18, a = 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= a; ctx.filter = `blur(${blur}px)`; fn(); ctx.restore(); fn(); }

// ---------- rain: angled streaks in depth layers ----------
export function rain(ctx, t, { n = 420, angle = 0.22, speed = 2600, len = 46, color = '#cfe3ff', a = 0.35 } = {}) {
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const d = 0.35 + hash(i, 1) * 0.65, sp = speed * d, L = len * d;
    const y = ((hash(i, 2) * (H + 300) + t * sp) % (H + 300)) - 150;
    const x = ((hash(i, 3) * (W + 600) - y * angle + t * sp * angle * 0.2) % (W + 600) + W + 600) % (W + 600) - 300;
    ctx.strokeStyle = rgba(color, a * d); ctx.lineWidth = 1 + d * 1.6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - L * angle, y - L); ctx.stroke();
  }
  ctx.restore();
}
// ---------- lightning: flash(t) intensity + bolt drawing ----------
export function flash(t, strikes) { let f = 0; for (const s of strikes) { const k = t - s; if (k >= 0 && k < 0.9) f = Math.max(f, (k < 0.05 ? k / 0.05 : Math.exp(-(k - 0.05) * 7)) * (1 + 0.6 * Math.sin(k * 60) * Math.exp(-k * 8))); } return clamp(f, 0, 1.4); }
export function bolt(ctx, x0, y0, x1, y1, seed, a) {
  if (a <= 0.02) return; const r = rng(seed);
  const pts = [[x0, y0]]; const N = 14; for (let i = 1; i < N; i++) { const k = i / N; pts.push([lerp(x0, x1, k) + (r() - 0.5) * 90, lerp(y0, y1, k) + (r() - 0.5) * 20]); } pts.push([x1, y1]);
  const draw = (w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.stroke(); };
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.lineJoin = 'round'; ctx.globalCompositeOperation = 'lighter';
  ctx.filter = 'blur(14px)'; draw(26, 'rgba(150,190,255,.9)'); ctx.filter = 'none'; draw(5, '#eaf2ff'); ctx.restore();
}
// ---------- embers / sparks: rise with sway, flicker, fade ----------
export function embers(ctx, t, { x = W / 2, y = H, w = W, n = 60, rise = 160, life = 4, size = 4, color = '#ffb347', seed = 1, a = 1, drift = 40 } = {}) {
  for (let i = 0; i < n; i++) {
    const ph = (t / life + hash(i, seed)) % 1, age = ph * life, gen = Math.floor(t / life + hash(i, seed));
    const sx = x + (hash(i, seed + gen * 31) - 0.5) * w, sp = rise * (0.6 + hash(i, seed + 5) * 0.8);
    const px = sx + noise(age * 0.8 + i, seed) * drift + age * drift * 0.3, py = y - age * sp;
    const fl = 0.6 + 0.4 * Math.sin(t * 13 + i * 2.7), fade = Math.sin(Math.PI * ph);
    const s = size * (0.5 + hash(i, seed + 9));
    glow(ctx, px, py, s * 5, color, 0.35 * fade * fl * a);
    ctx.fillStyle = rgba('#fff4d6', fade * fl * a); ctx.beginPath(); ctx.arc(px, py, s * 0.5, 0, TAU); ctx.fill();
  }
}
// ---------- smoke: soft puffs growing, rising, fading ----------
export function smoke(ctx, t, { x, y, n = 10, life = 3.5, rise = 60, spread = 30, size = 30, grow = 2.5, color = '#9aa0a8', a = 0.35, wind = 20, seed = 3 } = {}) {
  for (let i = 0; i < n; i++) {
    const ph = (t / life + i / n + hash(i, seed) * 0.1) % 1, age = ph * life;
    const px = x + age * wind + noise(age * 0.7 + i * 3, seed) * spread * ph, py = y - age * rise;
    const r = size * (0.4 + ph * grow), al = a * Math.sin(Math.PI * Math.min(1, ph * 1.4)) * (1 - ph);
    ctx.fillStyle = rad(ctx, px, py, 0, r, [[0, rgba(color, al)], [0.6, rgba(color, al * 0.5)], [1, rgba(color, 0)]]);
    ctx.fillRect(px - r, py - r, r * 2, r * 2);
  }
}
// ---------- floating dust motes ----------
export function dust(ctx, t, { n = 50, color = '#ffe2b0', a = 0.4, seed = 7 } = {}) {
  for (let i = 0; i < n; i++) {
    const px = (hash(i, seed) * W + t * 12 * (hash(i, seed + 1) - 0.3) + noise(t * 0.2 + i, seed) * 40 + W) % W;
    const py = (hash(i, seed + 2) * H - t * 8 * hash(i, seed + 3) + noise(t * 0.25 + i, seed + 4) * 40 + H) % H;
    glow(ctx, px, py, 3 + hash(i, seed + 5) * 8, color, a * (0.5 + 0.5 * Math.sin(t * 2 + i)));
  }
}
// ---------- god rays from a point ----------
export function rays(ctx, t, x, y, { n = 9, len = 1600, color = '#ffd9a0', a = 0.12, spread = 1.2, dir = Math.PI / 2 } = {}) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ang = dir + (i / (n - 1) - 0.5) * spread + noise(t * 0.3 + i, 5) * 0.03, w = 0.03 + hash(i, 4) * 0.05;
    const al = a * (0.5 + 0.5 * noise(t * 0.5 + i * 2, 11));
    ctx.fillStyle = lin(ctx, x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len, [[0, rgba(color, al)], [1, rgba(color, 0)]]);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang - w) * len, y + Math.sin(ang - w) * len); ctx.lineTo(x + Math.cos(ang + w) * len, y + Math.sin(ang + w) * len); ctx.fill();
  }
  ctx.restore();
}
// ---------- post: vignette, colour grade wash, film grain ----------
export function vignette(ctx, a = 0.55, c = '#05070d') { ctx.fillStyle = rad(ctx, W / 2, H / 2, H * 0.35, H * 1.05, [[0, rgba(c, 0)], [1, rgba(c, a)]]); ctx.fillRect(0, 0, W, H); }
export function wash(ctx, c, a, op = 'soft-light') { ctx.save(); ctx.globalCompositeOperation = op; ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); ctx.restore(); }
let _grain = null;
export function grain(ctx, f, a = 0.05) {
  if (!_grain) { _grain = document.createElement('canvas'); _grain.width = 512; _grain.height = 512; const g = _grain.getContext('2d'), im = g.createImageData(512, 512), r = rng(42); for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'overlay'; const ox = -Math.floor(hash(f, 1) * 512), oy = -Math.floor(hash(f, 2) * 512);
  for (let x = ox; x < W; x += 512) for (let y = oy; y < H; y += 512) ctx.drawImage(_grain, x, y); ctx.restore();
}

// ---------- typography callouts: hand-drawn arrow + handwritten label, drawn on over time ----------
// k = 0..1 reveal progress. Arrow is a curved stroke from (x0,y0) to (x1,y1) with bend.
export function arrow(ctx, x0, y0, x1, y1, k, { bend = 0.3, color = '#fff', w = 9, head = 34, seed = 1 } = {}) {
  if (k <= 0) return; const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend;
  const N = 40, kk = ease.out(clamp(k * 1.25)); const pts = [];
  for (let i = 0; i <= N * kk; i++) { const u = i / N; const wob = noise(u * 6, seed) * 3; pts.push([(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1 + wob, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1 + wob]); }
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.stroke();
  const hk = clamp((k - 0.75) / 0.25); if (hk > 0 && pts.length > 2) {
    const a = Math.atan2(y1 - my, x1 - mx), L = head * ease.back(hk);
    ctx.beginPath(); ctx.moveTo(x1 - Math.cos(a - 0.5) * L, y1 - Math.sin(a - 0.5) * L); ctx.lineTo(x1, y1); ctx.lineTo(x1 - Math.cos(a + 0.5) * L, y1 - Math.sin(a + 0.5) * L); ctx.stroke();
  }
  ctx.restore();
}
export function label(ctx, s, x, y, k, { size = 78, color = '#fff', rot = -0.05, font = 'Caveat', align = 'center', outline = 'rgba(10,12,20,.85)' } = {}) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const sc = ease.back(clamp(k * 1.6)); ctx.scale(sc, sc);
  ctx.font = `${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  // type-on reveal by clipping
  const w = ctx.measureText(s).width; const x0 = align === 'center' ? -w / 2 : align === 'right' ? -w : 0;
  ctx.beginPath(); ctx.rect(x0 - 20, -size, (w + 40) * ease.out(clamp(k * 1.3)), size * 2); ctx.clip();
  ctx.strokeStyle = outline; ctx.lineWidth = size * 0.16; ctx.strokeText(s, 0, 0); ctx.fillStyle = color; ctx.fillText(s, 0, 0); ctx.restore();
}
// rubber stamp (MYTH / FACT): slams in with overshoot, slight rotation, rough edges
export function stamp(ctx, s, x, y, k, { color = '#e0392b', size = 120, rot = -0.12 } = {}) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const sc = lerp(2.4, 1, ease.out(clamp(k * 3))); ctx.scale(sc, sc); ctx.globalAlpha *= clamp(k * 4);
  ctx.font = `${size}px Lilita`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(s).width + size * 0.6, h = size * 1.25;
  ctx.strokeStyle = color; ctx.lineWidth = size * 0.09; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, size * 0.18); ctx.stroke();
  ctx.fillStyle = color; ctx.fillText(s, 0, size * 0.04);
  ctx.globalCompositeOperation = 'destination-out'; const r = rng(s.length * 77); for (let i = 0; i < 140; i++) { ctx.globalAlpha = 0.5 * r(); ctx.beginPath(); ctx.arc((r() - 0.5) * w, (r() - 0.5) * h, r() * 5 + 1, 0, TAU); ctx.fill(); }
  ctx.restore();
}
