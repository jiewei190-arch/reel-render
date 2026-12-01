// kits/animstyles/draw2d.js — Canvas2D drawing of the shared rig in several "modes" (rubber-hose, flat TV, paper
// cut-out, doodle, pixel). Everything is drawn in the character's local frame (y up, hip at 0) so squash & stretch and
// body rotation come for free from the canvas transform.
import { LEN, fk, pose, peel, T, clamp, lerp, prog, E } from './rig.js';
export { pose, fk, peel, T, LEN, clamp, lerp, prog, E };
const R = d => d * Math.PI / 180;
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// enter the character frame
export function bodyFrame(g, P, F) { g.translate(F.hip[0], F.hip[1]); g.rotate(-R(P.rot)); g.scale(F.s * P.sx, -F.s * P.sy); }
export function headFrame(g, J) { g.translate(J.head[0], J.head[1]); g.rotate(R(J.headAng)); }

// path helpers in local coords
export function tube(g, pts, w, col, ol, olw) {   // thick round-capped polyline with outline
  const path = () => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]); };
  g.lineCap = g.lineJoin = 'round';
  if (olw) { path(); g.strokeStyle = ol; g.lineWidth = w + olw * 2; g.stroke(); }
  path(); g.strokeStyle = col; g.lineWidth = w; g.stroke();
}
export function noodle(g, a, mid, b, w, col, bend = 1.25) {   // rubber hose: one smooth curve through (near) the elbow
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = [m[0] + (mid[0] - m[0]) * 2 * bend, m[1] + (mid[1] - m[1]) * 2 * bend];
  g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(c[0], c[1], ...b); g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = w; g.stroke();
}
export function star(g, x, y, r, rot = 0) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }

// ---------------------------------------------------------------- face (head-local, y up, radius ~92)
// o: { ink, white, pupil, mode:'pie'|'round'|'dot', lw, skin, mouthInk, tongue, visemes:boolean }
export function face(g, P, t, o) {
  const H = LEN.headR, lw = o.lw ?? 6;
  const eyes = [[10, 18, 0.88], [52, 20, 1]];
  for (const [ex, ey, sc] of eyes) {
    const rx = 19 * sc * (1 + 0.25 * P.eyeWide), ry = 27 * sc * (1 + 0.3 * P.eyeWide);
    g.save(); g.translate(ex, ey);
    if (P.squint > 0.5) {         // squeezed shut: > <
      g.strokeStyle = o.ink; g.lineWidth = lw * 1.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, 12); g.lineTo(10, 0); g.lineTo(-14, -12); g.stroke(); g.restore(); continue; }
    if (P.eyeOpen < 0.08) {       // closed: arc
      g.strokeStyle = o.ink; g.lineWidth = lw; g.beginPath(); g.arc(0, 4, rx * 0.9, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.restore(); continue; }
    if (o.mode === 'pie') {       // 1930s: tall black oval with a pie-cut wedge
      g.fillStyle = o.white; g.beginPath(); g.ellipse(0, 0, rx * 1.05, ry * 1.15, 0, 0, 7); g.fill();
      g.fillStyle = o.ink; g.beginPath(); g.ellipse(4 + P.lookX * 5, -2 + P.lookY * 6, rx * 0.62, ry * 0.9 * Math.max(P.eyeOpen, 0.2), 0, 0, 7); g.fill();
      if (P.dizzy < 0.5) { g.fillStyle = o.white; g.beginPath(); g.moveTo(6 + P.lookX * 5, 6); g.arc(6 + P.lookX * 5, 6, ry * 0.95, R(55), R(85)); g.closePath(); g.fill(); }
    } else {
      g.fillStyle = o.white; g.strokeStyle = o.ink; g.lineWidth = lw; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill(); g.stroke();
      if (P.dizzy < 0.5) { const pr = rx * (o.mode === 'dot' ? 0.36 : 0.5); g.fillStyle = o.pupil; g.beginPath(); g.ellipse(P.lookX * rx * 0.4, P.lookY * ry * 0.45, pr, pr * 1.15, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(P.lookX * rx * 0.4 + pr * 0.35, P.lookY * ry * 0.45 + pr * 0.45, pr * 0.32, 0, 7); g.fill(); }
      // eyelid for half-closed
      if (P.eyeOpen < 0.95) { g.save(); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.clip(); g.fillStyle = o.lid || o.skin; g.fillRect(-rx - 2, ry - (1 - P.eyeOpen) * ry * 2, rx * 2 + 4, ry * 2.2); g.restore();
        g.strokeStyle = o.ink; g.lineWidth = lw; g.beginPath(); g.moveTo(-rx, ry - (1 - P.eyeOpen) * ry * 2); g.lineTo(rx, ry - (1 - P.eyeOpen) * ry * 2); g.stroke(); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.stroke(); }
    }
    if (P.dizzy >= 0.5) {         // spiral eyes
      g.strokeStyle = o.mode === 'pie' ? o.ink : o.pupil; g.lineWidth = lw * 0.7; g.beginPath();
      for (let a = 0; a < 14; a += 0.25) { const r = a * 1.25 * sc; g.lineTo(Math.cos(a - t * 9) * r, Math.sin(a - t * 9) * r * 1.2); } g.stroke(); }
    g.restore();
  }
  // brows: raise (up/down), tilt (worried: inner ends up)
  g.strokeStyle = o.ink; g.lineWidth = lw * 1.4; g.lineCap = 'round';
  for (const [i, [ex, ey, sc]] of eyes.entries()) {
    const y = ey + 34 * sc + 12 * P.browRaise + 6 * P.eyeWide, inner = i === 0 ? 1 : -1, tilt = 9 * P.browTilt;
    g.beginPath(); g.moveTo(ex - 15 * sc, y + (inner > 0 ? -tilt : tilt) * 0.2 - (i === 0 ? tilt * 0.6 : -tilt * 0.6) * 0); 
    const yl = y + (i === 0 ? -tilt * 0.5 : tilt), yr = y + (i === 0 ? tilt : -tilt * 0.5);
    g.beginPath(); g.moveTo(ex - 15 * sc, yl); g.quadraticCurveTo(ex, Math.max(yl, yr) + 5, ex + 15 * sc, yr); g.stroke();
  }
  // mouth
  mouth(g, P, o);
}
export function mouthShape(P, visemes) {   // -> {w, h, round, smile}
  let open = P.mouthOpen, round = P.mouthRound, wide = P.mouthWide || 0;
  if (visemes) {   // snap to 5 drawn shapes: rest, M, E, A, O
    if (open < 0.15) open = round > 0.5 ? 0.1 : 0; else if (round > 0.5) { open = 0.6; round = 1; } else if (open < 0.45) open = 0.3; else open = 0.75;
  }
  return { w: 26 + 18 * wide - 12 * round + 6 * Math.abs(P.smile), h: 3 + 46 * open, round, smile: P.smile, open };
}
export function mouth(g, P, o) {
  const m = mouthShape(P, o.visemes), mx = 48, my = -44;
  g.save(); g.translate(mx, my); g.strokeStyle = o.mouthInk || o.ink; g.lineWidth = o.lw ?? 6; g.lineCap = g.lineJoin = 'round';
  if (m.open < 0.06) { g.beginPath(); g.moveTo(-m.w / 2, 6 * m.smile); g.quadraticCurveTo(0, -12 * m.smile, m.w / 2, 6 * m.smile + 2); g.stroke(); g.restore(); return; }
  g.beginPath();
  if (m.round > 0.5) g.ellipse(0, -m.h * 0.2, m.w * 0.42 + 4, m.h * 0.5 + 4, 0, 0, 7);
  else { g.moveTo(-m.w / 2, 4 * m.smile); g.quadraticCurveTo(0, -m.h * 1.4 - 4 * m.smile, m.w / 2, 4 * m.smile); g.quadraticCurveTo(0, 8 * m.smile + 6, -m.w / 2, 4 * m.smile); }
  g.fillStyle = o.mouthFill || '#3a1010'; g.fill(); g.stroke();
  if (o.tongue && m.h > 18) { g.save(); g.clip(); g.fillStyle = o.tongue; g.beginPath(); g.ellipse(2, -m.h * 0.75, m.w * 0.3, m.h * 0.3, 0, 0, 7); g.fill(); g.restore(); }
  g.restore();
}
// stars circling above the head (screen space)
export function dizzyStars(g, F, P, t, o = {}) {
  const k = clamp((t - T.land - 0.3) * 3) * (1 - prog(t, T.flop + 0.6, T.flop + 1.1) * 0);
  if (k <= 0) return;
  const hs = F.toS(F.local.head), cx = hs[0], cy = hs[1] - (LEN.headR + 40) * F.s;
  const n = o.n || 4;
  for (let i = 0; i < n; i++) {
    const a = t * 4.2 + i * Math.PI * 2 / n, x = cx + Math.cos(a) * 110 * k * F.s, y = cy + Math.sin(a) * 30 * k * F.s, front = Math.sin(a) > 0;
    const r = (o.r || 26) * (front ? 1.15 : 0.8) * k * F.s;
    o.draw ? o.draw(g, x, y, r, a, front) : (star(g, x, y, r, a), g.fillStyle = o.fill || '#ffd21f', g.fill(), g.lineWidth = o.lw || 5, g.strokeStyle = o.ink || '#222', g.stroke());
  }
}
export const CAM = (t) => ({ shake: t > T.land && t < T.land + 0.25 ? Math.sin(t * 90) * 14 * (1 - prog(t, T.land, T.land + 0.25)) : (t > T.flop + 0.2 && t < T.flop + 0.35 ? Math.sin(t * 90) * 6 : 0) });

// ---------------------------------------------------------------- the guy
// o: { mode:'flat'|'hose'|'paper'|'doodle', ink, lw, skin, shirt, pants, shoe, glove, hair, back (shade for far limbs), face:{...}, piece(g, drawFn) }
export function guy(g, t, P, F, o) {
  const J = F.local, lw = o.lw, ink = o.ink;
  const shade = (c) => o.back ? o.back(c) : c;
  const seg = (a, b, w, col, isBack) => {
    if (o.mode === 'hose') noodle(g, a[0], a[1], a[2], w, isBack ? shade(col) : col);
    else if (o.mode === 'doodle') o.line(g, [a, b], 6, col);
    else if (o.mode === 'paper') o.piece(g, () => { tube(g, [a, b], w, isBack ? shade(col) : col, ink, 0); });
    else tube(g, [a, b], w, isBack ? shade(col) : col, ink, lw);
  };
  const hand = (A, isBack, thumb) => {
    const h = A.hand, ang = R(A.ang);
    g.save(); g.translate(...h); if (!thumb) g.rotate(ang);   // a thumbs-up fist stays upright (thumb to the sky)
    if (o.mode === 'hose') { g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); g.ellipse(0, -16, 27, 24, 0, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-14, -6); g.lineTo(-12, -24); g.moveTo(0, -4); g.lineTo(0, -26); g.moveTo(13, -6); g.lineTo(11, -24); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-20, 2, 40, 14, 6); g.fill(); g.stroke();
      if (thumb) { g.beginPath(); g.ellipse(4, 30, 10, 22, 0.1, 0, 7); g.fillStyle = '#fff'; g.fill(); g.stroke(); } }
    else if (o.mode === 'doodle') { o.circle(g, 0, -6, 13); if (thumb) o.line(g, [[2, 6], [4, 34]], 7); }
    else { const col = isBack ? shade(o.skin) : o.skin; const draw = () => { g.fillStyle = col; g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); g.arc(0, -8, 19, 0, 7); g.fill(); if (lw) g.stroke();
        if (thumb) { g.beginPath(); g.ellipse(4, 22, 9, 19, 0.1, 0, 7); g.fill(); if (lw) g.stroke(); } };
      o.mode === 'paper' ? o.piece(g, draw) : draw(); }
    g.restore();
  };
  const foot = (L, isBack) => {
    const ang = Math.atan2(L.toe[1] - L.foot[1], L.toe[0] - L.foot[0]);
    g.save(); g.translate(...L.foot); g.rotate(ang);
    const col = isBack ? shade(o.shoe) : o.shoe;
    if (o.mode === 'doodle') { o.ellipse(g, 18, 4, 30, 14); g.restore(); return; }
    const draw = () => { g.fillStyle = col; g.strokeStyle = ink; g.lineWidth = lw; g.beginPath();
      if (o.mode === 'hose') g.ellipse(24, 8, 48, 24, 0, 0, 7); else g.roundRect(-16, -8, 70, 32, [8, 16, 16, 8]);
      g.fill(); if (lw) g.stroke(); if (o.mode === 'hose') { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(40, 18, 12, 6, -0.3, 0, 7); g.fill(); } };
    o.mode === 'paper' ? o.piece(g, draw) : draw(); g.restore();
  };
  const limbArm = (A, back) => { if (o.mode === 'hose') seg([A.sh, A.el, A.hand], null, 15, ink, back); else { seg(A.sh, A.el, 34, o.shirt, back); seg(A.el, A.hand, 26, o.skin, back); } hand(A, back, !back && P.thumb > 0); };
  const limbLeg = (L, back) => { if (o.mode === 'hose') seg([L.hip, L.knee, L.foot], null, 17, ink, back); else { seg(L.hip, L.knee, 40, o.pants, back); seg(L.knee, L.foot, 34, o.mode === 'flat' || o.mode === 'paper' ? o.sock || o.pants : o.pants, back); } foot(L, back); };
  g.save(); bodyFrame(g, P, F);
  limbArm(J.armB, true); limbLeg(J.legB, true);
  // torso
  g.save(); g.rotate(-R(P.torso));
  const torso = () => {
    if (o.mode === 'hose') { g.fillStyle = ink; g.beginPath(); g.ellipse(0, 72, 54, 92, 0, 0, 7); g.fill();
      g.fillStyle = '#5a5a5a'; g.beginPath(); g.ellipse(0, 20, 56, 44, 0, Math.PI, 2 * Math.PI); g.lineTo(56, 26); g.lineTo(-56, 26); g.fill();
      g.fillStyle = '#fff'; for (const x of [-22, 22]) { g.beginPath(); g.ellipse(x + 6, 32, 8, 10, 0, 0, 7); g.fill(); } }
    else if (o.mode === 'doodle') { o.line(g, [[0, -6], [0, LEN.torso]], 6); o.line(g, [[-40, LEN.torso - 30], [-44, 30], [44, 30], [40, LEN.torso - 30], [-40, LEN.torso - 30]], 4); }
    else { g.fillStyle = o.shirt; g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); g.roundRect(-50, 4, 100, LEN.torso + 10, [26, 26, 20, 20]); g.fill(); if (lw) g.stroke();
      g.fillStyle = o.pants; g.beginPath(); g.roundRect(-52, -26, 104, 58, [10, 10, 26, 26]); g.fill(); if (lw) g.stroke();
      if (o.stripe) { g.fillStyle = o.stripe; g.fillRect(-48, 90, 96, 18); } }
  };
  o.mode === 'paper' ? o.piece(g, torso) : torso();
  g.restore();
  limbLeg(J.legF, false);
  // head
  g.save(); headFrame(g, J);
  const head = () => {
    const H = LEN.headR;
    if (o.mode === 'hose') { g.fillStyle = ink; g.beginPath(); g.arc(0, 0, H, 0, 7); g.fill();
      g.save(); g.beginPath(); g.arc(0, 0, H - 4, 0, 7); g.clip(); g.fillStyle = o.skin; g.beginPath(); g.ellipse(46, -18, 62, 70, 0, 0, 7); g.fill(); g.restore();
      g.fillStyle = ink; g.beginPath(); g.ellipse(H * 0.98, -8, 24, 20, 0, 0, 7); g.fill();   // nose
      // little derby hat
      g.save(); g.rotate(-0.18); g.fillStyle = ink; g.beginPath(); g.ellipse(0, H * 0.82, 70, 14, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, H * 0.95, 44, 38, 0, 0, Math.PI); g.fill(); g.restore(); }
    else if (o.mode === 'doodle') { o.circle(g, 0, 0, H); o.line(g, [[-30, H - 4], [-18, H + 22], [-4, H - 2], [10, H + 20], [22, H - 6]], 4); }
    else { if (o.hair) { g.fillStyle = o.hair; g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); g.moveTo(-H * 0.9, 10); for (let i = 0; i <= 6; i++) { const a = Math.PI * (0.95 - i * 0.13); g.lineTo(Math.cos(a) * (H + (i % 2 ? 28 : 6)), Math.sin(a) * (H + (i % 2 ? 28 : 6))); } g.lineTo(H * 0.4, H * 0.8); g.closePath(); g.fill(); if (lw) g.stroke(); }
      g.fillStyle = o.skin; g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); g.arc(0, 0, H, 0, 7); g.fill(); if (lw) g.stroke();
      g.beginPath(); g.ellipse(-H * 0.55, -4, 16, 22, 0, 0, 7); g.fill(); if (lw) g.stroke();                       // ear
      g.beginPath(); g.ellipse(H * 0.95, -6, 22, 18, 0, -1.8, 1.8); g.fill(); if (lw) g.stroke();                       // nose
      if (o.hair) { g.fillStyle = o.hair; g.beginPath(); g.arc(0, 0, H, R(55), R(175)); g.quadraticCurveTo(-H * 0.2, H * 0.5, H * 0.55, H * 0.82); g.fill(); } }
  };
  o.mode === 'paper' ? o.piece(g, head) : head();
  if (o.mode === 'paper') o.faceFn(g, P, t); else face(g, P, t, o.face);
  g.restore();
  limbArm(J.armF, false);
  g.restore();
}

// banana peel (screen space): three floppy lobes + stem
export function bananaPeel(g, pe, o = {}) {
  const s = o.s || 1; g.save(); g.translate(pe.x, pe.y); g.rotate(R(pe.rot)); g.scale(s, s);
  g.fillStyle = o.fill || '#ffd83a'; g.strokeStyle = o.ink || '#222'; g.lineWidth = o.lw ?? 6; g.lineJoin = 'round';
  const lobe = (a, l) => { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(-26, -l * 0.6, -6, -l); g.quadraticCurveTo(10, -l * 0.7, 12, 0); g.closePath(); g.fill(); if (o.lw !== 0) g.stroke(); g.restore(); };
  lobe(-1.25, 52); lobe(1.2, 50); lobe(-0.1, 38);
  g.fillStyle = o.inner || '#fff6c8'; g.beginPath(); g.ellipse(0, -4, 20, 13, 0, 0, 7); g.fill(); if (o.lw !== 0) g.stroke();
  g.fillStyle = o.stem || '#6b4a1e'; g.beginPath(); g.roundRect(-6, -32, 12, 22, 4); g.fill(); if (o.lw !== 0) g.stroke();
  g.restore();
}
// dust puffs: list of [x, y, t0, size]
export function puffs(g, list, t, o = {}) {
  for (const [x, y, t0, sz = 1] of list) { const a = t - t0; if (a < 0 || a > 0.7) continue; const k = a / 0.7;
    for (let i = 0; i < 6; i++) { const ang = Math.PI + (i / 5) * Math.PI, d = (30 + 140 * E.out(k)) * sz, r = (34 - 20 * k) * sz;
      const px = x + Math.cos(ang) * d * 1.3, py = y + Math.sin(ang) * d * 0.45 - 10;
      o.draw ? o.draw(g, px, py, r, k) : (g.globalAlpha = 1 - k * 0.6, g.beginPath(), g.arc(px, py, r, 0, 7), g.fillStyle = o.fill || '#fff', g.fill(), g.lineWidth = o.lw || 5, g.strokeStyle = o.ink || '#222', g.stroke(), g.globalAlpha = 1); } }
}
export const DUST = (F0) => [[F0.slipX, 1380, T.slip, 0.6], [690, 1380, T.land, 1.3], [640, 1380, T.flop + 0.2, 0.7]];
