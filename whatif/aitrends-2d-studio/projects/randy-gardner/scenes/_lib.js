// shared helpers for "A Teen Stayed Awake 11 Days" (underscore = not auto-loaded; imported by the shot files)
import { E, wordTime, text, ease, prog, clamp, lerp, FONTS } from '/engine/core.js';
import { THREE, toonStage, toon } from '/kits/toon3d/toon.js';
import { bean } from '/kits/toon3d/rig.js';
import { T as IT, INK } from '/kits/toon3d/insert.js';
export { THREE };

// local time (seconds into the shot) when `word` is spoken (searching from the shot start)
export const at = (info, word, fb = 0, nth = 1) => { let from = info.shot.start - 0.1, g = null; for (let i = 0; i < nth; i++) { g = wordTime(word, from); if (g == null) return fb; from = g + 0.01; } return g - info.shot.start; };

// ---------- cast (original beans, 1960s colours) ----------
// Randy: rust tee, jeans, brown swoop. `old: true` = decades later (grey hair). `bags` darkens the lower lids (tired eyes)
export function randy(o = {}) {
  const b = bean({ name: 'Randy', outfit: 'tee', colors: { main: '#c8553d', legs: '#2f4a6a', feet: '#3a2a22' }, skin: 'fair', hair: 'swoop', hairColor: o.old ? '#c9c6c0' : '#6a4024', browColor: o.old ? '#9a968e' : undefined, seed: 21, ...o.bean });
  b.parts.eyes && Object.values(b.parts.eyes).forEach(e => { const low = e.lowPiv.children[0]; low.material = toon(o.bags ? '#b98a78' : '#e2bd9e'); b.lowMat = low.material; });
  return b;
}
export const setBags = (b, k) => { if (b.lowMat) b.lowMat.color.set(new THREE.Color('#e2bd9e').lerp(new THREE.Color('#9a6a62'), k)); };
export const friendA = (o = {}) => bean({ name: 'Bruce', outfit: 'tee', colors: { main: '#3f8a7a', legs: '#c2a878' }, skin: 'tan', hair: 'bowl', hairColor: '#2a1a12', seed: 31, ...o });
export const friendB = (o = {}) => bean({ name: 'Joe', outfit: 'tee', colors: { main: '#d9a21b', legs: '#3a3f4a' }, skin: 'olive', hair: 'curly', hairColor: '#1e1612', seed: 37, ...o });
export const researcher = (o = {}) => bean({ name: 'Researcher', outfit: 'labcoat', colors: { main: '#f4f2ec', legs: '#3a3f4a' }, skin: 'light', hair: 'bowl', hairColor: '#4a3020', glasses: true, seed: 44, ...o });

// a pivot at hip height so a bean can topple / lie down. returns the pivot group (add it to the stage)
export function hipPivot(b, hipY = 0.9) { const p = new THREE.Group(); b.position.set(0, -hipY, 0); p.add(b); return p; }
// lie on the back along -X (head toward -X), face up
const _m = new THREE.Matrix4();
export function lieBack(p) { _m.makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)); p.setRotationFromMatrix(_m); }

// ---------- overlays ----------
// frame-1 hook: two big lines, fully drawn from the very first frame (no pop-in), gentle pulse, fades with k
export function hook(g, t, lines, k = 1, y = 0.24) {
  if (k <= 0) return; g.save(); g.globalAlpha = clamp(k); const s = 1 + 0.015 * Math.sin(t * 5);
  lines.forEach((l, i) => { const [str, col, size] = l; g.save(); g.translate(E.W / 2, E.H * y + i * size * 1.02); g.scale(s, s);
    g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 24; g.shadowOffsetY = 8; IT(g, str, 0, 0, size, { color: col, stroke: '#141014', maxW: E.W * 0.9 }); g.restore(); g.restore(); });
  g.restore();
}
// small "HOURS AWAKE" counter pill at the top of the frame
export function topCounter(g, value, o = {}) {
  const { k = 1, title = 'HOURS AWAKE', y = 0.115, gold = false } = o; if (k <= 0) return; const p = ease.outBack(clamp(k));
  g.save(); g.translate(E.W / 2, E.H * y); g.scale(p, p); g.globalAlpha = clamp(k * 1.5);
  g.fillStyle = 'rgba(20,14,18,.84)'; g.beginPath(); g.roundRect(-250, -82, 500, 164, 40); g.fill(); g.lineWidth = 6; g.strokeStyle = gold ? '#ffd25a' : 'rgba(255,255,255,.25)'; g.stroke();
  IT(g, title, 0, -42, 40, { color: '#ffffff', maxW: 440 }); IT(g, String(Math.round(value)), 0, 26, 92, { color: gold ? '#ffd25a' : '#ffffff', stroke: INK, maxW: 440 }); g.restore();
}
// gold pill tag ("SAN DIEGO", "DECADES LATER")
export function tag(g, str, k = 1, y = 0.115) { if (k <= 0) return; g.save(); const s = 0.8 + 0.2 * ease.outBack(clamp(k)); g.translate(E.W / 2, E.H * y); g.scale(s, s); g.globalAlpha = clamp(k * 1.5); g.font = `700 54px "${FONTS.title}"`; const w = g.measureText(str).width + 80; g.fillStyle = 'rgba(20,14,18,.84)'; g.beginPath(); g.roundRect(-w / 2, -44, w, 88, 44); g.fill(); text(g, str, 0, 2, { size: 54, color: '#ffd25a', weight: 700 }); g.restore(); }
// list card with word-timed lines: times = [t per line] (seconds into the shot), t0 = card start
export function listCard(g, t, t0, title, lines, times) {
  const age = t - t0; if (age < 0) return; const p = ease.outBack(clamp(age / 0.4));
  g.save(); g.translate(E.W / 2, E.H * 0.42); g.scale(p, p); g.rotate((1 - clamp(age / 0.4)) * -4 * Math.PI / 180);
  const rr = (x, y, w, h, r, fill, lw = 8) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } };
  const H = 260 + lines.length * 150; rr(-440, -H / 2, 880, H, 24, '#fbfaf4'); rr(-440, -H / 2, 880, 130, 24, '#2a1c15', 0); IT(g, title, 0, -H / 2 + 66, 72, { color: '#ffd25a', maxW: 780 });
  lines.forEach((l, i) => { const r = clamp((t - times[i]) / 0.25); if (r <= 0) return; const y = -H / 2 + 220 + i * 150; g.save(); g.globalAlpha = r; g.translate(0, (1 - r) * 20);
    rr(-370, y - 40, 80, 80, 14, '#fff', 6); const chk = clamp((t - times[i] - 0.12) / 0.2); if (chk > 0) { g.save(); g.lineWidth = 13; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#d8342c'; g.setLineDash([90 * chk, 200]); g.beginPath(); g.moveTo(-352, y); g.lineTo(-334, y + 22); g.lineTo(-300, y - 24); g.stroke(); g.restore(); }
    IT(g, l, -255, y, 58, { align: 'left', weight: 900, maxW: 640 }); g.restore(); });
  g.restore();
}
// red rubber stamp
export function stamp(g, str, age, x = E.W / 2, y = E.H * 0.5, rot = -0.2) {
  if (age < 0) return; const k = clamp(age / 0.18); const s = lerp(2.2, 1, ease.out(k)); g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha = clamp(k * 1.6) * 0.95;
  g.font = `900 104px "${FONTS.ui}"`; const w = g.measureText(str).width + 80; g.lineWidth = 14; g.strokeStyle = '#d8342c'; g.beginPath(); g.roundRect(-w / 2, -80, w, 160, 22); g.stroke();
  g.fillStyle = '#d8342c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, 0, 6); g.restore();
}
// floating Z letters (a larger, bolder version for the "zzz big" beat)
export function bigZ(g, x, y, t, k = 1, size = 1) { if (k <= 0) return; for (let i = 0; i < 3; i++) { const a = ((t * 0.5 + i / 3) % 1); text(g, 'Z', x + a * 110 * size + Math.sin(a * 6) * 12, y - a * 220 * size, { size: (56 + a * 60) * size, color: '#ffffff', stroke: 12, strokeColor: '#20161a', weight: 700, alpha: k * Math.sin(Math.PI * a) }); } }
