// Sir Nils Olav Short: shared 3D assets + 2D overlays (underscore = not auto-loaded).
// 2D chips/stamps/top caption from the hiccups Short. New: a toon king penguin (sash, medals, rank stripes), generic toon guards
// (plain dark uniform + a tall black fur hat, NO crests, badges or real insignia), a toon zoo plaza with a penguin rock pool and a
// plain EDINBURGH ZOO name board (text only, no brand art), a ceremonial sword prop (only ever taps a shoulder).
import { wordTime, rng, clamp, lerp, ease, prog, E, alpha } from '/engine/core.js';
import { THREE, toon, flat, outline, rbox, box, cyl, ball, plane, floor, blob, canvasTex, toonStage, INK } from '/kits/toon3d/toon.js';
import { bean, POSE, EXPR } from '/kits/toon3d/rig.js';
import { sunnySky } from '/kits/toon3d/sky.js';
import { T as TXT } from '/kits/toon3d/insert.js';
import { reactions as _reactions, anchor } from '/kits/toon3d/react.js';

export { THREE, toon, flat, outline, rbox, box, cyl, ball, plane, floor, blob, canvasTex, toonStage, INK, anchor, rng, TXT };
export { POSE, EXPR, clamp, lerp, ease, prog, E, alpha };

// time of a spoken word (nth occurrence), shot-local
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
// the kit's hook caption, top-centre (below the Shorts top bar). lines = [[[word, colour], ...], ...]; visible from frame 1 until `until`
export function topCaption(g, gt, lines, o = {}) {
  const until = o.until ?? 3.0; if (gt > until || gt < (o.from ?? -1)) return; const fade = clamp((until - gt) / 0.25), t0 = gt - (o.from ?? 0);
  g.save(); g.globalAlpha = fade;
  lines.forEach((parts, i) => { const y = (o.y ?? 300) + i * 120; const k = ease.outBack(clamp((t0 + 0.25 - i * 0.12) / 0.3)); g.save(); g.translate(540, y); g.scale(k, k); g.translate(-540, -y); richLine(g, parts, y, o.size ?? 104); g.restore(); });
  g.restore(); }
export function TXTsmall(g, s, x, y, size = 44, color = '#ffffff') { g.save(); g.font = `900 ${size}px Nunito`; g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = '#2a1c15'; g.strokeText(s, x, y); g.fillStyle = color; g.fillText(s, x, y); g.restore(); }
// a parchment scroll that unrolls downward (2D): lines of text
export function scrollCard(g, x, y, age, lines, o = {}) { if (age < 0) return; const k = ease.out(clamp(age / 0.6)), w = o.w || 620, H = (o.h || 560) * k; g.save(); g.translate(x, y); g.rotate((o.rot ?? -2) * Math.PI / 180);
  g.fillStyle = '#f4e6c2'; g.strokeStyle = '#2a1c15'; g.lineWidth = 8; g.fillRect(-w / 2, 0, w, H); g.strokeRect(-w / 2, 0, w, H);
  g.save(); g.beginPath(); g.rect(-w / 2, 0, w, H); g.clip(); lines.forEach(([s, size, c], i) => TXT(g, s, 0, 90 + i * 110, size, { color: c || '#5a2a1a', maxW: w * 0.86 })); g.restore();
  for (const yy of [0, H]) { g.beginPath(); g.roundRect(-w / 2 - 30, yy - 26, w + 60, 52, 26); g.fillStyle = '#e2cc98'; g.fill(); g.stroke(); }
  g.restore(); }
// a gold medal tag on a ribbon (2D), swinging
export function tag(g, str, x, y, age, o = {}) { if (age < 0) return; const k = ease.outBack(clamp(age / 0.35)); g.save(); g.translate(x, y); g.rotate(Math.sin(age * 4) * 0.08 * Math.exp(-age)); g.scale(k, k);
  g.strokeStyle = '#2a1c15'; g.lineWidth = 7; g.beginPath(); g.moveTo(-30, -150); g.lineTo(0, 0); g.lineTo(30, -150); g.stroke();
  g.font = `900 ${o.size || 58}px Nunito`; const w = g.measureText(str).width + 70; g.beginPath(); g.roundRect(-w / 2, 0, w, 100, 18); g.fillStyle = '#f2c83a'; g.fill(); g.lineWidth = 8; g.stroke();
  g.beginPath(); g.arc(-w / 2 + 28, 50, 10, 0, 7); g.fillStyle = '#2a1c15'; g.fill(); TXT(g, str, 12, 54, o.size || 58, { color: '#3a2a10' }); g.restore(); }

// ---------------------------------------------------------------- 3D: the king penguin
const sph = new THREE.SphereGeometry(1, 24, 16);
function lidEye(parent, pos, n, size, lidC) {
  const eg = new THREE.Group(); eg.position.copy(pos); eg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); eg.scale.set(size, size * 1.1, size * 0.6); parent.add(eg);
  const w = new THREE.Mesh(sph, toon('#fbf8f2', { emissive: new THREE.Color('#fbf8f2'), emissiveIntensity: 0.25 })); w.userData.outlinePx = 2; eg.add(w);
  const pg = new THREE.Group(); eg.add(pg); const p = new THREE.Mesh(sph, flat('#1a1214')); p.scale.set(0.4, 0.44, 0.1); p.position.z = 0.95; p.userData.noOutline = true; pg.add(p);
  const roll = new THREE.Group(); eg.add(roll); const lp = new THREE.Group(); roll.add(lp);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(1.1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(lidC)); lid.userData.noOutline = true; lp.add(lid);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.08, 6, 20, Math.PI).rotateX(Math.PI / 2), flat(INK)); rim.userData.noOutline = true; lp.add(rim);
  return { eg, pg, lp, roll };
}
// penguin({ sash, medals, stripes: 0..3, tagTxt, scale }) — ~1.75 units tall (a bit over half a guard's height), faces +Z.
// .update(t, { waddle, flapL, flapR, salute, lid, look:[x,y], puff, headTurn, headTilt, bow, blink })
export function penguin(o = {}) {
  const { seed = 1, scale = 1, sash = true, medals = 3, stripes = 0 } = o; const root = new THREE.Group(); const g = new THREE.Group(); g.scale.setScalar(scale); root.add(g);
  const body = new THREE.Group(); g.add(body); const blk = toon('#24262e'), wht = toon('#f6f4ee'), org = toon('#f2a22a'), yel = toon('#f8d860');
  const back = new THREE.Mesh(sph, blk); back.scale.set(0.5, 0.78, 0.46); back.position.y = 0.86; back.castShadow = true; body.add(back);
  const belly = new THREE.Mesh(sph, wht); belly.scale.set(0.44, 0.7, 0.4); belly.position.set(0, 0.8, 0.09); belly.castShadow = true; body.add(belly);
  const chest = new THREE.Mesh(sph, yel); chest.scale.set(0.27, 0.15, 0.1); chest.position.set(0, 1.2, 0.34); body.add(chest);
  const head = new THREE.Group(); head.position.set(0, 1.68, 0.04); body.add(head);
  const hd = new THREE.Mesh(sph, blk); hd.scale.set(0.33, 0.32, 0.32); hd.castShadow = true; head.add(hd);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(sph, org); ear.scale.set(0.05, 0.12, 0.09); ear.position.set(s * 0.27, -0.04, -0.06); ear.rotation.z = s * 0.3; head.add(ear); }
  const bill = new THREE.Group(); bill.position.set(0, -0.05, 0.28); head.add(bill); const b1 = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.5, 12), toon('#2a2a30')); b1.rotation.x = Math.PI / 2 + 0.25; b1.position.z = 0.22; bill.add(b1);
  const b2 = new THREE.Mesh(sph, org); b2.scale.set(0.045, 0.035, 0.16); b2.position.set(0, -0.045, 0.14); b2.rotation.x = 0.2; bill.add(b2);
  const eyes = [-1, 1].map(s => lidEye(head, new THREE.Vector3(s * 0.16, 0.08, 0.23), new THREE.Vector3(s * 0.55, 0.1, 0.83).normalize(), 0.09, '#2e3038'));
  const flip = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.46, 1.22, 0); body.add(p); const f = new THREE.Mesh(sph, blk); f.scale.set(0.07, 0.48, 0.18); f.position.y = -0.42; f.castShadow = true; p.add(f);
    const fw = new THREE.Mesh(sph, wht); fw.scale.set(0.02, 0.4, 0.14); fw.position.set(-s * 0.055, -0.4, 0.01); p.add(fw); return p; });
  for (const s of [-1, 1]) { const ft = new THREE.Mesh(sph, toon('#3a3434')); ft.scale.set(0.13, 0.05, 0.2); ft.position.set(s * 0.18, 0.04, 0.12); ft.castShadow = true; g.add(ft); }
  // rank stripes (chevrons) on its right flipper (screen left): yellow V shapes
  const chev = []; for (let i = 0; i < 3; i++) { const c = new THREE.Group(); for (const s of [-1, 1]) { const b = box(0.02, 0.05, 0.16, '#f2c83a', 0, 0, 0); b.rotation.x = s * 0.6; b.position.z = s * 0.055; c.add(b); } c.position.set(-0.075, -0.25 - i * 0.075, 0); c.visible = i < stripes; flip[0].add(c); chev.push(c); }
  // sash (red, gold edge) across the belly, and medals
  const sashG = new THREE.Group(); body.add(sashG); const sa = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.05, 6, 40, Math.PI * 0.9), toon('#c8282e')); sa.scale.set(1, 1.2, 0.95); sa.rotation.set(0.1, 0, -0.9); sa.position.set(0.02, 0.86, 0.05); sashG.add(sa);
  const se = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.012, 4, 40, Math.PI * 0.9), toon('#f2d060')); se.scale.copy(sa.scale); se.rotation.copy(sa.rotation); se.position.set(0.02, 0.86, 0.1); sashG.add(se); sashG.visible = sash;
  const medalG = new THREE.Group(); body.add(medalG); for (let i = 0; i < 6; i++) { const m = new THREE.Group(); const rb = box(0.07, 0.09, 0.015, ['#2a4ac8', '#c8282e', '#f2f2f2', '#2a8a4a', '#c8282e', '#2a4ac8'][i], 0, 0.06, 0); const d = cyl(0.045, 0.045, 0.02, '#f2c83a', 0, -0.03, 0, 16); d.rotation.x = Math.PI / 2; m.add(rb, d);
    m.scale.setScalar(0.8); m.position.set(0.1 + (i % 3) * 0.085, 1.0 - Math.floor(i / 3) * 0.13, 0.47 - (i % 3) * 0.02); m.rotation.y = 0.25; m.visible = i < medals; medalG.add(m); }
  root.add(blob(0.5, 0.3)); outline(g, { px: 2.8 });
  const blinkAt = (t) => { const tt = (t + seed * 1.37) % 3.3; return tt < 0.14 ? Math.sin((tt / 0.14) * Math.PI) : 0; };
  root.setRank = (n) => chev.forEach((c, i) => { c.visible = i < n; }); root.setMedals = (n) => medalG.children.forEach((m, i) => { m.visible = i < n; }); root.sash = sashG;
  root.update = (t, u = {}) => { const { waddle = 0, flapL = 0, flapR = 0, salute = 0, lid = 0.3, look = [0, 0], puff = 0, headTurn = 0, headTilt = 0, bow = 0, blink = true, lidAngle = 0 } = u;
    const w = Math.sin(t * 9 + seed); body.rotation.z = waddle * w * 0.14 + Math.sin(t * 1.3 + seed) * 0.02; body.position.y = waddle * Math.abs(w) * 0.05; body.rotation.x = bow * 0.35;
    const sc = 1 + puff * 0.12; body.scale.set(sc, 1 + puff * 0.06, sc);
    flip[0].rotation.z = -0.12 - flapR * (0.9 + Math.sin(t * 22) * 0.35) - salute * 2.3; flip[0].rotation.x = -salute * 0.5; flip[1].rotation.z = 0.12 + flapL * (0.9 + Math.sin(t * 22 + 1) * 0.35);
    head.rotation.set(-bow * 0.2 + Math.sin(t * 1.7 + seed) * 0.03, headTurn, headTilt);
    const bl = blink ? blinkAt(t) : 0; eyes.forEach((e, i) => { e.lp.rotation.x = lerp(-1.05, 1.5708, Math.max(lid, bl)); e.roll.rotation.z = (i ? 1 : -1) * lidAngle; e.pg.rotation.set(-look[1] * 0.4, look[0] * 0.5, 0); }); };
  root.head = head; root.eyes = eyes; root.headR = 0.33; root.update(0); return root;
}

// ---------------------------------------------------------------- 3D: generic guards
// a tall black fur hat on a bean's head (plain: no badge, no plume, no crest)
export function tallHat(b) { const h = b.parts.head; const g = new THREE.Group(); const fur = toon('#1c1c22');
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 1.15, 26), fur); c.position.y = 0.55; c.castShadow = true; g.add(c); const top = new THREE.Mesh(sph, fur); top.scale.set(0.5, 0.28, 0.5); top.position.y = 1.12; g.add(top);
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.025, 6, 28, Math.PI), toon('#2a2a2a')); strap.rotation.y = Math.PI / 2; strap.rotation.z = Math.PI; strap.position.y = 0.0; strap.scale.set(1, 1.2, 0.9); g.add(strap);
  g.position.set(0, 0.22, -0.02); h.add(g); outline(g, { px: 2.6 }); g.traverse(m => { m.castShadow = false; }); return g; }
export function guard(i = 0, o = {}) { const b = bean({ name: 'G' + i, outfit: 'uniform', skin: ['fair', 'light', 'tan', 'olive', 'brown', 'fair'][i % 6], hair: ['bowl', 'swoop', 'spiky', 'messy', 'curly', 'bowl'][i % 6], hairColor: ['#6a4a2a', '#c89a5a', '#2a2020', '#8a5a32'][i % 4],
  colors: { main: '#1e2230', trim: '#c8282e', belt: '#f2f2ea', legs: '#1e2230', legsTop: '#1e2230', gloves: '#f6f6f0' }, seed: 30 + i, ...o }); b.hat = tallHat(b); b.parts.head.traverse(m => { m.castShadow = false; }); return b; }
// a rifle-shaped drill prop, carried upright at the shoulder (never aimed)
export function drillRifle() { const g = new THREE.Group(); g.add(cyl(0.04, 0.05, 1.3, '#6a4228', 0, 0, 0, 8), cyl(0.022, 0.022, 0.6, '#3a3a40', 0, 0.9, 0, 8)); outline(g, { px: 2.2 }); return g; }
// a ceremonial sword (straight blade, gold guard). Only ever used to tap a shoulder.
export function sword() { const g = new THREE.Group(); const bl = rbox(0.06, 1.25, 0.015, '#e2e6ee', 0, 0.75, 0, 0.01); g.add(bl, rbox(0.3, 0.05, 0.06, '#e2b83a', 0, 0.1, 0, 0.02), cyl(0.03, 0.03, 0.22, '#8a5a2a', 0, -0.03, 0, 8), ball(0.045, '#e2b83a', 0, -0.15, 0, 10));
  outline(g, { px: 2.2 }); return g; }
// hold a prop in a bean's hand each frame (world space), pointing along `dir`
const _v = new THREE.Vector3(), _q = new THREE.Quaternion();
export function holdAt(b, side, prop, dir) { b.updateWorldMatrix(true, true); b.hand[side].getWorldPosition(_v); prop.position.copy(_v); _q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize()); prop.quaternion.copy(_q); }

// ---------------------------------------------------------------- 3D: the zoo
const signTex = (lines, bg = '#2e5a3a', ink = '#f4ecd2') => canvasTex(768, 256, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = ink; c.lineWidth = 12; c.strokeRect(14, 14, W - 28, H - 28);
  c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; let fs = 108; c.font = `900 ${fs}px Nunito`; while (c.measureText(lines).width > W - 90 && fs > 40) { fs -= 4; c.font = `900 ${fs}px Nunito`; } c.fillText(lines, W / 2, H / 2 + 6); });
export function nameBoard(txt = 'EDINBURGH ZOO') { const g = new THREE.Group(); for (const sx of [-1, 1]) g.add(cyl(0.08, 0.09, 2.6, '#5a3a22', sx * 1.5, 1.3, 0, 8));
  g.add(rbox(3.4, 1.15, 0.12, '#24402a', 0, 2.3, 0, 0.04)); const f = new THREE.Mesh(new THREE.PlaneGeometry(3.25, 1.05), toon('#ffffff', { map: signTex(txt), fresh: true })); f.position.set(0, 2.3, 0.065); f.userData.noOutline = true; g.add(f); outline(g, { px: 2.4 }); return g; }
const tree = (x, z, s = 1, c = '#4a8a3a') => { const g = new THREE.Group(); g.add(cyl(0.12 * s, 0.16 * s, 1.2 * s, '#7a5634', 0, 0.6 * s, 0, 8)); const b = ball(0.9 * s, c, 0, 1.7 * s, 0, 16); b.scale.y = 1.1; g.add(b); g.position.set(x, 0, z); return g; };
// zoo plaza: paving, a red carpet along Z, the penguin enclosure behind (rocks + blue pool + low rail), trees, an optional name board
export function zooSet(T, o = {}) {
  const st = toonStage(T, { light: 'sunny', fov: o.fov || 38, shadowSize: 9, target: [0, 0, 0] }); const sky = sunnySky(st, { clouds: 8, seed: o.seed || 4 });
  const g = new THREE.Group(); st.add(g); const r = rng(o.seed || 7);
  const pave = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#d8cdb8'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(120,100,80,0.35)'; c.lineWidth = 4; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(0, i * 64); c.lineTo(W, i * 64); c.stroke(); c.beginPath(); c.moveTo(i * 64 + (i % 2) * 32, 0); c.lineTo(i * 64 + (i % 2) * 32, H); c.stroke(); } });
  pave.wrapS = pave.wrapT = THREE.RepeatWrapping; pave.repeat.set(14, 10); const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), toon('#ffffff', { map: pave })); fl.rotation.x = -Math.PI / 2; fl.position.z = 4; fl.receiveShadow = true; fl.userData.noOutline = true; g.add(fl);
  if (o.carpet !== false) { const cp = floor(1.8, 30, '#c8282e', 0, 2); cp.position.y = 0.012; cp.receiveShadow = true; g.add(cp); }
  // enclosure: grass bank, grey rocks, blue pool, a low rail at z = -4
  g.add(floor(60, 20, '#86c656', 0, -18)); const water = floor(14, 3.2, '#5aaee0', 2, -6.2); water.position.y = 0.02; g.add(water);
  const rk = [toon('#a8a4a0'), toon('#94908c'), toon('#b8b2aa')]; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9 + r() * 1.3, 0), rk[i % 3]); m.position.set(-12 + i * 1.6 + r(), 0.2 + r() * 0.8, -9.5 - r() * 2.5); m.scale.y = 0.7 + r() * 0.6; m.castShadow = true; g.add(m); }
  for (let x = -14; x <= 14; x += 1.4) g.add(cyl(0.05, 0.05, 0.9, '#3a3a44', x, 0.45, -4.2, 6)); g.add(rbox(28, 0.07, 0.07, '#3a3a44', 0, 0.9, -4.2, 0.02));
  for (let i = 0; i < 8; i++) g.add(tree((i % 2 ? 1 : -1) * (7 + r() * 8), -13 - r() * 10, 1.1 + r() * 0.6));
  outline(g, { px: 2 });
  // background penguins on the rocks (small, unranked) + the name board: already outlined, added after
  const bg = []; if (o.flock !== false) for (let i = 0; i < 4; i++) { const p = penguin({ seed: 10 + i, scale: 0.55, sash: false, medals: 0 }); p.position.set(-5 + i * 3.2 + r(), 0.95, -9.2); p.rotation.y = (r() - 0.5) * 1.2; g.add(p); bg.push(p); }
  if (o.board) { const b = nameBoard(); b.position.set(o.board[0], 0, o.board[1]); b.rotation.y = o.board[2] || 0; g.add(b); }
  return { stage: st, sky, group: g, update(t) { bg.forEach((p, i) => p.update(t + i, { waddle: 0, lid: 0.4 })); } };
}
