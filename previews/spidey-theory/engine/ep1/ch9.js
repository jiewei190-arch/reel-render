// Episode 1 · CH9 "The theory" — section shot file (ids = episode1/shotlist.md ch9-001…039 + the timeline's "b" cut-ins).
// Same contract as engine/shots.js / engine/ep1/coldopen.js. The graphics this chapter needs (conspiracy corkboard, chapter card,
// "fan theory" stamp, diagrams, crowd + phones, snow…) are our own props built once per set from this module and switched per shot:
// every shot here runs through camFn(k), which first hides every ch9 prop and then shows/animates the ones the shot asks for.
import { THREE, glowSprite, hash } from '../world.js';
import { poseAt, POSES, CAST, at } from '../puppet.js';
import { SHOTS as P, C, card, life, tilt, nedSeated } from '../shots.js';
export { REG, U } from '../shots.js';
const NE = CAST.ned, PE = CAST.peter, SP = CAST.spidey;
const Q = new URLSearchParams(location.search), V = Q.has('vertical');
const TL = await (await fetch(`${Q.get('build') || 'build'}/tl.json`)).json();
const DUR = Object.fromEntries(TL.shots.map(s => [s.id, s.end - s.start]));
const IN = () => window.__internals;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const pop = k => { k = clamp(k); return 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2); };   // overshoot ease (same as the tags)

// ---------- prop registry: built lazily in a set's scene, hidden by default, reset every frame ----------
const PROPS = [];
function prop(setName, build) { let o = null; return () => { if (!o) { const set = IN().sets[setName]; o = build(set); if (o.root) { set.scene.add(o.root); o.root.visible = false; } if (o.reset) o.reset(); PROPS.push(o); } if (o.root) o.root.visible = true; return o; }; }
function resetAll() { for (const o of PROPS) { if (o.root) o.root.visible = false; if (o.reset) o.reset(); } }
// a canvas-textured plane; .draw(key, fn) redraws only when the key changes
function cplane(w, h, px, { lit = false, ei = 0.45, side = THREE.FrontSide } = {}) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const k = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lit ? new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: ei, side })
    : new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, toneMapped: false, fog: false, side }));   // alpha-tested, not blended: the GTAO depth pass skips transparent meshes (striping)
  let key = null; m.userData.draw = (kk, fn) => { if (kk === key) return; key = kk; k.clearRect(0, 0, c.width, c.height); fn(k, c.width, c.height); t.needsUpdate = true; };
  return m;
}
// shared 2D drawing helpers (our tag style: cream card, brown ink, red rivet, Lilita lowercase)
function tag(k, x, y, w, h, { fill = '#fbf0d8', lip = '#e8d6b0', rivet = '#c8322e', r = 0.28, shadow = true } = {}) {
  k.save(); if (shadow) { k.shadowColor = 'rgba(20,8,4,.45)'; k.shadowBlur = h * 0.18; k.shadowOffsetY = h * 0.08; }
  k.fillStyle = fill; k.beginPath(); k.roundRect(x, y, w, h, h * r); k.fill(); k.shadowColor = 'transparent';
  if (lip) { k.fillStyle = lip; k.beginPath(); k.roundRect(x, y + h * 0.86, w, h * 0.14, [0, 0, h * r, h * r]); k.fill(); }
  if (rivet) { k.fillStyle = rivet; k.beginPath(); k.arc(x + h * 0.3, y + h * 0.45, h * 0.09, 0, 7); k.fill(); } k.restore();
}
function text(k, s, x, y, size, color = '#3a1a12', { align = 'center', stroke = null, sw = 0 } = {}) { k.save(); k.font = `${size}px Lilita`; k.textAlign = align; k.textBaseline = 'middle'; if (stroke) { k.lineWidth = sw; k.strokeStyle = stroke; k.lineJoin = 'round'; k.strokeText(s, x, y); } k.fillStyle = color; k.fillText(s, x, y); k.restore(); }
function cork(k, W, H, seed = 3) { k.fillStyle = '#c08a52'; k.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { k.fillStyle = hash(i, seed) > 0.5 ? 'rgba(90,50,20,.22)' : 'rgba(255,220,170,.18)'; k.fillRect(hash(i, seed + 1) * W, hash(i, seed + 2) * H, 2 + hash(i, seed + 3) * 3, 2 + hash(i, seed + 4) * 3); } }
function pin(k, x, y, r, c = '#d22a36') { k.fillStyle = 'rgba(30,10,6,.35)'; k.beginPath(); k.arc(x + r * 0.35, y + r * 0.45, r, 0, 7); k.fill(); k.fillStyle = c; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); k.fillStyle = 'rgba(255,255,255,.55)'; k.beginPath(); k.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7); k.fill(); }
function string(k, x0, y0, x1, y1, w) { k.save(); k.strokeStyle = 'rgba(30,10,6,.3)'; k.lineWidth = w; k.beginPath(); k.moveTo(x0 + w, y0 + w * 1.5); k.quadraticCurveTo((x0 + x1) / 2 + w, Math.max(y0, y1) + w * 6, x1 + w, y1 + w * 1.5); k.stroke(); k.strokeStyle = '#d22a36'; k.beginPath(); k.moveTo(x0, y0); k.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + w * 5, x1, y1); k.stroke(); k.restore(); }
// little icons (our own, simple shapes; no hands/gestures)
const ICON = {
  phone(k, x, y, s) { k.fillStyle = '#2a2a36'; k.beginPath(); k.roundRect(x - s * 0.32, y - s * 0.55, s * 0.64, s * 1.1, s * 0.1); k.fill(); k.fillStyle = '#1a2a4a'; k.fillRect(x - s * 0.26, y - s * 0.45, s * 0.52, s * 0.86); k.strokeStyle = '#3f6aa0'; k.lineWidth = s * 0.025; for (let i = 1; i < 4; i++) { k.beginPath(); k.moveTo(x - s * 0.26, y - s * 0.45 + i * s * 0.21); k.lineTo(x + s * 0.26, y - s * 0.45 + i * s * 0.21); k.stroke(); k.beginPath(); k.moveTo(x - s * 0.26 + i * s * 0.13, y - s * 0.45); k.lineTo(x - s * 0.26 + i * s * 0.13, y + s * 0.41); k.stroke(); } k.fillStyle = '#ff3a3a'; k.beginPath(); k.arc(x + s * 0.06, y - s * 0.05, s * 0.09, 0, 7); k.fill(); k.strokeStyle = 'rgba(255,80,80,.7)'; k.lineWidth = s * 0.03; k.beginPath(); k.arc(x + s * 0.06, y - s * 0.05, s * 0.17, 0, 7); k.stroke(); },
  ring(k, x, y, s) { k.strokeStyle = '#e8902a'; k.lineWidth = s * 0.12; k.beginPath(); k.arc(x, y, s * 0.36, 0, 7); k.stroke(); k.strokeStyle = '#ffd27a'; k.lineWidth = s * 0.04; k.beginPath(); k.arc(x, y, s * 0.36, 0, 7); k.stroke(); for (let i = 0; i < 10; i++) { const a = i / 10 * 7; k.fillStyle = i % 2 ? '#ffb84a' : '#ffe08a'; k.beginPath(); k.arc(x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5, s * 0.035, 0, 7); k.fill(); } },
  puzzle(k, x, y, s) { const q = s * 0.3; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { if (i === 1 && j === 0) { k.save(); k.setLineDash([s * 0.05, s * 0.04]); k.strokeStyle = '#8a6a4a'; k.lineWidth = s * 0.03; k.strokeRect(x - q + i * q, y - q + j * q, q * 0.94, q * 0.94); k.restore(); continue; } k.fillStyle = ['#3f7fb8', '#f2c14e', '#d8463a', '#6aa84a'][i * 2 + j]; k.fillRect(x - q + i * q, y - q + j * q, q * 0.94, q * 0.94); } k.fillStyle = '#3a1a12'; k.font = `${s * 0.3}px Lilita`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('?', x + q * 0.47, y - q * 0.53); },
  keypad(k, x, y, s) { k.fillStyle = '#5a5a66'; k.beginPath(); k.roundRect(x - s * 0.33, y - s * 0.45, s * 0.66, s * 0.9, s * 0.08); k.fill(); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { k.fillStyle = '#e8e4dc'; k.beginPath(); k.roundRect(x - s * 0.24 + i * s * 0.17, y - s * 0.22 + j * s * 0.17, s * 0.13, s * 0.13, s * 0.03); k.fill(); } k.fillStyle = '#ff3a3a'; k.beginPath(); k.arc(x, y - s * 0.34, s * 0.05, 0, 7); k.fill(); },
  rings(k, x, y, s) { k.strokeStyle = '#e8a82a'; for (const [r, lw] of [[0.45, 0.05], [0.33, 0.03], [0.2, 0.04]]) { k.lineWidth = s * lw; k.beginPath(); k.arc(x, y, s * r, 0, 7); k.stroke(); } for (let i = 0; i < 12; i++) { const a = i / 12 * 7; k.fillStyle = '#e8a82a'; k.fillRect(x + Math.cos(a) * s * 0.39 - s * 0.02, y + Math.sin(a) * s * 0.39 - s * 0.02, s * 0.04, s * 0.04); } },
  fans(k, x, y, s) { for (let i = 0; i < 3; i++) ICON.phone(k, x + (i - 1) * s * 0.36, y + (i === 1 ? -s * 0.08 : s * 0.06), s * 0.5); },
  head(k, x, y, s) { k.fillStyle = '#3a2a22'; k.beginPath(); k.arc(x, y - s * 0.08, s * 0.27, 0, 7); k.fill(); k.beginPath(); k.ellipse(x, y + s * 0.42, s * 0.42, s * 0.24, 0, Math.PI, 0); k.fill(); text(k, '?', x, y - s * 0.06, s * 0.36, '#fbf0d8'); },
};

// ---------- 1. the conspiracy corkboard (nedRoom): front = clues FOR, back = clues AGAINST; the board flips ----------
const BD = { x: 0.95, y: 1.55, z: -1.05, w: 2.1, h: 1.36 };
const CARDS = { 1: [0.18, 0.47], 2: [0.82, 0.47], 3: [0.5, 0.79], c: [0.5, 0.39] };   // card centres (u, v) on the board
const cardW = (n) => [BD.x + (CARDS[n][0] - 0.5) * BD.w, BD.y + (0.5 - CARDS[n][1]) * BD.h, BD.z + 0.06];
const FRONT = { head: 'clues for', hc: '#3f8a4a', cards: [['for #1', 'spidey tracker', 'phone'], ['for #2', 'sling ring', 'ring'], ['for #3', "something's missing", 'puzzle']] };
const BACK = { head: 'clues against', hc: '#c8322e', cards: [['against #1', 'the handshake', 'keypad'], ['against #2', 'the spell', 'rings'], ['against #3', 'tracker is for fans', 'fans']] };
function drawBoard(k, W, H, side, n, hi) {
  cork(k, W, H, side === FRONT ? 3 : 9); k.strokeStyle = 'rgba(60,30,10,.35)'; k.lineWidth = 6; k.strokeRect(3, 3, W - 6, H - 6);
  const s = W / 1024, cx = CARDS.c[0] * W, cy = CARDS.c[1] * H;
  // header tag
  k.save(); k.translate(W * 0.5, H * 0.1); k.rotate(-0.02); tag(k, -150 * s, -34 * s, 300 * s, 68 * s, { fill: side.hc, lip: null, rivet: '#fbf0d8' }); text(k, side.head, 14 * s, -2 * s, 46 * s, '#fbf0d8'); k.restore();
  // strings from the centre card to every pinned card
  for (let i = 0; i < 3; i++) string(k, cx, cy, CARDS[i + 1][0] * W, CARDS[i + 1][1] * H - 120 * s * (i < 2 ? 1 : 0.8), 5 * s);
  // centre card: "ned remembers?"
  k.save(); k.translate(cx, cy); k.rotate(0.03); tag(k, -105 * s, -92 * s, 210 * s, 184 * s, { lip: null, rivet: null, r: 0.06 }); k.fillStyle = '#e2d2b0'; k.fillRect(-80 * s, -76 * s, 160 * s, 110 * s); ICON.head(k, 0, -24 * s, 120 * s); text(k, 'ned remembers?', 0, 62 * s, 30 * s); k.restore(); pin(k, cx, cy - 82 * s, 11 * s);
  // three clue cards
  for (let i = 0; i < 3; i++) { const [u, v] = CARDS[i + 1], x = u * W, y = v * H, rot = [-0.05, 0.04, -0.02][i], cw = 250 * s, ch = 200 * s;
    k.save(); k.translate(x, y); k.rotate(rot);
    if (hi === i + 1) { k.save(); k.shadowColor = '#ffd21e'; k.shadowBlur = 40 * s; k.fillStyle = '#ffd21e'; k.beginPath(); k.roundRect(-cw / 2 - 10 * s, -ch / 2 - 10 * s, cw + 20 * s, ch + 20 * s, 18 * s); k.fill(); k.restore(); }
    tag(k, -cw / 2, -ch / 2, cw, ch, { lip: null, rivet: null, r: 0.06 });
    if (i < n) { const [hd, tt, ic] = side.cards[i]; text(k, hd, 0, -70 * s, 30 * s, side.hc); ICON[ic](k, 0, -2 * s, 92 * s); text(k, tt, 0, 70 * s, tt.length > 14 ? 27 * s : 34 * s); }
    else text(k, '?', 0, 0, 120 * s, 'rgba(58,26,18,.35)');
    k.restore(); pin(k, x, y - ch / 2 + 12 * s, 11 * s); }
}
const board = prop('nedRoom', () => {
  const root = new THREE.Group(); root.position.set(BD.x, 0, BD.z);
  const legC = new THREE.MeshLambertMaterial({ color: '#6a4a2e' });
  for (const sx of [-0.8, 0.8]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, BD.y + 0.2, 0.06), legC); l.position.set(sx, (BD.y + 0.2) / 2 - 0.1, -0.05); l.castShadow = true; root.add(l); const f = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.6), legC); f.position.set(sx, 0.025, -0.05); root.add(f); }
  const pan = new THREE.Group(); pan.position.y = BD.y; root.add(pan);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(BD.w + 0.1, BD.h + 0.1, 0.05), new THREE.MeshLambertMaterial({ color: '#8a5a34' })); fr.castShadow = true; pan.add(fr);
  const front = cplane(BD.w, BD.h, 1024, { lit: true, ei: 0.5 }); front.position.z = 0.03; pan.add(front);
  const back = cplane(BD.w, BD.h, 1024, { lit: true, ei: 0.5 }); back.position.z = -0.03; back.rotation.y = Math.PI; pan.add(back);
  return { root, set(fn = 0, bn = 0, hi = 0, flip = 0) { front.userData.draw(`${fn}|${hi}`, (k, W, H) => drawBoard(k, W, H, FRONT, fn, flip < 0.5 ? hi : 0)); back.userData.draw(`${bn}|${hi}`, (k, W, H) => drawBoard(k, W, H, BACK, bn, flip >= 0.5 ? hi : 0)); pan.rotation.y = Math.PI * flip; } };
});
// camera on one board card (an insert): distance grows in 9:16 so the whole card stays in frame
const onCard = (n, d = 1.0, push = 0.12, dx = 0.06) => { const [x, y, z] = cardW(n), D = d * (V ? 1.8 : 1); return C([x + dx, y + 0.03, z + D], [x, y, z], push, 34); };

// ---------- 2. void-stage graphics (flat cards; 16:9 and 9:16 layouts) ----------
const VS = V ? 0.5 : 1;   // graphic scale on the 9:16 frame (its visible width is ~2.2 m at the stage)
const vpos = (x16, y16, xV, yV) => (V ? [xV, yV] : [x16, y16]);
const VCAM = C([0, 1.6, 5.4], [0, 1.4, 0], 0.08, 40);
const gfx = prop('void', () => {
  const root = new THREE.Group(); const P2 = {};
  const mk = (name, w, h, px) => { const m = cplane(w, h, px); m.position.z = 0.0; root.add(m); P2[name] = m; return m; };
  mk('cork', 2.4, 1.6, 768); mk('chap', 3.6, 1.0, 1024); mk('stamp', 4.4, 1.8, 1024); mk('sub', 3.4, 0.62, 1024);
  mk('head', 2.2, 2.2, 768); mk('hand', 2.2, 2.2, 768); mk('hat', 1.5, 1.5, 512); mk('door', 2.4, 3.0, 768); mk('sac', 4.4, 2.4, 1024);
  const bulb = glowSprite('#ffd27a', 1.4, 0.9); root.add(bulb); P2.bulb = bulb;
  const sparks = []; for (let i = 0; i < 9; i++) { const s = glowSprite(i % 2 ? '#ffe08a' : '#9ad0ff', 0.35, 0.9); root.add(s); sparks.push(s); } P2.sparks = sparks;
  return { root, P: P2, reset() { for (const m of Object.values(P2)) (Array.isArray(m) ? m : [m]).forEach(o => { o.visible = false; o.scale.set(1, 1, 1); o.rotation.set(0, 0, 0); }); } };
});
const place = (m, x, y, s = 1, z = 0) => { m.visible = true; m.position.set(x, y, z); m.scale.setScalar(s * VS); return m; };
function drawCork(k, W, H) { cork(k, W, H, 5); k.strokeStyle = '#6a4a2e'; k.lineWidth = 22; k.strokeRect(11, 11, W - 22, H - 22);
  const pts = [[0.25, 0.32], [0.72, 0.28], [0.5, 0.72], [0.22, 0.75], [0.8, 0.7]]; for (let i = 1; i < pts.length; i++) string(k, pts[0][0] * W, pts[0][1] * H, pts[i][0] * W, pts[i][1] * H, 4);
  pts.forEach(([u, v], i) => { k.save(); k.translate(u * W, v * H); k.rotate((hash(i, 4) - 0.5) * 0.2); k.fillStyle = ['#fbf0d8', '#f2c14e', '#9ad0e8', '#f2a0a0', '#fbf0d8'][i]; k.fillRect(-60, -46, 120, 92); k.fillStyle = 'rgba(58,26,18,.35)'; k.font = '60px Lilita'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('?', 0, 4); k.restore(); pin(k, u * W, v * H - 38, 10); }); }
function drawHead(k, W, H, fog) {   // a head in profile with a fog cloud where the memories were
  k.fillStyle = '#3a2a22'; k.beginPath(); k.moveTo(W * 0.3, H * 0.92); k.bezierCurveTo(W * 0.28, H * 0.7, W * 0.18, H * 0.62, W * 0.2, H * 0.42); k.bezierCurveTo(W * 0.22, H * 0.16, W * 0.5, H * 0.08, W * 0.66, H * 0.2); k.bezierCurveTo(W * 0.8, H * 0.3, W * 0.78, H * 0.42, W * 0.8, H * 0.5); k.lineTo(W * 0.86, H * 0.6); k.lineTo(W * 0.79, H * 0.62); k.bezierCurveTo(W * 0.8, H * 0.74, W * 0.7, H * 0.76, W * 0.62, H * 0.75); k.lineTo(W * 0.6, H * 0.92); k.closePath(); k.fill();
  for (let i = 0; i < 9; i++) { const a = i / 9 * 7, r = W * (0.09 + 0.02 * Math.sin(i * 2 + fog * 4)), x = W * 0.47 + Math.cos(a) * W * 0.12, y = H * 0.36 + Math.sin(a) * H * 0.08; k.fillStyle = `rgba(232,226,214,${0.95 * clamp(fog * 2 - i * 0.08)})`; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); }
  if (fog > 0.5) text(k, '?', W * 0.47, H * 0.36, W * 0.16, '#8a8a92'); }
function drawHand(k, W, H) {   // an open palm seen from the front (mitten shape: no single raised finger)
  k.fillStyle = '#e2a878'; k.strokeStyle = '#3a1a12'; k.lineWidth = W * 0.018; k.lineJoin = 'round'; k.beginPath(); k.moveTo(W * 0.36, H * 0.95); k.lineTo(W * 0.34, H * 0.62); k.bezierCurveTo(W * 0.22, H * 0.56, W * 0.16, H * 0.46, W * 0.2, H * 0.42); k.bezierCurveTo(W * 0.26, H * 0.4, W * 0.32, H * 0.48, W * 0.36, H * 0.5);
  k.bezierCurveTo(W * 0.32, H * 0.3, W * 0.36, H * 0.24, W * 0.5, H * 0.24); k.bezierCurveTo(W * 0.64, H * 0.24, W * 0.68, H * 0.32, W * 0.66, H * 0.5); k.lineTo(W * 0.64, H * 0.95); k.closePath(); k.fill(); k.stroke();
  k.lineWidth = W * 0.01; for (const x of [0.44, 0.5, 0.56]) { k.beginPath(); k.moveTo(W * x, H * 0.27); k.lineTo(W * x, H * 0.36); k.stroke(); } }
function drawBulb(k, W, H, on) { const x = W * 0.5, y = H * 0.12; k.fillStyle = on ? '#ffe27a' : '#e8e2d4'; k.strokeStyle = '#3a1a12'; k.lineWidth = W * 0.012; k.beginPath(); k.arc(x, y, W * 0.07, 0, 7); k.fill(); k.stroke(); k.fillStyle = '#8a8a92'; k.fillRect(x - W * 0.035, y + W * 0.065, W * 0.07, W * 0.05);
  if (on) { k.strokeStyle = '#f2a81e'; k.lineWidth = W * 0.014; for (let i = 0; i < 7; i++) { const a = -Math.PI + i / 6 * Math.PI; k.beginPath(); k.moveTo(x + Math.cos(a) * W * 0.1, y + Math.sin(a) * W * 0.1); k.lineTo(x + Math.cos(a) * W * 0.15, y + Math.sin(a) * W * 0.15); k.stroke(); } } }
function drawHat(k, W, H) { k.fillStyle = '#3a4aa8'; k.strokeStyle = '#1a1a40'; k.lineWidth = W * 0.02; k.lineJoin = 'round'; k.beginPath(); k.moveTo(W * 0.5, H * 0.04); k.bezierCurveTo(W * 0.56, H * 0.3, W * 0.68, H * 0.6, W * 0.74, H * 0.78); k.lineTo(W * 0.26, H * 0.78); k.bezierCurveTo(W * 0.34, H * 0.56, W * 0.44, H * 0.3, W * 0.5, H * 0.04); k.closePath(); k.fill(); k.stroke();
  k.fillStyle = '#2a3a90'; k.beginPath(); k.ellipse(W * 0.5, H * 0.8, W * 0.42, H * 0.08, 0, 0, 7); k.fill(); k.stroke();
  const star = (x, y, r, c) => { k.fillStyle = c; k.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; k.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } k.closePath(); k.fill(); };
  star(W * 0.5, H * 0.5, W * 0.07, '#ffd21e'); star(W * 0.42, H * 0.66, W * 0.035, '#f2efe6'); star(W * 0.6, H * 0.32, W * 0.03, '#f2efe6'); star(W * 0.57, H * 0.68, W * 0.03, '#ffd21e'); }
function drawDoor(k, W, H, green) { k.fillStyle = '#8a5a34'; k.beginPath(); k.roundRect(W * 0.18, H * 0.08, W * 0.5, H * 0.9, W * 0.03); k.fill(); k.fillStyle = '#7a4e2c'; k.fillRect(W * 0.24, H * 0.14, W * 0.38, H * 0.34); k.fillRect(W * 0.24, H * 0.54, W * 0.38, H * 0.38); k.fillStyle = '#e8b84a'; k.beginPath(); k.arc(W * 0.6, H * 0.55, W * 0.025, 0, 7); k.fill();
  k.fillStyle = '#4a4a56'; k.beginPath(); k.roundRect(W * 0.72, H * 0.4, W * 0.2, H * 0.26, W * 0.03); k.fill(); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { k.fillStyle = '#e8e4dc'; k.fillRect(W * (0.745 + i * 0.055), H * (0.47 + j * 0.055), W * 0.04, H * 0.04); }
  k.fillStyle = green ? '#3adf6a' : '#ff3a3a'; k.beginPath(); k.arc(W * 0.82, H * 0.435, W * 0.018, 0, 7); k.fill();
  k.save(); k.translate(W * 0.55, H * 0.32); k.rotate(-0.04); tag(k, -W * 0.33, -H * 0.06, W * 0.66, H * 0.12, {}); text(k, 'password: handshake', W * 0.035, -H * 0.005, W * 0.058); k.restore(); }
function drawSac(k, W, H, undo, cross) { k.save(); k.translate(W * 0.36, H * 0.5); k.rotate(-0.04); tag(k, -W * 0.27, -H * 0.13, W * 0.54, H * 0.26, {}); text(k, 'sacrifice', W * 0.03, -H * 0.01, H * 0.15); k.restore();
  if (undo > 0) { k.save(); k.globalAlpha = clamp(undo * 3); k.strokeStyle = '#3f7fb8'; k.lineWidth = H * 0.045; k.lineCap = 'round'; k.beginPath(); k.arc(W * 0.8, H * 0.5, H * 0.2, Math.PI * 0.95, Math.PI * (0.95 + 1.5 * clamp(undo)), false); k.stroke();
    const a = Math.PI * (0.95 + 1.5 * clamp(undo)), ex = W * 0.8 + Math.cos(a) * H * 0.2, ey = H * 0.5 + Math.sin(a) * H * 0.2; k.fillStyle = '#3f7fb8'; k.beginPath(); k.arc(ex, ey, H * 0.04, 0, 7); k.fill(); text(k, 'undo?', W * 0.8, H * 0.86, H * 0.11, '#3f7fb8'); k.restore(); }
  if (cross > 0) { k.save(); k.strokeStyle = '#d22a36'; k.lineWidth = H * 0.06; k.lineCap = 'round'; const L = H * 0.36, c1 = clamp(cross * 2), c2 = clamp(cross * 2 - 1); k.beginPath(); k.moveTo(W * 0.8 - L, H * 0.5 - L); k.lineTo(W * 0.8 - L + 2 * L * c1, H * 0.5 - L + 2 * L * c1); k.stroke(); if (c2 > 0) { k.beginPath(); k.moveTo(W * 0.8 + L, H * 0.5 - L); k.lineTo(W * 0.8 + L - 2 * L * c2, H * 0.5 - L + 2 * L * c2); k.stroke(); } k.restore(); } }

// ---------- 3. other props ----------
// glow sprites (handshake glow, finger spark, the window in the city, phone screens) per set
const glow = (setName, color, size) => prop(setName, () => { const root = glowSprite(color, size, 0.85); return { root, reset() { root.material.opacity = 0.85; root.scale.set(size, size, 1); } }; });
const hallGlow = glow('hallway', '#ffd27a', 0.9), roomSpark = glow('nedRoom', '#ffcf6a', 0.5), spellSpark = glow('spell', '#ffe8a0', 0.45), voidGlow = glow('void', '#ffd27a', 0.8);
// sling-ring portal for the lolaHome flashback (pilot look: rim + sparks + glow)
const lolaPortal = prop('lolaHome', (set) => { const root = new THREE.Group(); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.035, 6, 48), new THREE.MeshBasicMaterial({ color: '#ffcf6a', fog: false })); root.add(rim);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(0.78, 40), new THREE.MeshBasicMaterial({ color: '#3a5a9a', transparent: true, opacity: 0.55, fog: false })); root.add(inner); root.add(glowSprite('#ff9a2a', 3.0, 0.6));
  const N = 120, pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3)); root.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: '#ffa63a', size: 0.06, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
  const L = new THREE.PointLight('#ffa63a', 3, 5, 1.5); root.add(L); root.position.copy(set.refs.portalAt);
  return { root, spin(t, s) { const p = pg.attributes.position; for (let i = 0; i < N; i++) { const a = i / N * 7 + t * 3 + hash(i, 2) * 0.3, r = 0.8 + (hash(i, 3) - 0.5) * 0.12; p.setXYZ(i, Math.cos(a) * r, Math.sin(a) * r, (hash(i, 4) - 0.5) * 0.1); } p.needsUpdate = true; root.scale.setScalar(Math.max(0.001, s)); } }; });
// the spell: a crayon drawing of Peter on paper that the rings wipe blank (only the corner doodles stay)
function drawPaper(k, W, H, wipe) { k.fillStyle = '#f6eedc'; k.fillRect(0, 0, W, H); k.strokeStyle = 'rgba(150,120,90,.25)'; k.lineWidth = 2; for (let y = 60; y < H; y += 40) { k.beginPath(); k.moveTo(20, y); k.lineTo(W - 20, y); k.stroke(); }
  k.save(); k.beginPath(); k.rect(W * wipe, 0, W, H); k.clip();   // the part not yet erased
  const cx = W * 0.5, cy = H * 0.4; k.lineWidth = 9; k.lineCap = 'round'; k.lineJoin = 'round'; k.strokeStyle = '#3a2a22';
  k.fillStyle = '#eab48a'; k.beginPath(); k.ellipse(cx, cy, W * 0.2, H * 0.17, 0, 0, 7); k.fill(); k.stroke();
  k.fillStyle = '#6a4228'; k.beginPath(); k.moveTo(cx - W * 0.21, cy - H * 0.03); k.bezierCurveTo(cx - W * 0.2, cy - H * 0.22, cx + W * 0.22, cy - H * 0.24, cx + W * 0.21, cy - H * 0.04); k.bezierCurveTo(cx + W * 0.1, cy - H * 0.12, cx - W * 0.05, cy - H * 0.08, cx - W * 0.21, cy - H * 0.03); k.fill(); k.stroke();
  k.fillStyle = '#3a2a22'; for (const d of [-1, 1]) { k.beginPath(); k.arc(cx + d * W * 0.075, cy + H * 0.0, 9, 0, 7); k.fill(); } k.beginPath(); k.arc(cx, cy + H * 0.06, W * 0.07, 0.15 * Math.PI, 0.85 * Math.PI); k.stroke();
  k.fillStyle = '#c8323c'; k.beginPath(); k.moveTo(cx - W * 0.3, H * 0.86); k.quadraticCurveTo(cx, H * 0.5, cx + W * 0.3, H * 0.86); k.closePath(); k.fill(); k.stroke();
  text(k, 'peter', cx, H * 0.93, W * 0.11, '#c8323c'); k.restore();
  if (wipe > 0 && wipe < 1) { const g = k.createLinearGradient(W * wipe - 60, 0, W * wipe + 30, 0); g.addColorStop(0, 'rgba(255,207,106,0)'); g.addColorStop(0.7, 'rgba(255,207,106,.9)'); g.addColorStop(1, 'rgba(255,207,106,0)'); k.fillStyle = g; k.fillRect(W * wipe - 60, 0, 90, H); }
  // what he left behind: a brick and a headset doodle in the corners (never erased)
  k.save(); k.translate(W * 0.15, H * 0.9); k.rotate(-0.1); k.fillStyle = '#d8463a'; k.strokeStyle = '#3a2a22'; k.lineWidth = 6; k.fillRect(-40, -22, 80, 44); k.strokeRect(-40, -22, 80, 44); for (const d of [-1, 1]) { k.beginPath(); k.arc(d * 20, -30, 11, 0, 7); k.fill(); k.stroke(); } k.restore();
  k.save(); k.translate(W * 0.86, H * 0.88); k.strokeStyle = '#3f7fb8'; k.lineWidth = 12; k.beginPath(); k.arc(0, 0, 40, Math.PI, 0); k.stroke(); k.fillStyle = '#3f7fb8'; k.fillRect(-52, -6, 22, 34); k.fillRect(30, -6, 22, 34); k.restore(); }
const paper = prop('spell', () => { const m = cplane(1.25, 1.6, 640, { side: THREE.DoubleSide }); m.position.set(0, 1.45, 0.6); return { root: m }; });
const sweep = prop('spell', () => { const g = new THREE.Group(); const s = glowSprite('#ffcf6a', 2.4, 0.9); s.scale.set(0.6, 2.6, 1); g.add(s); const r = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.025, 6, 40), new THREE.MeshBasicMaterial({ color: '#ffdf8a', fog: false })); r.rotation.y = Math.PI / 2; g.add(r); return { root: g }; });
const spellRefs = prop('spell', (set) => ({ root: null, set, reset() { set.refs.rings.forEach(m => m.scale.setScalar(1)); } }));
// peterRoom: the scattered bricks from chapter 2
const bricks = prop('peterRoom', (set) => ({ root: null, set, reset() { set.refs.bricks.visible = false; } }));
// city: an instanced crowd on the street, phones with red dots, the one glowing window, a billboard of fans' phones
const crowd = prop('canyon', () => { const root = new THREE.Group(); const N = 1100, body = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.24, 1.15, 8), new THREE.MeshLambertMaterial(), N), head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshLambertMaterial(), N), hair = new THREE.InstancedMesh(new THREE.SphereGeometry(0.155, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshLambertMaterial(), N);
  const M = new THREE.Matrix4(), col = new THREE.Color(), CO = ['#d8463a', '#3f7fb8', '#f2c14e', '#6aa84a', '#9a5ab8', '#f2efe6', '#e2a63a', '#2f5a6a', '#c8646a'], SK = ['#f0c29c', '#9a6440', '#e2a47a', '#6e4630', '#d8a078'], HA = ['#2a221c', '#5a3a1e', '#1a1612', '#a0602c', '#8a8a8e'];
  let n = 0; for (let i = 0; n < N && i < 5000; i++) { const x = (hash(i, 61) - 0.5) * 25, z = 10 - hash(i, 62) * 52; if (Math.abs(x) < 1.0 && z > 6) continue; const s = 0.9 + hash(i, 63) * 0.2;
    M.makeScale(s, s, s).setPosition(x, 0.58 * s, z); body.setMatrixAt(n, M); body.setColorAt(n, col.set(CO[(hash(i, 64) * 9) | 0]));
    M.makeScale(s, s, s).setPosition(x, 1.32 * s, z); head.setMatrixAt(n, M); head.setColorAt(n, col.set(SK[(hash(i, 65) * 5) | 0])); M.makeScale(s, s, s).setPosition(x, 1.34 * s, z - 0.01); hair.setMatrixAt(n, M); hair.setColorAt(n, col.set(HA[(hash(i, 66) * 5) | 0])); n++; }
  for (const m of [body, head, hair]) { m.count = n; m.castShadow = true; m.receiveShadow = true; root.add(m); } return { root }; });
function drawPhoneScreen(k, W, H) { k.fillStyle = '#1a1a22'; k.beginPath(); k.roundRect(0, 0, W, H, W * 0.12); k.fill(); k.fillStyle = '#1e3060'; k.fillRect(W * 0.08, H * 0.06, W * 0.84, H * 0.88); k.strokeStyle = '#3f6aa0'; k.lineWidth = 3; for (let i = 1; i < 5; i++) { k.beginPath(); k.moveTo(W * 0.08, H * (0.06 + i * 0.17)); k.lineTo(W * 0.92, H * (0.06 + i * 0.17)); k.stroke(); }
  k.fillStyle = '#d22a36'; k.fillRect(W * 0.08, H * 0.06, W * 0.84, H * 0.12); k.fillStyle = '#ff3a3a'; k.beginPath(); k.arc(W * 0.55, H * 0.5, W * 0.13, 0, 7); k.fill(); k.strokeStyle = 'rgba(255,90,90,.8)'; k.lineWidth = 5; k.beginPath(); k.arc(W * 0.55, H * 0.5, W * 0.25, 0, 7); k.stroke(); }
const phones = prop('canyon', () => { const root = new THREE.Group(); const tpl = cplane(0.2, 0.36, 128); tpl.userData.draw('p', drawPhoneScreen);
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(tpl.geometry, tpl.material); m.scale.setScalar(1.4); const x = (hash(i, 71) - 0.5) * 6, z = 10 - hash(i, 72) * 8; m.position.set(x, 1.95 + hash(i, 73) * 0.3, z); m.rotation.set(-0.15, (hash(i, 74) - 0.5) * 0.5, (hash(i, 75) - 0.5) * 0.3); root.add(m); const g = glowSprite('#ff5a5a', 0.55, 0.5); g.position.set(x, m.position.y, z + 0.02); root.add(g); }
  return { root }; });
const cityWin = prop('canyon', () => { const root = new THREE.Group(); const w = cplane(2.4, 1.9, 256); w.userData.draw('w', (k, W, H) => { const g = k.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#bfe6ff'); g.addColorStop(1, '#6ab0f0'); k.fillStyle = g; k.fillRect(0, 0, W, H); k.fillStyle = '#2a3a5a'; k.fillRect(W * 0.2, H * 0.55, W * 0.6, H * 0.45); k.fillStyle = '#f2efe6'; k.fillRect(0, H * 0.48, W, H * 0.05); k.fillRect(W * 0.48, 0, W * 0.04, H); });
  w.rotation.y = Math.PI / 2; root.add(w); const g = glowSprite('#8ac8ff', 6.0, 0.75); g.position.x = 0.3; root.add(g); root.position.set(-13.9, 14.0, -4.0); return { root }; });
const billboard = prop('canyon', () => { const root = new THREE.Group(); const b = cplane(10, 5, 1024, { lit: true, ei: 0.75 }); b.userData.draw('b', (k, W, H) => { k.fillStyle = '#f2c14e'; k.fillRect(0, 0, W, H); k.fillStyle = '#d22a36'; k.fillRect(0, 0, W, H * 0.2); text(k, 'spotted him!', W * 0.5, H * 0.105, H * 0.15, '#fbf0d8');
    for (let i = 0; i < 9; i++) { k.save(); k.translate(W * (0.08 + i * 0.105), H * (0.6 + (i % 2) * 0.06)); k.rotate((hash(i, 81) - 0.5) * 0.4); ICON.phone(k, 0, 0, H * 0.5); k.restore(); } });
  root.add(b); const fr = new THREE.Mesh(new THREE.BoxGeometry(10.3, 5.3, 0.2), new THREE.MeshLambertMaterial({ color: '#3a3a44' })); fr.position.z = -0.12; root.add(fr); root.position.set(10.5, 27, -26); root.rotation.y = -0.75; return { root }; });
// rooftop snow (falling flakes, deterministic in t)
const snow = prop('rooftop', () => { const N = 900, g = new THREE.BufferGeometry(), base = new Float32Array(N * 3); for (let i = 0; i < N; i++) base.set([(hash(i, 91) - 0.5) * 18, hash(i, 92) * 9, 6 - hash(i, 93) * 22], i * 3); g.setAttribute('position', new THREE.Float32BufferAttribute(base.slice(), 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 0.11, transparent: true, opacity: 0.95, depthWrite: false })); return { root: pts, fall(t) { const p = g.attributes.position; for (let i = 0; i < N; i++) { const y = ((base[i * 3 + 1] - t * 0.7) % 9 + 9) % 9; p.setXYZ(i, base[i * 3] + Math.sin(t * 0.8 + i) * 0.15, y, base[i * 3 + 2]); } p.needsUpdate = true; } }; });

// ---------- shots ----------
const ned = (x, z, st, res = 0.8) => card(NE, 'ned', x, z, 'full', res, st);
const nedB = (x, z, st) => card(NE, 'nedB', x, z, 'bust', 1.6, st);
const FLEX = { ua: [0.12, 1.75], fa: [0.08, 2.2], h: ['side', 'fist'] };   // biceps flex (arm out, forearm up)
const PIN = { ua: [0.12, 2.0], fa: [0.08, 0.5], h: ['side', 'ok'] };      // reaching up to pin a card
const CHEST = { ua: [0.12, 0.45], fa: [0.08, -2.4], h: ['side', 'open'] };   // flat hand on the chest
const HAND = { ua: [0.12, 1.25], fa: [0.08, 0.85], h: ['side', 'open'] };     // handshake reach: open hand forward
const shake = (who, x, flip, seed, frozen) => card(who === 'p' ? PE : NE, who === 'p' ? 'peterF' : 'ned', x, -1, 'full', 1.2, t => { const tt = frozen ? 0.35 : t; return { ...life(tt, seed), blink: 0, pose: HAND, brow: 'raised', mouth: 'smile', look: [flip ? -0.8 : 0.8, 0.1], turn: flip ? -0.25 : 0.25, flip, lean: Math.sin(tt * 9) * 0.01 }; });

// 9:16: the player re-aims on the first cast card, so Ned goes first (centred) and Peter's hand reaches in from the left
const SHAKE = (fz) => (V ? [nedB(0, 0, t => { const tt = fz ? 0.6 : t; return { ...life(tt, 906), blink: 0, pose: poseAt(tt, [[0, 'rest'], [0.3, 'recoil']]), brow: 'raised', mouth: 'o', look: [0.2, 0.45], tilt: 0.04 + tilt(tt, 0.02) }; })] : [shake('p', -0.6, false, 905, fz), shake('n', 0.6, true, 906, fz)]);
const RAW = {
  // ---- chapter card + "fan theory" stamp ----
  'ch9-001': { set: 'void', cam: VCAM, fx(t) { const { P: G } = gfx(); const [cx, cy] = vpos(-1.75, 1.75, 0, 1.78), [tx, ty] = vpos(1.15, 1.3, 0, 1.08);
    place(G.cork, cx, cy + 0.35 * (1 - pop(t / 0.45)) * (t < 0.45 ? 1 : 0), 1).rotation.z = 0.04; G.cork.userData.draw('c', drawCork);
    const s = pop((t + 0.2) / 0.4); if (s > 0.01) { place(G.chap, tx, ty, s * (V ? 1 : 0.9)).rotation.z = -0.03; G.chap.userData.draw('t', (k, W, H) => { tag(k, 20, 20, W - 40, H - 50, {}); text(k, '9 · the theory', W * 0.53, H * 0.45, H * 0.5); }); } } },
  'ch9-002': { set: 'void', cam: VCAM, label: null, fx(t) { const { P: G } = gfx(); const [x, y] = vpos(0, 1.75, 0, 1.6); const s = t < 0.12 ? 0 : 1 + 0.7 * Math.max(0, 1 - (t - 0.12) / 0.16);
    if (s > 0) { place(G.stamp, x, y, s).rotation.z = 0.09; G.stamp.userData.draw('s', (k, W, H) => { k.save(); k.translate(W / 2, H / 2); k.strokeStyle = '#d22a36'; k.lineWidth = H * 0.06; k.beginPath(); k.roundRect(-W * 0.44, -H * 0.36, W * 0.88, H * 0.72, H * 0.08); k.stroke(); k.lineWidth = H * 0.02; k.beginPath(); k.roundRect(-W * 0.41, -H * 0.28, W * 0.82, H * 0.56, H * 0.05); k.stroke(); text(k, 'fan theory', 0, H * 0.02, H * 0.38, '#d22a36');
      k.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { k.fillStyle = `rgba(0,0,0,${0.3 + hash(i, 5) * 0.5})`; k.fillRect((hash(i, 6) - 0.5) * W, (hash(i, 7) - 0.5) * H, 3 + hash(i, 8) * 5, 2 + hash(i, 9) * 4); } k.restore(); }); }
    const s2 = pop((t - 0.9) / 0.3); if (s2 > 0.01) { const [sx, sy] = vpos(0, 0.55, 0, 1.0); place(G.sub, sx, sy, s2).rotation.z = -0.02; G.sub.userData.draw('n', (k, W, H) => { tag(k, 16, 16, W - 32, H - 36, {}); text(k, 'not canon · just clues', W * 0.53, H * 0.44, H * 0.42); }); } } },
  // ---- the conspiracy board in Ned's room ----
  'ch9-003': { set: 'nedRoom', camK: (k) => { const e = sm(k), D = V ? 3.1 : 1.6; return { p: [BD.x - 0.55 + 1.0 * e, BD.y + 0.12, BD.z + D], l: [BD.x - 0.45 + 0.9 * e, BD.y, BD.z], fov: 36 }; }, fx() { board().set(0, 0); } },
  'ch9-004': { set: 'nedRoom', cam: C([0.55, 1.6, 3.7], [0.45, 1.45, -0.9], 0.07, 38), fx() { board().set(0, 0); },
    cast: [ned(-0.3, -0.75, t => ({ ...life(t, 901), pose: poseAt(t, [[0, 'rest'], [0.35, PIN], [1.6, 'rest'], [1.9, PIN]]), brow: 'smug', mouth: 'clench', look: [0.8, -0.3], tilt: tilt(t, 0.02) }))] },
  'ch9-005': { set: 'nedRoom', cam: C([2.3, 1.55, 2.7], [0.25, 1.4, -0.9], 0.05, 40), fx() { board().set(0, 0); },
    cast: [ned(-0.3, -0.75, t => ({ ...life(t, 902), pose: poseAt(t, [[0, PIN], [1.2, 'hips']]), brow: at(t, [[0, 'smug'], [1.2, 'raised']]), mouth: at(t, [[0, 'clench'], [1.2, 'grin']]), look: at(t, [[0, [0.8, -0.3]], [1.2, [0.5, 0]]]), tilt: tilt(t, 0.02) }))] },
  // ---- the theory: the spell wipes a drawing of Peter; the corner doodles stay ----
  'ch9-006': { set: 'spell', cam: C([0, 1.5, 0.6 + (V ? 3.9 : 2.9)], [0, 1.45, 0.6], 0.08, 40), fx(t) { const pp = paper().root, w = clamp((t - 0.5) / 1.2); pp.userData.draw(w.toFixed(3), (k, W, H) => drawPaper(k, W, H, w));
    if (w > 0 && w < 1) { const s = sweep().root; s.position.set(-0.62 + 1.25 * w, 1.45, 0.65); } } },
  'ch9-006b': { set: 'spell', cam: C([0.0, 1.05, 0.6 + (V ? 2.4 : 1.4)], [0, 0.95, 0.6], 0.1, 40), fx() { paper().root.userData.draw('1.000', (k, W, H) => drawPaper(k, W, H, 1)); } },
  'ch9-007': { set: 'nedRoom', cam: C([2.6, 2.0, 4.4], [-0.8, 1.2, -1.6], 0.05, 44) },
  'ch9-007b': { set: 'nedRoom', cam: C([0.1, 1.5, 1.3], [-1.6, 0.95, -1.3], 0.1, 38) },
  // ---- clue 1 FOR: the Spidey Tracker ----
  'ch9-008': { set: 'nedRoom', cam: onCard(1), label: { text: 'for', world: [cardW(1)[0] - 0.2, cardW(1)[1], cardW(1)[2]], side: 'left', from: 0.35 }, fx() { board().set(1, 0, 1); } },
  'ch9-009': { set: 'canyon', cam: C([0, 40, 14], [0, 0, -12], 0.08, 46), fx() { crowd(); } },
  'ch9-010': { set: 'canyon', cam: C([6, 9, 16], [-13.9, 14.0, -4.0], 0.4, 40), fx() { crowd(); cityWin(); } },
  'ch9-011': { set: 'nedRoom', fx: 'app', cam: C([-0.6, 1.25, 0.6], [-1.6, 1.15, -1.2], 0.07, 36), cast: [nedSeated('nedSeat', t => ({ ...life(t, 903), pose: POSES.rest, brow: 'raised', mouth: 'flat', look: [0.75, -0.15], tilt: -0.05 }))] },
  'ch9-012': { set: 'nedRoom', cam: C([0.6, 1.42, 2.1], [0.6, 1.4, 0], 0.08), cast: [nedB(0.6, 0, t => ({ ...life(t, 904), pose: poseAt(t, [[0, 'rest'], [0.4, FLEX]]), brow: 'neutral', mouth: 'flat', look: [0, 0], tilt: tilt(t, 0.015) }))] },
  // ---- muscle memory: the handshake ----
  'ch9-013': { set: 'hallway', cam: V ? C([0, 1.43, 1.9], [0, 1.4, 0], 0.07) : C([0, 1.15, 1.4], [0, 1.05, -1], 0.1, 40), fx(t) { const g = hallGlow().root; g.position.set(...(V ? [0.28, 1.2, 0.08] : [0, 1.1, -0.95])); g.material.opacity = 0.5 + 0.25 * Math.sin(t * 5); }, cast: SHAKE(false) },
  'ch9-014': { set: 'hallway', cam: C([0.0, 1.43, 1.9], [0.0, 1.4, 0], 0.07), cast: [nedB(0, 0, t => ({ ...life(t, 907), pose: POSES.rest, brow: at(t, [[0, 'neutral'], [0.9, 'raised']]), mouth: at(t, [[0, 'flat'], [0.9, 'o']]), look: at(t, [[0, [-0.6, 0.35]], [0.9, [-0.7, 0]]]), tilt: tilt(t, 0.02) }))] },
  'ch9-015': { set: 'void', cam: VCAM, fx(t) { const { P: G } = gfx(); const [hx, hy] = vpos(-1.5, 1.45, 0, 2.05), [px, py] = vpos(1.5, 1.45, 0, 0.98);
    const s1 = pop(t / 0.3); if (s1 > 0.01) { place(G.head, hx, hy, (V ? 0.95 : 1) * s1); const f = clamp((t - 0.25) / 0.8); G.head.userData.draw(f.toFixed(2), (k, W, H) => drawHead(k, W, H, f)); }
    const s2 = pop((t - 0.6) / 0.3); if (s2 > 0.01) { place(G.hand, px, py, (V ? 0.95 : 1) * s2); const on = t > 1.15; G.hand.userData.draw(on ? 'on' : 'off', (k, W, H) => { drawHand(k, W, H); drawBulb(k, W, H, on); }); if (on) { place(G.bulb, px, py + 0.84 * VS * (V ? 0.95 : 1), 1, 0.05).material.opacity = 0.75; } } } },
  'ch9-016': { set: 'void', cam: C([0.0, 1.43, 1.9], [0.0, 1.4, 0], 0.07), fx(t) { const g = voidGlow().root; g.position.set(0.32, 1.38, 0.1); g.material.opacity = 0.35 + 0.3 * clamp((t - 0.5) / 0.4); },
    cast: [nedB(0, 0, t => ({ ...life(t, 908), pose: poseAt(t, [[0, 'rest'], [0.3, 'recoil']]), brow: at(t, [[0, 'neutral'], [0.9, 'raised']]), mouth: at(t, [[0, 'flat'], [0.9, 'o']]), look: [0.3, 0.45], tilt: 0.04 + tilt(t, 0.02) }))] },
  // ---- clue 2 FOR: the sling ring ----
  'ch9-017': { set: 'nedRoom', cam: onCard(2), fx() { board().set(2, 0, 2); } },
  'ch9-018': { set: 'lolaHome', cam: C([1.3, 1.5, 3.4], [-0.1, 1.35, -0.9], 0.07, 40), label: { text: 'the first portal', world: [0.2, 1.4, -0.9], side: 'right', from: 0.6 }, fx(t) { lolaPortal().spin(t, pop(t / 0.5)); },
    cast: [ned(-1.05, -0.2, t => ({ ...life(t, 909), pose: poseAt(t, [[0, 'ok'], [0.9, 'recoil']]), brow: at(t, [[0, 'raised'], [0.9, 'shock']]), mouth: at(t, [[0, 'o'], [0.9, 'grin']]), look: [0.8, -0.1], lean: -0.03 }))] },
  'ch9-019': { set: 'void', cam: C([0, 1.35, 4.2], [0, 1.25, 0], 0.07, 40), fx(t) { const { P: G } = gfx(); place(G.hat, 0.05, 2.12, 1 / VS * (0.85 + 0.15 * pop(t / 0.35)), 0.02).rotation.z = 0.12; G.hat.userData.draw('h', drawHat);
    G.sparks.forEach((s, i) => { const a = i / 9 * 7 + t * 0.9; s.visible = true; s.position.set(Math.cos(a) * 0.85, 1.3 + Math.sin(a * 1.3) * 0.75, 0.1); s.material.opacity = 0.5 + 0.4 * Math.sin(t * 6 + i * 2); }); },
    cast: [ned(0, 0, t => ({ ...life(t, 910), pose: poseAt(t, [[0, 'rest'], [0.4, 'palms']]), brow: 'smug', mouth: 'grin', look: [0.2, 0], tilt: tilt(t, 0.03) }), 0.9)] },
  'ch9-020': { set: 'spell', cam: C([0.15, 1.35, 2.3], [0.1, 1.3, 0.4], 0.07), fx(t) { const sp = spellSpark().root; sp.position.set(0.4, 1.1, 0.45); sp.material.opacity = 0.6 + 0.3 * Math.sin(t * 8); const R = spellRefs().set.refs.rings; R.forEach((m, i) => m.scale.setScalar(1 + 0.25 * Math.sin(t * 1.5 + i))); },
    cast: [nedB(0, 0.4, t => ({ ...life(t, 911), pose: poseAt(t, [[0, 'rest'], [0.5, 'finger']]), brow: at(t, [[0, 'worried'], [1.2, 'raised']]), mouth: 'o', look: [0.5, 0.4], tilt: 0.05 + tilt(t, 0.02) }))] },
  'ch9-021': { set: 'nedRoom', cam: C([0.6, 1.42, 1.95], [0.6, 1.42, 0], 0.12), fx(t) { const sp = roomSpark().root; sp.position.set(0.98, 1.12, 0.05); sp.material.opacity = 0.6 + 0.3 * Math.sin(t * 7); },
    cast: [nedB(0.6, 0, t => ({ ...life(t, 912), pose: POSES.finger, brow: 'raised', mouth: at(t, [[0, 'flat'], [1.4, 'o']]), look: [0.55, 0.45], tilt: 0.06 + tilt(t, 0.015) }))] },
  // ---- clue 3 FOR: something's missing ----
  'ch9-022': { set: 'nedRoom', cam: onCard(3), fx() { board().set(3, 0, 3); } },
  'ch9-023': { set: 'nedRoom', cam: C([0.6, 1.3, 2.3], [0.6, 1.25, 0], 0.08), cast: [nedB(0.6, 0, t => ({ ...life(t, 913), pose: poseAt(t, [[0, 'rest'], [0.3, CHEST]]), brow: 'worried', mouth: 'frown', look: [-0.2, 0.3], tilt: -0.04 + tilt(t, 0.015) }))] },
  'ch9-023b': { set: 'nedRoom', cam: C([0.6, 1.33, 1.9], [0.6, 1.3, 0], 0.08), cast: [nedB(0.6, 0, t => ({ ...life(t + 2, 913), pose: POSES.rest, brow: 'sad', mouth: 'frown', look: [0.1, 0.4], tilt: -0.05 + tilt(t, 0.015) }))] },
  // ---- AGAINST: the board flips ----
  'ch9-024': { set: 'nedRoom', cam: C([BD.x, BD.y, BD.z + (V ? 4.2 : 2.5)], [BD.x, BD.y, BD.z], 0.06, 40), label: { text: 'against', world: [BD.x, BD.y + 0.52, BD.z], side: 'right', from: 0.95 }, fx(t) { board().set(3, 0, 0, sm((t - 0.2) / 0.6)); } },
  'ch9-025': { set: 'hallway', cam: V ? C([0, 1.43, 1.9], [0, 1.4, 0], 0.0) : C([0, 1.15, 1.4], [0, 1.05, -1], 0.0, 40), fx(t) { const g = hallGlow().root; g.position.set(...(V ? [0.28, 1.2, 0.08] : [0, 1.1, -0.95])); g.material.opacity = 0.6; }, label: V ? { text: 'against #1', at: 'ned', side: 'right', from: 0.3, size: 88 } : { text: 'against #1', world: [0, 1.1, -1], side: 'right', from: 0.3 }, cast: SHAKE(true) },
  'ch9-026': { set: 'void', cam: VCAM, fx(t) { const { P: G } = gfx(); const [x, y] = vpos(0, 1.45, 0, 1.45); place(G.door, x, y, (V ? 0.95 : 1) * pop(t / 0.3)); const gr = t > 1.6; G.door.userData.draw(gr ? 'g' : 'r', (k, W, H) => drawDoor(k, W, H, gr)); } },
  'ch9-027': { set: 'hallway', cam: C([0.0, 1.43, 1.9], [0.0, 1.4, 0], 0.07), label: { text: 'do i know you?', at: 'ned', side: 'right', from: 0.5, size: 88 },
    cast: [nedB(0, 0, t => ({ ...life(t, 914), pose: poseAt(t, [[0, 'rest'], [0.6, 'chin']]), brow: 'angry', browAmt: 0.6, lid: 0.35, mouth: 'flat', look: [-0.75, 0], tilt: -0.06 + tilt(t, 0.02) }))] },
  // ---- clue 5 AGAINST: the spell at full power ----
  'ch9-028': { set: 'spell', cam: C([0, 2.0, 8.5], [0, 1.4, -1], 0.08, 42), fx(t) { spellRefs().set.refs.rings.forEach((m, i) => m.scale.setScalar(1.35 + 0.1 * Math.sin(t * 2 + i))); } },
  'ch9-029': { set: 'spell', cam: C([1.6, 2.3, 1.6], [1.4, 2.1, -1.2], 0.1, 40), fx(t) { spellRefs().set.refs.rings.forEach((m, i) => m.scale.setScalar(1.35 + 0.1 * Math.sin(t * 2 + i))); } },
  'ch9-030': { set: 'rooftop', cam: C([2.2, 1.5, 3.0], [0.0, 2.6, -12], 0.04, 42), fx(t) { snow().fall(t + 3); }, cast: [card(PE, 'peterBk', 0.6, -3.6, 'full', 0.6, t => ({ ...life(t, 915), back: true, pose: POSES.rest }))] },
  'ch9-031': { set: 'void', cam: VCAM, fx(t) { const { P: G } = gfx(); const [x, y] = vpos(0, 1.5, 0, 1.45); place(G.sac, x, y, V ? 0.95 : 1); const u = clamp((t - 0.35) / 0.6), c = clamp((t - 1.3) / 0.45);
    G.sac.userData.draw(`${u.toFixed(2)}|${c.toFixed(2)}`, (k, W, H) => drawSac(k, W, H, u, c)); } },
  // ---- clue 6 AGAINST: the tracker is for fans ----
  'ch9-032': { set: 'nedRoom', cam: onCard(3), fx() { board().set(3, 3, 3, 1); } },
  'ch9-032b': { set: 'nedRoom', cam: V ? onCard(3, 0.85, 0.12, -0.04) : onCard(3, 0.7, 0.1, -0.04), fx() { board().set(3, 3, 3, 1); } },
  'ch9-033': { ...P.s05, fx: undefined, fx2: 'swing', fxo() { crowd(); billboard(); } },
  'ch9-033b': { ...P.s16b, fxo() { crowd(); billboard(); } },
  'ch9-034': { set: 'canyon', cam: C([0, 2.5, 13], [0, 1.7, 0], 0.1, 40), fx() { crowd(); phones(); } },
  // ---- the verdict ----
  'ch9-035': { set: 'nedRoom', cam: C([0.55, 1.6, 3.7], [0.45, 1.45, -0.9], 0.06, 38), fx() { board().set(3, 3, 0, 1); },
    cast: [ned(-0.3, -0.6, t => ({ ...life(t, 916), pose: POSES.chin, brow: 'worried', mouth: 'flat', look: [0.8, -0.3], tilt: tilt(t, 0.02) }))] },
  'ch9-036': { set: 'nedRoom', cam: C([0.6, 1.45, 2.3], [0.6, 1.42, 0], 0.22), cast: [nedB(0.6, 0, t => ({ ...life(t, 917), pose: POSES.rest, brow: 'neutral', mouth: 'flat', look: [0, 0.05], tilt: tilt(t, 0.01) }))] },
  'ch9-037': { set: 'peterRoom', cam: C([0.6, 1.1, 2.6], [-0.8, 0.05, 0.4], 0.1, 40), fx() { bricks().set.refs.bricks.visible = true; } },
  'ch9-038': { set: 'nedRoom', cam: C([0.3, 1.45, 2.6], [-0.35, 1.25, -0.6], 0.05, 40), cast: [nedB(0.45, 0.3, t => ({ ...life(t, 918), pose: POSES.rest, brow: 'sad', mouth: 'flat', look: [-0.8, 0.2], tilt: -0.05 + tilt(t, 0.015) }))] },
  'ch9-039': { set: 'nedRoom', cam: C([-0.4, 1.3, 0.9], [-1.6, 0.95, -1.3], 0.1, 36), fx(t) { } },
};
// wrap every shot: camFn hides all ch9 props, runs the shot's fx(t), returns the (eased) camera
const ease = (cam, k) => { const e = sm(k); return { p: cam.p.map((x, j) => x + (cam.p2[j] - x) * e), l: cam.l.map((x, j) => x + (cam.l2[j] - x) * e), fov: cam.fov }; };
export const SHOTS = {};
for (const [id, s0] of Object.entries(RAW)) { const d = DUR[id] || 2.5; const { fx, camK, fxo, fx2, ...s } = s0; if (typeof fx === 'string') s.fx = fx; if (fx2) s.fx = fx2;
  SHOTS[id] = { ...s, camFn: k => { resetAll(); const t = k * d; const cp = camK ? camK(k, t) : ease(s.cam, k); if (typeof fx === 'function') fx(t, k, cp); if (fxo) fxo(t); return cp; } }; }
