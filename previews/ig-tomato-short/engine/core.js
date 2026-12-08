// core.js — deterministic helpers shared by every module (browser + node).
// Everything visual is a pure function of the frame number. No Date, no Math.random.
export const FPS = 24, W = 1920, H = 1080;

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const inv = (a, b, v) => clamp((v - a) / (b - a));
export const ease = {
  lin: t => t,
  in: t => t * t,
  out: t => 1 - (1 - t) * (1 - t),
  io: t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  io3: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  // overshoot then settle: anticipation is handled by keyframes, this is the follow-through
  back: t => { const c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
};

// Keyframe track. keys: [[frame, value, easeName?], ...] ; value may be number or array/object of numbers.
export function kf(f, keys, defEase = 'io') {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) {
      const [f0, v0] = keys[i - 1], [f1, v1, e] = keys[i];
      const t = ease[e || defEase](inv(f0, f1, f));
      return mix(v0, v1, t);
    }
  }
  return keys[keys.length - 1][1];
}
export function mix(a, b, t) {
  if (typeof a === 'number') return lerp(a, b, t);
  if (typeof a === 'string') return t < 0.5 ? a : b;
  if (Array.isArray(a)) return a.map((v, i) => mix(v, b[i], t));
  const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = k in a && k in b ? mix(a[k], b[k], t) : (t < 0.5 ? (a[k] ?? b[k]) : (b[k] ?? a[k])); return o;
}

// Stable seeded RNG (mulberry32)
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const hash = (n) => rng(n * 9973 + 17)();

// Blink: deterministic gaps 2.5–5.5 s; 5-frame blink: 1 closing, 2 closed, 2 opening. Returns lid closure 0..1
export function blink(f, seed = 1, offset = 0) {
  const r = rng(seed * 131 + 7); let t = Math.round((0.6 + r() * 1.8) * FPS) + offset;
  while (t <= f + 6) {
    const d = f - t;
    if (d >= 0 && d < 5) return [0.55, 1, 1, 0.6, 0.2][d];
    t += Math.round((2.5 + r() * 3.0) * FPS);
  }
  return 0;
}
// Breath: 1–3 px at 1080p — caller scales. Slow, per-actor phase.
export const breath = (f, seed = 0, period = 3.6) => Math.sin((f / FPS) * Math.PI * 2 / period + seed * 1.7);

// Small SVG helpers
export const fmt = n => (Math.round(n * 100) / 100);
export const P = pts => pts.map((p, i) => (i ? 'L' : 'M') + fmt(p[0]) + ' ' + fmt(p[1])).join(' ') + ' Z';
export const tr = (x = 0, y = 0, r = 0, s = 1, sy) => `translate(${fmt(x)} ${fmt(y)})` + (r ? ` rotate(${fmt(r)})` : '') + (s !== 1 || (sy !== undefined && sy !== 1) ? ` scale(${fmt(s)} ${fmt(sy ?? s)})` : '');
export const G = (attrs, ...kids) => `<g${attrs ? ' ' + attrs : ''}>${kids.flat().join('')}</g>`;
export const id = (() => { let n = 0; return (p = 'u') => `${p}${++n}`; })();
let _uid = 0; export const resetUid = () => { _uid = 0; }; export const uid = (p = 'k') => `${p}${++_uid}`;
// rotate a point
export const rot = (x, y, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
