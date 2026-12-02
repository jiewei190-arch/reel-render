// Episode 1 · CHAPTER 2 "the ceiling" — shot file (ids = episode1/shotlist.md rows ch2-001…027), same contract as coldopen.js.
// The player has no 2D overlay hook, so the graphic cards (chapter / film / ×7 / accountant) are our own paper cards and props
// built here on the void stage, and per-shot set tweaks (falling brick ball, scattered bricks, question marks, tear, key, sweat)
// run in each shot's camFn (called once per frame before the puppets are drawn). In 9:16 (?vertical) a tiny anchor card leads the
// cast so the player's auto-reframe keeps the framing authored here (vcam / vfocus).
import { poseAt, POSES, CAST, at } from '../puppet.js';
import { SHOTS as P, C, card, life, tilt } from '../shots.js';
import { THREE, Card } from '../world.js';
// draw hook: a state may carry after(ctx) to paint small extras (tear, sweat) on the puppet's own canvas, in puppet coordinates
if (!Card.prototype.__ch2) { const d0 = Card.prototype.draw; Card.prototype.draw = function (st) { d0.call(this, st); if (st.after) { const c = this.cv.getContext('2d'), [x0, y0] = this.region; c.setTransform(this.res * (st.flip ? -1 : 1), 0, 0, this.res, -x0 * this.res, -y0 * this.res); st.after(c); this.tex.needsUpdate = true; } }; Card.prototype.__ch2 = true; }
export { REG, U } from '../shots.js';

const Q = new URLSearchParams(location.search), V = Q.has('vertical');
const TL = await (await fetch(`${Q.get('build') || 'build'}/tl.json`)).json();
const DUR = Object.fromEntries(TL.shots.map(s => [s.id, s.end - s.start]));
const NE = CAST.ned, SP = CAST.spidey, PE = CAST.peter, MJ = CAST.mj, BE = CAST.betty;
// Peter in the suit with the mask pulled off: the suit body + Peter's own head (our caricature)
const PS = { ...SP, mask: false, skin: PE.skin, hair: PE.hair, hairHi: PE.hairHi, hairStyle: PE.hairStyle, brows: PE.brows, eye: PE.eye };
const R = Math.PI, HIDE = -60;
const sm = k => k * k * (3 - 2 * k), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), pop = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2);
const NOW = { id: '', t: 0, l: [0, 1.4, 0] };
const IX = () => window.__internals;

// ---------- canvas helpers (our tag style: cream rounded card, red rivet, dark-brown lowercase Lilita) ----------
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function tagCard(lines, { w = 1400, h = 600, sizes = [190, 120], colors = ['#3a1a12', '#d22a36'], film = false } = {}) {
  return canvasTex(w, h, (k, W, H) => {
    const r = H * 0.16, m = 30; k.shadowColor = 'rgba(30,14,8,.45)'; k.shadowBlur = 26; k.shadowOffsetY = 12;
    k.fillStyle = '#fbf0d8'; k.beginPath(); k.roundRect(m, m, W - 2 * m, H - 2 * m - 10, r); k.fill(); k.shadowColor = 'transparent';
    k.fillStyle = '#e8d6b0'; k.beginPath(); k.roundRect(m, H - m - 10 - H * 0.1, W - 2 * m, H * 0.1, [0, 0, r, r]); k.fill();
    k.fillStyle = '#c8322e'; k.beginPath(); k.arc(m + 70, m + 70, 22, 0, 7); k.fill();
    if (film) { k.fillStyle = '#3a1a12'; for (const y of [m + 18, H - m - 10 - H * 0.1 - 46]) for (let x = m + 150; x < W - m - 60; x += 70) { k.beginPath(); k.roundRect(x, y, 38, 26, 6); k.fill(); } }
    k.textAlign = 'center'; k.textBaseline = 'middle'; const tot = sizes.reduce((a, b) => a + b * 1.08, 0); let y = (H - H * 0.1) / 2 - tot / 2 + 6;
    lines.forEach((l, i) => { k.font = `${sizes[i]}px Lilita`; k.fillStyle = colors[i]; y += sizes[i] * 0.54; k.fillText(l, W / 2 + 20, y); y += sizes[i] * 0.54; });
  });
}
function planeOf(tex, w, h) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false })); m.renderOrder = 5; return m; }
function spriteOf(tex, s) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false })); m.scale.set(s, s, 1); m.renderOrder = 6; return m; }
const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
function bx(g, c, w, h, d, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(c)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; }
const QTEX = () => canvasTex(256, 256, (k, W, H) => { k.font = '220px Lilita'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineWidth = 22; k.lineJoin = 'round'; k.strokeStyle = '#3a1a12'; k.strokeText('?', W / 2, H / 2 + 10); k.fillStyle = '#ffd21e'; k.fillText('?', W / 2, H / 2 + 10); });
const DROP = (c = '#7ac8ff') => canvasTex(128, 128, (k, W, H) => { k.fillStyle = c; k.strokeStyle = '#1e4a7a'; k.lineWidth = 6; k.beginPath(); k.moveTo(W / 2, 10); k.bezierCurveTo(W / 2 + 46, 70, W / 2 + 40, 118, W / 2, 118); k.bezierCurveTo(W / 2 - 40, 118, W / 2 - 46, 70, W / 2, 10); k.fill(); k.stroke(); k.fillStyle = 'rgba(255,255,255,.8)'; k.beginPath(); k.ellipse(W / 2 - 12, 86, 8, 14, -0.4, 0, 7); k.fill(); });
const KEYTEX = () => canvasTex(256, 128, (k) => { k.fillStyle = '#f2c14e'; k.strokeStyle = '#7a5a1a'; k.lineWidth = 6; k.beginPath(); k.arc(56, 64, 40, 0, 7); k.fill(); k.stroke(); k.fillStyle = '#7a5a1a'; k.beginPath(); k.arc(56, 64, 14, 0, 7); k.fill(); k.fillStyle = '#f2c14e'; k.beginPath(); k.rect(92, 54, 140, 22); k.rect(190, 76, 18, 30); k.rect(214, 76, 18, 22); k.fill(); k.stroke(); });
const BOXTEX = () => canvasTex(256, 180, (k, W, H) => { k.fillStyle = '#1a1a24'; k.fillRect(0, 0, W, H); k.fillStyle = '#9aa0a8'; k.beginPath(); k.arc(W * 0.4, H * 0.5, 60, 0, 7); k.fill(); k.fillStyle = '#6a7078'; k.beginPath(); k.arc(W * 0.4 + 22, H * 0.5 - 20, 16, 0, 7); k.fill(); k.fillStyle = '#f2efe6'; k.font = '28px Lilita'; k.fillText('4000+', W * 0.68, H * 0.86); });

// ---------- props, built lazily into the set scenes ----------
const PR = {};
function props() {
  if (PR.ok) return PR; const S = IX().sets; PR.ok = true;
  // void stage: chapter card, film card, ×7 counter + seven grey boxes, the weeping accountant, a web line
  const vs = S.void.scene;
  PR.chapter = planeOf(tagCard(['chapter 2', 'the ceiling'], { sizes: [120, 200], colors: ['#d22a36', '#3a1a12'] }), V ? 1.6 : 3.0, V ? 0.69 : 1.29); vs.add(PR.chapter);
  PR.film = planeOf(tagCard(['homecoming', '· 2017 ·'], { sizes: [200, 130], film: true }), V ? 1.8 : 3.4, V ? 0.77 : 1.46); vs.add(PR.film);
  PR.x7 = planeOf(tagCard(['×7', 'reportedly'], { w: 900, h: 640, sizes: [300, 100], colors: ['#d22a36', '#3a1a12'] }), V ? 1.4 : 1.9, V ? 1.0 : 1.35); vs.add(PR.x7);
  const btex = BOXTEX(); PR.boxes = []; for (let i = 0; i < 7; i++) { const b = new THREE.Group(); bx(b, '#2a2a34', 0.95, 0.24, 0.62, 0, 0, 0); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), new THREE.MeshLambertMaterial({ map: btex })); f.position.set(0, 0, 0.312); b.add(f); b.rotation.y = (i % 2 ? 1 : -1) * 0.06 * (1 + (i % 3)); vs.add(b); PR.boxes.push(b); }
  PR.web = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), new THREE.MeshBasicMaterial({ color: '#f4f2ee' })); vs.add(PR.web);
  // generic brick-person accountant at a little desk with a calculator (our own blocky design, no studs, no brand)
  const A = new THREE.Group(); bx(A, '#7a5a3e', 1.5, 0.08, 0.8, 0, 0.78, 0.25); for (const x of [-0.65, 0.65]) bx(A, '#5a3e2a', 0.08, 0.76, 0.7, x, 0.38, 0.25);
  const calc = new THREE.Group(); bx(calc, '#3a3e48', 0.34, 0.05, 0.44, 0, 0, 0); const ct = canvasTex(128, 160, (k) => { k.fillStyle = '#3a3e48'; k.fillRect(0, 0, 128, 160); k.fillStyle = '#b8d8a0'; k.fillRect(14, 12, 100, 34); k.fillStyle = '#2a3a22'; k.font = '28px Lilita'; k.fillText('-7000', 22, 40); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { k.fillStyle = j === 3 ? '#f2a040' : '#e8e4dc'; k.fillRect(16 + j * 26, 58 + i * 24, 20, 18); } });
  const cf = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.42), new THREE.MeshBasicMaterial({ map: ct, toneMapped: false })); cf.rotation.x = -Math.PI / 2; cf.position.y = 0.03; calc.add(cf); calc.position.set(0.25, 0.85, 0.4); calc.rotation.y = -0.3; A.add(calc);
  const body = new THREE.Group(); bx(body, '#4a5a7a', 0.62, 0.62, 0.36, 0, 1.15, -0.2); bx(body, '#f2efe6', 0.18, 0.5, 0.02, 0, 1.2, -0.01); bx(body, '#a8323a', 0.07, 0.42, 0.03, 0, 1.2, 0.0);
  const head = new THREE.Group(); bx(head, '#e2b48a', 0.46, 0.42, 0.4, 0, 0, 0); bx(head, '#5a3a22', 0.5, 0.12, 0.44, 0, 0.24, -0.02);
  const eyeT = canvasTex(256, 128, (k) => { k.strokeStyle = '#2a2a32'; k.lineWidth = 10; k.beginPath(); k.arc(70, 64, 40, 0, 7); k.arc(186, 64, 40, 0, 7); k.stroke(); k.beginPath(); k.moveTo(110, 60); k.lineTo(146, 60); k.stroke(); k.strokeStyle = '#3a1a12'; k.lineWidth = 9; k.beginPath(); k.moveTo(48, 70); k.quadraticCurveTo(70, 52, 92, 70); k.moveTo(164, 70); k.quadraticCurveTo(186, 52, 208, 70); k.stroke(); });
  const ey = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.2), new THREE.MeshBasicMaterial({ map: eyeT, transparent: true, toneMapped: false })); ey.position.set(0, 0.03, 0.205); head.add(ey);
  const mo = canvasTex(128, 64, (k) => { k.strokeStyle = '#3a1a12'; k.lineWidth = 8; k.beginPath(); k.arc(64, 60, 30, Math.PI * 1.1, Math.PI * 1.9); k.stroke(); }); const mm = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.09), new THREE.MeshBasicMaterial({ map: mo, transparent: true, toneMapped: false })); mm.position.set(0, -0.12, 0.205); head.add(mm);
  head.position.set(0, 1.68, -0.2); body.add(head); PR.accHead = head;
  const arms = []; for (const d of [-1, 1]) { const a = new THREE.Group(); bx(a, '#4a5a7a', 0.16, 0.5, 0.16, 0, -0.22, 0); bx(a, '#e2b48a', 0.14, 0.12, 0.14, 0, -0.5, 0); a.position.set(d * 0.4, 1.42, -0.2); a.rotation.x = -1.0; a.rotation.z = d * 0.25; body.add(a); arms.push(a); } PR.accArms = arms;
  for (const d of [-1, 1]) bx(body, '#2a2a34', 0.24, 0.8, 0.3, d * 0.16, 0.42, -0.2);
  A.add(body); PR.accBody = body; vs.add(A); PR.acc = A;
  PR.accTears = []; const dt = DROP(); for (let i = 0; i < 6; i++) { const s = spriteOf(dt, 0.11); vs.add(s); PR.accTears.push(s); }
  // peterRoom: question marks over Ned, a single tear
  const pr = S.peterRoom.scene; const qt = QTEX(); PR.q = []; for (let i = 0; i < 12; i++) { const s = spriteOf(qt, 0.3); pr.add(s); PR.q.push(s); }
  PR.tear = spriteOf(DROP(), 0.05); pr.add(PR.tear);
  // hallway: the thrown-away key, sweat drops
  const hw = S.hallway.scene; PR.key = spriteOf(KEYTEX(), 0.22); PR.key.scale.set(0.24, 0.12, 1); hw.add(PR.key);
  PR.sweat = []; const st = DROP('#bfe6ff'); for (let i = 0; i < 3; i++) { const s = spriteOf(st, 0.06); hw.add(s); PR.sweat.push(s); }
  const rf = S.peterRoom.refs; PR.ball0 = rf.ball.position.clone(); PR.bricks0 = rf.bricks.position.clone(); PR.lampI = rf.lamp.intensity;
  return PR;
}
function reset() {
  const p = props(), rf = IX().sets.peterRoom.refs;
  for (const m of [p.chapter, p.film, p.x7, p.web, p.acc, p.tear, p.key, ...p.boxes, ...p.q, ...p.accTears, ...p.sweat]) m.visible = false;
  rf.ball.visible = true; rf.ball.position.copy(p.ball0); rf.ball.rotation.set(0, 0, 0); rf.bricks.visible = false; rf.bricks.position.copy(p.bricks0); rf.bricks.scale.set(1, 1, 1);
  if (p.lampI !== undefined) rf.lamp.intensity = p.lampI;
}
const showBricks = (x, z, s = 1) => { const b = IX().sets.peterRoom.refs.bricks; b.visible = true; b.position.set(x, 0, z); b.scale.set(s, 1, s); };

// ---------- shot wrapper: per-frame hook + camera (+ 9:16 framing) ----------
const camAt = (c, k) => { const e = sm(k); return { p: c.p.map((x, j) => x + (c.p2[j] - x) * e), l: c.l.map((x, j) => x + (c.l2[j] - x) * e), fov: c.fov }; };
const anchor = () => { const a = card(PE, 'zzAnchor', 0, 0, 'face', 0.02, t => ({ t, pose: POSES.rest })); Object.defineProperty(a, 'x', { get: () => NOW.l[0] }); Object.defineProperty(a, 'z', { get: () => NOW.l[2] }); a.y = HIDE; a.scale = 0.001; return a; };
function S(id, def, hook) {
  const d = DUR[id] || 2; const { vcam, vfocus, ...base } = def;
  const out = { ...base, camFn: k => {
    const t = k * d; NOW.id = id; NOW.t = t; NOW.shake = 0; reset(); if (hook) hook(t, k);
    let cp = camAt(V && vcam ? vcam : base.cam, k);
    if (V && !vcam) { const subj = vfocus || (base.cast || []).find(a => !a.swing && a.key !== 'zzAnchor'); if (subj) { const f = subj.f ?? 1; const sx = typeof subj.x === 'function' ? subj.x(t) : subj.x; cp = { ...cp, l: [cp.l[0] + (sx - cp.l[0]) * f, cp.l[1], cp.l[2] + (subj.z - cp.l[2]) * f], fov: cp.fov * (subj.reg === 'full' ? 1.12 : 1) }; } }
    if (NOW.shake) cp = { ...cp, p: [cp.p[0], cp.p[1] + NOW.shake, cp.p[2]] };
    NOW.l = cp.l; return cp; } };
  if (V && !(base.cast || []).some(a => a.swing)) out.cast = [anchor(), ...(base.cast || [])];
  return out;
}
// a cast card whose x/y follow time (getters read the shot time set by camFn)
const dyn = (a, f) => { for (const [k, fn] of Object.entries(f)) Object.defineProperty(a, k, { get: () => fn(NOW.t), enumerable: true }); return a; };
const walk = (t, a = 0.05, w = 7) => Math.abs(Math.sin(t * w)) * a;

// ---------- the shots ----------
export const SHOTS = {
  // 1 · chapter card: Spidey lowers himself upside down into frame on a web line
  'ch2-001': S('ch2-001', { set: 'void', cam: C([0, 1.6, 5.4], [0, 1.4, 0], 0.08, 40), vcam: C([0, 1.5, 5.4], [0, 1.45, 0], 0.06, 40),
    cast: [dyn(card(SP, 'spideyC', V ? 0.62 : 1.55, 0.2, 'full', 0.7, t => ({ ...life(t, 201), pose: poseAt(t, [[0, 'handsUp'], [0.9, 'wave']]), brow: 'raised', tilt: Math.sin(t * 2.2) * 0.05 }), { roll: R }),
      { y: t => (V ? 3.1 : 3.55) + (V ? 0.25 : 0.9) * (1 - sm(cl(t / 0.8))) })] },
    (t) => { const p = PR, y = (V ? 3.1 : 3.55) + (V ? 0.25 : 0.9) * (1 - sm(cl(t / 0.8))); p.chapter.visible = true; const k = 0.75 + 0.25 * pop(cl(t / 0.3)); p.chapter.scale.setScalar(Math.max(0.001, k)); p.chapter.position.set(V ? -0.3 : -1.15, V ? 1.2 : 1.55, 0.3); p.chapter.rotation.z = 0.03;
      p.web.visible = true; p.web.position.set(V ? 0.62 : 1.55, y + 3, 0.2); p.web.scale.set(1, 6, 1); }),
  // 2 · film card in our tag style (title + year only, no logo)
  'ch2-002': S('ch2-002', { set: 'void', cam: C([0, 1.5, 5.0], [0, 1.45, 0], 0.08, 40),
    cast: [card(PE, 'peterF', V ? 0 : 1.9, V ? -2.6 : -0.4, 'full', 0.7, t => ({ ...life(t, 202), pose: poseAt(t, [[0, 'rest'], [0.5, 'wave']]), brow: 'raised', mouth: 'grin', look: [-0.6, 0], turn: -0.15, flip: true }))], vfocus: { x: 0, z: 0 } },
    (t) => { const p = PR; p.film.visible = true; p.film.scale.setScalar(Math.max(0.001, pop(cl(t / 0.35)))); p.film.position.set(V ? 0 : -0.75, V ? 2.55 : 1.55, 0.3); p.film.rotation.z = -0.03; }),
  // 3 · Peter climbs out of his bedroom window
  'ch2-003': S('ch2-003', { set: 'peterRoom', cam: C([0.2, 1.55, 1.9], [1.75, 1.45, -2.6], 0.08, 40),
    cast: [dyn(card(PE, 'peterBk', 1.85, -2.25, 'full', 0.7, t => ({ ...life(t, 203), back: true, pose: poseAt(t, [[0, 'hold'], [0.5, 'handsUp']]), lean: 0.04 * Math.sin(t * 3) })), { y: t => 0.85 * sm(cl((t - 0.7) / 1.1)), z: t => -2.25 - 0.35 * sm(cl((t - 1.2) / 0.9)) })] }),
  // 4 · a small swing over Queens (pilot shot)
  'ch2-004': { ...P.s05 },
  // 5 · tiptoeing… then the lamp goes over
  'ch2-005': S('ch2-005', { set: 'peterRoom', cam: C([-1.0, 1.5, 2.8], [0.5, 1.15, -2.0], 0.06, 40),
    cast: [dyn(card(PE, 'peterF', 0.35, -1.75, 'full', 0.75, t => ({ ...life(t, 205), pose: poseAt(t, [[0, 'hold'], [1.35, 'recoil']]), brow: at(t, [[0, 'worried'], [1.35, 'shock']]), mouth: at(t, [[0, 'clench'], [1.35, 'o']]), look: at(t, [[0, [-0.5, 0.3]], [1.35, [0.7, 0.2]]]), lean: t < 1.35 ? 0.06 : -0.05 })), { y: t => t < 1.35 ? walk(t, 0.05, 5) : 0 })] },
    (t) => { const rf = IX().sets.peterRoom.refs; if (t > 1.35) rf.lamp.intensity = PR.lampI * (t < 1.6 ? 0.5 + 0.5 * Math.sin(t * 60) : 0.1); }),
  // 6 · crawling across the ceiling in the full suit (wide from the floor)
  'ch2-006': S('ch2-006', { set: 'peterRoom', cam: C([0.4, 0.55, 3.2], [0.4, 2.45, -1.0], 0.05, 48), vfocus: { x: 0.6, z: -1.0, f: 0.6 },
    cast: [dyn(card(SP, 'spideyC', 2.2, -1.0, 'full', 0.7, t => ({ ...life(t, 206), pose: { ua: [2.35 + 0.3 * Math.sin(t * 6), 2.35 - 0.3 * Math.sin(t * 6)], fa: [0.45, 0.45], h: ['open', 'open'] }, brow: 'neutral', tilt: 0.04 * Math.sin(t * 6) }), { y: 3.38, roll: R }),
      { x: t => 2.0 - 2.4 * (t / (DUR['ch2-006'] || 2.7)) })] }),
  // 7 · close: the mask lenses, upside down, quiet
  'ch2-007': S('ch2-007', { set: 'peterRoom', cam: C([0.25, 1.72, 1.9], [0.2, 1.75, 0], 0.07, 34),
    cast: [card(SP, 'spideyB', 0.2, 0, 'bust', 1.6, t => ({ ...life(t, 207), pose: POSES.rest, brow: at(t, [[0, 'neutral'], [1.6, 'raised']]), look: at(t, [[0, [0, 0]], [1.6, [0.6, 0.3]]]), tilt: tilt(t, 0.02) }), { y: 3.38, roll: R })] }),
  // 8 · Ned on the bed with the brick ball, frozen → pull back to the two-shot; the ball slips on "hits"
  'ch2-008': S('ch2-008', { set: 'peterRoom', cam: { p: [-1.35, 1.25, 1.2], l: [-2.15, 1.15, -1.0], p2: [0.4, 1.6, 3.0], l2: [-1.3, 1.45, -1.0], fov: 40 },
    vcam: { p: [-1.45, 1.25, 1.3], l: [-2.15, 1.2, -1.0], p2: [-1.2, 1.55, 3.6], l2: [-1.55, 1.6, -1.0], fov: 46 },
    cast: [card(NE, 'nedSit', -2.15, -0.95, 'seated', 1.0, t => ({ ...life(t, 208), pose: poseAt(t, [[0, 'hold'], [1.85, 'recoil']]), brow: at(t, [[0, 'raised'], [0.9, 'shock']]), mouth: 'o', look: at(t, [[0, [0.2, 0.2]], [0.9, [0.6, -0.6]]]), browAmt: 1.2 }), { y: 0.08 }),
      card(SP, 'spideyC', V ? -1.3 : -0.75, -0.7, 'full', 0.7, t => ({ ...life(t, 209), pose: POSES.handsUp, brow: 'raised', tilt: tilt(t, 0.03) }), { y: 3.38, roll: R })] },
    (t) => { const rf = IX().sets.peterRoom.refs, k = cl((t - 1.85) / 0.45); rf.ball.position.set(-2.12, 1.12 - 0.8 * k * k, -0.7); rf.ball.rotation.z = k * 1.4; if (k >= 1) { rf.ball.visible = false; showBricks(-2.0, -0.45, 0.25 + 0.45 * sm(cl((t - 2.3) / 0.25))); } }),
  // 9 · slow-motion replay: the grey brick ball falls… crash, bricks everywhere
  'ch2-009': S('ch2-009', { set: 'peterRoom', cam: C([-1.15, 0.45, 1.3], [-2.0, 0.45, -0.6], 0.05, 44), vfocus: { x: -2.0, z: -0.6 } },
    (t) => { const rf = IX().sets.peterRoom.refs, k = cl(t / 1.6); if (k < 1) { rf.ball.position.set(-2.05, 1.15 - 0.83 * k * k, -0.55); rf.ball.rotation.set(k * 0.6, 0, k * 1.2); }
      else { rf.ball.visible = false; const e = 1 - Math.pow(1 - cl((t - 1.6) / 0.3), 3); showBricks(-2.0, -0.45, 0.12 + 0.6 * e); const sh = Math.max(0, 1 - (t - 1.6) / 0.35) * 0.04; NOW.shake = Math.sin(t * 90) * sh; } }),
  // 10 · Ned stares at the floor, hands still holding air
  'ch2-010': S('ch2-010', { set: 'peterRoom', cam: C([-1.6, 1.4, 1.1], [-1.85, 1.38, -0.8], 0.06, 34),
    cast: [card(NE, 'nedB', -1.85, -0.8, 'bust', 1.6, t => ({ ...life(t, 210), pose: POSES.hold, brow: 'sad', mouth: at(t, [[0, 'o'], [1.8, 'flat']]), look: [0.1, 0.8], tilt: -0.03 }))] },
    () => showBricks(-1.6, 0.3, 0.6)),
  // 11 · single tear, perfectly still
  'ch2-011': S('ch2-011', { set: 'peterRoom', cam: C([-1.6, 1.43, 1.1], [-1.85, 1.42, -0.8], 0.04, 34),
    cast: [card(NE, 'nedB', -1.85, -0.8, 'bust', 1.6, t => ({ t, blink: 0, pose: POSES.rest, brow: 'sad', browAmt: 1.2, mouth: 'flat', look: [0, 0.1], tilt: 0, after: c => tear(c, t, 0.6) }))] },
    () => showBricks(-1.6, 0.3, 0.6)),
  // 12 · (cont.) tighter push-in on the tear
  'ch2-012': S('ch2-012', { set: 'peterRoom', cam: C([-1.6, 1.55, 1.1], [-1.85, 1.55, -0.8], 0.22, 30),
    cast: [card(NE, 'nedB', -1.85, -0.8, 'bust', 1.6, t => ({ t: t + 2.5, blink: 0, pose: POSES.rest, brow: 'sad', browAmt: 1.2, mouth: 'flat', look: [0, 0.1], tilt: 0, after: c => tear(c, t + 1.4, 0.6) }))] }),
  // 13 · fun fact: seven grey boxes stack up, ×7 ("reportedly")
  'ch2-013': S('ch2-013', { set: 'void', cam: C([0, 1.55, 5.0], [0, 1.35, 0], 0.08, 40), vcam: C([0, 1.5, 5.2], [0, 1.5, 0], 0.06, 40) },
    (t) => { const p = PR; p.boxes.forEach((b, i) => { const k = cl((t - 0.15 - i * 0.22) / 0.3); b.visible = k > 0; b.position.set((V ? 0 : -1.0) + (i % 2 ? 0.05 : -0.05), 0.12 + i * 0.245 + (1 - k * k) * 2.2, V ? -0.2 : 0); });
      p.x7.visible = t > 1.75; p.x7.scale.setScalar(Math.max(0.001, pop(cl((t - 1.75) / 0.35)))); p.x7.position.set(V ? 0 : 1.15, V ? 2.55 : 1.45, V ? 0.6 : 0.3); p.x7.rotation.z = 0.05; }),
  // 14 · somewhere, a brick-person accountant weeps into a calculator
  'ch2-014': S('ch2-014', { set: 'void', cam: C([0.6, 1.6, 3.6], [0, 1.15, 0], 0.08, 40), vcam: C([0.3, 1.55, 4.2], [0, 1.25, 0], 0.06, 40),
    label: { text: 'the accountant', world: [0, 1.95, -0.2], side: 'left', from: 0.5 } },
    (t) => { const p = PR; p.acc.visible = true; p.acc.position.set(0, 0, 0); const sob = Math.sin(t * 14) * 0.5 + 0.5; p.accBody.position.y = -0.015 * sob; p.accHead.rotation.x = 0.35 + 0.06 * sob; p.accHead.position.y = 1.62 - 0.02 * sob;
      p.accArms.forEach((a, i) => { a.rotation.x = -1.15 + 0.08 * Math.sin(t * 14 + i); });
      p.accTears.forEach((s, i) => { const ph = ((t * 1.4 + i / p.accTears.length) % 1), d = i % 2 ? 1 : -1; s.visible = true; s.position.set(d * (0.14 + ph * 0.35), 1.6 - ph * ph * 0.9 + ph * 0.25, 0.12 + ph * 0.2); s.scale.setScalar(0.1 * (1 - ph * 0.4)); }); }),
  // 15 · Ned sweeps the bricks into a pile, sighing
  'ch2-015': S('ch2-015', { set: 'peterRoom', cam: C([1.4, 1.75, 3.4], [-1.3, 0.95, -0.6], 0.05, 40),
    cast: [card(NE, 'ned', -1.35, -0.5, 'full', 0.75, t => ({ ...life(t, 215), pose: { ua: [0.5 + 0.25 * Math.sin(t * 3), 0.5 - 0.25 * Math.sin(t * 3)], fa: [0.7, 0.7], h: ['open', 'open'] }, brow: 'sad', mouth: 'frown', look: [0.3, 0.8], lean: 0.08, tilt: -0.05 }))] },
    (t) => showBricks(-1.2, 0.15, 0.55 - 0.15 * sm(cl(t / 2.4)))),
  // 16 · Spidey drops to the floor and pulls off the mask: it's Peter
  'ch2-016': S('ch2-016', { set: 'peterRoom', cam: C([-0.45, 1.45, 3.3], [-0.45, 1.3, -0.5], 0.06, 40), vfocus: { x: -0.25, z: -0.5 },
    cast: [dyn(card(SP, 'spideyC', 0.3, -0.5, 'full', 0.75, t => ({ ...life(t, 216), pose: POSES.handsUp, brow: 'neutral' }), { roll: R }), { y: t => t < 0.45 ? 3.38 - 0.4 * t : HIDE }),
      dyn(card(SP, 'spidey', 0.3, -0.5, 'full', 0.75, t => ({ ...life(t, 217), pose: poseAt(t, [[0, 'recoil'], [0.8, 'cover']]), brow: 'raised' })), { y: t => t >= 0.45 && t < 1.3 ? Math.max(0, 0.35 - (t - 0.45) * 1.6) : HIDE }),
      dyn(card(PS, 'peterSuit', 0.3, -0.5, 'full', 0.75, t => ({ ...life(t, 218), pose: poseAt(t, [[0, 'hold'], [1.7, 'shrug']]), brow: 'worried', mouth: 'grin', look: [-0.7, 0], turn: -0.15, flip: true })), { y: t => t >= 1.3 ? 0 : HIDE }),
      card(NE, 'ned', V ? -0.75 : -1.25, -0.6, 'full', 0.75, t => ({ ...life(t, 219), pose: POSES.recoil, brow: 'shock', mouth: 'o', look: at(t, [[0, [0.6, -0.6]], [0.5, [0.8, 0]]]), turn: 0.2 }))] }),
  // 17 · Ned, eyes huge, pointing
  'ch2-017': S('ch2-017', { set: 'peterRoom', cam: C([-1.05, 1.45, 1.15], [-1.25, 1.42, -0.6], 0.07, 34),
    cast: [card(NE, 'nedB', -1.25, -0.6, 'bust', 1.6, t => ({ ...life(t, 220), pose: poseAt(t, [[0, 'recoil'], [0.35, 'point']]), brow: 'shock', browAmt: 1.25, mouth: 'o', look: [0.8, 0], tilt: tilt(t, 0.03) }))] }),
  // 18 · Peter's sheepish shrug, mask off
  'ch2-018': S('ch2-018', { set: 'peterRoom', cam: C([0.45, 1.45, 1.4], [0.3, 1.42, -0.5], 0.06, 34),
    cast: [card(PS, 'peterSuitB', 0.3, -0.5, 'bust', 1.6, t => ({ ...life(t, 221), pose: poseAt(t, [[0, 'rest'], [0.4, 'shrug']]), brow: 'worried', mouth: 'grin', look: [-0.6, 0.1], tilt: 0.06 + tilt(t, 0.02) }))] }),
  // 19 · hands up, deep breath… then the questions (faster and faster)
  'ch2-019': S('ch2-019', { set: 'peterRoom', cam: C([-1.1, 1.6, 2.5], [-1.25, 1.65, -0.6], 0.05, 40),
    cast: [card(NE, 'ned', -1.25, -0.6, 'full', 0.9, t => ({ ...life(t, 222), pose: poseAt(t, [[0, 'handsUp'], [0.9, 'palms'], [1.6, 'finger'], [2.3, 'palms']]), brow: at(t, [[0, 'neutral'], [0.9, 'raised']]), mouth: at(t, [[0, 'flat'], [0.9, 'o'], [1.6, 'grin']]), look: [0.6, -0.1], tilt: tilt(t, 0.04) }))] },
    (t) => { let tt = 0.85; PR.q.forEach((s, i) => { const k = cl((t - tt) / 0.18); tt += 0.42 * Math.pow(0.8, i); s.visible = k > 0; const a = i * 2.39, r = 0.25 + (i % 4) * 0.12; s.position.set(-1.25 + Math.cos(a) * r * 1.5, 2.45 + Math.sin(a) * r * 0.55 + 0.03 * Math.sin(t * 5 + i), -0.4); s.scale.setScalar(0.28 * pop(k)); }); }),
  // 20 · Peter rubs his temples
  'ch2-020': S('ch2-020', { set: 'peterRoom', cam: C([0.45, 1.45, 1.4], [0.3, 1.42, -0.5], 0.08, 34),
    cast: [card(PS, 'peterSuitB', 0.3, -0.5, 'bust', 1.6, t => ({ ...life(t, 223), pose: POSES.headHold, brow: 'worried', mouth: 'clench', lid: 0.6, look: [0, 0.3], tilt: 0.04 * Math.sin(t * 4) }))] }),
  // 21 · the questions: Ned at the suit on the chair, finger up → pointing at the suit
  'ch2-021': S('ch2-021', { set: 'peterRoom', cam: C([2.2, 1.25, 1.5], [1.05, 1.05, -0.8], 0.07, 40),
    cast: [card(NE, 'ned', 0.75, -0.55, 'full', 0.9, t => ({ ...life(t, 224), pose: poseAt(t, [[0, 'finger'], [1.2, 'point']]), brow: 'raised', mouth: at(t, [[0, 'o'], [1.2, 'grin']]), look: at(t, [[0, [0.3, -0.2]], [1.2, [0.8, 0.5]]]), turn: 0.2 }))] }),
  // 22 · Peter whispers, hand cupped → pinky promise
  'ch2-022': S('ch2-022', { set: 'peterRoom', cam: C([-0.1, 1.4, 2.6], [-0.1, 1.3, -0.6], 0.07, 38), vfocus: { x: -0.1, z: -0.6 },
    cast: [card(PS, 'peterSuit', V ? -0.42 : -0.5, -0.6, 'full', 0.85, t => ({ ...life(t, 225), pose: poseAt(t, [[0, 'chin'], [1.3, { ua: [0.12, 1.15], fa: [0.08, 0.85], h: ['side', 'fist'] }]]), brow: 'worried', mouth: at(t, [[0, 'o'], [1.3, 'smile']]), look: [0.8, 0], turn: 0.25 })),
      card(NE, 'ned', V ? 0.22 : 0.35, -0.6, 'full', 0.85, t => ({ ...life(t, 226), pose: poseAt(t, [[0, 'rest'], [1.3, { ua: [0.12, 1.15], fa: [0.08, 0.85], h: ['side', 'fist'] }]]), brow: 'raised', mouth: at(t, [[0, 'o'], [1.3, 'grin']]), look: [-0.8, 0], turn: -0.25, flip: true }))] }),
  // 23 · hallway: Ned zips his lips… and throws away the key
  'ch2-023': S('ch2-023', { set: 'hallway', cam: C([0.0, 1.43, 1.9], [0.0, 1.4, 0], 0.07),
    cast: [card(NE, 'nedB', 0, 0, 'bust', 1.6, t => ({ ...life(t, 227), pose: poseAt(t, [[0, 'finger'], [1.1, 'wave']]), brow: at(t, [[0, 'smug'], [1.1, 'raised']]), mouth: 'clench', look: at(t, [[0, [0, 0]], [1.1, [0.7, -0.6]]]), tilt: tilt(t, 0.03) }))] },
    (t) => { const k = cl((t - 1.15) / 0.8); if (k > 0 && k < 1) { const p = PR.key; p.visible = true; p.position.set(0.35 + 1.4 * k, 2.0 + 1.6 * k - 1.2 * k * k, 0.1); p.material.rotation = -k * 9; } }),
  // 24 · Ned "casually" leans on a locker, slips, then whispers so loudly the whole hallway turns
  'ch2-024': S('ch2-024', { set: 'hallway', cam: C([0.4, 1.6, 3.4], [-1.2, 1.2, -2.0], 0.05, 42), vfocus: { x: -2.05, z: -1.0 },
    cast: [dyn(card(NE, 'ned', -2.55, -0.9, 'full', 0.8, t => ({ ...life(t, 228), pose: poseAt(t, [[0, 'hips'], [0.9, 'recoil'], [1.7, 'chin']]), brow: at(t, [[0, 'smug'], [0.9, 'shock'], [1.7, 'raised']]), mouth: at(t, [[0, 'grin'], [0.9, 'o'], [1.7, 'o']]), look: [0.8, 0], lean: t < 0.9 ? -0.16 : t < 1.4 ? 0.1 * Math.sin((t - 0.9) * 12) : 0, turn: 0.25 })), { y: t => t > 0.9 && t < 1.4 ? -0.08 * Math.sin((t - 0.9) * 6.3) : 0 }),
      card(MJ, 'mj', V ? -1.5 : 0.9, -3.2, 'full', 0.7, t => ({ ...life(t, 229), pose: POSES.hold, brow: at(t, [[0, 'neutral'], [1.9, 'raised']]), mouth: at(t, [[0, 'flat'], [1.9, 'o']]), look: at(t, [[0, [0.6, 0]], [1.9, [-0.8, 0]]]), flip: t >= 1.9 })),
      card(BE, 'betty', V ? -2.3 : -0.6, -4.6, 'full', 0.65, t => ({ ...life(t, 230), pose: POSES.hold, brow: at(t, [[0, 'neutral'], [2.0, 'shock']]), mouth: at(t, [[0, 'smile'], [2.0, 'o']]), look: at(t, [[0, [0.7, 0]], [2.0, [-0.8, 0.1]]]), flip: t >= 2.0 })),
      card(PE, 'peterF', V ? -1.2 : 1.9, -5.4, 'full', 0.6, t => ({ ...life(t, 231), pose: POSES.rest, brow: at(t, [[0, 'neutral'], [2.1, 'worried']]), mouth: at(t, [[0, 'flat'], [2.1, 'clench']]), look: at(t, [[0, [0.5, 0]], [2.1, [-0.8, 0]]]), flip: t >= 2.1 }))] }),
  // 25 · thumbs-up energy (a raised fist), sweating
  'ch2-025': S('ch2-025', { set: 'hallway', cam: C([0.0, 1.43, 1.9], [0.0, 1.4, 0], 0.07),
    cast: [card(NE, 'nedB', 0, 0, 'bust', 1.6, t => ({ ...life(t, 232), pose: poseAt(t, [[0, 'rest'], [0.3, 'fist']]), brow: 'worried', mouth: 'grin', look: [0, 0], tilt: tilt(t, 0.04), after: c => sweat(c, t) }))] }),
  // 26 · Ned leans in, hands together, serious
  'ch2-026': S('ch2-026', { set: 'peterRoom', cam: C([-0.45, 1.43, 1.4], [-0.6, 1.42, -0.5], 0.16, 34),
    cast: [card(NE, 'nedB', -0.6, -0.5, 'bust', 1.6, t => ({ ...life(t, 233), pose: POSES.hold, brow: 'angry', browAmt: 0.45, mouth: 'flat', look: [0, 0], lean: 0.05, tilt: 0 }))] }),
  // 27 · Peter: "oh no"
  'ch2-027': S('ch2-027', { set: 'peterRoom', cam: C([0.45, 1.45, 1.4], [0.3, 1.42, -0.5], 0.08, 34),
    cast: [card(PS, 'peterSuitB', 0.3, -0.5, 'bust', 1.6, t => ({ ...life(t, 234), pose: poseAt(t, [[0, 'rest'], [0.9, 'cover']]), brow: 'worried', browAmt: 1.2, mouth: at(t, [[0, 'o'], [0.9, 'frown']]), look: [-0.4, 0], tilt: -0.05 + tilt(t, 0.02) }))] }),
};
// tear + sweat, painted in puppet coordinates (TX/TY = Ned's eye in his bust; tuned on stills)
const TX = 78, TY = -790;
function dropAt(c, x, y, r) { c.save(); c.translate(x, y); c.fillStyle = '#8ad0ff'; c.strokeStyle = '#2a5a8a'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -r * 1.6); c.bezierCurveTo(r * 1.1, -r * 0.2, r, r, 0, r); c.bezierCurveTo(-r, r, -r * 1.1, -r * 0.2, 0, -r * 1.6); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-r * 0.35, r * 0.2, r * 0.2, r * 0.35, -0.4, 0, 7); c.fill(); c.restore(); }
function tear(c, t, t0) { if (t < t0) return; const k = cl((t - t0) / 1.6), r = 7 + 7 * cl((t - t0) / 0.35); dropAt(c, TX, TY + 150 * sm(k), r); }
function sweat(c, t) { [[-118, -790], [150, -785], [-20, -830]].forEach(([x, y], i) => { const ph = (t * 0.7 + i / 3) % 1; dropAt(c, x, y + ph * 70, 13); }); }
