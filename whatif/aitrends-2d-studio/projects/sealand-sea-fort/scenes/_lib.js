// Hiccups Short: shared 3D assets + 2D overlays (underscore = not auto-loaded). Base copied from the Toledo War Short;
// the farmer, the hog, the farmyard, the doctor's office, the record trophy and the HIC! overlays are appended at the end.
// Two generic toon governors (no likenesses), the border strip with its TOLEDO sign, a river with two militias,
// a snowy pine wilderness, copper/iron rocks. 2D chips/stamps/top caption copied from the octopus Short.
import { wordTime, rng, clamp, lerp, ease, prog, E, alpha } from '/engine/core.js';
import { THREE, toon, flat, outline, rbox, box, cyl, ball, plane, floor, blob, canvasTex, toonStage, INK } from '/kits/toon3d/toon.js';
import { bean, POSE, EXPR } from '/kits/toon3d/rig.js';
import { sunnySky } from '/kits/toon3d/sky.js';
import { T as TXT } from '/kits/toon3d/insert.js';
import { reactions as _reactions, anchor } from '/kits/toon3d/react.js';

export { THREE, toon, flat, outline, rbox, box, cyl, ball, plane, floor, blob, canvasTex, toonStage, INK, anchor, rng };

// time of a spoken word (nth occurrence), shot-local
export const at = (info, word, fb = 0, nth = 1) => { let after = info.shot.start - 0.1, g = null; for (let i = 0; i < nth; i++) { g = wordTime(word, after); if (g == null) return fb; after = g + 0.05; } return g - info.shot.start; };
export const fxr = (g, t, s, list) => _reactions(g, t, s, list.map(f => (f.fx === 'sparkle' && f.until == null ? { ...f, until: f.at + 1.0 } : f)));

// ---------------------------------------------------------------- 2D
export function chip(g, str, x, y, age, o = {}) { if (age < 0) return; const k = ease.outBack(clamp(age / 0.3)); const size = o.size || 64; g.save(); g.translate(x, y); g.rotate((o.rot || 0) * Math.PI / 180); g.scale(k, k);
  g.font = `900 ${size}px Nunito`; const w = g.measureText(str).width + size * 0.9, h = size * 1.45; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fillStyle = o.color || '#ffd23a'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2a1c15'; g.stroke();
  TXT(g, str, 0, 2, size, { color: o.ink || '#2a1c15' }); g.restore(); }
export function stamp(g, str, x, y, age, o = {}) { if (age < 0) return; if (o.until != null && age > o.until) return; const k = clamp(age / 0.18); const s = lerp(2.4, 1, ease.out(k)); g.save(); g.globalAlpha = k; g.translate(x, y); g.rotate((o.rot ?? -8) * Math.PI / 180); g.scale(s, s);
  const size = o.size || 84; g.font = `900 ${size}px Nunito`; const w = Math.min(g.measureText(str).width, E.W * 0.86) + size * 0.7, h = size * 1.35; g.lineWidth = 12; g.strokeStyle = o.color || '#e8402a'; g.strokeRect(-w / 2, -h / 2, w, h);
  g.fillStyle = 'rgba(255,255,255,.88)'; g.fillRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16); TXT(g, str, 0, 4, size, { color: o.color || '#e8402a', maxW: E.W * 0.84 }); g.restore(); }
export function richLine(g, parts, y, size) {
  g.save(); g.font = `900 ${size}px "Nunito", sans-serif`; const ws = parts.map(([s]) => g.measureText(s).width); const sp = g.measureText(' ').width; const tot = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  let x = E.W / 2 - tot / 2; parts.forEach(([s, c], i) => { TXT(g, s, x + ws[i] / 2, y, size, { color: c, stroke: '#2a1c15' }); x += ws[i] + sp; }); g.restore(); }
// frame-1 top caption: 2 lines centre-top, HICCUPS gold, 68 YEARS red; visible 0..3.5 s (gt = global time)
export function topCaption(g, gt, o = {}) {
  const until = o.until ?? 3.5; if (gt > until) return; const fade = clamp((until - gt) / 0.25);
  const k1 = ease.outBack(clamp((gt + 0.25) / 0.3)), k2 = ease.outBack(clamp((gt + 0.08) / 0.3));
  g.save(); g.globalAlpha = fade;
  g.save(); g.translate(540, 300); g.scale(k1, k1); g.translate(-540, -300); richLine(g, [['HICCUPS', '#ffd23a'], ['for', '#ffffff']], 300, 84); g.restore();
  g.save(); g.translate(540, 410); g.scale(k2, k2); g.translate(-540, -410); richLine(g, [['68 YEARS', '#ff4a3a'], ['straight', '#ffffff']], 410, 84); g.restore();
  g.restore();
}
// speech bubble with a taunt (2D), pointing down to (x, y)
export function bubble(g, str, x, y, age, o = {}) { if (age < 0) return; if (o.until != null && age > o.until) return; const k = ease.outBack(clamp(age / 0.25)); const size = o.size || 54;
  g.save(); g.translate(x, y - (o.lift || 120)); g.scale(k, k); g.rotate((o.rot || 0) * Math.PI / 180); g.font = `900 ${size}px Nunito`; const w = g.measureText(str).width + size, h = size * 1.6;
  g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 24); g.moveTo(-14 * (o.dir || 1), h / 2 - 2); g.lineTo(-4 * (o.dir || 1) - 30 * (o.dir || 1), h / 2 + 34); g.lineTo(18 * (o.dir || 1), h / 2 - 2);
  g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#2a1c15'; g.stroke(); TXT(g, str, 0, 2, size, { color: o.color || '#2a1c15' }); g.restore(); }
// staring-contest lightning between two eye points
export function zap(g, a, b, t, o = {}) { const n = 9; g.save(); g.lineJoin = 'round'; for (const [lw, col] of [[16, '#2a1c15'], [8, o.color || '#ffe14a']]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath();
  for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u) + (i % n ? Math.sin(i * 2.1 + Math.floor(t * 14) * 1.7) * 26 : 0); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } g.restore(); }
// a little penknife icon (closed blade) — the only "weapon" ever shown, and only as an icon
export function penknife(g, x, y, s, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineWidth = 8; g.strokeStyle = '#2a1c15';
  g.beginPath(); g.roundRect(-90, -22, 180, 44, 22); g.fillStyle = '#c8402a'; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-60, -22); g.lineTo(70, -22); g.lineTo(40, -48); g.lineTo(-60, -40); g.closePath(); g.fillStyle = '#d8dde4'; g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(-14, -6, 28, 12); g.fillRect(-6, -14, 12, 28); g.restore(); }
// rosette ribbon "consolation prize"
export function rosette(g, x, y, s, age, txt = 'UP') { if (age < 0) return; const k = ease.outBack(clamp(age / 0.35)); g.save(); g.translate(x, y); g.scale(s * k, s * k); g.rotate(Math.sin(age * 3) * 0.06);
  g.lineWidth = 7; g.strokeStyle = '#2a1c15'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, 20); g.lineTo(d * 60, 200); g.lineTo(d * 30, 180); g.lineTo(d * 8, 210); g.lineTo(d * 10, 40); g.closePath(); g.fillStyle = '#4a7ad8'; g.fill(); g.stroke(); }
  g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 92 : 110; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = '#6a9af0'; g.fill(); g.stroke();
  g.beginPath(); g.arc(0, 0, 64, 0, 7); g.fillStyle = '#f2f6ff'; g.fill(); g.stroke(); TXT(g, txt, 0, 4, 56, { color: '#2a4a9a' }); g.restore(); }

// the "bad map" card (2D): an old map, lakes, the two survey lines and the strip between them
export function mapCard(g, t, o = {}) {
  const k = ease.outBack(clamp(t / 0.4)); g.save(); g.translate(540, 900); g.scale(k, k); g.rotate(-0.03);
  g.fillStyle = '#efe0b8'; g.strokeStyle = '#2a1c15'; g.lineWidth = 10; g.beginPath(); g.roundRect(-460, -520, 920, 1040, 30); g.fill(); g.stroke();
  g.fillStyle = 'rgba(160,120,60,0.18)'; for (let i = 0; i < 40; i++) { const r = rng(i + 3); g.beginPath(); g.arc((r() - 0.5) * 860, (r() - 0.5) * 980, 6 + r() * 30, 0, 7); g.fill(); }
  // Lake Michigan (tall blob, left) and Lake Erie (diagonal, right)
  const lake = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = '#7ab8e8'; g.fill(); g.lineWidth = 6; g.stroke(); };
  const lmY = lerp(0, -170, ease.inOut(prog(t, o.wrongAt ?? 99, (o.wrongAt ?? 99) + 0.5)));   // the wrong map: the lake slides north
  lake([[-360, -430 + lmY], [-250, -440 + lmY], [-220, -200 + lmY], [-240, 60 + lmY], [-290, 140 + lmY], [-340, 60 + lmY], [-380, -200 + lmY]]);
  lake([[60, 160], [200, 90], [380, 10], [430, 40], [300, 150], [120, 250], [40, 230]]);
  TXT(g, 'LAKE', -300, -120 + lmY, 34, { color: '#1e4a7a' }); TXT(g, 'ERIE', 260, 90, 34, { color: '#1e4a7a' });
  // two survey lines: the strip between them
  const s1 = prog(t, o.linesAt ?? 0.5, (o.linesAt ?? 0.5) + 0.5), s2 = prog(t, (o.linesAt ?? 0.5) + 0.3, (o.linesAt ?? 0.5) + 0.8);
  const yA = 140, yB = 60;
  if (s2 > 0) { g.save(); g.globalAlpha = s2; g.fillStyle = 'rgba(255,200,40,0.55)'; g.beginPath(); g.moveTo(-240, yA); g.lineTo(-240 + 520 * s2, yA - 20 * s2); g.lineTo(-240 + 520 * s2, yB - 80 * s2); g.lineTo(-240, yB); g.closePath(); g.fill(); g.restore(); }
  g.setLineDash([26, 18]); g.lineWidth = 9; g.strokeStyle = '#c8302a'; g.beginPath(); g.moveTo(-240, yA); g.lineTo(-240 + 520 * s1, yA - 20 * s1); g.stroke();
  g.strokeStyle = '#2a5ac8'; g.beginPath(); g.moveTo(-240, yB); g.lineTo(-240 + 520 * s2, yB - 80 * s2); g.stroke(); g.setLineDash([]);
  if (s2 >= 1) { TXT(g, 'OHIO', -40, 330, 64, { color: '#c8302a' }); TXT(g, 'MICHIGAN', -60, -160, 64, { color: '#2a5ac8' }); }
  g.beginPath(); g.arc(270, 60, 16, 0, 7); g.fillStyle = '#2a1c15'; g.fill(); TXT(g, 'Toledo', 330, 110, 36, { color: '#2a1c15' });
  g.restore();
}
// scoreboard card (2D): rows [label, value]
export function scoreCard(g, t, rows, o = {}) {
  const k = ease.outBack(clamp(t / 0.35)); g.save(); g.translate(540, o.y ?? 860); g.scale(k, k); g.rotate((o.rot ?? -2) * Math.PI / 180);
  const H = 130 + rows.length * 130; g.fillStyle = '#23402e'; g.strokeStyle = '#2a1c15'; g.lineWidth = 12; g.beginPath(); g.roundRect(-430, -H / 2, 860, H, 28); g.fill(); g.stroke();
  g.strokeStyle = '#c89a4a'; g.lineWidth = 8; g.beginPath(); g.roundRect(-405, -H / 2 + 25, 810, H - 50, 18); g.stroke();
  TXT(g, o.title || 'THE TOLEDO WAR', 0, -H / 2 + 85, 56, { color: '#ffd23a' });
  rows.forEach(([l, v], i) => { const a = clamp((t - 0.35 - i * 0.35) / 0.2); if (a <= 0) return; g.save(); g.globalAlpha = a; const y = -H / 2 + 200 + i * 130;
    g.font = '900 64px Nunito'; g.textAlign = 'left'; g.fillStyle = '#f2ead6'; g.fillText(l, -360, y + 22); g.textAlign = 'right'; g.fillStyle = o.valColor?.[i] || '#ffffff'; g.fillText(v, 360, y + 22); g.restore(); });
  g.restore(); }

// ---------------------------------------------------------------- 3D: people
// a stovepipe hat on a bean's head
export function topHat(b, color = '#2a2430', band = '#8a2a2a') { const h = b.parts.head; const g = new THREE.Group();
  g.add(cyl(0.6, 0.6, 0.05, color, 0, 0, 0, 28), cyl(0.36, 0.38, 0.62, color, 0, 0.32, 0, 24), cyl(0.385, 0.385, 0.1, band, 0, 0.08, 0, 24)); g.position.set(0, 0.36, -0.02); g.rotation.x = -0.12; h.add(g); outline(g, { px: 2.8 }); return g; }
// OHIO governor: older, grey sideburns, red-brown coat. MICHIGAN governor: the young one, swoop hair, navy coat. Both generic.
export function govOH(o = {}) { const b = bean({ name: 'OH', outfit: 'uniform', skin: 'fair', hair: 'horseshoe', hairColor: '#b8b0a8', browColor: '#8a827a', moustache: '#b8b0a8', colors: { main: '#a8402e', legs: '#3a2c28', belt: '#2a2024' }, seed: 11, ...o }); topHat(b, '#2a2430', '#a8402e'); return b; }
export function govMI(o = {}) { const b = bean({ name: 'MI', outfit: 'uniform', skin: 'light', hair: 'swoop', hairColor: '#5a3a22', colors: { main: '#2e4e8e', legs: '#2a2e3a', belt: '#1e2030' }, scale: 0.94, headScale: [1.06, 1.06, 1.06], seed: 23, ...o }); topHat(b, '#22283a', '#2e4e8e'); return b; }
export const militia = (side, i, o = {}) => bean({ name: `${side}${i}`, outfit: 'uniform', skin: ['fair', 'tan', 'light', 'olive', 'brown'][i % 5], hair: ['bowl', 'curly', 'spiky', 'messy', 'swoop'][i % 5], head: i % 2 ? 'cap' : 'none', headColor: side === 'OH' ? '#7a2a22' : '#22305a',
  colors: { main: side === 'OH' ? ['#b04a34', '#9a3a2a'][i % 2] : ['#3a5a9a', '#2e4a82'][i % 2], legs: '#3a3430' }, seed: 60 + i + (side === 'OH' ? 0 : 20), ...o });
export const civilian = (o = {}) => bean({ outfit: 'tunic', skin: 'fair', hair: 'curly', colors: { main: '#7a8a4a', legs: '#4a3a2a' }, seed: 5, ...o });
// a musket: long stick + barrel (a prop, aimed only at the sky)
export function musket() { const g = new THREE.Group(); g.add(cyl(0.035, 0.035, 1.6, '#6a4228', 0, 0, 0, 8), cyl(0.02, 0.02, 0.9, '#3a3a40', 0, 1.1, 0, 8)); outline(g, { px: 2.2 }); return g; }
// a plain pennant on a pole (no real flags): solid colour
export function pennant(color) { const g = new THREE.Group(); g.add(cyl(0.035, 0.035, 3.2, '#6a4a2a', 0, 1.6, 0, 8)); const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1.1, -0.3); s.lineTo(0, -0.6); s.closePath();
  const f = new THREE.Mesh(new THREE.ShapeGeometry(s), toon(color, { side: THREE.DoubleSide })); f.position.set(0.03, 3.15, 0); g.add(f); g.flag = f; outline(g, { px: 2 }); return g; }

// ---------------------------------------------------------------- 3D: sets
const signTex = (txt, bg = '#f2e3bd', ink = '#2a1c15') => canvasTex(512, 200, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(120,80,40,0.25)'; for (let i = 0; i < 6; i++) c.fillRect(0, 20 + i * 32, W, 3);
  c.strokeStyle = ink; c.lineWidth = 12; c.strokeRect(8, 8, W - 16, H - 16); c.font = '900 120px Nunito'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = ink; c.fillText(txt, W / 2, H / 2 + 6); });
export function signPost(txt = 'TOLEDO', o = {}) { const g = new THREE.Group(); const W = o.w || 1.5;
  g.add(cyl(0.06, 0.07, 1.9, '#7a5a3a', 0, 0.95, 0, 8)); const Y = o.h || 1.75; g.children[0].scale.y = Y / 1.75; g.children[0].position.y = Y * 0.54; const b = rbox(W, W * 0.4, 0.1, '#c9a46a', 0, Y, 0, 0.03); g.add(b);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.94, W * 0.36), toon('#ffffff', { map: signTex(txt), fresh: true })); f.position.set(0, Y, 0.056); f.userData.noOutline = true; g.add(f);
  const bk = f.clone(); bk.rotation.y = Math.PI; bk.position.z = -0.056; g.add(bk); outline(g, { px: 2.4 }); return g; }
const tree = (x, z, s = 1, c = '#4a8a3a') => { const g = new THREE.Group(); g.add(cyl(0.12 * s, 0.16 * s, 1.2 * s, '#7a5634', 0, 0.6 * s, 0, 8)); const b = ball(0.9 * s, c, 0, 1.7 * s, 0, 16); b.scale.y = 1.1; g.add(b); g.position.set(x, 0, z); return g; };
// border set: sunny field, a dirt strip running away from camera (the Toledo Strip) with its sign; Ohio left (-X), Michigan right (+X)
export function borderSet(T, o = {}) {
  const st = toonStage(T, { light: 'sunny', fov: o.fov || 38, shadowSize: 8, target: [0, 0, 0] }); const sky = sunnySky(st, { clouds: 8, seed: o.seed || 4 });
  const g = new THREE.Group(); st.add(g); const r = rng(o.seed || 7);
  g.add(floor(80, 80, '#8acb5a', -20, 0), floor(80, 80, '#7cbf52', 20, 0));
  const strip = floor(1.5, 80, '#c8a46a', 0, -30); strip.position.y = 0.012; strip.receiveShadow = true; g.add(strip);
  for (const sx of [-1, 1]) for (let z = 3; z > -40; z -= 2.2) { const p = cyl(0.05, 0.05, 0.6, '#f2ead6', sx * 0.8, 0.3, z, 6); g.add(p); }
  const gm = [toon('#6ab04a'), toon('#5a9e3e')]; for (let i = 0; i < 120; i++) { const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.4, 5), gm[i % 2]); const x = (r() - 0.5) * 26; if (Math.abs(x) < 1.1) continue; tuft.position.set(x, 0.18, 4 - r() * 30); tuft.userData.noOutline = true; g.add(tuft); }
  for (let i = 0; i < 10; i++) { const x = (i % 2 ? 1 : -1) * (5 + r() * 9); g.add(tree(x, -10 - r() * 22, 0.9 + r() * 0.6, i % 3 ? '#4a8a3a' : '#5a9a44')); }
  const sign = signPost('TOLEDO', { w: 1.1, h: 1.15 }); sign.position.set(0, 0, -0.5); g.add(sign); outline(g, { px: 2 });
  return { stage: st, sky, sign, group: g };
}
// the Maumee River: a wide blue band across the frame (along X); Michigan bank far (-Z), Ohio bank near (+Z)
export function riverSet(T, o = {}) {
  const st = toonStage(T, { light: 'sunny', fov: o.fov || 40, shadowSize: 12, target: [0, 0, 0] }); const sky = sunnySky(st, { clouds: 7, seed: 9 });
  const g = new THREE.Group(); st.add(g); g.add(floor(120, 40, '#86c656', 0, 22), floor(120, 40, '#7aba50', 0, -26));
  const wt = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#4a9ad8'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 5; for (let i = 0; i < 10; i++) { c.beginPath(); const y = (i * 53) % H, x = (i * 97) % W; c.moveTo(x, y); c.quadraticCurveTo(x + 20, y - 8, x + 40, y); c.stroke(); } });
  wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(20, 2); const water = new THREE.Mesh(new THREE.PlaneGeometry(120, 12), toon('#ffffff', { map: wt })); water.rotation.x = -Math.PI / 2; water.position.set(0, 0.02, -4); water.userData.noOutline = true; g.add(water);
  for (const z of [2.05, -10.05]) { const bank = floor(120, 0.5, '#c8a46a', 0, z); bank.position.y = 0.03; g.add(bank); }
  const r = rng(3); for (let i = 0; i < 12; i++) g.add(tree((r() - 0.5) * 50, -15 - r() * 14, 0.9 + r() * 0.5));
  outline(g, { px: 2 }); return { stage: st, sky, water, wt, group: g, update(t) { wt.offset.x = t * 0.06; } };
}
// the Upper Peninsula: snowy ground, dark pines, a grey sky; snow falls in 2D
export function pine(s = 1) { const g = new THREE.Group(); g.add(cyl(0.1 * s, 0.14 * s, 0.8 * s, '#5a3a22', 0, 0.4 * s, 0, 8));
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry((1.0 - i * 0.25) * s, 1.3 * s, 10), toon(i === 2 ? '#3a6a52' : '#2e5a44')); c.position.y = (0.9 + i * 0.75) * s; c.castShadow = true; g.add(c);
    const cap = new THREE.Mesh(new THREE.ConeGeometry((0.55 - i * 0.12) * s, 0.45 * s, 10), toon('#f4f8ff')); cap.position.y = (1.35 + i * 0.75) * s; g.add(cap); } return g; }
export function snowSet(T, o = {}) {
  const st = toonStage(T, { light: 'day', fov: o.fov || 38, shadowSize: 10, target: [0, 0, 0], bg: ['#8a9ab8', '#c8d4e4', '#eef2f8'], fog: [14, 60, '#d8e0ec'], ambient: 1.3 });
  const g = new THREE.Group(); st.add(g); g.add(floor(160, 160, '#f2f6fc', 0, 0)); const r = rng(o.seed || 5);
  for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 40, z = 2 - r() * 34; if (Math.abs(x) < 2.6 && z > -4) continue; const p = pine(0.9 + r() * 0.9); p.position.set(x, 0, z); g.add(p); }
  for (let i = 0; i < 14; i++) { const m = ball(0.4 + r() * 0.6, '#e6ecf6', (r() - 0.5) * 20, 0, -r() * 20); m.scale.y = 0.4; g.add(m); }
  outline(g, { px: 2 }); return { stage: st, group: g };
}
// 2D falling snow
export function snow(g, t, o = {}) { const n = o.n || 70; g.save(); g.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < n; i++) { const r = rng(i + 11); const sp = 90 + r() * 120; const x = (r() * E.W + Math.sin(t * 1.3 + i) * 30 + t * (o.wind || 40)) % E.W, y = (r() * E.H + t * sp) % E.H;
  g.beginPath(); g.arc(x, y, 3 + r() * 6, 0, 7); g.fill(); } g.restore(); }
// a rock with copper (orange) and iron (grey-red) veins; .crack(k) splits it open, nuggets glow
export function oreRock(o = {}) { const g = new THREE.Group(); const parts = [];
  for (const sx of [-1, 1]) { const h = new THREE.Group(); const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2, 1), toon('#7a7682')); m.scale.set(0.75, 1, 1); m.position.x = sx * 0.5; m.castShadow = true; h.add(m); g.add(h); parts.push(h); }
  const nug = []; const r = rng(4); for (let i = 0; i < 14; i++) { const cu = i % 3 !== 2; const n = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16 + r() * 0.12, 0), toon(cu ? '#e07a32' : '#9a4a3e', { fresh: true, emissive: new THREE.Color(cu ? '#ff8a3a' : '#7a3a30'), emissiveIntensity: 0 }));
    n.position.set((r() - 0.5) * 0.5, 0.3 + r() * 1.6, (r() - 0.5) * 0.9); g.add(n); nug.push(n); }
  outline(g, { px: 2.4 }); g.position.y = 0.9;
  g.crack = (k) => { parts[0].position.x = -k * 0.55; parts[1].position.x = k * 0.55; parts[0].rotation.z = k * 0.15; parts[1].rotation.z = -k * 0.15; nug.forEach(n => { n.material.emissiveIntensity = k * 0.6; }); };
  return g; }
// a pile of copper nuggets (the jackpot)
export function copperPile(o = {}) { const g = new THREE.Group(); const r = rng(o.seed || 8); const mats = [toon('#e07a32', { emissive: new THREE.Color('#ff8a3a'), emissiveIntensity: 0.25 }), toon('#c8642a', { emissive: new THREE.Color('#ff7a2a'), emissiveIntensity: 0.15 }), toon('#9a4a3e')];
  for (let i = 0; i < 90; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 1.7; const y = Math.max(0, (1.7 - d) * 0.9) * r() + 0.1; const n = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2 + r() * 0.18, 0), mats[i % 3]);
    n.position.set(Math.cos(a) * d, y, Math.sin(a) * d * 0.8); n.rotation.set(r() * 3, r() * 3, 0); n.castShadow = true; g.add(n); }
  const top = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.5, 12), toon('#c8642a')); top.position.y = 0.6; top.scale.z = 0.8; g.add(top); outline(g, { px: 2 }); g.topY = 1.35; return g; }
export function pickaxe() { const g = new THREE.Group(); g.add(cyl(0.04, 0.045, 1.4, '#7a5634', 0, 0.7, 0, 8)); const head = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 6, 16, Math.PI * 0.8), toon('#8a8e96')); head.rotation.z = Math.PI * 0.1; head.position.y = 1.0; g.add(head); outline(g, { px: 2.2 }); return g; }
// a generic domed congress building (no real building, no emblem)
export function domeHall() { const g = new THREE.Group(); g.add(rbox(7, 2.2, 3, '#f2ede2', 0, 1.1, 0, 0.05), rbox(7.6, 0.3, 3.4, '#e2dccc', 0, 2.35, 0, 0.04));
  for (let i = 0; i < 8; i++) g.add(cyl(0.16, 0.18, 2.0, '#fbf8f0', -3.0 + i * 0.857, 1.1, 1.55, 12));
  g.add(cyl(1.3, 1.5, 0.9, '#f2ede2', 0, 2.9, 0, 24)); const d = new THREE.Mesh(new THREE.SphereGeometry(1.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon('#f8f4ea')); d.position.y = 3.35; g.add(d); g.add(cyl(0.12, 0.16, 0.6, '#f2ede2', 0, 4.9, 0, 10));
  outline(g, { px: 2.2 }); return g; }
export { POSE, EXPR, clamp, lerp, ease, prog, E, alpha };

// =====================================================================================================================
// HICCUPS SHORT ADDITIONS
// =====================================================================================================================
// a straw hat (brim + crown + band) on a bean's head; returns the hat group (pop it off on a hic)
export function strawHat(b) { const h = b.parts.head; const g = new THREE.Group(); g.add(cyl(0.72, 0.72, 0.05, '#e8c46a', 0, 0, 0, 30), cyl(0.36, 0.42, 0.34, '#e2bc5e', 0, 0.18, 0, 24), cyl(0.43, 0.43, 0.08, '#8a3a2a', 0, 0.06, 0, 24));
  g.position.set(0, 0.4, -0.02); g.rotation.x = -0.1; h.add(g); outline(g, { px: 2.6 }); g.traverse(m => { m.castShadow = false; }); g.base = g.position.clone(); return g; }
// the farmer (generic 1920s toon farmer: plaid-ish shirt, straw hat)
export function farmer(o = {}) { const b = bean({ name: 'Farmer', outfit: 'tee', skin: 'fair', hair: 'bowl', hairColor: '#8a5a32', moustache: '#8a5a32', colors: { main: '#c8483a', print: '#c8483a', legs: '#3a5a8a' }, seed: 17, ...o }); b.hat = strawHat(b); b.parts.head.traverse(m => { m.castShadow = false; }); return b; }
export const kid = (i) => bean({ name: 'kid' + i, outfit: 'tee', skin: ['fair', 'light', 'fair', 'olive'][i % 4], hair: ['bowl', 'pigtails', 'curly', 'bob', 'spiky', 'messy', 'bun', 'swoop'][i % 8], hairColor: ['#8a5a32', '#c89a5a', '#5a3a22', '#e0c080'][i % 4],
  colors: { main: ['#e8a03a', '#4a9ad8', '#7ac05a', '#d86a9a', '#9a7ad8', '#e8d04a', '#4ac0b0', '#e86a4a'][i % 8], legs: '#3a4a6a' }, scale: 0.5 + (i % 4) * 0.06, headScale: [1.15, 1.15, 1.15], seed: 80 + i });
export const doctor = (o = {}) => bean({ name: 'Doc', outfit: 'labcoat', skin: 'tan', hair: 'horseshoe', hairColor: '#9a948c', glasses: true, colors: { main: '#f4f2ec', legs: '#3a3f4a' }, seed: 44, ...o });
export const wife = (o = {}) => bean({ name: 'Wife', outfit: 'tee', skin: 'fair', hair: 'bun', hairColor: '#6a4a2a', colors: { main: '#6a9a5a', legs: '#6a9a5a' }, seed: 52, ...o });
// a toon hog (~350 lb, big and pink): .update(t, { tilt, blink }) ; faces +Z
export function hog(o = {}) { const g = new THREE.Group(), pink = '#f2a0a8', dk = '#d8848e'; const r = new THREE.Group(); g.add(r); g.rig = r;
  const body = ball(1, pink, 0, 1.0, 0, 28); body.scale.set(0.95, 0.85, 1.35); r.add(body);
  const head = new THREE.Group(); head.position.set(0, 1.25, 1.2); r.add(head); const hd = ball(0.62, pink, 0, 0, 0, 24); head.add(hd);
  const sn = cyl(0.3, 0.32, 0.22, dk, 0, -0.08, 0.55, 20); sn.rotation.x = Math.PI / 2; head.add(sn); for (const s of [-1, 1]) { const n = ball(0.06, '#6a3a3e', s * 0.11, -0.08, 0.67, 10); n.userData.noOutline = true; head.add(n); }
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.36, 4), toon(dk)); e.position.set(s * 0.36, 0.5, 0.05); e.rotation.set(-0.3, 0, -s * 0.5); head.add(e);
    const w = ball(0.11, '#fbf8f2', s * 0.22, 0.2, 0.5, 12); head.add(w); const p = ball(0.06, '#1a1214', s * 0.22, 0.2, 0.59, 10); p.userData.noOutline = true; head.add(p); }
  for (const [x, z] of [[-0.5, 0.75], [0.5, 0.75], [-0.5, -0.75], [0.5, -0.75]]) r.add(cyl(0.16, 0.14, 0.6, dk, x, 0.3, z, 12));
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 6, 14, Math.PI * 1.6), toon(dk)); tail.position.set(0, 1.25, -1.35); r.add(tail);
  outline(g, { px: 2.8 }); g.head = head; g.headR = 0.62; g.height = 2.2;
  g.update = (t, u = {}) => { r.rotation.z = u.tilt || 0; head.rotation.x = Math.sin(t * 2) * 0.05; tail.rotation.z = t * 6; }; return g; }
// a red barn
export function barn() { const g = new THREE.Group(); g.add(rbox(4.2, 3.0, 3.4, '#b8402e', 0, 1.5, 0, 0.05));
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 3.6, 3, 1), toon('#5a3a32')); roof.rotation.set(0, 0, Math.PI / 2); roof.rotation.y = Math.PI / 2; roof.scale.set(1, 1, 0.6); roof.position.y = 3.5; g.add(roof);
  g.add(rbox(1.6, 2.0, 0.08, '#f2ead6', 0, 1.0, 1.72, 0.02), rbox(1.4, 1.8, 0.09, '#9a3424', 0, 1.0, 1.74, 0.02)); outline(g, { px: 2.2 }); return g; }
// farmyard: sunny sky, grass, barn, fence, a few trees
export function farmSet(T, o = {}) {
  const st = toonStage(T, { light: 'sunny', fov: o.fov || 38, shadowSize: 8, target: [0, 0, 0] }); const sky = sunnySky(st, { clouds: 8, seed: o.seed || 4 });
  const g = new THREE.Group(); st.add(g); g.add(floor(120, 120, '#8acb5a', 0, 0)); const r = rng(o.seed || 7);
  const dirt = floor(7, 5, '#c8a46a', 0, 0.5); dirt.position.y = 0.01; g.add(dirt);
  const b = barn(); b.position.set(o.barnX ?? -3.2, 0, -6.5); b.rotation.y = 0.35; g.add(b);
  for (let x = -12; x <= 12; x += 1.6) { g.add(cyl(0.06, 0.07, 1.1, '#8a6a4a', x, 0.55, -3.6, 7)); } g.add(rbox(24, 0.1, 0.06, '#9a7a5a', 0, 0.85, -3.6, 0.02), rbox(24, 0.1, 0.06, '#9a7a5a', 0, 0.45, -3.6, 0.02));
  const gm = [toon('#6ab04a'), toon('#5a9e3e')]; for (let i = 0; i < 90; i++) { const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.4, 5), gm[i % 2]); const x = (r() - 0.5) * 24, z = 4 - r() * 26; if (Math.abs(x) < 3.6 && z > -2) continue; tuft.position.set(x, 0.18, z); tuft.userData.noOutline = true; g.add(tuft); }
  for (let i = 0; i < 9; i++) g.add(tree((i % 2 ? 1 : -1) * (4 + r() * 9), -9 - r() * 20, 0.9 + r() * 0.6));
  outline(g, { px: 2 }); return { stage: st, sky, group: g };
}
// doctor's office: pale green wall, eye chart (plain letters), cabinet, a bed
export function officeSet(T) { const st = toonStage(T, { light: 'warm', fov: 38, shadowSize: 8, target: [0, 1, 0] }); const g = new THREE.Group(); st.add(g);
  g.add(floor(30, 20, '#b8a890', 0, 0)); const wall = plane(30, 9, '#bcd8c4', 0, 4.5, -3); wall.receiveShadow = true; g.add(wall); g.add(plane(30, 1.2, '#a8c4b0', 0, 0.6, -2.98));
  const ch = canvasTex(256, 360, (c, W, H) => { c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a1c15'; c.textAlign = 'center'; [['E', 120], ['F P', 70], ['T O Z', 46], ['L P E D', 32], ['P E C F D', 24]].forEach(([s, z], i) => { c.font = `900 ${z}px Nunito`; c.fillText(s, W / 2, 110 + i * 56); }); });
  const chart = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.4), toon('#ffffff', { map: ch, fresh: true })); chart.position.set(2.2, 2.9, -2.96); chart.userData.noOutline = true; g.add(chart);
  g.add(rbox(1.0, 2.2, 0.7, '#e8ece8', -2.6, 1.1, -2.5, 0.05)); g.add(rbox(2.4, 0.5, 1.0, '#e8e2d2', 1.6, 0.55, -1.6, 0.06), rbox(2.4, 0.16, 1.0, '#fbf8f2', 1.6, 0.88, -1.6, 0.06));
  outline(g, { px: 2.2 }); return { stage: st, group: g }; }
// a big record trophy (no logos): gold cup on a plinth with a plain "LONGEST HICCUPS" plate
export function trophy() { const g = new THREE.Group(); g.add(rbox(1.2, 0.5, 1.0, '#5a3a2a', 0, 0.25, 0, 0.05));
  const cup = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.15, 0], [0.12, 0.25], [0.1, 0.5], [0.25, 0.7], [0.5, 1.0], [0.6, 1.5], [0.62, 1.55]].map(([r, y]) => new THREE.Vector2(r, y)), 28), toon('#e8b830', { emissive: new THREE.Color('#a87810'), emissiveIntensity: 0.25 }));
  cup.position.y = 0.5; cup.castShadow = true; g.add(cup); for (const s of [-1, 1]) { const hd = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 20, Math.PI), toon('#e8b830')); hd.position.set(s * 0.62, 1.55, 0); hd.rotation.z = s * -Math.PI / 2; g.add(hd); }
  const pt = canvasTex(256, 96, (c, W, H) => { c.fillStyle = '#e8c860'; c.fillRect(0, 0, W, H); c.fillStyle = '#3a2a12'; c.font = '900 30px Nunito'; c.textAlign = 'center'; c.fillText('LONGEST', W / 2, 40); c.fillText('HICCUPS', W / 2, 78); });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.34), toon('#ffffff', { map: pt, fresh: true })); pl.position.set(0, 0.25, 0.51); pl.userData.noOutline = true; g.add(pl); outline(g, { px: 2.4 }); return g; }
// 2D: "HIC!" burst at (x, y), age since the hic
export function hicText(g, x, y, age, o = {}) { if (age < 0 || age > 0.7) return; const k = ease.outBack(clamp(age / 0.12)), a = clamp((0.7 - age) / 0.2); g.save(); g.globalAlpha = a; g.translate(x, y - age * 60); g.rotate(((o.rot ?? -10) + Math.sin(age * 20) * 3) * Math.PI / 180); g.scale(k, k);
  g.fillStyle = '#ffffff'; g.strokeStyle = '#2a1c15'; g.lineWidth = 7; g.beginPath(); for (let i = 0; i < 16; i++) { const ang = i / 16 * Math.PI * 2, r = (i % 2 ? 78 : 118) * (o.s || 1); g.lineTo(Math.cos(ang) * r * 1.35, Math.sin(ang) * r); } g.closePath(); g.fill(); g.stroke();
  TXT(g, 'HIC!', 0, 4, 76 * (o.s || 1), { color: o.color || '#e8402a' }); g.restore(); }
// clock face (2D) with spinning hands; sun/moon icon swaps (day and night)
export function clockCard(g, x, y, r, t, spin = 6) { g.save(); g.translate(x, y); g.fillStyle = '#fbf6ea'; g.strokeStyle = '#2a1c15'; g.lineWidth = 12; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = 8; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); g.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); g.stroke(); }
  for (const [len, sp, w] of [[0.55, spin / 12, 16], [0.8, spin, 10]]) { const a = t * sp * Math.PI * 2 - Math.PI / 2; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * len, Math.sin(a) * r * len); g.stroke(); }
  g.restore(); }

// =====================================================================================================================
// CARDIFF GIANT SHORT ADDITIONS (all generic toons: no likenesses, no logos, no real flags)
// =====================================================================================================================
export const GYP = '#ddd6c6', GYP_D = '#bdb4a2', DIRT = '#7a5234', DIRT_D = '#5e3e26';
// the stone giant (gypsum, ~10 ft = ~4.1 units long). Built lying on its back along +X (head at +X), face up (+Y).
// .face: the head group (eyes shut, calm stone smile). o.white = the plaster copy (whiter, slightly cleaner)
export function giant(o = {}) { const c = o.white ? '#f4f2ec' : GYP, d = o.white ? '#dcd8ce' : GYP_D; const g = new THREE.Group(); const r = new THREE.Group(); g.add(r);
  const torso = ball(1, c, 0.2, 0.42, 0, 24); torso.scale.set(1.05, 0.42, 0.62); r.add(torso);
  const hips = ball(1, c, -0.85, 0.38, 0, 20); hips.scale.set(0.55, 0.38, 0.55); r.add(hips);
  for (const s of [-1, 1]) { const leg = cyl(0.2, 0.17, 1.9, c, -1.8, 0.28, s * 0.27, 14); leg.rotation.z = Math.PI / 2; r.add(leg); const ft = ball(0.2, d, -2.78, 0.42, s * 0.27, 12); ft.scale.set(0.6, 1.2, 0.9); r.add(ft);
    const arm = cyl(0.15, 0.13, 1.4, c, -0.05, 0.42, s * 0.72, 12); arm.rotation.z = Math.PI / 2; arm.rotation.x = s * 0.08; r.add(arm); const hd = ball(0.17, d, -0.8, 0.42, s * 0.74, 12); r.add(hd); }
  const head = new THREE.Group(); head.position.set(1.55, 0.45, 0); r.add(head); const sk = ball(0.42, c, 0, 0, 0, 24); sk.scale.set(1.05, 0.85, 0.9); head.add(sk);
  const nose = ball(0.09, d, 0.05, 0.36, 0, 10); nose.scale.set(1.4, 0.8, 0.8); head.add(nose);
  for (const s of [-1, 1]) { const lid = box(0.2, 0.05, 0.07, '#5a5040', -0.06, 0.37, s * 0.16); lid.rotation.z = 0.2; lid.userData.noOutline = true; head.add(lid); const br = box(0.24, 0.08, 0.1, d, -0.2, 0.37, s * 0.17); br.userData.noOutline = true; head.add(br); }
  const mouth = box(0.06, 0.04, 0.26, '#5a5040', 0.26, 0.31, 0); mouth.userData.noOutline = true; head.add(mouth);
  outline(g, { px: 2.6 }); g.head = head; g.rig = r; g.headR = 0.4; return g; }
// a big dirt pit with mounds round the edge (the dig); the giant can lie in it
export function digPit(o = {}) { const g = new THREE.Group(); const w = o.w || 5.4, d = o.d || 2.6; const pit = floor(w, d, DIRT_D, 0, 0); pit.position.y = 0.015; g.add(pit);
  const r = rng(o.seed || 3); const M = [toon(DIRT), toon('#8a6040')]; for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2; const m = new THREE.Mesh(new THREE.SphereGeometry(0.5 + r() * 0.35, 12, 8), M[i % 2]);
    m.position.set(Math.cos(a) * (w / 2 + 0.2), -0.12, Math.sin(a) * (d / 2 + 0.25)); m.scale.y = 0.5; m.castShadow = true; m.receiveShadow = true; g.add(m); }
  outline(g, { px: 2 }); return g; }
// a shovel (long handle + spade), standing along +Y with the blade at the bottom
export function shovel() { const g = new THREE.Group(); g.add(cyl(0.035, 0.035, 1.5, '#8a6440', 0, 0.95, 0, 8)); const b = rbox(0.3, 0.38, 0.04, '#9aa0a8', 0, 0.12, 0, 0.03); g.add(b); g.add(rbox(0.22, 0.06, 0.06, '#6a4a2a', 0, 1.72, 0, 0.02)); outline(g, { px: 2.2 }); return g; }
// people (generic 1860s toons)
export const hull = (o = {}) => { const b = bean({ name: 'Hull', outfit: 'uniform', skin: 'fair', hair: 'swoop', hairColor: '#3a2a1e', beard: true, beardColor: '#3a2a1e', colors: { main: '#4a3a5a', legs: '#2a2630', belt: '#2a2630' }, seed: 21, ...o }); return b; };
export const preacher = (o = {}) => bean({ name: 'Preacher', outfit: 'uniform', skin: 'light', hair: 'horseshoe', hairColor: '#c8c0b4', colors: { main: '#1e1e26', legs: '#1e1e26', belt: '#1e1e26' }, seed: 33, ...o });
export const farmhand = (i, o = {}) => bean({ name: 'hand' + i, outfit: 'tee', skin: ['fair', 'tan', 'light', 'olive'][i % 4], hair: ['bowl', 'messy', 'curly', 'spiky'][i % 4], hairColor: ['#8a5a32', '#3a2a1e', '#c89a5a', '#5a3a22'][i % 4], head: i % 2 ? 'cap' : 'none', headColor: '#6a5a40',
  colors: { main: ['#e8e2d2', '#c8a46a', '#d8d0c0', '#b8c8d8'][i % 4], print: ['#e8e2d2', '#c8a46a', '#d8d0c0', '#b8c8d8'][i % 4], legs: ['#4a5a7a', '#5a4a3a', '#3a4a6a', '#6a5a40'][i % 4] }, seed: 40 + i, ...o });
export const showman = (o = {}) => { const b = bean({ name: 'Showman', outfit: 'uniform', skin: 'fair', hair: 'curly', hairColor: '#5a3a22', colors: { main: '#b8302a', legs: '#2a2430', belt: '#e0b84a' }, seed: 61, ...o }); topHat(b, '#1e1a24', '#e0b84a'); return b; };
export const owner = (o = {}) => bean({ name: 'Owner', outfit: 'uniform', skin: 'tan', hair: 'horseshoe', hairColor: '#7a6a5a', moustache: '#5a4a3a', head: 'cap', headColor: '#3a4a3a', colors: { main: '#4a6a4a', legs: '#3a3430', belt: '#2a2024' }, seed: 72, ...o });
export const judge = (o = {}) => bean({ name: 'Judge', outfit: 'labcoat', skin: 'light', hair: 'horseshoe', hairColor: '#e8e4dc', glasses: true, colors: { main: '#22222c', legs: '#22222c', lanyard: '#22222c' }, seed: 83, ...o });
export const townsfolk = (i, o = {}) => bean({ name: 'folk' + i, outfit: ['tee', 'uniform', 'tee', 'tunic'][i % 4], skin: ['fair', 'light', 'tan', 'olive', 'brown'][i % 5], hair: ['bun', 'bowl', 'bob', 'curly', 'swoop', 'pigtails'][i % 6],
  hairColor: ['#6a4a2a', '#3a2a1e', '#c89a5a', '#8a5a32'][i % 4], colors: { main: ['#a84a4a', '#4a6a9a', '#7a8a4a', '#8a5a9a', '#c8964a', '#4a8a8a'][i % 6], legs: '#3a3430' }, seed: 100 + i, scale: 0.92 + (i % 3) * 0.04, ...o });
// a gypsum block with a paper sketch of a giant pinned on its front (+Z)
export function gypsumBlock(o = {}) { const g = new THREE.Group(); g.add(rbox(o.w || 3.2, o.h || 1.3, o.d || 1.2, GYP, 0, (o.h || 1.3) / 2, 0, 0.08));
  const t = canvasTex(256, 160, (c, W, H) => { c.fillStyle = '#f4ecd6'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a1c15'; c.lineWidth = 6; c.beginPath(); c.arc(200, 80, 20, 0, 7); c.moveTo(180, 80); c.lineTo(80, 80); c.moveTo(80, 70); c.lineTo(30, 60); c.moveTo(80, 90); c.lineTo(30, 100); c.moveTo(150, 80); c.lineTo(130, 50); c.moveTo(150, 80); c.lineTo(130, 110); c.stroke(); c.fillStyle = '#c8302a'; c.font = '900 34px Nunito'; c.fillText('GIANT', 14, 30); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.56), toon('#ffffff', { map: t, fresh: true })); p.position.set(0.6, (o.h || 1.3) * 0.55, (o.d || 1.2) / 2 + 0.01); p.rotation.z = -0.06; p.userData.noOutline = true; g.add(p); outline(g, { px: 2.4 }); return g; }
// chisel + mallet (held props)
export function mallet() { const g = new THREE.Group(); g.add(cyl(0.03, 0.03, 0.55, '#8a6440', 0, 0, 0, 8)); const h = rbox(0.3, 0.16, 0.16, '#7a5232', 0, 0.3, 0, 0.03); g.add(h); outline(g, { px: 2.2 }); return g; }
// the show tent: striped canopy + a little rope fence; o.sign = text of the cardboard sign
const stripeTex = () => canvasTex(512, 64, (c, W, H) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#f4ecd8' : '#c8402e'; c.fillRect(i * W / 16, 0, W / 16 + 1, H); } });
export function tent(o = {}) { const g = new THREE.Group(); const tx = stripeTex(); tx.wrapS = THREE.RepeatWrapping;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.2, 16, 1, true), toon('#ffffff', { map: tx, side: THREE.DoubleSide })); roof.position.y = 4.4; roof.castShadow = true; g.add(roof);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.26; if (Math.sin(a) > 0.5) continue; g.add(cyl(0.07, 0.07, 3.4, '#8a6440', Math.cos(a) * 4.2, 1.7, Math.sin(a) * 4.2, 8)); }
  outline(g, { px: 2.2 }); return g; }
export function ropeLine(len = 6, z = 0) { const g = new THREE.Group(); for (let x = -len / 2; x <= len / 2 + 0.01; x += len / 4) g.add(cyl(0.05, 0.06, 1.0, '#8a6440', x, 0.5, z, 8)); const rope = cyl(0.025, 0.025, len, '#c8a46a', 0, 0.85, z, 6); rope.rotation.z = Math.PI / 2; g.add(rope); outline(g, { px: 2 }); return g; }
// sign on a post (cardboard look)
export function cardSign(txt, o = {}) { const g = new THREE.Group(); const W = o.w || 1.6, H = o.h || 0.8; g.add(cyl(0.04, 0.04, 1.4, '#8a6440', 0, 0.7, -0.03, 6));
  const t = canvasTex(512, 256, (c, Wd, Ht) => { c.fillStyle = '#d8b880'; c.fillRect(0, 0, Wd, Ht); c.strokeStyle = '#8a6a3a'; c.lineWidth = 10; c.strokeRect(6, 6, Wd - 12, Ht - 12); c.fillStyle = o.ink || '#2a1c15'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const L = txt.split('\n'); const fs = L.length > 1 ? 86 : 110; c.font = `900 ${fs}px Nunito`; L.forEach((s, i) => c.fillText(s, Wd / 2, Ht / 2 + (i - (L.length - 1) / 2) * fs * 1.05 + 4)); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(W, H), toon('#ffffff', { map: t, fresh: true })); p.position.set(0, 1.4, 0); p.rotation.z = o.tilt ?? 0.05; p.userData.noOutline = true; g.add(p);
  const bk = rbox(W, H, 0.03, '#c8a46a', 0, 1.4, -0.02, 0.01); bk.rotation.z = o.tilt ?? 0.05; g.add(bk); outline(g, { px: 2.2 }); return g; }
// interior room (workshop or courtroom): floor + back wall + side wall
export function roomSet(T, o = {}) { const st = toonStage(T, { light: o.light || 'warm', fov: o.fov || 38, shadowSize: 8, target: [0, 1, 0] }); const g = new THREE.Group(); st.add(g);
  g.add(floor(30, 20, o.floor || '#9a7a5a', 0, 0)); const wall = plane(30, 10, o.wall || '#c8b08a', 0, 5, -3.2); wall.receiveShadow = true; g.add(wall);
  if (o.panels) { for (let x = -9; x <= 9; x += 1.8) g.add(plane(1.6, 2.2, o.panels, x, 1.2, -3.18)); g.add(plane(30, 0.14, '#5a3a22', 0, 2.4, -3.17)); }
  outline(g, { px: 2.2 }); return { stage: st, group: g }; }
// judge's bench (front faces +Z) and a gavel
export function bench() { const g = new THREE.Group(); g.add(rbox(3.4, 1.6, 1.0, '#6a4228', 0, 0.8, 0, 0.05), rbox(3.6, 0.14, 1.2, '#7a5232', 0, 1.66, 0, 0.03), rbox(2.6, 1.0, 0.04, '#5a3620', 0, 0.8, 0.52, 0.02)); outline(g, { px: 2.4 }); return g; }
export function gavel() { const g = new THREE.Group(); g.add(cyl(0.025, 0.025, 0.5, '#7a5232', 0, 0, 0, 8)); const h = cyl(0.09, 0.09, 0.3, '#5a3620', 0, 0.26, 0, 12); h.rotation.z = Math.PI / 2; g.add(h); outline(g, { px: 2.2 }); return g; }
// 2D: money bag with a label
export function moneyBag(g, x, y, s, age, label = '$') { if (age < 0) return; const k = ease.outBack(clamp(age / 0.3)); g.save(); g.translate(x, y); g.scale(s * k, s * k); g.rotate(Math.sin(age * 6) * 0.08);
  g.lineWidth = 8; g.strokeStyle = '#2a1c15'; g.fillStyle = '#c8a46a'; g.beginPath(); g.moveTo(-40, -110); g.quadraticCurveTo(0, -80, 40, -110); g.lineTo(28, -70); g.quadraticCurveTo(130, -20, 110, 60); g.quadraticCurveTo(90, 120, 0, 120); g.quadraticCurveTo(-90, 120, -110, 60); g.quadraticCurveTo(-130, -20, -28, -70); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-34, -72); g.lineTo(34, -72); g.lineWidth = 12; g.strokeStyle = '#8a3a2a'; g.stroke(); TXT(g, label, 0, 30, label.length > 3 ? 50 : 92, { color: '#2a6a2a' }); g.restore(); }
// 2D: two-line hook caption at the top (gt = global time)
export function hookCaption(g, gt, parts1, parts2, o = {}) { const until = o.until ?? 3.0; if (gt > until) return; const fade = clamp((until - gt) / 0.25);
  const k1 = ease.outBack(clamp((gt + 0.25) / 0.3)), k2 = ease.outBack(clamp((gt + 0.08) / 0.3)); g.save(); g.globalAlpha = fade;
  g.save(); g.translate(540, 300); g.scale(k1, k1); g.translate(-540, -300); richLine(g, parts1, 300, o.size || 96); g.restore();
  if (parts2) { g.save(); g.translate(540, 415); g.scale(k2, k2); g.translate(-540, -415); richLine(g, parts2, 415, o.size || 96); g.restore(); }
  g.restore(); }
// 2D: crumpled speech bubble (k 0 = fine .. 1 = crushed)
export function crushedBubble(g, str, x, y, k, o = {}) { g.save(); g.translate(x, y); g.scale(1 - k * 0.55, 1 - k * 0.7); g.rotate(k * 0.5); const size = o.size || 54; g.font = `900 ${size}px Nunito`; const w = g.measureText(str).width + size, h = size * 1.7;
  g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; const j = 1 + (i % 2 ? -1 : 1) * 0.12 * k; g.lineTo(Math.cos(a) * w * 0.6 * j, Math.sin(a) * h * 0.6 * j); } g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#2a1c15'; g.stroke();
  g.globalAlpha = 1 - k * 0.6; TXT(g, str, 0, 2, size, { color: '#2a1c15' }); g.restore(); }
// 2D: steam puffs from a head anchor (angry/sulking)
export function steam(g, an, t, o = {}) { g.save(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.strokeStyle = '#2a1c15'; g.lineWidth = 5; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const ph = ((t * 1.6 + i / 3) % 1); const r = (14 + ph * 26) * an.sz;
  g.globalAlpha = 1 - ph; g.beginPath(); g.arc(an.cx + s * (an.r * 1.1 + ph * 40 * an.sz), an.cy - ph * 90 * an.sz, r, 0, 7); g.fill(); g.stroke(); } g.restore(); }
// 2D: flying dirt clods from a world point
export function dirtSpray(g, p, age, o = {}) { if (age < 0 || age > 1.2) return; g.save(); g.fillStyle = '#6a4428'; g.strokeStyle = '#2a1c15'; g.lineWidth = 4; for (let i = 0; i < (o.n || 9); i++) { const r = rng(i + (o.seed || 1)); const vx = (r() - 0.5) * 700, vy = -300 - r() * 500;
  const x = p.x + vx * age, y = p.y + vy * age + 900 * age * age; g.beginPath(); g.arc(x, y, 8 + r() * 12, 0, 7); g.fill(); g.stroke(); } g.restore(); }
export { TXT };

// =====================================================================================================================
// SEALAND SHORT ADDITIONS (generic toons; the flag is a made-up homemade one, not any real or micronation flag)
// =====================================================================================================================
export const RUST = '#a8643a', RUST_D = '#7a4426', CONC = '#8e8a84';
// grey sea + overcast sky; .update(t) moves the waves
export function seaSet(T, o = {}) {
  const st = toonStage(T, { light: 'day', fov: o.fov || 40, shadowSize: 10, target: [0, 3, 0], bg: ['#7f8c9c', '#a8b4c0', '#c8d0d6'], fog: [30, 120, '#b8c2ca'], ambient: 1.25 });
  const g = new THREE.Group(); st.add(g);
  const wt = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#4e6e80'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(230,240,245,0.6)'; c.lineWidth = 5; for (let i = 0; i < 14; i++) { c.beginPath(); const y = (i * 53) % H, x = (i * 97) % W; c.moveTo(x, y); c.quadraticCurveTo(x + 18, y - 9, x + 36, y); c.stroke(); } });
  wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(30, 30); const water = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), toon('#ffffff', { map: wt })); water.rotation.x = -Math.PI / 2; water.userData.noOutline = true; water.receiveShadow = true; g.add(water);
  const cl = []; const r = rng(o.seed || 3); for (let i = 0; i < 7; i++) { const c = ball(3 + r() * 3, '#e4e8ec', (r() - 0.5) * 90, 18 + r() * 10, -60 - r() * 20, 14); c.scale.y = 0.4; c.userData.noOutline = true; g.add(c); cl.push(c); }
  return { stage: st, group: g, water, wt, update(t) { wt.offset.set(t * 0.03, t * 0.05); } };
}
// the sea fort: two concrete towers out of the sea, a rusty deck on top with a hut, railings, a ladder, a mast. Deck top at y = DECK.
export const DECK = 5.3;
export function seaFort(o = {}) { const g = new THREE.Group();
  for (const x of [-1.7, 1.7]) { g.add(cyl(1.05, 1.15, DECK, CONC, x, DECK / 2 - 0.4, 0, 22)); for (let k = 0; k < 4; k++) { const b = cyl(1.08, 1.08, 0.12, '#6e6a64', x, 0.6 + k * 1.2, 0, 22); g.add(b); } const st = cyl(1.12, 1.12, 0.6, '#3e5a4a', x, 0.1, 0, 22); g.add(st); }
  g.add(rbox(6.6, 0.35, 3.6, RUST, 0, DECK - 0.17, 0, 0.05)); g.add(rbox(6.8, 0.12, 3.8, RUST_D, 0, DECK - 0.4, 0, 0.03));
  const hut = rbox(2.4, 1.5, 1.8, '#b8784a', -1.6, DECK + 0.75, -0.7, 0.06); g.add(hut); g.add(rbox(2.6, 0.12, 2.0, RUST_D, -1.6, DECK + 1.56, -0.7, 0.03));
  g.add(rbox(0.5, 0.5, 0.05, '#2a3440', -1.9, DECK + 0.9, 0.21, 0.02), rbox(0.5, 0.5, 0.05, '#2a3440', -1.2, DECK + 0.9, 0.21, 0.02));
  for (const z of [-1.75, 1.75]) { const rail = cyl(0.03, 0.03, 6.4, '#6a3a22', 0, DECK + 0.75, z, 6); rail.rotation.z = Math.PI / 2; g.add(rail); for (let x = -3.1; x <= 3.11; x += 0.78) g.add(cyl(0.025, 0.025, 0.75, '#6a3a22', x, DECK + 0.38, z, 6)); }
  const lad = new THREE.Group(); for (const s of [-0.22, 0.22]) lad.add(cyl(0.03, 0.03, DECK, '#6a3a22', s, DECK / 2 - 0.3, 0, 6)); for (let y = 0; y < DECK - 0.4; y += 0.38) { const rg = cyl(0.02, 0.02, 0.44, '#6a3a22', 0, y, 0, 5); rg.rotation.z = Math.PI / 2; lad.add(rg); } lad.position.set(0.0, 0, 1.85); g.add(lad);
  const mast = cyl(0.05, 0.06, 2.6, '#5a5a60', 2.4, DECK + 1.3, -1.2, 8); g.add(mast); g.add(cyl(0.3, 0.02, 0.05, '#5a5a60', 2.4, DECK + 2.2, -1.2, 10));
  for (let i = 0; i < 8; i++) { const r = rng(i + 4); const sp = new THREE.Mesh(new THREE.CircleGeometry(0.15 + r() * 0.2, 10), toon(RUST_D)); sp.position.set((r() - 0.5) * 6, DECK - 0.17, 1.81 + 0.01); sp.userData.noOutline = true; g.add(sp); }
  outline(g, { px: 2.2 }); g.mast = mast; return g; }
// a homemade flag on a pole (made up: yellow field, a big black S). .update(t) flutters
export function homeFlag(o = {}) { const g = new THREE.Group(); g.add(cyl(0.035, 0.035, 2.4, '#7a5a3a', 0, 1.2, 0, 8));
  const tx = canvasTex(256, 160, (c, W, H) => { c.fillStyle = '#f2c84a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a1c15'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); c.fillStyle = '#2a1c15'; c.font = '900 120px Nunito'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('S', W / 2, H / 2 + 6); });
  const geo = new THREE.PlaneGeometry(1.1, 0.7, 10, 1); geo.translate(0.55, 0, 0); const f = new THREE.Mesh(geo, toon('#ffffff', { map: tx, side: THREE.DoubleSide })); f.position.set(0.03, 2.05, 0); f.userData.noOutline = true; g.add(f);
  const base = geo.attributes.position.array.slice(); outline(g, { px: 2 });
  g.update = (t) => { const a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const x = base[i * 3]; a.setZ(i, Math.sin(x * 5 - t * 7) * 0.08 * x); } a.needsUpdate = true; }; return g; }
// a gold paper crown on a bean's head + a red cape (the "king": a cartoon joke, not documented)
export function crown(b) { const h = b.parts.head; const g = new THREE.Group(); g.add(cyl(0.4, 0.4, 0.22, '#e8b830', 0, 0, 0, 20)); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 4), toon('#e8b830')); sp.position.set(Math.cos(a) * 0.36, 0.2, Math.sin(a) * 0.36); g.add(sp); }
  g.position.set(0, 0.48, 0); h.add(g); outline(g, { px: 2.4 }); return g; }
export function cape(b, color = '#b8302a') { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.72, 1.25, 18, 1, true, Math.PI * 0.58, Math.PI * 0.84), toon(color, { side: THREE.DoubleSide })); c.position.set(0, 1.05, -0.02); g.add(c);
  const fur = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.07, 8, 20, Math.PI * 1.1), toon('#f4f2ec')); fur.rotation.set(Math.PI / 2, 0, Math.PI * 0.95); fur.position.set(0, 1.68, -0.02); g.add(fur); b.add(g); outline(g, { px: 2.4 }); return g; }
export const king = (o = {}) => { const b = bean({ name: 'King', outfit: 'uniform', skin: 'fair', hair: 'swoop', hairColor: '#7a5a3a', moustache: '#7a5a3a', colors: { main: '#2e3e5e', legs: '#4a3a2a', belt: '#2a2024' }, seed: 31, ...o }); b.crown = crown(b); b.cape = cape(b); return b; };
export const son = (o = {}) => bean({ name: 'Son', outfit: 'tee', skin: 'fair', hair: 'messy', hairColor: '#8a6a3a', colors: { main: '#5a7a9a', print: '#5a7a9a', legs: '#3a3a4a' }, scale: 0.92, seed: 37, ...o });
export const dj = (i, o = {}) => { const b = bean({ name: 'DJ' + i, outfit: 'tee', skin: ['tan', 'light'][i % 2], hair: ['long', 'curly'][i % 2], hairColor: ['#3a2a1e', '#c89a5a'][i % 2], colors: { main: ['#d85a8a', '#6ac0a0'][i % 2], print: ['#d85a8a', '#6ac0a0'][i % 2], legs: '#3a3a5a' }, seed: 50 + i, ...o });
  const hp = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 8, 20, Math.PI), toon('#2a2a30')); hp.position.y = 0.05; b.parts.head.add(hp); for (const s of [-1, 1]) { const cup = cyl(0.14, 0.14, 0.1, '#2a2a30', s * 0.5, 0.02, 0, 12); cup.rotation.z = Math.PI / 2; b.parts.head.add(cup); } outline(b, { px: 3 }); return b; };
export function micStand() { const g = new THREE.Group(); g.add(cyl(0.02, 0.02, 1.3, '#3a3a40', 0, 0.65, 0, 6), cyl(0.18, 0.2, 0.04, '#3a3a40', 0, 0.02, 0, 12)); const m = ball(0.1, '#5a5a64', 0, 1.36, 0, 12); m.scale.y = 1.4; g.add(m); outline(g, { px: 2 }); return g; }
export const workman = (i, o = {}) => bean({ name: 'work' + i, outfit: 'uniform', skin: ['tan', 'fair', 'olive'][i % 3], hair: 'bowl', head: 'cap', headColor: '#f2c84a', colors: { main: ['#e87a2a', '#3a6a9a', '#e87a2a'][i % 3], legs: '#2a3a5a' }, seed: 64 + i, ...o });
// a small boat (hull faces +X)
export function boat(o = {}) { const g = new THREE.Group(); const hull = rbox(3.0, 0.6, 1.4, o.color || '#e8e2d2', 0, 0.2, 0, 0.25); g.add(hull); g.add(rbox(3.05, 0.12, 1.45, o.trim || '#b8402e', 0, 0.42, 0, 0.05)); const bow = ball(0.7, o.color || '#e8e2d2', 1.5, 0.2, 0, 12); bow.scale.set(0.7, 0.42, 1); g.add(bow);
  outline(g, { px: 2.4 }); g.seat = 0.48; return g; }
// a toon helicopter (body faces +X): .update(t) spins the rotor
export function heli() { const g = new THREE.Group(); const body = ball(1, '#5a6a4a', 0, 0, 0, 22); body.scale.set(1.5, 0.95, 0.95); g.add(body); const win = ball(0.75, '#a8d0e8', 0.85, 0.2, 0, 16); win.scale.set(0.8, 0.8, 0.9); g.add(win);
  const tail = cyl(0.14, 0.3, 2.8, '#5a6a4a', -2.3, 0.2, 0, 10); tail.rotation.z = Math.PI / 2 - 0.08; g.add(tail); g.add(rbox(0.12, 0.8, 0.12, '#3a3a40', -3.6, 0.5, 0, 0.03));
  for (const s of [-0.6, 0.6]) { const sk = cyl(0.05, 0.05, 2.4, '#3a3a40', 0, -1.15, s, 6); sk.rotation.z = Math.PI / 2; g.add(sk); g.add(cyl(0.04, 0.04, 0.3, '#3a3a40', 0.5, -1.0, s, 6), cyl(0.04, 0.04, 0.3, '#3a3a40', -0.5, -1.0, s, 6)); }
  g.add(cyl(0.08, 0.08, 0.4, '#3a3a40', 0, 1.05, 0, 8)); const rot = new THREE.Group(); rot.position.y = 1.25; for (let k = 0; k < 2; k++) { const bl = rbox(5.6, 0.04, 0.26, '#2a2a30', 0, 0, 0, 0.02); bl.rotation.y = k * Math.PI / 2; rot.add(bl); } g.add(rot);
  outline(g, { px: 2.4 }); g.update = (t) => { rot.rotation.y = t * 22; }; return g; }
export const merc = (i, o = {}) => bean({ name: 'merc' + i, outfit: 'uniform', skin: 'fair', hair: 'bald', head: 'hood', headColor: '#2a2a30', colors: { main: '#4a5040', legs: '#3a3a30', belt: '#2a2a20' }, seed: 90 + i, ...o });
export function mop() { const g = new THREE.Group(); g.add(cyl(0.03, 0.03, 1.6, '#c8a46a', 0, 0.8, 0, 8)); for (let i = 0; i < 9; i++) { const s = cyl(0.03, 0.02, 0.4, '#e8e4dc', Math.cos(i) * 0.08, -0.15, Math.sin(i) * 0.08, 5); s.rotation.z = Math.cos(i * 2) * 0.3; g.add(s); } outline(g, { px: 2 }); return g; }
// 2D icons that pop onto the fort: passport, flag, sheet music, certificate
export function icon(g, kind, x, y, s, age, o = {}) { if (age < 0) return; const k = ease.outBack(clamp(age / 0.3)); g.save(); g.translate(x, y); g.scale(s * k, s * k); g.rotate((o.rot || 0) * Math.PI / 180); g.lineWidth = 8; g.strokeStyle = '#2a1c15';
  if (kind === 'passport') { g.fillStyle = '#2a4a8a'; g.beginPath(); g.roundRect(-70, -95, 140, 190, 14); g.fill(); g.stroke(); g.strokeStyle = '#e8c860'; g.lineWidth = 6; g.beginPath(); g.arc(0, -15, 32, 0, 7); g.stroke(); TXT(g, 'PASSPORT', 0, 60, 22, { color: '#e8c860' }); }
  if (kind === 'flag') { g.fillStyle = '#7a5a3a'; g.fillRect(-70, -90, 12, 190); g.strokeRect(-70, -90, 12, 190); g.fillStyle = '#f2c84a'; g.beginPath(); g.rect(-58, -90, 130, 84); g.fill(); g.stroke(); TXT(g, 'S', 6, -46, 64, { color: '#2a1c15' }); }
  if (kind === 'music') { g.fillStyle = '#fbf6ea'; g.beginPath(); g.roundRect(-75, -95, 150, 190, 8); g.fill(); g.stroke(); g.lineWidth = 3; for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-60, -60 + r * 80 + i * 9); g.lineTo(60, -60 + r * 80 + i * 9); g.stroke(); }
    g.fillStyle = '#2a1c15'; for (const [nx, ny] of [[-35, -30], [0, -40], [30, -26], [-20, 50], [20, 40]]) { g.beginPath(); g.ellipse(nx, ny, 9, 7, -0.4, 0, 7); g.fill(); g.fillRect(nx + 6, ny - 34, 3, 34); } }
  if (kind === 'cert') { g.fillStyle = '#f6eccf'; g.beginPath(); g.roundRect(-190, -130, 380, 260, 10); g.fill(); g.stroke(); g.strokeStyle = '#c8961a'; g.lineWidth = 6; g.strokeRect(-170, -110, 340, 220); TXT(g, 'CERTIFICATE', 0, -62, 34, { color: '#8a6a2a' }); TXT(g, 'LORD', 0, 10, 86, { color: '#2a1c15' });
    g.fillStyle = '#c8302a'; g.beginPath(); g.arc(120, 80, 30, 0, 7); g.fill(); g.strokeStyle = '#2a1c15'; g.lineWidth = 5; g.stroke(); }
  if (kind === 'tag') { g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(-60, -40); g.lineTo(60, -40); g.lineTo(90, 0); g.lineTo(60, 40); g.lineTo(-60, 40); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(68, 0, 8, 0, 7); g.stroke(); TXT(g, '$$$', -8, 4, 44, { color: '#2a1c15' }); }
  g.restore(); }
// small persistent honesty tag under the top bar: 'COUNTRY' (UNRECOGNISED)
export function honestyTag(g, a = 1) { g.save(); g.globalAlpha = a; g.font = '900 34px Nunito'; const s = "UNRECOGNISED MICRONATION"; const w = g.measureText(s).width + 36; g.fillStyle = 'rgba(20,24,32,0.55)'; g.beginPath(); g.roundRect(540 - w / 2, 172, w, 50, 25); g.fill(); TXT(g, s, 540, 198, 34, { color: '#ffffff' }); g.restore(); }
