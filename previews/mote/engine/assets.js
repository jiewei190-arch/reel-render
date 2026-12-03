// assets.js: bespoke DRAWN subject assets for MOTE: animated canvas paintings placed in the 3D scene as cards, so they go through the riso print too.
// Every function is pure: (ctx, cw, ch, t, opts). They draw into a transparent canvas of size cw x ch.
//   jelly():  a Turritopsis-style hydromedusa. A translucent pink-to-teal bell with a rim glow and a red-orange gut cross (manubrium, 4 radial canals, gonads).
//             It has 56 wavy tentacles with travelling waves that lag behind the bell's swim pulse. A fold param crumples it into a blob.
//   polyp():  a soft branching hydroid colony that unfurls from the blob. Stems are annulated, with hydranths that have tentacle crowns and medusa buds.
//   fish():   a big riso fish silhouette with a tail-wag cycle.
//   slide():  a microscope-slide circle where cells morph shape and colour from one type to another.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const H = (i, s = 0) => { let h = Math.imul((i | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((s | 0) + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 13; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const easeOut = (u) => 1 - Math.pow(1 - u, 3), io = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
// swim pulse: c = 0 relaxed .. 1 fully contracted (fast contraction, slow relax)
export const pulseAt = (t, rate = 0.75, seed = 0) => { const ph = ((t * rate + seed) % 1 + 1) % 1; return ph < 0.26 ? easeOut(ph / 0.26) : 1 - io((ph - 0.26) / 0.74); };
function strokeTaper(ctx, pts, w0, w1, color) { for (let k = 0; k < pts.length - 1; k++) { const u = k / (pts.length - 1); ctx.strokeStyle = color; ctx.lineWidth = w0 + (w1 - w0) * u; ctx.beginPath(); ctx.moveTo(pts[k][0], pts[k][1]); ctx.lineTo(pts[k + 1][0], pts[k + 1][1]); ctx.stroke(); } }
export function jelly(ctx, cw, ch, t, o = {}) {
  const f = o.fold || 0, seed = o.seed || 0, N = o.tentacles ?? 56, R = cw * 0.34, cx = cw / 2, cy = ch * 0.26 + f * ch * 0.38;
  const c = pulseAt(t, o.rate ?? 0.75, seed) * (o.pulse ?? 1) * (1 - f); const rx = R * (1 - 0.15 * c) * (1 - 0.5 * f), ry = R * 0.8 * (1 + 0.12 * c) * (1 - 0.45 * f);
  const rimY = cy + ry * 0.18; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // tentacles: travelling wave, lag behind the pulse, slight inward pull on contraction, drift with motion
  const tent = (front) => { for (let i = 0; i < N; i++) { if ((i % 2 === 0) !== front) continue; const u0 = (i + 0.5) / N; const bx = cx + (u0 * 2 - 1) * rx * 0.96; const by = rimY + Math.sqrt(Math.max(0, 1 - Math.pow((bx - cx) / rx, 2))) * ry * 0.12;
      const L = R * (1.5 + 0.9 * H(i, 7 + seed)) * (1 - 0.92 * f); const pts = []; for (let s = 0; s <= 16; s++) { const k = s / 16; const lag = pulseAt(t - k * 0.35, o.rate ?? 0.75, seed) * (o.pulse ?? 1) * (1 - f);
        const sway = Math.sin(t * 1.7 + i * 0.83 - k * 5.2) * R * 0.07 * Math.pow(k, 1.2) + Math.sin(t * 0.6 + i) * R * 0.05 * k * k; const pull = (cx - bx) * 0.22 * lag * k; const drift = (o.drift || 0) * R * 0.5 * k * k;
        pts.push([bx + sway + pull + drift, by + L * k * (1 - 0.2 * lag)]); }
      strokeTaper(ctx, pts, R * 0.028, R * 0.006, front ? (i % 4 === 1 ? 'rgba(255,170,215,0.95)' : 'rgba(255,240,248,0.92)') : 'rgba(255,190,225,0.55)');
      ctx.fillStyle = 'rgba(255,90,60,0.9)'; ctx.beginPath(); ctx.arc(pts[0][0], pts[0][1], R * 0.022, 0, 7); ctx.fill(); } };
  tent(false);
  // oral arms (frilly, hanging from the gut)
  for (let a = 0; a < 4; a++) { const ox = cx + (a - 1.5) * rx * 0.12; ctx.beginPath(); ctx.moveTo(ox, cy); for (let s = 1; s <= 10; s++) { const k = s / 10; ctx.lineTo(ox + Math.sin(t * 2.2 + a + k * 6) * R * 0.05 * k + (a - 1.5) * R * 0.05 * k, cy + ry * 0.2 + R * 0.55 * k * (1 - 0.8 * f)); }
    ctx.strokeStyle = 'rgba(255,110,90,0.8)'; ctx.lineWidth = R * 0.04 * (1 - f * 0.5); ctx.stroke(); }
  // bell: dome + velum, translucent pink->teal gradient, highlight, rim glow
  const bell = () => { ctx.beginPath(); ctx.moveTo(cx - rx, rimY); ctx.bezierCurveTo(cx - rx * 1.02, cy - ry * 0.75, cx - rx * 0.55, cy - ry * 1.08, cx, cy - ry * 1.08); ctx.bezierCurveTo(cx + rx * 0.55, cy - ry * 1.08, cx + rx * 1.02, cy - ry * 0.75, cx + rx, rimY);
    ctx.quadraticCurveTo(cx + rx * 0.7, rimY + ry * 0.2, cx + rx * 0.55, rimY + ry * 0.05); ctx.quadraticCurveTo(cx, rimY - ry * 0.12, cx - rx * 0.55, rimY + ry * 0.05); ctx.quadraticCurveTo(cx - rx * 0.7, rimY + ry * 0.2, cx - rx, rimY); ctx.closePath(); };
  ctx.save(); bell(); const g = ctx.createRadialGradient(cx - rx * 0.2, cy - ry * 0.6, R * 0.05, cx, cy - ry * 0.2, R * 1.15);
  g.addColorStop(0, f > 0.5 ? 'rgba(255,140,200,0.95)' : 'rgba(255,215,235,0.9)'); g.addColorStop(0.45, 'rgba(255,140,205,0.72)'); g.addColorStop(1, 'rgba(70,215,225,0.6)'); ctx.fillStyle = g; ctx.shadowColor = 'rgba(255,120,200,0.9)'; ctx.shadowBlur = R * 0.25 * (o.glow ?? 1); ctx.fill(); ctx.restore();
  ctx.save(); bell(); ctx.clip();
  // radial canals + gonads + ring canal + gut cross (Turritopsis' red-orange centre)
  for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (k - 1.5) * 0.55; const ex = cx + Math.cos(a) * rx * 1.1, ey = rimY; ctx.strokeStyle = 'rgba(230,60,90,0.55)'; ctx.lineWidth = R * 0.025; ctx.beginPath(); ctx.moveTo(cx, cy - ry * 0.25); ctx.quadraticCurveTo((cx + ex) / 2, cy - ry * 0.55, ex, ey); ctx.stroke();
    ctx.fillStyle = 'rgba(255,85,45,0.82)'; ctx.beginPath(); ctx.ellipse(cx + (ex - cx) * 0.42, cy - ry * 0.32, R * 0.09, R * 0.05, Math.atan2(ey - cy, ex - cx), 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,70,40,0.92)'; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * R * 0.1, cy - ry * 0.05 + Math.sin(a) * R * 0.06, R * 0.11, R * 0.06, a, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,200,120,0.9)'; ctx.beginPath(); ctx.arc(cx, cy - ry * 0.05, R * 0.05, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,90,70,0.7)'; ctx.lineWidth = R * 0.03; ctx.beginPath(); ctx.ellipse(cx, rimY, rx * 0.97, ry * 0.08, 0, 0, Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(cx - rx * 0.38, cy - ry * 0.68, rx * 0.22, ry * 0.12, -0.5, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); bell(); ctx.strokeStyle = 'rgba(255,245,250,0.95)'; ctx.lineWidth = R * 0.022; ctx.shadowColor = 'rgba(120,240,245,0.9)'; ctx.shadowBlur = R * 0.12; ctx.stroke(); ctx.restore();
  if (f > 0.4) { ctx.fillStyle = `rgba(255,120,190,${(f - 0.4) * 1.3})`; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(cx + (H(k, 3) - 0.5) * rx * 1.4, cy + (H(k, 4) - 0.4) * ry, R * (0.08 + 0.08 * H(k, 5)), 0, 7); ctx.fill(); } }
  tent(true);
}
// soft branching hydroid colony: unfurls from the blob; grow 0..1, buds 0..1 (medusa buds swelling on the stems)
const BR = (() => { const out = []; const add = (x, y, ang, len, w, depth, parent) => { const id = out.length; out.push({ x, y, ang, len, w, depth, parent, order: depth + H(id, 11) * 0.6, curl: (H(id, 12) - 0.5) * 2.4 }); if (depth < 2) { const n = depth === 0 ? 2 : 2; for (let k = 0; k < n; k++) { const a2 = ang + (k ? 1 : -1) * (0.35 + H(id, 13 + k) * 0.35); add(null, null, a2, len * (0.62 + 0.15 * H(id, 15 + k)), w * 0.72, depth + 1, id); } } return id; };
  [-0.55, -0.12, 0.3, 0.7].forEach((a, i) => add(0.5 + (i - 1.5) * 0.06, 0.93, a * 0.7, 0.3 + 0.08 * H(i, 9), 0.022, 0, -1)); return out; })();
export function polyp(ctx, cw, ch, t, o = {}) { const grow = o.grow ?? 1, buds = o.buds ?? 0, S = Math.min(cw, ch); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // base: the blob becomes the stolon mound
  ctx.fillStyle = 'rgba(255,120,190,0.95)'; ctx.beginPath(); ctx.ellipse(cw / 2, ch * 0.935, cw * (0.12 + 0.08 * grow), ch * 0.03, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,120,190,0.9)'; ctx.lineWidth = S * 0.016; ctx.beginPath(); ctx.moveTo(cw * 0.5 - cw * 0.3 * grow, ch * 0.95); ctx.quadraticCurveTo(cw / 2, ch * 0.92, cw * 0.5 + cw * 0.32 * grow, ch * 0.95); ctx.stroke();
  const tips = []; const pos = []; BR.forEach((b, i) => { const u = clamp(grow * 3.2 - b.order * 0.95); const P0 = b.parent < 0 ? [b.x * cw, b.y * ch] : pos[b.parent]; if (!P0 || u <= 0) { pos[i] = null; return; }
    const len = b.len * S * easeOut(u), sway = Math.sin(t * 0.9 + i * 1.3) * 0.08 * (b.depth + 1); const curl = b.curl * (1 - easeOut(u)) * 1.4; const ang = b.ang + sway;
    const pts = []; let x = P0[0], y = P0[1], a = ang; for (let s = 0; s <= 12; s++) { pts.push([x, y]); const k = s / 12; a += curl * 0.12 + Math.sin(t * 1.1 + i + k * 3) * 0.01; x += Math.sin(a) * len / 12; y -= Math.cos(a) * len / 12; }
    pos[i] = [x, y]; strokeTaper(ctx, pts, S * b.w, S * b.w * 0.7, 'rgba(200,60,140,0.85)'); strokeTaper(ctx, pts, S * b.w * 0.6, S * b.w * 0.4, 'rgba(255,175,215,0.95)');
    for (let s = 2; s < 12; s += 2) { ctx.strokeStyle = 'rgba(200,60,140,0.6)'; ctx.lineWidth = S * 0.003; ctx.beginPath(); const [px, py] = pts[s]; ctx.arc(px, py, S * b.w * 0.45, a - 1.2, a + 1.2); ctx.stroke(); }   // annulations
    const isTip = !BR.some(c => c.parent === i); if (isTip && u > 0.75) tips.push({ x, y, a, k: clamp((u - 0.75) / 0.25), i });
    if (buds > 0 && b.depth >= 1 && i % 2 === 0) { const bu = clamp(buds * 2 - (i % 5) * 0.15); if (bu > 0) { const [bx2, by2] = pts[6]; const bs = S * 0.03 * bu * (1 + 0.15 * Math.sin(t * 5 + i)); ctx.fillStyle = 'rgba(255,210,235,0.95)'; ctx.beginPath(); ctx.ellipse(bx2 + S * 0.03, by2, bs, bs * 0.85, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,85,45,0.9)'; ctx.beginPath(); ctx.arc(bx2 + S * 0.03, by2, bs * 0.35, 0, 7); ctx.fill(); } } });
  // hydranths: vase body + crown of tentacles that unfurl
  tips.forEach(({ x, y, a, k, i }) => { const s = S * 0.045 * easeOut(k); ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    for (let j = 0; j < 12; j++) { const ta = -Math.PI / 2 + (j / 11 - 0.5) * 2.6 * k; ctx.beginPath(); ctx.moveTo(0, -s * 0.9); let px = 0, py = -s * 0.9; for (let q = 1; q <= 6; q++) { const kk = q / 6; px += Math.cos(ta + Math.sin(t * 2 + j + kk * 3) * 0.3) * s * 0.28; py += Math.sin(ta + Math.sin(t * 2 + j + kk * 3) * 0.3) * s * 0.28; ctx.lineTo(px, py); }
      ctx.strokeStyle = 'rgba(255,245,250,0.95)'; ctx.lineWidth = S * 0.0045; ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,110,150,0.95)'; ctx.beginPath(); ctx.moveTo(-s * 0.35, 0); ctx.quadraticCurveTo(-s * 0.6, -s * 0.8, 0, -s * 1.05); ctx.quadraticCurveTo(s * 0.6, -s * 0.8, s * 0.35, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,80,40,0.9)'; ctx.beginPath(); ctx.arc(0, -s * 0.55, s * 0.18, 0, 7); ctx.fill(); ctx.restore(); }); }
export function fish(ctx, cw, ch, t) { const cx = cw * 0.52, cy = ch * 0.5, L = cw * 0.42, Hh = ch * 0.3, w = Math.sin(t * 7) * 0.25;
  ctx.save(); ctx.fillStyle = '#1F2A44'; ctx.beginPath(); ctx.moveTo(cx + L, cy); ctx.bezierCurveTo(cx + L * 0.7, cy - Hh * 1.25, cx - L * 0.5, cy - Hh * 1.2, cx - L * 0.75, cy - Hh * 0.1); ctx.lineTo(cx - L * 0.78, cy + Hh * 0.1); ctx.bezierCurveTo(cx - L * 0.5, cy + Hh * 1.15, cx + L * 0.7, cy + Hh * 1.1, cx + L, cy); ctx.fill();
  ctx.save(); ctx.translate(cx - L * 0.76, cy); ctx.rotate(w); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-L * 0.42, -Hh * 0.95); ctx.quadraticCurveTo(-L * 0.3, 0, -L * 0.42, Hh * 0.95); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(cx - L * 0.1, cy - Hh * 0.95); ctx.quadraticCurveTo(cx + L * 0.05, cy - Hh * 1.65, cx + L * 0.35, cy - Hh * 1.0); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx, cy + Hh * 0.9); ctx.quadraticCurveTo(cx + L * 0.1, cy + Hh * 1.4, cx + L * 0.3, cy + Hh * 0.95); ctx.fill();
  ctx.fillStyle = 'rgba(0,163,180,0.85)'; ctx.beginPath(); ctx.moveTo(cx + L * 0.85, cy + Hh * 0.15); ctx.bezierCurveTo(cx + L * 0.5, cy + Hh * 0.85, cx - L * 0.4, cy + Hh * 0.8, cx - L * 0.7, cy + Hh * 0.15); ctx.bezierCurveTo(cx - L * 0.3, cy + Hh * 0.35, cx + L * 0.4, cy + Hh * 0.4, cx + L * 0.85, cy + Hh * 0.15); ctx.fill();
  ctx.fillStyle = 'rgba(255,72,176,0.9)'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(cx - L * 0.45 + i * L * 0.12, cy - Hh * (0.35 + 0.2 * Math.sin(i * 1.7)), Hh * 0.07, 0, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(243,238,227,0.6)'; ctx.lineWidth = Hh * 0.04; ctx.beginPath(); ctx.arc(cx + L * 0.55, cy, Hh * 0.55, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#FFD23F'; ctx.beginPath(); ctx.arc(cx + L * 0.72, cy - Hh * 0.25, Hh * 0.17, 0, 7); ctx.fill(); ctx.fillStyle = '#1F2A44'; ctx.beginPath(); ctx.arc(cx + L * 0.74, cy - Hh * 0.25, Hh * 0.08, 0, 7); ctx.fill(); ctx.restore(); }
// microscope slide: cells morph between types (stem-round -> muscle-long -> nerve-star -> ...), colour shifts pink -> teal -> yellow
export function slide(ctx, cw, ch, t, o = {}) { const u = o.u ?? 0, cx = cw / 2, cy = ch / 2, R = Math.min(cw, ch) * 0.47;
  ctx.save(); ctx.fillStyle = '#F3EEE3'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.clip();
  const vg = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R); vg.addColorStop(0, 'rgba(0,163,180,0)'); vg.addColorStop(1, 'rgba(0,163,180,0.35)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, cw, ch);
  const TYPES = [{ e: 0, st: 0, col: [255, 72, 176] }, { e: 0.55, st: 0, col: [0, 163, 180] }, { e: 0.05, st: 0.32, col: [255, 210, 63] }];
  for (let i = 0; i < 16; i++) { const gx = (i % 4) - 1.5, gy = Math.floor(i / 4) - 1.5; const x = cx + gx * R * 0.45 + Math.sin(t * 0.7 + i) * R * 0.02 + (gy % 2 ? R * 0.1 : 0), y = cy + gy * R * 0.45 + Math.cos(t * 0.6 + i) * R * 0.02;
    const ph = clamp((u * 2.2 - H(i, 3) * 1.1)); const from = i % 3, to = (i + 1) % 3; const k = io(ph); const A = TYPES[from], B = TYPES[to]; const e = A.e + (B.e - A.e) * k, st = A.st + (B.st - A.st) * k; const col = A.col.map((v, j) => Math.round(v + (B.col[j] - v) * k));
    const r0 = R * 0.15 * (1 - 0.18 * Math.sin(ph * Math.PI)); const rot = H(i, 4) * 3 + t * 0.2; ctx.beginPath(); for (let q = 0; q <= 48; q++) { const th = q / 48 * Math.PI * 2; const r = r0 * (1 + e * Math.cos(2 * (th - rot)) + st * Math.cos(5 * (th - rot)) + 0.04 * Math.sin(3 * th + t * 2 + i)); ctx.lineTo(x + Math.cos(th) * r, y + Math.sin(th) * r); }
    ctx.closePath(); ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.9)`; ctx.fill(); ctx.strokeStyle = '#1F2A44'; ctx.lineWidth = R * 0.012; ctx.stroke();
    ctx.fillStyle = '#1F2A44'; ctx.beginPath(); ctx.ellipse(x + Math.sin(t + i) * r0 * 0.1, y, r0 * 0.3, r0 * 0.24, rot, 0, 7); ctx.fill(); if (ph > 0.05 && ph < 0.95) { ctx.strokeStyle = 'rgba(31,42,68,0.6)'; ctx.lineWidth = R * 0.008; ctx.beginPath(); ctx.arc(x, y, r0 * 1.35, t * 3, t * 3 + 1.4); ctx.stroke(); } }
  ctx.restore(); ctx.strokeStyle = '#1F2A44'; ctx.lineWidth = R * 0.035; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.lineWidth = R * 0.012; ctx.beginPath(); ctx.arc(cx, cy, R * 1.04, 0, 7); ctx.stroke(); }
