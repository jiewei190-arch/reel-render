// frame.js: the FIXED FRAME of every MOTE log (parameterised, so each episode only changes the content).
//   stampTitle(): frame 1. The "LOG #0xx" stamp slams down, then the title card words pop in. The stamp then shrinks into a corner tag for the rest of the log.
//   captions():   yellow-on-navy word pops in the 9:16 safe zone, 1–3 words per pop (the same font every episode).
//   endCard():    the "NEXT LOG:" teaser card plus the CTA line ("Follow so you don't miss Log #0xx").
//   misprint():   draws any 2D element twice with a pink offset (the riso misregistration feel for overlays).
// Timings come from the episode; the stamp thunk and the log jingle are in audio/frame_sfx.py (FRAME_SFX times are exported here).
export const INK = { paper: '#F3EEE3', pink: '#FF48B0', teal: '#00A3B4', yellow: '#FFD23F', navy: '#1F2A44' };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const backOut = (u) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const out3 = (u) => 1 - Math.pow(1 - u, 3);
const jit = (T, k) => { const n = Math.floor(T * 15) * 13.7 + k * 7.1; return (Math.sin(n) * 43758.5453 % 1); };
export function misprint(ctx, T, draw, off = 3) { ctx.save(); ctx.globalAlpha *= 0.55; ctx.translate(off + jit(T, 1) * 1.2, -off * 0.6 + jit(T, 2) * 1.2); draw(INK.pink); ctx.restore(); draw(null); }
function roughRect(ctx, x, y, w, h, T, k) { ctx.beginPath(); const n = 14; for (let i = 0; i <= n; i++) ctx.lineTo(x + w * i / n, y + jit(k, i) * 2.5); for (let i = 0; i <= n; i++) ctx.lineTo(x + w + jit(k, i + 20) * 2.5, y + h * i / n); for (let i = n; i >= 0; i--) ctx.lineTo(x + w * i / n, y + h + jit(k, i + 40) * 2.5); for (let i = n; i >= 0; i--) ctx.lineTo(x + jit(k, i + 60) * 2.5, y + h * i / n); ctx.closePath(); }
function stampShape(ctx, s, log, T) { // centred at 0,0
  const w = 560 * s, h = 210 * s; ctx.lineJoin = 'round'; roughRect(ctx, -w / 2, -h / 2, w, h, T, 3); ctx.lineWidth = 14 * s; ctx.stroke(); roughRect(ctx, -w / 2 + 22 * s, -h / 2 + 22 * s, w - 44 * s, h - 44 * s, T, 5); ctx.lineWidth = 5 * s; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${30 * s}px Lbl`; ctx.fillText('MOTE · TINY FIELD LOG', 0, -h / 2 + 52 * s); ctx.font = `${108 * s}px Lilita`; ctx.fillText(`LOG #${log}`, 0, 22 * s); }
export function stampTitle(ctx, W, H, T, o) { // o = { log: '001', title: 'THE JELLYFISH THAT NEVER DIES', t0: 0, hold: 2.5 }
  const s = W / 1080, t0 = o.t0 ?? 0, hold = o.hold ?? 2.5, u = T - t0; if (u < 0) return;
  // corner tag (after the hold): small stamp top-left for the rest of the log
  if (u > hold) { const k = out3(clamp((u - hold) / 0.35)); const x = W / 2 + (170 * s - W / 2) * k, y = H * 0.24 + (150 * s - H * 0.24) * k, sc = 1 - 0.6 * k;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12); ctx.scale(sc, sc); ctx.globalAlpha = 0.95; ctx.strokeStyle = ctx.fillStyle = INK.pink; stampShape(ctx, s, o.log, T); ctx.restore(); return; }
  // slam: big -> 1 with overshoot + shake
  const sl = clamp(u / 0.14); const sc = 1.45 - 0.45 * out3(sl); const sh = u > 0.14 ? Math.exp(-(u - 0.14) * 14) * 14 * s : 0;
  ctx.save(); ctx.translate(W / 2 + Math.sin(u * 90) * sh, H * 0.24 + Math.cos(u * 70) * sh); ctx.rotate(-0.12); ctx.scale(sc, sc); ctx.globalAlpha = 1;
  misprint(ctx, T, (c) => { ctx.strokeStyle = ctx.fillStyle = c || INK.navy; stampShape(ctx, s, o.log, T); }, 5 * s); ctx.restore();
  // ink splat ring on impact
  if (u > 0.12 && u < 0.5) { const k = (u - 0.12) / 0.38; ctx.save(); ctx.globalAlpha = 0.5 * (1 - k); ctx.strokeStyle = INK.pink; ctx.lineWidth = 8 * s; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * (320 + 140 * k) * s, H * 0.24 + Math.sin(a) * (150 + 90 * k) * s); ctx.lineTo(W / 2 + Math.cos(a) * (350 + 190 * k) * s, H * 0.24 + Math.sin(a) * (170 + 120 * k) * s); ctx.stroke(); } ctx.restore(); }
  // title card: navy band, yellow words popping in one by one
  const words = o.title.split(' '); ctx.save(); ctx.font = `${92 * s}px Lilita`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const lines = []; let cur = '';
  for (const w of words) { const t2 = cur ? cur + ' ' + w : w; if (ctx.measureText(t2).width > W * 0.82 && cur) { lines.push(cur); cur = w; } else cur = t2; } if (cur) lines.push(cur);
  const lh = 100 * s, y0 = H * 0.24 + 170 * s, bh = lines.length * lh + 40 * s, a = 1;
  ctx.globalAlpha = a; ctx.fillStyle = INK.navy; roughRect(ctx, W * 0.07, y0, W * 0.86, bh, T, 9); ctx.fill(); let wi = 0;
  lines.forEach((ln, li) => { const ws = ln.split(' '); const tw = ctx.measureText(ln).width; let x = W / 2 - tw / 2; ws.forEach((w) => { const ww = ctx.measureText(w + ' ').width; const pu = clamp((u + 0.6 - wi * 0.06) / 0.14); if (pu > 0) { const p = 0.85 + 0.15 * backOut(pu); ctx.save(); ctx.translate(x + ctx.measureText(w).width / 2, y0 + 20 * s + lh * (li + 0.5)); ctx.scale(p, p);
    ctx.fillStyle = INK.pink; ctx.globalAlpha = 0.6 * a; ctx.fillText(w, 3 * s, 2 * s); ctx.globalAlpha = a; ctx.fillStyle = INK.yellow; ctx.fillText(w, 0, 0); ctx.restore(); } x += ww; wi++; }); });
  ctx.restore(); }
// captions: VO word timings [{w, s, e}] -> 1–3 word pops, yellow on a navy pill, in the safe zone (H * 0.70)
export function captions(ctx, W, H, T, words, o = {}) {
  const groups = []; let g = []; for (const w of words) { g.push(w); if (g.length >= (o.max || 3) || /[.,?!…;:]$/.test(w.w)) { groups.push(g); g = []; } } if (g.length) groups.push(g);
  const i = groups.findIndex((gr, k) => T >= gr[0].s - 0.04 && T < (groups[k + 1] ? groups[k + 1][0].s - 0.04 : gr[gr.length - 1].e + 0.35)); if (i < 0) return;
  const gr = groups[i], s = W / 1080, txt = gr.map(w => w.w).join(' ').toUpperCase().replace(/[,;:]$/, ''); const pop = 0.82 + 0.18 * backOut(clamp((T - gr[0].s + 0.04) / 0.13));
  ctx.save(); ctx.translate(W / 2, H * (o.y ?? 0.7)); ctx.scale(pop, pop); ctx.font = `${84 * s}px Lilita`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tw = Math.min(W * 0.86, ctx.measureText(txt).width);
  const bw = tw + 64 * s, bh = 118 * s; ctx.fillStyle = INK.pink; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.roundRect(-bw / 2 + 6 * s, -bh / 2 + 5 * s, bw, bh, 26 * s); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = INK.navy; ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 26 * s); ctx.fill();
  ctx.fillStyle = INK.yellow; ctx.fillText(txt, 0, 4 * s, W * 0.86); ctx.restore(); }
// end card: paper card slides up; "NEXT LOG:" stamp + teaser title; CTA line; the 2-note jingle plays at t0 (audio module)
export function endCard(ctx, W, H, T, o) { // o = { t0, next: 'The frog that freezes solid', log: '002', cta: true }
  const u = T - o.t0; if (u < 0) return; const s = W / 1080, k = out3(clamp(u / 0.4)); const y = H * (1 - 0.62 * k);
  ctx.save(); ctx.fillStyle = INK.paper; ctx.strokeStyle = INK.navy; ctx.lineWidth = 8 * s; roughRect(ctx, W * 0.06, y, W * 0.88, H * 0.5, T, 21); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 9; i++) { ctx.strokeStyle = 'rgba(0,163,180,.35)'; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(W * 0.1, y + (210 + i * 64) * s); ctx.lineTo(W * 0.9, y + (210 + i * 64) * s); ctx.stroke(); }
  const st = clamp((u - 0.35) / 0.12); if (st > 0) { const sc = 1.8 - 0.8 * out3(st); ctx.save(); ctx.translate(W * 0.36, y + 110 * s); ctx.rotate(-0.08); ctx.scale(sc, sc); ctx.globalAlpha = clamp(st * 2);
    ctx.strokeStyle = ctx.fillStyle = INK.pink; ctx.lineWidth = 9 * s; roughRect(ctx, -230 * s, -60 * s, 460 * s, 120 * s, T, 31); ctx.stroke(); ctx.font = `${84 * s}px Lilita`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NEXT LOG:', 0, 6 * s); ctx.restore(); }
  const tt = clamp((u - 0.6) / 0.25); if (tt > 0) { ctx.globalAlpha = tt; ctx.fillStyle = INK.navy; ctx.font = `${96 * s}px Lilita`; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; const words = o.next.split(' '); let line = '', ly = y + 220 * s;
    for (const w of words) { const t2 = line ? line + ' ' + w : w; if (ctx.measureText(t2).width > W * 0.74 && line) { ctx.fillText(line, W * 0.12, ly); ly += 104 * s; line = w; } else line = t2; } ctx.fillText(line, W * 0.12, ly);
    ctx.font = `${44 * s}px Lbl`; ctx.fillStyle = INK.teal; ctx.fillText(`LOG #${o.log} · COMING UP`, W * 0.12, ly + 124 * s); }
  if (o.cta !== false) { const ct = clamp((u - 2.4) / 0.25); if (ct > 0) { const p = 0.7 + 0.3 * backOut(ct); ctx.save(); ctx.translate(W / 2, y + H * 0.44); ctx.scale(p, p); ctx.globalAlpha = ct; ctx.font = `${52 * s}px Lilita`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const txt = `FOLLOW SO YOU DON'T MISS LOG #${o.log}`; const bw = ctx.measureText(txt).width + 60 * s;
    ctx.fillStyle = INK.navy; ctx.beginPath(); ctx.roundRect(-bw / 2, -46 * s, bw, 92 * s, 22 * s); ctx.fill(); ctx.fillStyle = INK.yellow; ctx.fillText(txt, 0, 4 * s); ctx.restore(); } }
  ctx.restore(); }
// small riso icon card (used for beat icons): rounded paper tile, navy line art, ink fill
export function iconCard(ctx, x, y, size, T, t0, draw, label) { const u = T - t0; if (u < 0) return; const p = 0.4 + 0.6 * backOut(clamp(u / 0.18)); ctx.save(); ctx.translate(x, y); ctx.rotate((jit(t0, 4) - 0.5) * 0.2); ctx.scale(p, p);
  ctx.fillStyle = INK.pink; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.roundRect(-size / 2 + 6, -size / 2 + 6, size, size, size * 0.18); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = INK.paper; ctx.strokeStyle = INK.navy; ctx.lineWidth = size * 0.04; ctx.beginPath(); ctx.roundRect(-size / 2, -size / 2, size, size, size * 0.18); ctx.fill(); ctx.stroke();
  draw(ctx, size); if (label) { ctx.font = `${size * 0.16}px Lilita`; ctx.fillStyle = INK.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, size * 0.66); } ctx.restore(); }
export const FRAME_SFX = { stamp: (t0) => [{ kind: 'stamp', t: t0 + 0.13 }], jingle: (t0) => [{ kind: 'jingle', t: t0 + 0.35 }] };
