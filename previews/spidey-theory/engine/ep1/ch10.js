// Episode 1 · CHAPTER 10 "the guy in the chair" (ids = episode1/shotlist.md ch10-001…031). Same contract as engine/ep1/coldopen.js.
// Graphic beats (chapter card, erased tag, sticky note, memory cards, end card) and small FX (tracker dot, earpiece blink, sparks,
// lola's-home portal, dimmed room) are our own paper/glow props, added to the set scenes by a per-frame hook (camFn) of each shot:
// camFn(k) interpolates the camera exactly like the player's default and switches this section's props on/off for the shot.
import { poseAt, POSES, CAST, at } from '../puppet.js';
import { SHOTS as P, C, card, life, tilt, nedSeated } from '../shots.js';
import { THREE, box, cyl, glowSprite } from '../world.js';
export { REG, U } from '../shots.js';
const NE = CAST.ned, ND = CAST.nedDesk, SP = CAST.spidey, PE = CAST.peter;
const Q = new URLSearchParams(location.search), V = Q.has('vertical');
const TLX = await (await fetch(`${Q.get('build') || 'build/ep1/ch10'}/tl.json`)).json();
const SPAN = Object.fromEntries(TLX.shots.map(s => [s.id, [s.start, s.end]]));
const sm = k => k * k * (3 - 2 * k), ease = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3), cl = k => Math.min(1, Math.max(0, k));
const pop = k => { k = cl(k); return k <= 0 ? 0.001 : 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2); };
const CREAM = '#fbf0d8', LIP = '#e8d6b0', INK = '#3a1a12', RED = '#d22a36', RIVET = '#c8322e';

// ---------------- our paper props ----------------
function canvasMesh(w, h, px, draw) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const k = c.getContext('2d'); draw(k, c.width, c.height);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }));
  m.renderOrder = 5; return m;
}
function tagDraw(lines, { sub = null, size = 1, red = 1 } = {}) {   // cream rounded tag, red rivet, lowercase Lilita (as the pilot's labels)
  return (k, W, H) => { const r = H * 0.2, pad = H * 0.06; k.fillStyle = 'rgba(30,12,6,.28)'; k.beginPath(); k.roundRect(pad + 8, pad + 14, W - 2 * pad, H - 2 * pad, r); k.fill();
    k.fillStyle = CREAM; k.beginPath(); k.roundRect(pad, pad, W - 2 * pad, H - 2 * pad, r); k.fill();
    k.fillStyle = LIP; k.beginPath(); k.roundRect(pad, H - pad - H * 0.1, W - 2 * pad, H * 0.1, [0, 0, r, r]); k.fill();
    k.fillStyle = RIVET; k.beginPath(); k.arc(pad + H * 0.16, pad + H * 0.16, H * 0.05, 0, 7); k.fill();
    k.textAlign = 'center'; k.textBaseline = 'middle'; const n = lines.length + (sub ? 0.6 : 0); let y = H / 2 - (n - 1) * H * 0.2 * size - H * 0.03;
    if (sub) { k.fillStyle = RED; k.font = `${H * 0.17 * size}px Lilita`; k.fillText(sub, W / 2, y); y += H * 0.3 * size; }
    lines.forEach((l, i) => { k.fillStyle = i === red ? RED : INK; let fs = H * 0.27 * size; k.font = `${fs}px Lilita`; while (k.measureText(l).width > W * 0.84) { fs *= 0.94; k.font = `${fs}px Lilita`; } k.fillText(l, W / 2, y); y += H * 0.4 * size; }); };
}
function gamingChair() { const ch = new THREE.Group(); cyl(ch, '#2a2a32', 0.35, 0.35, 0.05, 0, 0.05, 0, 5); cyl(ch, '#2a2a32', 0.04, 0.04, 0.4, 0, 0.05, 0, 6); box(ch, '#3f7fb8', 0.6, 0.12, 0.6, 0, 0.45, 0); box(ch, '#3f7fb8', 0.6, 0.9, 0.12, 0, 0.55, -0.28); box(ch, '#e2a63a', 0.62, 0.08, 0.13, 0, 1.2, -0.28); for (const sx of [-0.33, 0.33]) box(ch, '#2a2a32', 0.06, 0.06, 0.4, sx, 0.75, -0.05);
  const hs = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 5, 12, Math.PI), new THREE.MeshLambertMaterial({ color: '#2a2a32' })); hs.position.set(0, 1.42, -0.28); ch.add(hs); return ch; }
function portalFx(r = 0.75) {   // a ring of orange sparks with a glowing rim (generic magic; same look as the pilot portal)
  const g = new THREE.Group(), N = 150, pos = new Float32Array(N * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffa63a', size: 0.06, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
  g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 6, 48), new THREE.MeshBasicMaterial({ color: '#ffcf6a', fog: false })));
  const inner = new THREE.Mesh(new THREE.CircleGeometry(r * 0.98, 40), new THREE.MeshBasicMaterial({ color: '#3a5a9a', transparent: true, opacity: 0.55, fog: false })); g.add(inner);
  g.add(glowSprite('#ff9a2a', r * 3.4, 0.6)); const pl = new THREE.PointLight('#ffa63a', 3, 5, 1.5); g.add(pl);
  g.userData.tick = t => { for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + t * 2.2 + Math.sin(i * 7.1) * 0.05, rr = r * (1 + 0.06 * Math.sin(i * 3.3 + t * 9)), u = ((i * 0.37 + t * 1.6) % 1); pos[i * 3] = Math.cos(a) * rr + Math.cos(a) * u * 0.12; pos[i * 3 + 1] = Math.sin(a) * rr + Math.sin(a) * u * 0.12 - u * u * 0.15; pos[i * 3 + 2] = 0; } geo.attributes.position.needsUpdate = true; };
  return g; }
function memCard(front, i) {   // a memory card: face = a little drawing + word; back = red with a "?"
  const g = new THREE.Group(), w = 0.9, h = 1.2;
  const f = canvasMesh(w, h, 300, (k, W, H) => { k.fillStyle = CREAM; k.beginPath(); k.roundRect(6, 6, W - 12, H - 12, 26); k.fill(); k.strokeStyle = '#c8b48a'; k.lineWidth = 6; k.stroke(); k.save(); k.translate(W / 2, H * 0.4); front.icon(k); k.restore();
    k.fillStyle = INK; k.textAlign = 'center'; let fs = 44; k.font = `${fs}px Lilita`; while (k.measureText(front.word).width > W * 0.86) { fs -= 2; k.font = `${fs}px Lilita`; } k.fillText(front.word, W / 2, H * 0.84); });
  f.material.side = THREE.FrontSide; g.add(f);
  const b = canvasMesh(w, h, 300, (k, W, H) => { k.fillStyle = RED; k.beginPath(); k.roundRect(6, 6, W - 12, H - 12, 26); k.fill(); k.strokeStyle = CREAM; k.lineWidth = 8; k.beginPath(); k.roundRect(26, 26, W - 52, H - 52, 18); k.stroke(); k.fillStyle = CREAM; k.font = '150px Lilita'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('?', W / 2, H / 2 + 6); });
  b.material.side = THREE.FrontSide; b.rotation.y = Math.PI; g.add(b); return g; }
const ICONS = [
  { word: 'the name', icon: k => { k.fillStyle = '#fff'; k.strokeStyle = INK; k.lineWidth = 6; k.beginPath(); k.roundRect(-100, -60, 200, 120, 14); k.fill(); k.stroke(); k.fillStyle = RED; k.fillRect(-100, -60, 200, 38); k.fillStyle = INK; k.font = '30px Lilita'; k.textAlign = 'center'; k.fillText('hello, my name is', 0, -32); k.fillText('p _ _ _ _', 0, 34); } },
  { word: 'the face', icon: k => { k.fillStyle = '#e8b890'; k.beginPath(); k.arc(0, 0, 80, 0, 7); k.fill(); k.fillStyle = '#4a2a1a'; k.beginPath(); k.arc(0, -40, 82, Math.PI * 1.05, Math.PI * 1.95); k.fill(); k.fillStyle = INK; k.beginPath(); k.arc(-28, 4, 9, 0, 7); k.arc(28, 4, 9, 0, 7); k.fill(); k.lineWidth = 6; k.strokeStyle = INK; k.beginPath(); k.arc(0, 22, 26, 0.2, Math.PI - 0.2); k.stroke(); } },
  { word: 'space station', icon: k => { k.fillStyle = '#9aa0a8'; k.beginPath(); k.arc(0, 0, 78, 0, 7); k.fill(); for (let i = 0; i < 14; i++) { k.fillStyle = i % 2 ? '#8a9098' : '#b8bec6'; k.fillRect(Math.cos(i * 2.4) * 50 - 12, Math.sin(i * 1.7) * 50 - 8, 24, 16); } k.fillStyle = '#6a7078'; k.beginPath(); k.arc(28, -26, 18, 0, 7); k.fill(); } },
  { word: 'europe', icon: k => { const C2 = ['#e8a87a', '#f2d08a', '#d8806a', '#a8c8b8']; for (let i = 0; i < 4; i++) { const x = -96 + i * 48, h = 90 + (i % 2) * 30; k.fillStyle = C2[i]; k.fillRect(x, 70 - h, 46, h); k.fillStyle = '#a84a32'; k.beginPath(); k.moveTo(x - 2, 70 - h); k.lineTo(x + 23, 50 - h); k.lineTo(x + 48, 70 - h); k.fill(); k.fillStyle = '#ffe2a0'; k.fillRect(x + 14, 90 - h, 16, 18); } k.fillStyle = '#3a7a8a'; k.fillRect(-100, 70, 200, 22); } },
  { word: 'the portals', icon: k => { k.strokeStyle = '#ffa63a'; k.lineWidth = 12; k.beginPath(); k.arc(0, 0, 72, 0, 7); k.stroke(); k.fillStyle = 'rgba(58,90,154,.6)'; k.beginPath(); k.arc(0, 0, 64, 0, 7); k.fill(); k.fillStyle = '#ffcf6a'; for (let i = 0; i < 16; i++) { const a = i / 16 * 7; k.beginPath(); k.arc(Math.cos(a) * 84, Math.sin(a) * 84, 5, 0, 7); k.fill(); } } },
];
const FLIP_AT = [56.62, 57.02, 57.12, 57.2, 57.27];   // "He forgot the name, the face…": cards flip face-down one by one (all down before the cut at 57.34)

let PROPS = null;
function props() {
  if (PROPS) return PROPS; const S = window.__internals.sets; const P2 = {};
  const add = (setName, obj) => { S[setName].scene.add(obj); obj.visible = false; return obj; };
  // void stage props
  P2.chap = add('void', canvasMesh(V ? 2.1 : 3.4, V ? 1.1 : 1.15, 1024, tagDraw(V ? ['the guy', 'in the chair'] : ['the guy in the chair'], { sub: 'chapter 10', red: V ? 1 : -1, size: V ? 0.86 : 1 })));
  P2.chair = add('void', gamingChair());
  P2.friend = add('void', canvasMesh(2.3, 0.8, 800, tagDraw(['friendship'], { red: -1 })));
  P2.erase = add('void', canvasMesh(2.3, 0.8, 800, (k, W, H) => { k.strokeStyle = RED; k.lineWidth = 22; k.lineCap = 'round'; k.beginPath(); k.moveTo(W * 0.1, H * 0.62); k.lineTo(W * 0.9, H * 0.38); k.stroke(); }));
  P2.crumbs = add('void', new THREE.Group()); for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.04), new THREE.MeshBasicMaterial({ color: i % 3 ? '#f2a0a8' : '#e8d6b0', toneMapped: false, side: THREE.DoubleSide })); P2.crumbs.add(m); }
  P2.job = add('void', canvasMesh(2.0, 0.8, 800, tagDraw(['the job'], { red: 0 })));
  P2.note = add('void', canvasMesh(1.3, 1.3, 512, (k, W, H) => { k.fillStyle = 'rgba(40,20,0,.25)'; k.fillRect(26, 34, W - 40, H - 40); k.fillStyle = '#ffe36a'; k.fillRect(14, 18, W - 40, H - 40); k.fillStyle = '#f2d04a'; k.fillRect(14, H - 70, W - 40, 48);
    k.fillStyle = 'rgba(255,255,255,.55)'; k.save(); k.translate(W / 2 - 6, 26); k.rotate(-0.05); k.fillRect(-80, -20, 160, 42); k.restore();
    k.fillStyle = INK; k.font = '96px Lilita'; k.textAlign = 'center'; k.save(); k.translate(W / 2 - 6, H / 2); k.rotate(-0.04); k.fillText('remember', 0, -30); k.fillText('this', 0, 70); k.restore();
    k.strokeStyle = RED; k.lineWidth = 9; k.lineCap = 'round'; k.beginPath(); k.moveTo(W * 0.3, H * 0.72); k.quadraticCurveTo(W / 2, H * 0.78, W * 0.7, H * 0.7); k.stroke(); }));
  P2.cards = add('void', new THREE.Group()); ICONS.forEach((ic, i) => P2.cards.add(memCard(ic, i)));
  P2.title = add('void', canvasMesh(V ? 2.2 : 3.6, V ? 1.3 : 1.15, 1024, tagDraw(V ? ['the entire history', 'of ned leeds'] : ['the entire history of ned leeds'], { sub: 'episode 1', red: V ? 1 : -1, size: V ? 0.78 : 1 })));
  P2.sub = add('void', canvasMesh(1.5, 0.42, 512, (k, W, H) => { k.fillStyle = 'rgba(30,12,6,.3)'; k.beginPath(); k.roundRect(12, 16, W - 18, H - 22, H * 0.4); k.fill(); k.fillStyle = RED; k.beginPath(); k.roundRect(4, 4, W - 18, H - 22, H * 0.4); k.fill();
    k.fillStyle = CREAM; k.beginPath(); k.moveTo(52, 34); k.lineTo(52, H - 52); k.lineTo(92, (H - 18) / 2 + 2); k.closePath(); k.fill(); k.font = `${H * 0.42}px Lilita`; k.textBaseline = 'middle'; k.fillText('subscribe', 118, (H - 18) / 2 + 4); }));
  // nedRoom: moving tracker dot on the app screen, spark for the sling-ring twirl, light dimmer
  P2.dot = add('nedRoom', new THREE.Group()); { const d = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), new THREE.MeshBasicMaterial({ color: '#ff4a4a', toneMapped: false, fog: false })); P2.dot.add(d); const rg = new THREE.Mesh(new THREE.RingGeometry(0.045, 0.058, 24), new THREE.MeshBasicMaterial({ color: '#ff4a4a', transparent: true, toneMapped: false, fog: false })); P2.dot.add(rg); P2.dot.userData.ring = rg; const gs = glowSprite('#ff5a4a', 0.22, 0.7); P2.dot.add(gs); }
  P2.spark = add('nedRoom', new THREE.Group()); { P2.spark.add(glowSprite('#ffa63a', 0.5, 0.9)); P2.spark.add(glowSprite('#fff0c0', 0.12, 1.0)); const pl = new THREE.PointLight('#ffa63a', 1.2, 2.5, 1.6); P2.spark.add(pl); }
  P2.nedLights = []; S.nedRoom.scene.traverse(o => { if (o.isLight) P2.nedLights.push([o, o.intensity]); });
  // rooftop: Spidey's earpiece blink
  P2.ear = add('rooftop', new THREE.Group()); { P2.ear.add(glowSprite('#7ad8ff', 0.3, 0.9)); P2.ear.add(glowSprite('#ffffff', 0.08, 1.0)); }
  // lola's home: the sling-ring portal
  P2.portal = add('lolaHome', portalFx(0.75)); P2.portal.position.copy(S.lolaHome.refs.portalAt);
  // peter's room: the brick floor for the flashbacks
  P2.bricks = S.peterRoom.refs.bricks;
  return (PROPS = P2);
}
const ALL = ['chap', 'chair', 'friend', 'erase', 'crumbs', 'job', 'note', 'cards', 'title', 'sub', 'dot', 'spark', 'ear', 'portal'];
let NOW = 0;
// shot wrapper: default camera interpolation + this shot's props
function S(id, sh, fx) {
  const cam = sh.cam; return { ...sh, camFn: k => { const [a, b] = SPAN[id] || [0, 1]; const t = k * (b - a); NOW = t; const p = props(); for (const n of ALL) p[n].visible = false;
    p.bricks.visible = !!sh.bricks; const dim = sh.dim || 1; for (const [l, i0] of p.nedLights) l.intensity = i0 * dim;
    if (fx) fx(p, t, a + t); const e = sm(k); return { p: cam.p.map((x, j) => x + (cam.p2[j] - x) * e), l: cam.l.map((x, j) => x + (cam.l2[j] - x) * e), fov: cam.fov }; } };
}
const VC = (h, v) => (V ? v : h);   // per-format value (16:9, 9:16)

// ---------------- shots ----------------
const nedBust = (seed, st, spec = NE, key = 'nedB') => card(spec, key, 0.6, 0, 'bust', 1.6, t => ({ ...life(t, seed), ...st(t) }));
const SH = {};
// 001 chapter card: the empty gaming chair spins into frame; Ned presents it
SH['ch10-001'] = S('ch10-001', { set: 'void', cam: C(VC([0, 1.55, 5.6], [0, 1.5, 7.4]), VC([0, 1.35, 0], [0, 1.45, 0]), 0.06, 40),
  cast: [card(NE, 'ned', VC(1.9, 0.55), -0.6, 'full', 0.75, t => ({ ...life(t, 101), pose: poseAt(t, [[0, 'rest'], [0.35, 'present']]), brow: 'raised', mouth: 'smile', look: [-0.6, 0], flip: true }))] },
  (p, t) => { p.chap.visible = true; p.chap.position.set(VC(-0.2, 0), VC(2.55, 2.45), 0.2); p.chap.scale.setScalar(pop(t / 0.35)); p.chap.rotation.z = VC(0.03, 0.02);
    p.chair.visible = true; const kk = V ? 1 : ease(t / 1.1); p.chair.position.set(VC(-1.5 + (1 - kk) * -3.5, -0.55 + (1 - kk) * -2.2), 0, -0.4); p.chair.rotation.y = 0.5 + (1 - kk) * 9 + Math.sin(t * 2) * 0.05; });
// 002 Ned at the window, city lights (back view)
SH['ch10-002'] = { set: 'nedRoom', cam: C([0.3, 1.6, 1.6], [1.6, 1.75, -2.9], 0.07, 42),
  cast: [card(NE, 'nedBk', 1.5, -1.9, 'full', 0.8, t => ({ ...life(t, 102), back: true, pose: POSES.hold }))] };
// 003 coffee shop, an ordinary day: Ned sipping (cup hand at the chin)
SH['ch10-003'] = { set: 'coffeeShop', cam: C([0.4, 1.5, 3.4], [1.9, 1.2, -0.2], 0.06, 40),
  cast: [card(NE, 'ned', 1.75, -0.05, 'full', 0.85, t => ({ ...life(t, 103), pose: poseAt(t, [[0, 'rest'], [0.4, 'chin']]), brow: 'neutral', mouth: at(t, [[0, 'flat'], [1.4, 'smile']]), look: [-0.5, 0.1], flip: true, tilt: tilt(t, 0.02) }))] };
// 004 sits down, headset on (medium, the tracker app up)
SH['ch10-004'] = { ...P.s16a, cam: C([-0.3, 1.38, 1.25], [-1.6, 1.3, -1.2], 0.06, 38), cast: [nedSeated('nedSeat', t => ({ ...life(t, 104), pose: poseAt(t, [[0, 'rest'], [0.5, 'present']]), brow: 'neutral', mouth: 'flat', look: [-0.6, -0.1], tilt: -0.03 }))] };
// 005 insert: the tracker dot moves across the map
SH['ch10-005'] = S('ch10-005', { ...P.s15 }, (p, t) => { p.dot.visible = true; const u = t / 2.0; p.dot.position.set(-2.2 - 0.42 + u * 0.7, 1.75 - 0.1 + Math.sin(u * 5) * 0.06, -2.715); p.dot.userData.ring.scale.setScalar(1 + (t * 1.5 % 1) * 1.6); p.dot.userData.ring.material.opacity = 1 - (t * 1.5 % 1); });
// 006 leans in, focused (close)
SH['ch10-006'] = { ...P.s23b, cam: C([-0.55, 1.38, 0.95], [-1.6, 1.32, -1.2], 0.06, 36), cast: [nedSeated('nedSeat', t => ({ ...life(t, 106), pose: POSES.hold, brow: 'worried', mouth: 'flat', look: [-0.7, 0.05], lean: 0.05, tilt: -0.05 }))] };
// 007/008 shrugs at nobody, keeps typing
const shrug7 = seed => t => ({ ...life(t, seed), pose: poseAt(t, [[0, 'hold'], [0.6, 'shrug'], [1.7, 'hold']]), brow: at(t, [[0, 'neutral'], [0.6, 'raised']]), mouth: at(t, [[0, 'flat'], [0.6, 'smile']]), look: at(t, [[0, [-0.7, 0]], [0.6, [0.5, -0.1]], [1.7, [-0.7, 0.05]]]), tilt: 0.04 + tilt(t, 0.02) });
SH['ch10-007'] = { set: 'nedRoom', fx: 'app', cam: C([-0.2, 1.4, 1.9], [-1.6, 1.1, -1.2], 0.06, 38), cast: [nedSeated('nedSeat', shrug7(107))] };
SH['ch10-008'] = { set: 'nedRoom', fx: 'app', cam: C([-0.5, 1.38, 1.0], [-1.6, 1.32, -1.2], 0.08, 36), cast: [nedSeated('nedSeat', t => shrug7(108)(t + 0.3))] };
// 009 wide: alone at the desk, the room dark — label "guy in the chair"
SH['ch10-009'] = S('ch10-009', { set: 'nedRoom', fx: 'app', dim: 0.45, cam: C([1.2, 1.9, 3.2], [-1.4, 1.1, -1.4], 0.05, 44),
  cast: [nedSeated('nedSeat', t => ({ ...life(t, 109), pose: POSES.hold, brow: 'neutral', mouth: 'flat', look: [-0.7, 0], tilt: -0.03 }))], label: { text: 'guy in the chair', at: 'nedSeat', side: 'right', from: 0.35 } });
// 010 Spidey alone on the roof, a little earpiece light blinking
SH['ch10-010'] = S('ch10-010', { ...P.s10a, cast: [card(SP, 'spideyBk', 0.6, -3.6, 'full', 0.6, t => ({ ...life(t, 110), back: true, pose: POSES.rest }))] },
  (p, t) => { p.ear.visible = true; p.ear.position.set(0.6 + 0.21, 2.05, -3.5); const b = (t % 0.9) < 0.3; p.ear.scale.setScalar(b ? 1 : 0.35); });
// 011 slow push-in, soft grin (headset on)
SH['ch10-011'] = { set: 'nedRoom', fx: 'app', cam: C([0.6, 1.5, 2.55], [0.6, 1.47, 0], 0.14), cast: [nedBust(111, t => ({ pose: POSES.rest, brow: at(t, [[0, 'neutral'], [0.9, 'raised']]), mouth: at(t, [[0, 'flat'], [0.9, 'smile']]), look: [0.2, 0.05], tilt: 0.04 + tilt(t, 0.02) }), ND, 'nedB')] };
// 012 graphic: "friendship" is erased, "the job" stays
SH['ch10-012'] = S('ch10-012', { set: 'void', cam: C([0, 1.5, VC(5.0, 7.0)], [0, 1.45, 0], 0.05, 40) }, (p, t) => {
  const fx = VC(-1.35, 0), fy = VC(1.5, 2.1), jx = VC(1.4 - 1.4 * ease((t - 1.5) / 0.6), 0), jy = VC(1.5, 0.95);
  const er = cl((t - 0.25) / 0.55), gone = cl((t - 0.9) / 0.4);
  p.friend.visible = gone < 1; p.friend.position.set(fx, fy, 0); p.friend.rotation.z = 0.04; p.friend.scale.setScalar(pop(t / 0.25) * (1 - 0.3 * gone)); p.friend.material.opacity = 1 - gone;
  p.erase.visible = er > 0 && gone < 1; p.erase.position.set(fx, fy, 0.02); p.erase.rotation.z = 0.04; p.erase.scale.set(Math.max(0.001, er), 1, 1); p.erase.position.x = fx - 1.15 * (1 - er); p.erase.material.opacity = 1 - gone;
  p.crumbs.visible = gone > 0; p.crumbs.children.forEach((m, i) => { const a = i * 2.39, sp = 0.4 + (i % 5) * 0.12; m.position.set(fx + Math.cos(a) * sp * gone * 1.4, fy + Math.sin(a) * sp * gone - gone * gone * 0.9, 0.05); m.rotation.z = a + t * 4; m.material.opacity = 1 - gone; m.material.transparent = true; });
  const jk = (t - 1.3) / 0.3; p.job.visible = jk > 0; p.job.position.set(jx, jy, 0); p.job.rotation.z = -0.04; p.job.scale.setScalar(pop(jk) * 1.35); });
// 013 flashback: the bricks on the floor, Peter and Ned laughing (sitting on the floor)
const floorSit = (spec, key, x, z, seed, look, flip) => card(spec, key, x, z, 'seated', 0.9, t => ({ ...life(t, seed), pose: poseAt(t, [[0, 'hold'], [0.5 + seed % 3 * 0.2, 'palms'], [1.6, 'hold']]), brow: 'raised', mouth: 'grin', look, flip, tilt: Math.sin(t * 7 + seed) * 0.05 * cl(t - 0.4) }), { y: -0.56 });
SH['ch10-013'] = { set: 'peterRoom', bricks: true, cam: C([-0.6, 1.25, 3.4], [-0.75, 0.6, 0.4], 0.07, 40), cast: [floorSit(PE, 'peterF', -1.35, 0.5, 113, [0.6, 0.1], false), floorSit(NE, 'ned', -0.1, 0.5, 114, [-0.6, 0.1], true)], label: { text: 'flashback', world: [-0.75, 0.15, 0.9], side: 'right', from: 0.3, size: 90 } };
// 014 flashback: elevator, fist pump (thumbs-up stand-in; no hand sign that could misread)
SH['ch10-014'] = { set: 'monumentElevator', cam: C([0.1, 1.42, 1.75], [0.0, 1.4, -0.3], 0.07, 40), cast: [card(NE, 'nedB', 0.0, -0.3, 'bust', 1.6, t => ({ ...life(t, 115), pose: poseAt(t, [[0, 'rest'], [0.3, 'fist']]), brow: 'raised', mouth: 'grin', look: [0.3, 0], tilt: tilt(t, 0.03) }))] };
// 015 flashback: computer lab, headset on
SH['ch10-015'] = { set: 'computerLab', cam: C([-0.3, 1.42, 0.6], [-0.6, 1.35, -1.4], 0.07, 40), cast: [card(ND, 'nedB', -0.6, -1.3, 'bust', 1.6, t => ({ ...life(t, 116), pose: poseAt(t, [[0, 'rest'], [0.5, 'present']]), brow: 'neutral', mouth: 'smile', look: [0.5, 0], tilt: tilt(t, 0.03) }))] };
// 016 flashback: lola's living room, the portal
SH['ch10-016'] = S('ch10-016', { set: 'lolaHome', cam: C([2.0, 1.55, 3.0], [0.6, 1.25, -0.6], 0.06, 44), cast: [card(NE, 'ned', 1.25, 0.1, 'full', 0.8, t => ({ ...life(t, 117), pose: poseAt(t, [[0, 'present'], [0.9, 'recoil']]), brow: at(t, [[0, 'raised'], [0.9, 'shock']]), mouth: at(t, [[0, 'grin'], [0.9, 'o']]), look: [-0.8, -0.2], flip: true }))] },
  (p, t) => { p.portal.visible = true; p.portal.scale.setScalar(Math.max(0.01, Math.min(1, t / 0.4))); p.portal.userData.tick(t); });
// 017 roof close-up: an earpiece crackles, Spidey looks up
SH['ch10-017'] = S('ch10-017', { set: 'rooftop', cam: C([0.45, 1.32, 2.0], [0.1, 1.5, 0], 0.07, 36), cast: [card(SP, 'spideyB', 0.1, 0, 'bust', 1.7, t => ({ ...life(t, 118), pose: POSES.rest, brow: at(t, [[0, 'neutral'], [0.7, 'raised']]), look: at(t, [[0, [0, 0.3]], [0.7, [0.3, -0.5]]]), tilt: at(t, [[0, 0.02], [0.7, -0.07]]), turn: 0.1 }))] },
  (p, t) => { p.ear.visible = true; p.ear.position.set(0.1 + 0.5, 1.85, 0.05); const b = (t % 0.5) < 0.22 || (t > 0.5 && t < 0.9); p.ear.scale.setScalar(b ? 1.4 : 0.4); });
// 018/019 flashback tint: the floor of bricks, both laughing (high angle, then push-in)
SH['ch10-018'] = { set: 'peterRoom', bricks: true, cam: C([-0.7, 3.2, 2.6], [-0.75, 0.4, 0.3], 0.07, 42), cast: [floorSit(PE, 'peterF', -1.35, 0.5, 119, [0.6, -0.2], false), floorSit(NE, 'ned', -0.1, 0.5, 120, [-0.6, -0.2], true)], label: { text: 'chapter 1', world: [-0.75, 0.2, 1.0], side: 'right', from: 0.3, size: 90 } };
SH['ch10-019'] = { set: 'peterRoom', bricks: true, cam: C([-0.55, 1.3, 2.9], [-0.7, 0.75, 0.5], 0.09, 40), cast: [floorSit(PE, 'peterF', -1.35, 0.5, 121, [0.6, 0.1], false), floorSit(NE, 'ned', -0.1, 0.5, 122, [-0.6, 0.1], true)] };
// 020/021 graphic: the "remember this" sticky note flutters back in; then the prop close-up
const noteFx = (p, t, fall) => { p.note.visible = true; const k = fall ? ease(t / 1.4) : 1; p.note.position.set(Math.sin(t * 2.2) * 0.35 * (1 - k), 1.5 + (1 - k) * 2.6, 0.1); p.note.rotation.set(0, Math.sin(t * 2.6) * 0.5 * (1 - k), -0.06 + Math.sin(t * 3.1) * 0.35 * (1 - k) + Math.sin(t * 1.3) * 0.02); };
SH['ch10-020'] = S('ch10-020', { set: 'void', cam: C([0, 1.55, VC(4.6, 5.6)], [0, 1.5, 0], 0.05, 40) }, (p, t) => noteFx(p, t, true));
SH['ch10-021'] = S('ch10-021', { set: 'void', cam: C([0.15, 1.52, VC(2.6, 3.0)], [0, 1.48, 0], 0.1, 40) }, (p, t) => noteFx(p, t + 3, false));
// 022 close-up, same angle as the cold open
SH['ch10-022'] = { set: 'nedRoom', cam: C([0.6, 1.5, 2.45], [0.6, 1.47, 0], 0.1), cast: [nedBust(122, t => ({ pose: poseAt(t, [[0, 'rest'], [1.2, 'chin']]), brow: at(t, [[0, 'neutral'], [1.2, 'worried']]), mouth: 'flat', look: at(t, [[0, [0, 0]], [1.2, [0.6, -0.3]]]), tilt: -0.03 + tilt(t, 0.02) }))] };
// 023/023b graphic: memory cards flip face-down one by one
const cardsFx = (p, t, T) => { p.cards.visible = true; p.cards.children.forEach((c, i) => { const n = 5, x = V ? (i < 3 ? (i - 1) * 0.92 : (i - 3.5) * 0.92) : (i - (n - 1) / 2) * 1.12, y = V ? (i < 3 ? 2.85 : 1.6) : 1.5;
  const fk = cl((T - FLIP_AT[i]) / 0.22), inK = cl((T - SPAN['ch10-023'][0] - i * 0.12) / 0.3);
  c.position.set(x, y + Math.sin(T * 1.3 + i) * 0.02 - (1 - ease(inK)) * 0.6, 0); c.scale.setScalar(pop(inK) * (V ? 0.86 : 1)); c.rotation.set(0, fk * Math.PI, (i - 2) * 0.03 + fk * 0.05); }); };
SH['ch10-023'] = S('ch10-023', { set: 'void', cam: C([0, 1.5, VC(5.0, 7.0)], [0, 1.5, 0], 0.05, 40) }, cardsFx);
SH['ch10-023b'] = S('ch10-023b', { set: 'void', cam: C([0, 1.5, VC(4.75, 7.0)], [0, 1.5, 0], 0.04, 40) }, cardsFx);
// 024 insert: the portal in lola's living room
SH['ch10-024'] = S('ch10-024', { set: 'lolaHome', cam: C([1.0, 1.45, 2.2], [0.2, 1.4, -0.9], 0.1, 42) }, (p, t) => { p.portal.visible = true; p.portal.scale.setScalar(1 - 0.12 * cl((t - 1.6) / 0.9)); p.portal.userData.tick(t); });
// 025 taps his chest, not his head
const CHEST = { ua: [0.12, 0.32], fa: [0.08, -2.25], h: ['side', 'open'] };
SH['ch10-025'] = { set: 'nedRoom', cam: C([0.6, 1.5, 2.4], [0.6, 1.47, 0], 0.08), cast: [nedBust(125, t => ({ pose: poseAt(t, [[0, 'rest'], [0.35, CHEST], [0.95, { ...CHEST, fa: [0.08, -2.05] }], [1.15, CHEST], [1.35, { ...CHEST, fa: [0.08, -2.05] }], [1.55, CHEST]]), brow: 'raised', mouth: at(t, [[0, 'flat'], [0.9, 'smile']]), look: [0.1, 0.05], tilt: 0.04 + tilt(t, 0.02) }))] };
// 026 handshake, warm light
SH['ch10-026'] = { set: 'hallway', cam: C([0, 1.2, 2.5], [0, 1.05, -1], 0.07, 40), cast: [
  card(PE, 'peterF', -0.5, -1, 'full', 1.0, t => ({ ...life(t, 126), pose: poseAt(t, [[0, 'rest'], [0.3, 'present']]), brow: 'raised', mouth: 'grin', look: [0.8, 0], turn: 0.25 })),
  card(NE, 'ned', 0.5, -1, 'full', 1.0, t => ({ ...life(t, 127), pose: poseAt(t, [[0, 'rest'], [0.3, 'present']]), brow: 'raised', mouth: 'grin', look: [-0.8, 0], flip: true }))] };
// 027 graphic: Ned leans back into frame, index finger up
SH['ch10-027'] = S('ch10-027', { set: 'void', cam: C([0, 1.45, VC(3.6, 5.0)], [0, 1.35, 0], 0.05, 40),
  cast: [{ ...card(NE, 'ned', 0, 0, 'full', 0.9, t => ({ ...life(t, 128), pose: poseAt(t, [[0, 'rest'], [0.35, 'finger']]), brow: 'raised', mouth: at(t, [[0, 'o'], [0.8, 'smile']]), look: [-0.3, 0], lean: -0.1 * (1 - ease(t / 0.5)), flip: true })), get x() { return VC(0.9, 0.1) + 2.6 * (1 - ease(NOW / 0.45)); } }] });
// 028 twirls his hand absent-mindedly; a tiny spark
const TW = t => ({ ua: [0.12, 0.6 + 0.12 * Math.sin(t * 6)], fa: [0.08, 1.9 + 0.3 * Math.cos(t * 6)], h: ['side', 'open'] });
SH['ch10-028'] = S('ch10-028', { set: 'nedRoom', cam: C([0.6, 1.5, 2.4], [0.6, 1.47, 0], 0.07), cast: [nedBust(129, t => ({ pose: TW(t), brow: 'neutral', mouth: 'flat', look: [0.5, -0.3], tilt: 0.03 }))] },
  (p, t) => { p.spark.visible = t > 0.5; const a = t * 6; p.spark.position.set(0.6 - 0.52 + Math.cos(a) * 0.06, 1.98 + Math.sin(a) * 0.06, 0.05); p.spark.scale.setScalar(0.6 + 0.4 * Math.sin(t * 23) ** 2); });
// 029 insert, slow: a single orange spark drifts onto the empty chair
SH['ch10-029'] = S('ch10-029', { set: 'nedRoom', cam: C([-0.5, 1.3, 0.9], [-1.6, 0.75, -1.3], 0.05, 38) },
  (p, t) => { p.spark.visible = true; const k = ease(t / 2.2); p.spark.position.set(-1.2 - 0.4 * k + Math.sin(t * 2) * 0.08 * (1 - k), 1.6 - 1.05 * k, -0.9 - 0.4 * k); p.spark.scale.setScalar(0.55 + 0.2 * Math.sin(t * 17) ** 2); });
// 030 looks at his hand, then at the camera, grin
SH['ch10-030'] = { set: 'nedRoom', cam: C([0.6, 1.5, 2.4], [0.6, 1.47, 0], 0.08), cast: [nedBust(130, t => ({ pose: poseAt(t, [[0, { ua: [0.12, 0.6], fa: [0.08, 2.0], h: ['side', 'open'] }], [1.0, 'rest']]), brow: at(t, [[0, 'raised'], [1.0, 'smug']]), mouth: at(t, [[0, 'o'], [1.0, 'grin']]), look: at(t, [[0, [-0.6, -0.4]], [1.0, [0, 0]]]), tilt: at(t, [[0, -0.05], [1.0, 0.07]]) }))] };
// 031 end card: episode title + our subscribe button; Ned waves
SH['ch10-031'] = S('ch10-031', { set: 'void', cam: C([0, 1.55, VC(5.6, 7.4)], [0, VC(1.4, 1.45), 0], 0.04, 40),
  cast: [card(NE, 'ned', VC(2.15, 0.6), -0.4, 'full', 0.75, t => ({ ...life(t, 131), pose: poseAt(t, [[0, 'rest'], [0.2, 'wave']]), brow: 'raised', mouth: 'grin', look: [-0.4, 0], flip: true, tilt: tilt(t, 0.04) }))] },
  (p, t) => { p.title.visible = true; p.title.position.set(VC(-0.6, 0), VC(2.0, 2.55), 0.2); p.title.rotation.z = 0.025; p.title.scale.setScalar(pop(t / 0.3));
    p.sub.visible = true; p.sub.position.set(VC(-0.6, -0.55), VC(0.95, 1.35), 0.25); p.sub.scale.setScalar(pop((t - 0.35) / 0.3) * (1 + 0.04 * Math.sin(t * 6))); });

// every shot goes through the wrapper (so props from another shot never leak into it)
export const SHOTS = Object.fromEntries(Object.entries(SH).map(([id, sh]) => [id, sh.camFn ? sh : S(id, sh)]));
