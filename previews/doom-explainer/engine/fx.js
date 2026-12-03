// fx.js — deterministic effects. Bright cores are small; halos are low-opacity radial gradients (no blur filters: fast + stable).
import { C } from './palette.js';
import { fmt, uid, rng, FPS } from './core.js';

export function glow(x, y, r, color, op = 1, core = null) {
  const g = uid('gl');
  return `<radialGradient id="${g}"><stop offset="0" stop-color="${core || color}" stop-opacity="${fmt(op)}"/><stop offset="0.25" stop-color="${color}" stop-opacity="${fmt(op * 0.55)}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" fill="url(#${g})"/>`;
}
// green magic: white/pale core, saturated inner shape, broad translucent halo; sparks orbit deterministically
export function greenMagic(x, y, f, power = 1, seed = 3) {
  if (power <= 0.01) return '';
  const p = power; const pulse = 1 + Math.sin(f * 0.55 + seed) * 0.08; let s = glow(x, y, 90 * p * pulse, C.greenGlow, 0.55 * p, C.greenHot);
  const n = 6; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + f * 0.09 * (i % 2 ? 1 : -1); const r = (22 + (i % 3) * 7) * p; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.8;
    s += `<path d="M${fmt(px)} ${fmt(py - 6 * p)} L${fmt(px + 1.6 * p)} ${fmt(py - 1.6 * p)} L${fmt(px + 6 * p)} ${fmt(py)} L${fmt(px + 1.6 * p)} ${fmt(py + 1.6 * p)} L${fmt(px)} ${fmt(py + 6 * p)} L${fmt(px - 1.6 * p)} ${fmt(py + 1.6 * p)} L${fmt(px - 6 * p)} ${fmt(py)} L${fmt(px - 1.6 * p)} ${fmt(py - 1.6 * p)} Z" fill="${C.greenCore}" opacity="${fmt(0.5 + 0.5 * Math.sin(f * 0.7 + i))}"/>`; }
  s += `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(13 * p * pulse)}" fill="${C.greenHot}" opacity="0.9"/><circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(7 * p * pulse)}" fill="${C.greenCore}"/>`;
  return s;
}
// four-point sparkle star
export const sparkle = (x, y, r, color = '#FFF6DC', op = 1) => `<path d="M${fmt(x)} ${fmt(y - r)} Q${fmt(x + r * 0.12)} ${fmt(y - r * 0.12)} ${fmt(x + r)} ${fmt(y)} Q${fmt(x + r * 0.12)} ${fmt(y + r * 0.12)} ${fmt(x)} ${fmt(y + r)} Q${fmt(x - r * 0.12)} ${fmt(y + r * 0.12)} ${fmt(x - r)} ${fmt(y)} Q${fmt(x - r * 0.12)} ${fmt(y - r * 0.12)} ${fmt(x)} ${fmt(y - r)} Z" fill="${color}" opacity="${fmt(op)}"/>`;
// falling flecks / snow: positions are a pure function of (frame, seed)
export function flecks(f, { seed = 1, n = 40, x0 = 0, x1 = 1920, y0 = -40, y1 = 1100, speed = 1.2, size = [2, 5], color = '#FFFFFF', op = 0.7, drift = 14 } = {}) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) { const bx = x0 + r() * (x1 - x0), ph = r(), sz = size[0] + r() * (size[1] - size[0]), sp = speed * (0.6 + r() * 0.8);
    const span = y1 - y0; const y = y0 + ((ph * span + f * sp * 2.2) % span); const x = bx + Math.sin(f / FPS * 1.3 + i) * drift;
    s += `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(sz)}" fill="${color}" opacity="${fmt(op * (0.5 + 0.5 * r()))}"/>`; }
  return s;
}
// electric arc between two points; re-seeded every 2 frames (stable per frame)
export function arc(x0, y0, x1, y1, f, seed = 1, color = C.arcBlue, w = 3, segs = 9) {
  const r = rng(seed * 1000 + Math.floor(f / 2)); const dx = x1 - x0, dy = y1 - y0; const L = Math.hypot(dx, dy); const nx = -dy / L, ny = dx / L; let d = `M${fmt(x0)} ${fmt(y0)}`;
  for (let i = 1; i < segs; i++) { const t = i / segs; const o = (r() - 0.5) * L * 0.18 * Math.sin(Math.PI * t); d += ` L${fmt(x0 + dx * t + nx * o)} ${fmt(y0 + dy * t + ny * o)}`; }
  d += ` L${fmt(x1)} ${fmt(y1)}`;
  return `<path d="${d}" stroke="${color}" stroke-opacity="0.35" stroke-width="${fmt(w * 3.2)}" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#FFFFFF" stroke-width="${fmt(w)}" fill="none" stroke-linejoin="round"/>`;
}
// stylised flame (candle / brazier): polygon whose tip sways deterministically
export function flame(x, y, h, f, seed = 0, cols = ['#F2A94A', '#FFE08A', '#FFF8E0']) {
  const sw = Math.sin(f * 0.6 + seed * 2.1) * h * 0.12 + Math.sin(f * 1.3 + seed) * h * 0.05; const hh = h * (1 + Math.sin(f * 0.9 + seed * 3) * 0.08);
  const one = (k, c) => `<path d="M${fmt(x - h * 0.28 * k)} ${fmt(y)} Q${fmt(x - h * 0.32 * k)} ${fmt(y - hh * 0.5 * k)} ${fmt(x + sw * k)} ${fmt(y - hh * k)} Q${fmt(x + h * 0.32 * k)} ${fmt(y - hh * 0.5 * k)} ${fmt(x + h * 0.28 * k)} ${fmt(y)} Q${fmt(x)} ${fmt(y + h * 0.12 * k)} ${fmt(x - h * 0.28 * k)} ${fmt(y)} Z" fill="${c}"/>`;
  return glow(x, y - hh * 0.4, h * 1.6, cols[0], 0.35) + one(1, cols[0]) + one(0.68, cols[1]) + one(0.36, cols[2]);
}
// globe prop: blue sphere, continents scroll inside a clip (rotation), atmosphere ring
export function globe(x, y, r, f, spin = 1) {
  const id = uid('gb'); const off = ((f * 1.4 * spin) % (r * 4)); let land = '';
  const blobs = [[-0.6, -0.3, 0.42, 0.3], [0.2, 0.15, 0.5, 0.36], [0.9, -0.35, 0.3, 0.22], [1.5, 0.3, 0.45, 0.28], [-1.4, 0.4, 0.35, 0.3]];
  for (const k of [0, 1]) for (const [bx, by, rx, ry] of blobs) { const cx = x + (bx * r) - off + k * r * 4 - r; land += `<path d="M${fmt(cx - rx * r)} ${fmt(y + by * r)} Q${fmt(cx - rx * r * 0.6)} ${fmt(y + by * r - ry * r * 1.1)} ${fmt(cx + rx * r * 0.2)} ${fmt(y + by * r - ry * r)} L${fmt(cx + rx * r)} ${fmt(y + by * r - ry * r * 0.2)} L${fmt(cx + rx * r * 0.5)} ${fmt(y + by * r + ry * r)} Q${fmt(cx - rx * r * 0.2)} ${fmt(y + by * r + ry * r * 0.6)} ${fmt(cx - rx * r)} ${fmt(y + by * r)} Z" fill="#6FBF5A"/>`; }
  return glow(x, y, r * 2.2, '#7FC4FF', 0.35) + `<clipPath id="${id}"><circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}"/></clipPath><circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" fill="${C.globe}"/><g clip-path="url(#${id})">${land}<path d="M${fmt(x + r * 0.3)} ${fmt(y - r * 1.2)} A${fmt(r * 1.1)} ${fmt(r * 1.1)} 0 0 1 ${fmt(x + r * 0.3)} ${fmt(y + r * 1.2)} L${fmt(x + r * 1.3)} ${fmt(y + r)} L${fmt(x + r * 1.3)} ${fmt(y - r)} Z" fill="#0A1A40" opacity="0.28"/></g><circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r * 1.08)}" fill="none" stroke="#BFE4FF" stroke-width="${fmt(r * 0.09)}" opacity="0.8"/><ellipse cx="${fmt(x - r * 0.35)}" cy="${fmt(y - r * 0.45)}" rx="${fmt(r * 0.28)}" ry="${fmt(r * 0.14)}" fill="#FFFFFF" opacity="0.5" transform="rotate(-30 ${fmt(x - r * 0.35)} ${fmt(y - r * 0.45)})"/>`;
}
// screen flash (white/green), used on portal surge
export const flash = (amt, color = '#F4FFE0') => amt > 0.002 ? `<rect x="-200" y="-200" width="2320" height="1480" fill="${color}" opacity="${fmt(amt)}"/>` : '';
