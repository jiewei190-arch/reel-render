// Gimli Glider Short: shared 3D assets + 2D overlays (underscore = not auto-loaded).
// A GENERIC toon jet (plain white, grey belly, plain blue-grey tail: no airline name, logo or livery), a cockpit with two generic
// toon pilots, an old airfield with a centre guardrail and a painted checkered strip (no crowd, no bikes), a fuel truck.
// 2D: fuel gauge, calendar, LB vs KG balance scale, a plain tally card. Nobody is ever shown hurt: no crash, no injuries.
import { wordTime, rng, clamp, lerp, ease, prog, E, alpha } from '/engine/core.js';
import { THREE, toon, flat, outline, rbox, box, cyl, ball, plane, floor, blob, canvasTex, toonStage, INK } from '/kits/toon3d/toon.js';
import { bean, POSE, EXPR } from '/kits/toon3d/rig.js';
import { sunnySky } from '/kits/toon3d/sky.js';
import { T as TXT } from '/kits/toon3d/insert.js';
import { reactions as _reactions, anchor } from '/kits/toon3d/react.js';
import { truck } from '/kits/toon3d/props.js';

export { THREE, toon, flat, outline, rbox, box, cyl, ball, plane, floor, blob, canvasTex, toonStage, INK, anchor, rng, TXT };
export { POSE, EXPR, clamp, lerp, ease, prog, E, alpha };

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
export function topCaption(g, gt, lines, o = {}) {
  const until = o.until ?? 3.0; if (gt > until) return; const fade = clamp((until - gt) / 0.25);
  g.save(); g.globalAlpha = fade;
  lines.forEach((parts, i) => { const y = (o.y ?? 300) + i * 120; const k = ease.outBack(clamp((gt + 0.25 - i * 0.12) / 0.3)); g.save(); g.translate(540, y); g.scale(k, k); g.translate(-540, -y); richLine(g, parts, y, o.size ?? 110); g.restore(); });
  g.restore(); }
export function TXTsmall(g, s, x, y, size = 44, color = '#ffffff') { g.save(); g.font = `900 ${size}px Nunito`; g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = '#2a1c15'; g.strokeText(s, x, y); g.fillStyle = color; g.fillText(s, x, y); g.restore(); }
// round fuel gauge: level 0 (E) .. 1 (F); o.blank = dead dial (no needle, grey); o.wobble = needle twitch
export function fuelGauge(g, x, y, r, level, o = {}) { g.save(); g.translate(x, y); if (o.scale) g.scale(o.scale, o.scale);
  g.fillStyle = '#2a2c34'; g.strokeStyle = '#2a1c15'; g.lineWidth = r * 0.09; g.beginPath(); g.arc(0, 0, r * 1.08, 0, 7); g.fill(); g.stroke();
  g.fillStyle = o.blank ? '#5a5c64' : '#f6f2e4'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2; if (!o.blank) { g.lineWidth = r * 0.12; g.strokeStyle = '#e8402a'; g.beginPath(); g.arc(0, 0, r * 0.78, a0, a0 + (a1 - a0) * 0.18); g.stroke();
    g.strokeStyle = '#2a1c15'; g.lineWidth = r * 0.04; for (let i = 0; i <= 8; i++) { const a = lerp(a0, a1, i / 8); g.beginPath(); g.moveTo(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66); g.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); g.stroke(); }
    TXT(g, 'E', Math.cos(a0) * r * 0.45, Math.sin(a0) * r * 0.45 - r * 0.05, r * 0.3, { color: '#e8402a' }); TXT(g, 'F', Math.cos(a1) * r * 0.45, Math.sin(a1) * r * 0.45 - r * 0.05, r * 0.3, { color: '#2a1c15' });
    const a = lerp(a0, a1, clamp(level)) + (o.wobble || 0); g.strokeStyle = '#e8402a'; g.lineWidth = r * 0.07; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); g.stroke();
    g.fillStyle = '#2a1c15'; g.beginPath(); g.arc(0, 0, r * 0.1, 0, 7); g.fill(); }
  else { TXT(g, '- - -', 0, 0, r * 0.32, { color: '#9a9ca4' }); }
  TXT(g, 'FUEL', 0, r * 0.55, r * 0.22, { color: o.blank ? '#c8cad2' : '#2a1c15' }); g.restore(); }
// tear-off calendar: pages flip from `from` to the final date
export function calendar(g, x, y, age, pages, o = {}) { if (age < 0) return; const k = ease.outBack(clamp(age / 0.3)); g.save(); g.translate(x, y); g.scale(k * (o.s || 1), k * (o.s || 1)); g.rotate(-0.04);
  const n = pages.length, i = Math.min(n - 1, Math.floor(age / (o.step || 0.16))); const [mon, day, yr] = pages[i];
  g.fillStyle = '#ffffff'; g.strokeStyle = '#2a1c15'; g.lineWidth = 10; g.beginPath(); g.roundRect(-210, -230, 420, 460, 26); g.fill(); g.stroke();
  g.fillStyle = '#e8402a'; g.beginPath(); g.roundRect(-210, -230, 420, 120, [26, 26, 0, 0]); g.fill(); g.stroke(); TXT(g, mon, 0, -168, 64, { color: '#ffffff' });
  TXT(g, String(day), 0, 10, 190, { color: '#2a1c15' }); TXT(g, String(yr), 0, 170, 72, { color: '#e8402a' });
  for (const sx of [-1, 1]) { g.fillStyle = '#8a8a92'; g.beginPath(); g.arc(sx * 120, -232, 16, 0, 7); g.fill(); g.stroke(); } g.restore(); }
// a balance scale: LB pan vs KG pan; tilt -1..1
export function balance(g, x, y, s, tilt, o = {}) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = '#2a1c15'; g.lineWidth = 9; g.lineJoin = 'round';
  g.fillStyle = '#c8a04a'; g.beginPath(); g.moveTo(-90, 230); g.lineTo(90, 230); g.lineTo(20, 190); g.lineTo(-20, 190); g.closePath(); g.fill(); g.stroke(); g.fillRect(-12, -40, 24, 232); g.strokeRect(-12, -40, 24, 232);
  g.save(); g.translate(0, -40); g.rotate(tilt * 0.3); g.fillStyle = '#e0b84a'; g.beginPath(); g.roundRect(-250, -14, 500, 28, 14); g.fill(); g.stroke();
  for (const [sx, lab, c] of [[-1, 'LB', '#4a8ad8'], [1, 'KG', '#e8602a']]) { g.save(); g.translate(sx * 230, 0); g.rotate(-tilt * 0.3); g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(-80, 150); g.moveTo(0, 0); g.lineTo(80, 150); g.stroke(); g.lineWidth = 9;
    g.fillStyle = c; g.beginPath(); g.ellipse(0, 160, 110, 34, 0, 0, 7); g.fill(); g.stroke(); TXT(g, lab, 0, 100, 72, { color: c }); g.restore(); }
  g.restore(); g.restore(); }
// plain tally card: rows [label, value]
export function tally(g, t, rows, o = {}) { const k = ease.outBack(clamp(t / 0.35)); g.save(); g.translate(540, o.y ?? 900); g.scale(k, k); g.rotate(-0.02);
  const H = 120 + rows.length * 150; g.fillStyle = '#f6f2e4'; g.strokeStyle = '#2a1c15'; g.lineWidth = 12; g.beginPath(); g.roundRect(-400, -H / 2, 800, H, 30); g.fill(); g.stroke();
  rows.forEach(([l, v, c], i) => { const a = clamp((t - 0.3 - i * 0.45) / 0.2); if (a <= 0) return; g.save(); g.globalAlpha = a; const y = -H / 2 + 130 + i * 150;
    g.font = '900 72px Nunito'; g.textAlign = 'left'; g.fillStyle = '#2a1c15'; g.fillText(l, -340, y + 26); g.textAlign = 'right'; g.fillStyle = c || '#2a1c15'; g.font = '900 110px Nunito'; g.fillText(v, 340, y + 36); g.restore(); });
  g.restore(); }

// ---------------------------------------------------------------- 3D: the generic jet
// jet(): nose points +Z, ~14 units long. .update(t, { fan: 0..1 (spin speed), gear: 0..1 (down), noseFlop: 0..1, pitch, roll })
export function jet(o = {}) { const root = new THREE.Group(); const g = new THREE.Group(); root.add(g);
  const W = '#f6f6f2', GR = '#c8ccd4', TAIL = o.tail || '#5a7aa8';
  const fus = cyl(1.0, 1.0, 10, W, 0, 0, 0, 28); fus.rotation.x = Math.PI / 2; g.add(fus); const belly = new THREE.Mesh(new THREE.CylinderGeometry(1.01, 1.01, 10, 28, 1, true, Math.PI * 0.62, Math.PI * 0.76), toon(GR, { side: THREE.DoubleSide })); belly.rotation.x = Math.PI / 2; belly.userData.noOutline = true; g.add(belly);
  const nose = ball(1.0, W, 0, 0, 5, 28); nose.scale.set(1, 0.95, 1.7); g.add(nose); const tailc = new THREE.Mesh(new THREE.ConeGeometry(1.0, 3.6, 28), toon(W)); tailc.rotation.x = -Math.PI / 2; tailc.position.set(0, 0.25, -6.8); tailc.scale.set(1, 0.8, 1); g.add(tailc);
  // windows + cockpit glass (dark, no stripes or names)
  const wm = toon('#2a3448'); for (const sx of [-1, 1]) for (let i = 0; i < 18; i++) { const w = ball(0.1, '#2a3448', sx * 0.97, 0.3, 3.6 - i * 0.48, 10); w.scale.set(0.4, 1, 0.8); w.userData.noOutline = true; g.add(w); }
  const cp = new THREE.Mesh(new THREE.SphereGeometry(1.01, 24, 8, -0.9, 1.8, 0.95, 0.32), wm); cp.position.z = 5; cp.scale.set(1, 0.95, 1.7); cp.rotation.y = 0; cp.userData.noOutline = true; g.add(cp);
  // wings (swept), stabilisers, fin
  const wingShape = (span, root, tip, sweep) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(span, -sweep); s.lineTo(span, -sweep - tip); s.lineTo(0, -root); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false }); };
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(wingShape(7.2, 3.0, 0.9, 2.6), toon(GR)); w.rotation.x = Math.PI / 2; w.scale.x = sx; w.position.set(sx * 0.6, -0.45, 1.2); w.rotation.z = 0; w.castShadow = true; g.add(w);
    const h = new THREE.Mesh(wingShape(2.8, 1.6, 0.6, 1.3), toon(GR)); h.rotation.x = Math.PI / 2; h.scale.x = sx; h.position.set(sx * 0.3, 0.3, -6.0); g.add(h); }
  const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.lineTo(2.6, 0); fs.lineTo(1.4, 3.0); fs.lineTo(0.4, 3.0); fs.closePath(); const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(fs, { depth: 0.16, bevelEnabled: false }), toon(TAIL)); fin.rotation.y = Math.PI / 2; fin.position.set(-0.08, 0.6, -5.6); fin.castShadow = true; g.add(fin);
  // engines under the wings, with fans that spin
  const fans = []; for (const sx of [-1, 1]) { const e = new THREE.Group(); e.position.set(sx * 2.9, -1.05, 1.6); g.add(e); const n = cyl(0.62, 0.52, 2.0, '#e2e4ea', 0, 0, 0, 24); n.rotation.x = Math.PI / 2; e.add(n);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.07, 8, 24), toon('#b8bcc6')); lip.position.z = 1.0; e.add(lip); const pyl = rbox(0.14, 0.5, 1.2, GR, 0, 0.55, 0.1, 0.03); e.add(pyl);
    const fan = new THREE.Group(); fan.position.z = 0.96; e.add(fan); const disc = cyl(0.55, 0.55, 0.02, '#3a3e4a', 0, 0, 0, 24); disc.rotation.x = Math.PI / 2; disc.userData.noOutline = true; fan.add(disc);
    for (let i = 0; i < 8; i++) { const b = box(0.08, 0.5, 0.02, '#8a909e', 0, 0, 0.02); b.geometry.translate(0, 0.25, 0); b.rotation.z = i / 8 * Math.PI * 2; b.userData.noOutline = true; fan.add(b); } const sp = ball(0.14, '#d8dce4', 0, 0, 0.05, 12); fan.add(sp); fans.push(fan); }
  // landing gear: two mains + the nose gear (which can flop)
  const gears = []; const mk = (x, z, h) => { const p = new THREE.Group(); p.position.set(x, -0.9, z); g.add(p); p.add(cyl(0.07, 0.07, h, '#9aa0aa', 0, -h / 2, 0, 8)); for (const sx of [-1, 1]) { const w = cyl(0.3, 0.3, 0.22, '#262422', sx * 0.2, -h, 0, 16); w.rotation.z = Math.PI / 2; p.add(w); } gears.push(p); return p; };
  mk(-1.3, 0.2, 1.1); mk(1.3, 0.2, 1.1); const ng = mk(0, 4.2, 1.0);
  outline(g, { px: 2.4 });
  let spin = 0, lastT = 0; root.update = (t, u = {}) => { const { fan = 1, gear = 0, noseFlop = 0, pitch = 0, roll = 0 } = u; spin += (t - lastT) * fan * 30; lastT = t; fans.forEach(f => (f.rotation.z = spin));
    gears.forEach((p, i) => { p.visible = gear > 0.02; p.rotation.x = (1 - gear) * 1.4; }); ng.rotation.x = (1 - gear) * 1.4 + noseFlop * (0.9 + Math.sin(t * 9) * 0.12 * (1 - noseFlop * 0.6)); g.rotation.x = -pitch; g.rotation.z = roll; };
  root.fans = fans; root.height = 3; root.update(0); return root; }

// ---------------------------------------------------------------- 3D: the pilots + cockpit
export function pilot(o = {}) { return bean({ name: o.name || 'Pilot', outfit: 'uniform', skin: o.skin || 'fair', hair: o.hair || 'bowl', hairColor: o.hairColor || '#8a8a8a', moustache: o.moustache, head: 'cap', headColor: '#1e2a44',
  colors: { main: '#f4f4f0', trim: '#1e2a44', belt: '#1e2a44', legs: '#1e2a44', legsTop: '#1e2a44' }, seed: o.seed || 21, ...o }); }
// cockpit seen from the instrument panel, looking aft at the two pilots. Windshield behind the camera; side windows show sky.
export function cockpitSet(T, o = {}) {
  const st = toonStage(T, { light: 'day', fov: o.fov || 40, shadowSize: 5, target: [0, 1.2, 0], bg: ['#4a8ae0', '#9ac8f2'] }); const g = new THREE.Group(); st.add(g);
  g.add(floor(8, 8, '#4a4e58', 0, 0)); const back = plane(8, 4, '#d8d4c8', 0, 2, -1.8); g.add(back); const door = plane(0.9, 1.9, '#c4beb0', 0, 0.95, -1.78); g.add(door);
  for (const sx of [-1, 1]) { const side = plane(5, 4, '#d8d4c8', sx * 2.2, 2, 0); side.rotation.y = -sx * Math.PI / 2; g.add(side); const win = plane(1.2, 0.7, o.night ? '#2a3a6a' : '#8ac4f2', sx * 2.19, 2.1, 0.8); win.rotation.y = -sx * Math.PI / 2; win.userData.noOutline = true; g.add(win); }
  const roof = plane(8, 8, '#c8c4b8', 0, 3.3, 0); roof.rotation.x = Math.PI / 2; g.add(roof);
  const seats = []; for (const sx of [-1, 1]) { const s = new THREE.Group(); s.position.set(sx * 0.95, 0, -0.4); s.add(rbox(1.0, 0.25, 0.9, '#3a3e4a', 0, 0.78, 0, 0.06), rbox(1.0, 1.5, 0.25, '#3a3e4a', 0, 1.5, -0.4, 0.08)); g.add(s); seats.push(s); }
  // panel edge (foreground, low): dark with a few lit buttons; the yokes
  const pan = rbox(4.2, 0.5, 0.6, '#2a2c34', 0, 0.9, 2.1, 0.06); g.add(pan); for (let i = 0; i < 10; i++) { const b = ball(0.04, ['#ffd23a', '#7aff8a', '#ff6a4a'][i % 3], -1.6 + i * 0.35, 1.17, 1.95, 8); b.userData.noOutline = true; g.add(b); }
  const yokes = []; for (const sx of [-1, 1]) { const y = new THREE.Group(); y.position.set(sx * 0.95, 1.2, 0.9); y.add(cyl(0.04, 0.04, 0.6, '#3a3a40', 0, -0.3, 0, 8)); const wh = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 6, 16, Math.PI), toon('#2a2a30')); wh.rotation.z = Math.PI; y.add(wh); g.add(y); yokes.push(y); }
  outline(g, { px: 2.2 });
  const cap = pilot({ name: 'Captain', skin: 'fair', hair: 'horseshoe', hairColor: '#9a948c', moustache: '#9a948c', seed: 22 }); const fo = pilot({ name: 'FO', skin: 'light', hair: 'swoop', hairColor: '#5a3a22', seed: 27 });
  for (const [b, sx] of [[cap, -1], [fo, 1]]) { b.position.set(sx * 0.95, 0.1, -0.25); b.rotation.y = 0; st.add(b); }
  return { stage: st, group: g, cap, fo, yokes };
}
// the high sky: deep blue, a sea of clouds far below that scrolls past (plane flies +Z: clouds move -Z)
export function highSky(T, o = {}) {
  const st = toonStage(T, { light: o.light || 'sunny', fov: o.fov || 40, shadowSize: 12, target: [0, 0, 0], bg: o.bg || ['#2a5ab8', '#5a9ae8', '#bfe0fa'] }); const g = new THREE.Group(); st.add(g); const r = rng(o.seed || 3);
  const cm = [toon('#ffffff'), toon('#eef2fa')]; const puffs = []; for (let i = 0; i < 70; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), cm[i % 2]); const s = 2 + r() * 4; b.scale.set(s * 1.6, s * 0.6, s); b.position.set((r() - 0.5) * 120, -14 - r() * 4, (r() - 0.5) * 160); b.userData.noOutline = true; g.add(b); puffs.push(b); }
  return { stage: st, group: g, update(t, sp = 8) { puffs.forEach((b, i) => { b.position.z = ((((b.userData.z0 ??= b.position.z) - t * sp) % 160) + 240) % 160 - 80; }); } };
}
// old airfield: grass, a long runway along -Z (landing direction = -Z), dashed centre line, a low centre guardrail on the far half,
// a painted checkered strip, an old hangar, a little tower, a windsock. NO crowd, NO bicycles.
export function airfield(T, o = {}) {
  const st = toonStage(T, { light: o.light || 'sunny', fov: o.fov || 40, shadowSize: o.shadowSize || 18, target: o.target || [0, 0, -10] }); const sky = sunnySky(st, { clouds: 8, seed: o.seed || 4, top: o.dusk ? '#3a4a9a' : undefined, horizon: o.dusk ? '#ffb070' : undefined });
  const g = new THREE.Group(); st.add(g); const r = rng(o.seed || 7); g.add(floor(400, 400, '#8ac65a', 0, -60));
  const rw = floor(9, 260, '#6a6c72', 0, -100); rw.position.y = 0.02; g.add(rw);
  for (let z = 20; z > -230; z -= 8) { const d = floor(0.35, 4, '#f4f4ee', 0, z); d.position.y = 0.03; g.add(d); }
  for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { const c = floor(1.1, 1.1, (i + j) % 2 ? '#1e1e22' : '#f4f4ee', -3.85 + i * 1.1, -40 - j * 1.1); c.position.y = 0.03; g.add(c); }
  const rail = new THREE.Group(); for (let z = -50; z > -230; z -= 2.5) rail.add(cyl(0.06, 0.06, 0.55, '#a8acb4', 0, 0.27, z, 6)); rail.add(rbox(0.12, 0.14, 180, '#c8ccd4', 0, 0.5, -140, 0.03)); g.add(rail);
  const hg = new THREE.Group(); const hut = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 14, 24, 1, false, 0, Math.PI), toon('#a8a8a0')); hut.rotation.z = Math.PI / 2; hut.rotation.y = Math.PI / 2; hut.position.y = 0; hg.add(hut); hg.add(plane(7, 4, '#5a5a58', 0, 2, 7.02)); hg.position.set(-22, 0, -30); hg.rotation.y = 0.5; g.add(hg);
  const tw = new THREE.Group(); tw.add(rbox(2.2, 6, 2.2, '#e8e0cc', 0, 3, 0, 0.05), rbox(3.0, 1.6, 3.0, '#4a6a8a', 0, 6.8, 0, 0.05), rbox(3.4, 0.3, 3.4, '#e8e0cc', 0, 7.75, 0, 0.04)); tw.position.set(16, 0, -46); g.add(tw);
  const ws = new THREE.Group(); ws.add(cyl(0.08, 0.08, 4, '#9a9a9a', 0, 2, 0, 8)); const sock = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.8, 12, 1, true), toon('#ff7a3a', { side: THREE.DoubleSide })); sock.rotation.z = Math.PI / 2; sock.position.set(0.9, 3.9, 0); ws.add(sock); ws.position.set(9, 0, -12); g.add(ws);
  for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (30 + r() * 60), z = -20 - r() * 200; const t = new THREE.Group(); t.add(cyl(0.3, 0.4, 2.4, '#7a5634', 0, 1.2, 0, 8)); const b = ball(2.0 + r(), i % 3 ? '#4a8a3a' : '#5a9a44', 0, 3.6, 0, 14); t.add(b); t.position.set(x, 0, z); g.add(t); }
  outline(g, { px: 2 }); return { stage: st, sky, group: g, sock };
}
// a fuel truck (props.truck + a tank on the bed). Plain: no company name.
export function fuelTruck() { const t = truck({ color: '#d8c84a' }); const tank = cyl(0.75, 0.75, 2.2, '#e8e4dc', 0, 1.85, -1.15, 20); tank.rotation.x = Math.PI / 2; t.add(tank); for (const z of [-0.2, -2.1]) { const c = cyl(0.78, 0.78, 0.08, '#b8b4ac', 0, 1.85, z, 20); c.rotation.x = Math.PI / 2; t.add(c); } outline(tank, { px: 2.4 }); return t; }
export function person(i, o = {}) { return bean({ name: 'P' + i, outfit: 'tunic', skin: ['fair', 'tan', 'light', 'olive', 'brown', 'dark'][i % 6], hair: ['bowl', 'curly', 'bun', 'spiky', 'swoop', 'bob'][i % 6], hairColor: ['#5a3a22', '#2a2020', '#c89a5a', '#8a5a32'][i % 4],
  colors: { main: ['#e8a03a', '#4a9ad8', '#7ac05a', '#d86a9a', '#9a7ad8', '#e8604a'][i % 6], legs: '#3a4a6a' }, seed: 90 + i, ...o }); }
