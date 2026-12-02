// engine/puppet.js (v2) — flat cut-out puppet rig, proportions from the STYLE BIBLE (NOTES.md):
// head (crown→chin) = 0.33 of standing height, shoulders 1.3× head width, legs 0.30, mitten hands ≈ 0.3 head with drawn fingers,
// eyes large & close together (≈0.8 of head width across both), iris ≈ 0.3 of eye with one glint, thick floating brows,
// no outlines (thin dark strokes only for folds, pockets, fingers, mouth), flat colour + one soft gradient + a darker side.
// OUR differences from the reference: bean head with broad cheeks, small button nose, our hats/hair/costumes.
// Local units: origin between the feet, up = -y. Standard adult: crown at -900.
export const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const eo = k => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);   // ease-out with a small overshoot (~1.06) and settle
function hexRgb(c) { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); }
export function shade(c, k) { const a = hexRgb(c), b = k >= 0 ? [255, 255, 255] : [0, 0, 0], m = Math.abs(k); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * m)).join(',')})`; }
export const rgba = (c, a) => { const [r, g, b] = hexRgb(c); return `rgba(${r},${g},${b},${a})`; };
function hash(i, s = 0) { let h = Math.imul((i | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((s | 0) + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 13; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i, s), hash(i + 1, s), u) * 2 - 1; };
const P = () => new Path2D();
// flat fill (+ optional gradient) and a darker side (shape minus its offset copy; even-odd, no offscreen buffer)
function tube(a, b, L) { const p = P(); p.moveTo(-a, 0); p.lineTo(-b, L); p.arc(0, L, b, Math.PI, 0, true); p.lineTo(a, 0); p.arc(0, 0, a, 0, Math.PI, true); p.closePath(); return p; }
function webLimb(ctx, p, a, L, n) { ctx.save(); ctx.clip(p); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,8,10,.5)'; for (let k = 0; k <= n; k++) { const y = (k + 0.3) * L / n; ctx.beginPath(); ctx.moveTo(-a - 4, y - 6); ctx.quadraticCurveTo(0, y + 10, a + 4, y - 6); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-3, -a); ctx.quadraticCurveTo(4, L / 2, -2, L + a); ctx.stroke(); for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * a * 0.55, -a); ctx.quadraticCurveTo(d * a * 0.75, L / 2, d * a * 0.5, L + a); ctx.stroke(); } const sg = ctx.createLinearGradient(-a, 0, a, 0); sg.addColorStop(0, 'rgba(255,255,255,.10)'); sg.addColorStop(0.6, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.14)'); ctx.fillStyle = sg; ctx.fillRect(-a - 4, -a, 2 * a + 8, L + 2 * a); ctx.restore(); }
function part(ctx, p, fill, { dark = 0.14, dx = -14, dy = -8, grad = null } = {}) {
  ctx.fillStyle = grad || fill; ctx.fill(p);
  if (dark) { ctx.save(); ctx.clip(p); const q = new Path2D(); q.rect(-1e4, -1e4, 2e4, 2e4); q.addPath(p, new DOMMatrix().translate(dx, dy)); ctx.fillStyle = `rgba(30,14,30,${dark})`; ctx.fill(q, 'evenodd'); ctx.restore(); }
}
const line = (ctx, c, w, pts) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.stroke(); };
const FOLD = 'rgba(40,18,24,.32)';

// ---------- expression + pose sets ----------
export const BROWS = { neutral: [0, 0], angry: [0.38, 10], raised: [-0.12, -26], worried: [-0.36, -14], smug: [0.16, -6], sad: [-0.28, 2], shock: [-0.1, -34] };
export const MOUTHS = ['smile', 'frown', 'flat', 'o', 'grin', 'clench'];
// upper arm / forearm angles from straight down (+ = away from body / forward-out), hand shape per side [left, right]
export const POSES = {
  rest:     { ua: [0.12, 0.12], fa: [0.08, 0.08], h: ['side', 'side'] },
  hips:     { ua: [0.75, 0.75], fa: [-1.9, -1.9], h: ['fist', 'fist'] },
  point:    { ua: [0.12, 1.45], fa: [0.08, 0.15], h: ['side', 'point'] },
  pointUp:  { ua: [0.12, 2.5], fa: [0.08, 0.3], h: ['side', 'point'] },
  finger:   { ua: [0.12, 0.55], fa: [0.08, 2.35], h: ['side', 'point'] },      // index finger raised beside the face
  palms:    { ua: [0.42, 0.42], fa: [1.25, 1.25], h: ['open', 'open'] },       // palms up, "who knows?"
  present:  { ua: [0.12, 0.7], fa: [0.08, 1.3], h: ['side', 'open'] },
  shrug:    { ua: [0.55, 0.55], fa: [1.75, 1.75], h: ['open', 'open'] },
  handsUp:  { ua: [2.35, 2.35], fa: [0.45, 0.45], h: ['open', 'open'] },
  recoil:   { ua: [0.5, 0.5], fa: [2.3, 2.3], h: ['open', 'open'] },         // shocked, hands up near the chest
  cover:    { ua: [0.42, 0.42], fa: [-2.55, -2.55], h: ['open', 'open'] },
  hold:     { ua: [0.3, 0.3], fa: [-1.4, -1.4], h: ['side', 'side'] },
  fist:     { ua: [0.12, 2.15], fa: [0.08, 0.75], h: ['side', 'fist'] },
  chin:     { ua: [0.12, 0.42], fa: [0.08, -2.55], h: ['side', 'fist'] },
  ok:       { ua: [0.12, 0.5], fa: [0.08, 2.0], h: ['side', 'ok'] },           // pinch gesture near the face
  wave:     { ua: [0.12, 2.6], fa: [0.08, -0.5], h: ['side', 'open'] },
  headHold: { ua: [2.0, 2.0], fa: [-2.4, -2.4], h: ['open', 'open'] },
};
// pose keys [[t, name], ...]: snappy 0.18 s ease-out transitions, then hold (as in the reference)
export function poseAt(t, keys, blend = 0.24) {
  const G = n => (typeof n === 'string' ? POSES[n] : n); let cur = G(keys[0][1]);
  for (let i = 1; i < keys.length; i++) { const [ti, n] = keys[i]; if (t < ti) break; const k = eo(clamp((t - ti) / blend)), nx = G(n);
    cur = { ua: [0, 1].map(j => lerp(cur.ua[j], nx.ua[j], k)), fa: [0, 1].map(j => lerp(cur.fa[j], nx.fa[j], k)), h: clamp((t - ti) / blend) > 0.4 ? nx.h : cur.h }; }
  return cur;
}
// keyed values (brows/mouth/look switch on the emotional words): [[t, value], ...] -> value
export const at = (t, keys) => { let v = keys[0][1]; for (const [ti, x] of keys) if (t >= ti) v = x; return v; };
// blinks ~0.15 s (≈4 frames @24), every 2–4 s
export function blinkAt(t, seed = 0) { let b = 0; for (let i = 0; i < 40; i++) { const bt = 0.6 + i * 3.2 + hash(i, seed) * 1.3, k = Math.abs(t - bt); if (k < 0.06) b = Math.max(b, Math.min(1, 1.6 * (1 - k / 0.06))); } return b; }

// ---------- character specs (one signature colour per lead) ----------
export const CAST = {
  blackbeard: { tall: 1.08, broad: 1.18, skin: '#d6956a', coat: '#b8303a', coat2: '#8a1f2a', coatLong: true, vest: '#e8d6b0', shirt: '#f2e6cc', pants: '#3a3240', boots: '#2a1c18', belt: '#3a2418', buckle: '#e8b84a',
    hair: '#1c1a24', hairHi: '#2e2c3a', beard: 'full', beardC: '#1c1a24', beardHi: '#34324a', hat: 'tricorn', hatC: '#24222e', trim: '#e8b84a', fuses: true, sash: '#3a3260', brows: '#14121a', eye: '#3a2212', bandolier: true },
  teach: { tall: 1.0, broad: 1.0, skin: '#dba274', coat: '#7a5a3e', coat2: '#5e442e', vest: '#a8502e', shirt: '#efe4cc', pants: '#4a4a58', boots: '#2a1e16', belt: '#3a2418', buckle: '#c8a050', hair: '#1e1c22', hairHi: '#2e2c34', beard: 'short', beardC: '#1e1c22', beardHi: '#34323c', hat: 'none', trim: '#c8a868', sash: '#8a2a24', brows: '#141218', eye: '#3a2212' },
  hornigold: { tall: 1.04, broad: 1.08, skin: '#e8b48c', coat: '#2f6a5a', coat2: '#225046', coatLong: true, vest: '#d8c89a', shirt: '#f4ecd8', pants: '#4a3c2e', boots: '#24180e', belt: '#3a2418', buckle: '#d8c070', hair: '#b4b4b8', hairHi: '#cfcfd4', beard: 'short', beardC: '#bcbcc0', beardHi: '#dcdce0', hat: 'cap', hatC: '#2a3038', trim: '#d8c070', sash: '#6a3a2a', brows: '#7a7a80', eye: '#2c3a4a' },
  merchant: (v) => ({ tall: [0.96, 1.02, 0.92, 1.0][v % 4], broad: [1.0, 1.06, 0.94, 1.04][v % 4], skin: ['#f2c6a0', '#a06a44', '#e8aa7e', '#744a32'][v % 4], coat: ['#3f6fa8', '#4a7fb8', '#3a6496', '#5888c0'][v % 4], coat2: '#2c4c78',
    vest: ['#e8dcc0', '#c8a060', '#e8dcc0', '#d8c8a8'][v % 4], shirt: '#f4f0e6', stripes: v % 2 === 0, pants: ['#c9b896', '#8a7a5a', '#b8a888', '#6a6a72'][v % 4], boots: '#3a2a1e', belt: '#4a3420', buckle: '#c8b080', apron: v === 2,
    hair: ['#7a4e2a', '#1a1612', '#d8923e', '#2a221c'][v % 4], hairHi: ['#94643a', '#2e2820', '#eaa856', '#3e342c'][v % 4], beard: ['none', 'stubble', 'none', 'short'][v % 4], beardC: ['#7a4e2a', '#1a1612', '#d8923e', '#2a221c'][v % 4], beardHi: '#5a4a3a',
    hat: ['cap', 'none', 'bandana', 'none'][v % 4], hatC: ['#2a3a52', '#000', '#d8a040', '#000'][v % 4], trim: '#e8e0c8', sash: '#8a6a3a', brows: ['#5a341a', '#14100c', '#a8622a', '#1a140e'][v % 4], eye: '#2c2016' }),
  official: { tall: 1.0, broad: 1.12, belly: true, skin: '#f2caa8', coat: '#3f9a5a', coat2: '#2c7444', coatLong: true, vest: '#f0e2a8', shirt: '#fbf8f0', pants: '#efe6d0', boots: '#1e1e22', belt: '#2a4a32', buckle: '#e6d27a', hair: '#f4f2ec', hairHi: '#ffffff', beard: 'none', hat: 'wig', hatC: '#f2efe8', trim: '#f0d87a', sash: '#3f9a5a', brows: '#c4bcae', eye: '#3a4a2a' },
  townsfolk: (v) => ({ tall: 0.95 + (v % 3) * 0.04, broad: 1, skin: ['#f0c29c', '#9a6440', '#e2a47a', '#6e4630', '#d8a078'][v % 5], coat: ['#c8a070', '#8a5a7a', '#6a8a5a', '#b86a4a', '#5a6a8a'][v % 5], coat2: '#5a4a3a', vest: '#e8dcc0', shirt: '#f2efe6', pants: '#7a6a52', boots: '#3a2a1e', belt: '#4a3420', buckle: '#c8b080', apron: v % 2 === 1,
    hair: ['#5a3a1e', '#1a1612', '#a0602c', '#2a221c', '#8a8a8e'][v % 5], hairHi: '#6a5040', beard: v % 3 === 0 ? 'short' : 'none', beardC: '#3a2a1a', beardHi: '#5a4a3a', hat: ['none', 'cap', 'bandana', 'none', 'cap'][v % 5], hatC: ['#000', '#5a4a3a', '#d8463a', '#000', '#3a4a5a'][v % 5], trim: '#e8e0c8', sash: '#8a6a3a', brows: '#2a1a10', eye: '#2c2016' }),
};

// ---------- rig ----------
// st: { t, pose, brow, browAmt, lid, mouth, look:[x,y], blink, tilt, turn, lean, fuse, prop, flip }
export function drawPuppet(ctx, S, st) {
  const t = st.t || 0, pose = st.pose || POSES.rest, tl = S.tall || 1, bw = S.broad || 1;
  const breath = Math.sin(t * 2.0 + (S.seed || 0)) * 4;
  const sway = Math.sin(t * 0.9 + 1.3) * 0.022 + noise(t * 0.4, 3) * 0.012 + (st.lean || 0);   // ±2–3° body lean
  ctx.save(); ctx.scale(tl, tl);
  const HIP = -300, SH = -590, NECK = -600;
  if (S.wings) wingsBack(ctx, S, SH, bw, t, st);
  if (S.cape && !st.back) capeBack(ctx, S, SH, bw, t);   // behind everything, legs included
  // legs + shoes (planted)
  for (const d of [-1, 1]) {
    const lx = d * 50 * bw, lw = 30 * (S.legW || 1); let leg; if (S.top === 'suit') { leg = P(); leg.moveTo(lx - 40, HIP - 10); leg.lineTo(lx + 40, HIP - 10); leg.quadraticCurveTo(lx + 38, HIP + 100, lx + 27, -40); leg.lineTo(lx - 27, -40); leg.quadraticCurveTo(lx - 38, HIP + 100, lx - 40, HIP - 10); leg.closePath(); } else { leg = P(); leg.roundRect(lx - lw, HIP - 10, lw * 2, -HIP - 40, 26); } part(ctx, leg, S.pants, { dark: 0.14, dx: d * -12, dy: 0 });
    if (S.top === 'suit') { ctx.save(); ctx.clip(leg); const rp = P(); rp.moveTo(lx - d * 36, HIP - 10); rp.lineTo(lx - d * 4, HIP - 10); rp.quadraticCurveTo(lx - d * 2, HIP + 120, lx - d * 8, -40); rp.lineTo(lx - d * 30, -40); rp.closePath(); ctx.fillStyle = S.coat; ctx.fill(rp); ctx.clip(rp); ctx.strokeStyle = 'rgba(20,8,10,.5)'; ctx.lineWidth = 3; for (let k = 0; k < 7; k++) { const y = HIP + 14 + k * 34; ctx.beginPath(); ctx.moveTo(lx - 40, y - 4); ctx.quadraticCurveTo(lx, y + 8, lx + 40, y - 4); ctx.stroke(); } ctx.restore(); }
    if (S.top === 'hoodie') { line(ctx, rgba('#f2d8a0', 0.45), 3, [[lx + d * 14, HIP], [lx + d * 16, -60]]); ctx.fillStyle = shade(S.pants, -0.15); ctx.fillRect(lx - 30, -74, 60, 14); }
    if (S.top === 'suit') { const bt = P(); bt.moveTo(lx - 27, -176); bt.quadraticCurveTo(lx, -160, lx + 27, -176); bt.lineTo(lx + 25, -20); bt.lineTo(lx - 25, -20); bt.closePath(); ctx.fillStyle = S.coat; ctx.fill(bt); webLimb(ctx, bt, 27, 0, 0); ctx.save(); ctx.clip(bt); ctx.strokeStyle = 'rgba(20,8,10,.5)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { const y = -150 + k * 28; ctx.beginPath(); ctx.moveTo(lx - 34, y - 4); ctx.quadraticCurveTo(lx, y + 8, lx + 34, y - 4); ctx.stroke(); } line(ctx, 'rgba(20,8,10,.5)', 3, [[lx, -176], [lx + 2, -20]]); ctx.restore(); }
    else line(ctx, FOLD, 5, [[lx - 6 * d, -150], [lx + 10 * d, -120]]);
    const sh = P(); sh.ellipse(lx + d * 18, -22, 58, 28, 0, 0, TAU); sh.rect(lx + d * 18 - 50, -26, 100, 26); part(ctx, sh, S.boots, { dark: 0.18, dx: 0, dy: -10 });
    ctx.fillStyle = rgba('#ffffff', 0.12); ctx.beginPath(); ctx.ellipse(lx + d * 18, -36, 34, 7, 0, 0, TAU); ctx.fill();
    if (S.sneakers) { ctx.fillStyle = '#f4f2ee'; ctx.beginPath(); ctx.roundRect(lx + d * 18 - 60, -14, 120, 16, 8); ctx.fill(); ctx.fillStyle = S.sneakers; ctx.beginPath(); ctx.ellipse(lx + d * 30, -34, 18, 8, 0, 0, TAU); ctx.fill(); }
  }
  ctx.translate(0, HIP); ctx.rotate(sway); ctx.translate(0, -HIP);
  // coat tails (secondary motion: lag behind the sway)
  const tailSw = Math.sin(t * 0.9 + 0.6) * 10;
  if (S.coatLong) for (const d of [-1, 1]) { const ct = P(); ct.moveTo(d * 40, HIP - 40); ct.lineTo(d * 165 * bw, HIP - 30); ct.lineTo(d * 185 * bw + tailSw, -110); ct.lineTo(d * 55 + tailSw * 0.5, -120); ct.closePath(); part(ctx, ct, S.coat2, { dark: 0.1, dx: d * 10, dy: 0 }); }
  // torso: shirt/vest under coat
  const W0 = 150 * bw, W1 = 140 * bw * (S.waist || 1) + (S.belly === true ? 40 : (S.belly || 0));
  const bb = typeof S.belly === 'number' ? S.belly * 0.7 + breath : 6; const body = P(); body.moveTo(-W0, SH + breath * 0.3); body.bezierCurveTo(-W0 - 16, SH + 120, -W1 - bb, HIP - 120, -W1 + (bb > 6 ? 16 : 0), HIP + 10); body.lineTo(W1 - (bb > 6 ? 16 : 0), HIP + 10); body.bezierCurveTo(W1 + bb, HIP - 120, W0 + 16, SH + 120, W0, SH + breath * 0.3); body.bezierCurveTo(60, SH - 20, -60, SH - 20, -W0, SH + breath * 0.3); body.closePath();
  const g = ctx.createLinearGradient(0, SH, 0, HIP); g.addColorStop(0, shade(S.coat, 0.08)); g.addColorStop(1, S.coat2);
  part(ctx, body, S.coat, { grad: g, dark: 0.16, dx: -22, dy: -4 });
  if (S.top === 'suit') suitFront(ctx, S, SH, HIP, W0, W1, body, !!st.back);
  if (!st.back && S.top === 'hoodie') hoodieFront(ctx, S, SH, HIP, W0, W1, t);
  if (!st.back && S.top === 'cardigan') cardiganFront(ctx, S, SH, HIP, W0, W1, t);
  if (!st.back && S.top === 'robe') robeFront(ctx, S, SH, HIP, W0, W1, t);
  if (S.top === 'cap') capFront(ctx, S, SH, HIP, W0, W1, body, !!st.back);
  if (!st.back && !['hoodie', 'suit', 'cardigan', 'robe', 'cap'].includes(S.top)) {
  // shirt + vest panel (layering, 2–3 tones)
  const vest = P(); vest.moveTo(-70, SH - 4); vest.lineTo(70, SH - 4); vest.lineTo(62 + (S.belly ? 30 : 0), HIP + 4); vest.lineTo(-62 - (S.belly ? 30 : 0), HIP + 4); vest.closePath(); part(ctx, vest, S.vest, { dark: 0.12, dx: -8, dy: 0 });
  const shirt = P(); shirt.moveTo(-46, SH - 8); shirt.lineTo(46, SH - 8); shirt.lineTo(0, SH + 120); shirt.closePath(); part(ctx, shirt, S.shirt, { dark: 0.1, dx: -6, dy: -4 });
  if (S.tie) { const tie = P(); tie.moveTo(-14, SH - 6); tie.lineTo(14, SH - 6); tie.lineTo(9, SH + 14); tie.lineTo(22, SH + 120); tie.lineTo(0, SH + 146); tie.lineTo(-22, SH + 120); tie.lineTo(-9, SH + 14); tie.closePath(); part(ctx, tie, S.tie, { dark: 0.18, dx: -6, dy: 0 }); }
  if (S.stripes) { ctx.save(); ctx.clip(shirt); ctx.fillStyle = rgba('#3a5a8a', 0.8); for (let y = SH - 8; y < SH + 120; y += 22) ctx.fillRect(-50, y, 100, 9); ctx.restore(); }
  for (let i = 0; i < 4; i++) { ctx.fillStyle = shade(S.vest, -0.35); ctx.beginPath(); ctx.arc(0, SH + 140 + i * 36, 6, 0, TAU); ctx.fill(); }
  // coat lapels + pockets + folds (thin dark strokes only)
  for (const d of [-1, 1]) { const l = P(); l.moveTo(d * 46, SH - 8); l.lineTo(d * 110, SH + 4); l.lineTo(d * 74, SH + 170); l.lineTo(d * 64, SH + 120); l.closePath(); part(ctx, l, shade(S.coat, -0.1), { dark: 0 });
    ctx.strokeStyle = S.trim; ctx.lineWidth = 6; ctx.stroke(l);
    ctx.strokeStyle = FOLD; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(d * 108 - 34, HIP - 90, 68, 54, [4, 4, 12, 12]); ctx.stroke();   // pocket
    line(ctx, FOLD, 5, [[d * (W1 - 20), HIP - 60], [d * (W1 - 46), HIP - 4]]); line(ctx, FOLD, 4, [[d * 90, SH + 40], [d * 120, SH + 90]]); }
  if (S.apron) { const ap = P(); ap.moveTo(-90, HIP - 120); ap.lineTo(90, HIP - 120); ap.lineTo(100, -150); ap.lineTo(-100, -150); ap.closePath(); part(ctx, ap, '#8a8a5a', { dark: 0.1 }); ctx.strokeStyle = FOLD; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-40, HIP - 40, 80, 50, 6); ctx.stroke(); }
  }
  // belt / sash
  if (['hoodie', 'suit', 'cardigan'].includes(S.top) || S.noBelt) { /* no belt */ } else {
  if (S.sash) { const sa = P(); sa.roundRect(-W1 - 4, HIP - 44, (W1 + 4) * 2, 40, 8); part(ctx, sa, S.sash, { dark: 0.15, dx: 0, dy: -10 }); }
  const bl = P(); bl.roundRect(-W1 - 2, HIP - 12, (W1 + 2) * 2, 30, 6); part(ctx, bl, S.belt, { dark: 0 }); ctx.fillStyle = S.buckle; ctx.beginPath(); ctx.roundRect(-24, HIP - 20, 48, 46, 6); ctx.fill(); ctx.fillStyle = S.belt; ctx.fillRect(-12, HIP - 8, 24, 22); }
  if (S.bandolier) { const bd = P(); bd.moveTo(-W0 + 6, SH + 4); bd.lineTo(-W0 + 46, SH - 8); bd.lineTo(W1 - 6, HIP - 30); bd.lineTo(W1 - 46, HIP - 20); bd.closePath(); part(ctx, bd, '#4a2e1a', { dark: 0.1, dx: 0, dy: -6 });
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(-50 + i * 70, SH + 70 + i * 66); ctx.rotate(0.85); ctx.fillStyle = '#6a4428'; ctx.beginPath(); ctx.roundRect(-9, -30, 18, 56, 6); ctx.fill(); ctx.fillStyle = '#9aa2ae'; ctx.fillRect(-5, -64, 10, 36); ctx.fillStyle = S.trim; ctx.fillRect(-10, -32, 20, 6); ctx.restore(); } }
  if (st.prop === 'scroll') { ctx.save(); ctx.translate(0, SH + 150); ctx.rotate(-0.05); const sc = P(); sc.roundRect(-120, -120, 240, 180, 6); part(ctx, sc, '#f4e8c8', { dark: 0.08 }); ctx.fillStyle = '#c8b48a'; ctx.beginPath(); ctx.roundRect(-132, -136, 264, 28, 14); ctx.roundRect(-132, 48, 264, 28, 14); ctx.fill();
    for (let i = 0; i < 4; i++) line(ctx, 'rgba(90,64,36,.5)', 5, [[-90, -84 + i * 30], [60 - (i % 2) * 40, -84 + i * 30]]); ctx.fillStyle = '#b8282a'; ctx.beginPath(); ctx.arc(70, 30, 16, 0, TAU); ctx.fill(); ctx.restore(); }
  // arms (shoulder → elbow → wrist), sleeves in coat colour with a cuff
  for (const [j, d] of [[0, -1], [1, 1]]) {
    ctx.save(); ctx.translate(d * (W0 - 10), SH + 26 + breath * 0.3); ctx.scale(d, 1); ctx.rotate(-pose.ua[j]);
    const aw = S.armW || 1, ua = tube(31 * aw, 25 * aw, 150); part(ctx, ua, S.coat, { dark: 0.16, dx: 12, dy: 0 });
    if (S.top === 'suit') webLimb(ctx, ua, 31, 150, 5); else line(ctx, FOLD, 4, [[-6, 120], [12, 138]]);
    ctx.translate(0, 148); ctx.rotate(-pose.fa[j]);
    const fa = tube(26 * aw, 19 * aw, 138); part(ctx, fa, shade(S.coat, -0.04), { dark: 0.16, dx: 10, dy: 0 });
    if (S.top === 'suit') webLimb(ctx, fa, 26, 138, 5);
    else { ctx.fillStyle = S.top === 'hoodie' ? shade(S.coat, -0.18) : S.trim; ctx.beginPath(); ctx.roundRect(-30 * aw, 116, 60 * aw, 24, 8); ctx.fill(); }
    ctx.translate(0, 146); if (S.handS) ctx.scale(S.handS, S.handS); hand(ctx, S.glove || S.skin, pose.h[j]); ctx.restore();
  }
  if (S.headset && !st.back) { ctx.strokeStyle = '#2a2a32'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, NECK + 30, 86, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke(); for (const d of [-1, 1]) { ctx.fillStyle = '#2a2a32'; ctx.beginPath(); ctx.ellipse(d * 86, NECK + 40, 26, 34, 0, 0, TAU); ctx.fill(); ctx.fillStyle = S.headset; ctx.beginPath(); ctx.ellipse(d * 86, NECK + 40, 14, 20, 0, 0, TAU); ctx.fill(); } }
  if (S.collar && !st.back) for (const d of [-1, 1]) { const c = P(); c.moveTo(d * 60, SH + 10); c.bezierCurveTo(d * 150, SH - 40, d * 190, SH - 170, d * 176, SH - 250); c.bezierCurveTo(d * 130, SH - 190, d * 100, SH - 80, d * 34, SH - 10); c.closePath(); part(ctx, c, S.collar, { dark: 0.2, dx: d * 10, dy: 0 }); line(ctx, shade(S.collar, -0.3), 5, [[d * 70, SH - 10], [d * 160, SH - 210]]); }
  if (S.cape && st.back) capeBack(ctx, S, SH, bw, t);
  if (st.prop === 'shield' && !st.back) starShield(ctx, -W0 * 0.55, SH + 230 + (st.propY || 0), 150, t);
  if (st.prop === 'shieldUp' && !st.back) starShield(ctx, 0, SH + 120 + (st.propY || 0), 175, t);
  if (st.back && (st.prop === 'shield' || st.prop === 'shieldBack')) starShield(ctx, 0, SH + 200, 165, t);
  if (st.prop && !st.back) capProps(ctx, st, SH, W0, t);
  // head (pivot at the neck; tilt ±4–6°)
  ctx.save(); ctx.translate(0, NECK + breath * 0.5); ctx.rotate(st.tilt || 0); head(ctx, S, st, t); ctx.restore();
  ctx.restore();
}

// mitten hand with drawn fingers (≈0.3 head height)
function hand(ctx, skin, kind) {
  const dk = shade(skin, -0.28);
  const fingers = (n, len, spread) => { for (let i = 0; i < n; i++) { const f = P(); const a = (i - (n - 1) / 2) * spread; ctx.save(); ctx.rotate(a); f.roundRect(-9, 10, 18, len, 9); part(ctx, f, skin, { dark: 0.12, dx: 4, dy: 0 }); ctx.restore(); } };
  if (kind === 'open') { fingers(4, 52, 0.2); const p = P(); p.ellipse(0, 12, 30, 32, 0, 0, TAU); part(ctx, p, skin, { dark: 0.12, dx: 6, dy: -6 }); const th = P(); th.roundRect(18, -10, 40, 17, 9); part(ctx, th, skin, { dark: 0.1 }); }
  else if (kind === 'point') {   // clear index point: index on the thumb side, 3 curled fingers as knuckles, thumb wrapped over them
    const p = P(); p.ellipse(0, 6, 31, 31, 0, 0, TAU); part(ctx, p, skin, { dark: 0.12, dx: 6, dy: -6 });
    const ix = P(); ix.roundRect(4, 4, 22, 80, 11); part(ctx, ix, skin, { dark: 0.12, dx: 4, dy: 0 });
    line(ctx, dk, 3, [[10, 50], [21, 50]]);
    for (let i = 0; i < 3; i++) { const k = P(); k.ellipse(-22 + i * 11, 32 - i * 2, 13, 15, 0, 0, TAU); part(ctx, k, shade(skin, -0.04 * i), { dark: 0.15, dx: 3, dy: 0 }); }
    line(ctx, dk, 3, [[-26, 36], [-24, 41]]); line(ctx, dk, 3, [[-16, 34], [-14, 39]]);
    const th = P(); th.roundRect(-24, 12, 40, 16, 8); part(ctx, th, shade(skin, 0.05), { dark: 0 }); line(ctx, dk, 2.5, [[-22, 28], [12, 28]]); }
  else if (kind === 'ok') { const p = P(); p.ellipse(0, 10, 30, 32, 0, 0, TAU); part(ctx, p, skin, { dark: 0.12 }); fingers(3, 42, 0.18); ctx.strokeStyle = skin; ctx.lineWidth = 15; ctx.beginPath(); ctx.arc(26, 24, 16, 0, TAU); ctx.stroke(); ctx.strokeStyle = dk; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(26, 24, 8, 0, TAU); ctx.stroke(); }
  else if (kind === 'fist') { const p = P(); p.ellipse(0, 8, 33, 34, 0, 0, TAU); part(ctx, p, skin, { dark: 0.14, dx: 6, dy: -6 }); for (let i = 0; i < 3; i++) line(ctx, dk, 3, [[-14 + i * 14, 22], [-13 + i * 14, 38]]); const th = P(); th.roundRect(-26, 2, 44, 17, 8.5); part(ctx, th, shade(skin, 0.06), { dark: 0 }); ctx.strokeStyle = dk; ctx.lineWidth = 3; ctx.stroke(th); }
  else { const p = P(); p.roundRect(-26, -6, 52, 70, 24); part(ctx, p, skin, { dark: 0.14, dx: 6, dy: -6 }); for (let i = 0; i < 3; i++) line(ctx, dk, 3, [[-12 + i * 12, 40], [-12 + i * 12, 60]]); const th = P(); th.roundRect(16, 0, 18, 34, 9); part(ctx, th, skin, { dark: 0.1 }); }   // relaxed side mitten
}

function head(ctx, S, st, t) {
  const turn = st.turn || 0, T = k => turn * k;
  if (S.headW) ctx.scale(S.headW, S.headH || 1);
  // head: crown -300 .. chin 0 relative to neck; width 250 (bean: broad cheeks)
  ctx.translate(0, -150);           // origin = head centre
  if (S.mask) { maskHead(ctx, S, st, t, T); return; }
  if (S.hat === 'bowl') { bowlHead(ctx, S, st, t, T); return; }
  if (!st.back && (S.hairStyle === 'long' || S.hairStyle === 'bob')) { const L = S.hairStyle === 'long' ? 250 : 150, sw = Math.sin(t * 1.2) * 5; const bh = P(); bh.moveTo(-150 + T(4), -40); bh.bezierCurveTo(-200, 60, -190 + sw, L - 40, -150 + sw, L); bh.bezierCurveTo(-60, L + 30, 60, L + 30, 150 + sw, L); bh.bezierCurveTo(190 + sw, L - 40, 200, 60, 150 + T(4), -40); bh.closePath(); part(ctx, bh, shade(S.hair, -0.12), { dark: 0.1, dx: 0, dy: -10 }); }
  if (st.back) { for (const d of [-1, 1]) { const e = P(); e.ellipse(d * 126, 10, 20, 30, 0, 0, TAU); part(ctx, e, shade(S.skin, -0.08), { dark: 0 }); }
    if (S.hairStyle === 'long' || S.hairStyle === 'bob') { const L = S.hairStyle === 'long' ? 250 : 150; const bh = P(); bh.moveTo(-150, -40); bh.bezierCurveTo(-200, 60, -190, L - 40, -150, L); bh.bezierCurveTo(-60, L + 30, 60, L + 30, 150, L); bh.bezierCurveTo(190, L - 40, 200, 60, 150, -40); bh.bezierCurveTo(150, -200, -150, -200, -150, -40); part(ctx, bh, S.hair, { dark: 0.1, dx: 0, dy: -10 }); }
    const hb = P(); hb.ellipse(0, -4, 132, 150, 0, 0, TAU); part(ctx, hb, S.hat === 'wig' ? S.hatC : (S.hair || S.skin), { dark: 0.12, dx: -14, dy: 0 }); if (S.beard === 'full') { ctx.fillStyle = S.beardC; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 120, 90, 30, 70, 0, 0, TAU); ctx.fill(); } }
    hat(ctx, S, st, t, T); return; }
  if (S.hat === 'wig') { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const c = P(); c.ellipse(d * 128, -30 + i * 50, 38, 28, 0, 0, TAU); part(ctx, c, S.hatC, { dark: 0.12, dx: d * 6, dy: -6 }); } }
  else if (S.hat !== 'cap' && S.hair) { const hb = P(); hb.ellipse(T(-4), -6, 138, 150, 0, 0, TAU); part(ctx, hb, S.hair, { dark: 0 }); }
  for (const d of [-1, 1]) { const e = P(); e.ellipse(d * 126 + T(-12), 10, 20, 30, 0, 0, TAU); part(ctx, e, shade(S.skin, -0.06), { dark: 0.2, dx: d * 6, dy: 0 }); ctx.strokeStyle = shade(S.skin, -0.3); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(d * 128 + T(-12), 12, 10, d < 0 ? -1.2 : Math.PI - 1.9, d < 0 ? 1.9 : Math.PI + 1.2); ctx.stroke(); }
  ctx.fillStyle = rgba('#3a1a14', 0.22); ctx.beginPath(); ctx.ellipse(T(6), 150, 70, 14, 0, 0, TAU); ctx.fill();
  const hd = P(); if (S.round) { hd.moveTo(T(4), -150); hd.bezierCurveTo(100 + T(4), -150, 140 + T(4), -80, 142 + T(4), 10); hd.bezierCurveTo(144 + T(4), 112, 96 + T(6), 158, T(8), 158); hd.bezierCurveTo(-96 + T(6), 158, -144 + T(4), 112, -142 + T(4), 10); hd.bezierCurveTo(-140 + T(4), -80, -100 + T(4), -150, T(4), -150); }
  else { hd.moveTo(T(4), -150); hd.bezierCurveTo(96 + T(4), -150, 132 + T(4), -86, 130 + T(4), 0); hd.bezierCurveTo(128 + T(4), 96, 86 + T(6), 150, T(8), 150); hd.bezierCurveTo(-86 + T(6), 150, -128 + T(4), 96, -130 + T(4), 0); hd.bezierCurveTo(-132 + T(4), -86, -96 + T(4), -150, T(4), -150); } hd.closePath();
  const hg = ctx.createLinearGradient(0, -150, 0, 150); hg.addColorStop(0, shade(S.skin, 0.07)); hg.addColorStop(1, shade(S.skin, -0.06)); part(ctx, hd, S.skin, { grad: hg, dark: 0.12, dx: -18 + T(-8), dy: -8 });
  if (S.round) for (const d of [-1, 1]) { ctx.fillStyle = rgba('#e0705a', 0.22); ctx.beginPath(); ctx.ellipse(d * 86 + T(18), 58, 36, 22, 0, 0, TAU); ctx.fill(); ctx.fillStyle = rgba('#ffffff', 0.1); ctx.beginPath(); ctx.ellipse(d * 92 + T(14), 44, 18, 9, 0, 0, TAU); ctx.fill(); }
  if (S.beard === 'stubble') { const sb = P(); sb.moveTo(-126, 30); sb.bezierCurveTo(-118, 140, 118, 140, 126, 30); sb.bezierCurveTo(70, 96, -70, 96, -126, 30); ctx.fillStyle = rgba(S.beardC, 0.28); ctx.fill(sb); }
  // hair on top (solid shape + a second shade)
  if (S.hairStyle === 'swoop') { const h = P(); h.moveTo(-138 + T(4), 0); h.bezierCurveTo(-160, -150, -60, -200, 40 + T(6), -186); h.bezierCurveTo(130, -176, 160, -110, 140 + T(4), -30); h.bezierCurveTo(120, -110, 90, -138, 40, -146); h.bezierCurveTo(60, -158, 20, -166, -30 + T(8), -150); h.bezierCurveTo(-80, -132, -116, -90, -138 + T(4), -20); h.closePath(); part(ctx, h, S.hair, { dark: 0 }); const hh = P(); hh.moveTo(-70, -150); hh.bezierCurveTo(-20, -184, 60, -180, 110, -140); hh.bezierCurveTo(50, -160, -10, -160, -70, -150); ctx.fillStyle = S.hairHi; ctx.fill(hh); }
  else if (S.hairStyle === 'curly') { const c = []; for (let i = 0; i < 15; i++) { const a = Math.PI * (1.05 + i / 14 * 0.9); c.push([Math.cos(a) * 150, Math.sin(a) * 150 - 30]); } for (const [x, y] of c) { ctx.fillStyle = S.hair; ctx.beginPath(); ctx.arc(x + T(4), y, 46, 0, TAU); ctx.fill(); } for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? S.hairHi : S.hair; ctx.beginPath(); ctx.arc(d * 150 + T(2), -10 + i * 52, 44, 0, TAU); ctx.fill(); } ctx.fillStyle = S.hairHi; ctx.beginPath(); ctx.arc(-40, -170, 24, 0, TAU); ctx.arc(50, -176, 20, 0, TAU); ctx.fill(); }
  else if (S.hairStyle === 'long' || S.hairStyle === 'bob') { const bob = S.hairStyle === 'bob', sw = Math.sin(t * 1.2 + 0.4) * 4; const h = P(); h.moveTo(-150 + T(4), bob ? 110 : 150); h.bezierCurveTo(-176, -40, -150, -196, T(10), -196); h.bezierCurveTo(150, -196, 176, -40, 150 + T(4), bob ? 110 : 150);
      h.bezierCurveTo(140 + sw, 60, 126, -40, 112 + T(6), -70); h.bezierCurveTo(60, -112, -10, -100, -40 + T(10), -132); h.bezierCurveTo(-70, -96, -116, -80, -126 + T(4), -40); h.bezierCurveTo(-136, 20, -140 + sw, 60, -150 + T(4), bob ? 110 : 150); h.closePath(); part(ctx, h, S.hair, { dark: 0.12, dx: 10, dy: 0 });
      ctx.save(); ctx.clip(h); ctx.strokeStyle = S.hairHi; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = -120 + i * 40 + T(6); ctx.beginPath(); ctx.moveTo(x * 0.6, -170); ctx.quadraticCurveTo(x * 1.1, -60, x * 1.2 + sw, bob ? 80 : 120); ctx.stroke(); } ctx.fillStyle = rgba('#ffffff', 0.14); ctx.beginPath(); ctx.ellipse(-40 + T(6), -160, 60, 18, -0.2, 0, TAU); ctx.fill(); ctx.restore();
      if (S.headband) { ctx.strokeStyle = S.headband; ctx.lineWidth = 20; ctx.beginPath(); ctx.ellipse(T(8), -64, 150, 118, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); }
      if (S.glassesUp) { ctx.strokeStyle = S.glassesUp; ctx.lineWidth = 9; for (const d of [-1, 1]) { ctx.beginPath(); ctx.roundRect(d * 56 + T(12) - 48, -196, 96, 52, 22); ctx.stroke(); } } }
  else if (S.hairStyle === 'perm') { for (let i = 0; i < 22; i++) { const a = Math.PI * (1.0 + i / 21 * 1.0), r = 140 + (i % 2) * 14; const x = Math.cos(a) * r + T(4), y = Math.sin(a) * r * 0.95 - 34; ctx.fillStyle = i % 3 ? S.hair : S.hairHi; ctx.beginPath(); ctx.arc(x, y, 34, 0, TAU); ctx.fill(); }
      for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? S.hairHi : S.hair; ctx.beginPath(); ctx.arc(-90 + i * 22 + T(8), -150 + Math.abs(i - 4) * 6, 30, 0, TAU); ctx.fill(); } }
  else if (S.hairStyle === 'swept') { const h = P(); h.moveTo(-136 + T(4), -20); h.bezierCurveTo(-150, -200, 150, -210, 136 + T(4), -20); h.bezierCurveTo(124, -100, 70, -124, 30 + T(8), -122); h.bezierCurveTo(-10, -150, -60, -110, -100, -108); h.bezierCurveTo(-120, -90, -130, -50, -136 + T(4), -20); h.closePath(); part(ctx, h, S.hair, { dark: 0.1, dx: 8, dy: 0 });
      ctx.save(); ctx.clip(h); ctx.strokeStyle = S.hairHi; ctx.lineWidth = 6; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-100 + i * 40, -110); ctx.quadraticCurveTo(-60 + i * 40, -190, 40 + i * 30, -196); ctx.stroke(); } ctx.restore();
      if (S.temples) for (const d of [-1, 1]) { ctx.fillStyle = S.temples; ctx.beginPath(); ctx.ellipse(d * 128 + T(4), -46, 16, 44, d * 0.15, 0, TAU); ctx.fill(); } }
  else if (S.hairStyle === 'buzz') { const h = P(); h.moveTo(-138 + T(4), -70); h.bezierCurveTo(-146, -200, 146, -200, 138 + T(4), -70); h.bezierCurveTo(120, -124, 70, -142, 20 + T(6), -140); h.bezierCurveTo(-60, -138, -110, -130, -138 + T(4), -70); h.closePath(); part(ctx, h, S.hair, { dark: 0 });
    ctx.save(); ctx.clip(h); ctx.fillStyle = S.hairHi; for (let i = 0; i < 46; i++) { const a = Math.PI * (1.08 + 0.84 * hash(i, 9)), r = 110 + 50 * hash(i, 10); ctx.beginPath(); ctx.ellipse(Math.cos(a) * r + T(4), Math.sin(a) * r * 0.9 - 40, 7, 3.5, a + 1.4, 0, TAU); ctx.fill(); } ctx.fillStyle = rgba('#ffffff', 0.08); ctx.beginPath(); ctx.ellipse(-30, -165, 70, 14, -0.1, 0, TAU); ctx.fill(); ctx.restore(); }
  else if (S.hat === 'none' && S.hair) { const h = P(); h.moveTo(-134 + T(4), -10); h.bezierCurveTo(-150, -190, 150, -190, 134 + T(4), -10); h.bezierCurveTo(110, -100, 40, -120, T(10), -112); h.bezierCurveTo(-40, -96, -100, -110, -134 + T(4), -10); h.closePath(); part(ctx, h, S.hair, { dark: 0 }); const hh = P(); hh.moveTo(-60, -150); hh.bezierCurveTo(-20, -170, 50, -168, 90, -140); hh.bezierCurveTo(40, -150, -10, -146, -60, -150); ctx.fillStyle = S.hairHi; ctx.fill(hh); }
  // BIG eyes, close together (they nearly touch), small iris with a glint
  const look = st.look || [0, 0], bl = clamp(st.blink || 0), lidK = clamp(st.lid || 0);
  const [tilt, lift] = BROWS[st.brow || 'neutral']; const ba = st.browAmt ?? 1;
  for (const d of [-1, 1]) {
    const ex = d * 50 + T(22), ey = -40; ctx.save(); ctx.translate(ex, ey);
    const e = P(); e.ellipse(0, 0, 50, 56, 0, 0, TAU); ctx.fillStyle = '#f4ece4'; ctx.fill(e); ctx.save(); ctx.clip(e);
    ctx.fillStyle = rgba('#c8b4a8', 0.45); ctx.beginPath(); ctx.ellipse(0, -44, 56, 26, 0, 0, TAU); ctx.fill();
    const ix = clamp(look[0], -1, 1) * 22 + d * -4, iy = clamp(look[1], -1, 1) * 22;
    ctx.fillStyle = S.eye; ctx.beginPath(); ctx.arc(ix, iy, 16, 0, TAU); ctx.fill(); ctx.fillStyle = '#0c0806'; ctx.beginPath(); ctx.arc(ix, iy, 9, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix + 5, iy - 5, 4.5, 0, TAU); ctx.fill();
    // upper lid: droop / anger slant / blink (curved — our own lid shape)
    const ang = st.brow === 'angry' ? 0.42 * ba : st.brow === 'worried' || st.brow === 'sad' ? -0.32 * ba : 0, cover = Math.max(lidK * 0.5, bl);
    const yIn = -58 + 116 * Math.max(cover, ang > 0 ? ang * 0.55 : 0), yOut = -58 + 116 * Math.max(cover, ang < 0 ? -ang * 0.55 : 0);
    const yA = d < 0 ? yOut : yIn, yB = d < 0 ? yIn : yOut;
    ctx.fillStyle = shade(S.skin, -0.03); ctx.beginPath(); ctx.moveTo(-60, -70); ctx.lineTo(60, -70); ctx.lineTo(60, yB); ctx.quadraticCurveTo(0, Math.min(yA, yB) - 10, -60, yA); ctx.closePath(); ctx.fill();
    if (cover > 0.02 || ang) line(ctx, 'rgba(58,26,18,.75)', 5, [[60, yB], [-60, yA]]);
    ctx.restore(); ctx.restore();
    // thick floating brow
    ctx.save(); ctx.translate(ex + d * 6, ey - 84 - lift * ba + (st.browBob || 0)); ctx.rotate(-d * tilt * ba); ctx.scale(-d, 1); ctx.fillStyle = S.brows; ctx.beginPath(); ctx.moveTo(-42, 8); ctx.quadraticCurveTo(0, -20, 44, 4); ctx.lineTo(42, 16); ctx.quadraticCurveTo(0, -4, -42, 20); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  if (S.headsetOn && !st.back) { ctx.strokeStyle = '#2a2a32'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(T(4), -20, 150, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); for (const d of [-1, 1]) { ctx.fillStyle = '#2a2a32'; ctx.beginPath(); ctx.ellipse(d * 146 + T(-8), 10, 30, 44, 0, 0, TAU); ctx.fill(); ctx.fillStyle = S.headsetOn; ctx.beginPath(); ctx.ellipse(d * 150 + T(-8), 10, 16, 26, 0, 0, TAU); ctx.fill(); } line(ctx, '#2a2a32', 8, [[-146 + T(-8), 40], [-110 + T(10), 110], [-40 + T(20), 118]]); ctx.fillStyle = '#2a2a32'; ctx.beginPath(); ctx.arc(-40 + T(20), 118, 12, 0, TAU); ctx.fill(); }
  if (S.earpiece && !st.back) { ctx.strokeStyle = '#d8dce4'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-132 + T(-12), 30); for (let i = 0; i < 8; i++) ctx.lineTo(-138 + T(-12) + (i % 2 ? 6 : -6), 40 + i * 14); ctx.stroke(); ctx.fillStyle = '#2a2a32'; ctx.beginPath(); ctx.ellipse(-128 + T(-12), 14, 10, 13, 0, 0, TAU); ctx.fill(); }
  if (S.glasses && !st.back) { ctx.strokeStyle = S.glasses; ctx.lineWidth = 8; for (const d of [-1, 1]) { ctx.beginPath(); ctx.roundRect(d * 52 + T(22) - 58, -98, 116, 112, 34); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-6 + T(22), -50); ctx.lineTo(6 + T(22), -50); ctx.stroke(); }
  // beard: solid shape + second shade (lower half darker, side lights)
  const bs = Math.sin(t * 1.1) * 4;   // secondary sway
  if (S.beard === 'full' || S.beard === 'short') {
    const L = S.beard === 'full' ? 0.78 : 0.42; const bd = P();
    bd.moveTo(-132 + T(4), 10); bd.bezierCurveTo(-150, 140 * L + 40, -100 + bs, 270 * L + 30, -24 + T(6) + bs, 296 * L + 30);
    for (let i = 0; i <= 4; i++) bd.lineTo(-24 + i * 12 + T(6) + bs, 296 * L + 30 + (i % 2 ? 18 : 0) * L);
    bd.bezierCurveTo(100 + bs, 270 * L + 30, 150, 140 * L + 40, 132 + T(4), 10); bd.bezierCurveTo(100, 60, 60 + T(10), 62, T(10), 66); bd.bezierCurveTo(-60 + T(10), 62, -100, 60, -132 + T(4), 10); bd.closePath();
    part(ctx, bd, S.beardC, { dark: 0 }); ctx.save(); ctx.clip(bd); ctx.fillStyle = S.beardHi; ctx.beginPath(); ctx.ellipse(40 + T(8), 90 * L + 40, 60, 90 * L + 20, 0.3, 0, TAU); ctx.fill(); ctx.fillStyle = rgba('#000', 0.18); ctx.fillRect(-200, 200 * L + 40, 400, 200); ctx.restore();
    if (S.beard === 'full') for (let i = 0; i < 2; i++) { const bx = (i ? 1 : -1) * 34 + T(6) + bs * 1.4, by = 270; for (let j = 0; j < 3; j++) { ctx.fillStyle = j % 2 ? S.beardHi : S.beardC; ctx.beginPath(); ctx.ellipse(bx + bs * j * 0.3, by + j * 22, 12, 13, 0, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#e04038'; ctx.save(); ctx.translate(bx + bs * 1.2, by + 78); ctx.rotate(Math.sin(t * 2 + i) * 0.15); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-18, -10); ctx.lineTo(-18, 10); ctx.closePath(); ctx.moveTo(0, 0); ctx.lineTo(18, -10); ctx.lineTo(18, 10); ctx.closePath(); ctx.fill(); ctx.restore(); }
  }
  if (S.age) { for (const d of [-1, 1]) { line(ctx, rgba('#6a3a2a', 0.35), 4, [[d * 62 + T(22), 70], [d * 74 + T(22), 104], [d * 64 + T(22), 128]]); line(ctx, rgba('#6a3a2a', 0.3), 3.5, [[d * 30 + T(22), 24], [d * 50 + T(22), 30], [d * 70 + T(22), 24]]); } }
  if (S.beard === 'goatee') { const gt = P(); gt.moveTo(-40 + T(22), 104); gt.quadraticCurveTo(T(22), 96, 40 + T(22), 104); gt.quadraticCurveTo(36 + T(22), 170, T(22), 186); gt.quadraticCurveTo(-36 + T(22), 170, -40 + T(22), 104); gt.closePath(); part(ctx, gt, S.beardC, { dark: 0.1, dx: 0, dy: -6 });
    for (const d of [-1, 1]) { const m = P(); m.moveTo(T(24), 64); m.bezierCurveTo(d * 30 + T(24), 54, d * 64 + T(22), 60, d * 70 + T(20), 96); m.bezierCurveTo(d * 58 + T(20), 80, d * 30 + T(22), 74, T(24), 76); m.closePath(); ctx.fillStyle = S.beardC; ctx.fill(m); } }
  mouth(ctx, (S.grinDefault && !st.mouth) ? 'grin' : (st.mouth || 'flat'), T(22), 92, S.beard === 'full' || S.beard === 'short');
  if (S.beard === 'full' || S.beard === 'short') for (const d of [-1, 1]) { const m = P(); m.moveTo(T(24), 58); m.bezierCurveTo(d * 36 + T(24), 44, d * 84 + T(20), 50, d * 102 + T(18), 80); m.bezierCurveTo(d * 84 + T(18), 86, d * 44 + T(22), 74, T(24), 76); m.closePath(); ctx.fillStyle = S.beardHi; ctx.fill(m); }
  // small button nose (ours)
  const n = P(); n.ellipse(T(28), 30, 17, 13, 0, 0, TAU); part(ctx, n, shade(S.skin, -0.05), { dark: 0.22, dx: -5, dy: -5 }); ctx.fillStyle = rgba('#ffffff', 0.35); ctx.beginPath(); ctx.arc(T(28) + 5, 26, 4, 0, TAU); ctx.fill();
  hat(ctx, S, st, t, T);
}

function mouth(ctx, kind, x, y, onBeard) {
  ctx.save(); ctx.translate(x, y); const dark = '#3a0e12';
  if (onBeard) { ctx.fillStyle = '#c0545a'; ctx.beginPath(); ctx.ellipse(0, kind === 'grin' || kind === 'clench' || kind === 'o' ? 14 : 2, 48, kind === 'o' || kind === 'grin' || kind === 'clench' ? 40 : 18, 0, 0, TAU); ctx.fill(); }
  if (kind === 'smile' || kind === 'frown' || kind === 'flat') { const c = kind === 'smile' ? 20 : kind === 'frown' ? -16 : 0; ctx.strokeStyle = dark; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-34, -c * 0.3); ctx.quadraticCurveTo(0, c, 34, -c * 0.3); ctx.stroke(); }
  else { const m = P();
    if (kind === 'o') m.ellipse(0, 8, 18, 24, 0, 0, TAU);
    else if (kind === 'grin') { m.moveTo(-44, -6); m.quadraticCurveTo(0, 6, 44, -6); m.quadraticCurveTo(36, 50, 0, 52); m.quadraticCurveTo(-36, 50, -44, -6); }
    else m.roundRect(-42, -16, 84, 36, 12);
    ctx.fillStyle = dark; ctx.fill(m); ctx.save(); ctx.clip(m);
    if (kind === 'grin') { ctx.fillStyle = '#f6f0e4'; ctx.fillRect(-50, -18, 100, 22); ctx.fillStyle = '#c4434a'; ctx.beginPath(); ctx.ellipse(0, 46, 22, 12, 0, 0, TAU); ctx.fill(); }
    if (kind === 'clench') { ctx.fillStyle = '#f6f0e4'; ctx.fillRect(-50, -20, 100, 44); line(ctx, dark, 3, [[-50, 2], [50, 2]]); for (let i = -2; i <= 2; i++) line(ctx, dark, 3, [[i * 17, -20], [i * 17, 24]]); }
    if (kind === 'o') { ctx.fillStyle = '#c4434a'; ctx.beginPath(); ctx.ellipse(0, 24, 12, 8, 0, 0, TAU); ctx.fill(); }
    ctx.restore(); }
  ctx.restore();
}

function hat(ctx, S, st, t, T) {
  if (S.hat === 'tricorn') {
    ctx.save(); ctx.translate(0, -66);
    if (S.fuses) for (const [x0, x1, y1, i] of [[-122, -152, 86, 0], [-102, -178, 140, 1], [122, 156, 80, 2], [102, 182, 136, 3]]) {
      const sw = Math.sin(t * 1.3 + i) * 5; ctx.strokeStyle = '#7a6244'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, -110); ctx.quadraticCurveTo(x0 * 1.2, y1 - 80, x1 + sw, y1); ctx.stroke();
      const fl = (st.fuse ?? 1) * (0.7 + 0.3 * Math.sin(t * 19 + i * 2));
      for (let k = 0; k < 6; k++) { const ph = (t * 0.5 + k / 6 + i * 0.13) % 1, px = x1 + sw + noise(ph * 3 + i * 5 + k, 4) * 26 * ph, py = y1 - ph * 200, r = 10 + ph * 30;
        ctx.fillStyle = `rgba(214,210,204,${0.5 * (1 - ph) * (st.fuse ?? 1)})`; ctx.beginPath(); for (let v = 0; v < 6; v++) { const a = v / 6 * TAU + ph * 2 + k; ctx.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r); } ctx.fill(); }
      const gr = ctx.createRadialGradient(x1 + sw, y1, 0, x1 + sw, y1, 56); gr.addColorStop(0, `rgba(255,224,130,${fl})`); gr.addColorStop(0.3, `rgba(255,130,40,${0.6 * fl})`); gr.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = gr; ctx.fillRect(x1 + sw - 56, y1 - 56, 112, 112);
      ctx.fillStyle = `rgba(255,248,220,${fl})`; ctx.beginPath(); ctx.arc(x1 + sw, y1, 7, 0, TAU); ctx.fill();
    }
    const bb = P(); bb.moveTo(-232, -176); bb.bezierCurveTo(-160, -236, -80, -258, T(2), -252); bb.bezierCurveTo(80, -258, 160, -236, 232, -176); bb.bezierCurveTo(190, -140, 100, -140, T(2), -150); bb.bezierCurveTo(-100, -140, -190, -140, -232, -176); bb.closePath(); part(ctx, bb, shade(S.hatC, 0.1), { dark: 0 });
    const cr = P(); cr.moveTo(-106, -100); cr.bezierCurveTo(-106, -244, 106, -244, 106, -100); cr.closePath(); part(ctx, cr, S.hatC, { dark: 0.2, dx: -14, dy: 0 });
    const br = P(); br.moveTo(-232, -176); br.bezierCurveTo(-180, -110, -100, -96, T(4), -102); br.bezierCurveTo(100, -96, 180, -110, 232, -176); br.bezierCurveTo(206, -72, 100, -64, T(4), -70); br.bezierCurveTo(-100, -64, -206, -72, -232, -176); br.closePath(); part(ctx, br, shade(S.hatC, 0.16), { dark: 0.16, dx: 0, dy: -12 });
    ctx.strokeStyle = S.trim; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-226, -170); ctx.bezierCurveTo(-202, -78, -100, -70, T(4), -74); ctx.bezierCurveTo(100, -70, 202, -78, 226, -170); ctx.stroke();
    ctx.save(); ctx.translate(128, -186); ctx.rotate(0.5 + Math.sin(t * 2.2) * 0.08); ctx.fillStyle = '#e0403a'; ctx.beginPath(); ctx.ellipse(0, -46, 20, 62, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#b82a2a'; ctx.beginPath(); ctx.ellipse(6, -46, 8, 58, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.restore();
  } else if (S.hat === 'cap') { ctx.translate(0, -78); const c = P(); c.moveTo(-136, -50); c.bezierCurveTo(-138, -190, 138, -190, 136, -50); c.closePath(); part(ctx, c, S.hatC, { dark: 0.15, dx: -12, dy: 0 }); ctx.fillStyle = shade(S.hatC, 0.15); ctx.beginPath(); ctx.roundRect(-138, -66, 276, 24, 12); ctx.fill(); }
  else if (S.hat === 'bandana') { ctx.translate(0, -70); const c = P(); c.moveTo(-136, -40); c.bezierCurveTo(-138, -190, 138, -190, 136, -40); c.bezierCurveTo(70, -70, -70, -70, -136, -40); part(ctx, c, S.hatC, { dark: 0.15, dx: -12, dy: 0 }); ctx.fillStyle = S.hatC; ctx.beginPath(); ctx.moveTo(128, -70); ctx.lineTo(184, -24); ctx.lineTo(156, -6); ctx.closePath(); ctx.fill(); ctx.fillStyle = rgba('#ffffff', 0.5); for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-80 + i * 32, -110 - Math.sin(i / 5 * Math.PI) * 26, 5, 0, TAU); ctx.fill(); } }
  else if (S.hat === 'wig') { ctx.translate(0, -44); const w = P(); w.moveTo(-138, 0); w.bezierCurveTo(-148, -176, 148, -176, 138, 0); w.bezierCurveTo(90, -84, -90, -84, -138, 0); part(ctx, w, S.hatC, { dark: 0.1, dx: -10, dy: 0 }); for (let i = -3; i <= 3; i++) line(ctx, 'rgba(168,160,144,.6)', 4, [[i * 30, -110], [i * 38, -50]]); }
}

function hoodieFront(ctx, S, SH, HIP, W0, W1, t) {
  // hood lying behind the neck (U shape), t-shirt peek, drawstrings with aglets, kangaroo pocket, ribbed hem band
  const hood = P(); hood.moveTo(-118, SH - 6); hood.bezierCurveTo(-130, SH - 70, 130, SH - 70, 118, SH - 6); hood.bezierCurveTo(70, SH + 30, -70, SH + 30, -118, SH - 6); hood.closePath(); part(ctx, hood, shade(S.coat, -0.14), { dark: 0.1, dx: 0, dy: 8 });
  const tee = P(); tee.moveTo(-44, SH - 2); tee.quadraticCurveTo(0, SH + 46, 44, SH - 2); tee.closePath(); ctx.fillStyle = S.shirt; ctx.fill(tee);
  const sw = Math.sin(t * 1.3) * 4;
  for (const d of [-1, 1]) { line(ctx, '#f2efe6', 7, [[d * 26, SH + 14], [d * 30 + sw, SH + 120]]); ctx.fillStyle = '#c8c4bc'; ctx.beginPath(); ctx.roundRect(d * 30 + sw - 6, SH + 118, 12, 22, 5); ctx.fill(); }
  ctx.strokeStyle = FOLD; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-96, HIP - 30); ctx.lineTo(-74, HIP - 120); ctx.lineTo(74, HIP - 120); ctx.lineTo(96, HIP - 30); ctx.stroke();
  line(ctx, FOLD, 5, [[-W1 + 30, SH + 150], [-W1 + 50, SH + 220]]); line(ctx, FOLD, 5, [[W1 - 30, SH + 160], [W1 - 54, SH + 230]]);
  const hem = P(); hem.roundRect(-W1 - 4, HIP - 26, (W1 + 4) * 2, 40, 12); part(ctx, hem, shade(S.coat, -0.16), { dark: 0 });
  if (S.logo) { ctx.fillStyle = S.logo; ctx.beginPath(); ctx.arc(-70, SH + 90, 16, 0, TAU); ctx.fill(); }
}
// ---------- Episode 1 cast additions: cardigan, robe + cape (+ high collar), fishbowl helmet ----------
function cardiganFront(ctx, S, SH, HIP, W0, W1, t) {
  const tee = P(); tee.moveTo(-64, SH - 6); tee.lineTo(64, SH - 6); tee.lineTo(44, HIP + 6); tee.lineTo(-44, HIP + 6); tee.closePath(); part(ctx, tee, S.shirt, { dark: 0.1, dx: -6, dy: 0 });
  if (S.necklace) { ctx.strokeStyle = S.necklace; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, SH - 10, 52, 0.4, Math.PI - 0.4); ctx.stroke(); ctx.fillStyle = S.necklace; ctx.beginPath(); ctx.arc(0, SH + 46, 9, 0, TAU); ctx.fill(); }
  for (const d of [-1, 1]) { const e = P(); e.moveTo(d * 70, SH - 10); e.lineTo(d * 40, HIP + 8); e.lineTo(d * 64, HIP + 8); e.lineTo(d * 96, SH - 4); e.closePath(); part(ctx, e, shade(S.coat, -0.12), { dark: 0 }); }
  for (let i = 0; i < 4; i++) { const y = SH + 70 + i * 60, x = -54 - i * 2; ctx.fillStyle = shade(S.coat, 0.35); ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.fill(); ctx.fillStyle = shade(S.coat, -0.4); ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); }
  for (const d of [-1, 1]) { ctx.strokeStyle = FOLD; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(d * 110 - 30, HIP - 100, 60, 50, [4, 4, 12, 12]); ctx.stroke(); }
  const hem = P(); hem.roundRect(-W1 - 4, HIP - 24, (W1 + 4) * 2, 34, 10); ctx.save(); ctx.clip(hem); part(ctx, hem, shade(S.coat, -0.14), { dark: 0 }); ctx.strokeStyle = rgba('#000', 0.12); ctx.lineWidth = 3; for (let x = -W1; x < W1; x += 14) { ctx.beginPath(); ctx.moveTo(x, HIP - 24); ctx.lineTo(x, HIP + 10); ctx.stroke(); } ctx.restore();
}
function robeFront(ctx, S, SH, HIP, W0, W1, t) {   // layered sorcerer-style robe (our colour blocking): dark inner tunic, wrap edges, wide belt + sash tail
  const inner = P(); inner.moveTo(-56, SH - 4); inner.lineTo(56, SH - 4); inner.lineTo(40, HIP + 10); inner.lineTo(-40, HIP + 10); inner.closePath(); part(ctx, inner, S.shirt, { dark: 0.12 });
  for (const d of [-1, 1]) { const w = P(); w.moveTo(d * 56, SH - 4); w.lineTo(d * 40, HIP + 10); w.lineTo(d * 74, HIP + 10); w.lineTo(d * 96, SH); w.closePath(); part(ctx, w, S.vest, { dark: 0.1 }); }
  const bl = P(); bl.roundRect(-W1 - 6, HIP - 52, (W1 + 6) * 2, 40, 10); part(ctx, bl, S.belt, { dark: 0.15, dx: 0, dy: -6 }); for (const i of [-1, 1]) { ctx.fillStyle = S.trim; ctx.beginPath(); ctx.roundRect(i * 60 - 14, HIP - 48, 28, 32, 6); ctx.fill(); }
  const sw = Math.sin(t * 1.1) * 6; const tl = P(); tl.moveTo(-30, HIP - 20); tl.lineTo(10, HIP - 20); tl.lineTo(16 + sw, HIP + 150); tl.lineTo(-24 + sw, HIP + 140); tl.closePath(); part(ctx, tl, S.sash || S.belt, { dark: 0.12 });
}
function capeBack(ctx, S, SH, bw, t) {
  const sw = Math.sin(t * 0.9 + 0.6) * 14, sw2 = Math.sin(t * 1.3) * 10; const c = P();
  c.moveTo(-150 * bw, SH - 10); c.bezierCurveTo(-210 * bw, SH + 160, -236 * bw + sw, -280, -222 * bw + sw, -120); c.bezierCurveTo(-110 + sw2, -96, 110 + sw2, -96, 222 * bw + sw, -120); c.bezierCurveTo(236 * bw + sw, -280, 210 * bw, SH + 160, 150 * bw, SH - 10); c.closePath();
  const g = ctx.createLinearGradient(0, SH, 0, -60); g.addColorStop(0, shade(S.cape, 0.06)); g.addColorStop(1, shade(S.cape, -0.18)); part(ctx, c, S.cape, { grad: g, dark: 0.16, dx: 0, dy: -14 });
  ctx.save(); ctx.clip(c); for (let i = -2; i <= 2; i++) line(ctx, rgba('#000', 0.14), 6, [[i * 70 * bw, SH + 80], [i * 100 * bw + sw * 0.6, -80]]); if (S.capeLining) { ctx.fillStyle = S.capeLining; ctx.fillRect(-400, -146, 800, 30); } ctx.restore();
}
function bowlHead(ctx, S, st, t, T) {   // ORIGINAL fishbowl-helmet illusionist: smoke-filled glass dome, two glowing slit eyes, gold collar ring
  const R = 182; ctx.save(); ctx.translate(0, -10);
  const gl = ctx.createRadialGradient(-50, -60, 20, 0, 0, R); gl.addColorStop(0, S.smoke); gl.addColorStop(0.7, shade(S.smoke, -0.35)); gl.addColorStop(1, shade(S.smoke, -0.6));
  ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R - 6, 0, TAU); ctx.clip();
  for (let i = 0; i < 16; i++) { const ph = (t * 0.25 + i / 16) % 1, a = i * 2.4 + t * 0.6, r = 30 + 120 * hash(i, 31); const x = Math.cos(a) * r * 0.8, y = 140 - ph * 300; ctx.fillStyle = rgba('#d8ffe8', 0.28 * Math.sin(ph * Math.PI)); ctx.beginPath(); ctx.arc(x, y, 50 + 30 * hash(i, 32), 0, TAU); ctx.fill(); }
  const br = st.brow || 'neutral', sq = br === 'angry' ? 10 : br === 'smug' ? 6 : br === 'shock' ? -8 : 0, bl = clamp(st.blink || 0);
  if (!st.back) for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 54 + T(20), -20); ctx.rotate(d * (br === 'angry' ? 0.3 : br === 'worried' || br === 'sad' ? -0.25 : 0.08)); const h = Math.max(3, (16 - sq) * (1 - bl));
    const eg = ctx.createRadialGradient(0, 0, 2, 0, 0, 60); eg.addColorStop(0, rgba(S.eyeGlow, 0.9)); eg.addColorStop(1, rgba(S.eyeGlow, 0)); ctx.fillStyle = eg; ctx.fillRect(-60, -60, 120, 120);
    ctx.fillStyle = '#fbfff0'; ctx.beginPath(); ctx.ellipse(0, 0, 34, h, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.restore();
  ctx.strokeStyle = rgba('#ffffff', 0.55); ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, R - 26, Math.PI * 1.12, Math.PI * 1.42); ctx.stroke(); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, R - 26, Math.PI * 1.5, Math.PI * 1.56); ctx.stroke();
  ctx.strokeStyle = rgba('#d8f4ff', 0.5); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
  const ring = P(); ring.roundRect(-130, R - 50, 260, 56, 20); part(ctx, ring, S.trim, { dark: 0.2, dx: 0, dy: -10 }); for (let i = -2; i <= 2; i++) { ctx.fillStyle = shade(S.trim, -0.35); ctx.beginPath(); ctx.arc(i * 46, R - 22, 7, 0, TAU); ctx.fill(); }
  ctx.restore();
}
CAST.may = { tall: 0.99, broad: 1.0, top: 'cardigan', skin: '#dca480', coat: '#8a5a7a', coat2: '#6e4462', shirt: '#efe6d6', pants: '#3a3a4a', boots: '#4a2e2a', hair: '#2a1a16', hairHi: '#4a3028', hairStyle: 'long', glassesUp: '#2a2a32', hat: 'none', beard: 'none', brows: '#2a1a16', eye: '#3a2414', trim: '#8a5a7a', necklace: '#e8c870' };
CAST.happy = { tall: 1.0, broad: 1.18, belly: 18, top: 'jacket', skin: '#e2ac84', coat: '#2a3040', coat2: '#1e2230', vest: '#eef0f2', shirt: '#eef0f2', tie: '#3a4a6a', pants: '#2a3040', boots: '#16161c', belt: '#16161c', buckle: '#9aa0aa', trim: '#2a3040', hair: '#3a2a22', hairHi: '#5a4234', hat: 'none', beard: 'stubble', beardC: '#3a2a22', brows: '#2a1e18', eye: '#3a2a1a', earpiece: true };
CAST.strange = { tall: 1.04, broad: 1.0, top: 'robe', skin: '#e6b48e', coat: '#2a4a8a', coat2: '#1e3668', shirt: '#1c2440', vest: '#3a5aa0', belt: '#7a4a2a', sash: '#6a3a22', pants: '#1c2440', boots: '#2a1e18', cape: '#b8282e', capeLining: '#8a1a20', collar: '#c8323a', hair: '#2a1e1a', hairHi: '#4a362c', hairStyle: 'swept', temples: '#b8b4b0', hat: 'none', beard: 'goatee', beardC: '#3a2a24', brows: '#2a1e1a', eye: '#3a5a6a', trim: '#e8b84a' };
CAST.betty = { tall: 0.95, broad: 0.88, top: 'cardigan', skin: '#f0c6a4', coat: '#e8a6b8', coat2: '#d08aa0', shirt: '#f6f2ea', pants: '#6a7aa0', boots: '#3a2a2a', sneakers: '#f6f2ea', hair: '#e8c66a', hairHi: '#f6dc90', hairStyle: 'bob', headband: '#4a7ac8', hat: 'none', beard: 'none', brows: '#b08a40', eye: '#3a6a8a', trim: '#e8a6b8' };
CAST.lola = { tall: 0.86, broad: 1.02, belly: 22, top: 'cardigan', age: true, skin: '#c48e66', coat: '#3f8a7a', coat2: '#2f6e60', shirt: '#f2e6cc', pants: '#5a4a3a', boots: '#3a2a22', hair: '#c8c4c0', hairHi: '#e8e6e2', hairStyle: 'perm', glasses: '#8a5a3a', hat: 'none', beard: 'none', brows: '#a8a4a0', eye: '#2a1a10', trim: '#3f8a7a', necklace: '#e8c870' };
CAST.illusionist = { tall: 1.06, broad: 1.04, top: 'jacket', noBelt: false, skin: '#2a6a4a', coat: '#2a7a4a', coat2: '#1e5a36', vest: '#d8b44a', shirt: '#2a7a4a', pants: '#1e5a36', boots: '#b89030', belt: '#b89030', buckle: '#f2d470', trim: '#d8b44a', cape: '#5a2a7a', capeLining: '#3a1a52', hat: 'bowl', smoke: '#6ad49a', eyeGlow: '#c8ff9a', beard: 'none', brows: '#000', eye: '#000' };
CAST.peter = { tall: 0.98, broad: 0.94, top: 'hoodie', skin: '#eab48a', coat: '#c8323c', coat2: '#a02430', shirt: '#d8dce4', pants: '#3e5a86', boots: '#2a2a32', sneakers: '#c8323c', hair: '#4a2e1c', hairHi: '#6a4428', hairStyle: 'swoop', hat: 'none', beard: 'none', brows: '#3a2414', eye: '#5a3a1e', trim: '#c8323c', logo: '#f2efe6' };
CAST.ned = { tall: 0.95, broad: 1.22, belly: true, top: 'hoodie', skin: '#c98e62', coat: '#e2a63a', coat2: '#c08424', shirt: '#3a3a48', pants: '#5a5a66', boots: '#1e1e26', sneakers: '#3f7fb8', hair: '#16141a', hairHi: '#34303e', hairStyle: 'buzz', hat: 'none', beard: 'none', brows: '#141218', eye: '#2a1a10', trim: '#e2a63a', glasses: '#2a2a32', headset: '#3f7fb8' };

// ---------- the hero suit (flat cartoon version: red/blue, web-line grid, chest emblem) ----------
function spider(ctx, x, y, s, c = '#141418') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(0, -14, 12, 15, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 18, 15, 22, 0, 0, TAU); ctx.fill();
  ctx.lineWidth = 6; for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const y0 = -16 + i * 10, a = (i - 1.5) * 0.45; ctx.beginPath(); ctx.moveTo(d * 8, y0); ctx.lineTo(d * 40, y0 - 22 + i * 16); ctx.lineTo(d * 52, y0 - 6 + i * 26 + a * 10); ctx.stroke(); }
  ctx.restore();
}
function suitFront(ctx, S, SH, HIP, W0, W1, body, back) {
  ctx.save(); ctx.clip(body);
  // blue side panels (classic two-tone), red centre
  ctx.fillStyle = S.suitBlue; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * (W0 + 30), SH + 70); ctx.quadraticCurveTo(d * 70, SH + 170, d * 80, HIP + 20); ctx.lineTo(d * (W1 + 40), HIP + 20); ctx.closePath(); ctx.fill(); }
  // web grid on the red: lines radiating from the emblem + crossing arcs
  const cx = 0, cy = SH + 120; ctx.strokeStyle = 'rgba(20,8,10,.55)'; ctx.lineWidth = 3.5;
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 400, cy + Math.sin(a) * 400); ctx.stroke(); }
  for (let r = 60; r < 360; r += 52) { ctx.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, rr = r * (1 - 0.12 * Math.abs(Math.sin(a * 7))); i ? ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } ctx.stroke(); }
  // keep the blue panels clean
  ctx.fillStyle = S.suitBlue; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * (W0 + 30), SH + 74); ctx.quadraticCurveTo(d * 74, SH + 172, d * 84, HIP + 20); ctx.lineTo(d * (W1 + 40), HIP + 20); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  if (!back) spider(ctx, 0, SH + 120, 1.15); else spider(ctx, 0, SH + 160, 1.6);
}
function maskHead(ctx, S, st, t, T) {
  const hd = P(); hd.moveTo(T(4), -160); hd.bezierCurveTo(100 + T(4), -160, 134 + T(4), -86, 132 + T(4), 0); hd.bezierCurveTo(130 + T(4), 110, 80 + T(6), 160, T(8), 160); hd.bezierCurveTo(-80 + T(6), 160, -130 + T(4), 110, -132 + T(4), 0); hd.bezierCurveTo(-134 + T(4), -86, -100 + T(4), -160, T(4), -160); hd.closePath();
  const g = ctx.createLinearGradient(0, -160, 0, 160); g.addColorStop(0, shade(S.coat, 0.1)); g.addColorStop(1, shade(S.coat, -0.12)); part(ctx, hd, S.coat, { grad: g, dark: 0.12, dx: -16, dy: -8 });
  if (st.back) { ctx.save(); ctx.clip(hd); ctx.strokeStyle = 'rgba(20,8,10,.55)'; ctx.lineWidth = 4; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-140 + i * 35, -170); ctx.quadraticCurveTo(-140 + i * 35 + 10, 0, -140 + i * 35, 170); ctx.stroke(); } ctx.restore(); return; }
  // web grid that follows the head's curvature: radial lines bow outward, rings are flattened ellipses centred between the eyes
  const cx = T(24), cy = 4; ctx.save(); ctx.clip(hd); ctx.strokeStyle = 'rgba(24,8,12,.62)'; ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, ex = cx + Math.cos(a) * 300, ey = cy + Math.sin(a) * 320, bend = 26 * Math.sin(a * 2); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo((cx + ex) / 2 + Math.cos(a + Math.PI / 2) * bend, (cy + ey) / 2 + Math.sin(a + Math.PI / 2) * bend, ex, ey); ctx.stroke(); }
  for (let r = 40, k = 0; r < 300; r += 38 + k * 4, k++) { ctx.lineWidth = 3.5; ctx.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, sag = 1 - 0.1 * Math.abs(Math.sin(a * 9)); const x = cx + Math.cos(a) * r * sag * (1 + T(0.002) * Math.cos(a)), y = cy + Math.sin(a) * r * 1.12 * sag; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  // soft spherical shading over the grid (lit upper-left, darker rim)
  const sg = ctx.createRadialGradient(-40 + T(10), -70, 20, 0, 0, 200); sg.addColorStop(0, 'rgba(255,220,220,.18)'); sg.addColorStop(0.7, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(40,0,10,.25)'); ctx.fillStyle = sg; ctx.fillRect(-200, -200, 400, 400);
  ctx.restore();
  // big white lenses with thick black borders; their shape carries the expression
  const br = st.brow || 'neutral', ba = st.browAmt ?? 1, bl = clamp(st.blink || 0);
  const squint = (br === 'angry' ? 0.38 : br === 'smug' ? 0.2 : 0) * ba, wide = br === 'shock' || br === 'raised' ? 0.18 * ba : 0, droop = br === 'worried' || br === 'sad' ? 0.3 * ba : 0;
  for (const d of [-1, 1]) {
    ctx.save(); ctx.translate(d * 64 + T(22), -24); ctx.scale(d, 1);
    const top = -58 * (1 + wide) + 58 * Math.max(squint, bl * 0.9), inner = -20 + 40 * squint, outer = -60 * (1 + wide) + 50 * droop;
    const L = P(); L.moveTo(-34, inner); L.quadraticCurveTo(-10, top - 6, 46, outer); L.quadraticCurveTo(70, 20, 30, 50 * (1 + wide * 0.5)); L.quadraticCurveTo(-24, 58, -40, 22); L.closePath();
    ctx.fillStyle = '#141418'; ctx.lineJoin = 'round'; ctx.lineWidth = 26; ctx.strokeStyle = '#141418'; ctx.stroke(L); ctx.fillStyle = '#f6f4f0'; ctx.fill(L);
    ctx.fillStyle = 'rgba(150,170,200,.35)'; ctx.beginPath(); ctx.ellipse(10, 10, 26, 18, -0.4, 0, TAU); ctx.fill();
    ctx.restore();
  }
}
CAST.spidey = { tall: 1.0, broad: 0.96, waist: 0.68, top: 'suit', mask: true, coat: '#d22a36', coat2: '#a81e2a', suitBlue: '#2f5aa8', skin: '#d22a36', pants: '#2f5aa8', boots: '#d22a36', hair: null, hat: 'none', beard: 'none', trim: '#d22a36', brows: '#141418', eye: '#141418', shirt: '#d22a36' };
CAST.ned = { tall: 0.9, broad: 1.38, belly: 46, round: true, grinDefault: true, armW: 1.25, legW: 1.35, handS: 1.08, headW: 1.2, headH: 1.04, top: 'hoodie', skin: '#c98e62', coat: '#e2a63a', coat2: '#c08424', shirt: '#3a3a48', pants: '#5a5a66', boots: '#1e1e26', sneakers: '#3f7fb8', hair: '#16141a', hairHi: '#34303e', hairStyle: 'buzz', hat: 'none', beard: 'none', brows: '#141218', eye: '#2a1a10', trim: '#e2a63a' };
CAST.nedDesk = { ...CAST.ned, headsetOn: '#3f7fb8' };
CAST.mj = { tall: 0.97, broad: 0.9, top: 'hoodie', skin: '#a86e4a', coat: '#4f6a4a', coat2: '#3c5238', shirt: '#e8dcc8', pants: '#2a2a36', boots: '#2a2a32', sneakers: '#e8dcc8', hair: '#1e1612', hairHi: '#3a2a22', hairStyle: 'curly', hat: 'none', beard: 'none', brows: '#1e1612', eye: '#2a1a10', trim: '#4f6a4a' };

// ---------- Captain America episode additions (our own flat designs; generic star-on-circle shield, no logos) ----------
export function star5(ctx, x, y, r, rot = 0) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + rot + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); }
export function starShield(ctx, x, y, R, t = 0, tone = 0) {
  ctx.save(); ctx.translate(x, y);
  const rings = [['#c8323c', 1], ['#f2efe6', 0.8], ['#c8323c', 0.6], ['#2f5aa8', 0.4]];
  ctx.fillStyle = 'rgba(20,10,20,.25)'; ctx.beginPath(); ctx.ellipse(8, 10, R, R, 0, 0, TAU); ctx.fill();
  for (const [c, k] of rings) { const g = ctx.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.05, 0, 0, R * k); g.addColorStop(0, shade(c, 0.14 + tone)); g.addColorStop(1, shade(c, -0.08 + tone)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * k, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#f6f3ea'; star5(ctx, 0, 0, R * 0.36); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.arc(0, 0, R * 0.92, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
  ctx.restore();
}
function capFront(ctx, S, SH, HIP, W0, W1, body, back) {
  ctx.save(); ctx.clip(body);
  if (!back) {
    // stripes across the belly (red/white), chest panel
    const y0 = SH + 190, y1 = HIP - 10;
    for (let k = 0, y = y0; y < y1; k++, y += 26) { ctx.fillStyle = k % 2 ? (S.stripeB || '#f2efe6') : (S.stripeA || '#c8323c'); ctx.fillRect(-W1 - 60, y, (W1 + 60) * 2, 26); }
    ctx.fillStyle = 'rgba(20,10,30,.18)'; ctx.fillRect(-W1 - 60, y0 - 6, (W1 + 60) * 2, 6);
    // centre chest star
    ctx.fillStyle = S.starC || '#f2efe6'; star5(ctx, 0, SH + 105, 62); ctx.fill(); ctx.strokeStyle = 'rgba(30,20,40,.25)'; ctx.lineWidth = 4; ctx.stroke();
    // shoulder straps
    if (S.straps) { ctx.fillStyle = S.straps; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 70, SH - 6); ctx.lineTo(d * 102, SH - 6); ctx.lineTo(d * 86, SH + 190); ctx.lineTo(d * 58, SH + 190); ctx.closePath(); ctx.fill(); } }
  } else { ctx.fillStyle = shade(S.coat, -0.08); ctx.fillRect(-W1 - 60, SH + 190, (W1 + 60) * 2, 30); }
  ctx.restore();
  // belt with a buckle
  const bl = P(); bl.roundRect(-W1 - 2, HIP - 12, (W1 + 2) * 2, 30, 6); part(ctx, bl, S.belt || '#6a4428', { dark: 0 }); ctx.fillStyle = S.buckle || '#c8a050'; ctx.beginPath(); ctx.roundRect(-24, HIP - 18, 48, 42, 6); ctx.fill();
}
function wingsBack(ctx, S, SH, bw, t, st) {
  const fl = Math.sin(t * 1.1) * 0.04 + (st.wingSpread || 0);
  for (const d of [-1, 1]) {
    ctx.save(); ctx.translate(d * 60, SH + 40); ctx.scale(d, 1); ctx.rotate(-0.35 - fl);
    for (let i = 0; i < 6; i++) { const f = P(); const L = 520 - i * 50, y = i * 46; f.moveTo(0, y); f.quadraticCurveTo(L * 0.5, y - 40 - i * 4, L, y + 30); f.quadraticCurveTo(L * 0.55, y + 46, 0, y + 50); f.closePath();
      part(ctx, f, i % 2 ? (S.wingB || '#c9ccd4') : (S.wingA || '#e8eaee'), { dark: 0.12, dx: 0, dy: -10 }); if (i === 1 || i === 3) { ctx.save(); ctx.clip(f); ctx.fillStyle = i === 1 ? '#c8323c' : '#2f5aa8'; ctx.fillRect(L * 0.55, y - 80, L, 200); ctx.restore(); } }
    ctx.restore();
  }
}
const CAPBASE = { top: 'cap', tall: 1.04, broad: 1.12, waist: 0.82, coat: '#2f5aa8', coat2: '#244a8c', pants: '#2f5aa8', boots: '#c8323c', glove: '#c8323c', trim: '#c8323c', belt: '#6a4428', buckle: '#c8a050', hat: 'none', beard: 'none', eye: '#3a5a8a', armW: 1.1, legW: 1.06 };
CAST.steve = { ...CAPBASE, skin: '#ecc19c', hair: '#e8c66a', hairHi: '#f6dc90', hairStyle: 'swept', brows: '#b08a40', straps: '#8a5a36' };
CAST.steveBeard = { ...CAST.steve, coat: '#3a4a66', coat2: '#2c3a52', pants: '#3a4a66', starC: '#c9ccd4', stripeA: '#3a4a66', stripeB: '#4a5a76', beard: 'short', beardC: '#b08a40', beardHi: '#d0aa60', glove: '#5a4a3a', boots: '#3a2e26' };
CAST.steveOld = { tall: 0.94, broad: 1.0, age: true, top: 'jacket', skin: '#e8bc98', coat: '#5a6a80', coat2: '#46546a', vest: '#f2efe6', shirt: '#f2efe6', tie: '#2f5aa8', pants: '#5a6a80', boots: '#2a2420', belt: '#2a2420', buckle: '#9aa0aa', trim: '#5a6a80', hair: '#d8d6d2', hairHi: '#f2f0ec', hairStyle: 'swept', hat: 'none', beard: 'none', brows: '#c8c6c2', eye: '#3a5a8a' };
CAST.steve1940 = { tall: 0.9, broad: 0.78, armW: 0.82, legW: 0.85, top: 'jacket', skin: '#ecc19c', coat: '#7a6a52', coat2: '#5e5040', vest: '#e8dcc0', shirt: '#f2efe6', tie: '#3a4a6a', pants: '#5a5a4a', boots: '#2a2018', belt: '#3a2a1e', buckle: '#b89a60', trim: '#7a6a52', hair: '#e8c66a', hairHi: '#f6dc90', hairStyle: 'swept', hat: 'none', beard: 'none', brows: '#b08a40', eye: '#3a5a8a' };
CAST.sam = { ...CAPBASE, coat: '#f2efe6', coat2: '#d8d4cc', pants: '#2f5aa8', starC: '#2f5aa8', stripeA: '#c8323c', stripeB: '#2f5aa8', skin: '#8a5a3c', hair: '#1a1412', hairHi: '#2e2622', hairStyle: 'buzz', brows: '#141010', eye: '#2a1a10', wings: true, straps: '#2f5aa8' };
CAST.samCasual = { tall: 1.02, broad: 1.06, top: 'jacket', skin: '#8a5a3c', coat: '#4a5a3a', coat2: '#3a482c', vest: '#2a2a32', shirt: '#e8e6e0', pants: '#3a3a44', boots: '#2a2420', belt: '#2a2420', buckle: '#9aa0aa', trim: '#4a5a3a', hair: '#1a1412', hairHi: '#2e2622', hairStyle: 'buzz', hat: 'none', beard: 'stubble', beardC: '#1a1412', brows: '#141010', eye: '#2a1a10' };
CAST.bucky = { tall: 1.0, broad: 1.06, top: 'jacket', skin: '#e2b08c', coat: '#2a2c34', coat2: '#1e2026', vest: '#3a3c44', shirt: '#4a4c54', pants: '#2a2c34', boots: '#1a1a1e', belt: '#1a1a1e', buckle: '#8a8e96', trim: '#2a2c34', hair: '#3a2a22', hairHi: '#5a4234', hairStyle: 'long', hat: 'none', beard: 'stubble', beardC: '#3a2a22', brows: '#2a1e18', eye: '#4a6a8a', glove: '#9aa2ae' };
CAST.peggy = { tall: 0.95, broad: 0.9, top: 'jacket', skin: '#f0c6a4', coat: '#5a6a4a', coat2: '#46543a', vest: '#e8dcc0', shirt: '#f2efe6', tie: '#3a4a3a', pants: '#5a6a4a', boots: '#2a2018', belt: '#3a2a1e', buckle: '#b89a60', trim: '#5a6a4a', hair: '#6a3e22', hairHi: '#8a5434', hairStyle: 'bob', hat: 'none', beard: 'none', brows: '#4a2a18', eye: '#4a3020', necklace: false };
CAST.tony = { tall: 0.97, broad: 1.0, top: 'jacket', skin: '#e2ac84', coat: '#2a2a32', coat2: '#1e1e26', vest: '#8a2a30', shirt: '#8a2a30', pants: '#2a2a32', boots: '#16161c', belt: '#16161c', buckle: '#9aa0aa', trim: '#2a2a32', hair: '#2a1e18', hairHi: '#4a362c', hairStyle: 'swept', hat: 'none', beard: 'goatee', beardC: '#2a1e18', brows: '#2a1e18', eye: '#4a3020' };
CAST.walker = { ...CAPBASE, coat: '#2a4a8a', coat2: '#1e3868', starC: '#c9ccd4', stripeA: '#c8323c', stripeB: '#e8e4dc', skin: '#ecc19c', hair: '#7a5a38', hairHi: '#9a7a50', hairStyle: 'buzz', brows: '#6a4a2a', eye: '#4a6a8a', straps: '#5a4030', glove: '#5a4030', boots: '#3a2e26' };
CAST.isaiah = { tall: 0.95, broad: 1.08, age: true, top: 'cardigan', skin: '#6e4630', coat: '#7a6a5a', coat2: '#5e5044', shirt: '#e8e0d0', pants: '#4a4a52', boots: '#2a2420', hair: '#c8c4c0', hairHi: '#e8e6e2', hairStyle: 'buzz', hat: 'none', beard: 'short', beardC: '#c8c4c0', beardHi: '#e8e6e2', brows: '#a8a4a0', eye: '#2a1a10', trim: '#7a6a5a' };
CAST.fan = (v) => ({ tall: [0.96, 1.02, 0.92][v % 3], broad: 1, top: 'hoodie', skin: ['#f0c29c', '#9a6440', '#e2a47a', '#6e4630'][v % 4], coat: ['#c8323c', '#2f5aa8', '#4a8a5a', '#d8a040'][v % 4], coat2: '#3a3a4a', shirt: '#e8e6e0', pants: '#3e4a66', boots: '#2a2a32', sneakers: '#f2efe6', hair: ['#5a3a1e', '#1a1612', '#a0602c', '#2a221c'][v % 4], hairHi: '#6a5040', hairStyle: ['swoop', 'buzz', 'curly', 'bob'][v % 4], hat: 'none', beard: 'none', brows: '#3a2414', eye: '#3a2414', trim: '#e8e0c8' });
CAST.critic = { tall: 1.0, broad: 1.06, top: 'jacket', skin: '#e2ac84', coat: '#3a3a4a', coat2: '#2a2a36', vest: '#e8e6e0', shirt: '#e8e6e0', tie: '#8a2a30', pants: '#2a2a36', boots: '#16161c', belt: '#16161c', buckle: '#9aa0aa', trim: '#3a3a4a', hair: '#3a2a22', hairHi: '#5a4234', hairStyle: 'swept', hat: 'none', beard: 'none', brows: '#2a1e18', eye: '#3a2a1a', glasses: '#2a2a32' };

// ---- Captain America episode hand props (our own generic designs) ----
function capProps(ctx, st, SH, W0, t) {
  const k = st.prop; SH += st.propY || 0;
  if (k === 'card') { ctx.save(); ctx.translate(70, SH + 150); ctx.rotate(-0.06); const c = P(); c.roundRect(-150, -100, 300, 200, 12); part(ctx, c, '#fbf0d8', { dark: 0.08 });
    ctx.fillStyle = '#c8322e'; ctx.fillRect(-150, -100, 300, 22); const tx = st.cardText || ''; ctx.fillStyle = '#3a1a12'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let fs = 64; ctx.font = `${fs}px Lilita`; while (ctx.measureText(tx).width > 270 && fs > 26) { fs -= 4; ctx.font = `${fs}px Lilita`; } ctx.fillText(tx, 0, 14); ctx.restore(); }
  if (k === 'baby') { ctx.save(); ctx.translate(-10, SH + 200); ctx.rotate(-0.35); const b = P(); b.ellipse(0, 0, 135, 80, 0, 0, TAU); part(ctx, b, '#d8e6f2', { dark: 0.12 });
    line(ctx, 'rgba(60,80,110,.35)', 6, [[-80, -30], [40, 50]]); const f = P(); f.ellipse(-82, -8, 42, 40, 0, 0, TAU); part(ctx, f, '#f2c8a8', { dark: 0.1 });
    ctx.fillStyle = '#3a2a22'; for (const x of [-96, -70]) { ctx.beginPath(); ctx.arc(x, -12, 4.5, 0, TAU); ctx.fill(); } ctx.restore(); }
  if (k === 'bundle') { ctx.save(); ctx.translate(0, SH + 330); const b = P(); b.ellipse(0, 0, 165, 150, 0, 0, TAU); part(ctx, b, '#c8b48e', { dark: 0.16 });
    for (const a of [-0.6, 0.2, 0.9]) line(ctx, 'rgba(90,64,36,.4)', 6, [[Math.cos(a) * 40 - 120, Math.sin(a) * 40 - 60], [Math.cos(a) * 60 + 100, Math.sin(a) * 50 + 70]]);
    line(ctx, '#7a5432', 10, [[-150, -40], [150, 40]]); ctx.restore(); }
  if (k === 'phone') { ctx.save(); ctx.translate(140, SH + 40); ctx.rotate(0.12); const ph = P(); ph.roundRect(-40, -70, 80, 140, 12); part(ctx, ph, '#2a2a32', { dark: 0 }); ctx.fillStyle = '#9ad0ff'; ctx.fillRect(-32, -60, 64, 118); ctx.restore(); }
  if (k === 'hammer') { ctx.save(); ctx.translate(150, SH - 380); ctx.rotate(0.1); ctx.fillStyle = 'rgba(160,210,255,.35)'; ctx.beginPath(); ctx.arc(0, -60, 170 + 12 * Math.sin(t * 20), 0, TAU); ctx.fill();
    const hd = P(); hd.roundRect(-95, -130, 190, 105, 14); part(ctx, hd, '#9aa4b2', { dark: 0.2 }); const hn = P(); hn.roundRect(-16, -26, 32, 200, 10); part(ctx, hn, '#6a4428', { dark: 0.15 });
    ctx.strokeStyle = '#e8f4ff'; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { const a = t * 7 + i * 2.1; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 110, -70 + Math.sin(a) * 90); ctx.lineTo(Math.cos(a + 0.4) * 170, -70 + Math.sin(a + 0.4) * 140); ctx.lineTo(Math.cos(a + 0.2) * 220, -70 + Math.sin(a + 0.7) * 180); ctx.stroke(); } ctx.restore(); }
  if (k === 'briefcase') { ctx.save(); ctx.translate(-W0 - 40, SH + 470); ctx.fillStyle = 'rgba(160,210,255,.3)'; ctx.beginPath(); ctx.arc(0, 0, 150, 0, TAU); ctx.fill(); const bc = P(); bc.roundRect(-110, -70, 220, 150, 14); part(ctx, bc, '#c9ccd4', { dark: 0.18 });
    line(ctx, '#7a808a', 10, [[-40, -70], [-40, -100], [40, -100], [40, -70]]); ctx.fillStyle = '#7ad0ff'; ctx.fillRect(-80, -20, 160, 14); ctx.restore(); }
}
