// Episode 1 · CH8 "Brand New Day" — section shot file (ids = episode1/shotlist.md ch8-001…028, + cut-ins 023b/024b).
// Same contract as engine/shots.js / engine/ep1/coldopen.js. Graphic cards (chapter card, film card, checklist, word tiles,
// compass arrows, split tags) are OUR text-only designs, drawn on a canvas plane inside the void stage (or the nedRoom
// monitor for the sticky notes) from the shot's camFn, so they are lit/graded with the set. No logos, no film frames.
import { THREE } from '../world.js';
import { poseAt, POSES, CAST, at } from '../puppet.js';
import { SHOTS as P, C, card, life, tilt, nedSeated } from '../shots.js';
export { REG, U } from '../shots.js';

const Q = new URLSearchParams(location.search), VERT = Q.has('vertical');
const TL = await (await fetch(`${Q.get('build') || 'build'}/tl.json`)).json();
const DUR = Object.fromEntries(TL.shots.map(s => [s.id, s.end - s.start]));
const NE = CAST.ned, PE = CAST.peter, MJ = CAST.mj, ND = CAST.nedDesk;
const NDET = { ...NE, hat: 'cap', hatC: '#8a6a46' };   // "detective" Ned: a plain brown cap (our design)
const sm = k => k * k * (3 - 2 * k), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const pop = k => (k <= 0 ? 0 : 1 + 2.4 * Math.pow(cl(k) - 1, 3) + 1.4 * Math.pow(cl(k) - 1, 2));   // overshoot ease (same as the tags)
const CREAM = '#fbf0d8', CREAM2 = '#e8d6b0', INK = '#3a1a12', RED = '#c8322e', RED2 = '#d22a36', GOLD = '#f2c14e', BLUE = '#3f7fb8';

// ---------- graphic planes (one cached canvas + mesh per shot, hidden everywhere else) ----------
const PX = 400, PLANES = new Map();
function plane(id, scene, [cx, cy, z, w, h], ry = 0) {
  let e = PLANES.get(id); if (e) return e;
  const cv = document.createElement('canvas'); cv.width = Math.round(w * PX); cv.height = Math.round(h * PX);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthWrite: false, fog: false }));
  m.position.set(cx, cy, z); m.rotation.y = ry; m.renderOrder = 5; scene.add(m); e = { cv, k: cv.getContext('2d'), tx, m, scene }; PLANES.set(id, e); return e;
}
// gfx(id, base, { cam, plane, draw }): returns the shot with a camFn that (1) shows only this shot's plane, (2) redraws it at t, (3) eases the camera
function gfx(id, base, g = {}) {
  const d = DUR[id] || 2.5, cam = g.cam || base.cam;
  return { ...base, cam, camFn: (k) => {
    const I = window.__internals; const scene = I.sets[base.set].scene; for (const e of PLANES.values()) e.m.visible = false;
    if (g.draw) { const e = plane(id, scene, g.plane, g.ry || 0); e.m.visible = true; const t = k * d; e.k.setTransform(1, 0, 0, 1, 0, 0); e.k.clearRect(0, 0, e.cv.width, e.cv.height); g.draw(e.k, e.cv.width, e.cv.height, t, d); e.tx.needsUpdate = true; }
    const ee = sm(k); return { p: cam.p.map((x, j) => x + (cam.p2[j] - x) * ee), l: cam.l.map((x, j) => x + (cam.l2[j] - x) * ee), fov: cam.fov }; } };
}
// ---------- 2D drawing helpers (our tag style: cream card, brown Lilita, red rivet) ----------
function tag(k, x, y, text, { size = 120, rot = -0.03, s = 1, color = INK, bg = CREAM, rivet = true, minW = 0 } = {}) {
  if (s <= 0) return; k.save(); k.translate(x, y); k.rotate(rot); k.scale(s, s); k.font = `${size}px Lilita`; const tw = Math.max(minW, k.measureText(text).width), pw = tw + size * (rivet ? 1.25 : 0.9), ph = size * 1.32;
  k.shadowColor = 'rgba(20,8,4,.45)'; k.shadowBlur = size * 0.16; k.shadowOffsetY = size * 0.07; k.fillStyle = bg; k.beginPath(); k.roundRect(-pw / 2, -ph / 2, pw, ph, ph * 0.28); k.fill(); k.shadowColor = 'transparent';
  k.fillStyle = CREAM2; k.beginPath(); k.roundRect(-pw / 2, ph / 2 - ph * 0.14, pw, ph * 0.14, [0, 0, ph * 0.28, ph * 0.28]); k.fill();
  if (rivet) { k.fillStyle = RED; k.beginPath(); k.arc(-pw / 2 + size * 0.32, -ph * 0.02, size * 0.11, 0, 7); k.fill(); }
  k.fillStyle = color; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(text, rivet ? size * 0.2 : 0, -ph * 0.06); k.restore();
}
function txt(k, x, y, text, size, color = INK, { align = 'center', stroke = null, a = 1, rot = 0 } = {}) {
  k.save(); k.globalAlpha = a; k.translate(x, y); k.rotate(rot); k.font = `${size}px Lilita`; k.textAlign = align; k.textBaseline = 'middle'; k.lineJoin = 'round';
  if (stroke) { k.lineWidth = size * 0.16; k.strokeStyle = stroke; k.strokeText(text, 0, 0); } k.fillStyle = color; k.fillText(text, 0, 0); k.restore();
}
function panel(k, x, y, w, h, { rot = 0, s = 1, fill = CREAM, r = 40 } = {}) {
  k.translate(x, y); k.rotate(rot); k.scale(s, s); k.shadowColor = 'rgba(20,8,4,.42)'; k.shadowBlur = 30; k.shadowOffsetY = 14;
  k.fillStyle = fill; k.beginPath(); k.roundRect(-w / 2, -h / 2, w, h, r); k.fill(); k.shadowColor = 'transparent';
}
const tick = (k, x, y, sz, ok, a = 1) => { k.save(); k.globalAlpha = a; k.lineCap = 'round'; k.lineJoin = 'round'; k.lineWidth = sz * 0.2; k.strokeStyle = ok ? '#2f8a4a' : RED2; k.beginPath();
  if (ok) { k.moveTo(x - sz * 0.4, y); k.lineTo(x - sz * 0.1, y + sz * 0.32); k.lineTo(x + sz * 0.45, y - sz * 0.4); } else { k.moveTo(x - sz * 0.35, y - sz * 0.35); k.lineTo(x + sz * 0.35, y + sz * 0.35); k.moveTo(x + sz * 0.35, y - sz * 0.35); k.lineTo(x - sz * 0.35, y + sz * 0.35); } k.stroke(); k.restore(); };

// ---------- graphic cards ----------
function chapterCard(k, W, H, t) {   // "8 · brand new day" over a rising sunrise
  if (VERT) t += 1.2;   // 9:16 (TikTok part 10 opens here): fully built from frame 1
  const u = Math.min(W, H) / 1000, cx = W / 2, cy = H * (VERT ? 0.5 : 0.52), rise = sm(cl(t / 1.4));
  k.save(); k.beginPath(); k.rect(0, 0, W, cy + 150 * u); k.clip();
  const sy = cy + 150 * u + (1 - rise) * 260 * u, R = 330 * u;
  for (let i = 0; i < 16; i++) { const a = Math.PI + (i + 0.5) / 16 * Math.PI, L = (520 + (i % 2) * 140) * u * rise; k.fillStyle = i % 2 ? 'rgba(242,193,78,.35)' : 'rgba(232,120,70,.28)'; k.beginPath(); k.moveTo(cx, sy); k.lineTo(cx + Math.cos(a - 0.09) * L, sy + Math.sin(a - 0.09) * L); k.lineTo(cx + Math.cos(a + 0.09) * L, sy + Math.sin(a + 0.09) * L); k.closePath(); k.fill(); }
  const sg = k.createLinearGradient(0, sy - R, 0, sy); sg.addColorStop(0, '#ffd25a'); sg.addColorStop(1, '#f07a4a'); k.fillStyle = sg; k.beginPath(); k.arc(cx, sy, R, Math.PI, 0); k.fill(); k.restore();
  k.fillStyle = '#e8a060'; k.fillRect(cx - 560 * u, cy + 150 * u, 1120 * u, 10 * u);
  const s1 = pop(cl((t - 0.25) / 0.35)), s2 = pop(cl((t - 0.5) / 0.35));
  if (s1 > 0) { k.save(); k.translate(cx, cy - 120 * u); k.scale(s1, s1); k.fillStyle = RED2; k.beginPath(); k.arc(0, 0, 120 * u, 0, 7); k.fill(); k.lineWidth = 12 * u; k.strokeStyle = CREAM; k.stroke(); txt(k, 0, 6 * u, '8', 170 * u, CREAM); k.restore(); }
  tag(k, cx, cy + 110 * u, 'brand new day', { size: (VERT ? 120 : 140) * u, s: s2, rot: -0.03 });
}
function filmCard(k, W, H, t) {   // title text only, no logo
  const u = Math.min(W, H) / 1000, s = pop(cl(t / 0.35)); k.save(); const w = (VERT ? 900 : 1500) * u, h = (VERT ? 700 : 560) * u;
  panel(k, W / 2, H / 2, w, h, { s, rot: -0.02, fill: '#2a2230' }); k.lineWidth = 10 * u; k.strokeStyle = GOLD; k.beginPath(); k.roundRect(-w / 2 + 24 * u, -h / 2 + 24 * u, w - 48 * u, h - 48 * u, 28 * u); k.stroke();
  for (let i = 0; i < 9; i++) { k.fillStyle = 'rgba(251,240,216,.85)'; const x = -w / 2 + 60 * u + i * (w - 120 * u) / 8; k.beginPath(); k.roundRect(x - 18 * u, -h / 2 + 44 * u, 36 * u, 22 * u, 5 * u); k.fill(); k.beginPath(); k.roundRect(x - 18 * u, h / 2 - 66 * u, 36 * u, 22 * u, 5 * u); k.fill(); }
  const a = cl((t - 0.3) / 0.3);
  if (VERT) { txt(k, 0, -170 * u, 'spider-man:', 96 * u, CREAM, { a }); txt(k, 0, -30 * u, 'brand new', 130 * u, GOLD, { a }); txt(k, 0, 100 * u, 'day', 130 * u, GOLD, { a }); txt(k, 0, 220 * u, 'in theaters · july 2026', 58 * u, CREAM, { a: cl((t - 0.8) / 0.3) }); }
  else { txt(k, 0, -120 * u, 'spider-man:', 100 * u, CREAM, { a }); txt(k, 0, 20 * u, 'brand new day', 150 * u, GOLD, { a }); txt(k, 0, 160 * u, 'in theaters · july 2026', 66 * u, CREAM, { a: cl((t - 0.8) / 0.3) }); }
  k.restore();
}
function spoilerSign(k, W, H, t) {
  const u = Math.min(W, H) / 1000, s = pop(cl((t - 0.1) / 0.35)), wob = Math.sin(t * 7) * 0.025 * cl(1 - t / 1.5); k.save();
  panel(k, W / 2, H * 0.5, 820 * u, 360 * u, { s, rot: -0.06 + wob, fill: RED2, r: 50 * u }); k.lineWidth = 14 * u; k.strokeStyle = CREAM; k.beginPath(); k.roundRect(-385 * u, -155 * u, 770 * u, 310 * u, 38 * u); k.stroke();
  txt(k, 0, -10 * u, 'spoilers!', 190 * u, CREAM); txt(k, 0, 105 * u, 'from here on', 56 * u, CREAM2); k.restore();
}
const FACTS = [['facts only', null], ['no guesses', false], ['no wishful thinking', false], ["what's on screen", true], ['what the cast said', true]];
function checklist(k, W, H, t, upto, newFrom) {   // clipboard: header + rows; rows < newFrom are already there, the rest pop in
  const u = Math.min(W, H) / 1000, w = 960 * u * (VERT ? 1.05 : 1), h = 960 * u; k.save(); panel(k, W / 2, H / 2, w, h, { rot: 0.025, fill: '#b8864a', r: 36 * u });
  k.fillStyle = CREAM; k.beginPath(); k.roundRect(-w / 2 + 40 * u, -h / 2 + 70 * u, w - 80 * u, h - 110 * u, 14 * u); k.fill();
  k.fillStyle = '#8a8a92'; k.beginPath(); k.roundRect(-150 * u, -h / 2 - 10 * u, 300 * u, 110 * u, 20 * u); k.fill(); k.fillStyle = '#5a5a62'; k.beginPath(); k.roundRect(-110 * u, -h / 2 + 20 * u, 220 * u, 50 * u, 14 * u); k.fill();
  txt(k, 0, -h / 2 + 170 * u, 'facts only', 104 * u, RED2); k.fillStyle = 'rgba(58,26,18,.25)'; k.fillRect(-w / 2 + 80 * u, -h / 2 + 235 * u, w - 160 * u, 6 * u);
  let n = 0; for (let i = 1; i <= upto; i++) { const [label, ok] = FACTS[i], ki = i < newFrom ? 1 : cl((t - 0.3 - n++ * 0.55) / 0.25), y = -h / 2 + 330 * u + (i - 1) * 150 * u;
    if (ki <= 0) continue; const fs = label.length > 16 ? 74 : 86; txt(k, -w / 2 + 210 * u, y, label, fs * u, INK, { align: 'left', a: ki }); k.save(); k.translate(-w / 2 + 130 * u, y); k.scale(pop(ki), pop(ki)); tick(k, 0, 0, 80 * u, ok); k.restore(); }
  k.restore();
}
function interviewCard(k, W, H, t) {   // text only: who said it, where
  const u = Math.min(W, H) / 1000, s = pop(cl(t / 0.35)), w = (VERT ? 920 : 1400) * u, h = (VERT ? 760 : 600) * u; k.save(); panel(k, W / 2, H / 2, w, h, { s, rot: 0.02, fill: CREAM, r: 40 * u });
  k.fillStyle = RED2; k.beginPath(); k.roundRect(-w / 2, -h / 2, w, 120 * u, [40 * u, 40 * u, 0, 0]); k.fill(); txt(k, 0, -h / 2 + 62 * u, 'press interview', 72 * u, CREAM);
  txt(k, -w / 2 + 70 * u, -h / 2 + 260 * u, '“', 260 * u, 'rgba(200,50,46,.35)', { align: 'left' }); const a = cl((t - 0.35) / 0.3);
  if (VERT) { txt(k, 0, -40 * u, 'jacob batalon', 110 * u, INK, { a }); txt(k, 0, 80 * u, '(actor)', 70 * u, '#7a5a4a', { a }); txt(k, 0, 210 * u, 'on ned & mj today', 64 * u, INK, { a: cl((t - 0.7) / 0.3) }); }
  else { txt(k, 0, -50 * u, 'jacob batalon (actor)', 112 * u, INK, { a }); txt(k, 0, 90 * u, 'on where ned & mj are now', 70 * u, INK, { a: cl((t - 0.7) / 0.3) }); }
  k.restore();
}
function wordTiles(k, W, H, t) {   // four tiles click into place, one by one
  const u = Math.min(W, H) / 1000, words = ["something's", 'kind', 'of', 'missing'];
  const pos = VERT ? [[0, -560], [0, -340], [0, -120], [0, 100]] : [[-560, 0], [-120, 0], [210, 0], [610, 0]], wid = VERT ? [700, 400, 260, 560] : [520, 300, 200, 440];
  words.forEach((wd, i) => { const ki = cl((t - 0.15 - i * 0.32) / 0.22); if (ki <= 0) return; const drop = (1 - sm(ki)) * -220 * u; k.save(); k.translate(W / 2 + pos[i][0] * u, H / 2 + pos[i][1] * u + drop); k.rotate((i % 2 ? 0.03 : -0.03) * sm(ki));
    k.shadowColor = 'rgba(20,8,4,.45)'; k.shadowBlur = 24 * u; k.shadowOffsetY = 12 * u; k.fillStyle = '#efe0bc'; k.beginPath(); k.roundRect(-wid[i] / 2 * u, -95 * u, wid[i] * u, 190 * u, 22 * u); k.fill(); k.shadowColor = 'transparent';
    k.fillStyle = '#d8c49a'; k.beginPath(); k.roundRect(-wid[i] / 2 * u, 60 * u, wid[i] * u, 35 * u, [0, 0, 22 * u, 22 * u]); k.fill(); txt(k, 0, -8 * u, wd, (i === 0 ? 96 : 110) * u, INK);
    txt(k, wid[i] / 2 * u - 34 * u, -60 * u, String(i + 1), 40 * u, RED2); k.restore(); });
  const kk = cl((t - 1.5) / 0.3); if (kk > 0) txt(k, W / 2, H / 2 + (VERT ? 300 : 190) * u, '4 words', 80 * u, RED2, { a: kk });
}
function compass(k, W, H, t, spin = true) {   // three arrows spin like compass needles, then settle pointing different ways
  const u = Math.min(W, H) / 1000, final = [-2.2, -0.35, 1.25], cols = [RED2, BLUE, '#2f8a4a'], labels = ['remembers', 'forgot', 'something?'];
  const P3 = VERT ? [[0, -480], [0, 0], [0, 480]] : [[-560, 0], [0, 0], [560, 0]];
  P3.forEach(([x, y], i) => { const ks = spin ? cl((t - 0.2) / 1.2) : 1; const ang = final[i] + (1 - sm(ks)) * (6 + i * 2.3) + Math.sin(t * 9 + i) * 0.06 * (1 - ks) + Math.sin(t * 3 + i * 2) * 0.03;
    k.save(); k.translate(W / 2 + x * u, H / 2 + y * u); k.shadowColor = 'rgba(20,8,4,.4)'; k.shadowBlur = 20 * u; k.shadowOffsetY = 10 * u; k.fillStyle = CREAM; k.beginPath(); k.arc(0, 0, 200 * u, 0, 7); k.fill(); k.shadowColor = 'transparent';
    k.lineWidth = 10 * u; k.strokeStyle = CREAM2; k.beginPath(); k.arc(0, 0, 180 * u, 0, 7); k.stroke(); for (let j = 0; j < 4; j++) { k.save(); k.rotate(j * Math.PI / 2); k.fillStyle = '#b8a07a'; k.fillRect(-5 * u, -182 * u, 10 * u, 30 * u); k.restore(); }
    k.rotate(ang); k.fillStyle = cols[i]; k.beginPath(); k.moveTo(0, -165 * u); k.lineTo(34 * u, 0); k.lineTo(0, 30 * u); k.lineTo(-34 * u, 0); k.closePath(); k.fill(); k.fillStyle = '#8a8a92'; k.beginPath(); k.moveTo(0, 130 * u); k.lineTo(26 * u, 0); k.lineTo(-26 * u, 0); k.closePath(); k.fill();
    k.fillStyle = INK; k.beginPath(); k.arc(0, 0, 18 * u, 0, 7); k.fill(); k.restore(); });
}
function splitTags(k, W, H, t, s0 = 0.2, stack = true) {   // Ned's tag splits in two: "remembers?" / "forgot?"
  const u = Math.min(W, H) / 1000, ks = sm(cl((t - s0) / 0.5)), sp = stack ? 0 : 400 * ks, dy = stack ? 170 * ks : -40 * ks, cx = stack && !VERT ? W * 0.34 : W / 2;
  if (ks < 0.05) { tag(k, cx, H / 2, 'ned', { size: 150 * u }); return; }
  tag(k, cx - sp * u, H / 2 - dy * u, 'remembers?', { size: (VERT ? 120 : 140) * u, rot: -0.06, color: '#2f6a3a' });
  tag(k, cx + sp * u, H / 2 + dy * u, 'forgot?', { size: (VERT ? 120 : 140) * u, rot: 0.05, color: RED2 });
  if (!stack) { k.save(); k.strokeStyle = 'rgba(58,26,18,.5)'; k.lineWidth = 8 * u; k.setLineDash([18 * u, 14 * u]); k.beginPath(); k.moveTo(W / 2, H / 2 - 120 * u); k.lineTo(W / 2, H / 2 + 120 * u); k.stroke(); k.restore(); }
}
function stickyNotes(k, W, H, t) {   // sticky notes all over the monitor frame (handwritten-style words in our font)
  const u = W / 1000, notes = [['who??', 0.06, 0.12, -0.12], ['thank him', 0.86, 0.1, 0.1], ['for what?', 0.9, 0.82, -0.08], ['red suit', 0.1, 0.86, 0.12], ['?!', 0.5, 0.06, 0.04], ['find him', 0.3, 0.92, -0.05], ['queens?', 0.72, 0.93, 0.07]];
  const cols = ['#f6e36a', '#f2a8b8', '#9ad8e8', '#f6e36a', '#b8e08a', '#f2a8b8', '#f6e36a'];
  notes.forEach(([s, x, y, r], i) => { const ki = cl((t - i * 0.12) / 0.15); if (ki <= 0) return; k.save(); k.translate(x * W, y * H); k.rotate(r + Math.sin(t * 2 + i) * 0.01); k.scale(pop(ki), pop(ki));
    k.shadowColor = 'rgba(0,0,0,.35)'; k.shadowBlur = 8 * u; k.shadowOffsetY = 4 * u; k.fillStyle = cols[i]; k.fillRect(-80 * u, -70 * u, 160 * u, 140 * u); k.shadowColor = 'transparent'; k.fillStyle = 'rgba(0,0,0,.08)'; k.fillRect(-80 * u, -70 * u, 160 * u, 26 * u);
    txt(k, 0, 10 * u, s, (s.length > 7 ? 30 : 40) * u, '#2a2a6a'); k.restore(); });
}

// ---------- layouts: Ned beside a graphic (16:9: Ned left, card right; 9:16: card on top, Ned below) ----------
const L2 = VERT ? { ned: [0, 0.6], cam: C([0, 1.95, 5.8], [0, 1.95, 0], 0.06, 42), plane: [0, 3.05, -0.4, 2.3, 1.75] }
                : { ned: [-1.55, 0.2], cam: C([0, 1.35, 5.0], [0.1, 1.3, 0], 0.06, 40), plane: [1.15, 1.45, -0.3, 3.4, 2.6] };
const L2r = VERT ? { ...L2, cam: C([0.9, 1.9, 5.6], [0, 1.95, 0], 0.06, 42) }   // reverse angle: same layout, camera from the other side
                 : { ned: [1.55, 0.2], cam: C([-0.6, 1.4, 5.0], [-0.2, 1.3, 0], 0.06, 40), plane: [-1.15, 1.45, -0.3, 3.4, 2.6] };
const FULLCARD = VERT ? { cam: C([0, 1.55, 5.2], [0, 1.55, 0], 0.07, 40), plane: [0, 1.55, 0, 2.0, 3.55] } : { cam: C([0, 1.5, 5.2], [0, 1.5, 0], 0.07, 40), plane: [0, 1.5, 0, 6.2, 3.5] };
const nedDet = (key, [x, z], st, res = 0.8) => card(NDET, key, x, z, 'full', res, st);
const bustCam = (x, z, push = 0.08) => C([x, 1.42, z + 1.95], [x, 1.4, z], push);

export const SHOTS = {
  // ---- chapter card + film card ----
  'ch8-001': gfx('ch8-001', { set: 'void', cam: FULLCARD.cam }, { plane: FULLCARD.plane, draw: chapterCard }),
  'ch8-002': gfx('ch8-002', { set: 'void', cam: FULLCARD.cam }, { plane: FULLCARD.plane, draw: filmCard }),
  'ch8-003': gfx('ch8-003', { set: 'void', cast: [nedDet('nedC', L2.ned, t => ({ ...life(t, 801), pose: poseAt(t, [[0, 'recoil'], [0.5, 'cover']]), brow: 'worried', mouth: at(t, [[0, 'o'], [0.5, 'clench']]), look: [0, 0], tilt: tilt(t, 0.03) }))] },
    { cam: L2.cam, plane: L2.plane, draw: spoilerSign }),
  // ---- "facts only": detective Ned + clipboard checklist ----
  'ch8-004': gfx('ch8-004', { set: 'void', cast: [nedDet('nedD', L2.ned, t => ({ ...life(t, 802), pose: poseAt(t, [[0, 'rest'], [0.4, 'finger']]), brow: 'smug', mouth: 'grin', look: [0.6, 0], tilt: tilt(t, 0.03) }))] },
    { cam: L2.cam, plane: L2.plane, draw: (k, W, H, t) => checklist(k, W, H, t, 1, 1) }),
  'ch8-005': gfx('ch8-005', { set: 'void', cast: [nedDet('nedD', L2r.ned, t => ({ ...life(t, 803), pose: poseAt(t, [[0, 'hold'], [0.5, 'present']]), brow: 'raised', mouth: 'smile', look: [-0.6, 0], flip: !VERT, tilt: tilt(t, 0.03) }))] },
    { cam: L2r.cam, plane: L2r.plane, draw: (k, W, H, t) => checklist(k, W, H, t, 2, 2) }),
  'ch8-006': gfx('ch8-006', { set: 'void', cam: bustCam(0, 0.4, 0.1), cast: [card(NDET, 'nedDB', 0, 0.4, 'bust', 1.6, t => ({ ...life(t, 804), pose: poseAt(t, [[0, 'chin'], [1.2, 'rest']]), brow: at(t, [[0, 'smug'], [1.2, 'raised']]), mouth: at(t, [[0, 'flat'], [1.2, 'smile']]), look: [0.3, 0], tilt: 0.05 + tilt(t, 0.02) }))] }),
  'ch8-007': gfx('ch8-007', { set: 'void', cast: [nedDet('nedD', L2.ned, t => ({ ...life(t, 805), pose: poseAt(t, [[0, 'rest'], [0.5, 'ok']]), brow: 'smug', mouth: 'grin', look: [0.6, 0], tilt: tilt(t, 0.03) }))] },
    { cam: L2.cam, plane: L2.plane, draw: (k, W, H, t) => checklist(k, W, H, t, 4, 3) }),
  // ---- fact one: the Spidey Tracker ----
  'ch8-008': { ...P.s15, label: { text: 'spidey tracker', world: [-2.2, 2.05, -2.72], side: 'right', from: 0.6, size: 96 } },
  'ch8-009': { ...P.s16a },
  'ch8-010': gfx('ch8-010', { set: 'nedRoom', fx: 'app', cam: C([-2.05, 1.6, -0.55], [-2.2, 1.72, -2.75], 0.08, 40) }, { plane: [-2.2, 1.75, -2.68, 1.62, 1.12], draw: stickyNotes }),
  // ---- fact two: the housewarming, "maynard" ----
  'ch8-011': { set: 'nedApt', cam: C([0.4, 1.7, 4.4], [-0.4, 1.35, -1.5], 0.07, 40),
    cast: [card(NE, 'ned', VERT ? -0.75 : -1.05, -0.7, 'full', 0.75, t => ({ ...life(t, 806), pose: poseAt(t, [[0, 'present'], [1.4, 'wave']]), brow: 'raised', mouth: 'grin', look: [0.6, 0], turn: 0.2 })),
      card(MJ, 'mj', VERT ? -0.05 : 0.25, -0.8, 'full', 0.75, t => ({ ...life(t, 807), pose: poseAt(t, [[0, 'rest'], [1.0, 'hold']]), brow: 'smug', mouth: 'smile', look: [-0.6, 0], flip: true }))] },
  'ch8-012': { set: 'nedApt', cam: C([2.0, 1.55, 1.6], [3.5, 1.35, -2.3], 0.08, 38),
    cast: [card(PE, 'peterF', 3.55, -2.3, 'full', 0.8, t => ({ ...life(t, 808), pose: poseAt(t, [[0, 'hold'], [1.2, 'wave']]), brow: 'worried', mouth: 'grin', look: [-0.7, 0], turn: -0.2 }))],
    label: { text: '"maynard"', at: 'peter', side: 'left', from: 0.5 } },
  'ch8-013': { set: 'nedApt', cam: bustCam(-0.6, -0.6, 0.07), cast: [card(NE, 'nedB', -0.6, -0.6, 'bust', 1.6, t => ({ ...life(t, 809), pose: poseAt(t, [[0, 'rest'], [0.4, 'present']]), brow: 'raised', mouth: 'grin', look: [0.7, 0], tilt: 0.05 + tilt(t, 0.02) }))] },
  'ch8-014': { set: 'nedApt', cam: C([3.0, 1.42, -0.3], [3.0, 1.38, -2.25], 0.08), cast: [card(PE, 'peterB', 3.0, -2.25, 'bust', 1.6, t => ({ ...life(t, 810), pose: poseAt(t, [[0, 'rest'], [0.4, 'chin'], [1.6, 'rest']]), brow: 'worried', mouth: at(t, [[0, 'grin'], [1.6, 'flat']]), look: [-0.5, 0.2], tilt: -0.04 + tilt(t, 0.02) }))],
    label: { text: 'maynard = peter', at: 'peter', side: 'left', from: 0.5, size: 96 } },
  'ch8-015': { set: 'nedApt', cam: C([-1.4, 1.42, 1.3], [-0.6, 1.4, -0.6], 0.07), cast: [card(NE, 'nedB', -0.6, -0.6, 'bust', 1.6, t => ({ ...life(t, 811), pose: poseAt(t, [[0, 'present'], [0.8, 'rest']]), brow: 'raised', mouth: 'grin', look: [-0.6, 0], flip: true, tilt: 0.04 + tilt(t, 0.02) }))] },
  // ---- fact three: what the cast said ----
  'ch8-016': gfx('ch8-016', { set: 'void', cam: FULLCARD.cam }, { plane: FULLCARD.plane, draw: interviewCard }),
  'ch8-017': gfx('ch8-017', { set: 'void', cam: bustCam(0, 0.4, 0.09), cast: [card(NE, 'nedB', 0, 0.4, 'bust', 1.6, t => ({ ...life(t, 812), pose: poseAt(t, [[0, 'rest'], [0.4, 'chin']]), brow: 'raised', mouth: 'flat', look: [0.4, -0.1], tilt: 0.06 + tilt(t, 0.02) }))] }),
  'ch8-018': { set: 'coffeeShop', cam: C([2.5, 1.45, 3.4], [2.5, 1.1, 0.2], 0.07, 38),
    cast: [card(NE, 'nedS', 1.85, 0.8, 'seated', 1.0, t => ({ ...life(t, 813), pose: poseAt(t, [[0, 'rest'], [0.3, 'palms']]), brow: 'raised', mouth: 'grin', look: [0.6, 0], turn: 0.2, tilt: tilt(t, 0.06) }), { y: -0.12 }),
      card(MJ, 'mjS', 3.2, 0.7, 'seated', 1.0, t => ({ ...life(t, 814), pose: poseAt(t, [[0, 'rest'], [0.5, 'chin']]), brow: 'smug', mouth: 'grin', look: [-0.6, 0], flip: true, tilt: tilt(t, 0.05, 1) }), { y: -0.12 })] },
  'ch8-019': { set: 'coffeeShop', cam: C([1.55, 1.42, 2.75], [1.85, 1.4, 0.8], 0.09), cast: [card(NE, 'nedB', 1.85, 0.8, 'bust', 1.6, t => ({ ...life(t, 815), pose: POSES.rest, brow: at(t, [[0, 'neutral'], [0.6, 'sad']]), mouth: 'flat', look: at(t, [[0, [0, 0]], [0.6, [0.8, -0.1]]]), tilt: -0.04 + tilt(t, 0.02) }), { y: -0.12 })],
    label: { text: "“something's kind of missing”", at: 'ned', side: 'left', from: 0.3, size: 70 } },
  'ch8-020': gfx('ch8-020', { set: 'void', cam: FULLCARD.cam }, { plane: FULLCARD.plane, draw: wordTiles }),
  // ---- fact four: the handshake ----
  'ch8-021': { set: 'hallway', cam: C([1.6, 1.6, 3.6], [-1.2, 1.3, -3.5], 0.07, 38),
    cast: [card(PE, 'peterBk', 1.9, 0.0, 'full', 0.7, t => ({ ...life(t, 816), back: true, pose: POSES.rest })), card(NE, 'nedBk', -1.1, -3.4, 'full', 0.65, t => ({ ...life(t, 817), back: true, pose: POSES.hold }))] },
  'ch8-022': { set: 'hallway', cam: C([0.2, 1.4, 3.0], [0, 1.3, -1], 0.07), cast: [card(NE, 'ned', 0, -1, 'full', 1.0, t => ({ ...life(t, 818), back: t < 0.7, pose: poseAt(t, [[0, 'hold'], [0.7, 'rest']]), brow: 'raised', mouth: 'o', look: [-0.2, 0], turn: at(t, [[0, 0], [0.7, -0.1]]) }))] },
  'ch8-023': { set: 'hallway', cam: C([0, 1.25, 2.4], [0, 1.05, -1], 0.08), cast: [card(PE, 'peterF', -0.55, -1, 'full', 1.1, t => ({ ...life(t, 819), pose: poseAt(t, [[0, 'rest'], [0.3, 'present']]), brow: 'raised', mouth: 'smile', look: [0.8, 0], turn: 0.25 })),
    card(NE, 'ned', 0.6, -1, 'full', 1.1, t => ({ ...life(t, 820), pose: poseAt(t, [[0, 'rest'], [0.5, 'present']]), brow: at(t, [[0, 'neutral'], [0.9, 'raised'], [1.5, 'worried']]), mouth: at(t, [[0, 'flat'], [0.9, 'o'], [1.5, 'flat']]), look: [-0.8, 0], flip: true }))] },
  'ch8-023b': { set: 'hallway', cam: C([0.75, 1.42, 1.0], [0.6, 1.4, -1], 0.07), cast: [card(NE, 'nedB', 0.6, -1, 'bust', 1.6, t => ({ ...life(t, 821), pose: POSES.rest, brow: at(t, [[0, 'raised'], [0.8, 'worried']]), mouth: 'flat', look: [-0.7, 0], flip: true, tilt: at(t, [[0, 0.02], [0.8, -0.06]]) + tilt(t, 0.02) }))] },
  // ---- the facts point in different directions ----
  'ch8-024': gfx('ch8-024', { set: 'void', cam: FULLCARD.cam }, { plane: FULLCARD.plane, draw: (k, W, H, t) => compass(k, W, H, t) }),
  'ch8-024b': gfx('ch8-024b', { set: 'void', cam: VERT ? C([0, 1.55, 5.1], [0, 1.55, 0], 0.04, 40) : C([0, 1.5, 4.2], [0, 1.5, 0], 0.05, 40) }, { plane: FULLCARD.plane, draw: (k, W, H, t) => compass(k, W, H, t + 2, false) }),
  'ch8-025': gfx('ch8-025', { set: 'void', cast: [card(NE, 'nedF', L2.ned[0], L2.ned[1], 'full', 0.8, t => ({ ...life(t, 822), pose: poseAt(t, [[0, 'rest'], [0.5, 'palms']]), brow: 'raised', mouth: 'flat', look: [0.5, -0.2], tilt: tilt(t, 0.04) }))] },
    { cam: L2.cam, plane: L2.plane, draw: (k, W, H, t) => splitTags(k, W, H, t) }),
  'ch8-026': gfx('ch8-026', { set: 'void', cast: [card(NE, 'nedF', L2.ned[0], L2.ned[1], 'full', 1.1, t => ({ ...life(t, 823), pose: poseAt(t, [[0, 'palms'], [1.0, 'shrug']]), brow: at(t, [[0, 'raised'], [1.0, 'worried']]), mouth: 'flat', look: [0.5, -0.2], tilt: tilt(t, 0.04) }))] },
    { cam: VERT ? C([0, 2.05, 4.9], [0, 2.0, 0], 0.08, 42) : C([-0.4, 1.45, 3.9], [-0.2, 1.4, 0], 0.1, 40), plane: L2.plane, draw: (k, W, H, t) => splitTags(k, W, H, t + 2, 0.2, true) }),
  'ch8-027': gfx('ch8-027', { set: 'void', cast: [card(NE, 'nedF', L2.ned[0], L2.ned[1], 'full', 1.1, t => ({ ...life(t, 824), pose: poseAt(t, [[0, 'palms'], [1.3, 'shrug']]), brow: 'worried', mouth: at(t, [[0, 'flat'], [1.3, 'frown']]), look: at(t, [[0, [0.5, 0.4]], [1.3, [0, 0]]]), tilt: tilt(t, 0.05) }))] },
    { cam: VERT ? C([0.5, 1.8, 4.6], [0, 1.95, 0], 0.07, 42) : C([0.6, 1.2, 3.6], [-0.3, 1.25, 0], 0.08, 40), plane: L2.plane, draw: (k, W, H, t) => splitTags(k, W, H, t + 2, 0.2, true) }),
  // ---- where the theory lives ----
  'ch8-028': { ...P.s16a, cam: C([-0.5, 1.3, 0.75], [-1.6, 1.15, -1.2], 0.1, 36), cast: [nedSeated('nedSeat', t => ({ ...life(t, 825), pose: poseAt(t, [[0, 'rest'], [0.8, 'chin']]), brow: at(t, [[0, 'neutral'], [0.8, 'smug']]), mouth: at(t, [[0, 'flat'], [0.8, 'smile']]), look: [0.7, -0.1], lean: 0.05, tilt: 0.04 + tilt(t, 0.02) }))] },
};
