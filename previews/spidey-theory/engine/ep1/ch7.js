// Episode 1 · CHAPTER 7 — "everyone forgets" (ids = episode1/shotlist.md ch7-001 … ch7-033). Same contract as coldopen.js / engine/shots.js.
// Extras used by this section (no player change needed):
//  - per-shot set dressing and flat graphics (chapter card, resume, the dissolving tag, the sling-ring portal, the cardigan, the dust outline)
//    are built lazily into the set's scene and switched on/off from each shot's camFn (runs every frame, after set.update);
//  - st.post(ctx) draws small additions onto a puppet card (MJ's forehead bandage + apron), via a thin wrapper around Card.draw;
//  - animated cards (landing Spideys, tumbling Strange, Peter walking in) use getters for x / y / roll.
// All designs are ours: original caricatures, lowercase tags, no logos; the statue is the generic silhouette from sets_ep1.js.
import { poseAt, POSES, CAST, at } from '../puppet.js';
import { THREE, Card } from '../world.js';
import { SHOTS as P, C, card, life, tilt, nedSeated, REG } from '../shots.js';
export { REG, U } from '../shots.js';

const Q = new URLSearchParams(location.search), VERT = Q.has('vertical');
const TL = await (await fetch(`${Q.get('build') || 'build'}/tl.json`)).json();
const DUR = Object.fromEntries(TL.shots.map(s => [s.id, s.end - s.start]));
const PE = CAST.peter, NE = CAST.ned, MJ = CAST.mj, SP = CAST.spidey, ST = CAST.strange;
// two extra Spider-Man colourways (original colour blocking) for "three Spider-Men"
const SP2 = { ...SP, coat: '#c8323c', coat2: '#9a2230', skin: '#c8323c', boots: '#1e1e28', suitBlue: '#1e1e28', pants: '#1e1e28', shirt: '#c8323c' };
const SP3 = { ...SP, coat: '#2a4a9a', coat2: '#1e3670', skin: '#2a4a9a', boots: '#2a4a9a', suitBlue: '#d8a030', pants: '#d8a030', shirt: '#2a4a9a' };
// crop regions: a card cut at a prop's top edge (cards are composited over the set, so the crop does the occluding)
REG.ctr = [-480, -1290, 480, -540];     // behind the shop counter (top ≈ 1.03 m)
REG.crate = [-480, -1290, 480, -470];   // crouched behind a crate

// ---- Card.draw wrapper: st.post(ctx, spec, st) draws in puppet-local units after the puppet ----
if (!Card.prototype.__post) { const d0 = Card.prototype.draw; Card.prototype.draw = function (st) { d0.call(this, st); if (st && st.post) { const c = this.cv.getContext('2d'), [x0, y0] = this.region; c.save(); c.setTransform(this.res * (st.flip ? -1 : 1), 0, 0, this.res, -x0 * this.res, -y0 * this.res); st.post(c, this.spec, st); c.restore(); this.tex.needsUpdate = true; } }; Card.prototype.__post = true; }
// MJ at the shop: small bandage on the forehead (left side) + a plain apron
const mjShop = (c, S, st) => { const tl = S.tall || 1; c.save(); c.scale(tl, tl);
  if (st.apron !== false) { c.fillStyle = '#efe6d2'; c.beginPath(); c.moveTo(-95, -560); c.lineTo(95, -560); c.lineTo(112, -300); c.lineTo(-112, -300); c.closePath(); c.fill(); c.fillStyle = 'rgba(60,30,20,.18)'; c.fillRect(-112, -330, 224, 30); c.strokeStyle = '#c8b898'; c.lineWidth = 8; c.beginPath(); c.moveTo(-95, -560); c.lineTo(-60, -600); c.moveTo(95, -560); c.lineTo(60, -600); c.stroke(); c.strokeStyle = 'rgba(60,30,20,.3)'; c.lineWidth = 4; c.strokeRect(-50, -470, 100, 60); }
  c.translate(-62 + (st.tilt || 0) * 120, -872); c.rotate(-0.35); c.fillStyle = '#f4dcc0'; c.beginPath(); c.roundRect(-38, -14, 76, 28, 10); c.fill(); c.fillStyle = '#e8c4a0'; c.beginPath(); c.roundRect(-13, -12, 26, 24, 5); c.fill(); c.fillStyle = 'rgba(120,80,60,.35)'; for (const [x, y] of [[-26, -5], [-26, 5], [26, -5], [26, 5]]) { c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill(); } c.restore(); };

// ---- helpers ----
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = k => k * k * (3 - 2 * k), eo = k => 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2);
const anim = (cd, fns) => { let T = 0; const st0 = cd.st; cd.st = t => { T = t; return st0(t); }; for (const [k, f] of Object.entries(fns)) Object.defineProperty(cd, k, { get: () => f(T), enumerable: true }); return cd; };
function canvasPlane(w, h, pw, ph, { additive = false } = {}) { const cv = document.createElement('canvas'); cv.width = pw; cv.height = ph; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthWrite: false, fog: false, side: THREE.DoubleSide, ...(additive ? { blending: THREE.AdditiveBlending } : {}) })); m.userData.cv = cv; m.userData.k = cv.getContext('2d'); m.userData.tx = tx; m.renderOrder = 5; return m; }
const redraw = (m, f) => { const k = m.userData.k, cv = m.userData.cv; k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, cv.width, cv.height); f(k, cv.width, cv.height); m.userData.tx.needsUpdate = true; };
// lazily built extras, per set: XT[set][name] = THREE.Object3D
const XT = {}; const BUILD = {};
function xt(setName, name) { const sets = window.__internals.sets; XT[setName] = XT[setName] || {}; if (!XT[setName][name]) { const o = BUILD[name](); o.visible = false; sets[setName].scene.add(o); XT[setName][name] = o; } return XT[setName][name]; }
// a shot with per-frame dressing: dress(get, t, k, refs) where get(name) returns the (visible) extra
function S(id, shot) { const d = DUR[id] || 2, cam = shot.cam;
  return { ...shot, camFn: k => { const sets = window.__internals.sets, set = sets[shot.set], t = k * d; for (const o of Object.values(XT[shot.set] || {})) o.visible = false;
    RESET[shot.set]?.(set.refs); if (shot.dress) shot.dress(n => { const o = xt(shot.set, n); o.visible = true; return o; }, t, k, set.refs);
    const c = shot.cam2 ? shot.cam2(k, t) : cam, e = sm(k); return { p: c.p.map((x, j) => x + (c.p2[j] - x) * e), l: c.l.map((x, j) => x + (c.l2[j] - x) * e), fov: c.fov }; } }; }
const RESET = {
  statue: r => { r.cracks.scale.setScalar(1); r.cracks.position.set(0, 0, 0); r.cracks.children.forEach(m => m.scale.setScalar(1)); },
  coffeeShop: r => { r.pennant.visible = true; },
  spell: r => { r.rings.forEach(m => m.scale.setScalar(1)); r.gl.scale.setScalar(7); },
};

// ---- graphics (flat paper stage) ----
const CREAM = '#fbf0d8', INK = '#3a1a12', RED = '#c8322e';
function tag(k, x, y, w, h, txt, size, { a = 1, rot = -0.03, letters = null } = {}) { k.save(); k.globalAlpha = a; k.translate(x, y); k.rotate(rot); k.shadowColor = 'rgba(20,8,4,.45)'; k.shadowBlur = 22; k.shadowOffsetY = 10; k.fillStyle = CREAM; k.beginPath(); k.roundRect(-w / 2, -h / 2, w, h, h * 0.28); k.fill(); k.shadowColor = 'transparent';
  k.fillStyle = '#e8d6b0'; k.beginPath(); k.roundRect(-w / 2, h / 2 - h * 0.14, w, h * 0.14, [0, 0, h * 0.28, h * 0.28]); k.fill(); k.fillStyle = RED; k.beginPath(); k.arc(-w / 2 + size * 0.36, -h * 0.02, size * 0.11, 0, 7); k.fill();
  k.font = `${size}px Lilita`; k.textBaseline = 'middle'; k.fillStyle = INK; const tw = k.measureText(txt).width; let xx = -tw / 2 + size * 0.2;
  [...txt].forEach((ch, i) => { const la = letters ? letters(i, txt.length) : 1; const cw = k.measureText(ch).width; if (la > 0) { k.save(); k.globalAlpha = a * la; k.translate(xx + cw / 2, -h * 0.06 - (1 - la) * size * 0.5); k.rotate((1 - la) * (i % 2 ? 0.5 : -0.5)); k.textAlign = 'center'; k.fillText(ch, 0, 0); k.restore(); } xx += cw; });
  k.restore(); }
BUILD.chapter = () => canvasPlane(4.6, 1.5, 1840, 600);
BUILD.resume = () => canvasPlane(2.6, 3.2, 1040, 1280);
BUILD.ptag = () => canvasPlane(4.0, 1.6, 1600, 640);
BUILD.motes = () => canvasPlane(4.0, 3.0, 800, 600);
// sling-ring portal (orange sparks ring, our look) — statue set
BUILD.portal = () => { const m = canvasPlane(2.2, 2.2, 512, 512, { additive: true }); redraw(m, (k, W, H) => { k.translate(W / 2, H / 2); for (let i = 0; i < 900; i++) { const a = Math.random() * 7, r = 200 + (Math.random() - 0.5) * 34; k.fillStyle = `rgba(255,${150 + Math.random() * 90 | 0},60,${0.5 + Math.random() * 0.5})`; k.fillRect(Math.cos(a) * r, Math.sin(a) * r, 3 + Math.random() * 4, 2); } const g = k.createRadialGradient(0, 0, 150, 0, 0, 240); g.addColorStop(0, 'rgba(255,150,40,0)'); g.addColorStop(0.75, 'rgba(255,170,60,.55)'); g.addColorStop(1, 'rgba(255,170,60,0)'); k.fillStyle = g; k.beginPath(); k.arc(0, 0, 245, 0, 7); k.fill(); });
  const inner = canvasPlane(1.75, 1.75, 256, 256); redraw(inner, (k, W, H) => { const g = k.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W / 2); g.addColorStop(0, 'rgba(140,200,255,.75)'); g.addColorStop(0.7, 'rgba(90,120,220,.45)'); g.addColorStop(1, 'rgba(60,60,160,0)'); k.fillStyle = g; k.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { k.strokeStyle = 'rgba(230,240,255,.5)'; k.lineWidth = 3; k.beginPath(); const a = i / 14 * 7; k.moveTo(W / 2, H / 2); k.lineTo(W / 2 + Math.cos(a) * 120, H / 2 + Math.sin(a) * 120); k.stroke(); } });
  inner.position.z = -0.01; const g = new THREE.Group(); g.add(inner); g.add(m); g.userData.ring = m; return g; };
// May's cardigan draped over the desk chair — peterRoom
BUILD.cardigan = () => { const m = canvasPlane(0.62, 0.7, 400, 452); redraw(m, (k, W, H) => { const C1 = '#8a5a7a', C2 = '#6e4462'; k.fillStyle = C1; k.beginPath(); k.moveTo(40, 40); k.quadraticCurveTo(W / 2, 0, W - 40, 40); k.lineTo(W - 20, 250); k.quadraticCurveTo(W - 60, 300, W - 70, 430); k.lineTo(250, 440); k.lineTo(220, 200); k.lineTo(180, 200); k.lineTo(150, 440); k.lineTo(70, 430); k.quadraticCurveTo(60, 300, 20, 250); k.closePath(); k.fill();
  k.fillStyle = C2; k.fillRect(188, 30, 24, 400); k.fillStyle = 'rgba(30,14,30,.22)'; k.beginPath(); k.moveTo(40, 40); k.lineTo(60, 240); k.lineTo(20, 250); k.closePath(); k.fill(); k.fillStyle = '#e8c870'; for (let i = 0; i < 5; i++) { k.beginPath(); k.arc(200, 70 + i * 60, 8, 0, 7); k.fill(); } k.strokeStyle = 'rgba(30,14,30,.3)'; k.lineWidth = 5; for (const y of [410, 420]) { k.beginPath(); k.moveTo(75, y); k.lineTo(160, y + 6); k.moveTo(240, y + 6); k.lineTo(W - 75, y); k.stroke(); } });
  m.material.depthWrite = true; m.renderOrder = 0; return m; };
// dust outline of a missing frame on Ned's wall — nedRoom
BUILD.dust = () => { const m = canvasPlane(0.5, 0.42, 300, 252); redraw(m, (k, W, H) => { k.fillStyle = 'rgba(240,222,190,.8)'; k.fillRect(0, 0, W, H); k.fillStyle = 'rgba(120,90,60,.10)'; for (let i = 0; i < 900; i++) k.fillRect(Math.random() * W, Math.random() * H, 2, 2); k.strokeStyle = 'rgba(90,60,35,.75)'; k.lineWidth = 10; k.strokeRect(6, 6, W - 12, H - 12); k.fillStyle = 'rgba(90,60,40,.6)'; k.beginPath(); k.arc(W / 2, -2, 6, 0, 7); k.fill(); }); m.material.depthWrite = true; m.renderOrder = 0; return m; };
// window glass + frame in the foreground (outside looking in) — coffeeShop
BUILD.glass = () => { const m = canvasPlane(2.4, 1.36, 1200, 680); redraw(m, (k, W, H) => { const g = k.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(200,225,255,.20)'); g.addColorStop(0.5, 'rgba(255,255,255,.04)'); g.addColorStop(1, 'rgba(200,225,255,.16)'); k.fillStyle = g; k.fillRect(0, 0, W, H);
  k.fillStyle = 'rgba(255,255,255,.16)'; for (const [x, w] of [[180, 60], [280, 18], [820, 90]]) { k.beginPath(); k.moveTo(x, 0); k.lineTo(x + w, 0); k.lineTo(x + w - 260, H); k.lineTo(x - 260, H); k.closePath(); k.fill(); }
  k.fillStyle = '#2a2a32'; k.fillRect(0, 0, W, 34); k.fillRect(0, H - 60, W, 60); k.fillRect(0, 0, 40, H); k.fillRect(W - 40, 0, 40, H); k.fillRect(W / 2 - 14, 0, 28, H); k.fillStyle = 'rgba(250,240,220,.85)'; k.font = '64px Lilita'; k.save(); k.scale(-1, 1); k.fillText('open', -W / 2 + 60, 120); k.restore(); }); return m; };

// ---- shot builders ----
const statueCam = (p, l, pct = 0.07, fov = 34) => C(p, l, pct, fov);
const crackGrow = (r, t, s0 = 1, s1 = 1.6) => { const s = s0 + (s1 - s0) * sm(cl(t / 2.2)); r.cracks.children.forEach(m => m.scale.setScalar(1)); r.cracks.scale.set(s, s, 1); r.cracks.position.set(0, (1 - s) * 70, 0); };
// three Spideys dropping onto the deck (staggered), a little bounce on landing
const land = (spec, key, x, z, t0, seed, flip, pose) => anim(card(spec, key, x, z, 'full', 0.6, t => ({ ...life(t, seed), pose: t < t0 + 0.35 ? POSES.handsUp : poseAt(t, [[0, 'recoil'], [t0 + 0.5, pose]]), brow: 'neutral', flip, lean: t < t0 + 0.35 ? 0 : -0.04 })),
  { y: t => { const u = (t - t0) / 0.35; return u < 1 ? 3.2 * (1 - sm(cl(u))) : Math.max(0, -0.06 * Math.sin(cl((t - t0 - 0.35) / 0.25) * Math.PI)); } });

const G = (setName, cam) => ({ set: setName, cam });
export const SHOTS = {
  // 001: chapter card "7 · everyone forgets" over the three friends (populated first frame for the TikTok part); 001b: the letters erase themselves
  'ch7-001': S('ch7-001', { set: 'void', cam: C([0, 1.55, 5.4], [0, 1.45, 0], 0.06, 40),
    cast: [card(PE, 'peterF', 0, 0.2, 'full', 0.7, t => ({ ...life(t, 701), pose: POSES.rest, brow: 'neutral', mouth: 'smile', look: [0, 0.1] })),
      card(NE, 'ned', -1.05, 0.0, 'full', 0.7, t => ({ ...life(t, 702), pose: POSES.hold, brow: 'raised', mouth: 'grin', look: [0.6, 0], turn: 0.2 })),
      card(MJ, 'mj', 1.05, 0.0, 'full', 0.7, t => ({ ...life(t, 703), pose: POSES.rest, brow: 'smug', mouth: 'smile', look: [-0.6, 0], flip: true }))],
    dress: (get, t) => { const m = get('chapter'); m.position.set(0, VERT ? 2.2 : 2.62, 0.6); m.scale.setScalar(VERT ? 0.42 : 0.62); redraw(m, (k, W, H) => tag(k, W / 2, H / 2, W - 120, H - 140, '7 · everyone forgets', 190, { a: cl(t / 0.25 + 0.6), rot: -0.03 })); } }),
  'ch7-001b': S('ch7-001b', { set: 'void', cam: C([0, 1.5, 4.6], [0, 1.45, 0], 0.08, 40),
    cast: [card(PE, 'peterF', 0, 0.2, 'full', 0.7, t => ({ ...life(t, 704), pose: POSES.rest, brow: at(t, [[0, 'neutral'], [1.0, 'sad']]), mouth: 'flat', look: [0, 0.2] })),
      card(NE, 'ned', -1.05, 0.0, 'full', 0.7, t => ({ ...life(t, 705), pose: POSES.rest, brow: 'neutral', mouth: 'flat', look: at(t, [[0, [0.6, 0]], [1.0, [0, 0]]]), lid: at(t, [[0, 0], [1.0, 0.35]]) })),
      card(MJ, 'mj', 1.05, 0.0, 'full', 0.7, t => ({ ...life(t, 706), pose: POSES.rest, brow: 'neutral', mouth: 'flat', look: at(t, [[0, [-0.6, 0]], [1.1, [0, 0]]]), lid: at(t, [[0, 0], [1.1, 0.35]]), flip: true }))],
    dress: (get, t) => { const m = get('chapter'); m.position.set(0, VERT ? 2.15 : 2.5, 0.6); m.scale.setScalar(VERT ? 0.33 : 0.62); redraw(m, (k, W, H) => tag(k, W / 2, H / 2, W - 120, H - 140, '7 · everyone forgets', 190, { letters: (i, n) => 1 - cl((t - 0.15 - (n - 1 - i) * 0.07) / 0.2) })); } }),
  // 002: May's cardigan on the empty desk chair (Peter's room at night)
  'ch7-002': S('ch7-002', { set: 'peterRoom', cam: C([0.9, 1.25, 0.6], [0.1, 0.85, -1.85], 0.09, 36),
    dress: get => { const m = get('cardigan'); m.position.set(0.22, 0.82, -1.5); m.rotation.set(-0.1, 0.55, 0); } }),
  // 003: wide establishing — the statue under scaffolding at night
  'ch7-003': S('ch7-003', { set: 'statue', cam: C([-1.6, 1.4, 6.5], [0, 7.5, -6], 0.1, 56) }),
  // 004: three Spider-Men (three original colourways) land on the scaffold deck
  'ch7-004': S('ch7-004', { set: 'statue', cam: C([0, 1.7, 6.6], [0, 1.25, 0.4], 0.06, 42),
    cast: [land(SP, 'spideyA', 0, 0.6, 0.15, 711, false, 'fist'), land(SP2, 'spideyX', -1.45, 0.3, 0.45, 712, false, 'hips'), land(SP3, 'spideyY', 1.45, 0.3, 0.75, 713, true, 'hips')] }),
  // 005: Ned and MJ crouched behind the crates
  'ch7-005': S('ch7-005', { set: 'statue', cam: C([-0.6, 1.0, 3.6], [-1.7, 0.75, 0.2], 0.07, 38),
    cast: [card(NE, 'ned', -2.1, -0.2, 'crate', 0.8, t => ({ ...life(t, 714), pose: POSES.hold, brow: 'worried', mouth: 'o', look: [0.6, -0.4], lean: 0.05, turn: 0.2 }), { y: -0.28 }),
      card(MJ, 'mj', -1.35, -0.15, 'crate', 0.8, t => ({ ...life(t, 715), pose: POSES.rest, brow: 'worried', mouth: 'flat', look: [0.6, -0.4], lean: 0.04, flip: false }), { y: -0.28 })],
    label: { text: 'ned', at: 'ned', side: 'left', from: 0.5 } }),
  // 006: Ned waves the ring wildly; a portal pops open
  'ch7-006': S('ch7-006', { set: 'statue', cam: C([-0.2, 1.42, 1.9], [-0.25, 1.38, 0], 0.07, 36),
    cast: [card(NE, 'nedB', -0.55, 0, 'bust', 1.6, t => ({ ...life(t, 716), pose: poseAt(t, [[0, 'wave'], [0.3, 'pointUp'], [0.6, 'wave'], [0.9, 'pointUp'], [1.2, 'wave'], [1.5, 'recoil']]), brow: at(t, [[0, 'worried'], [1.5, 'shock']]), mouth: at(t, [[0, 'clench'], [1.5, 'o']]), look: at(t, [[0, [0.3, -0.3]], [1.5, [0.8, 0]]]), tilt: tilt(t, 0.05) }))],
    dress: (get, t) => { const p = get('portal'); p.position.set(0.55, 1.4, -0.9); p.lookAt(-0.2, 1.42, 1.9); const s = t < 1.4 ? 0.001 : eo(cl((t - 1.4) / 0.35)) * 0.8; p.scale.setScalar(Math.max(0.001, s)); p.userData.ring.rotation.z = t * 2; } }),
  // 007: Doctor Strange tumbles out of the portal onto the scaffold
  'ch7-007': S('ch7-007', { set: 'statue', cam: C([0.4, 1.6, 5.4], [0.4, 1.3, 0], 0.06, 40),
    cast: [anim(card(ST, 'strange', 0.6, 0.2, 'full', 0.65, t => ({ ...life(t, 717), pose: t < 0.9 ? POSES.handsUp : poseAt(t, [[0, 'recoil'], [1.6, 'rest']]), brow: at(t, [[0, 'shock'], [1.6, 'angry']]), mouth: at(t, [[0, 'o'], [1.6, 'flat']]), look: [-0.5, 0.1] })),
      { x: t => t < 0.9 ? 1.9 - 1.3 * sm(cl(t / 0.9)) : 0.6, y: t => t < 0.9 ? 1.2 * Math.sin(cl(t / 0.9) * Math.PI) * 0.8 + 0.4 * (1 - cl(t / 0.9)) : 0, roll: t => t < 0.9 ? 1.4 * (1 - sm(cl(t / 0.9))) : 0 }),
      card(NE, 'ned', -1.7, -0.3, 'full', 0.6, t => ({ ...life(t, 718), pose: poseAt(t, [[0, 'recoil'], [1.4, 'shrug']]), brow: 'shock', mouth: at(t, [[0, 'o'], [1.4, 'grin']]), look: [0.8, 0], turn: 0.2 }))],
    dress: (get, t) => { const p = get('portal'); p.position.set(VERT ? 1.5 : 2.2, VERT ? 2.2 : 1.5, -0.4); p.lookAt(0.4, 1.6, 5.4); p.scale.setScalar(Math.max(0.001, 0.9 * (1 - sm(cl((t - 1.3) / 0.5))))); p.userData.ring.rotation.z = t * 2; },
    label: { text: 'doctor strange', world: [0.6, 1.9, 0.2], side: 'right', from: 1.2, size: 96 } }),
  // 008 / 009: Ned's resume, lines ticking in (009: push-in on the speaker)
  'ch7-008': S('ch7-008', { set: 'void', cam: C([0, 1.5, 5.0], [0, 1.4, 0], 0.07, 40),
    cast: [card(NE, 'ned', VERT ? 0 : -1.25, 0.2, 'full', 0.8, t => ({ ...life(t, 719), pose: poseAt(t, [[0, 'hips'], [1.2, 'present']]), brow: 'smug', mouth: 'grin', look: [0.7, -0.1], turn: 0.2, tilt: tilt(t, 0.03) }))],
    dress: (get, t) => resume(get, t, 0) }),
  'ch7-009': S('ch7-009', { set: 'void', cam: VERT ? C([0, 1.35, 3.4], [0, 1.3, 0], 0.08, 40) : C([-0.4, 1.35, 3.4], [-0.4, 1.3, 0], 0.08, 40),
    cast: [card(NE, 'ned', VERT ? 0 : -1.25, 0.2, 'full', 0.8, t => ({ ...life(t, 720), pose: poseAt(t, [[0, 'present'], [0.9, 'shrug']]), brow: at(t, [[0, 'smug'], [0.9, 'raised']]), mouth: at(t, [[0, 'grin'], [0.9, 'o']]), look: [0.7, -0.1], turn: 0.2, tilt: 0.06 + tilt(t, 0.03) }))],
    dress: (get, t) => resume(get, t + DUR['ch7-008'], 1) }),
  // 010: the sky cracks wider
  'ch7-010': S('ch7-010', { set: 'statue', cam: C([0, 1.2, 6.0], [0, 9, -40], 0.05, 58), dress: (g, t, k, r) => crackGrow(r, t, 1.0, 1.7) }),
  // 011: Peter looks up, decides
  'ch7-011': S('ch7-011', { set: 'statue', cam: C([0.3, 1.36, 1.9], [0.25, 1.42, 0], 0.07, 36), dress: (g, t, k, r) => crackGrow(r, 3, 1.7, 1.7),
    cast: [card(PE, 'peterB', 0.3, 0, 'bust', 1.6, t => ({ ...life(t, 721), pose: poseAt(t, [[0, 'rest'], [1.4, 'fist']]), brow: at(t, [[0, 'worried'], [1.4, 'angry']]), mouth: at(t, [[0, 'o'], [1.4, 'clench']]), look: at(t, [[0, [0.2, -0.8]], [1.4, [0, 0]]]), tilt: at(t, [[0, -0.05], [1.4, 0.02]]) }))],
    label: { text: 'peter', at: 'peter', side: 'left', from: 0.3 } }),
  // 012: Strange casts the new spell, arms wide, huge rings (low angle); 012b: the rings sweep out over the whole city
  'ch7-012': S('ch7-012', { set: 'spell', cam: C([0.4, 0.45, 3.6], [0, 1.7, -0.5], 0.08, 44),
    cast: [card(ST, 'strange', 0, 0.3, 'full', 0.8, t => ({ ...life(t, 722), pose: poseAt(t, [[0, 'rest'], [0.4, 'handsUp']]), brow: 'angry', mouth: 'clench', look: [0, -0.2] }))],
    dress: (g, t, k, r) => { r.rings.forEach((m, i) => m.scale.setScalar(1 + 0.12 * t * (i + 1))); } }),
  'ch7-012b': S('ch7-012b', { set: 'spell', cam: C([0, 2.2, 7.5], [0, 2.4, -1], 0.06, 52),
    cast: [card(ST, 'strange', 0, 0.3, 'full', 0.6, t => ({ ...life(t, 723), pose: POSES.handsUp, brow: 'angry', mouth: 'clench', look: [0, -0.2] }))],
    dress: (g, t, k, r) => { r.rings.forEach((m, i) => m.scale.setScalar(1.3 + 2.2 * sm(cl(t / 2.0)) * (1 + i * 0.4))); r.gl.scale.setScalar(7 + 10 * sm(cl(t / 2.0))); } }),
  // 013: Peter's tag dissolves letter by letter
  'ch7-013': S('ch7-013', { set: 'void', cam: C([0, 1.5, 5.0], [0, 1.45, 0], 0.08, 40),
    cast: [card(PE, 'peterF', 0, -0.4, 'full', 0.7, t => ({ ...life(t, 724), pose: POSES.rest, brow: 'sad', mouth: 'flat', look: [0, 0.3], tilt: -0.04 }))],
    dress: (get, t) => { const m = get('ptag'); m.position.set(0, VERT ? 2.55 : 2.6, 0.5); m.scale.setScalar(VERT ? 0.42 : 0.6); redraw(m, (k, W, H) => tag(k, W / 2, H / 2, W - 140, H - 200, 'peter parker', 230, { a: 1 - cl((t - 2.6) / 0.5), letters: (i, n) => 1 - cl((t - 0.5 - i * 0.16) / 0.35) }));
      const d = get('motes'); d.position.set(0, VERT ? 2.6 : 2.7, 0.45); d.scale.setScalar(VERT ? 0.42 : 0.6); redraw(d, (k, W, H) => { for (let i = 0; i < 160; i++) { const ti = 0.5 + (i % 12) * 0.16, u = cl((t - ti) / 1.2); if (u <= 0 || u >= 1) continue; const x = W * 0.14 + (i % 12) * W * 0.064 + Math.sin(i * 7.1) * 40 * u + 60 * u, y = H * 0.5 - u * H * 0.45 + Math.cos(i * 3.3) * 50; k.fillStyle = `rgba(255,${190 + (i % 5) * 12},90,${(1 - u) * 0.9})`; k.beginPath(); k.arc(x, y, 3 + (i % 4), 0, 7); k.fill(); } }); } }),
  // 014: MJ — her eyes go blank, softly
  'ch7-014': S('ch7-014', { set: 'statue', cam: C([0.05, 1.4, 1.85], [0.0, 1.4, 0], 0.06, 36), dress: (g, t, k, r) => crackGrow(r, 3, 1.7, 1.7),
    cast: [card(MJ, 'mjB', 0, 0, 'bust', 1.6, t => ({ ...life(t, 725), pose: POSES.rest, brow: at(t, [[0, 'worried'], [1.0, 'neutral']]), mouth: at(t, [[0, 'flat'], [1.0, 'flat']]), look: at(t, [[0, [-0.5, -0.2]], [1.0, [0, 0]]]), lid: cl((t - 0.9) / 0.8) * 0.45, tilt: tilt(t, 0.02) }))],
    label: { text: 'mj', at: 'mj', side: 'right', from: 0.2 } }),
  // 015: three-way huddle in the wind; 016: the listener's face (Ned)
  'ch7-015': S('ch7-015', { set: 'statue', cam: C([0.2, 1.5, 4.2], [0.1, 1.3, 0.2], 0.07, 38),
    cast: [card(PE, 'peterF', -0.95, 0.2, 'full', 0.8, t => ({ ...life(t, 726), pose: poseAt(t, [[0, 'present'], [1.2, 'palms']]), brow: 'sad', mouth: at(t, [[0, 'flat'], [0.6, 'o'], [1.2, 'smile']]), look: [0.8, 0], turn: 0.25, tilt: tilt(t, 0.04) })),
      card(MJ, 'mj', 0.15, -0.1, 'full', 0.8, t => ({ ...life(t, 727), pose: POSES.hold, brow: 'sad', mouth: 'flat', look: [-0.7, 0], flip: true, lean: 0.03 })),
      card(NE, 'ned', 1.2, 0.1, 'full', 0.8, t => ({ ...life(t, 728), pose: POSES.hold, brow: 'worried', mouth: 'frown', look: [-0.8, 0], flip: true, lean: 0.03 }))] }),
  'ch7-016': S('ch7-016', { set: 'statue', cam: C([0.75, 1.36, 1.9], [0.7, 1.36, 0], 0.07, 36),
    cast: [card(NE, 'nedB', 0.7, 0, 'bust', 1.6, t => ({ ...life(t, 729), pose: POSES.rest, brow: 'worried', mouth: at(t, [[0, 'frown'], [1.3, 'smile']]), look: [-0.7, 0], tilt: at(t, [[0, -0.04], [1.3, 0.05]]) + tilt(t, 0.02) }))] }),
  // 017: two weeks later — MJ behind the counter (apron, small bandage on her forehead)
  'ch7-017': S('ch7-017', { set: 'coffeeShop', cam: C([-0.3, 1.45, 0.2], [-0.35, 1.32, -2.35], 0.07, 38),
    cast: [card(MJ, 'mj', -0.35, -2.35, 'ctr', 0.9, t => ({ ...life(t, 730), pose: POSES.hold, brow: 'neutral', mouth: 'smile', look: [0.2, 0.3], tilt: tilt(t, 0.03), post: mjShop }))],
    label: { text: 'mj', at: 'mj', side: 'right', from: 0.4 } }),
  // 018: Ned at the counter, chatting
  'ch7-018': S('ch7-018', { set: 'coffeeShop', cam: C([1.9, 1.45, 1.6], [0.0, 1.25, -1.6], 0.07, 38),
    cast: [card(NE, 'ned', 0.7, -0.75, 'full', 0.8, t => ({ ...life(t, 731), pose: poseAt(t, [[0, 'rest'], [0.6, 'palms'], [1.6, 'present']]), brow: 'raised', mouth: at(t, [[0, 'grin'], [0.8, 'o'], [1.4, 'grin']]), look: [-0.7, -0.1], flip: true, tilt: tilt(t, 0.04) })),
      card(MJ, 'mj', -0.45, -2.35, 'ctr', 0.7, t => ({ ...life(t, 732), pose: POSES.hold, brow: 'neutral', mouth: 'smile', look: [0.7, 0], post: mjShop }))],
    label: { text: 'ned', at: 'ned', side: 'right', from: 0.4 } }),
  // 019: Peter walks in, bell over the door
  'ch7-019': S('ch7-019', { set: 'coffeeShop', cam: C([-2.6, 1.6, 3.2], [1.6, 1.15, -1.6], 0.05, 42),
    cast: [anim(card(PE, 'peterF', 3.3, -2.4, 'full', 0.6, t => ({ ...life(t, 733), pose: POSES.hold, brow: 'worried', mouth: 'flat', look: [-0.6, 0], flip: true, lean: Math.sin(t * 9) * 0.015 })), { x: t => 3.35 - 1.1 * sm(cl(t / 2.2)), z: t => -2.5 + 1.6 * sm(cl(t / 2.2)) }),
      card(NE, 'ned', 0.7, -0.75, 'full', 0.6, t => ({ ...life(t, 734), pose: POSES.rest, brow: 'raised', mouth: 'grin', look: [-0.7, 0], flip: true })),
      card(MJ, 'mj', -0.45, -2.35, 'ctr', 0.6, t => ({ ...life(t, 735), pose: POSES.hold, brow: 'neutral', mouth: 'smile', look: [0.7, 0], post: mjShop }))] }),
  // 020: Peter practises under his breath
  'ch7-020': S('ch7-020', { set: 'coffeeShop', cam: C([1.9, 1.42, 1.55], [1.75, 1.4, -0.4], 0.07, 36),
    cast: [card(PE, 'peterB', 1.75, -0.4, 'bust', 1.6, t => ({ ...life(t, 736), pose: poseAt(t, [[0, 'rest'], [0.7, 'finger'], [1.5, 'rest']]), brow: 'worried', mouth: (Math.floor(t * 7) % 3 === 0) ? 'o' : 'flat', look: [-0.3, 0.35], tilt: tilt(t, 0.03) }))] }),
  // 021: Ned's polite "can I get you something?" smile
  'ch7-021': S('ch7-021', { set: 'coffeeShop', cam: C([0.35, 1.36, 0.9], [0.15, 1.34, -1.0], 0.07, 36),
    cast: [card(NE, 'nedB', 0.1, -1.0, 'bust', 1.6, t => ({ ...life(t, 737), pose: poseAt(t, [[0, 'rest'], [1.2, 'present']]), brow: at(t, [[0, 'neutral'], [1.2, 'raised']]), mouth: at(t, [[0, 'flat'], [0.5, 'smile']]), look: [0.45, 0], tilt: 0.05 + tilt(t, 0.02) }))] }),
  // 022: the "mit" pennant taped on the register (insert), Ned and MJ chatting behind it
  'ch7-022': S('ch7-022', { set: 'coffeeShop', cam: C([0.25, 1.48, -0.6], [0.05, 1.42, -1.55], 0.08, 38),
    cast: [card(MJ, 'mj', -0.55, -2.4, 'ctr', 0.6, t => ({ ...life(t, 738), pose: POSES.chin, brow: 'raised', mouth: 'smile', look: [0.7, 0], post: mjShop }))] }),
  'ch7-022b': S('ch7-022b', { set: 'coffeeShop', cam: C([-0.9, 1.5, 0.9], [-0.2, 1.3, -1.8], 0.07, 40),
    cast: [card(NE, 'ned', -0.55, -0.95, 'full', 0.75, t => ({ ...life(t, 739), pose: poseAt(t, [[0, 'present'], [1.0, 'fist']]), brow: 'raised', mouth: 'grin', look: [-0.2, -0.1], tilt: tilt(t, 0.04) })),
      card(MJ, 'mj', -0.15, -2.35, 'ctr', 0.75, t => ({ ...life(t, 740), pose: POSES.hold, brow: 'smug', mouth: 'grin', look: [-0.6, 0], flip: true, post: mjShop }))] }),
  // 023: Peter swallows, smiles back… and walks out (door bell)
  'ch7-023': S('ch7-023', { set: 'coffeeShop', cam: C([1.9, 1.42, 1.55], [1.75, 1.4, -0.4], 0.06, 36),
    cast: [card(PE, 'peterB', 1.75, -0.4, 'bust', 1.6, t => ({ ...life(t, 741), pose: POSES.rest, brow: at(t, [[0, 'worried'], [0.9, 'sad']]), mouth: at(t, [[0, 'flat'], [0.9, 'smile']]), look: at(t, [[0, [-0.5, 0]], [1.9, [0.6, 0.4]]]), tilt: at(t, [[0, 0], [0.9, 0.06], [1.9, -0.05]]) }))] }),
  // 024: Peter at the sewing machine in his small apartment; 025: swings off alone; 026: thread spools insert
  'ch7-024': S('ch7-024', { set: 'apartment', cam: C([0.5, 1.45, 0.4], [-1.25, 1.0, -2.0], 0.07, 40),
    cast: [card(PE, 'peterBk', -1.15, -1.45, 'seated', 1.0, t => ({ ...life(t, 742), back: true, pose: POSES.hold, tilt: Math.sin(t * 6) * 0.015 }), { y: -0.12 })] }),
  'ch7-025': { ...P.s16b },
  'ch7-026': { ...P.s04a },
  // 027: far away — Ned's empty gaming chair
  'ch7-027': { ...P.s14a },
  // 028–030: outside looking in — Ned laughing with MJ, unaware (glass + frame in the foreground); 029 cups on the counter; 030 push-in on Ned
  'ch7-028': S('ch7-028', { set: 'coffeeShop', cam: C([3.0, 1.55, 3.1], [-0.3, 1.25, -1.5], 0.05, 40),
    cast: [card(NE, 'ned', 0.1, -0.85, 'full', 0.6, t => ({ ...life(t, 743), pose: poseAt(t, [[0, 'rest'], [0.4, 'shrug']]), brow: 'raised', mouth: 'grin', look: [-0.6, -0.1], flip: true, lean: Math.sin(t * 8) * 0.03 })),
      card(MJ, 'mj', -0.75, -2.35, 'ctr', 0.6, t => ({ ...life(t, 744), pose: POSES.cover, brow: 'raised', mouth: 'grin', look: [0.6, 0], post: mjShop }))],
    dress: get => { const m = get('glass'); m.position.set(2.55, 1.4, 2.55); m.lookAt(3.0, 1.55, 3.1); } }),
  'ch7-029': S('ch7-029', { set: 'coffeeShop', cam: C([-0.2, 1.55, 1.6], [-0.25, 1.2, -1.8], 0.06, 36),
    cast: [card(MJ, 'mj', -0.75, -2.4, 'ctr', 0.6, t => ({ ...life(t, 745), pose: POSES.cover, brow: 'raised', mouth: 'grin', look: [0.6, 0], post: mjShop })),
      card(NE, 'ned', 0.45, -1.0, 'full', 0.7, t => ({ ...life(t, 746), pose: POSES.palms, brow: 'raised', mouth: 'grin', look: [-0.6, 0], flip: true, lean: Math.sin(t * 8) * 0.03 }))] }),
  'ch7-030': S('ch7-030', { set: 'coffeeShop', cam: C([1.3, 1.4, 0.85], [0.05, 1.36, -0.9], 0.1, 36),
    cast: [card(NE, 'nedB', 0.05, -0.9, 'bust', 1.6, t => ({ ...life(t, 747), pose: POSES.palms, brow: 'raised', mouth: 'grin', look: [-0.7, 0], flip: true, tilt: Math.sin(t * 8) * 0.03 }))],
    dress: get => { const m = get('glass'); m.position.set(1.05, 1.38, 0.62); m.lookAt(1.3, 1.4, 0.85); m.scale.setScalar(0.7); } }),
  // 031: Ned on his bed, a gap on the wall where a photo used to be; 032: the dust outline; 033: Ned tilts his head, frowns
  'ch7-031': S('ch7-031', { set: 'nedRoom', cam: C([0.6, 1.4, 3.6], [2.4, 1.35, -0.6], 0.07, 40),
    cast: [card(NE, 'nedSeat', 2.65, 0.25, 'seated', 1.0, t => ({ ...life(t, 748), pose: POSES.hold, brow: 'neutral', mouth: 'flat', look: [-0.5, 0.2], tilt: tilt(t, 0.02) }), { y: 0.08 })],
    dress: get => { const m = get('dust'); m.position.set(2.25, 2.75, -2.955); } }),
  'ch7-032': S('ch7-032', { set: 'nedRoom', cam: C([2.1, 2.45, -1.4], [2.2, 2.72, -2.96], 0.1, 38),
    dress: get => { const m = get('dust'); m.position.set(2.25, 2.75, -2.955); } }),
  'ch7-033': S('ch7-033', { set: 'nedRoom', cam: C([2.35, 1.3, 2.3], [2.55, 1.25, 0.3], 0.08, 36),
    cast: [card(NE, 'nedB', 2.6, 0.3, 'bust', 1.6, t => ({ ...life(t, 749), pose: poseAt(t, [[0, 'rest'], [1.2, 'chin']]), brow: at(t, [[0, 'neutral'], [0.9, 'worried']]), mouth: at(t, [[0, 'flat'], [0.9, 'frown']]), look: at(t, [[0, [0, 0]], [0.6, [-0.6, -0.4]]]), tilt: at(t, [[0, 0], [0.7, -0.1]]) + tilt(t, 0.02) }), { y: -0.05 })],
    dress: get => { const m = get('dust'); m.position.set(2.25, 2.75, -2.955); } }),
};
// resume graphic (008/009): title + three lines ticking in, each with a check box
function resume(get, t, part) { const m = get('resume'); if (VERT) { m.position.set(0, 2.55, 0.5); m.scale.setScalar(0.62); } else if (part) { m.position.set(0.55, 1.45, 0.3); m.scale.setScalar(0.62); } else { m.position.set(1.0, 1.5, 0.3); m.scale.setScalar(0.9); }
  const L = [['guy in the chair', 0.15], ['accidental rescuer', 0.95], ['  of wizards', 0.95], ['resume status: weird', 3.2]];
  redraw(m, (k, W, H) => { k.save(); k.translate(W / 2, H / 2); k.rotate(0.025); k.shadowColor = 'rgba(20,8,4,.4)'; k.shadowBlur = 30; k.shadowOffsetY = 14; k.fillStyle = '#fffaf0'; k.beginPath(); k.roundRect(-W / 2 + 40, -H / 2 + 40, W - 80, H - 80, 30); k.fill(); k.shadowColor = 'transparent';
    k.fillStyle = RED; k.fillRect(-W / 2 + 40, -H / 2 + 40, W - 80, 150); k.fillStyle = CREAM; k.font = '108px Lilita'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('ned · resume', 0, -H / 2 + 118);
    k.strokeStyle = 'rgba(58,26,18,.12)'; k.lineWidth = 3; for (let y = -H / 2 + 260; y < H / 2 - 60; y += 70) { k.beginPath(); k.moveTo(-W / 2 + 90, y); k.lineTo(W / 2 - 90, y); k.stroke(); }
    k.textAlign = 'left'; L.forEach(([s, t0], i) => { const u = cl((t - t0) / 0.3); if (u <= 0) return; const y = -H / 2 + 330 + i * 190 - (i > 2 ? 0 : 0) - (i === 2 ? 80 : 0); k.save(); k.globalAlpha = u; k.translate((1 - eo(u)) * 60, 0);
      if (i !== 2) { k.strokeStyle = INK; k.lineWidth = 8; k.strokeRect(-W / 2 + 90, y - 34, 68, 68); const c = cl((t - t0 - 0.25) / 0.25); if (c > 0) { k.strokeStyle = i === 3 ? '#d8a030' : RED; k.lineWidth = 14; k.lineCap = 'round'; k.beginPath(); if (i === 3) { k.moveTo(-W / 2 + 100, y); k.lineTo(-W / 2 + 100 + 48 * c, y); } else { k.moveTo(-W / 2 + 98, y); k.lineTo(-W / 2 + 118, y + 22 * c); if (c > 0.5) k.lineTo(-W / 2 + 118 + 40 * (c - 0.5) * 2, y + 22 - 60 * (c - 0.5) * 2); } k.stroke(); } }
      k.fillStyle = i === 3 ? RED : INK; k.font = `${i === 3 ? 78 : 84}px Lilita`; k.fillText(s.trim(), -W / 2 + 190, y + 4); k.restore(); });
    k.restore(); }); }
