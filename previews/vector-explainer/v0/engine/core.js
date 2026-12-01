// engine/core.js — math, easing, deterministic noise, camera, text helpers.
// Everything is a pure function of time: no state survives between frames, so any frame renders identically in any order.
export const W = 1920, H = 1080;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const TAU = Math.PI * 2;
export const ease = {
  lin: k => k,
  in: k => k * k * k,
  out: k => 1 - Math.pow(1 - k, 3),
  inOut: k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  sine: k => 0.5 - Math.cos(Math.PI * k) / 2,
  back: k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
  elastic: k => (k <= 0 ? 0 : k >= 1 ? 1 : Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * (TAU / 3)) + 1),
};
// 0→1 between times a and b, eased
export const ramp = (t, a, b, fn = ease.inOut) => fn(clamp((t - a) / (b - a)));
// in-hold-out envelope
export const env = (t, a, b, fi = 0.35, fo = 0.35) => Math.min(ramp(t, a, a + fi), 1 - ramp(t, b - fo, b));
// deterministic hash → [0,1)
export function hash(i, s = 0) { let h = Math.imul((i | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((s | 0) + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 13; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// smooth 1D value noise in [-1,1]
export function noise(x, s = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i, s), hash(i + 1, s), u) * 2 - 1; }
export const fbm = (x, s = 0) => noise(x, s) * 0.6 + noise(x * 2.1, s + 7) * 0.28 + noise(x * 4.3, s + 13) * 0.12;
// colour helpers
export function hex(c) { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
export function rgba(c, a = 1) { const [r, g, b] = Array.isArray(c) ? c : hex(c); return `rgba(${r | 0},${g | 0},${b | 0},${a})`; }
export function mix(c1, c2, k) { const a = Array.isArray(c1) ? c1 : hex(c1), b = Array.isArray(c2) ? c2 : hex(c2); return rgba([lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]); }
export function shade(c, k) { return k >= 0 ? mix(c, '#ffffff', k) : mix(c, '#000000', -k); }
export function lin(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
export function rad(ctx, x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
// camera: zoom/pan/rotate about screen centre, plus handheld drift. Use cam.layer(depth) for parallax.
export function camera(ctx, { x = 0, y = 0, z = 1, r = 0, shake = 0, t = 0 } = {}) {
  const sx = shake * fbm(t * 9, 3) * 14, sy = shake * fbm(t * 9, 9) * 10;
  return {
    x, y, z,
    layer(depth, fn) { ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(r * depth); const zz = 1 + (z - 1) * depth; ctx.scale(zz, zz); ctx.translate(-W / 2 - x * depth + sx * depth, -H / 2 - y * depth + sy * depth); fn(); ctx.restore(); },
  };
}
// text with optional outline / shadow; returns width
export function text(ctx, s, x, y, { font = '120px Lilita', fill = '#fff', stroke, lw = 10, align = 'center', base = 'middle', shadow, spacing = 0, alpha = 1 } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.font = font; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
  if (spacing) ctx.letterSpacing = spacing + 'px';
  if (shadow) { ctx.shadowColor = shadow.color || 'rgba(0,0,0,.5)'; ctx.shadowBlur = shadow.blur ?? 0; ctx.shadowOffsetX = shadow.x ?? 0; ctx.shadowOffsetY = shadow.y ?? 8; }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeText(s, x, y); ctx.shadowColor = 'transparent'; }
  ctx.fillStyle = fill; ctx.fillText(s, x, y); const w = ctx.measureText(s).width; ctx.restore(); return w;
}
