// Animal Survival Showdown — shared set + 2D overlays (title card, tale-of-the-tape cards, round banners, impact stars,
// dust puffs, verdict stamp). NO GORE: hits read as cartoon stars, dust and recoil only; the loser backs off.
import { E, wordTime, clamp, lerp, ease, prog, rng, alpha, FONTS, text, measure, rr } from '/engine/core.js';
import { THREE, toon, flat, outline, blob, canvasTex, ball, cyl, floor, toonStage, INK } from '/kits/toon3d/toon.js';
import { sunnySky } from '/kits/toon3d/sky.js';
import { project } from '/kits/toon3d/react.js';

export const at = (info, word, fb = 0, nth = 1) => { let after = info.shot.start - 0.1, g = null; for (let i = 0; i < nth; i++) { g = wordTime(word, after); if (g == null) return fb; after = g + 0.05; } return g - info.shot.start; };
export const RED = '#e8463a', BLUE = '#2f7fe0', YEL = '#ffd21f', CARD_INK = '#1c1412';

// ---------------------------------------------------------------- the arena: a Yellowstone-style meadow
// golden-green grass, snow patches, pine stands, rocks, a snowy ridge on the horizon. Fighters meet around the origin;
// the elk side is -X, the wolf side is +X. `snow` (0..1) whitens the ground for the late-winter ending.
export function meadow(st, o = {}) {
  const r = rng(o.seed || 7), g = new THREE.Group(); st.add(g);
  const grassTex = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#a7ad62'; c.fillRect(0, 0, w, h); const rr2 = rng(3);
    for (let i = 0; i < 2600; i++) { const x = rr2() * w, y = rr2() * h, l = 6 + rr2() * 10; c.strokeStyle = rr2() < 0.5 ? 'rgba(110,128,60,.22)' : 'rgba(220,206,140,.22)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rr2() - 0.5) * 4, y - l); c.stroke(); } }, { repeat: [14, 14] });
  const groundM = toon('#ffffff', { map: grassTex, fresh: true });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), groundM); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; gr.userData.noOutline = true; g.add(gr);
  // snow patches (flat soft discs)
  const snowM = toon('#f4f6fa', { fresh: true, transparent: true, opacity: 0.95 });
  const patches = [];
  for (let i = 0; i < 26; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(1, 18), snowM); p.rotation.x = -Math.PI / 2; const a = r() * Math.PI * 2, d = 7 + r() * 40; p.position.set(Math.cos(a) * d, 0.01 + i * 0.0004, Math.sin(a) * d - 6); p.scale.set(1.5 + r() * 3.5, 1 + r() * 2.2, 1); p.receiveShadow = true; p.userData.noOutline = true; g.add(p); patches.push(p); }
  // pines
  const pineDark = toon('#2f5a3c'), pineMid = toon('#3c7048'), trunk = toon('#6b4a32');
  const pine = (x, z, s) => { const t = new THREE.Group(); const tr = cyl(0.18, 0.24, 1.2, trunk, 0, 0.6, 0, 8); t.add(tr);
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.5 - k * 0.38, 1.9, 9), k % 2 ? pineMid : pineDark); c.position.y = 1.5 + k * 1.05; c.castShadow = true; t.add(c); }
    t.position.set(x, 0, z); t.scale.setScalar(s); t.rotation.y = r() * 6; g.add(t); outline(t, { px: 2.2 }); return t; };
  for (let i = 0; i < 34; i++) { const side = i % 2 ? 1 : -1; pine(side * (11 + r() * 26), -10 - r() * 36, 1.2 + r() * 1.6); }
  for (let i = 0; i < 10; i++) pine(-30 + r() * 60, -48 - r() * 14, 2 + r() * 1.2);
  // rocks
  const rockM = toon('#8d8a86');
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 + r() * 0.9, 0), rockM); const a = r() * Math.PI * 2, d = 6 + r() * 20; m.position.set(Math.cos(a) * d, 0.15, Math.sin(a) * d - 4); m.scale.y = 0.55; m.rotation.set(r(), r() * 6, r()); m.castShadow = true; m.receiveShadow = true; g.add(m); outline(m, { px: 2 }); }
  // far ridge: big soft cones with snow caps
  const ridgeM = toon('#8ea3c9'), capM = toon('#eef3fb');
  for (let i = 0; i < 11; i++) { const h = 16 + r() * 16, rad = 24 + r() * 14; const m = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 7), ridgeM); m.position.set(-150 + i * 30 + r() * 10, h / 2 - 2, -170 - r() * 20); g.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.32, h * 0.32, 7), capM); cap.position.set(m.position.x, h - 2 - h * 0.16 + 0.2, m.position.z); cap.rotation.y = m.rotation.y; g.add(cap); }
  const sky = sunnySky(st, { clouds: 8, seed: 5, ...(o.sky || {}) });
  const api = { group: g, sky, snow: 0,
    setSnow(k) { api.snow = k; groundM.color.set('#ffffff').lerp(new THREE.Color('#e9eef6'), k * 0.85); patches.forEach(p => p.scale.z = 1); },
    update(t) { sky.update?.(t); } };
  return api;
}

export function stage(T, o = {}) {
  const st = toonStage(T, { light: 'sunny', fov: o.fov || 34, target: o.target || [0, 0, 0], shadowSize: o.shadowSize || 12, fog: [60, 190, '#e9e2cc'], ...o });
  return st;
}

// ---------------------------------------------------------------- 2D overlays (logical 1080x1920)
const F = FONTS.ui;
function T(g, s, x, y, size, o = {}) { text(g, s, x, y, { size, color: o.color || '#fff', stroke: o.stroke ?? size * 0.16, strokeColor: o.ink || CARD_INK, font: o.font || F, weight: o.weight || 900, align: o.align }); }

// frame-1 title: "WHO WINS?" + "BULL ELK vs WOLF PACK" at the top (clear of captions at 72 %)
export function titleCard(g, t, o = {}) {
  const k = o.static ? 1 : ease.outBack(prog(t, 0.0, 0.35)), y = 250;
  g.save(); g.translate(E.W / 2, y); g.scale(k, k); g.rotate(-0.03);
  const ts = Math.min(170, 170 * (E.W * 0.84) / measure(g, 'WHO WINS?', 170, F, 900)); T(g, 'WHO WINS?', 0, 0, ts, { color: YEL, stroke: ts * 0.18 });
  g.restore();
  const k2 = o.static ? 1 : ease.outBack(prog(t, 0.15, 0.5));
  g.save(); g.translate(E.W / 2, y + 170); g.scale(k2, k2);
  const L = 'BULL ELK', R = 'WOLF PACK', sz = 68, wl = measure(g, L, sz, F, 900), wr = measure(g, R, sz, F, 900), vs = 90;
  const tot = wl + wr + vs; let x = -tot / 2;
  T(g, L, x + wl / 2, 0, sz, { color: '#fff', ink: '#3a0f0a' }); g.save(); g.globalAlpha = 0.0; g.restore();
  rr(g, x - 14, 44, wl + 28, 12, 6); g.fillStyle = RED; g.fill(); x += wl;
  T(g, 'vs', x + vs / 2, 4, 58, { color: YEL }); x += vs;
  T(g, R, x + wr / 2, 0, sz, { color: '#fff', ink: '#0a1a3a' });
  rr(g, x - 14, 44, wr + 28, 12, 6); g.fillStyle = BLUE; g.fill();
  g.restore();
}

// tale-of-the-tape card: corner colour band + name + rows [label, value, note]
export function tapeCard(g, age, o) {
  const { corner = 'RED CORNER', name, rows, color = RED, y = 330, side = 0 } = o;
  const k = ease.outBack(prog(age, 0, 0.32)), w = 900, h = 150 + rows.length * 150, x0 = E.W / 2 - w / 2;
  g.save(); g.translate(E.W / 2 + (1 - clamp(k)) * (side || 1) * 700, y); g.translate(-E.W / 2, 0);
  g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 30; g.shadowOffsetY = 10;
  rr(g, x0, 0, w, h, 34); g.fillStyle = 'rgba(22,16,18,.86)'; g.fill(); g.shadowColor = 'transparent';
  rr(g, x0, 0, w, 120, 34); g.fillStyle = color; g.fill(); g.fillRect(x0, 84, w, 36);
  T(g, corner, x0 + 40, 40, 34, { align: 'left', color: 'rgba(255,255,255,.85)', stroke: 6 });
  T(g, name, x0 + 40, 86, 64, { align: 'left', stroke: 10 });
  rows.forEach((rw, i) => {
    const a = clamp(prog(age, 0.25 + i * 0.35, 0.45 + i * 0.35)), yy = 120 + 80 + i * 150;
    g.save(); g.globalAlpha = a; g.translate((1 - a) * 40, 0);
    T(g, rw[0], x0 + 40, yy - 22, 34, { align: 'left', color: 'rgba(255,255,255,.7)', stroke: 6 });
    T(g, rw[1], x0 + 40, yy + 34, 74, { align: 'left', color: YEL, stroke: 12 });
    if (rw[2]) T(g, rw[2], x0 + w - 40, yy - 22, 32, { align: 'right', color: '#fff', stroke: 6 });
    if (i < rows.length - 1) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x0 + 40, yy + 92, w - 80, 3); }
    g.restore();
  });
  g.restore();
}

// "ROUND 1" banner: slams in, holds, slides off
export function roundBanner(g, age, n, o = {}) {
  const dur = o.dur || 1.4; if (age < 0 || age > dur) return;
  const k = ease.outBack(prog(age, 0, 0.25)), out = ease.in(prog(age, dur - 0.25, dur)), y = o.y || 330;
  g.save(); g.translate(E.W / 2, y); g.rotate(-0.04); g.scale((0.6 + 0.4 * k) * (1 - out * 0.3), (0.6 + 0.4 * k) * (1 - out * 0.3)); g.globalAlpha = clamp(k * 1.5) * (1 - out);   // v2: no slide-off (no mid-slide frames)
  rr(g, -330, -88, 660, 176, 26); g.fillStyle = CARD_INK; g.fill();
  rr(g, -318, -76, 636, 152, 20); g.fillStyle = YEL; g.fill();
  T(g, `ROUND ${n}`, 0, 6, 112, { color: CARD_INK, stroke: 0 });
  if (o.sub) T(g, o.sub, 0, 128, 46, { color: '#fff', stroke: 10 });
  g.restore();
}

// impact burst: cartoon star + "POW"-free spikes + small stars, at a 3D point (screen-projected)
export function impact(g, st, p, age, o = {}) {
  const dur = o.dur || 0.55; if (age < 0 || age > dur) return;
  const a = project(st, p), s = (o.size || 1) * clamp(a.s * 0.9, 60, 260), k = age / dur;
  g.save(); g.translate(a.x, a.y); g.rotate(o.rot || 0.2);
  const sc = ease.outBack(prog(age, 0, 0.12)) * (1 - 0.25 * k); g.globalAlpha = 1 - prog(age, dur * 0.6, dur);
  const spikes = 10; g.beginPath();
  for (let i = 0; i <= spikes * 2; i++) { const ang = (i / (spikes * 2)) * Math.PI * 2, rad = (i % 2 ? 0.45 : 1) * s * sc * (i % 4 === 0 ? 1.15 : 1); g.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad); }
  g.closePath(); g.fillStyle = '#fff6c0'; g.strokeStyle = CARD_INK; g.lineWidth = 9; g.fill(); g.stroke();
  g.beginPath(); for (let i = 0; i <= spikes * 2; i++) { const ang = (i / (spikes * 2)) * Math.PI * 2 + 0.15, rad = (i % 2 ? 0.25 : 0.6) * s * sc; g.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad); }
  g.closePath(); g.fillStyle = YEL; g.fill();
  // flying little stars
  for (let i = 0; i < 6; i++) { const ang = i * 1.05 + 0.4, d = s * (0.9 + 1.3 * ease.out(k)); star5(g, Math.cos(ang) * d, Math.sin(ang) * d - k * 30, s * 0.16 * (1 - k * 0.5), i % 2 ? '#fff' : YEL); }
  if (o.word) { g.rotate(-0.25); T(g, o.word, 0, 0, s * 0.42, { color: '#ff5a3a', stroke: s * 0.07 }); }
  g.restore();
}
export function star5(g, x, y, r, col) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } g.closePath(); g.fillStyle = col; g.strokeStyle = CARD_INK; g.lineWidth = Math.max(3, r * 0.18); g.fill(); g.stroke(); }

// dizzy stars circling a head (the loser of an exchange)
export function dizzy(g, st, p, age, o = {}) {
  const dur = o.dur || 1.6; if (age < 0 || age > dur) return; const a = project(st, p), s = clamp(a.s * 0.5, 30, 120), al = 1 - prog(age, dur - 0.3, dur);
  g.save(); g.globalAlpha = al; for (let i = 0; i < 3; i++) { const ang = age * 6 + i * 2.09; star5(g, a.x + Math.cos(ang) * s * 1.2, a.y - s * 0.6 + Math.sin(ang) * s * 0.35, s * 0.28, YEL); } g.restore();
}

// dust puffs kicked up at ground points: list of [x,z,t0]
export function dust(g, st, puffs, t) {
  for (const [x, z, t0, sz = 1] of puffs) { const age = t - t0; if (age < 0 || age > 1.1) continue; const k = age / 1.1;
    for (let i = 0; i < 6; i++) { const ang = (i / 6) * Math.PI * 2, d = (0.3 + k * 1.3) * sz; const a = project(st, [x + Math.cos(ang) * d, 0.2 + k * 0.6 * sz, z + Math.sin(ang) * d * 0.6]);
      const r = clamp(a.s * (0.28 + k * 0.35) * sz, 6, 140); g.globalAlpha = 0.5 * (1 - k); g.fillStyle = '#e8dcc0'; g.strokeStyle = 'rgba(80,60,40,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(a.x, a.y, r, 0, 7); g.fill(); g.stroke(); }
    g.globalAlpha = 1; }
}

// verdict stamp (big rotated text in a rounded box)
export function stamp(g, age, s1, s2, o = {}) {
  if (age < 0) return; const k = prog(age, 0, 0.22), sc = lerp(2.2, 1, ease.out(k)), y = o.y || 360;
  g.save(); g.translate(E.W / 2, y); g.rotate(-0.06); g.scale(sc, sc); g.globalAlpha = clamp(k * 2);
  const w = o.w || 860; rr(g, -w / 2, -120, w, o.h || 250, 30); g.fillStyle = o.bg || 'rgba(22,16,18,.88)'; g.fill(); g.lineWidth = 12; g.strokeStyle = o.color || YEL; g.stroke();
  T(g, s1, 0, -48, 62, { color: '#fff', stroke: 10 });
  T(g, s2, 0, 48, o.size2 || 92, { color: o.color || YEL, stroke: 14 });
  g.restore();
}

// falling snow overlay (deterministic)
export function snowfall(g, t, amt = 1) {
  if (amt <= 0) return; const r = rng(11); g.save(); g.fillStyle = '#ffffff';
  for (let i = 0; i < 160 * amt; i++) { const x0 = r() * E.W, sp = 80 + r() * 160, sz = 3 + r() * 7, ph = r() * 3000; const y = (ph + t * sp) % (E.H + 40) - 20, x = x0 + Math.sin(t * 1.3 + i) * 18;
    g.globalAlpha = 0.55 + r() * 0.4; g.beginPath(); g.arc(x, y, sz, 0, 7); g.fill(); }
  g.restore();
}
export { project };

// ================================================================ v2: no-narration fight kit
// slam(g, age, main, { sub, color, y, dur, size }) — 1-4 word text stamp: drops in big (scale 1.9 -> 1 in 0.12 s) with a jolt,
// holds, then snaps away. Always fits inside 88 % of the frame width (no edge clipping).
export function slam(g, age, main, o = {}) {
  const dur = o.dur ?? 1.0; if (age < 0 || age > dur) return;
  const k = prog(age, 0, 0.12), sc = lerp(1.9, 1, ease.out(k)), out = prog(age, dur - 0.1, dur), y = o.y ?? 330;
  let size = o.size || 150; const w = measure(g, main, size, F, 900); if (w > E.W * 0.88) size *= (E.W * 0.88) / w;
  const jx = age < 0.2 ? Math.sin(age * 90) * 10 * (1 - age / 0.2) : 0;
  g.save(); g.translate(E.W / 2 + jx, y); g.rotate(o.rot ?? -0.035); g.scale(sc * (1 - out * 0.3), sc * (1 - out * 0.3)); g.globalAlpha = clamp(k * 3) * (1 - out);
  T(g, main, 0, 0, size, { color: o.color || YEL, stroke: size * 0.17 });
  if (o.sub) { let ss = o.subSize || 54; const ws = measure(g, o.sub, ss, F, 900); if (ws > E.W * 0.8) ss *= (E.W * 0.8) / ws; T(g, o.sub, 0, size * 0.72, ss, { color: '#fff', stroke: ss * 0.2 }); }
  g.restore();
}
// white impact frame: full white for ~2 frames, then a fast fade
export function whiteFrame(g, age, o = {}) { if (age < 0 || age > 0.25) return; g.save(); g.globalAlpha = age < 0.07 ? 0.92 : 0.92 * (1 - prog(age, 0.07, 0.25)); g.fillStyle = o.color || '#fff'; g.fillRect(0, 0, E.W, E.H); g.restore(); }
// manga speed lines: radial (cx,cy) or horizontal (dir)
export function speedLines(g, t, o = {}) {
  const a = o.alpha ?? 0.55; if (a <= 0) return; const r = rng(Math.floor(t * 14) + 3); g.save(); g.strokeStyle = o.color || '#ffffff'; g.globalAlpha = a; g.lineCap = 'round';
  if (o.dir != null) { for (let i = 0; i < 26; i++) { const y = r() * E.H, x = r() * E.W, l = 200 + r() * 500; g.lineWidth = 3 + r() * 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x - o.dir * l, y); g.stroke(); } }
  else { const cx = o.cx ?? E.W / 2, cy = o.cy ?? E.H * 0.5; for (let i = 0; i < 54; i++) { const an = r() * Math.PI * 2, r0 = 420 + r() * 260, r1 = r0 + 300 + r() * 700; g.lineWidth = 3 + r() * 10; g.beginPath(); g.moveTo(cx + Math.cos(an) * r0, cy + Math.sin(an) * r0); g.lineTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1); g.stroke(); } }
  g.restore();
}
// kicked-up dirt / snow: [x, z, t0, n, colour] — chunks fly out on parabolas
export function debris(g, st, bursts, t) {
  for (const [x, z, t0, n = 14, col = '#7a5a3a', pw = 1] of bursts) { const age = t - t0; if (age < 0 || age > 0.9) continue; const r = rng(Math.round(x * 100 + z * 37 + t0 * 11));
    for (let i = 0; i < n; i++) { const an = r() * Math.PI * 2, sp = (1.2 + r() * 2.4) * pw, vy = (2 + r() * 3) * pw; const px = x + Math.cos(an) * sp * age, pz = z + Math.sin(an) * sp * age * 0.6, py = 0.1 + vy * age - 4.9 * age * age; if (py < 0) continue;
      const a = project(st, [px, py, pz]), sz = clamp(a.s * 0.07, 3, 26); g.globalAlpha = 1 - age / 0.9; g.fillStyle = i % 3 ? col : '#f2f2f0'; g.save(); g.translate(a.x, a.y); g.rotate(i + age * 9); g.fillRect(-sz / 2, -sz / 2, sz, sz * 0.7); g.restore(); }
    g.globalAlpha = 1; }
}
// slow-motion time warp: windows [[a, b, rate]] in real shot seconds -> warped animation time (smooth 0.12 s ramps in/out)
export function makeWarp(wins = []) {
  const step = 1 / 240, speed = (t) => { let v = 1; for (const [a, b, r] of wins) { const k = prog(t, a - 0.12, a) * (1 - prog(t, b, b + 0.18)); v = Math.min(v, 1 - (1 - r) * ease.inOut(k)); } return v; };
  const cache = [0]; for (let i = 1; i <= 240 * 12; i++) cache.push(cache[i - 1] + speed((i - 0.5) * step) * step);
  const f = (t) => { const i = Math.max(0, Math.min(cache.length - 2, Math.floor(t / step))); return cache[i] + (cache[i + 1] - cache[i]) * (t / step - i); };
  f.inv = (tw) => { let lo = 0, hi = 12; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (f(m) < tw) lo = m; else hi = m; } return lo; };
  return f;
}
