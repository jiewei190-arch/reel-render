// Episode 1 · CH5 "the whole world finds out" — section shot file (ids = episode1/shotlist.md, timeline = build/ep1/ch5/tl.json).
// Same contract as engine/shots.js / engine/ep1/coldopen.js. Graphics (chapter/film cards, the news screen, the essay page,
// the checklist, the spinning tag) are drawn by this file onto canvas-textured planes inside the shot's own set (per-shot
// camFn toggles them), and hand props (phones, letters) ride on the puppet's card group so they render with the cast layer.
// Our own designs only: original newscaster, generic classmates, no logos, no film frames; lowercase tags.
import { THREE, glowSprite } from '../world.js';
import { poseAt, POSES, CAST, at, drawPuppet } from '../puppet.js';
import { C, card, life, tilt, REG, U } from '../shots.js';
export { REG, U } from '../shots.js';

const Q = new URLSearchParams(location.search), V = Q.has('vertical'), BD = Q.get('build') || 'build';
const TL = await (await fetch(`${BD}/tl.json`)).json();
const W5 = await (await fetch(`${BD}/words.json`)).json().catch(() => []);
const S0 = Object.fromEntries(TL.shots.map(s => [s.id, s.start])), DUR = Object.fromEntries(TL.shots.map(s => [s.id, s.end - s.start]));
const wordAt = (re, from = 0) => (W5.find(w => w.s >= from && re.test(w.w)) || {}).s;   // section time of a spoken word
const I = () => window.__internals;
const NE = CAST.ned, PE = CAST.peter, MJ = CAST.mj, MAY = CAST.may;
const sm = k => k * k * (3 - 2 * k), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), eo = k => 1 - Math.pow(1 - cl(k), 3);
const pop = k => { k = cl(k); return 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2); };

// cut-off regions for characters seated / standing behind furniture (cards render on top of the set, so the body is cut at the table edge)
REG.table = [-480, -1290, 480, -430];    // seated at a ~0.79 m table (with y: -0.05)
REG.desk = [-480, -1290, 480, -505];     // behind the news desk (top 0.98 m)
REG.counter = [-480, -1290, 480, -410];  // standing behind the kitchen table (top 0.79 m)

// ---------- original cast for this chapter ----------
const ANCHOR = { tall: 1.02, broad: 1.14, belly: 10, top: 'jacket', skin: '#e8b08a', coat: '#2a8a9a', coat2: '#1e6a78', vest: '#f6f2ea', shirt: '#f6f2ea', tie: '#f2c14e', pants: '#2a3040', boots: '#16161c', belt: '#16161c', buckle: '#9aa0aa', trim: '#2a8a9a', hair: '#e8c070', hairHi: '#f6dc98', hairStyle: 'buzz', hat: 'none', beard: 'none', brows: '#a07a30', eye: '#3a2a1a' };
const KID = [
  { ...PE, logo: null, coat: '#6aa84a', coat2: '#4e8a36', trim: '#6aa84a', sneakers: '#f2efe6', hair: '#1a1612', hairHi: '#3a3028', skin: '#8a5a3a', hairStyle: 'buzz' },
  { ...MJ, coat: '#9a5ab8', coat2: '#7a4298', trim: '#9a5ab8', hair: '#a0602c', hairHi: '#c07a40', skin: '#f0c29c' },
  { ...PE, logo: null, coat: '#3f7fb8', coat2: '#2e6496', trim: '#3f7fb8', sneakers: '#d8463a', hair: '#d8a040', hairHi: '#e8c060', skin: '#f2c6a0', hairStyle: 'swoop' },
  { ...CAST.betty, coat: '#f2c14e', coat2: '#d8a636', trim: '#f2c14e', hair: '#1e1612', hairHi: '#3a2a22', skin: '#c48e66', headband: '#d8463a' },
  { ...PE, logo: null, coat: '#d8463a', coat2: '#b8302a', trim: '#d8463a', sneakers: '#2a2a32', hair: '#2a221c', hairHi: '#4a3a2c', skin: '#e2a47a', hairStyle: 'curly' },
  { ...MJ, coat: '#3a9a8a', coat2: '#2a7a6c', trim: '#3a9a8a', hair: '#16141a', hairHi: '#34303e', skin: '#6e4630', hairStyle: 'long' },
];

// ---------- canvas planes (graphics live inside the shot's set; each shot shows only its own) ----------
const OV = {};
function plane(setName, name, w, h, px = 1024) {
  const reg = OV[setName] || (OV[setName] = {}); if (reg[name]) return reg[name];
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * h / w); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthWrite: false, fog: false }));
  m.userData = { cv, tx, w, h }; m.renderOrder = 5; I().sets[setName].scene.add(m); reg[name] = m; return m;
}
// 9:16 only: the shared player centres the hook at 46% of the width and does not shrink a long line, so "learned the secret 📺"
// ran off the left edge. Cap the hook font's width (canvas fillText maxWidth condenses the glyphs) - only for the 118px hook font.
let hookFix = false;
function fixHook() { if (hookFix || !V) return; hookFix = true; const k = I().ctx, MW = 880, isHook = () => /^118px Lilita/.test(k.font);
  const mt = k.measureText.bind(k), ft = k.fillText.bind(k), st = k.strokeText.bind(k);
  k.measureText = s => { const m = mt(s); if (!isHook() || m.width <= MW) return m; return { width: MW, actualBoundingBoxAscent: m.actualBoundingBoxAscent, actualBoundingBoxDescent: m.actualBoundingBoxDescent }; };
  k.fillText = (s, x, y, w) => (isHook() ? ft(s, x, y, Math.min(w ?? MW, MW)) : w === undefined ? ft(s, x, y) : ft(s, x, y, w));
  k.strokeText = (s, x, y, w) => (isHook() ? st(s, x, y, Math.min(w ?? MW, MW)) : w === undefined ? st(s, x, y) : st(s, x, y, w)); }
function show(setName, camPos, list) { fixHook();   // list: [{ n, w, h, px, pos, face, rot, scale, draw(k2d, W, H) }]
  const reg = OV[setName] || {}; const keep = new Set(list.map(o => o.n)); for (const [n, m] of Object.entries(reg)) if (!keep.has(n)) m.visible = false;
  for (const o of list) { const m = plane(setName, o.n, o.w, o.h, o.px); m.visible = true; m.position.set(...o.pos); if (o.face !== false) m.lookAt(...camPos); else m.rotation.set(...(o.rot || [0, 0, 0]));
    if (o.spin) m.rotateY(o.spin); m.scale.setScalar((o.scale ?? 1) * o.w / m.userData.w); m.material.opacity = o.opacity ?? 1;
    const { cv, tx } = m.userData, k = cv.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, cv.width, cv.height); o.draw(k, cv.width, cv.height); tx.needsUpdate = true; }
}
// one shot: set + camera keys (+ optional vertical camera) + per-frame set setup fx(t, k, camPos) -> overlay list
function S(set, cam, o = {}) {
  const id = o.id; const camV = o.camV || cam;
  return { set, cam, cast: o.cast, label: o.label, fx: o.fxName,
    camFn: k => { const c = V ? camV : cam, e = o.ease ? o.ease(k) : sm(k), t = k * (DUR[id] || 1);
      const p = c.p.map((x, j) => x + (c.p2[j] - x) * e), l = c.l.map((x, j) => x + (c.l2[j] - x) * e);
      const cp = o.path ? o.path(t, k, { p, l, fov: c.fov }) : { p, l, fov: c.fov };
      show(set, cp.p, o.fx ? o.fx(t, k, cp) : []); if (o.setup) o.setup(t, k); return cp; } };
}
// hand props on a puppet card (render with the cast layer, crisp on top of the set)
function prop(a, name, make, place) {   // place(group, t)
  const st0 = a.st; a.st = t => { const s = st0(t); const c = I().cards.get(a.key + '|' + a.reg); if (c) { let g = c.group.getObjectByName(name); if (!g) { g = make(); g.name = name; c.group.add(g); } place(g, t, s); } return s; }; return a;
}
const phone = (lit = true) => { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.16), new THREE.MeshBasicMaterial({ color: '#1e1e26', toneMapped: false })); g.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.135), new THREE.MeshBasicMaterial({ color: '#cfeaff', toneMapped: false })); scr.position.z = 0.002; scr.name = 'scr'; g.add(scr);
  const gl = glowSprite('#9ad0ff', 0.55, 0.7); gl.position.z = 0.01; gl.name = 'glow'; g.add(gl); return g; };
const litAt = (g, on) => { g.getObjectByName('scr').material.color.set(on ? '#dff2ff' : '#2a2a34'); g.getObjectByName('glow').visible = on; };

// ---------- 2D drawing helpers (our tag style: Lilita, cream paper, dark-brown ink, red accents) ----------
const INK = '#3a1a12', CREAM = '#fbf0d8', CREAM2 = '#e8d6b0', RED = '#d22a36', YEL = '#f2c14e';
function tagBox(k, x, y, w, h, r = h * 0.28) { k.save(); k.shadowColor = 'rgba(20,8,4,.45)'; k.shadowBlur = h * 0.18; k.shadowOffsetY = h * 0.08; k.fillStyle = CREAM; k.beginPath(); k.roundRect(x, y, w, h, r); k.fill(); k.restore();
  k.fillStyle = CREAM2; k.beginPath(); k.roundRect(x, y + h * 0.86, w, h * 0.14, [0, 0, r, r]); k.fill(); const rr = Math.min(h * 0.07, w * 0.018); k.fillStyle = '#c8322e'; k.beginPath(); k.arc(x + rr * 3.2, y + rr * 3.4, rr, 0, 7); k.fill(); }
function txt(k, s, x, y, size, col = INK, align = 'center', font = 'Lilita') { k.font = `${size}px ${font}`; k.textAlign = align; k.textBaseline = 'middle'; k.fillStyle = col; k.fillText(s, x, y); }
function staticNoise(k, W, H, amt, seed) { let s = seed * 9301 + 49297; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 2600 * amt; i++) { const g = Math.floor(R() * 255); k.fillStyle = `rgba(${g},${g},${g},${0.5 + R() * 0.5})`; k.fillRect(R() * W, R() * H, 4 + R() * 26, 2 + R() * 4); }
  for (let y = 0; y < H; y += 6) { k.fillStyle = 'rgba(0,0,0,.12)'; k.fillRect(0, y, W, 2); } }
function cross(k, x, y, s, col = RED) { k.save(); k.strokeStyle = col; k.lineCap = 'round'; k.lineWidth = s * 0.22; k.beginPath(); k.moveTo(x - s / 2, y - s / 2); k.lineTo(x + s / 2, y + s / 2); k.moveTo(x + s / 2, y - s / 2); k.lineTo(x - s / 2, y + s / 2); k.stroke(); k.restore(); }
function tick(k, x, y, s, col = '#3a9a4a') { k.save(); k.strokeStyle = col; k.lineCap = 'round'; k.lineJoin = 'round'; k.lineWidth = s * 0.24; k.beginPath(); k.moveTo(x - s / 2, y); k.lineTo(x - s / 8, y + s / 2.6); k.lineTo(x + s / 2, y - s / 2); k.stroke(); k.restore(); }
function box(k, x, y, s) { k.save(); k.strokeStyle = INK; k.lineWidth = s * 0.09; k.beginPath(); k.roundRect(x - s / 2, y - s / 2, s, s, s * 0.18); k.stroke(); k.restore(); }
function mini(k, spec, x, y, sc, st) { k.save(); k.translate(x, y); k.scale(sc, sc); drawPuppet(k, spec, { t: 1, blink: 0, ...st }); k.restore(); }

// the studio screen (newsSet refs.screenTex, 640x360): blurry clip / breaking bar / name reveal (all our designs)
let screenMode = '';
function screen(mode, t) {
  const tx = I().sets.newsSet.refs.screenTex, cv = tx.image, k = cv.getContext('2d'), W = cv.width, H = cv.height; k.setTransform(1, 0, 0, 1, 0, 0); k.save();
  const bg = k.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#2a3a5a'); bg.addColorStop(1, '#1a2240'); k.fillStyle = bg; k.fillRect(0, 0, W, H);
  if (mode === 'clip' || mode === 'breaking') {   // shaky, blurry "phone footage": a masked hero and a fishbowl-helmet figure on a bridge at dusk
    const j = Math.sin(t * 23) * 3, j2 = Math.cos(t * 17) * 2; k.fillStyle = '#5a4a7a'; k.fillRect(0, H * 0.55, W, H * 0.45); k.fillStyle = '#e8906a'; k.fillRect(0, H * 0.5, W, 10);
    k.filter = 'blur(2.5px)'; for (let i = 0; i < 7; i++) { k.fillStyle = '#2a2440'; k.fillRect(i * 100 + j, H * 0.25, 40, H * 0.3); }
    mini(k, CAST.spidey, W * 0.36 + j, H * 0.86 + j2, 0.2, { pose: POSES.recoil, brow: 'shock' }); mini(k, CAST.illusionist, W * 0.64 + j, H * 0.86 + j2, 0.2, { pose: POSES.handsUp, brow: 'angry', mouth: 'grin', flip: true });
    k.filter = 'none'; k.fillStyle = 'rgba(255,255,255,.07)'; for (let y = 0; y < H; y += 4) k.fillRect(0, y, W, 1);
    k.fillStyle = '#ff3a3a'; k.beginPath(); k.arc(28, 28, 9, 0, 7); k.fill(); txt(k, 'rec', 44, 29, 22, '#fff', 'left'); txt(k, '00:0' + Math.floor(2 + t) % 10 + ':1' + Math.floor(t * 7) % 10, W - 20, 29, 22, '#fff', 'right');
  }
  if (mode === 'breaking') {   // red lower third slides in, ticker scrolls
    const s = eo(t / 0.4); k.fillStyle = RED; k.fillRect(-W + W * s, H - 96, W, 60); k.fillStyle = YEL; k.fillRect(-W + W * s, H - 96, 150, 60); txt(k, 'breaking', -W + W * s + 75, H - 66, 34, INK);
    txt(k, 'new video: masked hero framed?', -W + W * s + 166, H - 66, 30, '#fff', 'left'); k.fillStyle = '#1a1420'; k.fillRect(0, H - 36, W, 36);
    txt(k, 'identity of masked hero leaked · the daily noise · more at 11 · identity of masked hero leaked ·', W - ((t * 120) % (W * 2)), H - 18, 22, '#f2efe6', 'left');
  }
  if (mode === 'name') {   // a blurry school-photo bust of Peter (our caricature), "identity revealed"
    k.fillStyle = '#4a5a8a'; k.fillRect(W * 0.3, 20, W * 0.4, H - 120); k.filter = 'blur(1.5px)'; mini(k, PE, W / 2, H * 0.98, 0.3, { pose: POSES.rest, brow: 'worried', mouth: 'flat', look: [0, 0] }); k.filter = 'none';
    k.fillStyle = RED; k.fillRect(0, H - 96, W, 60); k.fillStyle = YEL; k.fillRect(0, H - 96, 150, 60); txt(k, 'breaking', 75, H - 66, 34, INK); txt(k, 'identity revealed', 166, H - 66, 34, '#fff', 'left');
    k.fillStyle = '#1a1420'; k.fillRect(0, H - 36, W, 36); txt(k, 'the masked hero is a high-school student · the masked hero is a high-school student ·', W - ((t * 120) % (W * 2)), H - 18, 22, '#f2efe6', 'left');
  }
  k.restore(); tx.needsUpdate = true; screenMode = mode;
}

// ---------- graphic cards on the void stage ----------
const VW = V ? 2.15 : 4.8;   // usable card width at the void camera distance (16:9 vs 9:16)
function chapterCard(t) {
  return [{ n: 'chap', w: VW, h: VW * 0.5625, pos: [0, V ? 1.45 : 1.55, 0], scale: V ? pop(0.6 + 0.4 * t / 0.35) : pop(t / 0.35), draw: (k, W, H) => {
    const s = W / 1024; tagBox(k, 40 * s, 70 * s, W - 80 * s, H - 150 * s, 60 * s);
    txt(k, 'chapter 5', W / 2, H * 0.3, 80 * s, RED); txt(k, 'the whole world', W / 2, H * 0.5, 120 * s); txt(k, 'finds out', W / 2, H * 0.69, 120 * s);
    const n = Math.max(0, 1 - t / 0.5); if (n > 0) { k.save(); k.globalAlpha = n; staticNoise(k, W, H, 1, Math.floor(t * 24)); k.restore(); }
    if (t > 0.5) { k.save(); k.globalAlpha = 0.18 * Math.max(0, 1 - (t - 0.5) / 1.5); staticNoise(k, W, H, 0.3, Math.floor(t * 24)); k.restore(); } } }];
}
function filmCard(t) {
  return [{ n: 'film', w: VW, h: VW * 0.5625, pos: [0, 1.55, 0], scale: pop(t / 0.35), draw: (k, W, H) => {
    const s = W / 1024; tagBox(k, 40 * s, 80 * s, W - 80 * s, H - 170 * s, 60 * s);
    txt(k, 'next film', W / 2, H * 0.3, 64 * s, RED); txt(k, 'no way home', W / 2, H * 0.52, 140 * s);
    k.save(); k.translate(W / 2, H * 0.72); k.rotate(-0.05); k.fillStyle = RED; k.beginPath(); k.roundRect(-120 * s, -40 * s, 240 * s, 80 * s, 24 * s); k.fill(); txt(k, '2021', 0, 4 * s, 66 * s, CREAM); k.restore(); } }];
}
// typed essay page; text appears in sync with the narration (section time T)
const ESSAY = [['college essay', 'h'], ['name: ned leeds', ''], ['hobbies: lego', '', /Hobbies/], ['weaknesses:', 'w', /Weaknesses/], ['my best friend is', 'r', /My/, 47.7], ['internationally famous.', 'r', /internationally/, 47.7]];
function essay(T, pos, w) {
  return { n: 'essay', w, h: w * 1.25, pos, draw: (k, W, H) => {
    const s = W / 800; k.save(); k.shadowColor = 'rgba(20,8,4,.35)'; k.shadowBlur = 24 * s; k.shadowOffsetY = 10 * s; k.fillStyle = '#fffdf6'; k.fillRect(30 * s, 30 * s, W - 60 * s, H - 60 * s); k.restore();
    k.strokeStyle = 'rgba(63,127,184,.25)'; k.lineWidth = 2 * s; for (let y = 256; y < 980; y += 84) { k.beginPath(); k.moveTo(60 * s, y * s); k.lineTo(W - 60 * s, y * s); k.stroke(); }
    k.strokeStyle = 'rgba(210,42,54,.35)'; k.beginPath(); k.moveTo(120 * s, 40 * s); k.lineTo(120 * s, H - 40 * s); k.stroke();
    let y = 130, lastX = 0, lastY = 0; const font = '"Courier New", monospace';
    for (const [line, kind, re, from] of ESSAY) { const ts = re ? (wordAt(re, from || 44) ?? 99) - 0.1 : 0; if (T < ts) break;
      const n = re ? Math.min(line.length, Math.floor((T - ts) * 30)) : line.length, part = line.slice(0, n);
      k.font = `bold ${kind === 'h' ? 70 : 60}px ${font}`; k.textAlign = kind === 'h' ? 'center' : 'left'; k.textBaseline = 'middle'; k.fillStyle = kind === 'w' ? RED : '#2a2a32';
      const x = kind === 'h' ? W / 2 : 150 * s; k.fillText(part, x, y * s); lastX = kind === 'h' ? x + k.measureText(part).width / 2 : x + k.measureText(part).width; lastY = y; y += kind === 'h' ? 120 : 84; }
    if (Math.floor(T * 2.2) % 2 === 0) { k.fillStyle = '#2a2a32'; k.fillRect(lastX + 6 * s, (lastY - 24) * s, 22 * s, 48 * s); } } };
}
// checklist: "wore the suit ✗ / fought mysterio ✗ / was peter's friend ✓"
const CHECK = [['wore the suit', 'x', /suit/], ['fought mysterio', 'x', /Mysterio/], ["was peter's friend", 'v', /Peter's/]];
function checklist(T, pos, w) {
  return { n: 'check', w, h: w * 0.78, pos, draw: (k, W, H) => {
    const s = W / 1000; tagBox(k, 20 * s, 20 * s, W - 40 * s, H - 40 * s, 50 * s); txt(k, "ned's rap sheet", W / 2, 120 * s, 70 * s, RED);
    CHECK.forEach(([line, mk, re], i) => { const y = (270 + i * 160) * s, ts = (wordAt(re, 51) ?? 99) - 0.05, kk = cl((T - ts) / 0.25);
      box(k, 140 * s, y, 90 * s); k.save(); k.globalAlpha = i < 2 || T > ts - 0.6 ? 1 : 0.25; txt(k, line, 230 * s, y + 4 * s, 76 * s, INK, 'left'); k.restore();
      if (kk > 0) { k.save(); k.translate(140 * s, y); k.scale(pop(kk) * 1.25, pop(kk) * 1.25); mk === 'x' ? cross(k, 0, 0, 70 * s) : tick(k, 0, 0, 80 * s); k.restore(); } });
    const tc = wordAt(/cost/, 58); if (T > tc) { const kk = cl((T - tc) / 0.25); k.save(); k.translate(W * 0.72, H * 0.86); k.rotate(-0.12); k.scale(pop(kk), pop(kk)); k.strokeStyle = RED; k.lineWidth = 10 * s; k.beginPath(); k.roundRect(-190 * s, -55 * s, 380 * s, 110 * s, 18 * s); k.stroke(); txt(k, 'cost: dream school', 0, 4 * s, 46 * s, RED); k.restore(); } } };
}
// Ned's name tag spinning into a starfield ("from weird to cosmic")
function cosmic(t, T, cp) {
  const dark = cl((T - wordAt(/weird/, 66)) / 0.8);
  const L = [{ n: 'sky', w: 24, h: 13.5, pos: [0, 2.4, -3.0], face: false, opacity: dark, draw: (k, W, H) => { const g = k.createRadialGradient(W / 2, H * 0.45, 20, W / 2, H * 0.45, W * 0.6); g.addColorStop(0, '#3a2a7a'); g.addColorStop(1, '#0e0a24'); k.fillStyle = g; k.fillRect(0, 0, W, H);
      for (let i = 0; i < 260; i++) { const x = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1, y = (Math.sin(i * 78.233) * 12345.678 % 1 + 1) % 1, r = 1 + (i % 7 === 0 ? 3 : 1.2), tw = 0.5 + 0.5 * Math.sin(T * 3 + i);
        k.fillStyle = `rgba(255,${230 + (i % 3) * 8},${200 + (i % 5) * 10},${0.4 + 0.6 * tw})`; k.beginPath(); k.arc(x * W, y * H, r, 0, 7); k.fill(); } } },
    { n: 'tag', w: V ? 1.45 : 2.6, h: (V ? 1.45 : 2.6) * 0.42, pos: [0, 1.6, 0.4], spin: T < S0['ch5-025b'] ? (1 - eo(t / 1.4)) * Math.PI * 4 : Math.sin(T * 1.2) * 0.25, draw: (k, W, H) => { const s = W / 1024; k.save(); k.translate(W / 2, H / 2); k.rotate(-0.05); tagBox(k, -440 * s, -150 * s, 880 * s, 300 * s, 80 * s); txt(k, 'ned leeds', 30 * s, -10 * s, 170 * s); k.restore(); } }];
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + T * 0.4, r = 1.6 + (i % 3) * 0.5, kk = cl((T - wordAt(/cosmic/, 66) + 0.4 - i * 0.06) / 0.3);
    if (kk > 0) L.push({ n: 'star' + i, w: 0.5, h: 0.5, px: 128, pos: [Math.cos(a) * r * (V ? 0.45 : 1), 1.6 + Math.sin(a) * r * 0.6, 0.2], scale: pop(kk) * (0.6 + (i % 3) * 0.3), draw: (k, W, H) => { k.translate(W / 2, H / 2); k.rotate(T); k.fillStyle = i % 2 ? YEL : CREAM; k.beginPath(); for (let j = 0; j < 10; j++) { const rr = j % 2 ? W * 0.18 : W * 0.46, aa = j / 10 * Math.PI * 2; k.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } k.fill(); } }); }
  return L;
}
// "memory bubble" inset: the grey brick-ball slipping and smashing (flashback, our generic model)
function flashback(t, pos, w) {
  return { n: 'flash', w, h: w * 0.75, pos, scale: pop(t / 0.3), draw: (k, W, H) => {
    const s = W / 800; k.save(); k.beginPath(); k.roundRect(20 * s, 20 * s, W - 40 * s, H - 40 * s, 60 * s); k.fillStyle = '#e8d8c0'; k.fill(); k.lineWidth = 14 * s; k.strokeStyle = CREAM; k.stroke(); k.clip();
    k.fillStyle = '#7f9ab8'; k.fillRect(0, 0, W, H * 0.7); k.fillStyle = '#9a7a5a'; k.fillRect(0, H * 0.7, W, H * 0.3); k.filter = 'sepia(0.5)';
    const ph = (t % 2.2) / 2.2, fall = cl((ph - 0.15) / 0.4), y = 140 + fall * fall * 300, broke = ph > 0.55;
    if (!broke) { k.fillStyle = '#9aa0a8'; k.beginPath(); k.arc(W * 0.5, y * s, 80 * s, 0, 7); k.fill(); k.fillStyle = '#6a7078'; k.beginPath(); k.arc(W * 0.5 + 30 * s, (y - 28) * s, 22 * s, 0, 7); k.fill();
      for (let i = 0; i < 14; i++) { k.fillStyle = i % 2 ? '#b8bec6' : '#8a9098'; k.fillRect(W * 0.5 + Math.cos(i * 2.4) * 60 * s - 9 * s, (y + Math.sin(i * 1.7) * 55) * s - 5 * s, 18 * s, 10 * s); } }
    else { const b = (ph - 0.55) / 0.45; for (let i = 0; i < 40; i++) { const a = i * 2.4, r = (40 + i * 6) * eo(b * 2); k.fillStyle = ['#9aa0a8', '#8a9098', '#b8bec6', '#6a7078'][i % 4]; k.fillRect(W * 0.5 + Math.cos(a) * r * s * 1.6, (440 + Math.sin(a) * r * 0.35 - Math.sin(Math.min(1, b * 2) * Math.PI) * 40) * s, 18 * s, 10 * s); }
      txt(k, 'crash!', W * 0.5, 170 * s, 110 * s, RED); }
    k.filter = 'none'; k.restore(); txt(k, 'flashback', W * 0.5, H - 70 * s, 56 * s, INK); } };
}

// ---------- shots ----------
const sec = id => S0[id];
const kidCard = (i, x, z, st, res = 0.55, key = 'kid') => card(KID[i % KID.length], key + i, x, z, 'full', res, st);
const look = (x, y = 0) => [x, y];
// hallway crowd with phones; lit(t) decides when each screen lights up
function crowd(spots, lit, keyp, extra = {}) {
  return spots.map(([i, x, z, pose, lk, flip], n) => prop(kidCard(i, x, z, t => ({ ...life(t, 60 + n + i), pose: POSES[pose], brow: extra.brow ? extra.brow(t, n) : 'raised', mouth: extra.mouth ? extra.mouth(t, n) : (lit(t, n) ? 'o' : 'flat'), look: lk, flip, turn: flip ? -0.2 : 0.2 }), 0.5, keyp + n),
    'phone', () => phone(), (g, t, s) => { const tall = KID[i % KID.length].tall || 1; const ok = s.pose === POSES.ok; g.position.set((ok ? 0.43 : 0.0) * (flip ? -1 : 1) * tall, (ok ? 1.72 : 1.02) * tall, 0.03); g.rotation.z = ok ? 0.2 : 0; litAt(g, lit(t, n)); g.visible = pose === 'ok' || pose === 'hold'; }));
}

// a card that walks along z (position read by the player every frame after st(t))
function walker(a, zf) { const st0 = a.st; let T = 0; const o = { ...a, st: t => { T = t; return st0(t); } }; Object.defineProperty(o, 'z', { get: () => zf(T) }); Object.defineProperty(o, 'y', { get: () => Math.abs(Math.sin(T * 7)) * 0.03 }); return o; }

export const SHOTS = {
  // 001 chapter card + a TV static burst
  'ch5-001': S('void', C([0, 1.6, 5.4], [0, 1.5, 0], 0.07, 40), { id: 'ch5-001', fx: t => chapterCard(t) }),
  // 002 original loud newscaster, finger jab; the studio screen behind shows the footage
  'ch5-002': S('newsSet', C([-0.15, 1.6, 2.9], [-0.35, 1.5, -0.8], 0.08, 40), { id: 'ch5-002', camV: C([-0.9, 1.65, 2.3], [-1.0, 1.55, -0.5], 0.08, 40), setup: t => screen('clip', t + 2),
    cast: [card(ANCHOR, 'anchor', -1.0, -0.12, 'desk', 1.2, t => ({ ...life(t, 70), pose: poseAt(t, [[0, 'rest'], [0.25, 'point'], [0.55, 'present'], [0.8, 'point'], [1.1, 'present'], [1.4, 'point']]), brow: 'raised', browAmt: 1.2, mouth: at(t, [[0, 'o'], [0.3, 'grin'], [0.6, 'o'], [0.9, 'grin'], [1.2, 'o'], [1.6, 'grin']]), look: [0.3, 0], lean: 0.05 * Math.sin(t * 9), tilt: tilt(t, 0.05) }), { y: 0.0 })] }),
  // 003 screen insert: the blurry clip (masked hero + the fishbowl-helmet illusionist, our designs)
  'ch5-003': S('newsSet', C([1.75, 1.95, -0.55], [1.6, 1.97, -2.6], 0.12, 44), { id: 'ch5-003', setup: t => screen('clip', t) }),
  // 004 the red "breaking" lower third slides in
  'ch5-004': S('newsSet', C([0.9, 1.75, 0.6], [1.6, 1.8, -2.6], 0.08, 42), { id: 'ch5-004', camV: C([1.6, 1.75, 0.2], [1.6, 1.85, -2.6], 0.08, 42), setup: t => screen('breaking', t),
    cast: [card(ANCHOR, 'anchorB', -0.75, 0.0, 'desk', 1.0, t => ({ ...life(t, 71), pose: POSES.present, brow: 'raised', mouth: at(t, [[0, 'o'], [1.2, 'grin']]), look: [0.8, -0.1], turn: 0.3 }))] }),
  // 005 crash zoom on the face + name
  'ch5-005': S('newsSet', { p: [1.6, 1.95, 1.4], p2: [1.6, 2.02, -1.45], l: [1.6, 1.95, -2.6], l2: [1.6, 2.02, -2.6], fov: 42 }, { id: 'ch5-005', ease: k => eo(k * 4.5),
    setup: t => screen('name', t), label: { text: 'peter parker', world: [1.6, 2.05, -2.55], side: 'left', from: 1.55 } }),
  // 006 every phone in the hallway lights up
  'ch5-006': S('hallway', C([0.0, 1.55, 3.4], [0, 1.3, -3.0], 0.06, 44), { id: 'ch5-006', camV: C([0.0, 1.55, 3.6], [0, 1.4, -3.0], 0.06, 46),
    cast: crowd([[0, -1.7, -1.2, 'ok', look(0.2, 0.4), false], [1, 1.6, -1.6, 'ok', look(-0.2, 0.4), true], [2, -0.6, -3.4, 'ok', look(0, 0.4), false], [3, 0.9, -3.8, 'ok', look(0, 0.4), true], [4, -2.0, -4.6, 'ok', look(0, 0.4), false], [5, 2.0, -5.2, 'ok', look(0, 0.4), true]],
      (t, n) => t > 0.25 + n * 0.12, 'kidA') }),
  // 006b one phone up close: the same name everywhere
  'ch5-006b': S('hallway', C([0.2, 1.62, 1.2], [0.0, 1.55, -0.5], 0.1, 40), { id: 'ch5-006b',
    fx: t => [{ n: 'bigphone', w: 0.3, h: 0.56, pos: V ? [0.15, 1.52, 0.2] : [0.33, 1.52, 0.25], draw: (k, W, H) => { k.fillStyle = '#1e1e26'; k.beginPath(); k.roundRect(0, 0, W, H, W * 0.12); k.fill(); k.fillStyle = '#eef6ff'; k.beginPath(); k.roundRect(W * 0.06, H * 0.05, W * 0.88, H * 0.9, W * 0.07); k.fill();
      for (let i = 0; i < 4; i++) { const y = H * (0.1 + i * 0.21), kk = cl((t - i * 0.25) / 0.2); if (kk <= 0) continue; k.save(); k.globalAlpha = kk; k.fillStyle = '#fff'; k.shadowColor = 'rgba(0,0,0,.15)'; k.shadowBlur = 8; k.beginPath(); k.roundRect(W * 0.1, y, W * 0.8, H * 0.18, 14); k.fill(); k.restore();
        k.fillStyle = [RED, '#3f7fb8', '#6aa84a', YEL][i]; k.beginPath(); k.arc(W * 0.2, y + H * 0.09, W * 0.06, 0, 7); k.fill(); txt(k, ['breaking', 'trending', 'group chat', 'news'][i], W * 0.3, y + H * 0.05, W * 0.075, '#6a6a72', 'left'); txt(k, 'peter parker?!', W * 0.3, y + H * 0.12, W * 0.1, INK, 'left'); } } }],
    cast: crowd([[2, -0.7, -1.6, 'ok', look(0, 0.4), false], [3, 0.6, -2.4, 'ok', look(0, 0.4), true], [5, 1.5, -3.6, 'ok', look(0, 0.4), true]], () => true, 'kidB') }),
  // 007 Ned turns slowly; everyone is staring at him
  'ch5-007': S('hallway', C([0.2, 1.5, 2.2], [0.0, 1.38, -1.0], 0.07, 40), { id: 'ch5-007',
    cast: [card(NE, 'nedH', 0.0, -0.9, 'bust', 1.4, t => ({ ...life(t, 72), pose: POSES.hold, brow: at(t, [[0, 'neutral'], [0.9, 'worried']]), mouth: at(t, [[0, 'flat'], [1.0, 'clench']]), look: at(t, [[0, [-0.6, 0]], [0.8, [0.0, 0]], [1.5, [0.6, 0]]]), turn: -0.3 + 0.5 * sm(cl(t / 2)), tilt: tilt(t, 0.02) })),
      ...crowd([[0, -1.7, -2.6, 'hold', look(0.6, 0), false], [1, 1.6, -2.9, 'hold', look(-0.6, 0), true], [4, -0.9, -4.3, 'hold', look(0.5, 0), false], [5, 1.0, -4.6, 'hold', look(-0.5, 0), true]], () => true, 'kidC', { brow: () => 'raised', mouth: () => 'o' })] }),
  // 008 flashback inset of the falling brick ball; Ned gulps
  'ch5-008': S('hallway', C([-0.35, 1.48, 1.95], [-0.45, 1.42, 0], 0.06, 38), { id: 'ch5-008', camV: C([0.0, 1.5, 2.3], [0.0, 1.55, 0], 0.06, 40),
    fx: t => [flashback(t, V ? [0.0, 2.35, -0.6] : [-1.15, 1.75, -0.4], V ? 1.0 : 0.95)],
    cast: [card(NE, 'nedH', V ? 0.0 : 0.15, 0.05, 'bust', 1.6, t => ({ ...life(t, 73), pose: POSES.hold, brow: 'worried', browAmt: 1.2, mouth: at(t, [[0, 'flat'], [1.2, 'clench'], [1.6, 'o'], [1.9, 'clench']]), look: [-0.7, -0.2], tilt: -0.04 + tilt(t, 0.02) }), { y: V ? -0.25 : 0 })] }),
  // 009 cut-in: listener's face, still gulping
  'ch5-009': S('hallway', C([0.4, 1.5, 1.35], [0.35, 1.47, 0], 0.05, 34), { id: 'ch5-009', camV: C([0.35, 1.5, 1.5], [0.35, 1.47, 0], 0.05, 34),
    fx: t => [flashback(t + 0.9, V ? [0.35, 2.15, -0.4] : [-0.4, 1.75, -0.5], 0.6)],
    cast: [card(NE, 'nedF', 0.35, 0.05, 'face', 1.6, t => ({ ...life(t, 74), pose: POSES.rest, brow: 'worried', browAmt: 1.3, mouth: at(t, [[0, 'clench'], [0.7, 'o'], [1.0, 'clench'], [1.6, 'flat']]), look: [-0.5, -0.3], tilt: tilt(t, 0.02) }))] }),
  // 010 film card
  'ch5-010': S('void', C([0, 1.6, 5.4], [0, 1.5, 0], 0.07, 40), { id: 'ch5-010', fx: t => filmCard(t) }),
  // 011 interrogation: small room, one lamp, Ned at the table, hands folded -> a nervous smile
  'ch5-011': S('interrogation', C([0.35, 1.45, 2.4], [0.0, 1.2, -0.3], 0.07, 40), { id: 'ch5-011',
    cast: [card(NE, 'nedI', 0, 0.06, 'table', 1.3, t => ({ ...life(t, 75), pose: POSES.hold, brow: at(t, [[0, 'worried'], [1.4, 'raised']]), mouth: at(t, [[0, 'flat'], [1.4, 'grin']]), look: at(t, [[0, [0.4, 0.1]], [1.4, [0, 0]]]), tilt: tilt(t, 0.025) }), { y: -0.05 })] }),
  // 012 Aunt May: calm, arms crossed -> the papers get stamped "dropped"
  'ch5-012': S('interrogation', C([0.55, 1.6, 2.4], [0.15, 1.15, -0.2], 0.06, 42), { id: 'ch5-012', camV: C([0.3, 1.6, 2.4], [0.2, 1.2, -0.2], 0.06, 44),
    fx: (t) => { const P = { n: 'papers', w: 0.55, h: 0.4, px: 256, face: false, rot: [-Math.PI / 2, 0, 0.15], pos: [-0.4, 0.795, 0.0], draw: (k, W, H) => { k.fillStyle = '#f6f2e6'; k.fillRect(0, 0, W, H); k.fillStyle = '#9a9aa4'; for (let i = 0; i < 8; i++) k.fillRect(20, 20 + i * 20, W - 40 - (i % 3) * 30, 6); } };
      const ks = cl((t - wordAt(/apart/, 31) + S0['ch5-012'] * 0) / 0.18); const tS = 2.3, kk = cl((t - tS) / 0.18);
      return kk > 0 ? [P, { n: 'stamp', w: 0.5, h: 0.25, px: 512, face: false, rot: [-1.15, 0, 0.2], pos: [-0.4, 0.84, 0.05], scale: 1 + 1.6 * (1 - eo(kk)), draw: (k, W, H) => { k.strokeStyle = RED; k.lineWidth = 18; k.beginPath(); k.roundRect(14, 14, W - 28, H - 28, 20); k.stroke(); txt(k, 'dropped', W / 2, H / 2 + 6, 150, RED); } }] : [P]; },
    label: { text: 'aunt may', world: [0.45, 2.0, 0.06], side: 'right', from: 0.3 },
    cast: [card(MAY, 'mayI', 0.45, 0.06, 'table', 1.2, t => ({ ...life(t, 76), pose: POSES.hold, brow: at(t, [[0, 'neutral'], [1.6, 'smug']]), mouth: at(t, [[0, 'flat'], [1.6, 'smile']]), look: at(t, [[0, [-0.3, 0]], [1.2, [-0.5, 0.5]]]), tilt: tilt(t, 0.02) }), { y: -0.05 })] }),
  // 013 Ned walks past whispering classmates (tracking back with him)
  'ch5-013': S('hallway', { p: [0.3, 1.6, 2.4], p2: [0.3, 1.6, 0.6], l: [0, 1.2, -3], l2: [0, 1.2, -5], fov: 44 }, { id: 'ch5-013', ease: k => k,
    cast: [walker(card(NE, 'nedW', 0, -2.5, 'full', 0.75, t => ({ ...life(t, 77), pose: POSES.hold, brow: 'sad', mouth: 'flat', look: [0, 0.3], tilt: Math.sin(t * 7) * 0.03 })), t => -2.4 + t * 0.62),
      ...[[1, -1.6, -3.4, 'cover', 0.5, false], [4, -2.2, -3.9, 'chin', 0.6, false], [0, 1.6, -4.2, 'cover', -0.5, true], [3, 2.2, -4.7, 'hold', -0.6, true], [5, -1.5, -5.8, 'chin', 0.5, false], [2, 1.5, -6.4, 'cover', -0.5, true]].map(([i, x, z, p, lx, fl], n) =>
        kidCard(i, x, z, t => ({ ...life(t, 80 + n), pose: POSES[p], brow: n % 2 ? 'smug' : 'raised', mouth: p === 'cover' ? 'flat' : (n % 2 ? 'smile' : 'o'), look: [lx, 0.1], flip: fl, turn: fl ? -0.3 : 0.3 }), 0.5, 'kidW'))] }),
  // 014 three envelopes on the kitchen table (no crests)
  'ch5-014': S('kitchen', C([0.15, 1.75, 1.15], [0.0, 0.8, -0.05], 0.12, 40), { id: 'ch5-014', camV: C([0.0, 1.8, 0.95], [0.0, 0.8, -0.05], 0.1, 44),
    setup: () => I().sets.kitchen.refs.envelopes.forEach(e => e.visible = true) }),
  // 015 Peter, MJ and Ned open them at the same time
  'ch5-015': S('kitchen', C([0.3, 1.6, 3.2], [0.0, 1.3, -0.3], 0.06, 42), { id: 'ch5-015', camV: C([0.0, 1.6, 3.4], [0.0, 1.35, -0.3], 0.06, 46),
    setup: () => I().sets.kitchen.refs.envelopes.forEach(e => e.visible = false),
    cast: [card(NE, 'nedK', 0.0, -0.6, 'counter', 1.0, t => ({ ...life(t, 80), pose: POSES.hold, prop: 'scroll', brow: at(t, [[0, 'raised'], [1.8, 'worried']]), mouth: at(t, [[0, 'grin'], [1.8, 'flat']]), look: [0, 0.5] })),
      card(PE, 'peterK', -0.85, -0.3, 'counter', 1.0, t => ({ ...life(t, 78), pose: POSES.hold, prop: 'scroll', brow: at(t, [[0, 'raised'], [1.6, 'worried']]), mouth: at(t, [[0, 'flat'], [1.6, 'frown']]), look: [0.1, 0.5], turn: 0.25 })),
      card(MJ, 'mjK', 0.85, -0.3, 'counter', 1.0, t => ({ ...life(t, 79), pose: POSES.hold, prop: 'scroll', brow: at(t, [[0, 'neutral'], [1.7, 'sad']]), mouth: 'flat', look: [-0.1, 0.5], turn: -0.25, flip: true }))] }),
  // 016 Ned reads; his face falls -> folds the letter, quiet
  'ch5-016': S('kitchen', C([0.15, 1.45, 1.9], [0.0, 1.42, -0.2], 0.06, 36), { id: 'ch5-016', camV: C([0.0, 1.45, 2.0], [0.0, 1.42, -0.2], 0.06, 38),
    cast: [card(NE, 'nedK2', 0.0, -0.2, 'bust', 1.6, t => ({ ...life(t, 81), pose: poseAt(t, [[0, 'hold'], [1.5, 'rest']]), prop: t < 1.5 ? 'scroll' : undefined, brow: at(t, [[0, 'raised'], [0.8, 'sad']]), browAmt: 1.2, mouth: at(t, [[0, 'smile'], [0.8, 'frown']]), look: at(t, [[0, [0, 0.6]], [1.5, [0.4, 0.3]]]), tilt: at(t, [[0, 0.03], [0.8, -0.07]]) + tilt(t, 0.015) }))] }),
  // 016b push in: quiet beat
  'ch5-016b': S('kitchen', C([0.1, 1.5, 1.15], [0.0, 1.47, -0.2], 0.05, 34), { id: 'ch5-016b',
    cast: [card(NE, 'nedK3', 0.0, -0.2, 'face', 1.6, t => ({ ...life(t, 82), pose: POSES.rest, brow: 'sad', mouth: 'frown', look: [0.5, 0.35], tilt: -0.07 + tilt(t, 0.015) }))] }),
  // 017 the essay page, cursor blinking after "weaknesses:" (Ned beside it)
  'ch5-017': S('void', C([0, 1.6, 4.6], [0, 1.45, 0], 0.06, 40), { id: 'ch5-017', camV: C([0, 1.55, 4.6], [0, 1.45, 0], 0.06, 42),
    fx: t => [essay(sec('ch5-017') + t, V ? [0, 2.0, -0.4] : [0.75, 1.55, -0.3], V ? 1.9 : 2.1)],
    cast: [card(NE, 'nedV', V ? 0 : -1.0, 0.8, 'full', 0.8, t => ({ ...life(t, 83), pose: poseAt(t, [[0, 'chin'], [1.6, 'finger']]), brow: at(t, [[0, 'neutral'], [1.6, 'raised']]), mouth: at(t, [[0, 'flat'], [1.6, 'grin']]), look: V ? [0, -0.6] : [0.7, 0], turn: 0.2 }), V ? { y: -0.55, scale: 0.85 } : {})] }),
  // 018 cut-in: Ned's face while the page types "weaknesses: my best friend is…"
  'ch5-018': S('void', C([-0.15, 1.5, 1.6], [-0.2, 1.47, 0], 0.05, 36), { id: 'ch5-018', camV: C([0.0, 1.5, 1.6], [0.0, 1.47, 0], 0.05, 36),
    fx: t => [essay(sec('ch5-018') + t, V ? [0.0, 2.05, -0.9] : [0.55, 1.55, -0.6], V ? 0.8 : 1.0)],
    cast: [card(NE, 'nedV2', V ? 0 : -0.45, 0.0, 'face', 1.6, t => ({ ...life(t, 84), pose: POSES.rest, brow: at(t, [[0, 'raised'], [0.9, 'worried']]), mouth: at(t, [[0, 'grin'], [0.9, 'clench']]), look: V ? [0, -0.5] : [0.7, -0.1], tilt: 0.05 + tilt(t, 0.02) }))] }),
  // 018b push in on the page: "internationally famous."
  'ch5-018b': S('void', C([0.6, 1.65, 2.6], [0.75, 1.55, -0.3], 0.08, 38), { id: 'ch5-018b', camV: C([0, 1.6, 2.7], [0, 1.6, -0.4], 0.08, 40),
    fx: t => [essay(sec('ch5-018b') + t, V ? [0, 1.6, -0.4] : [0.75, 1.5, -0.3], V ? 1.25 : 1.75)] }),
  // 019 checklist: "wore the suit ✗ fought mysterio ✗"
  'ch5-019': S('void', C([0, 1.6, 4.8], [0, 1.45, 0], 0.06, 40), { id: 'ch5-019', camV: C([0, 1.55, 4.8], [0, 1.45, 0], 0.06, 42),
    fx: t => [checklist(sec('ch5-019') + t, V ? [0, 2.05, -0.4] : [0.75, 1.5, -0.3], V ? 2.5 : 2.7)],
    cast: [card(NE, 'nedV', V ? 0 : -1.7, 0.3, 'full', 0.8, t => ({ ...life(t, 85), pose: POSES.palms, brow: 'raised', mouth: 'o', look: V ? [0, -0.6] : [0.7, -0.1], turn: 0.2 }), V ? { y: -0.6, scale: 0.85 } : {})] }),
  // 020 reverse angle: Ned turns to us, palms up (the list behind him)
  'ch5-020': S('void', C([-0.3, 1.75, 2.6], [-0.1, 1.55, -0.4], 0.06, 40), { id: 'ch5-020', camV: C([0.0, 1.75, 2.7], [0.0, 1.6, -0.4], 0.06, 42),
    fx: t => [checklist(sec('ch5-020') + t, V ? [0, 2.4, -1.4] : [0.9, 1.75, -1.4], V ? 1.7 : 2.4)],
    cast: [card(NE, 'nedV3', V ? 0 : -0.55, 0.0, 'bust', 1.5, t => ({ ...life(t, 86), pose: poseAt(t, [[0, 'rest'], [0.4, 'palms']]), brow: at(t, [[0, 'raised'], [1.0, 'worried']]), mouth: at(t, [[0, 'o'], [1.0, 'flat']]), look: [0, 0], tilt: tilt(t, 0.03) }), V ? { y: -0.3 } : {})] }),
  // 021 last line: "was peter's friend ✓" (+ "cost: dream school")
  'ch5-021': S('void', C([0, 1.6, 4.8], [0, 1.45, 0], 0.05, 40), { id: 'ch5-021', camV: C([0, 1.55, 4.8], [0, 1.45, 0], 0.05, 42),
    fx: t => [checklist(sec('ch5-021') + t, V ? [0, 2.05, -0.4] : [0.75, 1.5, -0.3], V ? 2.5 : 2.7)],
    cast: [card(NE, 'nedV', V ? 0 : -1.7, 0.3, 'full', 0.8, t => ({ ...life(t, 87), pose: poseAt(t, [[0, 'rest'], [0.9, 'shrug']]), brow: at(t, [[0, 'raised'], [0.9, 'sad']]), mouth: at(t, [[0, 'smile'], [0.9, 'flat']]), look: V ? [0, -0.6] : [0.6, 0], turn: 0.2 }), V ? { y: -0.6, scale: 0.85 } : {})] }),
  // 022 Ned puts the letter down, shrugs bravely
  'ch5-022': S('kitchen', C([0.35, 1.55, 2.5], [0.0, 1.3, -0.4], 0.07, 40), { id: 'ch5-022', camV: C([0.0, 1.55, 2.6], [0.0, 1.35, -0.4], 0.07, 42),
    setup: () => I().sets.kitchen.refs.envelopes.forEach((e, i) => { e.visible = i !== 1; }),
    cast: [card(NE, 'nedK4', 0.0, -0.45, 'counter', 1.2, t => ({ ...life(t, 88), pose: poseAt(t, [[0, 'hold'], [0.9, 'rest'], [1.5, 'shrug']]), prop: t < 0.9 ? 'scroll' : undefined, brow: at(t, [[0, 'sad'], [1.5, 'raised']]), mouth: at(t, [[0, 'flat'], [1.5, 'smile']]), look: at(t, [[0, [0, 0.5]], [1.5, [0.1, 0]]]), tilt: at(t, [[0, -0.05], [1.5, 0.06]]) + tilt(t, 0.015) }))] }),
  // 023 Peter stares at the wall, guilt
  'ch5-023': S('peterRoom', C([1.0, 1.5, 1.2], [0.55, 1.45, -0.8], 0.06, 38), { id: 'ch5-023',
    cast: [card(PE, 'peterR', 0.55, -0.8, 'bust', 1.6, t => ({ ...life(t, 89), pose: POSES.rest, brow: 'sad', browAmt: 1.2, mouth: 'flat', look: at(t, [[0, [-0.7, 0.2]], [1.8, [-0.6, 0.45]]]), tilt: -0.06 + tilt(t, 0.015) }))] }),
  // 024 a small figure at the huge round window, snow outside (wide, low angle)
  'ch5-024': S('sanctum', C([0.5, 0.55, 4.6], [0.0, 2.7, -2.5], 0.05, 52), { id: 'ch5-024', camV: C([0.2, 0.6, 5.2], [0.0, 2.6, -2.5], 0.05, 56),
    cast: [card(PE, 'peterBk', 0.0, -2.0, 'full', 0.6, t => ({ ...life(t, 90), back: true, pose: POSES.rest }))] }),
  // 025 Ned's tag spins; stars appear behind it
  'ch5-025': S('void', C([0, 1.6, 4.4], [0, 1.6, 0], 0.08, 40), { id: 'ch5-025', fx: (t, k) => cosmic(t, sec('ch5-025') + t) }),
  'ch5-025b': S('void', C([0, 1.6, 3.6], [0, 1.6, 0], 0.08, 40), { id: 'ch5-025b', fx: (t, k) => cosmic(t, sec('ch5-025b') + t) }),
};
