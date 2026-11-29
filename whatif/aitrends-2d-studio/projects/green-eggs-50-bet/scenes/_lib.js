// Green Eggs $50 bet Short: shared 3D assets + 2D overlays (underscore = not auto-loaded).
// Everything here is an original generic toon: a toon AUTHOR (green cardigan, glasses, no hat) and a toon PUBLISHER (charcoal suit),
// a plain office, a $50 bill that is NOT a real banknote design (no portrait, no seal: just "50" and a star), blank word cards,
// a plain book with no cover art, and a plate of green eggs and ham. No book characters, art style, covers, pages or rhymes.
// 2D chip / stamp / bubble / richLine copied from the hiccups Short.
import { wordTime, rng, clamp, lerp, ease, prog, E } from '/engine/core.js';
import { THREE, toon, flat, outline, rbox, box, cyl, ball, plane, floor, canvasTex, toonStage, INK } from '/kits/toon3d/toon.js';
import { bean, POSE, EXPR } from '/kits/toon3d/rig.js';
import { T as TXT } from '/kits/toon3d/insert.js';
import { reactions as _reactions, anchor } from '/kits/toon3d/react.js';
import * as PR from '/kits/toon3d/props.js';

export { THREE, toon, flat, outline, rbox, box, cyl, ball, plane, floor, canvasTex, toonStage, INK, anchor, rng, POSE, EXPR, clamp, lerp, ease, prog, E, TXT };

export const at = (info, word, fb = 0, nth = 1) => { let after = info.shot.start - 0.1, g = null; for (let i = 0; i < nth; i++) { g = wordTime(word, after); if (g == null) return fb; after = g + 0.05; } return g - info.shot.start; };
export const fxr = (g, t, s, list) => _reactions(g, t, s, list.map(f => (f.fx === 'sparkle' && f.until == null ? { ...f, until: f.at + 1.0 } : f)));

// ---------------------------------------------------------------- 2D
export function chip(g, str, x, y, age, o = {}) { if (age < 0) return; if (o.until != null && age > o.until) return; const k = ease.outBack(clamp(age / 0.3)); const size = o.size || 64; g.save(); g.translate(x, y); g.rotate((o.rot || 0) * Math.PI / 180); g.scale(k, k);
  g.font = `900 ${size}px Nunito`; const w = g.measureText(str).width + size * 0.9, h = size * 1.45; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fillStyle = o.color || '#ffd23a'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2a1c15'; g.stroke();
  TXT(g, str, 0, 2, size, { color: o.ink || '#2a1c15' }); g.restore(); }
export function stamp(g, str, x, y, age, o = {}) { if (age < 0) return; if (o.until != null && age > o.until) return; const k = clamp(age / 0.18); const s = lerp(2.4, 1, ease.out(k)); g.save(); g.globalAlpha = k; g.translate(x, y); g.rotate((o.rot ?? -8) * Math.PI / 180); g.scale(s, s);
  const size = o.size || 84; g.font = `900 ${size}px Nunito`; const w = Math.min(g.measureText(str).width, E.W * 0.86) + size * 0.7, h = size * 1.35; g.lineWidth = 12; g.strokeStyle = o.color || '#e8402a'; g.strokeRect(-w / 2, -h / 2, w, h);
  g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16); TXT(g, str, 0, 4, size, { color: o.color || '#e8402a', maxW: E.W * 0.84 }); g.restore(); }
export function richLine(g, parts, y, size) {
  g.save(); g.font = `900 ${size}px "Nunito", sans-serif`; const ws = parts.map(([s]) => g.measureText(s).width); const sp = g.measureText(' ').width; const tot = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  let x = E.W / 2 - tot / 2; parts.forEach(([s, c], i) => { TXT(g, s, x + ws[i] / 2, y, size, { color: c, stroke: '#2a1c15' }); x += ws[i] + sp; }); g.restore(); }
export function bubble(g, str, x, y, age, o = {}) { if (age < 0) return; if (o.until != null && age > o.until) return; const k = ease.outBack(clamp(age / 0.25)); const size = o.size || 54; const d = o.dir || 1;
  g.save(); g.translate(x, y - (o.lift || 120)); g.scale(k, k); g.rotate((o.rot || 0) * Math.PI / 180); g.font = `900 ${size}px Nunito`; const w = g.measureText(str).width + size, h = size * 1.6;
  g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 24); g.moveTo(-14 * d, h / 2 - 2); g.lineTo(-34 * d, h / 2 + 40); g.lineTo(18 * d, h / 2 - 2);
  g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#2a1c15'; g.stroke(); TXT(g, str, 0, 2, size, { color: o.color || '#2a1c15' }); g.restore(); }
// frame-1 hook caption: 2 lines centre-top ("it started as a" / "$50 BET"), visible 0..until (global seconds)
export function topCaption(g, gt, o = {}) {
  const until = o.until ?? 2.6; if (gt > until) return; const fade = clamp((until - gt) / 0.25);
  const k2 = 1 + 0.04 * Math.sin(gt * 9) * clamp(1 - gt / 1.5);
  g.save(); g.globalAlpha = fade;
  richLine(g, [['A KIDS\' CLASSIC', '#ffffff'], ['started as a', '#ffffff']], 285, 60);
  g.save(); g.translate(540, 400); g.scale(k2, k2); g.rotate(-0.03); g.translate(-540, -400); richLine(g, [['$50 BET', '#7aff6a']], 400, 132); g.restore();
  g.restore();
}
// a flat 2D $50 bill (generic: no portrait, no seal)
export function bill2d(g, x, y, s, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = '#b8d8a0'; g.strokeStyle = '#2a1c15'; g.lineWidth = 8; g.beginPath(); g.roundRect(-230, -100, 460, 200, 14); g.fill(); g.stroke();
  g.strokeStyle = '#4a7a3a'; g.lineWidth = 5; g.beginPath(); g.roundRect(-210, -80, 420, 160, 10); g.stroke();
  g.beginPath(); g.ellipse(0, 0, 62, 70, 0, 0, 7); g.fillStyle = '#d8ecc8'; g.fill(); g.stroke(); star(g, 0, 0, 34, '#4a7a3a');
  for (const [px, py] of [[-170, -48], [170, 48]]) TXT(g, '50', px, py, 58, { color: '#2e5a24', stroke: null });
  TXT(g, '$50', 150, -46, 44, { color: '#2e5a24', stroke: null }); TXT(g, '$50', -150, 50, 44, { color: '#2e5a24', stroke: null }); g.restore(); }
function star(g, x, y, r, col) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = col; g.fill(); }
// impact burst with a word (SLAP!)
export function burst(g, x, y, age, str = 'SLAP!', o = {}) { const dur = o.dur ?? 0.6; if (age < 0 || age > dur) return; const k = ease.outBack(clamp(age / 0.1)), a = clamp((dur - age) / 0.2);
  g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(((o.rot ?? -8) + Math.sin(age * 25) * 2) * Math.PI / 180); g.scale(k * (o.s || 1), k * (o.s || 1));
  g.fillStyle = o.fill || '#fff06a'; g.strokeStyle = '#2a1c15'; g.lineWidth = 8; g.beginPath(); for (let i = 0; i < 18; i++) { const ang = i / 18 * Math.PI * 2, r = i % 2 ? 86 : 130; g.lineTo(Math.cos(ang) * r * 1.45, Math.sin(ang) * r); } g.closePath(); g.fill(); g.stroke();
  TXT(g, str, 0, 4, o.size || 78, { color: o.color || '#e8402a' }); g.restore(); }
// a little word card (2D)
export function card2d(g, x, y, w, h, str, o = {}) { g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.fillStyle = o.fill || '#fbf6ea'; g.strokeStyle = '#2a1c15'; g.lineWidth = o.lw || 5; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 8); g.fill(); g.stroke();
  if (str) TXT(g, str, 0, 2, o.size || h * 0.42, { color: o.ink || '#2a1c15', stroke: null, maxW: w * 0.86 }); g.restore(); }
// vignette
export function vignette(g, a = 0.6) { g.save(); const gr = g.createRadialGradient(540, 900, 260, 540, 900, 1150); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(12,8,20,${a})`); g.fillStyle = gr; g.fillRect(0, 0, E.W, E.H); g.restore(); }

// ---------------------------------------------------------------- 3D: people (generic toons, no likenesses)
// a plain tie on a bean's chest
function tie(b, col = '#b8302a') { const t = new THREE.Group(); const k = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.5, 4), toon(col)); k.rotation.x = Math.PI; k.position.y = -0.22; t.add(k, ball(0.06, col, 0, 0.04, 0, 8));
  const torso = b.parts.torso || b.parts.body || b.parts.chest; if (torso) { t.position.set(0, 0.3, 0.33); torso.add(t); } outline(t, { px: 2 }); return t; }
export function publisher(o = {}) { return bean({ name: 'Pub', outfit: 'labcoat', skin: 'fair', hair: 'swoop', hairColor: '#3a3438', browColor: '#2a2428', colors: { main: '#3a3f4c', legs: '#2e323c', feet: '#1a1416' }, seed: 31, ...o }); }
export function author(o = {}) { return bean({ name: 'Author', outfit: 'tee', skin: 'light', hair: 'curly', hairColor: '#7a5a3e', glasses: true, colors: { main: '#3f8a5a', print: null, legs: '#5a4a6a', feet: '#3a2a22' }, seed: 12, ...o }); }

// ---------------------------------------------------------------- 3D: props
const billTex = () => canvasTex(512, 224, (c, W, H) => { c.fillStyle = '#b8d8a0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#4a7a3a'; c.lineWidth = 8; c.strokeRect(14, 14, W - 28, H - 28);
  c.fillStyle = '#d8ecc8'; c.beginPath(); c.ellipse(W / 2, H / 2, 62, 74, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#4a7a3a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 16 : 36; c.lineTo(W / 2 + Math.cos(a) * q, H / 2 + Math.sin(a) * q); } c.fill();
  c.fillStyle = '#2e5a24'; c.font = '900 70px Nunito'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('50', 70, 60); c.fillText('50', W - 70, H - 56); c.font = '900 46px Nunito'; c.fillText('$50', W - 90, 60); c.fillText('$50', 90, H - 56); });
export function bill3d(s = 1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62 * s, 0.27 * s), toon('#ffffff', { map: billTex(), fresh: true, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.userData.noOutline = true; const g = new THREE.Group(); g.add(m); return g; }
const cardTex = (w) => canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a1c15'; c.lineWidth = 6; c.strokeRect(4, 4, W - 8, H - 8); if (w) { c.fillStyle = '#2a1c15'; c.font = '900 58px Nunito'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(w, W / 2, H / 2 + 4); } });
// a stack of n blank index cards (the top one can carry a word)
export function cardStack(n = 14, o = {}) { const g = new THREE.Group(); const r = rng(o.seed || 4); for (let i = 0; i < n; i++) { const c = rbox(0.5, 0.012, 0.26, i % 3 ? '#fbf6ea' : '#f2ead2', (r() - 0.5) * 0.04, 0.006 + i * 0.014, (r() - 0.5) * 0.03, 0.004); c.rotation.y = (r() - 0.5) * 0.25; g.add(c); }
  if (o.top) { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.24), toon('#ffffff', { map: cardTex(o.top), fresh: true })); t.rotation.x = -Math.PI / 2; t.position.y = n * 0.014 + 0.003; t.userData.noOutline = true; g.add(t); }
  outline(g, { px: 1.6 }); return g; }
// a plain book: cover in one colour, no art, no title
export function book(col = '#5aa04a', o = {}) { const g = new THREE.Group(); const w = o.w || 0.9, h = o.h || 1.2, d = o.d || 0.16;
  g.add(rbox(w, h, d, col, 0, 0, 0, 0.02), rbox(w * 0.94, h * 0.96, d * 0.8, '#fbf6ea', 0.03, 0, 0, 0.01)); g.children[1].position.z = 0; g.children[0].scale.z = 1; outline(g, { px: 2.2 }); return g; }
// plate of green eggs (two fried eggs, green yolks) and a ham
export function plate() { const g = new THREE.Group(); const p = cyl(0.62, 0.5, 0.08, '#fbfbf6', 0, 0.04, 0, 32); g.add(p);
  for (const [x, z] of [[-0.22, 0.12], [0.18, 0.2]]) { const w = ball(0.24, '#ffffff', x, 0.1, z, 20); w.scale.set(1, 0.18, 0.85); g.add(w); const y = ball(0.1, '#7acb3a', x, 0.13, z, 16); y.scale.y = 0.7; g.add(y); }
  const ham = ball(0.3, '#e88a8a', 0.05, 0.22, -0.22, 20); ham.scale.set(1.2, 0.75, 0.85); g.add(ham); const fat = ball(0.31, '#f6d2c8', 0.05, 0.22, -0.22, 20); fat.scale.set(1.0, 0.72, 0.82); fat.position.x = 0.12; g.add(fat);
  const bone = cyl(0.04, 0.04, 0.3, '#fbf6ea', 0.48, 0.24, -0.22, 8); bone.rotation.z = Math.PI / 2; g.add(bone, ball(0.06, '#fbf6ea', 0.64, 0.27, -0.22, 8), ball(0.06, '#fbf6ea', 0.64, 0.21, -0.22, 8));
  outline(g, { px: 2.2 }); return g; }

// ---------------------------------------------------------------- 3D: the office
const skyline = canvasTex(512, 384, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8ac0ec'); gr.addColorStop(1, '#d8ecf8'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
  const r = rng(9); for (let i = 0; i < 14; i++) { const w = 30 + r() * 40, h = 90 + r() * 220, x = i * 38 - 10; c.fillStyle = i % 2 ? '#9aaabc' : '#8696aa'; c.fillRect(x, H - h, w, h); c.fillStyle = 'rgba(255,255,255,.35)'; for (let y = H - h + 10; y < H - 10; y += 22) for (let xx = x + 6; xx < x + w - 8; xx += 12) c.fillRect(xx, y, 5, 9); } });
export function officeSet(T, o = {}) {
  const st = toonStage(T, { light: 'warm', fov: o.fov || 40, shadowSize: 7, target: [0, 1, 0] }); const g = new THREE.Group(); st.add(g);
  const wood = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#9a6a42'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(60,30,10,.35)'; c.lineWidth = 4; for (let y = 0; y < H; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }); wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(8, 8);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), toon('#ffffff', { map: wood })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; fl.userData.noOutline = true; g.add(fl);
  const wall = plane(30, 10, '#e8d8b8', 0, 5, -3.2); wall.receiveShadow = true; g.add(wall); g.add(plane(30, 0.9, '#c8a878', 0, 0.45, -3.18));
  // window with a generic skyline (right)
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.6), toon('#ffffff', { map: skyline, fresh: true, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.35 })); win.position.set(2.5, 2.7, -3.15); win.userData.noOutline = true; g.add(win);
  g.add(rbox(2.2, 0.12, 0.12, '#7a5032', 2.5, 1.86, -3.1, 0.02), rbox(2.2, 0.12, 0.12, '#7a5032', 2.5, 3.54, -3.1, 0.02), rbox(0.1, 1.6, 0.1, '#7a5032', 2.5, 2.7, -3.1, 0.02));
  const sh = PR.shelf({ w: 2.2, h: 2.8, seed: 5 }); sh.position.set(-2.4, 0, -2.75); g.add(sh);
  // desk (top at y = 1.0)
  const desk = new THREE.Group(); desk.add(rbox(3.0, 0.12, 1.3, '#6a3e22', 0, 1.0, 0, 0.03), rbox(0.9, 0.94, 1.2, '#5a3420', -1.0, 0.47, 0, 0.03), rbox(0.9, 0.94, 1.2, '#5a3420', 1.0, 0.47, 0, 0.03), rbox(1.2, 0.8, 0.06, '#5a3420', 0, 0.55, -0.55, 0.02));
  const pp = PR.papers ? PR.papers({ n: 6, seed: 3, spread: 0.6 }) : null; if (pp) { pp.position.set(-0.95, 1.06, -0.15); pp.scale.setScalar(0.7); desk.add(pp); }
  const stackP = new THREE.Group(); for (let i = 0; i < 10; i++) stackP.add(rbox(0.5, 0.02, 0.36, '#fbf6ea', (i % 3 - 1) * 0.01, i * 0.024, 0, 0.004)); stackP.position.set(0.35, 1.07, -0.25); desk.add(stackP);
  const lampG = new THREE.Group(); lampG.add(cyl(0.12, 0.14, 0.04, '#c9a14a', 0, 0, 0, 14), cyl(0.02, 0.02, 0.5, '#c9a14a', 0, 0.25, 0, 8)); const sh2 = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.18, 16, 1, true), toon('#2e7a4a', { side: THREE.DoubleSide })); sh2.position.y = 0.55; lampG.add(sh2); lampG.position.set(1.15, 1.07, -0.35); desk.add(lampG);
  outline(desk, { px: 2.2 }); g.add(desk); outline(g, { px: 2 });
  const bill = bill3d(1); bill.position.set(-0.15, 1.075, 0.25); bill.rotation.y = 0.12; g.add(bill);
  return { stage: st, group: g, desk, bill, paperStack: stackP };
}
