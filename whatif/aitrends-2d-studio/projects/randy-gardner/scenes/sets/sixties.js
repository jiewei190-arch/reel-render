// scenes/sets/sixties.js — 1960s pack for the Toon 3D kit (randy-gardner Short). Kit-style, reusable sets + props.
// Same contract as kits/toon3d/sets.js: SETS60.x(stage, opts) adds itself to the stage and returns
//   { group, spots: { name: [x, z] }, cams: { name: { pos, look, fov } }, update(t), ...extras }
// Camera at +Z looking toward -Z. Everything original; no brands, logos or real titles (posters are blank colour blocks).
//
//   import { SETS60, P60 } from './sets/sixties.js';
//   const set = SETS60.bedroom(st, { time: 'night' });  set.clock.set(3.25);  set.calendar.show(4, tearK);  set.update(t)
import { THREE, toon, flat, canvasTex, outline, rbox, box, cyl, ball, torus, lathe, blob } from '/kits/toon3d/toon.js';
import * as PR from '/kits/toon3d/props.js';
import * as FX from '/kits/toon3d/fx.js';
import { rng, clamp, ease, lerp } from '/engine/core.js';
import { shadeHex } from '/kits/toon3d/rig.js';

const G = PR.propGroup;
const done = (g, px = 2.6) => { outline(g, { px }); return g; };
const fxList = () => { const L = []; L.run = (t) => L.forEach(f => f.update(t)); return L; };
const texFloor = (w, d, tex) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), PR.texMat(tex)); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.userData.noOutline = true; return m; };
const wall = (w, h, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; m.userData.noOutline = true; return m; };
const decal = (w, h, map, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.basic ? new THREE.MeshBasicMaterial({ map, transparent: !!o.transparent }) : toon('#ffffff', { map, transparent: !!o.transparent })); m.userData.noOutline = true; m.receiveShadow = !o.basic; return m; };
const FONT = (w, s) => `${w} ${s}px Fredoka, Nunito, sans-serif`;

// ---------- textures ----------
const _tx = new Map(); const cached = (k, f) => (_tx.has(k) ? _tx.get(k) : (_tx.set(k, f()), _tx.get(k)));
export const TEX60 = {
  // mid-century wallpaper: soft base with small diamond/starburst repeats
  wallpaper: (base = '#e9d7a8', ink = '#c9a35a', rep = [6, 3]) => { const t = cached(`wp${base}${ink}`, () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = 5; g.lineCap = 'round';
    for (const [cx, cy] of [[64, 64], [192, 192]]) { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(cx - Math.cos(a) * 22, cy - Math.sin(a) * 22); g.lineTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22); g.stroke(); } }
    g.fillStyle = shadeHex(ink, 0.1); for (const [cx, cy] of [[192, 64], [64, 192]]) { g.beginPath(); g.moveTo(cx, cy - 14); g.lineTo(cx + 9, cy); g.lineTo(cx, cy + 14); g.lineTo(cx - 9, cy); g.fill(); } })); const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(...rep); c.needsUpdate = true; return c; },
  checker: (a = '#efe6d2', b = '#3f8a7a', rep = [6, 6]) => { const t = cached(`ck${a}${b}`, () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); })); const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(...rep); c.needsUpdate = true; return c; },
  // gym floor: honey planks with a painted court line
  gym: () => cached('gym', () => canvasTex(1024, 1024, (g, w, h) => { const r = rng(5); g.fillStyle = '#d9a866'; g.fillRect(0, 0, w, h); for (let i = 0; i < 32; i++) { g.fillStyle = shadeHex('#d9a866', (r() - 0.5) * 0.1); g.fillRect(i * 32, 0, 30, h); }
    g.strokeStyle = 'rgba(80,40,10,.18)'; g.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = Math.floor(r() * 32) * 32, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y); g.stroke(); }
    g.strokeStyle = '#b8402e'; g.lineWidth = 14; g.beginPath(); g.arc(w / 2, h * 0.15, 260, 0, Math.PI); g.stroke(); g.strokeStyle = '#2f5f9a'; g.beginPath(); g.moveTo(0, h * 0.72); g.lineTo(w, h * 0.72); g.stroke(); })),
  carpet: () => { const t = cached('carpet', () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2a1f4a'; g.fillRect(0, 0, w, h); const r = rng(9); const cs = ['#e04a8a', '#3ac0d8', '#f2c230', '#7a5ad8'];
    for (let i = 0; i < 40; i++) { g.strokeStyle = cs[i % 4]; g.lineWidth = 4; const x = r() * w, y = r() * h; if (i % 3 === 0) { g.beginPath(); g.arc(x, y, 8 + r() * 8, 0, 7); g.stroke(); } else if (i % 3 === 1) { g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x + 10, y - 12); g.lineTo(x + 18, y + 6); g.stroke(); } else { g.fillStyle = cs[i % 4]; g.fillRect(x, y, 6, 6); } } })); const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(5, 5); c.needsUpdate = true; return c; },
  // poster: blank colour blocks only (no text, no logos)
  poster: (a, b, c, seed = 1) => cached(`po${a}${b}${c}${seed}`, () => canvasTex(256, 360, (g, w, h) => { const r = rng(seed); g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b;
    if (seed % 3 === 0) { g.beginPath(); g.arc(w / 2, h * 0.42, 80, 0, 7); g.fill(); g.fillStyle = c; g.fillRect(30, h * 0.72, w - 60, 22); g.fillRect(30, h * 0.8, w * 0.5, 14); }
    else if (seed % 3 === 1) { for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? b : c; g.fillRect(0, i * 46 + 40, w, 28); } g.fillStyle = shadeHex(a, -0.3); g.fillRect(30, h - 70, w - 60, 30); }
    else { g.fillStyle = b; g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w - 30, h - 90); g.lineTo(30, h - 90); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(w / 2, h * 0.55, 40 + r() * 10, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); })),
  clockFace: () => cached('clock', () => canvasTex(512, 512, (g, w, h) => { const c = w / 2; g.fillStyle = '#fbf6e8'; g.beginPath(); g.arc(c, c, c - 4, 0, 7); g.fill(); g.strokeStyle = '#2a1c15'; g.lineWidth = 22; g.beginPath(); g.arc(c, c, c - 14, 0, 7); g.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, big = i % 5 === 0; g.lineWidth = big ? 12 : 5; g.beginPath(); g.moveTo(c + Math.sin(a) * (c - 40), c - Math.cos(a) * (c - 40)); g.lineTo(c + Math.sin(a) * (c - (big ? 82 : 56)), c - Math.cos(a) * (c - (big ? 82 : 56))); g.stroke(); }
    g.fillStyle = '#2a1c15'; g.font = FONT(700, 74); g.textAlign = 'center'; g.textBaseline = 'middle'; [[12, 0], [3, 1], [6, 2], [9, 3]].forEach(([n, i]) => { const a = i * Math.PI / 2; g.fillText(String(n), c + Math.sin(a) * (c - 132), c - Math.cos(a) * (c - 132) + 4); }); })),
  calPage: (day, accent = '#c8402e') => cached(`cal${day}${accent}`, () => canvasTex(256, 320, (g, w, h) => { g.fillStyle = '#fbf8ee'; g.fillRect(0, 0, w, h); g.fillStyle = accent; g.fillRect(0, 0, w, 84); g.fillStyle = '#fff'; g.font = FONT(700, 56); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DAY', w / 2, 46);
    g.fillStyle = '#2a1c15'; g.font = FONT(700, day >= 10 ? 190 : 210); g.fillText(String(day), w / 2, 210); g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4); })),
  // science-fair tri-fold boards: a title strip and coloured blocks; the hero board gets a giant "?"
  board: (kind = 0, accent = '#2f6fc0') => cached(`bd${kind}${accent}`, () => canvasTex(512, 384, (g, w, h) => { const r = rng(kind + 3); g.fillStyle = '#f7f3e8'; g.fillRect(0, 0, w, h); g.fillStyle = accent; g.fillRect(20, 20, w - 40, 56);
    if (kind === 9) { g.fillStyle = '#2a1c15'; g.font = FONT(700, 260); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#2a1c15'; g.fillStyle = '#e04a3a'; g.strokeText('?', w / 2, h * 0.6); g.fillText('?', w / 2, h * 0.6); return; }
    for (let i = 0; i < 4; i++) { g.fillStyle = ['#e8c25a', '#9fc8e0', '#e09a8a', '#a8d08a'][(i + kind) % 4]; g.fillRect(30 + (i % 2) * 240, 100 + Math.floor(i / 2) * 140, 210, 120); g.fillStyle = 'rgba(42,28,21,.35)'; g.fillRect(40 + (i % 2) * 240, 196 + Math.floor(i / 2) * 140, 120 + r() * 60, 10); } })),
  banner: (txt, bg = '#2f5f9a', fg = '#ffffff') => cached(`bn${txt}${bg}`, () => canvasTex(1024, 192, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2c230'; g.lineWidth = 12; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = fg; g.font = FONT(700, 104); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 6); })),
  playfield: (seed = 1) => cached(`pf${seed}`, () => canvasTex(256, 512, (g, w, h) => { const r = rng(seed); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, seed % 2 ? '#2a3a9a' : '#8a2a6a'); gr.addColorStop(1, '#141030'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { g.fillStyle = ['#f2c230', '#3ac0d8', '#e04a8a', '#7ad84a'][i % 4]; g.beginPath(); g.arc(30 + r() * (w - 60), 40 + r() * (h * 0.6), 10 + r() * 16, 0, 7); g.fill(); }
    g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.moveTo(40, h - 90); g.lineTo(w / 2 - 20, h - 40); g.moveTo(w - 40, h - 90); g.lineTo(w / 2 + 20, h - 40); g.stroke(); })),
  // pinball backglass: abstract starburst + a lit score panel (no titles)
  backglass: (seed = 1, a = '#e04a8a', b = '#f2c230') => cached(`bg${seed}${a}`, () => canvasTex(384, 288, (g, w, h) => { g.fillStyle = '#1a1030'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h * 0.42); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? a : b; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 220, i * Math.PI / 8, (i + 1) * Math.PI / 8); g.fill(); } g.restore();
    g.fillStyle = '#1a1030'; g.beginPath(); g.arc(w / 2, h * 0.42, 54, 0, 7); g.fill(); g.fillStyle = b; g.beginPath(); g.moveTo(w / 2, h * 0.42 - 36); for (let i = 1; i <= 10; i++) { const an = i * Math.PI / 5, rr = i % 2 ? 16 : 36; g.lineTo(w / 2 + Math.sin(an) * rr, h * 0.42 - Math.cos(an) * rr); } g.fill();
    g.fillStyle = '#0a0a12'; g.fillRect(40, h - 70, w - 80, 50); g.fillStyle = '#ff8a3a'; g.font = '700 40px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(seed % 2 ? '0 4 2 8 0 0' : '0 1 7 5 5 0', w / 2, h - 44); })),
  sign: (txt) => cached(`sg${txt}`, () => canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#2f7a4a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2efe4'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#f2efe4'; g.font = FONT(700, 72); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); })),
  road: () => { const t = cached('road', () => canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#3a3a44'; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.04})`; g.fillRect(r() * w, r() * h, 2, 2); } g.fillStyle = '#e8c25a'; g.fillRect(w / 2 - 5, 0, 10, h * 0.5); })); return t; },
};

// ---------- props ----------
// single bed along X, headboard at -X end. .top = mattress top (sit: root.y = top - 0.8). pillow at the headboard end
export function bed(o = {}) {
  const { w = 3.0, d = 1.5, color = '#7a5032', sheet = '#9fc8e0', blanket = '#c8553d' } = o; const g = G();
  g.add(rbox(w, 0.3, d, color, 0, 0.35, 0, 0.05));                                        // frame
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(cyl(0.06, 0.06, 0.3, shadeHex(color, -0.2), sx * (w / 2 - 0.12), 0.1, sz * (d / 2 - 0.12), 8));
  g.add(rbox(w - 0.1, 0.32, d - 0.1, sheet, 0, 0.66, 0, 0.12));                         // mattress
  g.add(rbox(w * 0.6, 0.12, d - 0.02, blanket, w * 0.18, 0.84, 0, 0.06));                 // blanket over the foot end
  g.add(rbox(0.12, 1.4, d + 0.05, color, -w / 2 - 0.02, 0.7, 0, 0.05));                    // headboard
  g.add(rbox(0.12, 0.85, d + 0.05, color, w / 2 + 0.02, 0.45, 0, 0.05));                  // footboard
  const pil = rbox(0.6, 0.2, d * 0.7, '#fbf8ee', -w / 2 + 0.45, 0.9, 0, 0.1); g.add(pil);
  g.add(blob(1.8, 0.25)); g.top = 0.82; g.pillow = pil; return done(g);
}
export function nightstand(o = {}) { const { color = '#8a5a32' } = o; const g = G(rbox(0.8, 0.75, 0.6, color, 0, 0.375, 0, 0.04), box(0.6, 0.04, 0.02, shadeHex(color, -0.35), 0, 0.5, 0.31), ball(0.04, '#d4a73a', 0, 0.42, 0.33, 10)); g.top = 0.75; return done(g); }
// table lamp (cone shade). .setOn(k) glows the shade
export function tableLamp(o = {}) { const { shade = '#f2d89a' } = o; const g = G(cyl(0.16, 0.2, 0.06, '#c9a14a', 0, 0.03, 0, 16), cyl(0.03, 0.03, 0.5, '#c9a14a', 0, 0.3, 0, 8)); const sm = toon(shade, { fresh: true, emissive: new THREE.Color('#ffcf7a'), emissiveIntensity: 0.0 }); const sh = lathe([[0.3, 0], [0.18, 0.36], [0.001, 0.37]], sm, 20); sh.position.y = 0.45; g.add(sh);
  const gl = FX.glow(1.6, '#ffc870', 0.0); gl.position.y = 0.62; g.add(gl); done(g); g.setOn = (k) => { sm.emissiveIntensity = 0.9 * k; gl.material.opacity = 0.55 * k; }; return g; }
// wall clock: face + hour/minute hands. .set(hours) (e.g. 3.25 = quarter past three). Faces +Z.
export function wallClock(o = {}) { const { r = 0.55, rim = '#c8553d' } = o; const g = G(); const body = cyl(r * 1.08, r * 1.08, 0.14, rim, 0, 0, 0, 32); body.rotation.x = Math.PI / 2; g.add(body);
  const face = decal(r * 2, r * 2, TEX60.clockFace()); face.position.z = 0.075; face.material = new THREE.MeshBasicMaterial({ map: TEX60.clockFace(), transparent: true }); g.add(face);
  const hand = (len, wd, c, z) => { const piv = new THREE.Group(); piv.position.z = z; const m = new THREE.Mesh(new THREE.BoxGeometry(wd, len, 0.02), flat(c)); m.position.y = len * 0.42; m.userData.noOutline = true; piv.add(m); g.add(piv); return piv; };
  const hh = hand(r * 0.55, r * 0.11, '#2a1c15', 0.09), mh = hand(r * 0.82, r * 0.07, '#2a1c15', 0.1); const cap = ball(r * 0.08, '#c8553d', 0, 0, 0.11, 12); g.add(cap);
  done(g, 2.4); face.userData.noOutline = true;
  g.set = (hours) => { hh.rotation.z = -(hours % 12) / 12 * Math.PI * 2; mh.rotation.z = -(hours % 1) * Math.PI * 2; }; g.set(10.1); return g; }
// tear-off wall calendar. .show(day, tear 0..1): during a tear the previous page flips forward and falls away
export function calendar(o = {}) { const { w = 0.78, h = 0.98 } = o; const g = G(rbox(w + 0.12, h + 0.14, 0.06, '#5a3a22', 0, 0, 0, 0.03)); const ring = cyl(0.05, 0.05, 0.08, '#c9a14a', 0, h / 2 + 0.06, 0.04, 10); g.add(ring);
  const page = decal(w, h, TEX60.calPage(1)); page.position.z = 0.04; g.add(page); const fly = decal(w, h, TEX60.calPage(1), { transparent: true }); fly.material.side = THREE.DoubleSide; const flyPiv = new THREE.Group(); flyPiv.position.set(0, h / 2, 0.05); fly.position.y = -h / 2; flyPiv.add(fly); g.add(flyPiv);
  done(g, 2.2); page.userData.noOutline = fly.userData.noOutline = true;
  g.show = (day, tear = 0) => { page.material.map = TEX60.calPage(day); page.material.needsUpdate = true;
    if (tear > 0 && tear < 1) { flyPiv.visible = true; fly.material.map = TEX60.calPage(Math.max(1, day - 1)); fly.material.needsUpdate = true; const k = ease.in(tear); flyPiv.rotation.x = -k * 1.9; flyPiv.position.set(k * 0.4, h / 2 - k * 1.6, 0.05 + k * 0.5); flyPiv.rotation.z = k * 0.6; fly.material.opacity = 1 - clamp((tear - 0.6) / 0.4); }
    else flyPiv.visible = false; }; g.show(1); return g; }
// record player on a low cabinet: .update(t, spin) turns the disc; .top = deck height
export function recordPlayer(o = {}) { const { color = '#6a4228', lid = '#c8553d' } = o; const g = G(rbox(1.3, 0.7, 0.7, color, 0, 0.35, 0, 0.04)); for (const sx of [-0.45, 0.45]) g.add(cyl(0.03, 0.02, 0.25, '#2a1c15', sx, -0.0, 0.2, 6));
  g.add(rbox(1.0, 0.16, 0.6, lid, 0, 0.78, 0, 0.04)); const disc = new THREE.Group(); disc.position.set(-0.12, 0.88, 0); const vin = cyl(0.25, 0.25, 0.02, '#161416', 0, 0, 0, 32); const lab = cyl(0.09, 0.09, 0.025, '#f2c230', 0, 0.002, 0, 20); const mark = box(0.03, 0.03, 0.1, '#e04a3a', 0, 0.015, 0.05); disc.add(vin, lab, mark); g.add(disc);
  const arm = box(0.04, 0.04, 0.42, '#c9c4b8', 0.3, 0.92, 0.0); arm.rotation.y = 0.5; g.add(arm); done(g); g.top = 0.86; g.update = (t, spin = 1) => { disc.rotation.y = -t * 3.5 * spin; }; return g; }
export function rug60(o = {}) { const { w = 3.2, d = 2.0, color = '#3f8a7a' } = o; const t = cached(`rug60${color}`, () => canvasTex(256, 160, (g, W, H) => { g.fillStyle = color; g.fillRect(0, 0, W, H); g.strokeStyle = '#f2e6c8'; g.lineWidth = 8; g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.36, H * 0.3, 0, 0, 7); g.stroke(); g.strokeStyle = '#e8a03a'; g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.22, H * 0.16, 0, 0, 7); g.stroke(); })); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toon('#ffffff', { map: t })); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.receiveShadow = true; m.userData.noOutline = true; return G(m); }
// flashlight: point it with .rotation; .setOn(k) shows a soft additive beam (cone) + bulb glow. Beam points +Z
export function flashlight() { const g = G(); const b = cyl(0.06, 0.06, 0.34, '#c8553d', 0, 0, 0, 12); b.rotation.x = Math.PI / 2; const hd = cyl(0.1, 0.07, 0.1, '#c9c4b8', 0, 0, 0.2, 14); hd.rotation.x = Math.PI / 2; g.add(b, hd); done(g, 2.2);
  const beamM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2c0'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); const beam = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.4, 20, 1, true), beamM); beam.rotation.x = -Math.PI / 2; beam.position.z = 1.45; beam.userData.noOutline = true; g.add(beam);
  const gl = FX.glow(0.7, '#fff2c0', 0); gl.position.z = 0.26; g.add(gl); g.setOn = (k) => { beamM.opacity = 0.22 * k; gl.material.opacity = 0.8 * k; }; return g; }
// 1960s fridge (rounded, pastel) with a chrome handle; .door pivot (open with .door.rotation.y)
export function fridge(o = {}) { const { color = '#bfe3d6' } = o; const g = G(rbox(1.1, 2.6, 0.9, color, 0, 1.3, 0, 0.16)); const door = new THREE.Group(); door.position.set(-0.55, 0, 0.46); g.add(door);
  door.add(rbox(1.08, 1.7, 0.08, shadeHex(color, 0.04), 0.54, 1.55, 0, 0.06)); door.add(rbox(0.07, 0.5, 0.08, '#d8d8d4', 0.95, 1.6, 0.08, 0.03)); g.add(box(1.0, 0.03, 0.02, shadeHex(color, -0.25), 0, 0.66, 0.46)); g.add(rbox(1.0, 0.55, 0.06, shadeHex(color, 0.02), 0, 0.36, 0.45, 0.05));
  g.add(blob(0.8, 0.3)); g.door = door; return done(g); }
export function counter(o = {}) { const { w = 3.0, color = '#f2efe4', top = '#e04a5a' } = o; const g = G(rbox(w, 1.0, 0.75, color, 0, 0.5, 0, 0.03), rbox(w + 0.06, 0.08, 0.8, top, 0, 1.04, 0.02, 0.03)); for (let i = 0; i < Math.round(w / 0.75); i++) g.add(box(0.04, 0.6, 0.02, shadeHex(color, -0.25), -w / 2 + (i + 1) * 0.75, 0.55, 0.38)); g.top = 1.08; return done(g); }
export function toaster() { return done(G(rbox(0.46, 0.32, 0.26, '#d8d8d4', 0, 0.16, 0, 0.08), box(0.3, 0.02, 0.05, '#2a2a2a', 0, 0.33, -0.05), box(0.3, 0.02, 0.05, '#2a2a2a', 0, 0.33, 0.05), box(0.05, 0.08, 0.04, '#2a2a2a', 0.25, 0.2, 0)), 2.2); }
// tri-fold presentation board on a table (kind 9 = the hero board with the big "?")
export function triFold(o = {}) { const { kind = 0, accent = '#2f6fc0', s = 1 } = o; const g = G(); const pw = 0.62 * s, ph = 0.86 * s;
  const mid = decal(pw * 1.3, ph, TEX60.board(kind, accent)); mid.position.set(0, ph / 2, 0.03); g.add(rbox(pw * 1.3, ph, 0.03, '#f7f3e8', 0, ph / 2, 0, 0.01), mid);
  for (const sx of [-1, 1]) { const p = new THREE.Group(); p.position.set(sx * pw * 0.65, 0, 0); p.rotation.y = -sx * 0.55; const side = decal(pw * 0.9, ph, TEX60.board(kind + 1 + (sx > 0 ? 1 : 0), accent)); side.position.set(sx * pw * 0.45, ph / 2, 0.03); p.add(rbox(pw * 0.9, ph, 0.03, '#f7f3e8', sx * pw * 0.45, ph / 2, 0, 0.01), side); g.add(p); }
  done(g, 2.2); g.traverse(x => { if (x.geometry?.type === 'PlaneGeometry') x.userData.noOutline = true; }); return g; }
// ribbon rosette (blue, first place): ring of pleats + centre + two tails. Faces +Z
export function rosette(o = {}) { const { color = '#2f5fc0', s = 1 } = o; const g = G(); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const p = ball(0.09, i % 2 ? color : shadeHex(color, 0.15), Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0, 10); p.scale.set(1, 1, 0.4); g.add(p); }
  g.add(cyl(0.13, 0.13, 0.05, '#f2c230', 0, 0, 0.03, 20).rotateX(Math.PI / 2)); for (const sx of [-1, 1]) { const t = rbox(0.12, 0.42, 0.02, color, sx * 0.08, -0.32, -0.01, 0.01); t.rotation.z = sx * 0.25; g.add(t); } g.scale.setScalar(s); return done(g, 2.0); }
// pinball cabinet (original design): sloped playfield, lit backbox, legs. .lights = glow sprites, .flash(k)
export function pinball(o = {}) { const { seed = 1, color = '#e04a8a', trim = '#f2c230' } = o; const g = G(); const L = 1.9, Wd = 0.95;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(cyl(0.04, 0.04, 0.95, '#c9c4b8', sx * (Wd / 2 - 0.08), 0.47, sz * (L / 2 - 0.1), 8));
  const body = new THREE.Group(); body.position.y = 1.05; body.rotation.x = -0.12; g.add(body);
  body.add(rbox(Wd, 0.36, L, color, 0, 0, 0, 0.05)); const pf = decal(Wd - 0.12, L - 0.14, TEX60.playfield(seed), { basic: true }); pf.rotation.x = -Math.PI / 2; pf.position.y = 0.185; body.add(pf);
  body.add(rbox(Wd + 0.04, 0.06, 0.06, trim, 0, 0.2, L / 2, 0.02)); for (const sx of [-1, 1]) body.add(rbox(0.05, 0.08, L, trim, sx * Wd / 2, 0.2, 0, 0.02));
  for (const sx of [-1, 1]) body.add(box(0.06, 0.06, 0.05, '#f2efe4', sx * (Wd / 2 + 0.02), 0.05, L / 2 - 0.2));
  const back = new THREE.Group(); back.position.set(0, 1.12, -L / 2 + 0.1); g.add(back); back.add(rbox(Wd, 0.9, 0.3, shadeHex(color, -0.2), 0, 0.45, 0, 0.05)); const glass = decal(Wd - 0.12, 0.72, TEX60.backglass(seed, color, trim), { basic: true }); glass.position.set(0, 0.47, 0.155); back.add(glass);
  done(g, 2.4); pf.userData.noOutline = glass.userData.noOutline = true;
  const lights = []; const r = rng(seed); for (let i = 0; i < 6; i++) { const gl = FX.glow(0.5, ['#ff5ab0', '#5ae0ff', '#ffd23a'][i % 3], 0.5); gl.position.set((r() - 0.5) * (Wd - 0.3), 1.35 - i * 0.02, (r() - 0.5) * (L - 0.5)); g.add(gl); lights.push(gl); }
  const halo = FX.glow(2.4, color, 0.35); halo.position.set(0, 1.6, -L / 2 + 0.3); g.add(halo);
  g.add(blob(1.3, 0.3)); g.lights = lights; g.update = (t, k = 0) => { lights.forEach((l, i) => { l.material.opacity = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * (5 + i) + i * 2)) + k * 0.4; }); halo.material.opacity = 0.3 + 0.5 * k; }; return g; }
// simple 1960s sedan (re-dressed from the kit's truck proportions): long body, cabin on pillars (no glass, so the driver reads),
// round headlights with glow, whitewall tyres. Faces +Z. .seat = [x, y, z] driver hip spot, .drive(dist), .wheel (steering wheel)
export function sedan(o = {}) { const { color = '#7aa0c8', roof = '#f2efe4' } = o; const dark = shadeHex(color, -0.25); const g = G();
  g.add(rbox(1.9, 0.62, 4.6, color, 0, 0.78, 0, 0.18)); g.add(rbox(1.92, 0.1, 4.62, '#d8d8d4', 0, 0.62, 0, 0.04));               // body + chrome strip
  g.add(rbox(1.7, 0.08, 1.8, roof, 0, 2.62, -0.35, 0.06)); for (const sx of [-1, 1]) for (const z of [0.5, -1.2]) g.add(cyl(0.035, 0.035, 1.52, roof, sx * 0.78, 1.86, z, 8));   // roof on pillars
  g.add(rbox(1.6, 0.36, 0.7, dark, 0, 1.2, -0.9, 0.08));                                                                                  // back seat
  g.add(rbox(1.6, 0.12, 0.08, '#2a2a2a', 0, 1.12, 0.62, 0.02)); const wheel = torus(0.18, 0.025, '#2a2a2a', 0.38, 1.4, 0.45); wheel.rotation.x = -1.0; g.add(wheel);
  g.add(rbox(1.75, 0.08, 0.04, '#9fc8e0', 0, 1.5, 0.55, 0.02).rotateX(-0.5));                                                       // windscreen rim only
  g.add(box(1.2, 0.3, 0.05, '#d8d8d4', 0, 0.75, 2.31)); for (const sx of [-0.65, 0.65]) g.add(ball(0.14, '#fff6d0', sx, 0.85, 2.27, 14)); for (const sx of [-0.72, 0.72]) g.add(ball(0.09, '#e04a3a', sx, 0.85, -2.3, 10));
  const wheels = []; for (const z of [1.5, -1.5]) for (const sx of [-1, 1]) { const wg = new THREE.Group(); wg.position.set(sx * 0.92, 0.42, z); const ty = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.12, 10, 24), toon('#1e1c1c')); ty.rotation.y = Math.PI / 2; const ww = cyl(0.22, 0.22, 0.1, '#f2efe4', 0, 0, 0, 16); ww.rotation.z = Math.PI / 2; const hub = cyl(0.11, 0.11, 0.12, '#c9c4b8', 0, 0, 0, 12); hub.rotation.z = Math.PI / 2; wg.add(ty, ww, hub); g.add(wg); wheels.push(wg); }
  g.add(blob(2.8, 0.35)); done(g, 2.6);
  const beams = []; for (const sx of [-0.65, 0.65]) { const gl = FX.glow(1.4, '#fff2c0', 0.8); gl.position.set(sx, 0.85, 2.45); g.add(gl); beams.push(gl); }
  g.seat = [0.38, 0.62, 0.0]; g.wheel = wheel; g.drive = (d) => wheels.forEach(w => (w.rotation.x = d / 0.42)); return g; }
// lamp post with a warm glow; .setOn(k)
export function lampPost(o = {}) { const { h = 4.2 } = o; const g = G(cyl(0.07, 0.1, h, '#3a3a44', 0, h / 2, 0, 10), cyl(0.2, 0.25, 0.15, '#3a3a44', 0, 0.07, 0, 12), rbox(0.9, 0.08, 0.08, '#3a3a44', 0.4, h - 0.1, 0, 0.02)); const lm = toon('#fff2c0', { fresh: true, emissive: new THREE.Color('#ffd27a'), emissiveIntensity: 0.8 }); const bulb = lathe([[0.22, 0], [0.1, 0.18], [0.001, 0.2]], lm, 16); bulb.rotation.x = Math.PI; bulb.position.set(0.8, h - 0.1, 0); g.add(bulb); done(g, 2.2);
  const gl = FX.glow(2.6, '#ffc870', 0.6); gl.position.set(0.8, h - 0.35, 0); g.add(gl); g.setOn = (k) => { gl.material.opacity = 0.6 * k; lm.emissiveIntensity = 0.8 * k; }; return g; }
// street-name sign on a pole (fictional street). .board = the sign group (wobble it)
export function streetSign(o = {}) { const { txt = 'ELM AVE', h = 2.9 } = o; const g = G(cyl(0.05, 0.05, h, '#8a8a90', 0, h / 2, 0, 8)); const board = G(); board.position.set(0, h - 0.1, 0); const pl = rbox(1.4, 0.36, 0.04, '#2f7a4a', 0, 0, 0, 0.02); const fc = decal(1.32, 0.3, TEX60.sign(txt), { basic: true }); fc.position.z = 0.025; const bk = fc.clone(); bk.rotation.y = Math.PI; bk.position.z = -0.025; board.add(pl, fc, bk); g.add(board); done(g, 2.2); fc.userData.noOutline = bk.userData.noOutline = true; g.board = board; g.add(blob(0.4, 0.3)); return g; }
// little 60s house (ranch style) for the street backdrop
export function ranchHouse(o = {}) { const { w = 6, color = '#e8d4b0', roof = '#8a4a3a', door = '#3f8a7a', seed = 1, lit = 0 } = o; const g = PR.facade({ w, h: 2.8, d: 4, color, trim: roof, windows: 2, seed });
  const tri = new THREE.Shape(); tri.moveTo(-2.4, 0); tri.lineTo(2.4, 0); tri.lineTo(0, 1.3); tri.closePath();
  const rf = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: w + 0.6, bevelEnabled: false }), toon(roof)); rf.rotation.y = Math.PI / 2; rf.position.set(-(w + 0.6) / 2, 2.8, -2); rf.castShadow = true; g.add(rf);
  if (lit) for (const sx of [-1, 1]) { const wl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd98a') })); wl.position.set(sx * w * 0.28, 1.7, 0.03); wl.userData.noOutline = true; g.add(wl); }
  return g; }

// ---------- sets ----------
// BEDROOM, 1964: single bed (long side to camera), wall clock above it, tear-off calendar right, blank colour posters, a window
// (night sky or morning light), nightstand + lamp, record player on a low cabinet, rug. time: 'night' | 'late' | 'morning' | 'day'
// Extras: clock (.set(h)), calendar (.show(day, tear)), lamp (.setOn(k)), player (.update(t)), bed (.top), window, setTime(name)
export function bedroom(st, o = {}) {
  const { time = 'night', seed = 3 } = o; const g = new THREE.Group(); st.add(g); const fx = fxList();
  const W = 10, Dp = 7, H = 6.5;
  g.add(texFloor(W, Dp + 6, PR.TEX.planks('#9a6a42', [5, 5], 8)));
  { const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, Dp + 6), toon('#f2e8d4')); ce.rotation.x = Math.PI / 2; ce.position.y = H; ce.userData.noOutline = true; g.add(ce); }
  const paper = PR.texMat(TEX60.wallpaper('#e8d3a0', '#c99a4a', [5, 3.5]));
  g.add(wall(W, H, paper, 0, H / 2, -Dp / 2));
  g.add(wall(Dp + 6, H, paper, -W / 2, H / 2, 0, Math.PI / 2), wall(Dp + 6, H, paper, W / 2, H / 2, 0, -Math.PI / 2));
  g.add(PR.propGroup(box(W, 0.3, 0.06, '#6a4228', 0, 0.15, -Dp / 2 + 0.03)));   // skirting
  // window on the back wall, left
  const winM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#1e2a5a') }); const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3), winM); win.position.set(-3.4, 2.55, -Dp / 2 + 0.02); win.userData.noOutline = true; g.add(win);
  g.add(PR.propGroup(rbox(1.7, 0.1, 0.12, '#f2efe4', -3.4, 1.85, -Dp / 2 + 0.06, 0.02), rbox(1.7, 0.1, 0.12, '#f2efe4', -3.4, 3.25, -Dp / 2 + 0.06, 0.02), rbox(0.1, 1.5, 0.12, '#f2efe4', -4.2, 2.55, -Dp / 2 + 0.06, 0.02), rbox(0.1, 1.5, 0.12, '#f2efe4', -2.6, 2.55, -Dp / 2 + 0.06, 0.02), rbox(0.06, 1.3, 0.08, '#f2efe4', -3.4, 2.55, -Dp / 2 + 0.06, 0.02)));
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color('#f6efcf') })); moon.position.set(-3.8, 2.85, -Dp / 2 + 0.03); moon.userData.noOutline = true; g.add(moon);
  // posters: blank colour blocks
  const pst = (tx, x, y, s = 1) => { const p = decal(0.9 * s, 1.26 * s, tx); p.position.set(x, y, -Dp / 2 + 0.02); g.add(p); };
  pst(TEX60.poster('#3f8a7a', '#f2c230', '#e8e0c8', 3), -1.75, 2.9, 0.95); pst(TEX60.poster('#c8553d', '#f2e6c8', '#2a3a5a', 1), 3.3, 2.9, 1.0);
  // bed against the back wall, long side to camera
  const bd = bed({ w: 3.0, d: 1.45 }).at(-0.3, 0, -2.6); g.add(bd);
  const clk = wallClock({ r: 0.55 }).at(-0.2, 3.25, -Dp / 2 + 0.08); g.add(clk);
  const cal = calendar().at(1.15, 2.85, -Dp / 2 + 0.04); g.add(cal);
  const ns = nightstand().at(1.75, 0, -2.95); g.add(ns); const lp = tableLamp().at(1.75, ns.top, -2.95); g.add(lp);
  const rp = recordPlayer().at(3.05, 0, -2.75, -0.15); g.add(rp);
  g.add(rug60({ w: 3.4, d: 2.0 }).at(0.2, 0, -0.6)); g.add(PR.plant({ color: '#4f7a3a', pot: '#c8553d' }).at(-4.3, 0, -2.6));
  // a soft lamp pool on the wall and a window light shaft (additive), switched by setTime
  const pool = FX.glow(3.2, '#ffcf7a', 0.0); pool.position.set(1.75, 1.6, -Dp / 2 + 0.3); g.add(pool);
  const shaftM = new THREE.MeshBasicMaterial({ map: canvasTex(64, 128, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,240,210,0)'); gr.addColorStop(0.45, 'rgba(255,240,210,.6)'); gr.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 4.2), shaftM); shaft.rotation.x = -Math.PI / 2; shaft.rotation.z = 0.5; shaft.position.set(-2.4, 0.02, -1.2); shaft.userData.noOutline = true; g.add(shaft);
  const lampLight = new THREE.PointLight(new THREE.Color('#ffc27a'), 0, 9, 1.6); lampLight.position.set(1.75, 1.6, -2.6); g.add(lampLight);
  const setTime = (tm, k = 1) => {
    const night = tm === 'night' || tm === 'late';
    winM.color.set(night ? (tm === 'late' ? '#2a2f6a' : '#141c48') : tm === 'morning' ? '#ffe3a8' : '#bfe0ff'); moon.visible = night;
    lp.setOn(night ? 1 : 0); pool.material.opacity = night ? 0.45 : 0; lampLight.intensity = night ? 9 : 0; shaftM.opacity = night ? 0 : (tm === 'morning' ? 0.55 : 0.4) * k;
  };
  setTime(time);
  fx.push({ update: (t) => rp.update(t, o.spin ?? 0) });
  return {
    group: g, fx, update: fx.run, clock: clk, calendar: cal, lamp: lp, player: rp, bed: bd, window: win, shaft, setTime, lampLight,
    spots: { bed: [-0.3, -2.0], bedEdge: [0.2, -1.7], left: [-2.2, -0.6], right: [2.0, -0.8], player: [3.2, -1.7], center: [0, -0.4] },
    cams: { wide: { pos: [0, 2.8, 9.5], look: [0, 1.7, -2], fov: 40 }, medium: { pos: [0, 2.2, 5.2], look: [0, 1.8, -2], fov: 36 }, close: { pos: [0.2, 2.0, 2.0], look: [0.1, 1.7, -1.7], fov: 32 } },
  };
}

// SCIENCE FAIR in a school gym: honey plank floor with court lines, two-tone block walls, high windows, a banner,
// rows of tables with tri-fold boards, a ribbon rosette on the hero table. Extras: hero (the hero board), rosette
export function scienceFair(st, o = {}) {
  const { seed = 2, banner = 'SCIENCE FAIR' } = o; const g = new THREE.Group(); st.add(g); const fx = fxList();
  const W = 20, Dp = 18, H = 7;
  const fl = texFloor(W, Dp, TEX60.gym()); fl.position.z = -2; g.add(fl);
  const block = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#d8d2c0'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(90,80,60,.25)'; x.lineWidth = 4; for (let j = 0; j < 8; j++) { x.beginPath(); x.moveTo(0, j * 32); x.lineTo(w, j * 32); x.stroke(); for (let i = 0; i < 4; i++) { const xx = i * 64 + (j % 2) * 32; x.beginPath(); x.moveTo(xx, j * 32); x.lineTo(xx, j * 32 + 32); x.stroke(); } } }, { repeat: [10, 2] });
  const upper = PR.texMat(PR.TEX.plaster('#efe6cf', [1, 1]));
  g.add(wall(W, 2.6, toon('#ffffff', { map: block }), 0, 1.3, -9), wall(W, H - 2.6, upper, 0, 2.6 + (H - 2.6) / 2, -9.01));
  g.add(PR.propGroup(box(W, 0.18, 0.08, '#2f5f9a', 0, 2.6, -8.97)));
  for (let i = 0; i < 4; i++) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2), new THREE.MeshBasicMaterial({ color: new THREE.Color('#cfe6f6') })); wn.position.set(-6.6 + i * 4.4, 5.5, -8.98); wn.userData.noOutline = true; g.add(wn); for (let k = 1; k < 3; k++) g.add(PR.propGroup(box(0.06, 1.2, 0.04, '#5a6a7a', -6.6 + i * 4.4 - 1.1 + k * 0.733, 5.5, -8.96))); }
  for (const sx of [-1, 1]) g.add(wall(Dp, H, upper, sx * W / 2, H / 2, -2, -sx * Math.PI / 2));
  const bn = decal(5.2, 1.0, TEX60.banner(banner)); bn.position.set(0, 3.7, -8.95); g.add(bn);
  // tables: [x, z, rotY, boardKind, accent]
  const tables = [[0, -2.2, 0, 9, '#c8402e'], [-3.6, -3.0, 0.25, 0, '#2f6fc0'], [3.6, -3.0, -0.25, 3, '#3f8a4a'], [-5.8, -6.2, 0.2, 5, '#c8553d'], [0.2, -6.8, 0, 6, '#7a4ac8'], [5.8, -6.2, -0.2, 7, '#e0a020']];
  let hero = null;
  for (const [x, z, ry, kind, acc] of tables) { const tg = G(); tg.position.set(x, 0, z); tg.rotation.y = ry; g.add(tg);
    tg.add(PR.table({ w: 2.2, d: 0.9, h: 0.95, color: '#8a6a4a' })); const cloth = rbox(2.25, 0.04, 0.95, kind === 9 ? '#f2efe4' : '#e8e0d0', 0, 1.0, 0, 0.01); tg.add(PR.propGroup(cloth));
    const tf = triFold({ kind, accent: acc, s: kind === 9 ? 1.25 : 1 }); tf.position.set(0, 1.02, -0.2); tg.add(tf); if (kind === 9) hero = tg;
    if (kind !== 9) tg.add(PR.propGroup(ball(0.12, ['#e04a3a', '#3ac0d8', '#f2c230'][(kind) % 3], 0.75, 1.13, 0.15, 12))); }
  const ros = rosette({ s: 1.1 }); ros.position.set(0.95, 1.75, -2.4); g.add(ros);
  g.add(PR.plant({ color: '#4f7a3a' }).at(-8.5, 0, -8), PR.plant({ color: '#4f7a3a' }).at(8.5, 0, -8));
  return {
    group: g, fx, update: fx.run, hero, rosette: ros,
    spots: { hero: [0, -1.2], heroL: [-1.3, -1.1], heroR: [1.3, -1.1], aisle: [0, 1.0] },
    cams: { wide: { pos: [0, 3.0, 10], look: [0, 1.8, -3], fov: 44 }, medium: { pos: [0, 2.3, 5.8], look: [0, 1.7, -2], fov: 38 } },
  };
}

// ARCADE: dark room, patterned carpet, neon strips, two pinball cabinets side by side. The cabinets face the back wall, so the
// players (spots p1 / p2, behind them) face the camera over the lit backboxes. Extras: machines [left, right] (.update(t, flash))
export function arcade(st, o = {}) {
  const g = new THREE.Group(); st.add(g); const fx = fxList();
  const fl = texFloor(16, 16, TEX60.carpet()); fl.position.z = -2; g.add(fl);
  const wm = toon('#3a2a5a'); g.add(wall(16, 6, wm, 0, 3, -6.5)); for (const sx of [-1, 1]) g.add(wall(16, 6, wm, sx * 8, 3, -2, -sx * Math.PI / 2));
  const strips = [['#ff5ab0', 3.9], ['#5ae0ff', 4.3]]; for (const [c, y] of strips) { const s = new THREE.Mesh(new THREE.PlaneGeometry(14, 0.08), new THREE.MeshBasicMaterial({ color: new THREE.Color(c) })); s.position.set(0, y, -6.45); s.userData.noOutline = true; g.add(s); const gl = FX.glow(6, c, 0.18); gl.position.set(0, y, -6.3); gl.scale.set(18, 1.4, 1); g.add(gl); }
  const m1 = pinball({ seed: 1, color: '#e04a8a', trim: '#f2c230' }).at(-1.1, 0, -2.2, Math.PI); const m2 = pinball({ seed: 2, color: '#2f9ad8', trim: '#f2efe4' }).at(1.1, 0, -2.2, Math.PI); g.add(m1, m2);
  // a row of cabinets far back (silhouettes with lit screens)
  for (let i = 0; i < 5; i++) { const x = -5.6 + i * 2.8; if (Math.abs(x) < 2.6) continue; const cb = G(rbox(1.0, 2.2, 0.8, '#2a1f3a', 0, 1.1, 0, 0.05)); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.55), new THREE.MeshBasicMaterial({ color: new THREE.Color(['#5ae0ff', '#ff5ab0', '#ffd23a'][i % 3]) })); scr.position.set(0, 1.6, 0.41); scr.userData.noOutline = true; cb.add(scr); g.add(done(cb).at(x, 0, -5.8)); }
  fx.push({ update: (t) => { m1.update(t, o.flash1 || 0); m2.update(t + 1.3, o.flash2 || 0); } });
  return {
    group: g, fx, update: fx.run, machines: [m1, m2],
    spots: { p1: [-1.1, -3.55], p2: [1.1, -3.55] },
    cams: { wide: { pos: [0, 3.2, 6.5], look: [0, 1.6, -2.5], fov: 40 }, overShoulder: { pos: [0, 3.6, 1.4], look: [0, 1.4, -3], fov: 44 } },
  };
}

// KITCHEN, 1960s: checker floor, pastel cabinets + red counter, rounded fridge on the right, a window and a wall clock.
// Extras: fridge (.door), clock
export function kitchen(st, o = {}) {
  const g = new THREE.Group(); st.add(g); const fx = fxList(); const W = 10, Dp = 7, H = 4.2;
  g.add(texFloor(W, Dp + 6, TEX60.checker('#efe6d2', '#3f8a7a', [6, 7])));
  const wm = PR.texMat(TEX60.wallpaper('#f2e6c8', '#e0a080', [5, 2.2])); g.add(wall(W, H, wm, 0, H / 2, -Dp / 2)); for (const sx of [-1, 1]) g.add(wall(Dp + 6, H, wm, sx * W / 2, H / 2, 0, -sx * Math.PI / 2));
  g.add(counter({ w: 3.6 }).at(-1.6, 0, -3.1)); g.add(PR.propGroup(rbox(3.6, 0.9, 0.5, '#bfe3d6', -1.6, 3.1, -3.25, 0.03))); g.add(toaster().at(-2.6, 1.08, -3.1));
  const fr = fridge().at(2.0, 0, -2.95); g.add(fr);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), new THREE.MeshBasicMaterial({ color: new THREE.Color(o.night ? '#1e2a5a' : '#ffe9b8') })); win.position.set(-1.0, 2.1, -Dp / 2 + 0.02); win.userData.noOutline = true; g.add(win);
  g.add(PR.propGroup(rbox(1.56, 0.08, 0.1, '#f2efe4', -1.0, 1.58, -Dp / 2 + 0.06, 0.02), rbox(1.56, 0.08, 0.1, '#f2efe4', -1.0, 2.62, -Dp / 2 + 0.06, 0.02)));
  const clk = wallClock({ r: 0.32, rim: '#3f8a7a' }).at(0.6, 3.15, -Dp / 2 + 0.08); g.add(clk);
  g.add(PR.table({ w: 1.4, d: 1.0, h: 0.95, color: '#e04a5a' }).at(-2.6, 0, 0.2), PR.stool({ color: '#d8d8d4', h: 0.75 }).at(-1.6, 0, 0.5));
  return { group: g, fx, update: fx.run, fridge: fr, clock: clk, spots: { fridge: [2.0, -1.8], stare: [0.1, -0.9] }, cams: { wide: { pos: [0, 2.6, 8], look: [0, 1.6, -2], fov: 40 } } };
}

// STREET AT DUSK, a quiet 1960s suburb: road running into -Z, sidewalk, ranch houses, lamp posts, a street-name sign.
// Extras: sign (.board), lamps, ghost (a person-shaped silhouette slot at the sign: pass any Object3D in o.ghost)
export function duskStreet(st, o = {}) {
  const g = new THREE.Group(); st.add(g); const fx = fxList();
  const grass = texFloor(80, 80, PR.TEX.plaster('#6a8a4a', [10, 10])); grass.position.z = -20; g.add(grass);
  const rd = texFloor(6, 80, TEX60.road()); rd.material.map.wrapT = THREE.RepeatWrapping; rd.material.map.repeat.set(1, 10); rd.position.set(-2.5, 0.01, -20); g.add(rd);
  const sw = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 80), PR.texMat(PR.TEX.stone('#c8c0b0', [1, 30]))); sw.position.set(1.7, 0.07, -20); sw.receiveShadow = true; g.add(sw);
  const houses = [[5.6, -2, '#e8d4b0', '#8a4a3a', '#3f8a7a'], [6.2, -10, '#bfd6e0', '#5a5a6a', '#c8553d'], [-9.5, -6, '#f2e0c0', '#6a4a3a', '#2f5f9a'], [-9.5, -15, '#e0c8d8', '#5a4a5a', '#3f8a7a'], [6.0, -18, '#f2e6c8', '#8a4a3a', '#2f5f9a']];
  houses.forEach(([x, z, c, r, d], i) => g.add(ranchHouse({ color: c, roof: r, door: d, seed: i + 1, lit: 1 }).at(x, 0, z, x > 0 ? -Math.PI / 2 : Math.PI / 2)));
  const lamps = [lampPost().at(0.7, 0, -4, Math.PI), lampPost().at(0.7, 0, -14, Math.PI)]; lamps.forEach(l => g.add(l));
  const sign = streetSign({ txt: o.signText || 'ELM AVE' }).at(1.2, 0.14, 0.2, -0.25); g.add(sign);
  for (const [x, z, s] of [[3.6, 1.5, 1.1], [-6, -2, 1.4], [3.8, -7, 1.0]]) { const tr = G(cyl(0.12, 0.16, 1.6, '#6a4a2a', 0, 0.8, 0, 8), ball(1.0, '#4f7a3a', 0, 2.3, 0, 14), ball(0.7, '#5f8a3a', 0.5, 2.0, 0.3, 12)); g.add(done(tr).at(x, 0, z).s(s)); }
  const hill = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon('#3a3a5a')); hill.scale.set(1.5, 0.14, 0.4); hill.position.set(0, 0, -70); hill.userData.noOutline = true; g.add(hill);
  return { group: g, fx, update: fx.run, sign, lamps, spots: { sign: [1.2, 0.2], walker: [2.2, 2.0] }, cams: { medium: { pos: [3.6, 1.9, 5.5], look: [1.4, 2.0, 0], fov: 38 } } };
}

// NIGHT ROAD for driving shots: dark road with scrolling centre dashes, roadside posts and lamp glows that stream past.
// Put a car at the origin facing +Z; call update(t) with o.speed (units/s). Extras: scroll(dist)
export function nightRoad(st, o = {}) {
  const { speed = 9 } = o; const g = new THREE.Group(); st.add(g); const fx = fxList();
  const ground = texFloor(120, 120, PR.TEX.plaster('#2a3040', [12, 12])); g.add(ground);
  const rdM = PR.texMat(TEX60.road()); rdM.map = rdM.map.clone(); rdM.map.wrapS = rdM.map.wrapT = THREE.RepeatWrapping; rdM.map.repeat.set(1, 14); rdM.map.needsUpdate = true; const rd = new THREE.Mesh(new THREE.PlaneGeometry(7, 120), rdM); rd.rotation.x = -Math.PI / 2; rd.position.set(0, 0.01, 0); rd.receiveShadow = true; rd.userData.noOutline = true; g.add(rd);
  const movers = new THREE.Group(); g.add(movers); const span = 60;
  for (let i = 0; i < 10; i++) { const z = -span / 2 + i * (span / 10); const post = PR.propGroup(cyl(0.06, 0.06, 1.0, '#e8e0d0', 0, 0.5, 0, 6), box(0.14, 0.12, 0.04, '#e04a3a', 0, 0.9, 0.05)); done(post, 2); post.position.set(i % 2 ? 4.2 : -4.2, 0, z); movers.add(post); }
  for (let i = 0; i < 3; i++) { const lp = lampPost({ h: 4.6 }); lp.position.set(-4.8, 0, -span / 2 + i * (span / 3)); movers.add(lp); }
  for (let i = 0; i < 6; i++) { const tr = PR.propGroup(cyl(0.12, 0.16, 1.4, '#3a2a2a', 0, 0.7, 0, 8), ball(1.1, '#24383a', 0, 2.2, 0, 12)); done(tr, 2); tr.position.set(i % 2 ? 7.5 : -7.8, 0, -span / 2 + i * (span / 6) + 3); movers.add(tr); }
  const scroll = (d) => { rdM.map.offset.y = -d / (120 / 14); movers.children.forEach(m => { const base = m.userData.z0 ??= m.position.z; m.position.z = ((base + d + span / 2) % span + span) % span - span / 2; }); };
  fx.push({ update: (t) => scroll(t * speed) });
  return { group: g, fx, update: fx.run, scroll, spots: { car: [0.9, 0] }, cams: { front: { pos: [2.2, 2.2, 6.5], look: [0.4, 1.5, 0], fov: 36 } } };
}

export const SETS60 = { bedroom, scienceFair, arcade, kitchen, duskStreet, nightRoad };
export const P60 = { bed, nightstand, tableLamp, wallClock, calendar, recordPlayer, rug60, flashlight, fridge, counter, toaster, triFold, rosette, pinball, sedan, lampPost, streetSign, ranchHouse };
