// Episode 1 · CHAPTER 1 "meet ned" (ids = episode1/shotlist.md ch1-001…026). Same contract as engine/ep1/coldopen.js.
// Two small helpers live in this file only (no player changes):
//  - graphic cards: a cast card whose spec has paint(ctx, st) is drawn by that function instead of the puppet rig
//    (chapter card, cast card, sticky note, phone, the brick-ball box, tiny brick-people) — our own designs, no logos;
//  - st.fx = { dx, dy, dz, sc, rz, bricks }: per-frame nudges applied when the card joins the set scene
//    (pop-ins, bobs, a buzzing phone) and the peterRoom floor bricks shown on demand.
import { poseAt, POSES, CAST, at, drawPuppet } from '../puppet.js';
import { SHOTS as P, C, card, life, tilt, REG } from '../shots.js';
import { Card, THREE } from '../world.js';
export { REG, U } from '../shots.js';

const V = typeof location !== 'undefined' && new URLSearchParams(location.search).has('vertical');
const NE = CAST.ned, PE = CAST.peter, SP = CAST.spidey;
// extra card regions (x symmetric): graphics, small props, and torsos cropped at a lunch-table / lab-bench top
Object.assign(REG, { gfx: [-1000, -1100, 1000, 0], prop: [-300, -420, 300, 0], tbl: [-480, -1290, 480, -470], bench: [-480, -1290, 480, -500] });

if (!Card.prototype.__ch1) {
  Card.prototype.__ch1 = true; const d0 = Card.prototype.draw;
  Card.prototype.draw = function (st) {
    if (this.spec.paint) { const c = this.cv.getContext('2d'), [x0, y0] = this.region; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height);
      c.setTransform(this.res, 0, 0, this.res, -x0 * this.res, -y0 * this.res); this.spec.paint(c, st); this.tex.needsUpdate = true; }
    else d0.call(this, st);
    this.group.userData.fx = st.fx || {}; this.group.userData.ft = st.t;
  };
  const a0 = THREE.Object3D.prototype.add;
  THREE.Object3D.prototype.add = function (...o) {
    const r = a0.apply(this, o);
    if (this.isScene) for (const x of o) { const fx = x.userData && x.userData.fx; if (!fx) continue;
      if (fx.dx || fx.dy || fx.dz) x.position.add(new THREE.Vector3(fx.dx || 0, fx.dy || 0, fx.dz || 0));
      if (fx.sc != null) x.scale.multiplyScalar(Math.max(0.001, fx.sc)); if (fx.rz) x.rotation.z += fx.rz;
      if (this.__bricks === undefined) { this.__bricks = null; this.traverse(m => { if (!this.__bricks && m.isGroup && m.children.length === 90 && !m.visible) this.__bricks = m; }); }
      if (this.__bricks) { if (this.__ft !== x.userData.ft) { this.__ft = x.userData.ft; this.__bricks.visible = false; } if (fx.bricks) this.__bricks.visible = true; } }
    return r;
  };
}

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const pop = (t, t0 = 0, d = 0.35) => { const k = clamp((t - t0) / d); return k <= 0 ? 0.001 : 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2); };   // overshoot bounce 0 -> 1
const bob = (t, f = 7, a = 0.035) => Math.abs(Math.sin(t * f)) * a;   // walking bounce
const mid = (x, z, y = 1.2) => card({ paint() {} }, 'mid', x, z, 'prop', 0.1, t => ({ t }), { y });   // invisible centre for the 9:16 framing of two-shots
const BRICKS = { bricks: true };
const Cv = (k, p, l, pct, fov) => C(V ? p.map((x, i) => l[i] + (x - l[i]) * k) : p, l, pct, fov);   // 9:16: pull two-shots back so both faces stay in frame
const tag = (k, x, y, w, h, r = 60) => {   // our cream tag: rounded card, bottom lip, red rivet, soft shadow
  k.save(); k.shadowColor = 'rgba(20,8,4,.45)'; k.shadowBlur = 30; k.shadowOffsetY = 14; k.fillStyle = '#fbf0d8'; k.beginPath(); k.roundRect(x, y, w, h, r); k.fill(); k.restore();
  k.fillStyle = '#e8d6b0'; k.beginPath(); k.roundRect(x, y + h - h * 0.12, w, h * 0.12, [0, 0, r, r]); k.fill();
  k.fillStyle = '#c8322e'; k.beginPath(); k.arc(x + 70, y + 70, 22, 0, 7); k.fill(); };
const txt = (k, s, x, y, size, col = '#3a1a12', align = 'center') => { k.font = `${size}px Lilita`; k.fillStyle = col; k.textAlign = align; k.textBaseline = 'middle'; k.fillText(s, x, y); };

// graphic specs (units: card region, y up is negative)
const CHAPTER = { paint(k, st) { k.save(); k.translate(0, -560); k.rotate(-0.035);
  tag(k, -880, -330, 1760, 600, 90); k.fillStyle = '#d22a36'; k.beginPath(); k.arc(-560, -40, 190, 0, 7); k.fill(); txt(k, '1', -560, -30, 300, '#fbf0d8');
  txt(k, 'chapter one', 200, -160, 110, '#b8864a'); txt(k, 'meet ned', 200, 20, 250); k.restore(); } };
const CASTCARD = { paint(k, st) { k.save(); k.translate(0, -560); k.rotate(0.025);
  tag(k, -900, -360, 1800, 660, 90); txt(k, 'ned leeds', 0, -150, 240); k.fillStyle = '#d22a36'; k.fillRect(-520, -20, 1040, 10);
  txt(k, 'played by jacob batalon', 0, 100, 120, '#8a3a2a'); txt(k, 'in the mcu', 0, 215, 80, '#b8864a'); k.restore(); } };
const STICKY = { paint(k, st) { k.save(); k.translate(0, -560); k.rotate(-0.06);
  k.shadowColor = 'rgba(20,8,4,.4)'; k.shadowBlur = 40; k.shadowOffsetY = 24; k.fillStyle = '#f7d65a'; k.beginPath(); k.moveTo(-520, -480); k.lineTo(520, -480); k.lineTo(520, 380); k.quadraticCurveTo(300, 420, 100, 480); k.lineTo(-520, 480); k.closePath(); k.fill(); k.shadowColor = 'transparent';
  k.fillStyle = 'rgba(255,255,255,.35)'; k.fillRect(-520, -480, 1040, 110); k.fillStyle = 'rgba(200,150,40,.25)'; k.beginPath(); k.moveTo(520, 380); k.quadraticCurveTo(380, 360, 330, 450); k.lineTo(100, 480); k.quadraticCurveTo(300, 420, 520, 380); k.fill();
  txt(k, 'remember', 0, -60, 230, '#3a1a12'); txt(k, 'this', 0, 170, 230, '#d22a36');
  k.strokeStyle = '#d22a36'; k.lineWidth = 18; k.lineCap = 'round'; k.beginPath(); k.moveTo(-230, 300); k.quadraticCurveTo(0, 340, 230, 290); k.stroke(); k.restore(); } };
const BOX = { paint(k, st) {   // the grey brick-ball "space station" set box: generic, no branding
  k.save(); k.translate(0, -210); k.rotate(st.rot || 0); k.shadowColor = 'rgba(0,0,0,.4)'; k.shadowBlur = 20; k.shadowOffsetY = 10; k.fillStyle = '#23232e'; k.beginPath(); k.roundRect(-290, -190, 580, 380, 18); k.fill(); k.shadowColor = 'transparent';
  k.fillStyle = '#3a3a4a'; k.fillRect(-290, -190, 580, 40); const g = k.createRadialGradient(-110, -40, 10, -80, -10, 150); g.addColorStop(0, '#d8dde4'); g.addColorStop(1, '#6a7078'); k.fillStyle = g; k.beginPath(); k.arc(-80, 10, 135, 0, 7); k.fill();
  k.fillStyle = '#5a6068'; k.beginPath(); k.arc(-30, -50, 34, 0, 7); k.fill();
  for (let i = 0; i < 30; i++) { k.fillStyle = 'rgba(255,255,255,.7)'; k.fillRect(-270 + ((i * 97) % 540), -170 + ((i * 53) % 330), 4, 4); }
  txt(k, '4000+', 170, 70, 92, '#f2efe6'); txt(k, 'pieces', 170, 140, 52, '#f2c14e'); k.restore(); } };
const PHONE = (lines, badge) => ({ paint(k, st) { k.save(); k.translate(0, -215); k.rotate(st.rot || 0);
  k.shadowColor = 'rgba(0,0,0,.45)'; k.shadowBlur = 22; k.shadowOffsetY = 10; k.fillStyle = '#1e1e26'; k.beginPath(); k.roundRect(-130, -200, 260, 400, 34); k.fill(); k.shadowColor = 'transparent';
  const sg = k.createLinearGradient(0, -180, 0, 180); sg.addColorStop(0, '#3a4a8a'); sg.addColorStop(1, '#6a4a8a'); k.fillStyle = sg; k.beginPath(); k.roundRect(-114, -180, 228, 360, 22); k.fill();
  const n = Math.min(lines.length, st.n ?? lines.length); for (let i = 0; i < n; i++) { const y = -150 + i * 62; k.fillStyle = 'rgba(251,240,216,.95)'; k.beginPath(); k.roundRect(-102, y, 204, 52, 14); k.fill(); k.fillStyle = '#f2c14e'; k.beginPath(); k.arc(-78, y + 26, 14, 0, 7); k.fill(); txt(k, lines[i], -54, y + 27, 30, '#3a1a12', 'left'); }
  if (badge && n > 0) { k.fillStyle = '#d22a36'; k.beginPath(); k.arc(118, -190, 46, 0, 7); k.fill(); txt(k, String(Math.min(badge, st.badge ?? badge)), 118, -186, 54, '#fbf0d8'); }
  k.restore(); } });
const TABLET = { paint(k, st) { k.save(); k.translate(0, -150); k.fillStyle = '#1e1e26'; k.beginPath(); k.roundRect(-230, -150, 460, 300, 24); k.fill(); k.fillStyle = '#9ad0e8'; k.beginPath(); k.roundRect(-206, -128, 412, 256, 12); k.fill();
  k.fillStyle = '#9aa0a8'; k.beginPath(); k.arc(-60, 0, 80, 0, 7); k.fill(); k.fillStyle = '#d22a36'; for (let i = 0; i < 4; i++) k.fillRect(60, -70 + i * 40, 110 - i * 18, 22); k.restore(); } };
const FIGS = { paint(k, st) {   // two tiny brick-people (generic blocky figures, ours), pinched between two big fingers each
  const fig = (x, body, hair, s) => { k.save(); k.translate(x, -200); k.rotate(s); k.fillStyle = '#3a3a48'; k.fillRect(-46, 40, 40, 90); k.fillRect(6, 40, 40, 90); k.fillStyle = body; k.beginPath(); k.moveTo(-58, -50); k.lineTo(58, -50); k.lineTo(66, 44); k.lineTo(-66, 44); k.closePath(); k.fill();
    k.fillStyle = '#f2c14e'; k.beginPath(); k.roundRect(-44, -140, 88, 84, 22); k.fill(); k.fillStyle = hair; k.beginPath(); k.roundRect(-48, -150, 96, 36, 14); k.fill(); k.fillStyle = '#2a1a10'; for (const d of [-1, 1]) { k.beginPath(); k.arc(d * 17, -100, 7, 0, 7); k.fill(); }
    k.strokeStyle = '#2a1a10'; k.lineWidth = 5; k.beginPath(); k.arc(0, -86, 16, 0.2, Math.PI - 0.2); k.stroke(); k.fillStyle = NE.skin; k.beginPath(); k.ellipse(-70, -10, 34, 26, 0.3, 0, 7); k.ellipse(70, -10, 34, 26, -0.3, 0, 7); k.fill(); k.restore(); };
  fig(-150, '#d22a36', '#4a2e1c', -0.08 + (st.w || 0)); fig(150, '#3f7fb8', '#1e1612', 0.08 - (st.w || 0)); } };
const FOOT = { paint(k, st) {   // a striped sock foot (side view)
  k.save(); k.translate(0, -150); k.fillStyle = '#f2efe6'; k.beginPath(); k.moveTo(-60, -260); k.lineTo(60, -260); k.lineTo(70, -40); k.quadraticCurveTo(240, -30, 250, 60); k.quadraticCurveTo(250, 110, 180, 110); k.lineTo(-60, 110); k.quadraticCurveTo(-110, 100, -100, 30); k.closePath(); k.fill();
  k.fillStyle = '#d22a36'; k.fillRect(-60, -230, 120, 34); k.fillStyle = '#3f7fb8'; k.fillRect(-60, -170, 120, 34); k.fillStyle = 'rgba(0,0,0,.08)'; k.fillRect(-100, 80, 350, 30); k.restore(); } };
const OW = { paint(k, st) { k.save(); k.translate(0, -230); k.rotate(-0.1); k.fillStyle = '#f2c14e'; k.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 140 : 230; k.lineTo(Math.cos(a) * r * 1.2, Math.sin(a) * r * 0.8); } k.closePath(); k.fill();
  k.strokeStyle = '#d22a36'; k.lineWidth = 12; k.stroke(); txt(k, 'ow!', 0, 8, 150, '#d22a36'); k.restore(); } };
const BUMP = { paint(k, st) { k.save(); k.translate(0, -200); k.strokeStyle = '#f2c14e'; k.lineWidth = 16; k.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; k.beginPath(); k.moveTo(Math.cos(a) * 90, Math.sin(a) * 90); k.lineTo(Math.cos(a) * 190, Math.sin(a) * 190); k.stroke(); } k.restore(); } };

// cast variants: classmates (our own generic students), lab goggles
const kid = (base, coat, coat2, hair, skin) => ({ ...base, coat, coat2, hair, hairHi: hair, skin, brows: hair, glasses: undefined, headset: undefined, sneakers: coat });
const K1 = kid(CAST.mj, '#3f7fb8', '#2f5f90', '#5a3a1e', '#e8b48c'), K2 = kid(PE, '#6aa84a', '#4f8a3a', '#1a1612', '#8a5a3a'), K3 = kid(CAST.mj, '#d8a040', '#b08030', '#a0602c', '#f0c29c'), K4 = kid(PE, '#8a5a9a', '#6a4078', '#2a221c', '#c48e66');
const NEg = { ...NE, glasses: '#2fb8a0' }, PEg = { ...PE, glasses: '#2fb8a0' };
const crowd = (list) => list.map(([sp, key, x, z, seed, pose, look, flip]) => card(sp, key, x, z, 'full', 0.5, t => ({ ...life(t, seed), pose: POSES[pose], brow: 'neutral', mouth: 'smile', look, flip, tilt: tilt(t, 0.02, seed) })));
const rub = t => ({ ua: [0.5, 0.5], fa: [2.25 + Math.sin(t * 16) * 0.12, 2.25 - Math.sin(t * 16) * 0.12], h: ['open', 'open'] });
const laugh = (t, ph = 0) => ({ mouth: Math.sin(t * 9 + ph) > -0.2 ? 'grin' : 'o', tilt: -0.08 + Math.sin(t * 9 + ph) * 0.04, lean: -0.02 + Math.abs(Math.sin(t * 4.5 + ph)) * 0.03, brow: 'raised' });
const BUMPP = { ua: [0.12, 1.55], fa: [0.08, -0.05], h: ['side', 'fist'] };

export const SHOTS = {
  // 1 · chapter card; Ned pops in with a wave
  'ch1-001': { set: 'void', cam: C([0, 1.55, 5.4], [0, 1.45, 0], 0.08, 40), cast: V
    ? [card(NE, 'ned', 0, 0.3, 'full', 0.7, t => ({ ...life(t, 51), pose: poseAt(t, [[0, 'wave'], [0.5, 'rest'], [0.9, 'wave']]), brow: 'raised', mouth: 'grin', look: [0, 0], tilt: tilt(t, 0.04) })),
       card(CHAPTER, 'gfxChap', 0, -0.6, 'gfx', 0.6, t => ({ t, fx: { sc: 0.62 * pop(t, 0, 0.25) } }), { y: 1.65 })]
    : [card(CHAPTER, 'gfxChap', -0.75, -0.8, 'gfx', 0.9, t => ({ t, fx: { sc: 1.25 * pop(t, 0, 0.4) } }), { y: -0.05 }),
       card(NE, 'ned', 1.6, 0.6, 'full', 0.8, t => ({ ...life(t, 51), pose: poseAt(t, [[0, 'rest'], [0.5, 'wave']]), brow: 'raised', mouth: 'grin', look: [-0.4, 0], tilt: tilt(t, 0.04), fx: { sc: pop(t, 0.3) } }))] },
  // Midtown: generic science-high-school exterior, morning, students on the steps
  'ch1-002': { set: 'schoolExt', cam: C([1.2, 2.1, 7.5], [0, 2.6, -8], 0.06, 44), cast: crowd([[K1, 'k1', -2.2, -5.6, 52, 'hold', [0.5, 0]], [K2, 'k2', -1.4, -5.9, 53, 'present', [-0.6, 0], true], [K3, 'k3', 2.0, -5.0, 54, 'rest', [0.4, 0]], [K4, 'k4', 2.9, -5.3, 55, 'wave', [-0.5, 0], true], [NE, 'ned', 0.3, -3.6, 56, 'hold', [0, 0]]]) },
  // ned leeds walks toward camera, backpack straps, grin
  'ch1-003': { set: 'hallway', cam: C([0.25, 1.42, 3.4], [0, 1.22, -1], -0.12), cast: [card(NE, 'ned', 0, -1, 'full', 0.9, t => ({ ...life(t, 57), pose: POSES.hold, brow: 'raised', mouth: 'grin', look: [0.1, 0], tilt: tilt(t, 0.04), fx: { dy: bob(t) } }))],
    label: { text: 'ned leeds', at: 'ned', side: 'right', from: 0.35 } },
  // smart: his hand shoots up first
  'ch1-004': { set: 'classroom', cam: C([-0.9, 1.5, 3.2], [-0.5, 1.35, 0], 0.07, 38), cast: [
    card(NE, 'ned', -0.5, 0.15, 'full', 0.9, t => ({ ...life(t, 59), pose: poseAt(t, [[0, 'rest'], [0.25, 'pointUp']], 0.12), brow: at(t, [[0, 'neutral'], [0.25, 'raised']]), mouth: at(t, [[0, 'smile'], [0.25, 'o'], [0.9, 'grin']]), look: [0.2, -0.5], lean: at(t, [[0, 0], [0.25, 0.04]]), fx: { dy: t > 0.25 && t < 0.6 ? 0.05 : 0 } })),
    card(K3, 'k3', 1.1, -1.9, 'bench', 0.6, t => ({ ...life(t, 58), pose: POSES.rest, brow: 'neutral', mouth: 'flat', look: [-0.6, 0], flip: true }), { y: -0.04 })] },
  // loud: laughs too loud in the hall; classmates turn
  'ch1-004b': { set: 'hallway', cam: C([0, 1.5, 4.4], [0, 1.25, -1.5], 0.07, 38), cast: [
    card(NE, 'ned', -0.1, -1.0, 'full', 0.85, t => ({ ...life(t, 60), pose: POSES.palms, ...laugh(t), look: [0, -0.3] })),
    ...crowd([[K1, 'k1', -1.5, -2.6, 61, 'hold', [0.7, 0]], [K4, 'k4', 1.5, -2.9, 62, 'rest', [-0.7, 0], true]]).map(c => ({ ...c, st: t => ({ ...c.st(t), brow: at(t, [[0, 'neutral'], [0.5, 'raised']]), mouth: at(t, [[0, 'smile'], [0.5, 'o']]), look: at(t, [[0, [0, 0]], [0.5, c.key === 'k1' ? [0.8, 0] : [-0.8, 0]]]) }) }))] },
  // extremely into LEGO: arms wide in front of his brick shelf
  'ch1-005': { set: 'nedRoom', cam: C([1.1, 1.4, 3.2], [0.6, 1.25, 0], 0.08, 38), cast: [card(NE, 'ned', 0.6, 0, 'full', 0.9, t => ({ ...life(t, 63), pose: poseAt(t, [[0, 'rest'], [0.3, 'shrug'], [1.2, 'handsUp']]), brow: 'raised', mouth: 'grin', look: [0, -0.2], tilt: tilt(t, 0.05) }))] },
  // best friends: lunch trays, sharing a tablet
  'ch1-006': { set: 'cafeteria', cam: Cv(1.9, [1.0, 1.36, 1.05], [1.0, 1.1, -1.9], 0.07, 38), cast: [mid(1.0, -1.95),
    card(PE, 'peter', 0.45, -1.95, 'tbl', 1.0, t => ({ ...life(t, 64), pose: POSES.hold, brow: 'raised', mouth: at(t, [[0, 'smile'], [1.0, 'grin']]), look: [0.4, 0.4], turn: 0.2, tilt: tilt(t, 0.03) }), { y: -0.1 }),
    card(NE, 'ned', 1.55, -1.95, 'tbl', 1.0, t => ({ ...life(t, 65), pose: poseAt(t, [[0, 'hold'], [0.6, 'point']]), brow: 'raised', mouth: 'grin', look: [-0.4, 0.4], flip: true, tilt: tilt(t, 0.03, 1) }), { y: -0.1 }),
    card(TABLET, 'tablet', 1.0, -1.5, 'prop', 0.8, t => ({ t }), { y: 0.7, scale: 0.55 })],
    label: { text: 'best friends', at: 'ned', side: 'right', from: 0.4 } },
  // lab partners, goggles on
  'ch1-007': { set: 'classroom', cam: Cv(1.9, [1.0, 1.5, 0.6], [1.0, 1.3, -1.7], 0.07, 40), cast: [mid(1.0, -1.7),
    card(PEg, 'peter', 0.5, -1.7, 'bench', 1.0, t => ({ ...life(t, 66), pose: POSES.hold, brow: 'neutral', mouth: 'smile', look: [0.5, 0.3], turn: 0.2 }), { y: -0.02 }),
    card(NEg, 'ned', 1.5, -1.7, 'bench', 1.0, t => ({ ...life(t, 67), pose: poseAt(t, [[0, 'hold'], [0.7, 'finger']]), brow: 'raised', mouth: 'grin', look: [-0.5, 0.2], flip: true }), { y: -0.02 })] },
  // building bricks on the floor (high angle)
  'ch1-008': { set: 'peterRoom', cam: Cv(1.6, [-0.7, 2.3, 2.4], [-0.75, 0.35, 0.3], 0.08, 40), cast: [mid(-0.75, 0.4, 0.4),
    card(PE, 'peter', -1.25, 0.35, 'seated', 1.0, t => ({ ...life(t, 68), pose: POSES.hold, brow: 'neutral', mouth: 'smile', look: [0.5, 0.6], turn: 0.25, fx: BRICKS }), { y: -0.55 }),
    card(NE, 'ned', -0.25, 0.45, 'seated', 1.0, t => ({ ...life(t, 69), pose: poseAt(t, [[0, 'hold'], [1.0, 'present']]), brow: 'raised', mouth: 'grin', look: [-0.5, 0.6], flip: true }), { y: -0.55 })] },
  // two nerds and a floor covered in bricks (wide, higher)
  'ch1-009': { set: 'peterRoom', cam: Cv(1.3, [0.4, 3.0, 3.6], [-0.8, 0.2, 0.2], 0.06, 46), cast: [mid(-0.75, 0.4, 0.4),
    card(PE, 'peter', -1.25, 0.35, 'seated', 0.8, t => ({ ...life(t, 70), pose: POSES.present, brow: 'raised', mouth: 'grin', look: [0.5, 0.2], turn: 0.25, fx: BRICKS }), { y: -0.55 }),
    card(NE, 'ned', -0.25, 0.45, 'seated', 0.8, t => ({ ...life(t, 71), pose: POSES.shrug, brow: 'raised', mouth: 'grin', look: [-0.5, 0.2], flip: true }), { y: -0.55 })] },
  // insert: a sock foot steps on a brick
  'ch1-010': { set: 'peterRoom', cam: C([-0.3, 0.42, 2.1], [-0.75, 0.2, 0.7], 0.12, 40), cast: [
    card(FOOT, 'foot', -0.75, 0.8, 'prop', 1.0, t => ({ t, fx: { dy: t < 0.8 ? 0.55 * Math.pow(1 - t / 0.8, 2) : (t < 1.0 ? 0.03 * Math.sin((t - 0.8) * 60) : 0), bricks: true } }), { scale: 0.38 }),
    card(OW, 'ow', -0.35, 0.6, 'prop', 1.0, t => ({ t, fx: { sc: t < 0.85 ? 0.001 : 0.45 * pop(t, 0.85, 0.3), dy: 0.28 } }))] },
  // cast card (text only) + our Ned
  'ch1-011': { set: 'void', cam: C([0, 1.55, 5.4], [0, 1.45, 0], 0.08, 40), cast: V
    ? [card(NE, 'ned', 0, 0.3, 'full', 0.7, t => ({ ...life(t, 72), pose: poseAt(t, [[0, 'rest'], [0.6, 'present']]), brow: 'raised', mouth: 'grin', look: [0, 0], tilt: tilt(t, 0.05) })),
       card(CASTCARD, 'gfxCast', 0, -0.6, 'gfx', 0.6, t => ({ t, fx: { sc: 0.62 * pop(t, 0, 0.25) } }), { y: 1.65 })]
    : [card(CASTCARD, 'gfxCast', -0.75, -0.8, 'gfx', 0.9, t => ({ t, fx: { sc: 1.2 * pop(t, 0, 0.4) } }), { y: 0.0 }),
       card(NE, 'ned', 1.65, 0.6, 'full', 0.8, t => ({ ...life(t, 72), pose: poseAt(t, [[0, 'rest'], [0.6, 'present']]), brow: 'raised', mouth: 'grin', look: [-0.4, 0], tilt: tilt(t, 0.05) }))] },
  // golden retriever energy: bounding down the hall, waving at everyone
  'ch1-012': { set: 'hallway', cam: C([0, 1.7, 5.2], [0, 1.2, -6], 0.08, 40), cast: [
    card(NE, 'ned', 0, -2.0, 'full', 0.75, t => ({ ...life(t, 73), pose: poseAt(t, [[0, 'wave'], [0.9, 'present'], [1.5, 'wave']]), brow: 'raised', mouth: 'grin', look: at(t, [[0, [-0.6, 0]], [0.9, [0.6, 0]], [1.5, [-0.6, 0]]]), tilt: tilt(t, 0.06), fx: { dy: bob(t, 8, 0.08) } })),
    ...crowd([[K1, 'k1', -1.7, -4.2, 74, 'wave', [0.6, 0]], [K2, 'k2', 1.8, -3.4, 75, 'present', [-0.6, 0], true], [K3, 'k3', -1.5, -6.6, 76, 'rest', [0.5, 0]], [K4, 'k4', 1.6, -7.2, 77, 'hold', [-0.5, 0], true]])] },
  // goggles on wrong, beams (close-up)
  'ch1-013': { set: 'classroom', cam: C([-0.2, 1.48, 2.05], [-0.4, 1.44, 0], 0.07), cast: [card({ ...NEg, glasses: '#2fb8a0' }, 'nedGog', -0.4, 0, 'bust', 1.6, t => ({ ...life(t, 78), pose: poseAt(t, [[0, 'rest'], [0.5, 'present']]), brow: 'raised', mouth: 'grin', look: [0.2, 0], tilt: 0.14 + tilt(t, 0.03) }))] },
  // laughing at his own joke (close-up)
  'ch1-014': { set: 'cafeteria', cam: C([1.25, 1.32, -0.2], [1.25, 1.25, -1.95], 0.06, 36), cast: [card(NE, 'nedB', 1.25, -1.95, 'tbl', 1.6, t => ({ ...life(t, 79), pose: poseAt(t, [[0, 'finger'], [0.9, 'palms']]), ...laugh(t), look: [-0.2, 0] }), { y: -0.1 })] },
  // strong opinions about minifigures: two tiny brick-people, compared seriously
  'ch1-015': { set: 'nedRoom', cam: Cv(1.6, [0.65, 1.32, 1.55], [0.6, 1.25, 0], 0.08, 36), cast: [
    card(NE, 'nedB', 0.6, 0, 'bust', 1.6, t => ({ ...life(t, 80), pose: POSES.hold, brow: 'worried', mouth: 'flat', look: at(t, [[0, [-0.4, 0.6]], [1.2, [0.4, 0.6]]]), tilt: -0.04 })),
    card(FIGS, 'figs', 0.6, 0.75, 'prop', 1.4, t => ({ t, w: Math.sin(t * 2) * 0.06 }), { y: 0.92, scale: 0.32 })] },
  // the friend who texts you twelve times
  'ch1-016': { set: 'peterRoom', cam: Cv(1.6, [0.45, 1.12, -1.65], [0.4, 0.97, -2.35], 0.08, 40), cast: [
    card(PHONE(['ned: dude', 'ned: link', 'ned: link', 'ned: link', 'ned: DUDE'], 12), 'phone', 0.4, -2.3, 'prop', 1.2, t => ({ t, n: Math.min(5, Math.floor(t / 0.35) + 1), badge: Math.min(12, Math.floor(t / 0.2) + 1), rot: Math.sin(t * 70) * 0.02, fx: { dx: Math.sin(t * 90) * 0.004 } }), { y: 0.8, scale: 0.42 })] },
  // the big project: heaves a huge grey box onto the desk
  'ch1-017': { set: 'nedRoom', cam: C([1.0, 1.4, 3.2], [0.6, 1.2, 0], 0.07, 38), cast: [
    card(NE, 'ned', 0.6, 0, 'full', 0.9, t => ({ ...life(t, 81), pose: POSES.hold, brow: at(t, [[0, 'worried'], [1.1, 'raised']]), mouth: at(t, [[0, 'o'], [1.1, 'grin']]), look: [0, 0.2], lean: at(t, [[0, -0.04], [1.1, 0]]), fx: { dy: -0.03 + 0.03 * clamp(t / 1.1) } })),
    card(BOX, 'box', 0.6, 0.35, 'prop', 1.0, t => ({ t, rot: -0.05 + 0.05 * clamp(t / 1.1), fx: { dy: 0.45 + 0.3 * Math.sin(clamp(t / 1.1) * Math.PI / 2) } }), { scale: 0.62 })] },
  // the box: generic grey ball-shaped station, "4000+ pieces"; Ned peeks over it
  'ch1-018': { set: 'nedRoom', cam: Cv(1.6, [0.6, 1.35, 1.55], [0.6, 1.25, 0], 0.08, 38), cast: [
    card(NE, 'nedB', 0.6, 0, 'bust', 1.6, t => ({ ...life(t, 82), pose: POSES.hold, brow: 'raised', mouth: 'grin', look: [0, 0], tilt: tilt(t, 0.03) })),
    card(BOX, 'box', 0.6, 0.45, 'prop', 1.6, t => ({ t, rot: -0.03 }), { y: 0.62, scale: 0.6 })] },
  // rubs his hands together, scheming (close-up)
  'ch1-019': { set: 'nedRoom', cam: C([0.6, 1.42, 1.95], [0.6, 1.4, 0], 0.08), cast: [card(NE, 'nedB', 0.6, 0, 'bust', 1.6, t => ({ ...life(t, 83), pose: rub(t), brow: 'smug', mouth: 'grin', look: [0.5, -0.1], tilt: 0.06 + tilt(t, 0.03) }))] },
  // before Spider-Man: just Peter's friend. Fist bump
  'ch1-020': { set: 'cafeteria', cam: Cv(1.9, [1.0, 1.35, -0.25], [1.0, 1.28, -1.95], 0.06, 38), cast: [mid(1.0, -1.95, 1.3),
    card(PE, 'peter', 0.55, -1.95, 'tbl', 1.4, t => ({ ...life(t, 84), pose: poseAt(t, [[0, 'rest'], [0.3, BUMPP]]), brow: 'raised', mouth: 'grin', look: [0.8, 0], turn: 0.3 }), { y: -0.1 }),
    card(NE, 'ned', 1.45, -1.95, 'tbl', 1.4, t => ({ ...life(t, 85), pose: poseAt(t, [[0, 'rest'], [0.3, BUMPP]]), brow: 'raised', mouth: 'grin', look: [0.8, 0], turn: 0.3, flip: true }), { y: -0.1 }),
    card(BUMP, 'bump', 1.0, -1.85, 'prop', 1.0, t => ({ t, fx: { sc: t < 0.55 ? 0.001 : 0.5 * pop(t, 0.55, 0.25) } }), { y: 0.78 })] },
  'ch1-020b': { set: 'hallway', cam: Cv(1.9, [0.3, 1.45, 2.3], [0, 1.35, -1], 0.07, 38), cast: [mid(0, -1),
    card(PE, 'peter', -0.45, -1, 'bust', 1.4, t => ({ ...life(t, 86), pose: POSES.present, brow: 'raised', mouth: 'smile', look: [0.8, 0], turn: 0.25 })),
    card(NE, 'ned', 0.5, -1, 'bust', 1.4, t => ({ ...life(t, 87), pose: POSES.palms, brow: 'raised', mouth: 'grin', look: [-0.8, 0], flip: true, tilt: tilt(t, 0.04) }))] },
  // walking side by side, no suit in sight
  'ch1-021': { set: 'hallway', cam: Cv(1.4, [0, 1.42, 4.6], [0, 1.25, -1], -0.1, 38), cast: [mid(0, -1),
    card(PE, 'peter', -0.55, -1, 'full', 0.8, t => ({ ...life(t, 88), pose: POSES.hold, brow: 'raised', mouth: 'smile', look: [0.7, 0], turn: 0.2, fx: { dy: bob(t, 6.4, 0.03) } })),
    card(NE, 'ned', 0.55, -1, 'full', 0.8, t => ({ ...life(t, 89), pose: poseAt(t, [[0, 'hold'], [1.0, 'palms']]), brow: 'raised', mouth: 'grin', look: [-0.7, 0], flip: true, fx: { dy: bob(t, 6.4, 0.03) } }))] },
  // nobody asked him to be: laughing on the floor
  'ch1-022': { set: 'peterRoom', cam: Cv(1.9, [-0.7, 1.05, 2.6], [-0.75, 0.75, 0.4], 0.07, 38), cast: [mid(-0.75, 0.4, 0.6),
    card(PE, 'peter', -1.25, 0.35, 'seated', 1.0, t => ({ ...life(t, 90), pose: POSES.palms, ...laugh(t, 1), look: [0.5, 0], turn: 0.2, fx: BRICKS }), { y: -0.55 }),
    card(NE, 'ned', -0.25, 0.45, 'seated', 1.0, t => ({ ...life(t, 91), pose: POSES.recoil, ...laugh(t), look: [-0.5, 0], flip: true }), { y: -0.55 })] },
  // remember this: a sticky note flies in
  'ch1-023': { set: 'void', cam: C([0, 1.55, 5.0], [0, 1.45, 0], 0.08, 40), cast: [
    card(STICKY, 'sticky', 0, -0.5, 'gfx', 0.8, t => { const k = clamp(t / 0.5), e = 1 - Math.pow(1 - k, 3); return { t, fx: { dx: (1 - e) * 4.5, dy: (1 - e) * 1.2, rz: (1 - e) * -0.9 + Math.sin(t * 2) * 0.02, sc: V ? 0.62 : 1.25 } }; }, { y: V ? 0.85 : 0.05 })] },
  // waiting on Peter's bed with the box on his lap
  'ch1-024': { set: 'peterRoom', cam: C([-0.2, 1.45, 1.8], [-2.4, 0.95, -1.1], 0.06, 42), cast: [
    card(NE, 'ned', -2.45, -1.0, 'seated', 1.0, t => ({ ...life(t, 92), pose: POSES.hold, brow: 'neutral', mouth: 'smile', look: [0.6, 0], tilt: tilt(t, 0.05), fx: { dy: Math.sin(t * 3) * 0.01 } }), { y: 0.0 }),
    card(BOX, 'box', -2.45, -0.7, 'prop', 1.0, t => ({ t, rot: Math.sin(t * 3) * 0.02 }), { y: 0.5, scale: 0.42 })] },
  // checks his phone: "where are you?"
  'ch1-025': { set: 'peterRoom', cam: Cv(1.6, [-2.1, 1.25, 0.45], [-2.45, 1.15, -1.0], 0.08, 38), cast: [
    card(NE, 'nedB', -2.45, -1.0, 'seated', 1.6, t => ({ ...life(t, 93), pose: POSES.hold, brow: at(t, [[0, 'neutral'], [1.2, 'worried']]), mouth: at(t, [[0, 'flat'], [1.2, 'o']]), look: [0.3, 0.6], tilt: -0.05 + tilt(t, 0.02) }), { y: 0.0 }),
    card(PHONE(['me: where are you?', 'me: hello??', 'me: peter'], 0), 'phone2', -2.2, -0.6, 'prop', 1.4, t => ({ t, n: Math.min(3, Math.floor(t / 0.7) + 1), rot: 0.08 }), { y: 0.72, scale: 0.42 })] },
  // and Peter comes home through the ceiling (low angle)
  'ch1-026': { set: 'peterRoom', cam: C([0.2, 0.75, 1.6], [1.2, 2.3, -1.9], 0.06, 46), cast: [
    card(SP, 'spideyC', 1.2, -1.6, 'full', 0.8, t => ({ ...life(t, 94), pose: poseAt(t, [[0, 'handsUp'], [0.9, 'palms']]), brow: 'raised', fx: { dy: 0.9 * Math.pow(1 - clamp(t / 0.6), 3), rz: Math.sin(t * 2.2) * 0.05 } }), { y: 3.38, roll: Math.PI })] },
};
