// engine/puppet.js — flat cut-out puppet rig (Canvas2D), drawn onto a card that lives in the 3D set.
// OUR design (distinct from the reference): broad bean-shaped head, eyes set APART with curved lids, small button nose,
// floating rounded brows, 6 swapped mouths, no outlines (edges from colour contrast; thin dark strokes only for folds/mouth).
// Local space: origin between the feet on the ground, up is -y. Full figure ≈ 1250 units tall.
export const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
function hexRgb(c) { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); }
export function shade(c, k) { const a = hexRgb(c), b = k >= 0 ? [255, 255, 255] : [0, 0, 0], m = Math.abs(k); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * m)).join(',')})`; }
export const rgba = (c, a) => { const [r, g, b] = hexRgb(c); return `rgba(${r},${g},${b},${a})`; };
function hash(i, s = 0) { let h = Math.imul((i | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((s | 0) + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 13; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i, s), hash(i + 1, s), u) * 2 - 1; };

// flat fill + one soft gradient + a dark side (shape minus its offset copy, via even-odd: no offscreen canvas)
function part(ctx, p, fill, { dark = 0.16, dx = -18, dy = -10, lit = 0, grad = null } = {}) {
  ctx.fillStyle = grad || fill; ctx.fill(p);
  if (dark || lit) { ctx.save(); ctx.clip(p);
    if (dark) { const q = new Path2D(); q.rect(-1e4, -1e4, 2e4, 2e4); q.addPath(p, new DOMMatrix().translate(dx, dy)); ctx.fillStyle = `rgba(20,10,30,${dark})`; ctx.fill(q, 'evenodd'); }
    if (lit) { const q = new Path2D(); q.rect(-1e4, -1e4, 2e4, 2e4); q.addPath(p, new DOMMatrix().translate(-dx * 0.5, -dy * 0.5)); ctx.fillStyle = `rgba(255,236,200,${lit})`; ctx.fill(q, 'evenodd'); }
    ctx.restore(); }
}
const P = () => new Path2D();

// ---------- expression + pose sets ----------
export const BROWS = { neutral: [0, 0], angry: [0.42, 14], raised: [-0.18, -30], worried: [-0.4, -14], smug: [0.2, -4], sad: [-0.3, 4] };
export const MOUTHS = ['smile', 'frown', 'flat', 'o', 'grin', 'clench'];
export const POSES = {   // upper arm / forearm angles from straight down (+ = outward), hand shapes
  rest:    { ua: [0.14, 0.14], fa: [0.1, 0.1], h: ['mitt', 'mitt'] },
  hips:    { ua: [0.8, 0.8], fa: [-1.95, -1.95], h: ['fist', 'fist'] },
  point:   { ua: [0.14, 1.5], fa: [0.1, 0.2], h: ['mitt', 'point'] },
  pointUp: { ua: [0.14, 2.6], fa: [0.1, 0.2], h: ['mitt', 'point'] },
  shrug:   { ua: [0.6, 0.6], fa: [1.7, 1.7], h: ['open', 'open'] },
  handsUp: { ua: [2.3, 2.3], fa: [0.5, 0.5], h: ['open', 'open'] },
  cover:   { ua: [0.5, 0.5], fa: [-2.55, -2.55], h: ['open', 'open'] },
  hold:    { ua: [0.35, 0.35], fa: [-1.35, -1.35], h: ['mitt', 'mitt'] },
  present: { ua: [0.14, 0.9], fa: [0.1, 1.25], h: ['mitt', 'open'] },
  fist:    { ua: [0.14, 2.2], fa: [0.1, 0.7], h: ['mitt', 'fist'] },
  chin:    { ua: [0.14, 0.45], fa: [0.1, -2.6], h: ['mitt', 'fist'] },
};
export function poseAt(t, keys, blend = 0.3) {
  const G = n => (typeof n === 'string' ? POSES[n] : n); let cur = G(keys[0][1]);
  for (let i = 1; i < keys.length; i++) { const [ti, n] = keys[i]; if (t < ti) break; const k = ease(clamp((t - ti) / blend)), nx = G(n);
    cur = { ua: [0, 1].map(j => lerp(cur.ua[j], nx.ua[j], k)), fa: [0, 1].map(j => lerp(cur.fa[j], nx.fa[j], k)), h: k > 0.5 ? nx.h : cur.h }; }
  return cur;
}
export function blinkAt(t, seed = 0) { let b = 0; for (let i = 0; i < 40; i++) { const bt = 0.5 + i * 2.6 + hash(i, seed) * 1.8, k = Math.abs(t - bt); if (k < 0.08) b = Math.max(b, 1 - k / 0.08); } return b; }

// ---------- character specs (one signature colour each) ----------
export const CAST = {
  blackbeard: { skin: '#c98a5e', coat: '#a3242e', coat2: '#7a1820', trim: '#e2b24a', shirt: '#eadcc0', pants: '#2b2530', boots: '#1d1418', hair: '#17151d', beard: 'full', beardC: '#17151d', hat: 'tricorn', hatC: '#1d1b24', fuses: true, sash: '#2e2a48', brows: '#121016', eye: '#3a2212', bandolier: true, build: 1.12 },
  teach:      { skin: '#d39a6c', coat: '#5c4a3a', coat2: '#463628', trim: '#a88a5a', shirt: '#e6dcc6', pants: '#3a3a44', boots: '#241a14', hair: '#1c1a20', beard: 'short', beardC: '#1c1a20', hat: 'none', sash: '#7a2a24', brows: '#141218', eye: '#3a2212', build: 1.0 },
  hornigold:  { skin: '#e0ae88', coat: '#2f5a4e', coat2: '#234238', trim: '#c8b070', shirt: '#efe6d2', pants: '#3a3026', boots: '#22160e', hair: '#9a9a9e', beard: 'short', beardC: '#a8a8ac', hat: 'cap', hatC: '#2a2a30', sash: '#5a3a2a', brows: '#6a6a70', eye: '#2c3a4a', build: 1.05 },
  merchant: (v) => ({ skin: ['#f0c29c', '#9a6440', '#e2a47a', '#6e4630'][v % 4], coat: ['#3f6fa8', '#4a7fb8', '#335e92', '#5888c0'][v % 4], coat2: '#2a4a74', trim: '#d8d2c0', shirt: ['#f2efe6', '#e8dfcc', '#f2efe6', '#dfe6ec'][v % 4],
    pants: '#c9b896', boots: '#3a2a1e', hair: ['#6a4426', '#1a1612', '#c8823e', '#2a221c'][v % 4], beard: ['none', 'stubble', 'none', 'short'][v % 4], beardC: ['#6a4426', '#1a1612', '#c8823e', '#2a221c'][v % 4], hat: ['cap', 'none', 'bandana', 'none'][v % 4], hatC: ['#2a3a52', '#000', '#c8a040', '#000'][v % 4],
    sash: '#8a6a3a', brows: ['#4a2e18', '#14100c', '#9a5a22', '#1a140e'][v % 4], eye: '#2c2016', build: [0.95, 1.0, 0.9, 1.0][v % 4] }),
  official:   { skin: '#f0c8a8', coat: '#3f8a52', coat2: '#2c6a3c', trim: '#e6d27a', shirt: '#f6f2e8', pants: '#e8e0cc', boots: '#1a1a1a', hair: '#f2efe8', beard: 'none', hat: 'wig', hatC: '#f2efe8', sash: '#3f8a52', brows: '#bdb6aa', eye: '#3a4a2a', build: 1.08, belly: true },
};

// ---------- the rig ----------
// st: { t, pose, brow, browAmt, lid, mouth, look:[x,y], blink, tilt, turn, lean, fuse, prop:'scroll'|'chest'|null, crop }
export function drawPuppet(ctx, S, st) {
  const t = st.t || 0, pose = st.pose || POSES.rest, turn = st.turn || 0, b = S.build || 1;
  const breath = Math.sin(t * 2.1 + (S.seed || 0)) * 5, sway = noise(t * 0.45, 3) * 0.02 + (st.lean || 0);
  ctx.save();
  // legs (planted; sway pivots above them)
  for (const d of [-1, 1]) {
    const leg = P(); leg.roundRect(d * 62 * b - 34, -450, 68, 400, 30); part(ctx, leg, S.pants, { dark: 0.12, dx: d * -14, dy: 0 });
    const boot = P(); boot.roundRect(d * 62 * b - 44 + d * 8, -110, 92, 110, [36, 36, 14, 14]); part(ctx, boot, S.boots, { dark: 0.1, dx: -10, dy: -8 });
    ctx.fillStyle = rgba('#ffffff', 0.12); ctx.fillRect(d * 62 * b - 30 + d * 8, -96, 60, 10);
  }
  ctx.translate(0, -430); ctx.rotate(sway); ctx.translate(0, 430);
  // torso / coat
  const W0 = 165 * b, W1 = 200 * b, bel = S.belly ? 40 : 0;
  const coat = P(); coat.moveTo(-W0, -820 + breath * 0.3); coat.bezierCurveTo(-W0 - 40, -760, -W1 - bel, -600, -W1 - 10, -330); coat.lineTo(W1 + 10, -330); coat.bezierCurveTo(W1 + bel, -600, W0 + 40, -760, W0, -820 + breath * 0.3); coat.bezierCurveTo(60, -850, -60, -850, -W0, -820 + breath * 0.3); coat.closePath();
  const g = ctx.createLinearGradient(0, -840, 0, -330); g.addColorStop(0, shade(S.coat, 0.06)); g.addColorStop(1, S.coat2 || shade(S.coat, -0.25));
  part(ctx, coat, S.coat, { grad: g, dark: 0.18, dx: -26, dy: -6 });
  const shirt = P(); shirt.moveTo(-58, -836); shirt.lineTo(58, -836); shirt.lineTo(0, -560); shirt.closePath(); part(ctx, shirt, S.shirt, { dark: 0.12, dx: -8, dy: -6 });
  ctx.strokeStyle = rgba('#1a0e14', 0.35); ctx.lineWidth = 5; ctx.lineCap = 'round';   // fold lines
  ctx.beginPath(); ctx.moveTo(-58, -836); ctx.lineTo(-20, -600); ctx.moveTo(58, -836); ctx.lineTo(20, -600); ctx.moveTo(-W1 + 50, -420); ctx.lineTo(-W1 + 80, -340); ctx.moveTo(W1 - 50, -420); ctx.lineTo(W1 - 80, -340); ctx.stroke();
  for (let i = 0; i < 4; i++) { ctx.fillStyle = S.trim; ctx.beginPath(); ctx.arc(-34, -560 + i * 52, 9, 0, TAU); ctx.arc(34, -560 + i * 52, 9, 0, TAU); ctx.fill(); }
  const sash = P(); sash.roundRect(-W1 - 4, -500, (W1 + 4) * 2, 56, 10); part(ctx, sash, S.sash, { dark: 0.15, dx: 0, dy: -12 });
  ctx.fillStyle = S.trim; ctx.beginPath(); ctx.roundRect(-30, -506, 60, 68, 8); ctx.fill(); ctx.fillStyle = S.sash; ctx.fillRect(-16, -490, 32, 36);
  if (S.bandolier) { const bd = P(); bd.moveTo(-W0 + 10, -812); bd.lineTo(-W0 + 60, -830); bd.lineTo(W1 - 10, -500); bd.lineTo(W1 - 60, -500); bd.closePath(); part(ctx, bd, '#3a2416', { dark: 0.1, dx: 0, dy: -8 });
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(-60 + i * 85, -740 + i * 80); ctx.rotate(0.8); ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.roundRect(-11, -40, 22, 74, 8); ctx.fill(); ctx.fillStyle = '#8f96a2'; ctx.fillRect(-6, -84, 12, 46); ctx.fillStyle = S.trim; ctx.fillRect(-12, -42, 24, 8); ctx.restore(); } }
  // held prop (behind hands)
  if (st.prop === 'scroll') { ctx.save(); ctx.translate(0, -600); ctx.rotate(-0.05); const sc = P(); sc.roundRect(-150, -150, 300, 230, 6); part(ctx, sc, '#f2e6c6', { dark: 0.1, dx: -10, dy: -8 }); ctx.fillStyle = '#c8b48a'; ctx.beginPath(); ctx.roundRect(-165, -170, 330, 34, 17); ctx.roundRect(-165, 64, 330, 34, 17); ctx.fill();
    ctx.strokeStyle = rgba('#6a5030', 0.5); ctx.lineWidth = 5; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-110, -110 + i * 34); ctx.lineTo(80 - (i % 2) * 40, -110 + i * 34); ctx.stroke(); } ctx.fillStyle = '#b8282a'; ctx.beginPath(); ctx.arc(90, 40, 20, 0, TAU); ctx.fill(); ctx.restore(); }
  // arms
  for (const [j, d] of [[0, -1], [1, 1]]) {
    ctx.save(); ctx.translate(d * (W0 + 10), -790 + breath * 0.3); ctx.scale(d, 1); ctx.rotate(-pose.ua[j]);
    const ua = P(); ua.roundRect(-36, -16, 72, 200, 34); part(ctx, ua, S.coat, { dark: 0.16, dx: 14, dy: 0 });
    ctx.translate(0, 172); ctx.rotate(-pose.fa[j]);
    const fa = P(); fa.roundRect(-33, -12, 66, 172, 32); part(ctx, fa, shade(S.coat, -0.05), { dark: 0.16, dx: 12, dy: 0 });
    ctx.fillStyle = S.trim; ctx.beginPath(); ctx.roundRect(-38, 128, 76, 30, 10); ctx.fill();
    ctx.translate(0, 186); hand(ctx, S.skin, pose.h[j]); ctx.restore();
  }
  // head
  ctx.save(); ctx.translate(0, -860 + breath * 0.5); ctx.rotate(st.tilt || 0); ctx.scale(1.2, 1.2); ctx.translate(0, -150);
  head(ctx, S, st, t, turn);
  ctx.restore();
  ctx.restore();
}

function hand(ctx, skin, kind) {
  const h = P();
  if (kind === 'open') { h.ellipse(0, 10, 34, 38, 0, 0, TAU); for (let i = 0; i < 4; i++) h.roundRect(-30 + i * 16, 26, 14, 44 - Math.abs(i - 1.5) * 7, 7); h.roundRect(24, -12, 36, 16, 8); }
  else if (kind === 'point') { h.ellipse(0, 6, 34, 34, 0, 0, TAU); h.roundRect(-8, 20, 17, 70, 8); h.roundRect(20, -6, 28, 15, 7); }
  else if (kind === 'fist') { h.ellipse(0, 8, 36, 36, 0, 0, TAU); }
  else { h.ellipse(0, 10, 34, 40, 0, 0, TAU); h.roundRect(22, -8, 32, 16, 8); }   // mitt with thumb
  part(ctx, h, skin, { dark: 0.14, dx: 8, dy: -8 });
  if (kind === 'fist' || kind === 'mitt') { ctx.strokeStyle = rgba('#5a2a1a', 0.35); ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-18 + i * 13, 30); ctx.lineTo(-18 + i * 13, 44); ctx.stroke(); } }
}

function head(ctx, S, st, t, turn) {
  const T = (k) => turn * k;
  // back hair / wig rolls
  if (S.hat === 'wig') { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const c = P(); c.ellipse(d * 150, -40 + i * 62, 46, 34, 0, 0, TAU); part(ctx, c, S.hatC, { dark: 0.12, dx: d * 8, dy: -8 }); } ctx.fillStyle = S.hatC; ctx.beginPath(); ctx.roundRect(-40, 60, 80, 150, 30); ctx.fill(); }
  else if (S.hair && S.hat !== 'cap') { const hb = P(); hb.ellipse(0, 10, 166, 170, 0, 0, TAU); hb.rect(-160, 10, 320, 150); part(ctx, hb, S.hair, { dark: 0.1 }); }
  // ears
  for (const d of [-1, 1]) { const e = P(); e.ellipse(d * 150 + T(-14), 18, 26, 36, 0, 0, TAU); part(ctx, e, shade(S.skin, -0.05), { dark: 0.2, dx: d * 8, dy: 0 }); }
  // head: broad bean (wide cheeks, softly squared jaw)
  const hd = P(); hd.moveTo(T(6), -150); hd.bezierCurveTo(110 + T(6), -150, 158 + T(6), -90, 156 + T(6), 10); hd.bezierCurveTo(154 + T(6), 120, 96 + T(8), 165, T(10), 166); hd.bezierCurveTo(-96 + T(8), 165, -154 + T(6), 120, -156 + T(6), 10); hd.bezierCurveTo(-158 + T(6), -90, -110 + T(6), -150, T(6), -150); hd.closePath();
  const hg = ctx.createLinearGradient(0, -150, 0, 166); hg.addColorStop(0, shade(S.skin, 0.06)); hg.addColorStop(1, shade(S.skin, -0.08));
  part(ctx, hd, S.skin, { grad: hg, dark: 0.13, dx: -22 + T(-10), dy: -10 });
  for (const d of [-1, 1]) { ctx.fillStyle = rgba('#e8605a', 0.16); ctx.beginPath(); ctx.ellipse(d * 92 + T(14), 66, 30, 18, 0, 0, TAU); ctx.fill(); }
  // stubble / beard
  if (S.beard === 'stubble') { const sb = P(); sb.moveTo(-150, 40); sb.bezierCurveTo(-140, 150, 140, 150, 150, 40); sb.bezierCurveTo(90, 110, -90, 110, -150, 40); ctx.fillStyle = rgba(S.beardC, 0.25); ctx.fill(sb); }
  // eyes (apart), lids, brows
  const look = st.look || [0, 0], bl = clamp(Math.max(st.blink || 0, 0)), lid = clamp(st.lid || 0);
  const [tilt, lift] = BROWS[st.brow || 'neutral']; const ba = st.browAmt ?? 1;
  for (const d of [-1, 1]) {
    const ex = d * 66 + T(22), ey = -6;
    ctx.save(); ctx.translate(ex, ey);
    const e = P(); e.ellipse(0, 0, 36, 42, 0, 0, TAU); ctx.fillStyle = '#fbf8f2'; ctx.fill(e); ctx.save(); ctx.clip(e);
    const ix = clamp(look[0], -1, 1) * 13, iy = clamp(look[1], -1, 1) * 12;
    ctx.fillStyle = S.eye; ctx.beginPath(); ctx.arc(ix, iy + 4, 20, 0, TAU); ctx.fill(); ctx.fillStyle = '#0c0806'; ctx.beginPath(); ctx.arc(ix, iy + 4, 11, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix + 7, iy - 4, 6, 0, TAU); ctx.fill();
    // curved upper lid (droop + anger slant) and blink
    const ang = st.brow === 'angry' ? 0.5 * ba : st.brow === 'worried' || st.brow === 'sad' ? -0.4 * ba : 0;
    const cover = Math.max(lid * 0.55, bl);
    const yIn = -42 + 84 * Math.max(cover, ang > 0 ? ang * 0.6 : 0), yOut = -42 + 84 * Math.max(cover, ang < 0 ? -ang * 0.6 : 0);
    ctx.fillStyle = shade(S.skin, -0.04); ctx.beginPath(); ctx.moveTo(-44, -50); ctx.lineTo(44, -50); ctx.lineTo(44, d < 0 ? yIn : yOut); ctx.quadraticCurveTo(0, Math.min(yIn, yOut) - 8, -44, d < 0 ? yOut : yIn); ctx.closePath(); ctx.fill();
    if (cover > 0.02 || ang) { ctx.strokeStyle = rgba('#3a1a12', 0.7); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(44, d < 0 ? yIn : yOut); ctx.quadraticCurveTo(0, Math.min(yIn, yOut) - 8, -44, d < 0 ? yOut : yIn); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = rgba('#3a1a12', 0.45); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 40, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();   // soft lower-lid line
    ctx.restore();
    // floating brow: rounded bar
    ctx.save(); ctx.translate(ex + d * 4, ey - 78 - lift * ba + (st.browBob || 0)); ctx.rotate(d * tilt * ba);
    ctx.fillStyle = S.brows; ctx.beginPath(); ctx.roundRect(-40, -11, 80, 22, 11); ctx.fill(); ctx.restore();
  }
  // full beard below the eyes, mouth inside
  if (S.beard === 'full' || S.beard === 'short') {
    const L = S.beard === 'full' ? 1 : 0.4; const bd = P();
    bd.moveTo(-156 + T(6), 10); bd.bezierCurveTo(-170, 160 * L + 60, -120, 300 * L + 40, -36 + T(8), 330 * L + 40);
    for (let i = 0; i <= 6; i++) bd.lineTo(-36 + i * 12 + T(8), 330 * L + 40 + (i % 2 ? 24 : 0) * L);
    bd.bezierCurveTo(120, 300 * L + 40, 170, 160 * L + 60, 156 + T(6), 10); bd.bezierCurveTo(110, 70, 60 + T(12), 50, T(12), 54); bd.bezierCurveTo(-60 + T(12), 50, -110, 70, -156 + T(6), 10); bd.closePath();
    part(ctx, bd, S.beardC, { dark: 0.0, lit: S.beard === 'full' ? 0.08 : 0, dx: -16, dy: -10 });
    ctx.save(); ctx.clip(bd); ctx.strokeStyle = rgba('#5a6a8a', 0.35); ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const x = -130 + i * 24 + T(8); ctx.beginPath(); ctx.moveTo(x, 120 + (i % 3) * 18); ctx.quadraticCurveTo(x + 10, 220 * L + 60, x + noise(i, 2) * 14, 300 * L + 40); ctx.stroke(); } ctx.restore();
    if (S.beard === 'full') for (let i = 0; i < 3; i++) { const bx = (i - 1) * 48 + T(8), by = 360, sw = Math.sin(t * 1.7 + i) * 6;
      for (let j = 0; j < 3; j++) { ctx.fillStyle = shade(S.beardC, 0.05); ctx.beginPath(); ctx.ellipse(bx + sw * j * 0.4, by + 14 + j * 26, 14 - j, 16, 0.3 * (j % 2 ? 1 : -1), 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#d23a32'; ctx.save(); ctx.translate(bx + sw * 1.4, by + 92); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-20, -11); ctx.lineTo(-20, 11); ctx.closePath(); ctx.moveTo(0, 0); ctx.lineTo(20, -11); ctx.lineTo(20, 11); ctx.closePath(); ctx.fill(); ctx.restore(); }
  }
  mouth(ctx, st.mouth || 'flat', T(24), 102, S, S.beard === 'full' || S.beard === 'short');
  if (S.beard === 'full' || S.beard === 'short') for (const d of [-1, 1]) { const m = P(); m.moveTo(T(26), 66); m.bezierCurveTo(d * 40 + T(26), 50, d * 96 + T(22), 56, d * 116 + T(20), 88); m.bezierCurveTo(d * 96 + T(20), 96, d * 50 + T(24), 84, T(26), 84); m.closePath(); ctx.fillStyle = shade(S.beardC, 0.08); ctx.fill(m); }
  // small button nose
  const n = P(); n.ellipse(T(30), 48, 20, 15, 0, 0, TAU); part(ctx, n, shade(S.skin, -0.06), { dark: 0.2, dx: -6, dy: -6 });
  ctx.fillStyle = rgba('#ffffff', 0.35); ctx.beginPath(); ctx.arc(T(30) + 6, 43, 5, 0, TAU); ctx.fill();
  hat(ctx, S, st, t, T);
}

function mouth(ctx, kind, x, y, S, onBeard) {
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const dark = onBeard ? '#5a1418' : '#3a0e12';
  if (onBeard) { ctx.fillStyle = '#b8484e'; ctx.beginPath(); ctx.ellipse(0, kind === 'grin' || kind === 'clench' ? 18 : 4, 56, kind === 'o' || kind === 'grin' || kind === 'clench' ? 46 : 22, 0, 0, TAU); ctx.fill(); }
  if (kind === 'smile' || kind === 'frown' || kind === 'flat') { ctx.strokeStyle = dark; ctx.lineWidth = 9; ctx.beginPath(); const c = kind === 'smile' ? 22 : kind === 'frown' ? -18 : 0; ctx.moveTo(-38, -c * 0.3); ctx.quadraticCurveTo(0, c, 38, -c * 0.3); ctx.stroke(); }
  else { const m = P();
    if (kind === 'o') m.ellipse(0, 6, 20, 26, 0, 0, TAU);
    else if (kind === 'grin') { m.moveTo(-50, -6); m.quadraticCurveTo(0, 8, 50, -6); m.quadraticCurveTo(40, 56, 0, 58); m.quadraticCurveTo(-40, 56, -50, -6); }
    else { m.roundRect(-48, -18, 96, 40, 14); }   // clench
    ctx.fillStyle = dark; ctx.fill(m); ctx.save(); ctx.clip(m);
    if (kind === 'grin') { ctx.fillStyle = '#f6f0e4'; ctx.fillRect(-60, -20, 120, 26); ctx.fillStyle = '#c4434a'; ctx.beginPath(); ctx.ellipse(0, 52, 26, 14, 0, 0, TAU); ctx.fill(); }
    if (kind === 'clench') { ctx.fillStyle = '#f6f0e4'; ctx.fillRect(-60, -24, 120, 50); ctx.strokeStyle = dark; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-60, 2); ctx.lineTo(60, 2); for (let i = -2; i <= 2; i++) { ctx.moveTo(i * 19, -24); ctx.lineTo(i * 19, 26); } ctx.stroke(); }
    if (kind === 'o') { ctx.fillStyle = '#c4434a'; ctx.beginPath(); ctx.ellipse(0, 24, 14, 9, 0, 0, TAU); ctx.fill(); }
    ctx.restore(); }
  ctx.restore();
}

function hat(ctx, S, st, t, T) {
  if (S.hat === 'tricorn') {
    if (S.fuses) for (const [x0, x1, y1, i] of [[-150, -176, 70, 0], [-126, -206, 126, 1], [150, 180, 64, 2], [126, 210, 120, 3]]) {
      const sw = Math.sin(t * 1.3 + i) * 5; ctx.strokeStyle = '#6a543a'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, -120); ctx.quadraticCurveTo(x0 * 1.2, y1 - 80, x1 + sw, y1); ctx.stroke();
      const fl = (st.fuse ?? 1) * (0.7 + 0.3 * Math.sin(t * 19 + i * 2));
      // smoke: polygon puffs drifting up
      for (let k = 0; k < 6; k++) { const ph = (t * 0.45 + k / 6 + i * 0.13) % 1, px = x1 + sw + noise(ph * 3 + i * 5 + k, 4) * 30 * ph, py = y1 - ph * 220, r = 12 + ph * 34;
        ctx.fillStyle = `rgba(210,205,198,${0.45 * (1 - ph) * (st.fuse ?? 1)})`; ctx.beginPath(); for (let v = 0; v < 6; v++) { const a = v / 6 * TAU + ph * 2 + k; ctx.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r); } ctx.fill(); }
      const gr = ctx.createRadialGradient(x1 + sw, y1, 0, x1 + sw, y1, 60); gr.addColorStop(0, `rgba(255,220,120,${fl})`); gr.addColorStop(0.3, `rgba(255,120,30,${0.6 * fl})`); gr.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = gr; ctx.fillRect(x1 + sw - 60, y1 - 60, 120, 120);
      ctx.fillStyle = `rgba(255,248,220,${fl})`; ctx.beginPath(); ctx.arc(x1 + sw, y1, 8, 0, TAU); ctx.fill();
    }
    const bb = P(); bb.moveTo(-270, -190); bb.bezierCurveTo(-190, -260, -90, -290, T(2), -282); bb.bezierCurveTo(90, -290, 190, -260, 270, -190); bb.bezierCurveTo(220, -150, 120, -150, T(2), -160); bb.bezierCurveTo(-120, -150, -220, -150, -270, -190); bb.closePath(); part(ctx, bb, shade(S.hatC, 0.08), { dark: 0.0 });
    const cr = P(); cr.moveTo(-125, -110); cr.bezierCurveTo(-125, -270, 125, -270, 125, -110); cr.closePath(); part(ctx, cr, S.hatC, { dark: 0.2, dx: -16, dy: 0 });
    const br = P(); br.moveTo(-270, -190); br.bezierCurveTo(-210, -120, -120, -104, T(4), -110); br.bezierCurveTo(120, -104, 210, -120, 270, -190); br.bezierCurveTo(240, -76, 120, -70, T(4), -76); br.bezierCurveTo(-120, -70, -240, -76, -270, -190); br.closePath(); part(ctx, br, shade(S.hatC, 0.14), { dark: 0.18, dx: 0, dy: -14 });
    ctx.strokeStyle = S.trim; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-264, -184); ctx.bezierCurveTo(-236, -86, -120, -78, T(4), -82); ctx.bezierCurveTo(120, -78, 236, -86, 264, -184); ctx.stroke();
    // our signature: a small red feather plume
    ctx.save(); ctx.translate(150, -200); ctx.rotate(0.5 + Math.sin(t * 2) * 0.05); ctx.fillStyle = '#d23a32'; ctx.beginPath(); ctx.ellipse(0, -50, 22, 70, 0, 0, TAU); ctx.fill(); ctx.restore();
  } else if (S.hat === 'cap') { const c = P(); c.moveTo(-158, -60); c.bezierCurveTo(-160, -200, 160, -200, 158, -60); c.closePath(); part(ctx, c, S.hatC, { dark: 0.15, dx: -14, dy: 0 }); ctx.fillStyle = shade(S.hatC, 0.15); ctx.beginPath(); ctx.roundRect(-160, -78, 320, 26, 12); ctx.fill(); }
  else if (S.hat === 'bandana') { const c = P(); c.moveTo(-158, -50); c.bezierCurveTo(-160, -200, 160, -200, 158, -50); c.bezierCurveTo(80, -80, -80, -80, -158, -50); part(ctx, c, S.hatC, { dark: 0.15, dx: -14, dy: 0 }); ctx.fillStyle = S.hatC; ctx.beginPath(); ctx.moveTo(150, -80); ctx.lineTo(210, -30); ctx.lineTo(180, -10); ctx.closePath(); ctx.fill(); }
  else if (S.hat === 'wig') { const w = P(); w.moveTo(-160, 0); w.bezierCurveTo(-170, -190, 170, -190, 160, 0); w.bezierCurveTo(100, -90, -100, -90, -160, 0); part(ctx, w, S.hatC, { dark: 0.12, dx: -12, dy: 0 }); ctx.strokeStyle = rgba('#a8a090', 0.6); ctx.lineWidth = 4; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 36, -120); ctx.quadraticCurveTo(i * 44, -80, i * 46, -50); ctx.stroke(); } }
  else { const h = P(); h.moveTo(-158, 0); h.bezierCurveTo(-170, -190, 170, -190, 158, 0); h.bezierCurveTo(90, -110, -90, -110, -158, 0); part(ctx, h, S.hair, { dark: 0.1 }); }
}
