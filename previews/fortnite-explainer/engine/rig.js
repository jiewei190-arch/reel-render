// rig.js — layered SVG puppets. Every actor is a pure function (spec, state) -> { svg, anchors }.
// Local space: feet on y=0, x=0 is the body centre, +y down. Pivots: feet_ground, hips, shoulders, elbows, wrists, neck.
// Faces: eyes, pupils, upper/lower lids, brows and mouth are independent controls (see EXPRESSIONS + face state).
import { C } from './palette.js';
import { fmt, tr, G, uid, rot, clamp, lerp, mix } from './core.js';

// ---------------------------------------------------------------- expressions (8 required states + helpers)
// lid: upper-lid closure 0..1, lower: lower-lid rise 0..1, browY: px (+down), browA: deg (+ = inner ends down = anger),
// browArch, browLY/browRY: per-side extra offset, eyeS: eye scale, pupil: pupil scale, lidTilt: deg (+ = inner corner lower)
const shade = (hex, f) => { const n = parseInt(hex.slice(1, 7), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const m = f < 0 ? 0 : 255, k = Math.abs(f); r = Math.round(r + (m - r) * k); g = Math.round(g + (m - g) * k); b = Math.round(b + (m - b) * k); return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); };
export { shade };
export const EXPRESSIONS = {
  neutral:         { lid: 0.14, lower: 0.00, browY: 0,   browA: 0,   browArch: 3, browLY: 0,   browRY: 0, eyeS: 1.00, pupil: 1.00, lidTilt: 0,   mouth: 'closed' },
  warm_smile:      { lid: 0.18, lower: 0.38, browY: -5,  browA: -7,  browArch: 6, browLY: 0,   browRY: 0, eyeS: 1.00, pupil: 1.00, lidTilt: -6,  mouth: 'smile' },
  half_lidded_dry: { lid: 0.52, lower: 0.10, browY: 3,   browA: 2,   browArch: 2, browLY: 4,   browRY: -12, eyeS: 1.00, pupil: 0.95, lidTilt: 0, mouth: 'flat' },
  angry:           { lid: 0.30, lower: 0.16, browY: 9,   browA: 24,  browArch: 1, browLY: 0,   browRY: 0, eyeS: 0.98, pupil: 0.92, lidTilt: 16,  mouth: 'frown' },
  sad:             { lid: 0.34, lower: 0.00, browY: -3,  browA: -22, browArch: 2, browLY: 0,   browRY: 0, eyeS: 1.00, pupil: 1.05, lidTilt: -14, mouth: 'frown' },
  shock:           { lid: 0.00, lower: 0.00, browY: -18, browA: -6,  browArch: 8, browLY: 0,   browRY: 0, eyeS: 1.14, pupil: 0.62, lidTilt: 0,   mouth: 'wide_open' },
  eyes_closed:     { lid: 1.00, lower: 0.00, browY: 5,   browA: 10,  browArch: 3, browLY: 0,   browRY: 0, eyeS: 1.00, pupil: 1.00, lidTilt: 0,   mouth: 'closed' },
  teeth_grit:      { lid: 0.36, lower: 0.22, browY: 11,  browA: 28,  browArch: 0, browLY: 0,   browRY: 0, eyeS: 0.96, pupil: 0.85, lidTilt: 18,  mouth: 'teeth' },
};
export const EXPRESSION_NAMES = Object.keys(EXPRESSIONS);
export const expr = (name, over = {}) => ({ ...EXPRESSIONS[name], ...over });
// blend two named expressions (mouth switches at the midpoint, the way a puppet mouth-swap does)
export const blendExpr = (a, b, t) => mix(typeof a === 'string' ? EXPRESSIONS[a] : a, typeof b === 'string' ? EXPRESSIONS[b] : b, t);

// ---------------------------------------------------------------- mouths (also used as visemes for later lip-sync)
// rest/closed, smile, grin, frown, flat, small_open, wide_open, round_o, teeth, ee, fv, mbp
export const VISEMES = { rest: 'closed', MBP: 'mbp', AI: 'wide_open', E: 'ee', O: 'round_o', U: 'small_o', FV: 'fv', L: 'small_open', WQ: 'small_o' };
export function mouth(shape, w, skin = C.skin) {
  const h = w; const k = 4.2 * w / 40; const inkS = `stroke="${C.ink}" stroke-width="${fmt(k)}" stroke-linecap="round" fill="none"`;
  switch (shape) {
    case 'smile': return `<path d="M${fmt(-w / 2)} ${fmt(-w * 0.08)} Q0 ${fmt(w * 0.36)} ${fmt(w / 2)} ${fmt(-w * 0.08)}" ${inkS}/>`;
    case 'grin': return `<path d="M${fmt(-w / 2)} ${fmt(-w * 0.06)} Q0 ${fmt(-w * 0.02)} ${fmt(w / 2)} ${fmt(-w * 0.06)} Q${fmt(w * 0.3)} ${fmt(w * 0.42)} 0 ${fmt(w * 0.42)} Q${fmt(-w * 0.3)} ${fmt(w * 0.42)} ${fmt(-w / 2)} ${fmt(-w * 0.06)} Z" fill="${C.mouthDark}" stroke="${C.ink}" stroke-width="${fmt(k * 0.7)}"/><path d="M${fmt(-w * 0.4)} ${fmt(-w * 0.03)} L${fmt(w * 0.4)} ${fmt(-w * 0.03)} L${fmt(w * 0.33)} ${fmt(w * 0.1)} L${fmt(-w * 0.33)} ${fmt(w * 0.1)} Z" fill="${C.teeth}"/>`;
    case 'frown': return `<path d="M${fmt(-w / 2)} ${fmt(w * 0.14)} Q0 ${fmt(-w * 0.22)} ${fmt(w / 2)} ${fmt(w * 0.14)}" ${inkS}/>`;
    case 'flat': return `<path d="M${fmt(-w * 0.42)} ${fmt(w * 0.04)} Q${fmt(w * 0.05)} ${fmt(w * 0.04)} ${fmt(w * 0.42)} ${fmt(-w * 0.1)}" ${inkS}/>`;
    case 'mbp': return `<path d="M${fmt(-w * 0.4)} 0 L${fmt(w * 0.4)} 0" stroke="${C.ink}" stroke-width="${fmt(k * 1.25)}" stroke-linecap="round" fill="none"/>`;
    case 'small_open': return `<ellipse cx="0" cy="${fmt(w * 0.06)}" rx="${fmt(w * 0.24)}" ry="${fmt(w * 0.15)}" fill="${C.mouthDark}" stroke="${C.ink}" stroke-width="${fmt(k * 0.7)}"/><ellipse cx="0" cy="${fmt(w * 0.15)}" rx="${fmt(w * 0.14)}" ry="${fmt(w * 0.05)}" fill="${C.tongue}"/>`;
    case 'small_o': return `<ellipse cx="0" cy="${fmt(w * 0.05)}" rx="${fmt(w * 0.12)}" ry="${fmt(w * 0.14)}" fill="${C.mouthDark}" stroke="${C.ink}" stroke-width="${fmt(k * 0.7)}"/>`;
    case 'round_o': return `<ellipse cx="0" cy="${fmt(w * 0.08)}" rx="${fmt(w * 0.19)}" ry="${fmt(w * 0.25)}" fill="${C.mouthDark}" stroke="${C.ink}" stroke-width="${fmt(k * 0.7)}"/><ellipse cx="0" cy="${fmt(w * 0.24)}" rx="${fmt(w * 0.11)}" ry="${fmt(w * 0.06)}" fill="${C.tongue}"/>`;
    case 'wide_open': return `<path d="M${fmt(-w * 0.42)} ${fmt(-w * 0.04)} Q0 ${fmt(-w * 0.14)} ${fmt(w * 0.42)} ${fmt(-w * 0.04)} Q${fmt(w * 0.4)} ${fmt(w * 0.5)} 0 ${fmt(w * 0.5)} Q${fmt(-w * 0.4)} ${fmt(w * 0.5)} ${fmt(-w * 0.42)} ${fmt(-w * 0.04)} Z" fill="${C.mouthDark}" stroke="${C.ink}" stroke-width="${fmt(k * 0.7)}"/><path d="M${fmt(-w * 0.3)} ${fmt(-w * 0.06)} Q0 ${fmt(-w * 0.12)} ${fmt(w * 0.3)} ${fmt(-w * 0.06)} L${fmt(w * 0.26)} ${fmt(w * 0.05)} Q0 ${fmt(w * 0.02)} ${fmt(-w * 0.26)} ${fmt(w * 0.05)} Z" fill="${C.teeth}"/><ellipse cx="0" cy="${fmt(w * 0.4)}" rx="${fmt(w * 0.22)}" ry="${fmt(w * 0.08)}" fill="${C.tongue}"/>`;
    case 'ee': return `<path d="M${fmt(-w * 0.45)} 0 Q0 ${fmt(-w * 0.06)} ${fmt(w * 0.45)} 0 Q${fmt(w * 0.3)} ${fmt(w * 0.22)} 0 ${fmt(w * 0.22)} Q${fmt(-w * 0.3)} ${fmt(w * 0.22)} ${fmt(-w * 0.45)} 0 Z" fill="${C.mouthDark}" stroke="${C.ink}" stroke-width="${fmt(k * 0.7)}"/><path d="M${fmt(-w * 0.34)} ${fmt(-w * 0.01)} L${fmt(w * 0.34)} ${fmt(-w * 0.01)} L${fmt(w * 0.28)} ${fmt(w * 0.07)} L${fmt(-w * 0.28)} ${fmt(w * 0.07)} Z" fill="${C.teeth}"/>`;
    case 'fv': return `<path d="M${fmt(-w * 0.36)} 0 L${fmt(w * 0.36)} 0 L${fmt(w * 0.3)} ${fmt(w * 0.12)} L${fmt(-w * 0.3)} ${fmt(w * 0.12)} Z" fill="${C.teeth}" stroke="${C.ink}" stroke-width="${fmt(k * 0.6)}"/><path d="M${fmt(-w * 0.38)} ${fmt(w * 0.14)} Q0 ${fmt(w * 0.24)} ${fmt(w * 0.38)} ${fmt(w * 0.14)}" ${inkS}/>`;
    case 'teeth': {
      const tw = w * 0.92, th = w * 0.36; let s = `<rect x="${fmt(-tw / 2)}" y="${fmt(-th / 2)}" width="${fmt(tw)}" height="${fmt(th)}" rx="${fmt(th * 0.3)}" fill="${C.teeth}" stroke="${C.ink}" stroke-width="${fmt(k * 0.85)}"/>`;
      s += `<path d="M${fmt(-tw / 2)} 0 L${fmt(tw / 2)} 0" stroke="${C.ink}" stroke-width="${fmt(k * 0.6)}"/>`;
      for (let i = 1; i < 6; i++) { const x = -tw / 2 + tw * i / 6; s += `<path d="M${fmt(x)} ${fmt(-th / 2)} L${fmt(x)} ${fmt(th / 2)}" stroke="${C.ink}" stroke-width="${fmt(k * 0.45)}"/>`; }
      return s;
    }
    case 'closed': default: return `<path d="M${fmt(-w * 0.38)} ${fmt(w * 0.02)} Q0 ${fmt(w * 0.08)} ${fmt(w * 0.38)} ${fmt(w * 0.02)}" ${inkS}/>`;
  }
}

// ---------------------------------------------------------------- shared face (organic heads)
// fo: { w, h, skin, brow, lashes, eyeY, eyeRX, eyeRY, gap } ; st: { ...expression, blink, look:[x,y], turn, mouth }
function eye(cx, cy, rx, ry, side, st, skin, lashes, k) {
  const id = uid('ce');
  const lid = clamp(Math.max(st.lid ?? 0, st.blink ?? 0)), lower = clamp(st.lower ?? 0) * (1 - (st.blink ?? 0));
  const look = st.look || [0, 0]; const pr = ry * 0.27 * (st.pupil ?? 1);
  const px = cx + look[0] * rx * 0.5, py = cy + look[1] * ry * 0.42 + ry * 0.06;
  const tilt = (st.lidTilt ?? 0) * (side < 0 ? 1 : -1);
  const ly = cy - ry - 2 + (2 * ry + 4) * lid; const by = cy + ry + 2 - (2 * ry + 2) * lower * 0.5;
  const sw = 2.4 * k;
  let s = `<clipPath id="${id}"><ellipse cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${fmt(rx)}" ry="${fmt(ry)}"/></clipPath>`;
  const shut = lid > 0.97;
  if (!shut) s += `<ellipse cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${fmt(rx)}" ry="${fmt(ry)}" fill="${C.eyeCream}"/>`;
  s += `<g clip-path="url(#${id})"${shut ? ' display="none"' : ''}>`;
  const ir = pr * 1.85, irc = st.iris || '#6A4A30';
  s += `<ellipse cx="${fmt(cx)}" cy="${fmt(cy - ry * 0.55)}" rx="${fmt(rx * 1.1)}" ry="${fmt(ry * 0.5)}" fill="#000" opacity="0.06"/>`;
  s += `<circle cx="${fmt(px)}" cy="${fmt(py)}" r="${fmt(ir)}" fill="${irc}"/><circle cx="${fmt(px)}" cy="${fmt(py + ir * 0.25)}" r="${fmt(ir * 0.7)}" fill="${shade(irc, 0.25)}" opacity="0.6"/><circle cx="${fmt(px)}" cy="${fmt(py)}" r="${fmt(ir)}" fill="none" stroke="${shade(irc, -0.45)}" stroke-width="${fmt(ir * 0.16)}"/>`;
  s += `<circle cx="${fmt(px)}" cy="${fmt(py)}" r="${fmt(pr)}" fill="${C.ink}"/><circle cx="${fmt(px + ir * 0.38)}" cy="${fmt(py - ir * 0.4)}" r="${fmt(ir * 0.3)}" fill="#fff" opacity="0.95"/><circle cx="${fmt(px - ir * 0.35)}" cy="${fmt(py + ir * 0.4)}" r="${fmt(ir * 0.13)}" fill="#fff" opacity="0.8"/>`;
  s += `<g transform="rotate(${fmt(tilt)} ${fmt(cx)} ${fmt(cy)})">`;
  if (lid > 0.01) s += `<rect x="${fmt(cx - rx * 1.6)}" y="${fmt(cy - ry * 2.5)}" width="${fmt(rx * 3.2)}" height="${fmt(ly - (cy - ry * 2.5))}" fill="${skin}"/><path d="M${fmt(cx - rx * 1.6)} ${fmt(ly)} L${fmt(cx + rx * 1.6)} ${fmt(ly)}" stroke="${C.ink}" stroke-width="${fmt(sw * 1.35)}"/>`;
  s += `</g>`;
  if (lower > 0.01) s += `<path d="M${fmt(cx - rx * 1.4)} ${fmt(by + ry)} L${fmt(cx - rx * 1.4)} ${fmt(by)} Q${fmt(cx)} ${fmt(by - ry * 0.35 * lower)} ${fmt(cx + rx * 1.4)} ${fmt(by)} L${fmt(cx + rx * 1.4)} ${fmt(by + ry)} Z" fill="${skin}" stroke="${C.ink}" stroke-width="${fmt(sw)}"/>`;
  const oo = clamp((0.95 - lid) / 0.2);
  s += `</g>` + (oo > 0 ? `<ellipse cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${fmt(rx)}" ry="${fmt(ry)}" fill="none" stroke="${C.ink}" stroke-width="${fmt(sw)}" opacity="${fmt(oo)}"/>` : '');
  if (lid > 0.75) s += `<path d="M${fmt(cx - rx * 0.95)} ${fmt(cy)} Q${fmt(cx)} ${fmt(cy + ry * 0.45)} ${fmt(cx + rx * 0.95)} ${fmt(cy)}" stroke="${C.ink}" stroke-width="${fmt(sw * 1.4)}" fill="none" stroke-linecap="round" opacity="${fmt(clamp((lid - 0.75) / 0.2))}"/>`;
  if (lid < 0.6) s += `<path d="M${fmt(cx - rx * 0.8)} ${fmt(cy - ry * 1.18)} Q${fmt(cx)} ${fmt(cy - ry * 1.42)} ${fmt(cx + rx * 0.8)} ${fmt(cy - ry * 1.18)}" stroke="${shade(skin, -0.22)}" stroke-width="${fmt(sw * 0.8)}" fill="none" stroke-linecap="round" opacity="0.7"/>`;
  if (lashes && lid < 0.95) { const ox = cx + side * rx * 0.85, oy = cy - ry * 0.55 + (2 * ry) * lid * 0.5; s += `<path d="M${fmt(ox)} ${fmt(oy)} q${fmt(side * rx * 0.2)} ${fmt(-ry * 0.05)} ${fmt(side * rx * 0.34)} ${fmt(-ry * 0.3)}" stroke="${C.ink}" stroke-width="${fmt(sw * 1.1)}" stroke-linecap="round"/>`; }
  return s;
}
function brow(cx, cy, len, thick, side, st, color) {
  const a = (st.browA ?? 0) * (side < 0 ? 1 : -1); const y = cy + (st.browY ?? 0) + (side < 0 ? st.browLY ?? 0 : st.browRY ?? 0);
  const arch = st.browArch ?? 3;
  const n = 10, top = [], bot = [];
  for (let i = 0; i <= n; i++) { const u = i / n, x = -len / 2 + len * u, yc = arch * 0.3 - (arch * 1.9) * 4 * u * (1 - u); const inner = side < 0 ? u : 1 - u; const tk = thick * (0.42 + 0.58 * inner) * (0.75 + 0.25 * Math.sin(Math.PI * Math.min(1, u * 1.2))); top.push([x, yc - tk / 2]); bot.push([x, yc + tk / 2]); }
  const d = 'M' + top.map(p => fmt(p[0]) + ' ' + fmt(p[1])).join(' L') + ' L' + bot.reverse().map(p => fmt(p[0]) + ' ' + fmt(p[1])).join(' L') + ' Z';
  return `<path transform="translate(${fmt(cx)} ${fmt(y)}) rotate(${fmt(a)})" d="${d}" fill="${color}" stroke="${color}" stroke-width="${fmt(thick * 0.18)}" stroke-linejoin="round"/>`;
}
export function organicFace(fo, st) {
  const { w, h } = fo; const k = w / 110; const turn = st.turn ?? 0;
  const rx = w * (fo.eyeRX ?? 0.155) * (st.eyeS ?? 1), ry = h * (fo.eyeRY ?? 0.15) * (st.eyeS ?? 1), gap = w * (fo.gap ?? 0.19);
  const ey = h * (fo.eyeY ?? 0.07); const shift = turn * w * 0.11;
  let s = '';
  for (const side of [-1, 1]) {
    const far = side * turn < 0; const sx = far ? 1 - Math.abs(turn) * 0.28 : 1;
    const cx = side * gap * (far ? 1 - Math.abs(turn) * 0.2 : 1) + shift;
    s += `<g transform="translate(${fmt(cx)} 0) scale(${fmt(sx)} 1) translate(${fmt(-cx)} 0)">` + eye(cx, ey, rx, ry, side, { ...st, iris: fo.iris }, fo.skin, fo.lashes, k) + brow(cx + side * rx * 0.05, ey - ry - h * 0.075, w * 0.3 * (fo.browLen ?? 1), w * (fo.browThick ?? 0.062), side, st, fo.brow) + `</g>`;
  }
  // nose
  const ny = ey + ry + h * 0.06, nx = turn * w * 0.16;
  s += `<ellipse cx="${fmt(nx)}" cy="${fmt(ny + h * 0.01)}" rx="${fmt(w * 0.06)}" ry="${fmt(h * 0.045)}" fill="${fo.skinShade}" opacity="0.55"/><path d="M${fmt(nx - w * 0.045)} ${fmt(ny + h * 0.025)} Q${fmt(nx)} ${fmt(ny + h * 0.06)} ${fmt(nx + w * 0.045)} ${fmt(ny + h * 0.025)}" stroke="${shade(fo.skinShade, -0.25)}" stroke-width="${fmt(2.6 * k)}" stroke-linecap="round" fill="none"/><ellipse cx="${fmt(nx - w * 0.015)}" cy="${fmt(ny - h * 0.012)}" rx="${fmt(w * 0.018)}" ry="${fmt(h * 0.012)}" fill="#fff" opacity="0.45"/>`;
  const my = ey + ry + h * (fo.mouthY ?? 0.2), mx = turn * w * 0.12;
  s += `<g transform="translate(${fmt(mx)} ${fmt(my)})">${mouth(st.mouth || 'closed', w * (fo.mouthW ?? 0.3), fo.skin)}</g>`;
  return s;
}
function headPath(w, h, jaw = 0.84, rt = 0.36, rb = 0.42) {
  const x = w / 2, y0 = -h / 2, y1 = h / 2, j = w * jaw / 2, RT = w * rt, RB = w * rb * jaw, ym = y0 + h * 0.5;
  return `M${fmt(-x + RT)} ${fmt(y0)} L${fmt(x - RT)} ${fmt(y0)} Q${fmt(x)} ${fmt(y0)} ${fmt(x)} ${fmt(y0 + RT)} L${fmt(x)} ${fmt(ym)} C${fmt(x)} ${fmt(y1 - RB * 0.35)} ${fmt(j + RB * 0.15)} ${fmt(y1)} ${fmt(j - RB * 0.6)} ${fmt(y1)} L${fmt(-j + RB * 0.6)} ${fmt(y1)} C${fmt(-j - RB * 0.15)} ${fmt(y1)} ${fmt(-x)} ${fmt(y1 - RB * 0.35)} ${fmt(-x)} ${fmt(ym)} L${fmt(-x)} ${fmt(y0 + RT)} Q${fmt(-x)} ${fmt(y0)} ${fmt(-x + RT)} ${fmt(y0)} Z`;
}

// ---------------------------------------------------------------- hair library (back + front layers)
function spikeArc(w, h, n, inner, outer, a0, a1, cy = 0, jitter = [], sx = 1) {
  const pts = []; for (let i = 0; i <= n * 2; i++) { const a = (a0 + (a1 - a0) * i / (n * 2)) * Math.PI / 180; const r = i % 2 ? outer * (1 + (jitter[i % jitter.length] || 0)) : inner; pts.push([Math.cos(a) * w / 2 * r * sx, cy + Math.sin(a) * h / 2 * r]); }
  return pts;
}
const poly = (pts) => 'M' + pts.map(p => fmt(p[0]) + ' ' + fmt(p[1])).join(' L') + ' Z';
export const HAIR = {
  spiky: (w, h, c, turn) => ({
    back: `<path d="${poly([[-w * 0.53, h * 0.06], ...spikeArc(w * 1.08, h * 1.02, 7, 1.0, 1.2, 190, 350, -h * 0.14, [0.05, -0.04, 0.08, 0, 0.1, -0.05, 0.06]), [w * 0.53, h * 0.06]])}" fill="${c}"/>`,
    front: `<path d="M${fmt(-w * 0.52)} ${fmt(-h * 0.05)} L${fmt(-w * 0.5)} ${fmt(-h * 0.33)} Q${fmt(-w * 0.3)} ${fmt(-h * 0.6)} 0 ${fmt(-h * 0.58)} Q${fmt(w * 0.34)} ${fmt(-h * 0.6)} ${fmt(w * 0.52)} ${fmt(-h * 0.3)} L${fmt(w * 0.52)} ${fmt(-h * 0.1)} L${fmt(w * 0.44)} ${fmt(-h * 0.27)} L${fmt(w * 0.34)} ${fmt(-h * 0.33)} L${fmt(w * 0.22)} ${fmt(-h * 0.28)} L${fmt(w * 0.12)} ${fmt(-h * 0.37)} L${fmt(w * 0.0)} ${fmt(-h * 0.3)} L${fmt(-w * 0.14)} ${fmt(-h * 0.39)} L${fmt(-w * 0.22)} ${fmt(-h * 0.29)} L${fmt(-w * 0.36)} ${fmt(-h * 0.34)} L${fmt(-w * 0.45)} ${fmt(-h * 0.2)} L${fmt(-w * 0.52)} ${fmt(-h * 0.08)} Z" fill="${c}"/><path d="M${fmt(-w * 0.28)} ${fmt(-h * 0.46)} Q${fmt(-w * 0.05)} ${fmt(-h * 0.52)} ${fmt(w * 0.15)} ${fmt(-h * 0.42)}" stroke="${C.hairLight}" stroke-width="${fmt(w * 0.03)}" fill="none" stroke-linecap="round"/>`,
  }),
  parted: (w, h, c, turn, temple = C.hairGray) => ({
    back: `<path d="M${fmt(-w * 0.53)} ${fmt(h * 0.02)} Q${fmt(-w * 0.6)} ${fmt(-h * 0.62)} 0 ${fmt(-h * 0.62)} Q${fmt(w * 0.6)} ${fmt(-h * 0.62)} ${fmt(w * 0.53)} ${fmt(h * 0.02)} Z" fill="${c}"/>`,
    front: `<path d="M${fmt(-w * 0.53)} ${fmt(-h * 0.02)} Q${fmt(-w * 0.56)} ${fmt(-h * 0.6)} ${fmt(-w * 0.05)} ${fmt(-h * 0.6)} Q${fmt(w * 0.5)} ${fmt(-h * 0.62)} ${fmt(w * 0.54)} ${fmt(-h * 0.08)} Q${fmt(w * 0.4)} ${fmt(-h * 0.36)} ${fmt(-w * 0.12)} ${fmt(-h * 0.38)} Q${fmt(-w * 0.36)} ${fmt(-h * 0.34)} ${fmt(-w * 0.46)} ${fmt(-h * 0.1)} Z" fill="${c}"/><path d="M${fmt(-w * 0.1)} ${fmt(-h * 0.58)} Q${fmt(-w * 0.12)} ${fmt(-h * 0.48)} ${fmt(-w * 0.15)} ${fmt(-h * 0.38)}" stroke="${C.ink}" stroke-opacity="0.35" stroke-width="${fmt(w * 0.018)}" fill="none"/><path d="M${fmt(-w * 0.53)} ${fmt(-h * 0.04)} Q${fmt(-w * 0.54)} ${fmt(-h * 0.16)} ${fmt(-w * 0.5)} ${fmt(-h * 0.2)} L${fmt(-w * 0.47)} ${fmt(-h * 0.1)} Z M${fmt(w * 0.54)} ${fmt(-h * 0.06)} Q${fmt(w * 0.55)} ${fmt(-h * 0.16)} ${fmt(w * 0.51)} ${fmt(-h * 0.2)} L${fmt(w * 0.48)} ${fmt(-h * 0.11)} Z" fill="${temple}" opacity="0.9"/>`,
  }),
  scarf: (w, h, c, turn) => ({ // long dark hair under an ochre headscarf (Cynthia)
    back: `<path d="M${fmt(-w * 0.56)} ${fmt(-h * 0.1)} Q${fmt(-w * 0.66)} ${fmt(h * 0.6)} ${fmt(-w * 0.6)} ${fmt(h * 1.05)} L${fmt(w * 0.6)} ${fmt(h * 1.05)} Q${fmt(w * 0.66)} ${fmt(h * 0.6)} ${fmt(w * 0.56)} ${fmt(-h * 0.1)} Z" fill="${c}"/>`,
    front: `<path d="M${fmt(-w * 0.5)} ${fmt(-h * 0.04)} Q${fmt(-w * 0.46)} ${fmt(-h * 0.3)} ${fmt(-w * 0.14)} ${fmt(-h * 0.33)} L${fmt(-w * 0.04)} ${fmt(-h * 0.2)} L${fmt(-w * 0.0)} ${fmt(-h * 0.33)} Q${fmt(w * 0.44)} ${fmt(-h * 0.3)} ${fmt(w * 0.5)} ${fmt(-h * 0.04)} L${fmt(w * 0.55)} ${fmt(h * 0.3)} L${fmt(w * 0.46)} ${fmt(h * 0.3)} L${fmt(w * 0.44)} ${fmt(-h * 0.06)} Q${fmt(w * 0.34)} ${fmt(-h * 0.3)} ${fmt(w * 0.02)} ${fmt(-h * 0.31)} Q${fmt(-w * 0.34)} ${fmt(-h * 0.3)} ${fmt(-w * 0.44)} ${fmt(-h * 0.06)} L${fmt(-w * 0.46)} ${fmt(h * 0.3)} L${fmt(-w * 0.55)} ${fmt(h * 0.3)} Z" fill="${c}"/>` +
      `<path d="M${fmt(-w * 0.6)} ${fmt(-h * 0.24)} Q${fmt(-w * 0.62)} ${fmt(-h * 0.66)} 0 ${fmt(-h * 0.66)} Q${fmt(w * 0.62)} ${fmt(-h * 0.66)} ${fmt(w * 0.6)} ${fmt(-h * 0.24)} Q${fmt(w * 0.3)} ${fmt(-h * 0.34)} 0 ${fmt(-h * 0.34)} Q${fmt(-w * 0.3)} ${fmt(-h * 0.34)} ${fmt(-w * 0.6)} ${fmt(-h * 0.24)} Z" fill="${C.scarf}"/>` +
      `<path d="M${fmt(-w * 0.56)} ${fmt(-h * 0.3)} Q0 ${fmt(-h * 0.42)} ${fmt(w * 0.56)} ${fmt(-h * 0.3)}" stroke="${C.scarfDark}" stroke-width="${fmt(w * 0.03)}" fill="none"/>` +
      [-0.36, -0.12, 0.12, 0.36].map(x => `<circle cx="${fmt(w * x)}" cy="${fmt(-h * 0.5)}" r="${fmt(w * 0.025)}" fill="${C.shawl}"/>`).join('') +
      `<path d="M${fmt(w * 0.5)} ${fmt(-h * 0.36)} l${fmt(w * 0.2)} ${fmt(-h * 0.06)} l${fmt(-w * 0.02)} ${fmt(h * 0.16)} Z M${fmt(w * 0.52)} ${fmt(-h * 0.3)} l${fmt(w * 0.16)} ${fmt(h * 0.2)} l${fmt(-w * 0.12)} ${fmt(h * 0.02)} Z" fill="${C.scarfDark}"/>`,
  }),
  bald_beard: (w, h, c, turn) => ({ back: '', front: `<path d="M${fmt(-w * 0.52)} ${fmt(-h * 0.12)} Q${fmt(-w * 0.56)} ${fmt(h * 0.1)} ${fmt(-w * 0.44)} ${fmt(h * 0.06)} L${fmt(-w * 0.44)} ${fmt(-h * 0.14)} Z M${fmt(w * 0.52)} ${fmt(-h * 0.12)} Q${fmt(w * 0.56)} ${fmt(h * 0.1)} ${fmt(w * 0.44)} ${fmt(h * 0.06)} L${fmt(w * 0.44)} ${fmt(-h * 0.14)} Z" fill="${c}"/>`, beard: `<path d="M${fmt(-w * 0.5)} ${fmt(h * 0.02)} Q${fmt(-w * 0.52)} ${fmt(h * 0.72)} 0 ${fmt(h * 0.74)} Q${fmt(w * 0.52)} ${fmt(h * 0.72)} ${fmt(w * 0.5)} ${fmt(h * 0.02)} Q${fmt(w * 0.3)} ${fmt(h * 0.3)} 0 ${fmt(h * 0.26)} Q${fmt(-w * 0.3)} ${fmt(h * 0.3)} ${fmt(-w * 0.5)} ${fmt(h * 0.02)} Z" fill="${c}"/>` }),
  short: (w, h, c) => ({ back: `<path d="M${fmt(-w * 0.52)} 0 Q${fmt(-w * 0.58)} ${fmt(-h * 0.6)} 0 ${fmt(-h * 0.6)} Q${fmt(w * 0.58)} ${fmt(-h * 0.6)} ${fmt(w * 0.52)} 0 Z" fill="${c}"/>`, front: `<path d="M${fmt(-w * 0.52)} ${fmt(-h * 0.06)} Q${fmt(-w * 0.52)} ${fmt(-h * 0.58)} 0 ${fmt(-h * 0.58)} Q${fmt(w * 0.52)} ${fmt(-h * 0.58)} ${fmt(w * 0.52)} ${fmt(-h * 0.06)} L${fmt(w * 0.44)} ${fmt(-h * 0.28)} Q0 ${fmt(-h * 0.4)} ${fmt(-w * 0.44)} ${fmt(-h * 0.28)} Z" fill="${c}"/>` }),
  bun: (w, h, c) => ({ back: `<circle cx="0" cy="${fmt(-h * 0.62)}" r="${fmt(w * 0.17)}" fill="${c}"/><path d="M${fmt(-w * 0.54)} ${fmt(h * 0.1)} Q${fmt(-w * 0.58)} ${fmt(-h * 0.58)} 0 ${fmt(-h * 0.58)} Q${fmt(w * 0.58)} ${fmt(-h * 0.58)} ${fmt(w * 0.54)} ${fmt(h * 0.1)} Z" fill="${c}"/>`, front: `<path d="M${fmt(-w * 0.52)} ${fmt(-h * 0.02)} Q${fmt(-w * 0.5)} ${fmt(-h * 0.56)} 0 ${fmt(-h * 0.56)} Q${fmt(w * 0.5)} ${fmt(-h * 0.56)} ${fmt(w * 0.52)} ${fmt(-h * 0.02)} Q${fmt(w * 0.4)} ${fmt(-h * 0.36)} 0 ${fmt(-h * 0.36)} Q${fmt(-w * 0.4)} ${fmt(-h * 0.36)} ${fmt(-w * 0.52)} ${fmt(-h * 0.02)} Z" fill="${c}"/>` }),
  cap: (w, h, c, turn, cap = '#6A5A48') => ({ back: `<path d="M${fmt(-w * 0.52)} ${fmt(-h * 0.04)} L${fmt(-w * 0.52)} ${fmt(-h * 0.3)} L${fmt(w * 0.52)} ${fmt(-h * 0.3)} L${fmt(w * 0.52)} ${fmt(-h * 0.04)} Z" fill="${c}"/>`, front: `<path d="M${fmt(-w * 0.58)} ${fmt(-h * 0.3)} Q${fmt(-w * 0.5)} ${fmt(-h * 0.72)} 0 ${fmt(-h * 0.7)} Q${fmt(w * 0.5)} ${fmt(-h * 0.72)} ${fmt(w * 0.58)} ${fmt(-h * 0.3)} Z" fill="${cap}"/><rect x="${fmt(-w * 0.62)}" y="${fmt(-h * 0.34)}" width="${fmt(w * 1.24)}" height="${fmt(h * 0.07)}" rx="${fmt(h * 0.03)}" fill="${C.ink}" opacity="0.35"/>` }),
  kerchief: (w, h, c, turn, k = '#B84A3C') => ({ back: `<path d="M${fmt(-w * 0.54)} ${fmt(h * 0.2)} Q${fmt(-w * 0.6)} ${fmt(-h * 0.5)} 0 ${fmt(-h * 0.55)} Q${fmt(w * 0.6)} ${fmt(-h * 0.5)} ${fmt(w * 0.54)} ${fmt(h * 0.2)} Z" fill="${c}"/>`, front: `<path d="M${fmt(-w * 0.56)} ${fmt(-h * 0.18)} Q${fmt(-w * 0.56)} ${fmt(-h * 0.66)} 0 ${fmt(-h * 0.66)} Q${fmt(w * 0.56)} ${fmt(-h * 0.66)} ${fmt(w * 0.56)} ${fmt(-h * 0.18)} Q0 ${fmt(-h * 0.36)} ${fmt(-w * 0.56)} ${fmt(-h * 0.18)} Z" fill="${k}"/>` }),
  none: () => ({ back: '', front: '' }),
};

// ---------------------------------------------------------------- limbs & hands
// arm pose: { a: shoulder deg (0 = hanging, + = out/up), b: elbow bend deg (+ = continue outward, - = fold inward), w: wrist deg, hand: 'open'|'fist'|'point'|'palm'|'hold' }
function armDir(side, deg) { const r = deg * Math.PI / 180; return [side * Math.sin(r), Math.cos(r)]; }
function fingers(r, skin, sh, S, spread) {
  let s = `<path d="M${fmt(-r * 0.95)} ${fmt(r * 0.05)} Q${fmt(-r * 1.05)} ${fmt(r * 1.35)} ${fmt(-r * 0.55)} ${fmt(r * 1.5)} L${fmt(r * 0.6)} ${fmt(r * 1.5)} Q${fmt(r * 1.05)} ${fmt(r * 1.35)} ${fmt(r * 0.95)} ${fmt(r * 0.05)} Z" fill="${skin}"/>`;
  const fx = [-0.62, -0.2, 0.22, 0.62], fl = [0.85, 1.05, 1.0, 0.78];
  fx.forEach((x, i) => { const a = (i - 1.5) * spread * 14; s += `<g transform="rotate(${fmt(a)} ${fmt(x * r)} ${fmt(r * 1.35)})"><rect x="${fmt(x * r - r * 0.21)}" y="${fmt(r * 1.2)}" width="${fmt(r * 0.42)}" height="${fmt(r * fl[i])}" rx="${fmt(r * 0.21)}" fill="${skin}"/><path d="M${fmt(x * r - r * 0.12)} ${fmt(r * 1.62)} L${fmt(x * r + r * 0.12)} ${fmt(r * 1.62)}" stroke="${sh}" stroke-width="${fmt(r * 0.07)}" stroke-linecap="round" opacity="0.7"/></g>`; });
  s += `<path d="M${fmt(-r * 0.5)} ${fmt(r * 1.15)} Q0 ${fmt(r * 1.3)} ${fmt(r * 0.5)} ${fmt(r * 1.15)}" stroke="${sh}" stroke-width="${fmt(r * 0.09)}" fill="none" opacity="0.6"/>`;
  s += `<ellipse cx="${fmt(-S * r * 1.0)}" cy="${fmt(r * 0.8)}" rx="${fmt(r * 0.3)}" ry="${fmt(r * 0.66)}" transform="rotate(${fmt(S * 38)} ${fmt(-S * r * 1.0)} ${fmt(r * 0.8)})" fill="${skin}"/><ellipse cx="${fmt(-S * r * 0.98)}" cy="${fmt(r * 0.6)}" rx="${fmt(r * 0.12)}" ry="${fmt(r * 0.28)}" transform="rotate(${fmt(S * 38)} ${fmt(-S * r * 0.98)} ${fmt(r * 0.6)})" fill="${sh}" opacity="0.4"/>`;
  return s;
}
export function handShape(kind, r, skin, shade, side) {
  const S = side; // mirror x so the thumb is on the correct side
  const sh = `fill="${skin}"`;
  switch (kind) {
    case 'fist': return `<ellipse cx="0" cy="${fmt(r * 0.7)}" rx="${fmt(r * 1.05)}" ry="${fmt(r * 1.0)}" ${sh}/><path d="M${fmt(-S * r * 0.6)} ${fmt(r * 0.35)} Q${fmt(-S * r * 0.2)} ${fmt(r * 1.1)} ${fmt(S * r * 0.5)} ${fmt(r * 0.9)}" stroke="${shade}" stroke-width="${fmt(r * 0.22)}" fill="none" stroke-linecap="round"/>`;
    case 'point': return `<ellipse cx="0" cy="${fmt(r * 0.7)}" rx="${fmt(r * 1.0)}" ry="${fmt(r * 0.95)}" ${sh}/><rect x="${fmt(-r * 0.3)}" y="${fmt(r * 0.8)}" width="${fmt(r * 0.6)}" height="${fmt(r * 1.9)}" rx="${fmt(r * 0.3)}" ${sh}/><ellipse cx="${fmt(-S * r * 0.85)}" cy="${fmt(r * 0.55)}" rx="${fmt(r * 0.36)}" ry="${fmt(r * 0.6)}" transform="rotate(${fmt(S * 30)} ${fmt(-S * r * 0.85)} ${fmt(r * 0.55)})" ${sh}/>`;
    case 'palm': return fingers(r, skin, shade, S, 0.35);
    case 'palm_old': return `<path d="M${fmt(-r * 0.95)} ${fmt(r * 0.2)} Q${fmt(-r * 1.1)} ${fmt(r * 1.9)} ${fmt(-r * 0.4)} ${fmt(r * 2.3)} L${fmt(r * 0.45)} ${fmt(r * 2.3)} Q${fmt(r * 1.1)} ${fmt(r * 1.9)} ${fmt(r * 0.95)} ${fmt(r * 0.2)} Z" ${sh}/>` + [-0.5, -0.17, 0.17, 0.5].map(x => `<path d="M${fmt(x * r)} ${fmt(r * 1.55)} L${fmt(x * r * 1.05)} ${fmt(r * 2.2)}" stroke="${shade}" stroke-width="${fmt(r * 0.13)}" stroke-linecap="round"/>`).join('') + `<ellipse cx="${fmt(-S * r * 1.15)}" cy="${fmt(r * 0.9)}" rx="${fmt(r * 0.34)}" ry="${fmt(r * 0.7)}" transform="rotate(${fmt(S * 35)} ${fmt(-S * r * 1.15)} ${fmt(r * 0.9)})" ${sh}/>`;
    case 'hold': return `<path d="M${fmt(-r * 1.0)} ${fmt(r * 0.1)} Q${fmt(-r * 1.25)} ${fmt(r * 1.5)} ${fmt(-r * 0.2)} ${fmt(r * 1.8)} Q${fmt(r * 0.9)} ${fmt(r * 1.8)} ${fmt(r * 1.0)} ${fmt(r * 0.1)} Z" ${sh}/><path d="M${fmt(-r * 0.7)} ${fmt(r * 1.2)} Q0 ${fmt(r * 1.55)} ${fmt(r * 0.7)} ${fmt(r * 1.2)}" stroke="${shade}" stroke-width="${fmt(r * 0.14)}" fill="none" stroke-linecap="round"/><ellipse cx="${fmt(-S * r * 1.05)}" cy="${fmt(r * 0.6)}" rx="${fmt(r * 0.34)}" ry="${fmt(r * 0.64)}" transform="rotate(${fmt(-S * 25)} ${fmt(-S * r * 1.05)} ${fmt(r * 0.6)})" ${sh}/>`;
    case 'open': default: return fingers(r, skin, shade, S, 0.15);
    case 'open_old': return `<path d="M${fmt(-r * 0.9)} ${fmt(r * 0.1)} Q${fmt(-r * 1.0)} ${fmt(r * 1.85)} ${fmt(-r * 0.2)} ${fmt(r * 2.05)} Q${fmt(r * 0.8)} ${fmt(r * 2.1)} ${fmt(r * 0.9)} ${fmt(r * 0.1)} Z" ${sh}/><path d="M${fmt(-r * 0.15)} ${fmt(r * 1.4)} L${fmt(-r * 0.15)} ${fmt(r * 1.95)} M${fmt(r * 0.3)} ${fmt(r * 1.4)} L${fmt(r * 0.3)} ${fmt(r * 1.9)}" stroke="${shade}" stroke-width="${fmt(r * 0.12)}" stroke-linecap="round"/><ellipse cx="${fmt(-S * r * 0.95)}" cy="${fmt(r * 0.75)}" rx="${fmt(r * 0.33)}" ry="${fmt(r * 0.66)}" transform="rotate(${fmt(S * 28)} ${fmt(-S * r * 0.95)} ${fmt(r * 0.75)})" ${sh}/>`;
  }
}
// returns { svg, wrist:[x,y], hand:[x,y] (centre of hand), dir }
export function arm(sx, sy, side, pose, L, colors) {
  const { up, fore, r, width } = L; const [ux, uy] = armDir(side, pose.a); const ex = sx + ux * up, ey = sy + uy * up;
  const fa = pose.a + pose.b; const [fx, fy] = armDir(side, fa); const wx = ex + fx * fore, wy = ey + fy * fore;
  const handAng = Math.atan2(fx, fy) * -180 / Math.PI + side * (pose.w || 0);
  let s = `<path d="M${fmt(sx)} ${fmt(sy)} L${fmt(ex)} ${fmt(ey)}" stroke="${colors.upper}" stroke-width="${fmt(width)}" stroke-linecap="round"/>`;
  s += `<path d="M${fmt(ex)} ${fmt(ey)} L${fmt(wx)} ${fmt(wy)}" stroke="${colors.fore}" stroke-width="${fmt(width * 0.9)}" stroke-linecap="round"/>`;
  if (/^#[0-9a-f]{6}$/i.test(colors.upper)) { const o = width * 0.22 * side; const nx1 = -uy, ny1 = ux, nx2 = -fy, ny2 = fx;
    s += `<path d="M${fmt(sx + nx1 * o)} ${fmt(sy + ny1 * o)} L${fmt(ex + nx1 * o)} ${fmt(ey + ny1 * o)}" stroke="${shade(colors.upper, -0.18)}" stroke-width="${fmt(width * 0.38)}" stroke-linecap="round" opacity="0.8"/>`;
    s += `<path d="M${fmt(ex + nx2 * o)} ${fmt(ey + ny2 * o)} L${fmt(ex + (wx - ex) * 0.7 + nx2 * o)} ${fmt(ey + (wy - ey) * 0.7 + ny2 * o)}" stroke="${shade(colors.fore, -0.18)}" stroke-width="${fmt(width * 0.34)}" stroke-linecap="round" opacity="0.8"/>`;
    s += `<path d="M${fmt(ex - fx * width * 0.25 - nx2 * width * 0.3)} ${fmt(ey - fy * width * 0.25 - ny2 * width * 0.3)} q${fmt(fx * width * 0.2)} ${fmt(fy * width * 0.2)} ${fmt(nx2 * width * 0.45)} ${fmt(ny2 * width * 0.45)}" stroke="${shade(colors.fore, -0.3)}" stroke-width="${fmt(width * 0.08)}" fill="none" stroke-linecap="round"/>`; }
  if (!colors.cuff && /^#[0-9a-f]{6}$/i.test(colors.fore) && colors.fore !== colors.hand) s += `<path d="M${fmt(ex + fx * fore * 0.84)} ${fmt(ey + fy * fore * 0.84)} L${fmt(wx)} ${fmt(wy)}" stroke="${shade(colors.fore, -0.22)}" stroke-width="${fmt(width * 0.98)}" stroke-linecap="butt"/>`;
  if (colors.cuff) s += `<path d="M${fmt(ex + fx * fore * 0.78)} ${fmt(ey + fy * fore * 0.78)} L${fmt(wx)} ${fmt(wy)}" stroke="${colors.cuff}" stroke-width="${fmt(width * 0.96)}" stroke-linecap="butt"/>`;
  s += `<g transform="translate(${fmt(wx)} ${fmt(wy)}) rotate(${fmt(handAng)})">${handShape(pose.hand || 'open', r, colors.hand, colors.handShade, side)}</g>`;
  const [hx, hy] = rot(0, r * 1.1, handAng);
  return { svg: s, wrist: [wx, wy], hand: [wx + hx, wy + hy], elbow: [ex, ey] };
}

// ---------------------------------------------------------------- generic human builder
// spec = { H, headW, headH, jaw, skin, skinShade, hair:{style,color,extra}, browColor, lashes, outfit:{...}, build }
export const POSES = { // arm presets, [left, right] from the viewer's point of view
  idle: [{ a: 8, b: -6, hand: 'open' }, { a: 8, b: -6, hand: 'open' }],
  explain_one_hand: [{ a: 8, b: -6, hand: 'open' }, { a: 38, b: 78, w: -10, hand: 'palm' }],
  palms_up: [{ a: 32, b: 70, w: 10, hand: 'palm' }, { a: 32, b: 70, w: 10, hand: 'palm' }],
  point: [{ a: 8, b: -6, hand: 'open' }, { a: 70, b: 24, w: -16, hand: 'point' }],
  folded_arms: [{ a: 14, b: -128, hand: 'fist' }, { a: 14, b: -118, hand: 'fist' }],
  hand_to_chest: [{ a: 8, b: -6, hand: 'open' }, { a: 12, b: -138, w: 10, hand: 'open' }],
  hand_to_chin: [{ a: 12, b: -122, hand: 'fist' }, { a: -14, b: -158, w: 0, hand: 'fist' }],
  raised_power_hand: [{ a: 8, b: -6, hand: 'open' }, { a: 120, b: 30, w: 0, hand: 'palm' }],
  hold_prop: [{ a: 8, b: -6, hand: 'open' }, { a: 30, b: 62, w: 0, hand: 'hold' }],
  shrug: [{ a: 40, b: 60, hand: 'palm' }, { a: 40, b: 60, hand: 'palm' }],
  hands_up_shock: [{ a: 70, b: 70, hand: 'palm' }, { a: 70, b: 70, hand: 'palm' }],
  seated_rest: [{ a: 22, b: -40, hand: 'fist' }, { a: 22, b: -40, hand: 'fist' }],
};
export const pose = (name) => POSES[name].map(p => ({ ...p }));
export const blendPose = (a, b, t) => { const A = typeof a === 'string' ? POSES[a] : a, B = typeof b === 'string' ? POSES[b] : b; return [mix(A[0], B[0], t), mix(A[1], B[1], t)]; };

function legs(spec, st, hipY, o) {
  const { legL, legW } = spec; const spread = (st.stance ?? 1) * spec.hipW * 0.24; let s = '';
  for (const side of [-1, 1]) {
    const x = side * spread; s += `<rect x="${fmt(x - legW / 2)}" y="${fmt(hipY - 4)}" width="${fmt(legW)}" height="${fmt(-hipY - legW * 0.5)}" fill="${o.legs}"/>`;
    if (o.legShade) s += `<rect x="${fmt(x + (side > 0 ? legW * 0.15 : -legW / 2))}" y="${fmt(hipY - 4)}" width="${fmt(legW * 0.35)}" height="${fmt(-hipY - legW * 0.5)}" fill="${o.legShade}"/>`;
    const ky = hipY * 0.45; s += `<path d="M${fmt(x - legW * 0.3)} ${fmt(ky)} q${fmt(legW * 0.3)} ${fmt(legW * 0.18)} ${fmt(legW * 0.55)} ${fmt(-legW * 0.05)}" stroke="${shade(o.legs, -0.28)}" stroke-width="${fmt(legW * 0.08)}" fill="none" stroke-linecap="round"/><path d="M${fmt(x - legW * 0.1)} ${fmt(hipY + 6)} L${fmt(x - legW * 0.06)} ${fmt(ky - legW * 0.4)}" stroke="${shade(o.legs, -0.2)}" stroke-width="${fmt(legW * 0.05)}" opacity="0.7"/>`;
    s += `<rect x="${fmt(x - legW * 0.54)}" y="${fmt(-legW * 1.05)}" width="${fmt(legW * 1.08)}" height="${fmt(legW * 0.28)}" rx="${fmt(legW * 0.08)}" fill="${shade(o.legs, -0.15)}"/>`;
    s += `<path d="M${fmt(x - legW * 0.62)} 0 L${fmt(x - legW * 0.62)} ${fmt(-legW * 0.85)} Q${fmt(x)} ${fmt(-legW * 1.25)} ${fmt(x + legW * 0.62)} ${fmt(-legW * 0.85)} L${fmt(x + legW * 0.62 + side * legW * 0.25)} 0 Z" fill="${o.shoes}"/>`;
    s += `<rect x="${fmt(x - legW * 0.66)}" y="${fmt(-legW * 0.2)}" width="${fmt(legW * 1.32 + Math.max(0, side) * legW * 0.25)}" height="${fmt(legW * 0.2)}" rx="${fmt(legW * 0.08)}" fill="${shade(o.shoes, 0.45)}"/><ellipse cx="${fmt(x + side * legW * 0.25)}" cy="${fmt(-legW * 0.48)}" rx="${fmt(legW * 0.25)}" ry="${fmt(legW * 0.12)}" fill="${shade(o.shoes, 0.25)}" opacity="0.6"/>`;
    s += [0, 1].map(j => `<path d="M${fmt(x - legW * 0.22)} ${fmt(-legW * (0.7 - j * 0.16))} L${fmt(x + legW * 0.22)} ${fmt(-legW * (0.62 - j * 0.16))}" stroke="${shade(o.shoes, 0.55)}" stroke-width="${fmt(legW * 0.07)}" stroke-linecap="round"/>`).join('');
  }
  return s;
}
export function human(spec, st = {}) {
  const S = { ...spec }; const H = S.H; const headW = S.headW, headH = S.headH;
  const legL = S.legL ?? H * 0.2, torsoL = S.torsoL ?? H * 0.27, neck = S.neck ?? H * 0.03, torsoW = S.torsoW ?? H * 0.27, hipW = S.hipW ?? torsoW * 0.95;
  Object.assign(S, { legL, torsoL, neck, torsoW, hipW, legW: S.legW ?? H * 0.065 });
  const b = st.breath ?? 0; const hipY = -legL, shY = hipY - torsoL - b * 1.2; const lean = st.lean ?? 0;
  const o = S.outfit; const sk = S.skin, sks = S.skinShade;
  const arms = st.arms || POSES.idle; const L = { up: S.armU ?? H * 0.17, fore: S.armF ?? H * 0.15, r: (S.handR ?? H * 0.037) * (S.handScale ?? 1.3), width: S.armW ?? H * 0.052 };
  const hairF = HAIR[S.hair.style](headW, headH, S.hair.color, st.turn ?? 0, S.hair.extra);
  const headX = lean + (st.headX ?? 0), headY = shY - neck - headH * 0.5 + (st.headY ?? 0) - b * 0.8;
  let back = '', body = '', front = '';
  // long hair hangs behind the body
  const headT = `translate(${fmt(headX)} ${fmt(headY)}) rotate(${fmt(st.tilt ?? 0)})`;
  if (S.hair.style === 'scarf') back += `<g transform="${headT}">${hairF.back}</g>`;
  // legs / skirt
  if (o.skirt) { body += `<path d="M${fmt(-hipW * 0.48)} ${fmt(hipY - 10)} L${fmt(hipW * 0.48)} ${fmt(hipY - 10)} L${fmt(hipW * 0.66)} ${fmt(-H * 0.035)} Q0 ${fmt(-H * 0.02)} ${fmt(-hipW * 0.66)} ${fmt(-H * 0.035)} Z" fill="${o.skirt}"/><path d="M${fmt(hipW * 0.1)} ${fmt(hipY)} L${fmt(hipW * 0.3)} ${fmt(-H * 0.03)} L${fmt(hipW * 0.6)} ${fmt(-H * 0.035)} L${fmt(hipW * 0.45)} ${fmt(hipY - 8)} Z" fill="${o.skirtShade}"/>` + [-1, 1].map(s => `<ellipse cx="${fmt(s * hipW * 0.22)}" cy="${fmt(-H * 0.012)}" rx="${fmt(H * 0.045)}" ry="${fmt(H * 0.02)}" fill="${o.shoes}"/>`).join(''); }
  else body += legs(S, st, hipY, o);
  // torso
  const tw = torsoW, sw = tw * 0.5, hw = hipW * 0.5; const torso = `M${fmt(-sw + 6)} ${fmt(shY)} Q${fmt(-sw - 2)} ${fmt(shY)} ${fmt(-sw - 2)} ${fmt(shY + 14)} L${fmt(-hw)} ${fmt(hipY + 6)} L${fmt(hw)} ${fmt(hipY + 6)} L${fmt(sw + 2)} ${fmt(shY + 14)} Q${fmt(sw + 2)} ${fmt(shY)} ${fmt(sw - 6)} ${fmt(shY)} Z`;
  body += `<g transform="translate(${fmt(lean * 0.4)} 0)">`;
  body += `<path d="${torso}" fill="${o.shirt}"/>`;
  if (o.shirtShade) body += `<path d="M${fmt(sw * 0.35)} ${fmt(shY + 4)} L${fmt(sw + 2)} ${fmt(shY + 14)} L${fmt(hw)} ${fmt(hipY + 6)} L${fmt(hw * 0.45)} ${fmt(hipY + 6)} Z" fill="${o.shirtShade}"/>`;
  if (o.vest) body += `<path d="M${fmt(-sw - 2)} ${fmt(shY + 12)} Q${fmt(-sw)} ${fmt(shY)} ${fmt(-sw * 0.5)} ${fmt(shY)} L${fmt(-tw * 0.12)} ${fmt(hipY + 6)} L${fmt(-hw)} ${fmt(hipY + 6)} Z M${fmt(sw + 2)} ${fmt(shY + 12)} Q${fmt(sw)} ${fmt(shY)} ${fmt(sw * 0.5)} ${fmt(shY)} L${fmt(tw * 0.12)} ${fmt(hipY + 6)} L${fmt(hw)} ${fmt(hipY + 6)} Z" fill="${o.vest}"/><path d="M${fmt(sw + 2)} ${fmt(shY + 12)} L${fmt(sw * 0.62)} ${fmt(shY + 6)} L${fmt(tw * 0.26)} ${fmt(hipY + 6)} L${fmt(hw)} ${fmt(hipY + 6)} Z" fill="${o.vestShade}"/>`;
  body += `<path d="M${fmt(-hw)} ${fmt(hipY - 2)} L${fmt(hw)} ${fmt(hipY - 2)} L${fmt(hw)} ${fmt(hipY + 6)} L${fmt(-hw)} ${fmt(hipY + 6)} Z" fill="${shade(o.vest || o.shirt, -0.12)}"/>`;
  body += `<path d="M${fmt(-tw * 0.3)} ${fmt(hipY - torsoL * 0.18)} q${fmt(tw * 0.1)} ${fmt(torsoL * 0.06)} ${fmt(tw * 0.18)} ${fmt(-torsoL * 0.02)} M${fmt(tw * 0.08)} ${fmt(hipY - torsoL * 0.12)} q${fmt(tw * 0.1)} ${fmt(torsoL * 0.05)} ${fmt(tw * 0.2)} 0" stroke="${shade(o.vest || o.shirt, -0.22)}" stroke-width="${fmt(tw * 0.02)}" fill="none" stroke-linecap="round" opacity="0.35"/>`;
  if (!o.collar && !o.shawl) body += `<path d="M${fmt(-tw * 0.22)} ${fmt(shY - 1)} Q0 ${fmt(shY + tw * 0.2)} ${fmt(tw * 0.22)} ${fmt(shY - 1)}" stroke="${shade(o.shirt, -0.2)}" stroke-width="${fmt(tw * 0.06)}" fill="none"/>`;
  if (o.zip) body += `<path d="M0 ${fmt(shY + 6)} L0 ${fmt(hipY + 4)}" stroke="${shade(o.vest || o.shirt, -0.35)}" stroke-width="${fmt(tw * 0.03)}"/><rect x="${fmt(-tw * 0.025)}" y="${fmt(shY + torsoL * 0.28)}" width="${fmt(tw * 0.05)}" height="${fmt(tw * 0.09)}" rx="2" fill="#C8C8D0"/>`;
  if (o.buttons) for (let i = 0; i < 4; i++) body += `<circle cx="${fmt(tw * 0.02)}" cy="${fmt(shY + torsoL * (0.22 + i * 0.2))}" r="${fmt(tw * 0.03)}" fill="${o.buttons}"/>`;
  if (o.pockets) body += [-1, 1].map(s => `<path d="M${fmt(s * tw * 0.12)} ${fmt(hipY - torsoL * 0.32)} L${fmt(s * tw * 0.36)} ${fmt(hipY - torsoL * 0.3)} L${fmt(s * tw * 0.33)} ${fmt(hipY - torsoL * 0.08)} L${fmt(s * tw * 0.14)} ${fmt(hipY - torsoL * 0.1)} Z" fill="${shade(o.vest || o.shirt, -0.1)}" stroke="${shade(o.vest || o.shirt, -0.3)}" stroke-width="${fmt(tw * 0.015)}" stroke-dasharray="${fmt(tw * 0.03)} ${fmt(tw * 0.02)}"/>`).join('');
  if (o.collar) body += `<path d="M${fmt(-tw * 0.2)} ${fmt(shY - 1)} L0 ${fmt(shY + 16)} L${fmt(tw * 0.2)} ${fmt(shY - 1)} Z" fill="${o.collar}"/>`;
  if (o.shawl) body += `<path d="M${fmt(-sw - 5)} ${fmt(shY + 2)} Q0 ${fmt(shY - 8)} ${fmt(sw + 5)} ${fmt(shY + 2)} L${fmt(sw * 0.8)} ${fmt(shY + 30)} L0 ${fmt(shY + torsoL * 0.62)} L${fmt(-sw * 0.8)} ${fmt(shY + 30)} Z" fill="${o.shawl}"/><path d="M0 ${fmt(shY + torsoL * 0.62)} L${fmt(sw * 0.8)} ${fmt(shY + 30)} L${fmt(sw * 0.5)} ${fmt(shY + 24)} Z" fill="${o.shawlShade}"/>` + [-0.5, -0.25, 0, 0.25, 0.5].map(x => `<path d="M${fmt(x * sw * 1.2)} ${fmt(shY + 30 + (0.5 - Math.abs(x)) * torsoL * 0.5)} l0 ${fmt(8)}" stroke="${o.shawl}" stroke-width="2.4"/>`).join('');
  if (o.belt) body += `<rect x="${fmt(-hw - 1)}" y="${fmt(hipY - 4)}" width="${fmt(hipW + 2)}" height="${fmt(H * 0.03)}" fill="${o.belt}"/>`;
  if (o.apron) body += `<path d="M${fmt(-tw * 0.32)} ${fmt(shY + torsoL * 0.45)} L${fmt(tw * 0.32)} ${fmt(shY + torsoL * 0.45)} L${fmt(tw * 0.36)} ${fmt(hipY + legL * 0.6)} L${fmt(-tw * 0.36)} ${fmt(hipY + legL * 0.6)} Z" fill="${o.apron}"/>`;
  body += `</g>`;
  // neck (with the head's cast shadow)
  body += `<rect x="${fmt(-headW * 0.14 + lean * 0.7)}" y="${fmt(shY - neck - 6)}" width="${fmt(headW * 0.28)}" height="${fmt(neck + 10)}" fill="${sk}"/><rect x="${fmt(-headW * 0.14 + lean * 0.7)}" y="${fmt(shY - neck - 6)}" width="${fmt(headW * 0.28)}" height="${fmt((neck + 10) * 0.6)}" fill="${sks}"/>`;
  // arms
  const ac = { upper: o.sleeve, fore: o.sleeveFore || o.sleeve, cuff: o.cuff, hand: o.glove || sk, handShade: o.gloveShade || sks };
  const shX = sw - (S.armInset ?? 4), shYa = shY + L.width * 0.45;
  const aL = arm(-shX + lean * 0.4, shYa, -1, arms[0], L, ac), aR = arm(shX + lean * 0.4, shYa, 1, arms[1], L, ac);
  const armsBehind = st.armsBehindHead ?? false;
  // head
  let head = `<g transform="${headT}">`;
  const hx = S.headExtra ? S.headExtra(headW, headH, st) : {};
  if (S.hair.style !== 'scarf') head += hairF.back;
  if (hx.back) head += hx.back;
  // ears
  head += [-1, 1].map(s => `<ellipse cx="${fmt(s * headW * 0.5)}" cy="${fmt(headH * 0.06)}" rx="${fmt(headW * 0.075)}" ry="${fmt(headH * 0.1)}" fill="${sk}"/><path d="M${fmt(s * headW * 0.49)} ${fmt(headH * 0.0)} q${fmt(s * headW * 0.05)} ${fmt(headH * 0.04)} ${fmt(s * headW * 0.01)} ${fmt(headH * 0.12)}" stroke="${sks}" stroke-width="${fmt(headW * 0.025)}" fill="none" stroke-linecap="round"/><ellipse cx="${fmt(s * headW * 0.5)}" cy="${fmt(headH * 0.07)}" rx="${fmt(headW * 0.022)}" ry="${fmt(headH * 0.035)}" fill="${shade(sks, -0.15)}"/>`).join('');
  if (S.earrings) head += [-1, 1].map(s => `<circle cx="${fmt(s * headW * 0.52)}" cy="${fmt(headH * 0.2)}" r="${fmt(headW * 0.05)}" fill="none" stroke="${C.gold}" stroke-width="${fmt(headW * 0.022)}"/>`).join('');
  const hid = uid('hd'); const hp = headPath(headW, headH, S.jaw ?? 0.84, S.rt ?? 0.36, S.rb ?? 0.42);
  head += `<clipPath id="${hid}"><path d="${hp}"/></clipPath><path d="${hp}" fill="${sk}"/>`;
  head += `<g clip-path="url(#${hid})"><path d="M${fmt(headW * 0.3 - (st.turn ?? 0) * headW * 0.2)} ${fmt(-headH)} Q${fmt(headW * 0.52)} 0 ${fmt(headW * 0.2)} ${fmt(headH)} L${fmt(headW)} ${fmt(headH)} L${fmt(headW)} ${fmt(-headH)} Z" fill="${sks}" opacity="0.55"/>`;
  if (S.scar) head += `<path d="M${fmt(-headW * 0.42)} ${fmt(headH * 0.12)} q${fmt(headW * 0.1)} ${fmt(-headH * 0.06)} ${fmt(headW * 0.2)} ${fmt(headH * 0.04)} q${fmt(-headW * 0.02)} ${fmt(headH * 0.14)} ${fmt(-headW * 0.16)} ${fmt(headH * 0.2)} Z" fill="#B65A52" opacity="0.8"/>`;
  head += `<ellipse cx="${fmt(-headW * 0.16)}" cy="${fmt(-headH * 0.28)}" rx="${fmt(headW * 0.2)}" ry="${fmt(headH * 0.1)}" fill="#fff" opacity="0.12"/><ellipse cx="${fmt(-headW * 0.05)}" cy="${fmt(headH * 0.43)}" rx="${fmt(headW * 0.12)}" ry="${fmt(headH * 0.04)}" fill="#fff" opacity="0.1"/>`;
  head += `</g>`;
  if (S.cheeks) head += [-1, 1].map(s => `<ellipse cx="${fmt(s * headW * 0.3)}" cy="${fmt(headH * 0.28)}" rx="${fmt(headW * 0.07)}" ry="${fmt(headH * 0.035)}" fill="#E07A6A" opacity="0.35"/>`).join('');
  const fo = { w: headW, h: headH, skin: sk, skinShade: sks, brow: S.browColor ?? C.ink, lashes: S.lashes, ...(S.face || {}) };
  if (hairF.beard) head += hairF.beard;
  head += organicFace(fo, { ...(st.face || EXPRESSIONS.neutral), blink: st.blink ?? 0, look: st.look, turn: st.turn, mouth: st.mouth ?? (st.face || EXPRESSIONS.neutral).mouth });
  head += hairF.front;
  if (S.hair.style !== 'none' && S.hair.style !== 'bald_beard' && S.hair.style !== 'spiky') { const hc = shade(S.hair.color, 0.28); head += `<path d="M${fmt(-headW * 0.3)} ${fmt(-headH * 0.44)} Q${fmt(-headW * 0.05)} ${fmt(-headH * 0.56)} ${fmt(headW * 0.22)} ${fmt(-headH * 0.47)}" stroke="${hc}" stroke-width="${fmt(headW * 0.035)}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="M${fmt(-headW * 0.36)} ${fmt(-headH * 0.36)} Q${fmt(-headW * 0.22)} ${fmt(-headH * 0.47)} ${fmt(-headW * 0.06)} ${fmt(-headH * 0.47)}" stroke="${hc}" stroke-width="${fmt(headW * 0.02)}" fill="none" stroke-linecap="round" opacity="0.6"/>`; }
  if (hx.front) head += hx.front;
  if (S.glasses) head += [-1, 1].map(s => `<circle cx="${fmt(s * headW * 0.19)}" cy="${fmt(headH * 0.03)}" r="${fmt(headW * 0.17)}" fill="#BFE4FF" fill-opacity="0.18" stroke="${C.ink}" stroke-width="${fmt(headW * 0.03)}"/><path d="M${fmt(s * headW * 0.19 - headW * 0.09)} ${fmt(-headH * 0.06)} l${fmt(headW * 0.07)} ${fmt(-headH * 0.04)}" stroke="#fff" stroke-width="${fmt(headW * 0.02)}" opacity="0.6" stroke-linecap="round"/>`).join('') + `<path d="M${fmt(-headW * 0.03)} 0 L${fmt(headW * 0.03)} 0" stroke="${C.ink}" stroke-width="${fmt(headW * 0.03)}"/>`;
  head += `</g>`;
  const dims = { H, hipY, shY, torsoW, hipW, legL, headX, headY, headW, headH, lean };
  if (S.backExtra) back += S.backExtra(dims, st);   // costume layers behind the body (e.g. banana suit shell)
  if (S.bodyExtra) body += S.bodyExtra(dims, st);   // costume layers over the torso, under head + arms
  const svg = back + body + (armsBehind ? aL.svg + aR.svg + head : head + aL.svg + aR.svg) + (S.frontExtra ? S.frontExtra(dims, st, aL, aR) : '');
  return { svg, anchors: { handL: aL.hand, handR: aR.hand, head: [headX, headY], top: [headX, headY - headH * 0.6] } };
}

// ---------------------------------------------------------------- Doctor Doom (masked) — front / seated / back
// Iconic costume traits only: green hood + cloak + tunic, gray metal mask with rectangular eye holes and a slotted mouth grille,
// gray armoured limbs, brown belt with gold buckle and two gold clasps joined by a chain. No logo, no copied panel art.
const DOOM = { H: 310, headW: 82, headH: 96, legL: 70, torsoL: 84, torsoW: 92, hipW: 88, legW: 22, armU: 52, armF: 48, handR: 12.5, armW: 17 };
export function maskFace(st, w = 82, h = 96) {
  const turn = st.turn ?? 0; const sx = turn * w * 0.12; const k = w / 82;
  const lid = clamp(Math.max(st.lid ?? 0, st.blink ?? 0)); const look = st.look || [0, 0];
  const mid = uid('mk'); const x = w / 2, y0 = -h / 2, y1 = h / 2;
  const mp = `M${fmt(-x + 12 * k)} ${fmt(y0)} L${fmt(x - 12 * k)} ${fmt(y0)} Q${fmt(x)} ${fmt(y0)} ${fmt(x)} ${fmt(y0 + 14 * k)} L${fmt(x - 2 * k)} ${fmt(y1 - 26 * k)} Q${fmt(x - 6 * k)} ${fmt(y1)} ${fmt(x - 26 * k)} ${fmt(y1)} L${fmt(-x + 26 * k)} ${fmt(y1)} Q${fmt(-x + 6 * k)} ${fmt(y1)} ${fmt(-x + 2 * k)} ${fmt(y1 - 26 * k)} L${fmt(-x)} ${fmt(y0 + 14 * k)} Q${fmt(-x)} ${fmt(y0)} ${fmt(-x + 12 * k)} ${fmt(y0)} Z`;
  let s = `<clipPath id="${mid}"><path d="${mp}"/></clipPath><path d="${mp}" fill="${C.mask}"/><g clip-path="url(#${mid})">`;
  // broad planes: forehead light, far-side shadow, cheek planes
  s += `<path d="M${fmt(-x)} ${fmt(y0)} L${fmt(x)} ${fmt(y0)} L${fmt(x)} ${fmt(y0 + 18 * k)} Q0 ${fmt(y0 + 24 * k)} ${fmt(-x)} ${fmt(y0 + 18 * k)} Z" fill="${C.maskLight}" opacity="0.7"/>`;
  s += `<path d="M${fmt(x * 0.62 - sx * 0.6)} ${fmt(y0)} L${fmt(x)} ${fmt(y0)} L${fmt(x)} ${fmt(y1)} L${fmt(x * 0.5 - sx * 0.6)} ${fmt(y1)} Q${fmt(x * 0.72)} 0 ${fmt(x * 0.62 - sx * 0.6)} ${fmt(y0)} Z" fill="${C.maskDark}" opacity="0.55"/>`;
  s += [-1, 1].map(sd => `<path d="M${fmt(sd * x * 0.92 + sx)} ${fmt(4 * k)} L${fmt(sd * x * 0.42 + sx)} ${fmt(10 * k)} L${fmt(sd * x * 0.5 + sx)} ${fmt(24 * k)} L${fmt(sd * x * 0.86 + sx)} ${fmt(22 * k)} Z" fill="${C.maskDark}" opacity="0.55"/>`).join('');
  s += `</g>`;
  // eye holes: rectangular, top edge follows the brow angle; pale pupils inside
  const ey = -9 * k, ew = 22 * k * (st.eyeS ?? 1), eh0 = 11 * k * (st.eyeS ?? 1) * (1.15 - (st.lower ?? 0) * 0.5);
  for (const sd of [-1, 1]) {
    const cx = sd * 17 * k + sx * (1 + sd * turn * 0.2); const a = (st.browA ?? 0) * 0.5; const inner = sd < 0 ? 1 : 0; const by = (st.browY ?? 0) * 0.45 + (sd < 0 ? st.browLY ?? 0 : st.browRY ?? 0) * 0.45;
    const open = 1 - lid; const eh = Math.max(1.6 * k, eh0 * open + 1.6 * k * lid);
    const tilt = a * ew * 0.025 + (st.lidTilt ?? 0) * 0.08 * k;
    const yTopIn = ey - eh / 2 + tilt + by * 0.4, yTopOut = ey - eh / 2 - tilt * 0.4 + by * 0.4, yb = ey + eh / 2 + by * 0.15;
    const xi = cx + (sd < 0 ? ew / 2 : -ew / 2), xo = cx + (sd < 0 ? -ew / 2 : ew / 2);
    s += `<path d="M${fmt(xo)} ${fmt(yTopOut)} L${fmt(xi)} ${fmt(yTopIn)} L${fmt(xi)} ${fmt(yb)} L${fmt(xo)} ${fmt(yb)} Z" fill="${C.socket}"/>`;
    if (open > 0.3) { const pr = 2.6 * k * (st.pupil ?? 1); const px = cx + look[0] * ew * 0.3, py = (Math.max(yTopIn, yTopOut) + yb) / 2 + look[1] * eh * 0.15; s += `<rect x="${fmt(px - pr * 1.5)}" y="${fmt(py - pr)}" width="${fmt(pr * 3)}" height="${fmt(pr * 2)}" rx="${fmt(pr * 0.8)}" fill="${C.pupilPale}" opacity="${fmt(Math.min(1, (open - 0.3) * 2.5))}"/>`; }
    // brow plate (metal ridge) — angle and height act like a brow
    const bA = (st.browA ?? 0) * (sd < 0 ? 1 : -1) * 0.75; const bY = ey - eh0 / 2 - 6 * k + (st.browY ?? 0) * 0.5 + (sd < 0 ? st.browLY ?? 0 : st.browRY ?? 0) * 0.5;
    s += `<path transform="translate(${fmt(cx)} ${fmt(bY)}) rotate(${fmt(bA)})" d="M${fmt(-ew * 0.62)} ${fmt(-2.6 * k)} L${fmt(ew * 0.62)} ${fmt(-2.6 * k)} L${fmt(ew * 0.56)} ${fmt(2.6 * k)} L${fmt(-ew * 0.56)} ${fmt(2.6 * k)} Z" fill="${C.maskDeep}"/>`;
  }
  // nose plate
  s += `<path d="M${fmt(-4 * k + sx * 1.2)} ${fmt(-4 * k)} L${fmt(4 * k + sx * 1.2)} ${fmt(-4 * k)} L${fmt(7 * k + sx * 1.3)} ${fmt(13 * k)} L${fmt(-7 * k + sx * 1.3)} ${fmt(13 * k)} Z" fill="${C.maskDark}"/>`;
  s += `<path d="M${fmt(-7 * k + sx * 1.3)} ${fmt(13 * k)} L${fmt(7 * k + sx * 1.3)} ${fmt(13 * k)}" stroke="${C.maskDeep}" stroke-width="${fmt(2 * k)}"/>`;
  // mouth grille: height reacts (shock = taller, grit = squeezed)
  const gh = 13 * k * ({ wide_open: 1.3, round_o: 1.25, teeth: 0.7, frown: 0.9 }[st.mouth] ?? 1), gw = 34 * k, gy = 27 * k; const gx = sx * 1.1;
  s += `<rect x="${fmt(gx - gw / 2)}" y="${fmt(gy - gh / 2)}" width="${fmt(gw)}" height="${fmt(gh)}" rx="${fmt(2.5 * k)}" fill="${C.socket}"/>`;
  for (let i = 0; i < 6; i++) { const xx = gx - gw / 2 + 3.6 * k + i * (gw - 7.2 * k) / 5; s += `<rect x="${fmt(xx - 1.5 * k)}" y="${fmt(gy - gh / 2 + 1.8 * k)}" width="${fmt(3 * k)}" height="${fmt(gh - 3.6 * k)}" rx="${fmt(1 * k)}" fill="${C.maskLight}"/>`; }
  // rivets + chin line
  s += [-1, 1].map(sd => `<circle cx="${fmt(sd * 33 * k + sx * 0.5)}" cy="${fmt(-26 * k)}" r="${fmt(2.2 * k)}" fill="${C.maskDeep}"/><circle cx="${fmt(sd * 31 * k + sx * 0.5)}" cy="${fmt(20 * k)}" r="${fmt(2.2 * k)}" fill="${C.maskDeep}"/>`).join('');
  s += `<path d="M${fmt(-14 * k + sx)} ${fmt(42 * k)} Q${fmt(sx)} ${fmt(45 * k)} ${fmt(14 * k + sx)} ${fmt(42 * k)}" stroke="${C.maskDark}" stroke-width="${fmt(2 * k)}" fill="none"/>`;
  return s;
}
// hood: outer green rounded hood + dark inner opening; returns parts so the mask can sit between them
function hood(w, h, turn = 0) {
  const ow = w * 1.62, oh = h * 1.38, sx = -turn * w * 0.06;
  const outer = `M${fmt(-ow / 2)} ${fmt(h * 0.62)} Q${fmt(-ow * 0.56)} ${fmt(-oh * 0.5)} ${fmt(sx)} ${fmt(-oh * 0.62)} Q${fmt(ow * 0.56)} ${fmt(-oh * 0.5)} ${fmt(ow / 2)} ${fmt(h * 0.62)} Z`;
  const iw = w * 1.22, ih = h * 1.16;
  const inner = `M${fmt(-iw / 2)} ${fmt(h * 0.58)} Q${fmt(-iw * 0.58)} ${fmt(-ih * 0.52)} ${fmt(sx * 0.5)} ${fmt(-ih * 0.56)} Q${fmt(iw * 0.58)} ${fmt(-ih * 0.52)} ${fmt(iw / 2)} ${fmt(h * 0.58)} Z`;
  const hl = `M${fmt(-ow * 0.44)} ${fmt(h * 0.2)} Q${fmt(-ow * 0.5)} ${fmt(-oh * 0.4)} ${fmt(-ow * 0.08 + sx)} ${fmt(-oh * 0.56)} Q${fmt(-ow * 0.38)} ${fmt(-oh * 0.36)} ${fmt(-ow * 0.38)} ${fmt(h * 0.2)} Z`;
  return { outer: `<path d="${outer}" fill="${C.cloakMid}"/><path d="${hl}" fill="${C.cloakLight}"/>`, inner: `<path d="${inner}" fill="${C.hoodShadow}"/>`, rim: `<path d="M${fmt(iw * 0.5)} ${fmt(h * 0.58)} Q${fmt(iw * 0.58)} ${fmt(-ih * 0.52)} ${fmt(sx * 0.5)} ${fmt(-ih * 0.56)}" stroke="${C.cloakDark}" stroke-width="${fmt(w * 0.05)}" fill="none"/>` };
}
export function doom(st = {}) {
  const S = DOOM; const b = st.breath ?? 0; const seated = !!st.seated; const back = !!st.back;
  const seatH = st.seatH ?? 92; const hipY = seated ? -seatH : -S.legL; const shY = hipY - S.torsoL - b * 1.2; const lean = st.lean ?? 0;
  const headX = lean + (st.headX ?? 0), headY = shY - 10 - S.headH * 0.5 + (st.headY ?? 0) - b * 0.8;
  const arms = st.arms || POSES.idle; const L = { up: S.armU, fore: S.armF, r: S.handR, width: S.armW };
  const ac = { upper: C.metal, fore: C.metal, cuff: C.metalDark, hand: C.metalDark, handShade: C.maskDeep };
  const hw = S.hipW / 2, sw = S.torsoW / 2;
  const ground = seated ? 0 : 0; let s = '';
  // cloak (back layer): full silhouette from the shoulders to just above the ground
  const cb = st.cloakSway ?? 0; const cloakBottom = seated ? -6 : -6; const cw = seated ? 118 : 104;
  const wv = st.cloakWave ?? 0, wa = st.cloakAmp ?? 0; let hem = ''; for (let i = 1; i <= 8; i++) { const u = i / 8, x = -cw + cb + 2 * cw * u, y = cloakBottom + 6 * Math.sin(Math.PI * u) + wa * Math.sin(wv + u * 7.5) * (0.4 + 0.6 * u); hem += ` L${fmt(x)} ${fmt(y)}`; }
  const cloak = `M${fmt(-sw - 8)} ${fmt(shY + 4)} Q${fmt(-sw - 30 + cb * 0.3)} ${fmt(shY + 60)} ${fmt(-cw + cb)} ${fmt(cloakBottom)}${hem} Q${fmt(sw + 30 + cb * 0.3)} ${fmt(shY + 60)} ${fmt(sw + 8)} ${fmt(shY + 4)} Z`;
  if (back) {
    // BACK VIEW: readable silhouette — peaked hood with cowl drape, broad shoulders, cape folds, boots, optional raised arm with draped sleeve
    const hx = headX, hy = headY, HW = S.headW, HH = S.headH, hs = st.hoodSway ?? 0;
    s += legsDoom(hipY, S, true);
    const SW = 80; // back-view shoulder half-width: clearly broader than the hood
    const bcl = `M${fmt(-SW)} ${fmt(shY + 22)} Q${fmt(-SW - 2)} ${fmt(shY - 6)} ${fmt(-SW + 30)} ${fmt(shY - 12)} L${fmt(SW - 30)} ${fmt(shY - 12)} Q${fmt(SW + 2)} ${fmt(shY - 6)} ${fmt(SW)} ${fmt(shY + 22)} Q${fmt(SW + 14 + cb * 0.3)} ${fmt(shY + 80)} ${fmt(cw + cb)} ${fmt(cloakBottom)}` + hem.split(' L').filter(Boolean).reverse().map(p => ' L' + p).join('') + ` Q${fmt(-SW - 14 + cb * 0.3)} ${fmt(shY + 80)} ${fmt(-SW)} ${fmt(shY + 22)} Z`;
    s += `<path d="${bcl}" fill="${C.cloakMid}"/>`;
    s += `<path d="M${fmt(-SW)} ${fmt(shY + 22)} Q${fmt(-SW - 2)} ${fmt(shY - 6)} ${fmt(-SW + 30)} ${fmt(shY - 12)} L${fmt(SW - 30)} ${fmt(shY - 12)} Q${fmt(SW + 2)} ${fmt(shY - 6)} ${fmt(SW)} ${fmt(shY + 22)} Q0 ${fmt(shY + 34)} ${fmt(-SW)} ${fmt(shY + 22)} Z" fill="${C.cloakLight}" opacity="0.5"/>`;
    // cape folds: tapered dark troughs + one lit ridge, swaying with the hem
    for (const [x0, x1, w, op] of [[-0.42, -0.6, 16, 0.55], [-0.08, -0.12, 12, 0.45], [0.3, 0.44, 15, 0.5], [0.62, 0.86, 10, 0.4]]) { const xa = sw * x0 * 1.6, xb = cw * x1 + cb; s += `<path d="M${fmt(xa - 2)} ${fmt(shY + 34)} Q${fmt((xa + xb) / 2 + cb * 0.4)} ${fmt((shY + cloakBottom) / 2)} ${fmt(xb - w)} ${fmt(cloakBottom + 2)} L${fmt(xb + w)} ${fmt(cloakBottom + 2)} Q${fmt((xa + xb) / 2 + w * 0.3 + cb * 0.4)} ${fmt((shY + cloakBottom) / 2)} ${fmt(xa + 2)} ${fmt(shY + 34)} Z" fill="${C.cloakDark}" opacity="${op}"/>`; }
    s += `<path d="M${fmt(-sw * 0.2)} ${fmt(shY + 40)} Q${fmt(-cw * 0.32 + cb)} ${fmt(-90)} ${fmt(-cw * 0.34 + cb)} ${fmt(cloakBottom)}" stroke="${C.cloakLight}" stroke-width="5" fill="none" opacity="0.6"/>`;
    s += `<path d="M${fmt(-cw + cb)} ${fmt(cloakBottom - 3)}${hem.replace(/L/g, 'L')}" stroke="${C.cloakLining}" stroke-width="6" fill="none"/>`;
    // raised arm: green sleeve drape from the shoulder, gray forearm + glove; cape lifts with it
    if (st.backArm) { const a = arm(SW - 14 + lean * 0.4, shY + 10, 1, st.backArm, { ...L, width: L.width * 1.5 }, { upper: C.cloakMid, fore: C.cloakMid, cuff: C.metal, hand: C.metalDark, handShade: C.maskDeep }); s += a.svg; }
    // hood: peaked cowl with a drape tail down the back, side rims of the opening just visible
    s += `<ellipse cx="${fmt(hx)}" cy="${fmt(hy + HH * 0.66)}" rx="${fmt(HW * 0.78)}" ry="${fmt(HH * 0.16)}" fill="${C.cloakLining}" opacity="0.55"/>`;
    s += `<g transform="translate(${fmt(hx)} ${fmt(hy)}) rotate(${fmt((st.tilt ?? 0) + hs)})">`;
    s += `<path d="M${fmt(-HW * 0.62)} ${fmt(HH * 0.5)} Q${fmt(-HW * 0.3)} ${fmt(HH * 1.25)} 0 ${fmt(HH * 1.42)} Q${fmt(HW * 0.3)} ${fmt(HH * 1.25)} ${fmt(HW * 0.62)} ${fmt(HH * 0.5)} Z" fill="${C.cloakMid}"/><path d="M0 ${fmt(HH * 0.6)} L0 ${fmt(HH * 1.38)}" stroke="${C.cloakDark}" stroke-width="3" opacity="0.7"/>`;
    s += `<path d="M${fmt(-HW * 0.68)} ${fmt(HH * 0.62)} Q${fmt(-HW * 0.8)} ${fmt(-HH * 0.5)} ${fmt(HW * 0.04)} ${fmt(-HH * 0.84)} Q${fmt(HW * 0.78)} ${fmt(-HH * 0.5)} ${fmt(HW * 0.68)} ${fmt(HH * 0.62)} Q0 ${fmt(HH * 0.82)} ${fmt(-HW * 0.68)} ${fmt(HH * 0.62)} Z" fill="${C.cloakMid}"/>`;
    s += `<path d="M${fmt(HW * 0.04)} ${fmt(-HH * 0.96)} Q${fmt(HW * 0.14)} 0 0 ${fmt(HH * 0.78)}" stroke="${C.cloakDark}" stroke-width="5" fill="none"/>`;
    s += `<path d="M${fmt(-HW * 0.68)} ${fmt(HH * 0.4)} Q${fmt(-HW * 0.8)} ${fmt(-HH * 0.5)} ${fmt(-HW * 0.06)} ${fmt(-HH * 0.86)} Q${fmt(-HW * 0.56)} ${fmt(-HH * 0.42)} ${fmt(-HW * 0.5)} ${fmt(HH * 0.4)} Z" fill="${C.cloakLight}" opacity="0.65"/>`;
    s += `<path d="M${fmt(HW * 0.3)} ${fmt(-HH * 0.6)} Q${fmt(HW * 0.72)} ${fmt(-HH * 0.2)} ${fmt(HW * 0.66)} ${fmt(HH * 0.5)}" stroke="${C.cloakDark}" stroke-width="8" fill="none" opacity="0.45"/></g>`;
    return { svg: s, anchors: { head: [headX, headY], top: [headX, headY - S.headH * 0.98], handR: st.backArm ? arm(SW - 14 + lean * 0.4, shY + 10, 1, st.backArm, { ...L, width: L.width * 1.5 }, ac).hand : [0, 0] } };
  }
  s += `<path d="${cloak}" fill="${C.cloakMid}"/>`;
  s += `<path d="M${fmt(-sw - 2)} ${fmt(shY + 30)} Q${fmt(-sw - 16)} ${fmt(shY + 80)} ${fmt(-cw * 0.78 + cb)} ${fmt(cloakBottom)} L${fmt(-cw * 0.55 + cb)} ${fmt(cloakBottom + 2)} Q${fmt(-sw)} ${fmt(shY + 90)} ${fmt(-sw + 2)} ${fmt(shY + 30)} Z" fill="${C.cloakLining}"/>`;
  s += `<path d="M${fmt(sw + 2)} ${fmt(shY + 30)} Q${fmt(sw + 16)} ${fmt(shY + 80)} ${fmt(cw * 0.78 + cb)} ${fmt(cloakBottom)} L${fmt(cw * 0.55 + cb)} ${fmt(cloakBottom + 2)} Q${fmt(sw)} ${fmt(shY + 90)} ${fmt(sw - 2)} ${fmt(shY + 30)} Z" fill="${C.cloakLining}"/>`;
  // legs (armoured) — standing or seated
  s += seated ? legsSeated(hipY, S) : legsDoom(hipY, S, false);
  // tunic: chest + skirt
  const tun = `M${fmt(-sw + 4)} ${fmt(shY)} L${fmt(sw - 4)} ${fmt(shY)} Q${fmt(sw + 2)} ${fmt(shY + 4)} ${fmt(sw + 2)} ${fmt(shY + 16)} L${fmt(hw + 4)} ${fmt(hipY + (seated ? 2 : 18))} L${fmt(-hw - 4)} ${fmt(hipY + (seated ? 2 : 18))} L${fmt(-sw - 2)} ${fmt(shY + 16)} Q${fmt(-sw - 2)} ${fmt(shY + 4)} ${fmt(-sw + 4)} ${fmt(shY)} Z`;
  s += `<g transform="translate(${fmt(lean * 0.4)} 0)"><path d="${tun}" fill="${C.tunic}"/>`;
  s += `<path d="M${fmt(sw * 0.4)} ${fmt(shY + 2)} L${fmt(sw + 2)} ${fmt(shY + 16)} L${fmt(hw + 4)} ${fmt(hipY + (seated ? 2 : 18))} L${fmt(hw * 0.5)} ${fmt(hipY + (seated ? 2 : 18))} Z" fill="${C.tunicDark}"/>`;
  if (!seated) s += `<path d="M0 ${fmt(hipY)} L0 ${fmt(hipY + 18)}" stroke="${C.tunicDark}" stroke-width="3"/>`;
  s += `<rect x="${fmt(-hw - 2)}" y="${fmt(hipY - 14)}" width="${fmt(S.hipW + 4)}" height="12" fill="${C.belt}"/><rect x="${fmt(-hw - 2)}" y="${fmt(hipY - 5)}" width="${fmt(S.hipW + 4)}" height="3" fill="${C.beltDark}"/>`;
  s += `<rect x="-9" y="${fmt(hipY - 16)}" width="18" height="16" rx="2" fill="${C.gold}"/><rect x="-5" y="${fmt(hipY - 12)}" width="10" height="8" rx="1" fill="${C.goldDark}"/></g>`;
  // arms (under the mantle)
  const shX = sw - 6, shYa = shY + 14;
  const aL = arm(-shX + lean * 0.4, shYa, -1, arms[0], L, ac), aR = arm(shX + lean * 0.4, shYa, 1, arms[1], L, ac);
  const armsFront = st.armsFront ?? [false, false];
  if (!armsFront[0]) s += aL.svg; if (!armsFront[1]) s += aR.svg;
  // mantle (hood's shoulder cape) with two gold clasps + chain
  const mt = `M${fmt(-sw - 14)} ${fmt(shY + 34)} Q${fmt(-sw - 16)} ${fmt(shY - 6)} ${fmt(-sw * 0.4)} ${fmt(shY - 12)} L${fmt(sw * 0.4)} ${fmt(shY - 12)} Q${fmt(sw + 16)} ${fmt(shY - 6)} ${fmt(sw + 14)} ${fmt(shY + 34)} Q${fmt(sw * 0.5)} ${fmt(shY + 46)} 0 ${fmt(shY + 30)} Q${fmt(-sw * 0.5)} ${fmt(shY + 46)} ${fmt(-sw - 14)} ${fmt(shY + 34)} Z`;
  s += `<g transform="translate(${fmt(lean * 0.6)} 0)"><path d="${mt}" fill="${C.cloakMid}"/><path d="M${fmt(sw * 0.3)} ${fmt(shY - 10)} Q${fmt(sw + 14)} ${fmt(shY - 4)} ${fmt(sw + 14)} ${fmt(shY + 34)} Q${fmt(sw * 0.6)} ${fmt(shY + 42)} ${fmt(sw * 0.4)} ${fmt(shY + 38)} Z" fill="${C.cloakDark}" opacity="0.6"/>`;
  const cy = shY + 26; s += `<path d="M-22 ${fmt(cy)} Q0 ${fmt(cy + 14)} 22 ${fmt(cy)}" stroke="${C.gold}" stroke-width="3.4" fill="none"/>`;
  s += [-1, 1].map(sd => `<circle cx="${fmt(sd * 22)}" cy="${fmt(cy)}" r="8.5" fill="${C.gold}"/><circle cx="${fmt(sd * 22)}" cy="${fmt(cy)}" r="4.6" fill="${C.goldDark}"/><circle cx="${fmt(sd * 22 - 2.5)}" cy="${fmt(cy - 2.5)}" r="2" fill="${C.goldLight}"/>`).join('') + `</g>`;
  if (armsFront[0]) s += aL.svg; if (armsFront[1]) s += aR.svg;
  // head: hood outer, dark opening, mask, rim
  const hd = hood(S.headW, S.headH, st.turn ?? 0);
  const face = { ...(st.face || EXPRESSIONS.neutral), blink: st.blink ?? 0, look: st.look, turn: st.turn, mouth: st.mouth ?? (st.face || EXPRESSIONS.neutral).mouth };
  const hsw = st.hoodSway ?? 0;
  s += `<g transform="translate(${fmt(headX)} ${fmt(headY)}) rotate(${fmt(st.tilt ?? 0)})"><g transform="rotate(${fmt(hsw)} 0 ${fmt(S.headH * 0.6)})">${hd.outer}</g>${hd.inner}<g transform="translate(${fmt((st.turn ?? 0) * 4)} 4)">${maskFace(face, S.headW * 0.94, S.headH * 0.94)}</g><g transform="rotate(${fmt(hsw * 0.6)} 0 ${fmt(S.headH * 0.6)})">${hd.rim}</g></g>`;
  return { svg: s, anchors: { handL: aL.hand, handR: aR.hand, head: [headX, headY], top: [headX, headY - S.headH * 0.86] } };
}
function legsDoom(hipY, S, back) {
  let s = ''; for (const sd of [-1, 1]) { const x = sd * 15; s += `<rect x="${fmt(x - S.legW / 2)}" y="${fmt(hipY - 2)}" width="${fmt(S.legW)}" height="${fmt(-hipY - 18)}" fill="${C.metal}"/><rect x="${fmt(x + (sd > 0 ? 2 : -S.legW / 2))}" y="${fmt(hipY - 2)}" width="${fmt(S.legW / 2 - 2)}" height="${fmt(-hipY - 18)}" fill="${C.metalDark}" opacity="0.6"/><path d="M${fmt(x - 14)} 0 L${fmt(x - 13)} -26 Q${fmt(x)} -32 ${fmt(x + 13)} -26 L${fmt(x + 14 + sd * 6)} 0 Z" fill="${C.metalDark}"/><rect x="${fmt(x - 13)}" y="-30" width="26" height="5" rx="2" fill="${C.maskDeep}"/>`; }
  return s;
}
function legsSeated(hipY, S) {
  // front view, seated: thighs foreshortened into knee blocks, shins straight down to the floor
  let s = ''; for (const sd of [-1, 1]) { const x = sd * 20; s += `<rect x="${fmt(x - 13)}" y="${fmt(hipY - 4)}" width="26" height="${fmt(-hipY - 16)}" fill="${C.metal}"/><rect x="${fmt(x + (sd > 0 ? 1 : -13))}" y="${fmt(hipY + 14)}" width="11" height="${fmt(-hipY - 32)}" fill="${C.metalDark}" opacity="0.55"/><rect x="${fmt(x - 15)}" y="${fmt(hipY - 6)}" width="30" height="22" rx="9" fill="${C.metalLight}"/><path d="M${fmt(x - 15)} 0 L${fmt(x - 14)} -26 Q${fmt(x)} -32 ${fmt(x + 14)} -26 L${fmt(x + 15 + sd * 6)} 0 Z" fill="${C.metalDark}"/>`; }
  return s;
}

// ---------------------------------------------------------------- cast presets
const OUT = {
  victor_camp: { shirt: C.shirt, shirtShade: C.shirtShade, vest: C.vest, vestShade: C.vestDark, sleeve: C.shirt, legs: C.trouser, legShade: C.trouserDark, shoes: C.boot, belt: '#3C2A20' },
  victor_college: { shirt: C.collegeShirt, shirtShade: '#4E7B8D', vest: C.collegeGreen, vestShade: '#2F5636', sleeve: C.collegeGreen, legs: '#3A3A44', legShade: '#2E2E36', shoes: C.boot },
  cynthia: { shirt: C.blouse, shirtShade: '#D8C9AA', shawl: C.shawl, shawlShade: C.shawlDark, sleeve: C.blouse, skirt: C.skirt, skirtShade: C.skirtDark, shoes: '#3A2A20' },
  reed: { shirt: C.reedBlue, shirtShade: C.reedBlueDark, collar: C.reedBlack, sleeve: C.reedBlue, cuff: C.reedBlack, glove: C.reedBlack, gloveShade: '#3A4048', legs: C.reedBlue, legShade: C.reedBlueDark, shoes: C.reedBlack, belt: C.reedBlack },
  reed_college: { shirt: C.reedSweater, shirtShade: '#2F5590', collar: '#EDEDE6', sleeve: C.reedSweater, legs: '#4A4A50', legShade: '#3C3C42', shoes: '#2A2622' },
  werner: { shirt: C.shirt, shirtShade: C.shirtShade, apron: '#5E7A4C', sleeve: C.shirt, legs: '#54443A', legShade: '#42352D', shoes: C.boot },
};
export const CAST = {
  victor: { H: 262, headW: 108, headH: 104, jaw: 0.86, skin: C.tan, skinShade: C.tanShade, hair: { style: 'spiky', color: C.hair }, browColor: C.ink, outfit: OUT.victor_camp, legL: 52, torsoL: 66, torsoW: 66, hipW: 60, legW: 17, armU: 42, armF: 38, handR: 10, armW: 14 },
  victor_college: { H: 290, headW: 104, headH: 106, jaw: 0.84, skin: C.tan, skinShade: C.tanShade, hair: { style: 'spiky', color: C.hair }, browColor: C.ink, outfit: OUT.victor_college, legL: 64, torsoL: 76, torsoW: 76, hipW: 66, legW: 19, armU: 48, armF: 44, handR: 11, armW: 16 },
  cynthia: { H: 285, headW: 100, headH: 108, jaw: 0.8, rb: 0.5, skin: C.tan, skinShade: C.tanShade, hair: { style: 'scarf', color: '#2A1D18' }, browColor: '#2A1D18', lashes: true, earrings: true, cheeks: true, face: { browThick: 0.05, browLen: 0.9, mouthW: 0.26 }, outfit: OUT.cynthia, legL: 70, torsoL: 76, torsoW: 72, hipW: 70, legW: 18, armU: 46, armF: 42, handR: 10.5, armW: 15 },
  reed: { H: 312, headW: 96, headH: 112, jaw: 0.82, rt: 0.3, skin: C.fair, skinShade: C.fairShade, hair: { style: 'parted', color: '#5A3E2C' }, browColor: '#4A3424', outfit: OUT.reed, legL: 78, torsoL: 86, torsoW: 80, hipW: 70, legW: 20, armU: 54, armF: 50, handR: 11.5, armW: 16 },
  reed_college: { H: 300, headW: 96, headH: 110, jaw: 0.82, rt: 0.3, skin: C.fair, skinShade: C.fairShade, hair: { style: 'parted', color: '#5A3E2C', extra: '#5A3E2C' }, browColor: '#4A3424', outfit: OUT.reed_college, legL: 74, torsoL: 82, torsoW: 78, hipW: 68, legW: 20, armU: 52, armF: 48, handR: 11.5, armW: 16 },
  werner: { H: 300, headW: 106, headH: 108, jaw: 0.9, skin: C.fair, skinShade: C.fairShade, hair: { style: 'bald_beard', color: '#8E8A84' }, browColor: '#6E6A64', glasses: false, outfit: OUT.werner, legL: 72, torsoL: 84, torsoW: 86, hipW: 82, legW: 21, armU: 50, armF: 46, handR: 12, armW: 17 },
};
// villagers: reuse the base body, vary hair, brows, facial hair, clothing, height and pose (no identical generic face)
export function villager(i) {
  const tones = [[C.fair, C.fairShade], [C.skin, C.skinShade], [C.tan, C.tanShade], ['#B9774E', '#9B5F3C'], ['#F0C3A0', '#D8A27E']];
  const hairs = ['short', 'cap', 'bun', 'kerchief', 'short', 'bald_beard', 'parted', 'bun'];
  const hairC = ['#3A2A20', '#6A4A30', '#2A2A2A', '#8C6A44', '#4A3020', '#9A968E', '#5A3A24', '#C8A060'];
  const shirts = [['#8C5A3C', '#6E4630'], ['#4E6A8C', '#3E5670'], ['#B8A070', '#9A8458'], ['#6E7E4E', '#58663E'], ['#9A4A40', '#7C3A32'], ['#5E5070', '#4A3F5A']];
  const t = tones[i % tones.length], sh = shirts[(i * 3 + 1) % shirts.length]; const H = [270, 250, 284, 300, 230, 292, 262, 276][i % 8];
  const female = [false, false, true, true, false, false, false, true][i % 8];
  return { H, headW: 98 + (i % 3) * 6, headH: 100 + (i % 4) * 4, jaw: 0.8 + (i % 3) * 0.05, skin: t[0], skinShade: t[1], hair: { style: hairs[i % hairs.length], color: hairC[i % hairC.length] }, browColor: '#2A201A', lashes: female, cheeks: female,
    outfit: female ? { shirt: sh[0], shirtShade: sh[1], sleeve: sh[0], skirt: ['#5A4A3A', '#3F5E4E', '#6A3A3A'][i % 3], skirtShade: '#00000033', shoes: '#2A221E', apron: i % 2 ? '#E8DCC2' : undefined } : { shirt: sh[0], shirtShade: sh[1], vest: i % 3 === 0 ? '#5A3E2C' : undefined, vestShade: '#4A3222', sleeve: sh[0], legs: ['#4A3E36', '#3E4450', '#5A4A3A'][i % 3], legShade: '#00000022', shoes: '#2A221E', belt: '#2E2420' },
    legL: H * 0.23, torsoL: H * 0.27, torsoW: H * 0.26, hipW: H * 0.24, legW: H * 0.065, armU: H * 0.16, armF: H * 0.15, handR: H * 0.037, armW: H * 0.052 };
}
