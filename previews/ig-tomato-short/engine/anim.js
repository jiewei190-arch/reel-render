// anim.js — time-based (seconds) animation helpers. Everything is a pure function of t, so any frame rate renders
// a fresh, distinct pose every frame (no holds on twos).
import { mix, clamp, rng } from './core.js';
import { POSES, EXPRESSIONS } from './rig.js';

export const E = {
  lin: t => t, io: t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  io3: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out3: t => 1 - Math.pow(1 - t, 3), in2: t => t * t,
  back: t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },        // overshoot + settle
  sine: t => 0.5 - 0.5 * Math.cos(Math.PI * t),
};
// keyframes in seconds: [[t, value, ease?], ...]
export function K(t, keys, def = 'io3') {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1, e] = keys[i]; return mix(v0, v1, E[e || def](clamp((t - t0) / (t1 - t0)))); }
  return keys[keys.length - 1][1];
}
// smooth continuous blink: deterministic schedule (2.5–5.5 s gaps), ~0.2 s blink with a held close
export function blinkT(t, seed = 1) {
  const r = rng(seed * 131 + 7); let b = 0.4 + r() * 1.6;
  while (b < t + 1) { const d = t - b; if (d >= 0 && d < 0.21) { return d < 0.05 ? E.in2(d / 0.05) : d < 0.11 ? 1 : 1 - E.io((d - 0.11) / 0.1); } b += 2.5 + r() * 3; }
  return 0;
}
// eye darts (saccades): small gaze offsets that jump quickly (60 ms) every 0.5–1.6 s
export function darts(t, seed = 1, amt = 0.18) {
  const r = rng(seed * 977 + 3); let a = 0, prev = [0, 0], cur = [0, 0];
  while (a <= t) { prev = cur; cur = [(r() - 0.5) * 2 * amt, (r() - 0.5) * amt]; const next = a + 0.5 + r() * 1.1; if (t < next) { const k = E.out3(clamp((t - a) / 0.06)); return [prev[0] + (cur[0] - prev[0]) * k, prev[1] + (cur[1] - prev[1]) * k]; } a = next; }
  return cur;
}
// expression track: [[t, name|obj], ...] blended over `bl` seconds before each key
export function exprT(t, keys, bl = 0.18) {
  const val = v => (typeof v === 'string' ? EXPRESSIONS[v] : v); let cur = val(keys[0][1]);
  for (let i = 1; i < keys.length; i++) { const [k, v] = keys[i]; if (t >= k) cur = val(v); else if (t > k - bl) return mix(cur, val(v), E.io((t - (k - bl)) / bl)); }
  return cur;
}
const P = v => (typeof v === 'string' ? POSES[v] : v);
function poseAt(t, keys) {
  let a = keys[0]; for (let i = 1; i < keys.length; i++) { const k = keys[i]; if (t < k[0]) { const e = E[k[2] || 'io3'](clamp((t - a[0]) / (k[0] - a[0]))); return [mix(P(a[1])[0], P(k[1])[0], e), mix(P(a[1])[1], P(k[1])[1], e)]; } a = k; }
  return [{ ...P(a[1])[0] }, { ...P(a[1])[1] }];
}
// pose track with OVERLAPPING ACTION: shoulder leads, elbow trails 60 ms, wrist trails 120 ms and drags against the motion
export function poseT(t, keys) {
  const s = poseAt(t, keys), e = poseAt(t - 0.06, keys), w = poseAt(t - 0.12, keys), pv = poseAt(t - 0.05, keys);
  return s.map((arm, i) => ({ ...arm, b: e[i].b, w: (w[i].w || 0) - ((s[i].a - pv[i].a) + (s[i].b - pv[i].b)) * 0.45, hand: s[i].hand }));
}
// lagged follow-through of any scalar track f(t): returns f(t - lag) mixed with a damped wobble on change
export const follow = (f, t, lag = 0.12, wob = 0.35) => { const a = f(t - lag), b = f(t - lag * 2); return a + (a - b) * wob; };
