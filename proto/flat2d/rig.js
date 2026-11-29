// rig.js — reusable cartoon character rig: parametric faces + expressions + four characters.
// Coordinates: head-local, head centre = (0,0), head half-width ~150. Draw with ctx.translate/scale.
'use strict';
const INKC = '#22120e';

// ---------- expressions ----------
// browUp: whole brow raise (-1..1); browIn: inner-end raise (+ worried/scared, - angry);
// lid: upper lid opening (0 closed .. 1 normal .. 1.3 wide); low: lower-lid raise (squint/smile cheeks);
// gaze: [x,y] in -1..1; mouth: open 0..1, smile -1..1, wide ~1; tear 0..1; blush 0..1; sweat 0..1
const EXPR = {
  neutral: { browUp: 0, browIn: 0, lid: 0.9, low: 0, gaze: [0, 0], open: 0, smile: 0.1, wide: 1, tear: 0, blush: 0.3 },
  warm: { browUp: 0.2, browIn: 0.2, lid: 0.75, low: 0.45, gaze: [0, 0], open: 0.1, smile: 0.8, wide: 1.1, tear: 0, blush: 0.6 },
  angry: { browUp: -0.4, browIn: -1, lid: 0.7, low: 0.25, gaze: [0, 0], open: 0.05, smile: -0.6, wide: 0.9, tear: 0, blush: 0.1 },
  scared: { browUp: 0.8, browIn: 1, lid: 1.3, low: 0, gaze: [0, 0], open: 0.55, smile: -0.5, wide: 0.8, tear: 0.6, blush: 0.2, sweat: 1 },
  crying: { browUp: 0.4, browIn: 1, lid: 0.55, low: 0.35, gaze: [0, 0.3], open: 0.35, smile: -0.9, wide: 1.1, tear: 1, blush: 0.9 },
  shock: { browUp: 1, browIn: 0.4, lid: 1.35, low: 0, gaze: [0, 0], open: 0.9, smile: -0.2, wide: 0.75, tear: 0, blush: 0 },
};
function exprMix(a, b, t) { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], t)) : lerp(a[k] ?? 0, b[k] ?? 0, t); for (const k in b) if (!(k in o)) o[k] = lerp(0, b[k], t); return o; }

// ---------- face parts ----------
function eye(x, C, E, s, t) {
  const L = C.L, ew = C.eyeW, eh = C.eyeH; const ex = s * C.eyeX, ey = C.eyeY;
  const open = clamp(E.lid * (E.blinkK ?? 1), 0, 1.5); const low = E.low || 0;
  x.save(); x.translate(ex, ey); x.scale(s, 1); // +x = outward
  const top = eh * open, bot = eh * (0.55 - low * 0.35);
  if (open > 0.08) {
    const white = blob([-ew * 0.55, 2, -ew * 0.25, -top * 0.95, ew * 0.2, -top * 1.05, ew * 0.55, -top * 0.35, ew * 0.4, bot * 0.75, -ew * 0.1, bot, -ew * 0.45, bot * 0.6], 0, 3);
    x.save(); x.clip(white);
    x.fillStyle = C.sclera || '#f7f1e8'; x.fill(white);
    const gx = (E.gaze[0] * s) * ew * 0.28, gy = E.gaze[1] * eh * 0.3 + 2; const ir = C.iris * (E.irisK || 1);
    x.fillStyle = C.irisC; x.beginPath(); x.arc(gx, gy, ir, 0, 7); x.fill();
    x.fillStyle = mixh(C.irisC, '#000', 0.45); x.beginPath(); x.arc(gx, gy - ir * 0.15, ir * 0.92, Math.PI, 0); x.fill();
    x.fillStyle = C.irisC; x.beginPath(); x.arc(gx, gy + 1, ir * 0.78, 0, 7); x.fill();
    x.fillStyle = '#0e0606'; x.beginPath(); x.arc(gx, gy, ir * (E.pupil || 0.45), 0, 7); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(gx - ir * 0.35 * s, gy - ir * 0.4, ir * 0.28, 0, 7); x.fill();
    if (C.catch) { x.fillStyle = C.catch; x.beginPath(); x.arc(gx + ir * 0.3 * s, gy + ir * 0.35, ir * 0.18, 0, 7); x.fill(); } // coloured catch-light (fire etc.)
    x.fillStyle = 'rgba(60,20,40,0.2)'; x.fillRect(-ew, -top * 1.2, ew * 2, top * 0.42); // lid shadow on the eyeball
    x.restore();
    // lids
    brush(x, [-ew * 0.6, 3, -ew * 0.28, -top * 1.02, ew * 0.2, -top * 1.1, ew * 0.62, -top * 0.3], C.lidW, INKC, s + 1);
    if (C.lashes) brush(x, [ew * 0.48, -top * 0.5, ew * 0.7, -top * 0.75, ew * 0.82, -top * 0.95], C.lidW * 0.9, INKC, s + 2);
    brush(x, [-ew * 0.4, bot * 0.7, ew * 0.05, bot * 1.05, ew * 0.42, bot * 0.7], C.lidW * 0.45, mixh(C.skinS, INKC, 0.4), s + 3);
  } else brush(x, [-ew * 0.6, 2, 0, eh * 0.28, ew * 0.6, 0], C.lidW, INKC, s + 4); // closed
  // lid crease (follows the opening) + age lines
  brush(x, [-ew * 0.3, -top * 1.05 - eh * 0.42, ew * 0.15, -top * 1.12 - eh * 0.46, ew * 0.5, -top * 0.6 - eh * 0.35], 3.5, mixh(C.skinS, INKC, 0.25), s + 5);
  if (C.age > 0.3) {
    brush(x, [-ew * 0.35, bot + eh * 0.45, ew * 0.05, bot + eh * 0.62, ew * 0.4, bot + eh * 0.4], 3.5, mixh(C.skinS, INKC, 0.15), s + 6);
    for (let k = 0; k < 3; k++) brush(x, [ew * 0.68, -eh * 0.2 + k * eh * 0.32, ew * 0.85, -eh * 0.15 + k * eh * 0.45, ew * 0.98, -eh * 0.05 + k * eh * 0.6], 3, mixh(C.skinS, INKC, 0.15), s + 7 + k);
  }
  x.restore();
  // tear: wet lower-lid line + a drop that slides down the cheek
  if (E.tear > 0.02) {
    const ph = ((t || 0) * 0.45 + (s > 0 ? 0.5 : 0)) % 1; const ty = ey + bot + 6 + ph * 120 * E.tear, tx = ex + s * ew * 0.15;
    x.save(); x.globalAlpha = 0.75 * E.tear; x.strokeStyle = 'rgba(190,230,255,0.8)'; x.lineWidth = 4; x.beginPath(); x.moveTo(ex - ew * 0.4, ey + bot * 0.9); x.quadraticCurveTo(ex, ey + bot * 1.25, ex + ew * 0.42, ey + bot * 0.85); x.stroke();
    x.strokeStyle = 'rgba(200,235,255,0.45)'; x.lineWidth = 7; x.beginPath(); x.moveTo(tx, ey + bot + 4); x.quadraticCurveTo(tx + s * 6, (ty + ey) / 2 + 20, tx + s * 4, ty); x.stroke();
    x.globalAlpha = E.tear; toon(x, blob([tx + s * 4, ty - 16, tx + s * 4 + 9, ty + 4, tx + s * 4, ty + 13, tx + s * 4 - 9, ty + 4], 0, 2), { base: '#bfe6ff', shade: '#6fa8e0', so: 5, L: [-s, -1], line: 2.5, ink: '#3a6aa0', wash: 0, pool: 0, hatch: 0, after: q => { q.fillStyle = '#fff'; q.fill(ellipse(tx + s * 2, ty - 2, 2.5, 4, 0, 1, 6)); } });
    x.restore();
  }
}
function brow(x, C, E, s) {
  const bx = s * C.eyeX, by = C.eyeY - C.eyeH * 1.25 - C.browGap - E.browUp * 18 - Math.max(0, E.lid - 1) * 14;
  const inY = -E.browIn * 16, outY = E.browIn * 4 - (E.browIn < 0 ? 4 : 0);
  const p = [bx - s * C.eyeW * 0.6, by + inY, bx - s * C.eyeW * 0.1, by + inY * 0.6 - 8, bx + s * C.eyeW * 0.4, by - 6 + outY * 0.6, bx + s * C.eyeW * 0.72, by + 6 + outY];
  if (C.bushy) { toon(x, blob([p[0], p[1] + 8, p[2], p[3] - 8, p[4], p[5] - 10, p[6] + 4, p[7], p[4], p[5] + 10, p[2], p[3] + 10], 3, s + 30), { base: C.browC, shade: shadeOf(C.browC, 0.4), so: 6, L: C.L, line: 4, ink: INKC, pool: 0, hatch: 0, after: q => { for (let k = 0; k < 6; k++) brush(q, [p[0] + (p[6] - p[0]) * k / 6, p[1] + (p[7] - p[1]) * k / 6 + 6, p[0] + (p[6] - p[0]) * (k + 0.7) / 6, p[1] + (p[7] - p[1]) * k / 6 - 6], 2.5, shadeOf(C.browC, 0.5), k); } }); }
  else brush(x, p, C.browW, C.browC, s + 31);
  // knit lines between brows when worried/angry
  if (Math.abs(E.browIn) > 0.5 && s > 0) { const k = Math.abs(E.browIn) - 0.5; x.save(); x.globalAlpha = k * 1.6; brush(x, [-10, by - 14, -6, by + 10], 4, mixh(C.skinS, INKC, 0.3), 3); brush(x, [10, by - 14, 6, by + 10], 4, mixh(C.skinS, INKC, 0.3), 4); x.restore(); }
}
function nose(x, C, E) {
  const ny = C.noseY, k = C.noseK; const L = C.L;
  let P;
  if (C.nose === 'big') P = blob([0, ny - 70 * k, 20 * k, ny - 30 * k, 50 * k, ny + 10 * k, 52 * k, ny + 40 * k, 24 * k, ny + 52 * k, 0, ny + 46 * k, -24 * k, ny + 52 * k, -52 * k, ny + 40 * k, -50 * k, ny + 10 * k, -20 * k, ny - 30 * k], 1, 8);
  else if (C.nose === 'round') P = blob([0, ny - 50 * k, 22 * k, ny - 10 * k, 38 * k, ny + 22 * k, 18 * k, ny + 38 * k, -18 * k, ny + 38 * k, -38 * k, ny + 22 * k, -22 * k, ny - 10 * k], 1, 8);
  else P = blob([2, ny - 36 * k, 14 * k, ny + 6 * k, 24 * k, ny + 22 * k, 10 * k, ny + 30 * k, -10 * k, ny + 30 * k, -22 * k, ny + 20 * k, -8 * k, ny + 4 * k], 1, 8);
  toon(x, P, { base: mixh(C.skin, '#e0705a', C.noseRed ?? 0.15), shade: C.skinS, so: 14 * k, L, rim: C.skinR, ro: 4, R: C.R, line: C.nose === 'small' ? 0 : 4.5, ink: INKC, wash: 0.35, pool: 6, hatch: 0.4,
    after: q => { q.fillStyle = 'rgba(255,255,255,0.55)'; q.fill(ellipse(-L[0] * -10 * k - 6 * k, ny + 12 * k, 7 * k, 5 * k, 0, 2, 8)); } });
  if (C.nose === 'small') { brush(x, [-C.L[0] * 10 - 12, ny + 22 * k, 0, ny + 31 * k, 12, ny + 22 * k], 4, mixh(C.skinS, INKC, 0.35), 2); brush(x, [10 * k, ny - 30 * k, 14 * k, ny, 20 * k, ny + 18 * k], 3, mixh(C.skinS, INKC, 0.2), 3); }
  // nostrils
  [-1, 1].forEach(s => { x.fillStyle = 'rgba(70,20,25,0.75)'; x.fill(ellipse(s * (C.nose === 'small' ? 7 : 16) * k, ny + (C.nose === 'small' ? 25 : 36) * k, 5 * k, 3.5 * k, 0, s, 8)); });
}
function mouth(x, C, E, t) {
  const my = C.mouthY, mw = C.mouthW * E.wide, sm = E.smile, op = E.open; const tr = E.tremble ? noise1((t || 0) * 18, 5) * 3 * E.tremble : 0;
  const cy = my - sm * 14, cornerY = my - sm * 22 + Math.max(0, -sm) * 8;
  const upY = my - op * 12 - sm * 4, loY = my + op * 64 * (C.jawK || 1) + tr + 4;
  // nasolabial folds (stronger with smile and age)
  const fk = clamp(0.25 + Math.max(0, sm) * 0.6 + C.age * 0.5);
  [-1, 1].forEach(s => { x.save(); x.globalAlpha = fk; brush(x, [s * C.noseK * 44, C.noseY + 30, s * (mw + 14), my - 30 - sm * 10, s * (mw + 20), cornerY + 10], 4.5, mixh(C.skinS, INKC, 0.25), s + 40); x.restore(); });
  if (op > 0.06) {
    const M = blob([-mw, cornerY, -mw * 0.5, upY - 6, 0, upY - 2, mw * 0.5, upY - 6, mw, cornerY, mw * 0.55, loY - 6 - sm * 8, 0, loY, -mw * 0.55, loY - 6 - sm * 8], 0, 5);
    x.save(); x.clip(M); x.fillStyle = '#4a1418'; x.fill(M);
    x.fillStyle = '#f4ece0'; x.fill(blob([-mw, upY - 40, mw, upY - 40, mw * 0.8, upY + 14 * (0.4 + op), 0, upY + 18 * (0.4 + op), -mw * 0.8, upY + 14 * (0.4 + op)], 0, 6)); // top teeth
    if (C.gapTooth) { x.fillStyle = '#4a1418'; x.fillRect(-3, upY - 4, 6, 18); }
    x.fillStyle = '#c8505a'; x.fill(ellipse(0, loY + 2, mw * 0.55, 24 * op + 6, 0, 7, 10)); // tongue
    x.restore();
    ink(x, M, 5, INKC);
    if (C.lips) { x.fillStyle = C.lips; x.fill(blob([-mw * 0.7, loY - 6 - sm * 6, 0, loY + 4, mw * 0.7, loY - 6 - sm * 6, mw * 0.5, loY + 14, 0, loY + 18, -mw * 0.5, loY + 14], 1, 9)); x.fillStyle = 'rgba(255,255,255,0.45)'; x.fill(ellipse(-mw * 0.15, loY + 9, mw * 0.18, 3, 0, 2, 8)); }
  } else {
    brush(x, [-mw, cornerY, -mw * 0.45, cy + 3, 0, cy + 5 + sm * 5, mw * 0.45, cy + 3, mw, cornerY], 7, INKC, 11);
    if (C.lips) { x.fillStyle = C.lips; x.fill(blob([-mw * 0.6, cy + 6, 0, cy + 10, mw * 0.6, cy + 6, mw * 0.4, cy + 22, 0, cy + 26, -mw * 0.4, cy + 22], 1, 9)); }
    else brush(x, [-mw * 0.4, my + 22, 0, my + 26, mw * 0.4, my + 22], 4, mixh(C.skinS, INKC, 0.25), 12); // lower-lip shadow
  }
  if (sm > 0.3) [-1, 1].forEach(s => brush(x, [s * (mw - 4), cornerY - 8, s * (mw + 8), cornerY + 2, s * (mw + 2), cornerY + 12], 4, INKC, s + 50)); // smile dimples
  // chin crease
  brush(x, [-26, C.chinY - 22, 0, C.chinY - 18, 26, C.chinY - 22], 4, mixh(C.skinS, INKC, 0.2), 13);
}

// ---------- full head ----------
function head(x, C, E, t) {
  const L = C.L, R = C.R;
  if (C.hairBack) C.hairBack(x, C, E, t);
  [-1, 1].forEach(s => toon(x, ellipse(s * C.earX, C.earY, 26 * C.earK, 40 * C.earK, 3, s + 5), { base: C.skin, shade: C.skinS, so: 14, L, rim: C.skinR, ro: 6, R, line: 5, ink: INKC, pool: 6, after: q => brush(q, [s * (C.earX - 6), C.earY - 20, s * (C.earX + 6), C.earY, s * (C.earX - 2), C.earY + 22], 5, mixh(C.skinS, INKC, 0.3), 3) }));
  const H = blob(C.headPts, 2, 4);
  toon(x, H, { base: C.skin, shade: mixh(C.skin, C.skinS, 0.8), so: 40, L, shade2: mixh(C.skin, C.skinS, 0.45), so2: 90, rim: C.skinR, ro: 10, R, line: 6.5, ink: INKC, wash: 0.55, hatch: 0.45, pool: 16,
    after: q => {
      // soft key-light pool + cheek blush + under-chin occlusion
      q.fillStyle = rad(q, L[0] * 90, L[1] * 90 - 20, 10, 260, [[0, 'rgba(255,236,200,0.35)'], [1, 'rgba(255,236,200,0)']]); q.fill(H);
      const bl = 0.25 + (E.blush || 0) * 0.6; [-1, 1].forEach(s => { q.fillStyle = rad(q, s * C.eyeX * 1.15, C.eyeY + 70, 0, 62, [[0, `rgba(235,80,90,${bl * 0.55})`], [1, 'rgba(235,80,90,0)']]); q.fillRect(s * C.eyeX * 1.15 - 70, C.eyeY, 140, 140); });
      if (C.freckles) { const r = rng(4); for (let i = 0; i < 26; i++) { q.fillStyle = 'rgba(150,70,40,0.5)'; q.fill(ellipse((r() < .5 ? -1 : 1) * (40 + r() * 70), C.eyeY + 40 + r() * 40, 2.6, 2.2, 0, i, 6)); } }
      if (C.forehead || E.browUp > 0.4) { const k = clamp((C.forehead || 0) + Math.max(0, E.browUp - 0.4) * 1.5); q.save(); q.globalAlpha = k; for (let i = 0; i < 3; i++) brush(q, [-70, C.eyeY - 95 - i * 18, 0, C.eyeY - 101 - i * 18, 70, C.eyeY - 95 - i * 18], 4, mixh(C.skinS, INKC, 0.2), i + 20); q.restore(); }
      if (C.stubble) { const r = rng(5); q.fillStyle = C.stubble; for (let i = 0; i < 500; i++) { const a = r() * Math.PI, rr = 90 + r() * 70; const px = Math.cos(a) * rr * 0.95, py = C.mouthY - 40 + Math.sin(a) * rr * 0.7; q.fillRect(px, py, 2, 2); } }
      if (C.headShine) { q.fillStyle = 'rgba(255,255,255,0.35)'; q.fill(ellipse(-40, -C.headH * 0.78, 50, 20, 3, 9)); }
    } });
  if (E.sweat) { x.save(); x.globalAlpha = E.sweat; toon(x, blob([C.headW * 0.72, C.eyeY - 70, C.headW * 0.79, C.eyeY - 40, C.headW * 0.72, C.eyeY - 28, C.headW * 0.66, C.eyeY - 40], 0, 3), { base: '#cfeeff', shade: '#7ab0e0', so: 5, L, line: 2.5, ink: '#3a6aa0', wash: 0, pool: 0, hatch: 0 }); x.restore(); }
  if (C.beardBack) C.beardBack(x, C, E, t);
  mouth(x, C, E, t);
  if (C.beard) C.beard(x, C, E, t);
  nose(x, C, E);
  [-1, 1].forEach(s => eye(x, C, E, s, t));
  [-1, 1].forEach(s => brow(x, C, E, s));
  if (C.glasses) C.glasses(x, C, E);
  if (C.hairFront) C.hairFront(x, C, E, t);
}

// ---------- characters ----------
function baseChar(o) {
  return Object.assign({ L: [-0.6, -0.75], R: [0.85, -0.45], age: 0.3, eyeX: 58, eyeY: -10, eyeW: 52, eyeH: 20, iris: 11, irisC: '#4a2c1c', lidW: 7, browW: 12, browGap: 10, browC: '#3a2418',
    noseY: 18, noseK: 1, nose: 'round', mouthY: 108, mouthW: 40, chinY: 158, earX: 150, earY: 8, earK: 1, headW: 150, headH: 150 }, o);
}
function headPoly(w, h, jaw = 1, chin = 1) { return [0, -h, w * 0.62, -h * 0.94, w * 0.94, -h * 0.55, w, 0, w * 0.94 * jaw, h * 0.48, w * 0.72 * jaw, h * 0.82, w * 0.36 * chin, h * 1.02, 0, h * 1.06, -w * 0.36 * chin, h * 1.02, -w * 0.72 * jaw, h * 0.82, -w * 0.94 * jaw, h * 0.48, -w, 0, -w * 0.94, -h * 0.55, -w * 0.62, -h * 0.94]; }
function skinSet(base, L, R) { return { skin: base, skinS: mixh(base, '#7a3a6a', 0.38), skinR: mixh(base, '#fff2d8', 0.5) }; }

const CHARS = {
  // old bearded shopkeeper
  walt: (lt = {}) => baseChar({ ...skinSet('#ebb48e'), ...lt, age: 1, forehead: 0.8, headShine: true, headPts: headPoly(150, 155, 1.02, 1.1), headH: 155,
    nose: 'round', noseK: 1.15, noseRed: 0.3, eyeW: 44, eyeH: 15, iris: 9.5, bushy: true, browC: '#f2eee8', browGap: 14, mouthY: 112, mouthW: 34,
    hairBack: (x, C) => [-1, 1].forEach(s => toon(x, blob([s * 132, -88, s * 168, -66, s * 190, -20, s * 184, 34, s * 160, 62, s * 140, 26, s * 146, -36], 3, s + 30), { base: '#f2eee8', shade: '#a99ab8', so: 14, L: C.L, rim: '#fff', ro: 4, R: C.R, line: 4.5, ink: INKC, hatch: 0.3 })),
    beard: (x, C, E, t) => {
      const op = E.open * 40; const B = blob([-150, 10, -132, 90, -100, 160, -56, 220, 0, 246 + op * 0.5, 56, 220, 100, 160, 132, 90, 150, 10, 126, 40, 90, 70, 50, 84, 28, 112 + op, -28, 112 + op, -50, 84, -90, 70, -126, 40], 3, 21);
      toon(x, B, { base: '#f4f0ea', shade: '#aa9cc0', so: 22, L: C.L, rim: '#fff', ro: 6, R: C.R, line: 5.5, ink: INKC, hatch: 0.35, after: q => { const r = rng(3); for (let k = 0; k < 26; k++) { const bx = -120 + r() * 240, by = 60 + r() * 150; brush(q, [bx, by, bx + (r() - .5) * 8, by + 22, bx + (r() - .5) * 10, by + 40], 3, 'rgba(140,128,170,0.55)', k); } } });
      // mustache over the mouth
      toon(x, blob([-96, 86 - E.smile * 6, -64, 60, -20, 62, 0, 72, 20, 62, 64, 60, 96, 86 - E.smile * 6, 104, 108, 72, 98, 40, 104, 0, 96, -40, 104, -72, 98, -104, 108], 2.5, 10), { base: '#f6f2ec', shade: '#a99ab8', so: 12, L: C.L, rim: '#fff', ro: 4, R: C.R, line: 5, ink: INKC, hatch: 0.3, after: q => { for (let k = -3; k <= 3; k++) brush(q, [k * 24, 72, k * 26, 86, k * 28, 98], 3, 'rgba(150,140,175,0.6)', k + 80); } });
    },
    glasses: (x, C) => { [-1, 1].forEach(s => { const gl = ellipse(s * C.eyeX, C.eyeY + 2, 44, 38, 1, s + 70, 14); x.save(); x.globalAlpha = 0.14; x.fillStyle = '#fff8e0'; x.fill(gl); x.restore(); x.save(); x.clip(gl); x.strokeStyle = 'rgba(255,255,255,0.65)'; x.lineWidth = 6; x.beginPath(); x.arc(s * C.eyeX, C.eyeY + 2, 32, Math.PI * 1.05, Math.PI * 1.35); x.stroke(); x.restore(); ink(x, gl, 5.5, '#3a2416'); }); brush(x, [-18, C.eyeY - 4, 0, C.eyeY - 12, 18, C.eyeY - 4], 5, '#3a2416', 4); },
  }),
  // big man: bulbous nose, heavy brow, stubble + short beard, buzz cut
  hank: (lt = {}) => baseChar({ ...skinSet('#d9997a'), ...lt, age: 0.55, headPts: headPoly(140, 150, 1.12, 1.25), headH: 150, headW: 140, nose: 'big', noseK: 1.05, noseRed: 0.25, noseY: 22,
    eyeX: 54, eyeY: -18, eyeW: 42, eyeH: 15, iris: 9, irisC: '#5a6a7a', browW: 22, browGap: 2, browC: '#2a1a14', mouthY: 118, mouthW: 44, jawK: 0.8, stubble: 'rgba(40,24,30,0.45)', earX: 140, earY: 0,
    hairFront: (x, C) => toon(x, blob([-140, -40, -144, -110, -96, -150, 0, -162, 96, -150, 144, -110, 140, -40, 120, -86, 60, -116, 0, -120, -60, -116, -120, -86], 2, 40), { base: '#2a1c18', shade: '#140c10', so: 12, L: C.L, rim: '#c08a70', ro: 5, R: C.R, line: 5, ink: INKC, hatch: 0.3, after: q => { const r = rng(2); q.fillStyle = 'rgba(120,90,80,0.5)'; for (let i = 0; i < 260; i++) q.fillRect(-130 + r() * 260, -160 + r() * 60, 2, 2); } }),
    beard: (x, C, E) => { const op = E.open * 50; toon(x, blob([-138, 40, -120, 110, -80, 160, -36, 186, 0, 192 + op * 0.4, 36, 186, 80, 160, 120, 110, 138, 40, 104, 96, 58, 110, 30, 140 + op, -30, 140 + op, -58, 110, -104, 96], 3, 22), { base: '#3a2418', shade: '#1c1012', so: 14, L: C.L, rim: '#c08a70', ro: 5, R: C.R, line: 5, ink: INKC, hatch: 0.3, after: q => { const r = rng(6); for (let k = 0; k < 30; k++) { const bx = -120 + r() * 240, by = 100 + r() * 80; brush(q, [bx, by, bx + (r() - .5) * 6, by + 18], 2.5, 'rgba(10,4,8,0.55)', k); } } });
      toon(x, blob([-70, 96 - E.smile * 6, -40, 82, 0, 90, 40, 82, 70, 96 - E.smile * 6, 64, 108, 30, 102, 0, 106, -30, 102, -64, 108], 2, 23), { base: '#3a2418', shade: '#1c1012', so: 8, L: C.L, line: 4.5, ink: INKC, hatch: 0 }); },
  }),
  // woman: oval face, auburn hair masses, lashes, lips, freckles
  ruth: (lt = {}) => baseChar({ ...skinSet('#f1b994'), ...lt, age: 0.25, headPts: headPoly(132, 160, 0.9, 0.8), headH: 160, headW: 132, nose: 'small', noseK: 1, noseY: 26, mouthY: 108, mouthW: 30, chinY: 160,
    eyeX: 54, eyeY: -6, eyeW: 52, eyeH: 21, iris: 13, irisC: '#4f7a4a', lashes: true, lidW: 7.5, browW: 9, browC: '#5a2618', lips: '#c8636a', freckles: true, earX: 130, earK: 0.85,
    hairBack: (x, C, E, t) => { const w = Math.sin((t || 0) * 1.7) * 6; toon(x, blob([0, -194, 134, -172, 192, -92, 200, 30, 196, 150 + w, 186, 250 + w, 130, 262, 104, 170, 0, 140, -104, 170, -130, 262, -186, 250 - w, -196, 150 - w, -200, 30, -192, -92, -134, -172], 3, 50), { base: '#7a2e1c', shade: '#3e1420', so: 30, L: C.L, rim: '#ff9a6a', ro: 8, R: C.R, line: 6, ink: INKC, hatch: 0.4 }); },
    hairFront: (x, C, E, t) => { const w = Math.sin((t || 0) * 1.7 + 1) * 4;
      toon(x, blob([-150, -40, -150, -130, -80, -186, 20, -198, 120, -172, 160, -100, 154, -6, 132, -56, 96, -96, 40, -118, -30, -126, -96, -110, -134, -76], 2, 51), { base: '#8a3420', shade: '#3e1420', so: 22, L: C.L, rim: '#ffb07a', ro: 7, R: C.R, line: 6, ink: INKC, hatch: 0.4, after: q => { for (let k = 0; k < 9; k++) brush(q, [-130 + k * 30, -170, -120 + k * 30, -130, -126 + k * 30 + (k % 2) * 10, -90], 3, 'rgba(40,10,20,0.45)', k); } });
      // loose strands (fright)
      brush(x, [-120, -110, -150 + w, -40, -138, 40, -160 + w, 110], 6, '#6a2618', 61); brush(x, [110, -140, 150 - w, -60, 142, 20], 5, '#6a2618', 62); brush(x, [20, -150, 40 + w, -90, 16, -50], 4, '#6a2618', 63);
    },
  }),
  // kid: big round head, big eyes, freckles, cowlick, gap tooth
  benny: (lt = {}) => baseChar({ ...skinSet('#f4c4a0'), ...lt, age: 0, headPts: headPoly(150, 150, 0.92, 0.85), headH: 150, nose: 'small', noseK: 0.9, noseY: 34, mouthY: 104, mouthW: 30, chinY: 150,
    eyeX: 60, eyeY: 4, eyeW: 58, eyeH: 26, iris: 16, irisC: '#3a5a8a', lidW: 6, browW: 9, browGap: 6, browC: '#6a3a1e', freckles: true, gapTooth: true, earX: 148, earY: 18, earK: 1.05,
    hairFront: (x, C, E, t) => { toon(x, blob([-156, -20, -160, -100, -110, -160, -20, -176, 60, -170, 130, -140, 160, -70, 152, -10, 130, -70, 90, -100, 40, -96, 0, -120, -40, -96, -100, -80, -134, -50], 3, 70), { base: '#8a5428', shade: '#4a2418', so: 20, L: C.L, rim: '#ffc890', ro: 7, R: C.R, line: 6, ink: INKC, hatch: 0.35 });
      brush(x, [10, -168, 30, -210, 60, -214, 50, -196], 8, '#6a3a1e', 71); },
  }),
};

// Draw a character head with an expression at (px,py), scale k, tilt rot.
function drawHead(x, C, E, t, px, py, k = 1, rot = 0) { x.save(); x.translate(px, py); x.rotate(rot); x.scale(k, k); head(x, C, E, t); x.restore(); }
// Blink helper: returns multiplier for lid (1 open .. 0 closed) given blink times
function blinkAt(t, times, dur = 0.16) { for (const b of times) { const u = (t - b) / dur; if (u > 0 && u < 1) return Math.abs(u * 2 - 1); } return 1; }
