// cast.js — ORIGINAL cartoon puppets for the Fortnite fan-history explainer. They evoke the *vibe* of famous outfits only
// through generic traits (a guy in a banana suit, an armoured knight, a DJ in a light-up helmet, a pastel llama piñata,
// two default-style recruits). No Epic skin designs, logos, wordmark or UI are reproduced.
import { human, EXPRESSIONS, mouth } from './rig.js';
import { fmt, clamp } from './core.js';
const C = { ink: '#1E1614', fair: '#F2BE98', fairS: '#DB9C76', tan: '#C98A5E', tanS: '#AE7049', eye: '#F1E1C1' };

const base = (o) => ({ legL: o.H * 0.22, torsoL: o.H * 0.27, torsoW: o.H * 0.27, hipW: o.H * 0.25, legW: o.H * 0.068, armU: o.H * 0.165, armF: o.H * 0.15, handR: o.H * 0.038, armW: o.H * 0.055, ...o });
const pouches = (c) => (d) => `<rect x="${fmt(-d.torsoW * 0.36)}" y="${fmt(d.shY + d.torsoW * 0.5)}" width="${fmt(d.torsoW * 0.22)}" height="${fmt(d.torsoW * 0.2)}" rx="4" fill="${c}"/><rect x="${fmt(d.torsoW * 0.14)}" y="${fmt(d.shY + d.torsoW * 0.5)}" width="${fmt(d.torsoW * 0.22)}" height="${fmt(d.torsoW * 0.2)}" rx="4" fill="${c}"/><path d="M${fmt(-d.torsoW * 0.42)} ${fmt(d.shY + 4)} L${fmt(d.torsoW * 0.3)} ${fmt(d.hipY - 6)}" stroke="${c}" stroke-width="7"/>`;

export const RECRUIT_A = base({ H: 290, headW: 104, headH: 108, jaw: 0.84, skin: C.fair, skinShade: C.fairS, hair: { style: 'short', color: '#5A3A24' }, browColor: '#3A2618', cheeks: true, face: { iris: '#4A7A9A' },
  outfit: { zip: true, shirt: '#5E7248', shirtShade: '#4C5E3A', vest: '#3B4636', vestShade: '#2E372A', sleeve: '#5E7248', cuff: '#3B4636', legs: '#4A4A54', legShade: '#3A3A44', shoes: '#2A2420', belt: '#2A2420' }, bodyExtra: pouches('#2E372A') });
export const RECRUIT_B = base({ H: 276, headW: 100, headH: 106, jaw: 0.8, rb: 0.5, skin: C.tan, skinShade: C.tanS, hair: { style: 'bun', color: '#8A3A24' }, browColor: '#4A2016', lashes: true, cheeks: true, face: { iris: '#5A8A4A' },
  outfit: { zip: true, pockets: true, shirt: '#D8783A', shirtShade: '#B8602A', vest: '#2A3A5A', vestShade: '#1F2D47', sleeve: '#D8783A', cuff: '#2A3A5A', legs: '#2E5A5A', legShade: '#224848', shoes: '#ECECE4', belt: '#1F2D47' }, bodyExtra: pouches('#1F2D47') });

// guy in a banana costume: yellow shell behind the body, a hood with a face hole, a little brown stem
const Y = '#F2D23C', YS = '#D8B42A', YL = '#FFE97A';
export const BANANA = base({ H: 300, headW: 100, headH: 104, jaw: 0.86, skin: C.fair, skinShade: C.fairS, hair: { style: 'none', color: '#000' }, browColor: '#3A2618', cheeks: true, face: { iris: '#7A5A3A' },
  outfit: { shirt: Y, shirtShade: YS, sleeve: Y, legs: Y, legShade: YS, shoes: '#6A4A2A' },
  backExtra: (d, st) => { const sw = st.sway ?? 0; const top = d.headY - d.headH * 1.05, bot = d.hipY + d.legL * 0.45, w = d.torsoW * 0.78; return `<path d="M${fmt(d.headX - 6 + sw)} ${fmt(top)} Q${fmt(d.headX + w * 1.25 + sw)} ${fmt(top + 40)} ${fmt(w * 0.95)} ${fmt((top + bot) / 2)} Q${fmt(w * 0.9)} ${fmt(bot)} ${fmt(-w * 0.1)} ${fmt(bot + 10)} Q${fmt(-w * 1.05)} ${fmt(bot - 20)} ${fmt(-w * 1.0)} ${fmt((top + bot) / 2)} Q${fmt(-w * 1.05 + sw)} ${fmt(top + 30)} ${fmt(d.headX - 6 + sw)} ${fmt(top)} Z" fill="${Y}"/><path d="M${fmt(w * 0.55)} ${fmt(top + 60)} Q${fmt(w * 0.95)} ${fmt((top + bot) / 2)} ${fmt(w * 0.3)} ${fmt(bot)}" stroke="${YS}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M${fmt(-w * 0.55)} ${fmt(top + 70)} Q${fmt(-w * 0.95)} ${fmt((top + bot) / 2)} ${fmt(-w * 0.45)} ${fmt(bot - 10)}" stroke="${YL}" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.8"/><path d="M${fmt(-w * 0.35)} ${fmt(bot + 4)} Q${fmt(-w * 0.1)} ${fmt(bot + 16)} ${fmt(w * 0.15)} ${fmt(bot + 2)} L${fmt(-w * 0.1)} ${fmt(bot + 12)} Z" fill="#6A4A2A"/>` + [[0.6, 0.3, 7], [0.75, 0.55, 5], [-0.7, 0.45, 6], [-0.6, 0.7, 4], [0.5, 0.78, 5]].map(([fx, fy, r]) => `<ellipse cx="${fmt(w * fx)}" cy="${fmt(top + (bot - top) * fy)}" rx="${r}" ry="${r * 0.7}" fill="#8A6A2A" opacity="0.55"/>`).join(''); },
  headExtra: (w, h) => ({ front: `<path fill-rule="evenodd" d="M${fmt(-w * 0.66)} ${fmt(h * 0.5)} Q${fmt(-w * 0.72)} ${fmt(-h * 0.72)} 0 ${fmt(-h * 0.8)} Q${fmt(w * 0.72)} ${fmt(-h * 0.72)} ${fmt(w * 0.66)} ${fmt(h * 0.5)} Q0 ${fmt(h * 0.72)} ${fmt(-w * 0.66)} ${fmt(h * 0.5)} Z M${fmt(-w * 0.44)} ${fmt(h * 0.1)} A${fmt(w * 0.44)} ${fmt(h * 0.47)} 0 1 0 ${fmt(w * 0.44)} ${fmt(h * 0.1)} A${fmt(w * 0.44)} ${fmt(h * 0.47)} 0 1 0 ${fmt(-w * 0.44)} ${fmt(h * 0.1)} Z" fill="${Y}"/>` +
      `<path d="M${fmt(-w * 0.5)} ${fmt(-h * 0.45)} Q0 ${fmt(-h * 0.76)} ${fmt(w * 0.4)} ${fmt(-h * 0.55)}" stroke="${YL}" stroke-width="${fmt(w * 0.06)}" fill="none" stroke-linecap="round"/><path d="M${fmt(-w * 0.06)} ${fmt(-h * 0.78)} q${fmt(w * 0.04)} ${fmt(-h * 0.22)} ${fmt(w * 0.16)} ${fmt(-h * 0.26)} l${fmt(w * 0.06)} ${fmt(h * 0.06)} q${fmt(-w * 0.08)} ${fmt(h * 0.06)} ${fmt(-w * 0.1)} ${fmt(h * 0.22)} Z" fill="#6A4A2A"/>` }) });

// armoured knight: open-faced helm with nose guard and a red plume, pauldrons, dark-red tabard
const ST = '#4A4E58', STD = '#363A44', STL = '#6A707C';
export const KNIGHT = base({ H: 312, headW: 100, headH: 106, jaw: 0.86, skin: C.tan, skinShade: C.tanS, hair: { style: 'none', color: '#000' }, browColor: '#2A1A12', face: { iris: '#3A2A1A' },
  outfit: { shirt: ST, shirtShade: STD, sleeve: ST, cuff: STD, glove: '#2A2E36', gloveShade: '#1E2228', legs: STD, legShade: '#2A2E36', shoes: '#22262E', belt: '#2A1E18' },
  bodyExtra: (d) => `<path d="M${fmt(-d.torsoW * 0.22)} ${fmt(d.shY + 10)} L${fmt(d.torsoW * 0.22)} ${fmt(d.shY + 10)} L${fmt(d.torsoW * 0.2)} ${fmt(d.hipY + d.legL * 0.45)} L0 ${fmt(d.hipY + d.legL * 0.55)} L${fmt(-d.torsoW * 0.2)} ${fmt(d.hipY + d.legL * 0.45)} Z" fill="#7A2A2A"/><path d="M${fmt(-d.torsoW * 0.08)} ${fmt(d.shY + 40)} L${fmt(d.torsoW * 0.08)} ${fmt(d.shY + 40)} L0 ${fmt(d.shY + 62)} Z" fill="#C8A040"/><path d="M${fmt(-d.torsoW * 0.38)} ${fmt(d.shY + 14)} Q${fmt(-d.torsoW * 0.3)} ${fmt(d.shY + 60)} ${fmt(-d.torsoW * 0.26)} ${fmt(d.hipY - 10)}" stroke="${STL}" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.8"/>` + [-1, 1].map(s => [0.25, 0.5, 0.75].map(f => `<circle cx="${fmt(s * d.torsoW * 0.36)}" cy="${fmt(d.shY + (d.hipY - d.shY) * f)}" r="3" fill="${STL}"/>`).join('')).join('') + [-1, 1].map(s => `<ellipse cx="${fmt(s * d.torsoW * 0.5)}" cy="${fmt(d.shY + 6)}" rx="${fmt(d.torsoW * 0.28)}" ry="${fmt(d.torsoW * 0.17)}" fill="${STL}"/><ellipse cx="${fmt(s * d.torsoW * 0.5)}" cy="${fmt(d.shY + 12)}" rx="${fmt(d.torsoW * 0.26)}" ry="${fmt(d.torsoW * 0.1)}" fill="${ST}"/>`).join(''),
  headExtra: (w, h, st) => { const sw = (st.plume ?? 0); return { back: `<path d="M0 ${fmt(-h * 0.62)} Q${fmt(-w * 0.2 + sw)} ${fmt(-h * 1.15)} ${fmt(-w * 0.75 + sw * 1.6)} ${fmt(-h * 0.9)} Q${fmt(-w * 0.3 + sw)} ${fmt(-h * 0.85)} ${fmt(-w * 0.1)} ${fmt(-h * 0.5)} Z" fill="#C8303A"/>`,
    front: `<path fill-rule="evenodd" d="M${fmt(-w * 0.62)} ${fmt(h * 0.55)} L${fmt(-w * 0.62)} ${fmt(-h * 0.2)} Q${fmt(-w * 0.62)} ${fmt(-h * 0.74)} 0 ${fmt(-h * 0.76)} Q${fmt(w * 0.62)} ${fmt(-h * 0.74)} ${fmt(w * 0.62)} ${fmt(-h * 0.2)} L${fmt(w * 0.62)} ${fmt(h * 0.55)} L${fmt(w * 0.36)} ${fmt(h * 0.55)} L${fmt(w * 0.38)} ${fmt(-h * 0.2)} L${fmt(-w * 0.38)} ${fmt(-h * 0.2)} L${fmt(-w * 0.36)} ${fmt(h * 0.55)} Z" fill="${ST}"/><path d="M${fmt(-w * 0.62)} ${fmt(-h * 0.24)} Q0 ${fmt(-h * 0.34)} ${fmt(w * 0.62)} ${fmt(-h * 0.24)}" stroke="${STL}" stroke-width="${fmt(w * 0.05)}" fill="none"/><path d="M0 ${fmt(-h * 0.76)} L0 ${fmt(-h * 0.22)}" stroke="${STD}" stroke-width="${fmt(w * 0.05)}"/><rect x="${fmt(-w * 0.035)}" y="${fmt(-h * 0.22)}" width="${fmt(w * 0.07)}" height="${fmt(h * 0.1)}" rx="${fmt(w * 0.03)}" fill="${STL}"/>` }; } });

// DJ in a light-up rounded-cube helmet: pixel-LED eyes that blink/squint with the face state; neon trims
export const DJ = base({ H: 300, headW: 112, headH: 112, jaw: 0.9, skin: C.fair, skinShade: C.fairS, hair: { style: 'none', color: '#000' }, browColor: '#000',
  outfit: { shirt: '#1E1E2A', shirtShade: '#16161F', vest: '#2A2A3A', vestShade: '#1E1E2A', sleeve: '#1E1E2A', cuff: '#FF4FA8', glove: '#1E1E2A', gloveShade: '#0E0E16', legs: '#262636', legShade: '#1A1A26', shoes: '#ECECE4', belt: '#FF4FA8' },
  headExtra: (w, h, st) => { const lid = clamp(Math.max(st.face?.lid ?? 0.1, st.blink ?? 0)); const eh = Math.max(3, h * 0.16 * (1 - lid)); const glow = st.glow ?? 1; const mo = st.mouth || (st.face || {}).mouth || 'closed'; const open = { wide_open: 1, round_o: 0.8, small_open: 0.5, ee: 0.5, teeth: 0.3, smile: 0.15, grin: 0.6 }[mo] ?? 0.05;
    return { front: `<rect x="${fmt(-w * 0.62)}" y="${fmt(-h * 0.66)}" width="${fmt(w * 1.24)}" height="${fmt(h * 1.26)}" rx="${fmt(w * 0.3)}" fill="#F4F4F8"/><rect x="${fmt(w * 0.2)}" y="${fmt(-h * 0.66)}" width="${fmt(w * 0.42)}" height="${fmt(h * 1.26)}" rx="${fmt(w * 0.3)}" fill="#D8D8E4"/>` +
      `<rect x="${fmt(-w * 0.5)}" y="${fmt(-h * 0.3)}" width="${fmt(w)}" height="${fmt(h * 0.62)}" rx="${fmt(w * 0.12)}" fill="#14141E"/>` +
      [-1, 1].map(s => `<rect x="${fmt(s * w * 0.2 - w * 0.11)}" y="${fmt(-h * 0.04 - eh / 2)}" width="${fmt(w * 0.22)}" height="${fmt(eh)}" rx="${fmt(Math.min(eh / 2, w * 0.05))}" fill="#5AF0FF" opacity="${fmt(0.6 + 0.4 * glow)}"/>`).join('') +
      `<rect x="${fmt(-w * 0.2)}" y="${fmt(h * 0.17 - h * 0.05 * open)}" width="${fmt(w * 0.4)}" height="${fmt(Math.max(3, h * 0.1 * open + 3))}" rx="3" fill="#FF4FA8" opacity="${fmt(0.7 + 0.3 * glow)}"/>` +
      `<rect x="${fmt(-w * 0.54)}" y="${fmt(-h * 0.62)}" width="${fmt(w * 0.4)}" height="${fmt(h * 0.12)}" rx="${fmt(h * 0.06)}" fill="#FFFFFF" opacity="0.7"/>` +
      [-1, 1].map(s => `<rect x="${fmt(s * w * 0.62 - (s > 0 ? 0 : w * 0.16))}" y="${fmt(-h * 0.2)}" width="${fmt(w * 0.16)}" height="${fmt(h * 0.42)}" rx="${fmt(w * 0.06)}" fill="#2A2A3A"/><rect x="${fmt(s * w * 0.62 - (s > 0 ? -w * 0.03 : w * 0.13))}" y="${fmt(-h * 0.12)}" width="${fmt(w * 0.1)}" height="${fmt(h * 0.26)}" rx="${fmt(w * 0.04)}" fill="#FF4FA8" opacity="${fmt(0.6 + 0.4 * glow)}"/>`).join('') +
      `<rect x="${fmt(-w * 0.5)}" y="${fmt(-h * 0.3)}" width="${fmt(w)}" height="${fmt(h * 0.62)}" rx="${fmt(w * 0.12)}" fill="none" stroke="#5AF0FF" stroke-width="${fmt(w * 0.025)}" opacity="${fmt(0.35 + 0.4 * glow)}"/>` }; } });

// pastel llama piñata (standalone puppet; feet at y=0). st: { blink, look, bob, spin (deg tilt), tassel (phase) }
export function llama(st = {}) {
  const b = st.bob ?? 0, tilt = st.spin ?? 0, ph = st.tassel ?? 0; const cols = ['#F07AB4', '#5AD0C8', '#F2D23C', '#B89AF0', '#F07AB4'];
  let s = `<g transform="translate(0 ${fmt(-b)}) rotate(${fmt(tilt)} 0 -100)">`;
  for (const [x, i] of [[-62, 0], [-30, 1], [30, 2], [62, 3]]) s += `<rect x="${x - 11}" y="-78" width="22" height="78" rx="9" fill="${cols[i]}"/><rect x="${x - 11}" y="-14" width="22" height="14" rx="5" fill="#6A4A8A"/>`;
  s += `<rect x="-96" y="-160" width="192" height="92" rx="34" fill="${cols[0]}"/>`;
  for (let i = 0; i < 4; i++) s += `<rect x="-96" y="${-152 + i * 20}" width="192" height="12" fill="${cols[(i + 1) % 5]}" opacity="0.95"/>`;
  for (let i = 0; i < 12; i++) { const x = -88 + i * 16; s += `<path d="M${x} -70 q${fmt(3 * Math.sin(ph + i))} 12 0 22" stroke="${cols[i % 5]}" stroke-width="6" stroke-linecap="round" fill="none"/>`; }
  s += `<path d="M-80 -164 L80 -164 L70 -120 L-70 -120 Z" fill="#6A4A8A" opacity="0.85"/><path d="M-80 -164 L80 -164" stroke="#F2D23C" stroke-width="6"/>`;
  s += `<rect x="46" y="-270" width="44" height="120" rx="20" fill="${cols[1]}"/>` + [0, 1, 2].map(i => `<rect x="46" y="${-250 + i * 30}" width="44" height="10" fill="${cols[i + 2]}"/>`).join('');
  s += `<rect x="40" y="-318" width="92" height="64" rx="28" fill="${cols[3]}"/><rect x="104" y="-292" width="40" height="34" rx="14" fill="${cols[0]}"/><circle cx="136" cy="-282" r="4" fill="${C.ink}"/>`;
  for (const [x, r] of [[56, -16], [84, 10]]) s += `<path transform="rotate(${r} ${x} -318)" d="M${x - 9} -316 L${x} -356 L${x + 9} -316 Z" fill="${cols[2]}"/>`;
  const lid = clamp(st.blink ?? 0), lk = st.look || [0, 0]; s += `<ellipse cx="92" cy="-292" rx="15" ry="${fmt(17 * (1 - lid) + 1)}" fill="${C.eye}" stroke="${C.ink}" stroke-width="3"/>`;
  if (lid < 0.8) s += `<circle cx="${fmt(94 + lk[0] * 6)}" cy="${fmt(-290 + lk[1] * 6)}" r="6" fill="${C.ink}"/>`;
  s += `<path d="M118 -268 q8 6 18 0" stroke="${C.ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M-96 -130 q-30 -10 -34 -40" stroke="${cols[3]}" stroke-width="12" stroke-linecap="round" fill="none"/></g>`;
  return { svg: s, anchors: { head: [92, -292] } };
}
export function glider(name, st = {}) { const h = human(PUPPETS[name], { ...st, arms: [{ a: 150, b: 10, hand: 'fist' }, { a: 150, b: 10, hand: 'fist' }] }); const top = h.anchors.top[1] - 70, sw = st.sway ?? 0; const cols = st.canopy || ['#F2D23C', '#3A7AD8'];
  let c = `<g transform="rotate(${fmt(sw)} 0 ${fmt(top + 60)})"><path d="M-150 ${fmt(top + 30)} Q0 ${fmt(top - 70)} 150 ${fmt(top + 30)} Q0 ${fmt(top)} -150 ${fmt(top + 30)} Z" fill="${cols[0]}"/>`; for (let i = -2; i <= 2; i++) c += `<path d="M${i * 60} ${fmt(top - 20 + Math.abs(i) * 14)} L${i * 18} ${fmt(top + 92)}" stroke="#3A2A20" stroke-width="3"/>`; c += `<path d="M-150 ${fmt(top + 30)} Q-75 ${fmt(top - 40)} 0 ${fmt(top - 20)} Q0 ${fmt(top + 5)} -150 ${fmt(top + 30)} Z" fill="${cols[1]}"/></g>`;
  return { svg: c + h.svg, anchors: h.anchors }; }
export const PUPPETS = { recruitA: RECRUIT_A, recruitB: RECRUIT_B, banana: BANANA, knight: KNIGHT, dj: DJ };
export const actor = (name, st) => name === 'llama' ? llama(st) : human(PUPPETS[name], st);

// ---- episode cast additions (original generic designs) ----
export const HOST = base({ H: 296, headW: 104, headH: 108, jaw: 0.84, skin: '#E9A073', skinShade: '#CF8660', hair: { style: 'parted', color: '#3A2618', extra: '#3A2618' }, browColor: '#2A1A12', glasses: true, cheeks: true, face: { iris: '#5A3A22' },
  outfit: { buttons: '#F2E6D0', shirt: '#F2E6D0', shirtShade: '#D8CCB6', vest: '#C8503A', vestShade: '#A63E2E', sleeve: '#C8503A', cuff: '#F2E6D0', legs: '#3A4A5A', legShade: '#2E3C4A', shoes: '#2A2420', belt: '#2A2420' } });
export const AGENT = base({ H: 304, headW: 100, headH: 106, jaw: 0.86, skin: '#C98A5E', skinShade: '#AE7049', hair: { style: 'short', color: '#1E1614' }, browColor: '#1E1614',
  outfit: { shirt: '#22262E', shirtShade: '#1A1D24', collar: '#ECECE4', sleeve: '#22262E', legs: '#22262E', legShade: '#1A1D24', shoes: '#111', belt: '#111' },
  headExtra: (w, h) => ({ front: `<rect x="${fmt(-w * 0.44)}" y="${fmt(-h * 0.04)}" width="${fmt(w * 0.88)}" height="${fmt(h * 0.2)}" rx="${fmt(h * 0.06)}" fill="#111"/><rect x="${fmt(-w * 0.36)}" y="${fmt(-h * 0.01)}" width="${fmt(w * 0.2)}" height="${fmt(h * 0.05)}" rx="3" fill="#fff" opacity="0.35"/>` }) });
export const HUSK = base({ H: 270, headW: 102, headH: 104, jaw: 0.9, skin: '#8AA08A', skinShade: '#6E846E', hair: { style: 'none', color: '#000' }, browColor: '#2A3A2A',
  outfit: { shirt: '#6A5A4A', shirtShade: '#54463A', sleeve: '#6A5A4A', legs: '#4A4A3A', legShade: '#3A3A2E', shoes: '#2A221E' },
  headExtra: (w, h) => ({ front: `<path d="M${fmt(-w * 0.5)} ${fmt(-h * 0.3)} Q0 ${fmt(-h * 0.75)} ${fmt(w * 0.5)} ${fmt(-h * 0.3)} L${fmt(w * 0.3)} ${fmt(-h * 0.36)} L${fmt(w * 0.1)} ${fmt(-h * 0.28)} L${fmt(-w * 0.12)} ${fmt(-h * 0.4)} L${fmt(-w * 0.3)} ${fmt(-h * 0.3)} Z" fill="#3A4A3A"/>` }) });
export function blocky(st = {}) {   // generic boxy brick-style figure (not any specific toy design)
  const c = st.colors || ['#F2D23C', '#D8463A', '#3A6AA8']; const lid = clamp(st.blink ?? 0); const arm = st.wave ?? 0; const b = st.bob ?? 0;
  let s = `<g transform="translate(0 ${fmt(-b)})"><rect x="-46" y="-120" width="40" height="120" rx="6" fill="${c[2]}"/><rect x="6" y="-120" width="40" height="120" rx="6" fill="${c[2]}"/><rect x="-50" y="-150" width="100" height="34" rx="6" fill="${c[2]}"/>`;
  s += `<path d="M-60 -290 L60 -290 L72 -150 L-72 -150 Z" fill="${c[1]}"/>`;
  s += `<g transform="rotate(${fmt(-20 - arm * 110)} 66 -280)"><rect x="56" y="-284" width="30" height="110" rx="12" fill="${c[1]}"/><path d="M58 -176 a14 14 0 1 0 28 0" fill="none" stroke="${c[0]}" stroke-width="12"/></g>`;
  s += `<g transform="rotate(20 -66 -280)"><rect x="-86" y="-284" width="30" height="110" rx="12" fill="${c[1]}"/><path d="M-84 -176 a14 14 0 1 0 28 0" fill="none" stroke="${c[0]}" stroke-width="12"/></g>`;
  s += `<rect x="-22" y="-306" width="44" height="18" fill="${c[0]}"/><rect x="-50" y="-400" width="100" height="98" rx="18" fill="${c[0]}"/><rect x="-20" y="-418" width="40" height="22" rx="5" fill="${c[0]}"/>`;
  const eh = 14 * (1 - lid) + 2; s += `<rect x="-30" y="${fmt(-366 - eh / 2)}" width="12" height="${fmt(eh)}" rx="6" fill="#1E1614"/><rect x="18" y="${fmt(-366 - eh / 2)}" width="12" height="${fmt(eh)}" rx="6" fill="#1E1614"/>`;
  s += st.mouth && st.mouth !== 'closed' ? `<path d="M-24 -334 Q0 -314 24 -334 Z" fill="#1E1614"/>` : `<path d="M-22 -334 Q0 -322 22 -334" stroke="#1E1614" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  return { svg: s + '</g>', anchors: { head: [0, -360], top: [0, -420] } };
}
Object.assign(PUPPETS, { host: HOST, agent: AGENT, husk: HUSK });
export const actor2 = (name, st) => name === 'llama' ? llama(st) : name === 'blocky' ? blocky(st) : human(PUPPETS[name], st);
