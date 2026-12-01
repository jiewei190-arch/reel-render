// engine/props.js — scene library pieces: sky, clouds, sea layers, ships, flags, town silhouettes, lanterns, chest, coins, bottles.
import { W, H, clamp, lerp, hash, rng, noise, fbm, TAU, rgba, shade, mix, lin, rad, ease } from './core.js';
import { vshape, glow, smoke } from './fx.js';

export function sky(ctx, stops) { ctx.fillStyle = lin(ctx, 0, 0, 0, H, stops); ctx.fillRect(-W, -H, W * 3, H * 3); }

// soft layered cloud bank: overlapping circles with top rim light
export function clouds(ctx, t, { y = 200, n = 9, color = '#2b3550', rim = '#7f93c7', rimA = 0.5, speed = 10, scale = 1, seed = 1, w = W * 1.6 } = {}) {
  for (let i = 0; i < n; i++) {
    const cx = ((hash(i, seed) * w + t * speed * (0.6 + hash(i, seed + 1) * 0.8)) % w) - w * 0.2, cy = y + (hash(i, seed + 2) - 0.5) * 120 * scale;
    const p = new Path2D(); const r = rng(seed * 100 + i); const k = (0.7 + r() * 0.6) * scale;
    for (let j = 0; j < 6; j++) { const ox = (j - 2.5) * 70 * k, oy = -Math.sin((j / 5) * Math.PI) * 50 * k + r() * 20; p.moveTo(cx + ox + 80 * k, cy + oy); p.arc(cx + ox, cy + oy, (60 + r() * 50) * k, 0, TAU); }
    p.rect(cx - 220 * k, cy, 440 * k, 90 * k);
    vshape(ctx, p, { fill: color, rim: { c: rgba(rim, rimA), dx: 0, dy: 16 * k } });
  }
}

// one sea layer: summed sines, filled downward, with foam crest highlight
export function waveLayer(ctx, t, { y, amp = 30, len = 420, speed = 1, color, crest = '#9fc3e0', crestA = 0.5, seed = 0, x0 = -200, x1 = W + 200, chop = 1 } = {}) {
  const f = (x) => y + Math.sin(x / len * TAU + t * speed + seed) * amp + Math.sin(x / (len * 0.43) * TAU - t * speed * 1.7 + seed * 2) * amp * 0.35 * chop + fbm(x / 300 + t * 0.3, seed) * amp * 0.4;
  const p = new Path2D(); p.moveTo(x0, H * 2); for (let x = x0; x <= x1; x += 16) p.lineTo(x, f(x)); p.lineTo(x1, H * 2); p.closePath();
  ctx.fillStyle = typeof color === 'string' ? color : lin(ctx, 0, y - amp, 0, y + 400, color); ctx.fill(p);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba(crest, crestA); ctx.lineWidth = 6; ctx.beginPath(); for (let x = x0; x <= x1; x += 16) ctx.lineTo(x, f(x) + 3); ctx.stroke();
  ctx.strokeStyle = rgba(crest, crestA * 0.35); ctx.lineWidth = 3; ctx.beginPath(); for (let x = x0; x <= x1; x += 16) ctx.lineTo(x, f(x) + 26 + Math.sin(x * 0.02 + t) * 6); ctx.stroke(); ctx.restore();
  return f;
}

// flag: rippling quad strip
export function flag(ctx, t, x, y, w, h, color, { seed = 0, emblem = null, amp = 10 } = {}) {
  const N = 12, top = [], bot = [];
  for (let i = 0; i <= N; i++) { const u = i / N, wv = Math.sin(u * 5 - t * 7 + seed) * amp * u; top.push([x + u * w, y + wv]); bot.push([x + u * w, y + h + wv * 1.2 - u * h * 0.08]); }
  const p = new Path2D(); top.forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q))); for (let i = N; i >= 0; i--) p.lineTo(...bot[i]); p.closePath();
  ctx.fillStyle = color; ctx.fill(p);
  ctx.save(); ctx.clip(p); for (let i = 0; i < N; i++) { const s = Math.cos(i / N * 5 - t * 7 + seed); ctx.fillStyle = s > 0 ? rgba('#fff', 0.08 * s) : rgba('#000', -0.22 * s); ctx.fillRect(top[i][0], y - 40, w / N + 1, h + 80); } ctx.restore();
  if (emblem === 'skull') { const cx = x + w * 0.5, cy = y + h * 0.45 + Math.sin(2.5 - t * 7 + seed) * amp * 0.5; ctx.fillStyle = '#efe9dc'; ctx.beginPath(); ctx.arc(cx, cy - h * 0.06, h * 0.17, 0, TAU); ctx.fill(); ctx.fillRect(cx - h * 0.09, cy, h * 0.18, h * 0.12); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx - h * 0.06, cy - h * 0.06, h * 0.045, 0, TAU); ctx.arc(cx + h * 0.06, cy - h * 0.06, h * 0.045, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#efe9dc'; ctx.lineWidth = h * 0.06; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - h * 0.3, cy + h * 0.28); ctx.lineTo(cx + h * 0.3, cy - h * 0.0); ctx.moveTo(cx + h * 0.3, cy + h * 0.28); ctx.lineTo(cx - h * 0.3, cy - h * 0.0); ctx.stroke(); }
  if (emblem === 'cross') { ctx.save(); ctx.clip(p); ctx.fillStyle = '#c8202b'; ctx.fillRect(x + w * 0.42, y - 30, w * 0.16, h + 60); ctx.fillRect(x, y + h * 0.4, w, h * 0.2); ctx.restore(); }
}

// side-view sailing ship. o: { x, y (waterline), s, roll, t, hull, sail, sailLit, lit (window glow 0..1), flagC, emblem, sails:'full'|'furled', masts }
export function ship(ctx, o) {
  const t = o.t || 0, s = o.s || 1, hull = o.hull || '#3a2418', sail = o.sail || '#e9dfc6';
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.roll || 0); ctx.scale(s * (o.flip ? -1 : 1), s);
  const key = o.key || { c: rgba('#ffd9a0', 0.45), dx: 10, dy: 10 }, cool = { c: rgba('#89a8ff', 0.3), dx: -8, dy: 6 };
  const masts = o.masts || [[-120, 520], [60, 600], [210, 430]];
  // masts behind sails
  for (const [mx, mh] of masts) { const m = new Path2D(); m.rect(mx - 8, -mh, 16, mh); vshape(ctx, m, { fill: '#4a3020', rim: key }); for (const yy of [0.82, 0.55]) { ctx.fillStyle = '#3a2418'; ctx.fillRect(mx - 110 * (mh / 600), -mh * yy - 6, 220 * (mh / 600), 10); } }
  // rigging lines
  ctx.strokeStyle = rgba('#1a1210', 0.6); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-330, -60); for (const [mx, mh] of masts) ctx.lineTo(mx, -mh); ctx.lineTo(330, -90); for (const [mx, mh] of masts) { ctx.moveTo(mx, -mh); ctx.lineTo(mx - 90, -40); ctx.moveTo(mx, -mh); ctx.lineTo(mx + 90, -40); } ctx.stroke();
  // sails: billowing quads, shaded
  if ((o.sails || 'full') === 'full') for (const [mx, mh] of masts) for (const [y0, y1, ww] of [[0.84, 0.58, 1], [0.56, 0.22, 1.15]]) {
    const w = 110 * (mh / 600) * ww, bil = 22 + Math.sin(t * 1.5 + mx) * 6, top = -mh * y0, bot = -mh * y1;
    const p = new Path2D(); p.moveTo(mx - w, top); p.quadraticCurveTo(mx, top + 12, mx + w, top); p.quadraticCurveTo(mx + w + bil, (top + bot) / 2, mx + w * 1.05, bot); p.quadraticCurveTo(mx, bot - 16, mx - w * 1.05, bot); p.quadraticCurveTo(mx - w + bil * 0.6, (top + bot) / 2, mx - w, top); p.closePath();
    vshape(ctx, p, { fill: lin(ctx, mx - w, 0, mx + w, 0, [[0, shade(sail, -0.25)], [0.6, sail], [1, shade(sail, -0.1)]]), rim: o.sailLit ? { c: rgba(o.sailLit, 0.6), dx: 10, dy: 0 } : key, shade: { c: rgba('#1b1420', 0.25), dx: -14, dy: 0 } });
  }
  // flag on main mast
  const fm = masts[Math.min(1, masts.length - 1)]; flag(ctx, t, fm[0], -fm[1] - 6, 120, 74, o.flagC || '#141418', { seed: 1, emblem: o.emblem === undefined ? 'skull' : o.emblem });
  // hull
  const hp = new Path2D(); hp.moveTo(-360, -70); hp.lineTo(-300, -110); hp.lineTo(-240, -104); hp.lineTo(-230, -70); hp.lineTo(220, -70); hp.lineTo(250, -140); hp.lineTo(340, -150); hp.lineTo(350, -90); hp.bezierCurveTo(330, 10, 250, 50, 150, 56); hp.lineTo(-210, 56); hp.bezierCurveTo(-300, 40, -340, -10, -360, -70); hp.closePath();
  vshape(ctx, hp, { fill: lin(ctx, 0, -150, 0, 60, [[0, shade(hull, 0.15)], [1, shade(hull, -0.45)]]), rim: key, hi: cool, shade: { c: rgba('#000', 0.35), dx: 0, dy: -20 } });
  // gold stripe + gunports
  ctx.save(); ctx.clip(hp); ctx.fillStyle = o.trim || '#b98a3a'; ctx.fillRect(-400, -46, 800, 8); ctx.fillStyle = '#1a0f0a'; for (let i = 0; i < 7; i++) ctx.fillRect(-190 + i * 58, -30, 26, 22);
  if (o.lit) for (let i = 0; i < 3; i++) { ctx.fillStyle = rgba('#ffc46b', o.lit * (0.8 + 0.2 * Math.sin(t * 5 + i))); ctx.fillRect(268 + i * 22, -128, 12, 16); }
  ctx.restore();
  if (o.lit) for (let i = 0; i < 3; i++) glow(ctx, 274 + i * 22, -120, 40, '#ffae4a', o.lit * 0.6);
  // bowsprit
  ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-340, -90); ctx.lineTo(-470, -170); ctx.stroke();
  ctx.restore();
}

// town silhouette row: gabled houses with lit windows (flicker). Returns nothing; deterministic by seed.
export function town(ctx, t, { y, n = 14, x0 = -100, x1 = W + 100, hMin = 160, hMax = 340, color = '#2a1f33', rimC = '#ff9a5a', rimA = 0.5, win = '#ffc46b', winA = 1, seed = 1, scale = 1, smokeA = 0.25 } = {}) {
  const r = rng(seed); let x = x0;
  while (x < x1) {
    const w = (120 + r() * 120) * scale, h = (hMin + r() * (hMax - hMin)) * scale, roof = (50 + r() * 60) * scale, kind = r();
    const p = new Path2D(); p.moveTo(x, y); p.lineTo(x, y - h); if (kind < 0.6) { p.lineTo(x + w / 2, y - h - roof); } else { p.lineTo(x + w * 0.15, y - h - roof * 0.5); p.lineTo(x + w * 0.85, y - h - roof * 0.5); } p.lineTo(x + w, y - h); p.lineTo(x + w, y); p.closePath();
    vshape(ctx, p, { fill: shade(color, (r() - 0.5) * 0.12), rim: { c: rgba(rimC, rimA), dx: 10 * scale, dy: 6 * scale } });
    // chimney + smoke
    if (r() < 0.45) { const cx = x + w * 0.7, cy = y - h - roof * 0.4; ctx.fillStyle = shade(color, -0.1); ctx.fillRect(cx, cy - 40 * scale, 22 * scale, 50 * scale); if (smokeA > 0) smoke(ctx, t, { x: cx + 11 * scale, y: cy - 44 * scale, n: 7, life: 5, rise: 40 * scale, spread: 26 * scale, size: 18 * scale, grow: 3, color: '#8e8aa0', a: smokeA, wind: 16 * scale, seed: Math.floor(x) }); }
    // windows
    const cols = Math.max(1, Math.floor(w / (55 * scale))), rows = Math.max(1, Math.floor(h / (80 * scale)));
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { if (r() < 0.45) continue; const wx = x + (i + 0.5) * w / cols - 12 * scale, wy = y - h + 30 * scale + j * 80 * scale; const fl = winA * (0.75 + 0.25 * noise(t * 2 + wx, 4));
      ctx.fillStyle = rgba(win, fl); ctx.fillRect(wx, wy, 24 * scale, 32 * scale); ctx.fillStyle = rgba(color, 0.9); ctx.fillRect(wx + 10.5 * scale, wy, 3 * scale, 32 * scale); glow(ctx, wx + 12 * scale, wy + 16 * scale, 50 * scale, '#ff9d3d', fl * 0.35); }
    x += w + r() * 10 * scale;
  }
}
export function lantern(ctx, t, x, y, s = 1, seed = 0) {
  const fl = 0.8 + 0.2 * noise(t * 6, seed);
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.2 + seed) * 3); ctx.rotate(Math.sin(t * 1.2 + seed) * 0.05); ctx.scale(s, s);
  glow(ctx, 0, 20, 220, '#ff9a3a', 0.4 * fl); glow(ctx, 0, 20, 70, '#ffd27a', 0.7 * fl);
  ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, -12); ctx.stroke();
  ctx.fillStyle = '#231a14'; ctx.beginPath(); ctx.moveTo(-26, -6); ctx.lineTo(26, -6); ctx.lineTo(16, -20); ctx.lineTo(-16, -20); ctx.fill();
  ctx.fillStyle = rgba('#ffd98a', fl); ctx.beginPath(); ctx.roundRect(-20, -6, 40, 52, 6); ctx.fill(); ctx.fillStyle = '#fff4cc'; ctx.beginPath(); ctx.ellipse(0, 22, 7, 13, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#231a14'; ctx.lineWidth = 5; ctx.strokeRect(-20, -6, 40, 52); ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 46); ctx.stroke(); ctx.fillStyle = '#231a14'; ctx.fillRect(-24, 44, 48, 8);
  ctx.restore();
}
// treasure chest (lid 0..1 open) with inner glow
export function chest(ctx, t, x, y, s = 1, lid = 1, { glowA = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const key = { c: rgba('#ffd9a0', 0.5), dx: 10, dy: 10 };
  const back = new Path2D(); back.rect(-200, -150, 400, 30); vshape(ctx, back, { fill: '#3a2012' });
  if (lid > 0.05) { glow(ctx, 0, -160, 420, '#ffb52e', 0.5 * lid * glowA); }
  // coins heap
  if (lid > 0.05) { const r = rng(5); for (let i = 0; i < 80; i++) { const cx = (r() - 0.5) * 360, cy = -130 - Math.cos(cx / 360 * Math.PI) * 70 * lid + r() * 40; coin(ctx, cx, cy, 20 + r() * 6, r() * 3, t + i); } }
  const box = new Path2D(); box.roundRect(-210, -140, 420, 200, 14); vshape(ctx, box, { fill: lin(ctx, 0, -140, 0, 60, [[0, '#8a4f24'], [1, '#4a2410']]), rim: key, shade: { c: rgba('#000', 0.3), dx: 0, dy: -24 } });
  ctx.fillStyle = '#d9a63e'; for (const bx of [-170, 150]) ctx.fillRect(bx, -140, 22, 200); ctx.fillRect(-210, -40, 420, 16);
  ctx.fillStyle = '#d9a63e'; ctx.beginPath(); ctx.roundRect(-28, -70, 56, 70, 8); ctx.fill(); ctx.fillStyle = '#2a160a'; ctx.beginPath(); ctx.arc(0, -42, 9, 0, TAU); ctx.fill(); ctx.fillRect(-4, -42, 8, 22);
  // lid (rotates back)
  ctx.save(); ctx.translate(0, -140); ctx.scale(1, Math.cos(lid * 2.1)); const ld = new Path2D(); ld.moveTo(-210, 0); ld.bezierCurveTo(-210, -110, 210, -110, 210, 0); ld.closePath(); vshape(ctx, ld, { fill: '#7a4320', rim: key }); ctx.fillStyle = '#d9a63e'; for (const bx of [-170, 150]) ctx.fillRect(bx, -80, 22, 80); ctx.restore();
  ctx.restore();
}
export function coin(ctx, x, y, r, tilt = 0, t = 0) {
  const sx = Math.abs(Math.cos(tilt)) * 0.7 + 0.3;
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1);
  ctx.fillStyle = '#a8701c'; ctx.beginPath(); ctx.arc(2, 3, r, 0, TAU); ctx.fill();
  ctx.fillStyle = lin(ctx, -r, -r, r, r, [[0, '#ffe37a'], [1, '#d99a24']]); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#b77a1c'; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.arc(0, 0, r * 0.7, 0, TAU); ctx.stroke(); ctx.restore();
  const sp = Math.max(0, Math.sin(t * 2.3 + x)); if (sp > 0.97) glow(ctx, x - r * 0.3, y - r * 0.3, 40, '#fff6c0', (sp - 0.97) * 30);
}
export function bottle(ctx, x, y, s = 1, c = '#3f8f6a', labelTxt = '') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const p = new Path2D(); p.moveTo(-40, 0); p.lineTo(-40, -120); p.bezierCurveTo(-40, -150, -14, -150, -14, -170); p.lineTo(-14, -200); p.lineTo(14, -200); p.lineTo(14, -170); p.bezierCurveTo(14, -150, 40, -150, 40, -120); p.lineTo(40, 0); p.closePath();
  vshape(ctx, p, { fill: rgba(c, 0.9), rim: { c: rgba('#e8fff4', 0.6), dx: 8, dy: 0 }, shade: { c: rgba('#000', 0.3), dx: -14, dy: 0 } });
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(-15, -222, 30, 26); ctx.fillStyle = '#efe4c8'; ctx.fillRect(-34, -100, 68, 56); ctx.fillStyle = '#b8322b'; ctx.fillRect(-6, -90, 12, 36); ctx.fillRect(-18, -78, 36, 12);
  ctx.restore();
}
