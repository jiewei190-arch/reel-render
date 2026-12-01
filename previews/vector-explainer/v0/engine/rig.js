// engine/rig.js — reusable 2D vector character rig.
// Local space: origin at the waist, up is -y. Head centre ≈ (0,-430), shoulders y≈-300. Scale 1 ≈ 840 px tall (hat to coat hem).
// A character = SPEC (look: colours, hat, beard, hair) + STATE per frame (pose, face, timing). Same rig draws every character.
import { clamp, lerp, hash, noise, TAU, ease, rgba, shade, mix, lin, rad } from './core.js';
import { vshape, glow, smoke, embers } from './fx.js';

// ---------------- face sets ----------------
export const BROWS = { neutral: [0, 0], angry: [0.38, 10], raised: [-0.2, -26], worried: [-0.35, -12], smug: [0.15, -6] };   // [tilt, lift]
export const MOUTHS = { closed: 0, talk: 1, grin: 2, frown: 3, shout: 4 };
// arm poses: angles (rad) of upper arm & forearm, measured from straight-down, positive = towards the body's outside
export const POSES = {
  rest:    { uaL: 0.12, faL: 0.1, uaR: 0.12, faR: 0.1, hL: 'fist', hR: 'fist' },
  hips:    { uaL: 0.75, faL: -1.9, uaR: 0.75, faR: -1.9, hL: 'fist', hR: 'fist' },
  point:   { uaL: 0.12, faL: 0.1, uaR: 1.55, faR: 0.25, hL: 'fist', hR: 'point' },
  present: { uaL: 0.12, faL: 0.1, uaR: 0.85, faR: 1.2, hL: 'fist', hR: 'open' },
  shrug:   { uaL: 0.55, faL: 1.6, uaR: 0.55, faR: 1.6, hL: 'open', hR: 'open' },
  raise:   { uaL: 0.12, faL: 0.1, uaR: 2.5, faR: 0.35, hL: 'fist', hR: 'fist' },
  menace:  { uaL: 0.75, faL: -1.9, uaR: 1.05, faR: 1.75, hL: 'fist', hR: 'point' },
  vote:    { uaL: 0.12, faL: 0.1, uaR: 2.9, faR: 0.1, hL: 'fist', hR: 'open' },
};
export function poseAt(t, keys, blend = 0.4) {
  const P = (n) => (typeof n === 'string' ? POSES[n] : n); let cur = P(keys[0][1]);
  for (let i = 1; i < keys.length; i++) {
    const [ti, n] = keys[i]; if (t < ti) break; const k = ease.inOut(clamp((t - ti) / blend)); const nx = P(n);
    const o = {}; for (const key of ['uaL', 'faL', 'uaR', 'faR']) o[key] = lerp(cur[key], nx[key], k); o.hL = k > 0.5 ? nx.hL : cur.hL; o.hR = k > 0.5 ? nx.hR : cur.hR; cur = o;
  }
  return cur;
}
// blink: 0 open → 1 closed. Natural cadence 2.5–5 s with occasional doubles.
export function blinkAt(t, seed = 0) {
  let b = 0; for (let i = 0; i < 60; i++) { const bt = 0.6 + i * 3.1 + hash(i, seed) * 2.2; const k = t - bt; if (k > -0.2 && k < 0.2) b = Math.max(b, 1 - Math.abs(k) / 0.09); if (hash(i, seed + 3) > 0.7) { const k2 = t - bt - 0.32; if (k2 > -0.2 && k2 < 0.2) b = Math.max(b, 1 - Math.abs(k2) / 0.09); } }
  return clamp(b);
}

// ---------------- specs ----------------
export const BLACKBEARD = {
  skin: '#d9976a', coat: '#6e1d22', trim: '#e3b04b', shirt: '#efe2c4', hair: '#15151c', beard: '#15151c', beardHi: '#4b5878',
  hat: 'tricorn', hatC: '#17161d', beardStyle: 'full', braids: 3, ribbon: '#d43a2f', fuses: true, sash: '#2f2a4a', bandolier: true, eye: '#3b2414', brows: '#0f0f14', scar: false,
};
export const SAILOR = (v = 0) => ({
  skin: ['#e8b48c', '#b9764c', '#f0c6a0', '#8d5a3b'][v % 4], coat: ['#2f4d6e', '#5b4a37', '#3e5a3d', '#6b3d55'][v % 4], trim: '#c9a35a', shirt: v % 2 ? '#e9e3d2' : '#d8e1ec', stripes: v % 2 === 0,
  hair: ['#3b2a1f', '#1b1712', '#a0602c', '#26201c'][v % 4], beard: ['#3b2a1f', '#1b1712', '#a0602c', '#26201c'][v % 4], beardHi: '#7a6a5a', hat: ['bandana', 'none', 'cap', 'bandana'][v % 4], hatC: ['#b8322b', '#000', '#3a3a46', '#2d6a8a'][v % 4],
  beardStyle: ['stubble', 'short', 'none', 'stubble'][v % 4], braids: 0, fuses: false, sash: '#7d2b24', bandolier: false, eye: '#2c2016', brows: ['#2a1d14', '#120f0c', '#7a4520', '#1a1512'][v % 4],
});

// ---------------- drawing ----------------
// st: { x, y, s, lean, headRot, turn(-1..1), look:[x,y], blink, brow, browAmt, mouth(0..1), mouthSet, pose, t, fuse(0..1 glow), flip }
export function drawCharacter(ctx, S, st) {
  const t = st.t || 0, turn = st.turn || 0, pose = st.pose || POSES.rest;
  ctx.save(); ctx.translate(st.x, st.y); ctx.scale((st.flip ? -1 : 1) * (st.s || 1), st.s || 1);
  // breathing + idle sway
  const br = Math.sin(t * 2.2) * 4, sway = noise(t * 0.5, 2) * 0.025;
  ctx.rotate((st.lean || 0) + sway);
  const key = { c: rgba('#ffd59a', 0.55), dx: 14, dy: 10 };      // warm key from upper-left → rim on left edge
  const fill = { c: rgba('#7fa8ff', 0.28), dx: -12, dy: 6 };     // cool fill/rim on right edge
  const shadeL = (a = 0.35) => ({ c: rgba('#120818', a), dx: -26, dy: -18 });

  // back hair
  if (S.hat !== 'cap') { const p = new Path2D(); p.moveTo(-150, -470); p.bezierCurveTo(-210, -380, -200, -260, -150, -230); p.lineTo(150, -230); p.bezierCurveTo(200, -260, 210, -380, 150, -470); p.closePath(); vshape(ctx, p, { fill: S.hair, rim: fill }); }

  // ---- torso / coat ----
  ctx.save(); ctx.translate(0, br * 0.3);
  const coat = new Path2D(); coat.moveTo(-170, -310); coat.bezierCurveTo(-230, -290, -250, -200, -240, -60); coat.lineTo(-260, 230); coat.lineTo(260, 230); coat.lineTo(240, -60); coat.bezierCurveTo(250, -200, 230, -290, 170, -310); coat.bezierCurveTo(80, -340, -80, -340, -170, -310); coat.closePath();
  vshape(ctx, coat, { fill: lin(ctx, 0, -320, 0, 230, [[0, shade(S.coat, 0.08)], [1, shade(S.coat, -0.35)]]), shade: shadeL(0.3), rim: key, hi: fill });
  // shirt V
  const sh = new Path2D(); sh.moveTo(-70, -318); sh.lineTo(70, -318); sh.lineTo(0, -120); sh.closePath(); vshape(ctx, sh, { fill: S.shirt, shade: { c: rgba('#6b5a48', 0.35), dx: -10, dy: -10 } });
  if (S.stripes) { ctx.save(); ctx.clip(sh); ctx.fillStyle = rgba('#28456a', 0.85); for (let y = -320; y < -100; y += 26) ctx.fillRect(-80, y, 160, 11); ctx.restore(); }
  // lapels with trim
  for (const d of [-1, 1]) { const l = new Path2D(); l.moveTo(d * 70, -318); l.lineTo(d * 150, -300); l.lineTo(d * 60, -60); l.lineTo(d * 8, -110); l.closePath(); vshape(ctx, l, { fill: shade(S.coat, -0.12), rim: key, line: { c: S.trim, w: 7 } }); }
  // buttons
  for (let i = 0; i < 4; i++) for (const d of [-1, 1]) { const bx = d * 92, by = -40 + i * 62; ctx.fillStyle = S.trim; ctx.beginPath(); ctx.arc(bx, by, 11, 0, TAU); ctx.fill(); ctx.fillStyle = rgba('#fff7cf', 0.8); ctx.beginPath(); ctx.arc(bx - 3, by - 3, 4, 0, TAU); ctx.fill(); }
  // sash / belt
  const sa = new Path2D(); sa.moveTo(-245, -10); sa.bezierCurveTo(-80, 20, 80, 20, 245, -10); sa.lineTo(250, 60); sa.bezierCurveTo(80, 90, -80, 90, -250, 60); sa.closePath(); vshape(ctx, sa, { fill: S.sash, rim: key, shade: shadeL(0.25) });
  ctx.fillStyle = '#2a1a12'; ctx.fillRect(-250, 62, 500, 34); ctx.fillStyle = S.trim; ctx.beginPath(); ctx.roundRect(-34, 56, 68, 46, 6); ctx.fill(); ctx.fillStyle = '#2a1a12'; ctx.fillRect(-20, 68, 40, 22);
  // bandolier with pistols
  if (S.bandolier) {
    const bd = new Path2D(); bd.moveTo(-200, -300); bd.lineTo(-150, -320); bd.lineTo(230, 30); bd.lineTo(190, 60); bd.closePath(); vshape(ctx, bd, { fill: '#3a2618', rim: key });
    for (let i = 0; i < 3; i++) { const px = -120 + i * 110, py = -230 + i * 100; ctx.save(); ctx.translate(px, py); ctx.rotate(0.75);
      const g = new Path2D(); g.roundRect(-10, -60, 20, 90, 6); vshape(ctx, g, { fill: '#5a3a24', rim: key }); ctx.fillStyle = '#8b8f99'; ctx.fillRect(-6, -110, 12, 54); ctx.fillStyle = S.trim; ctx.fillRect(-11, -60, 22, 10); ctx.restore(); }
  }
  ctx.restore();

  // ---- arms (drawn before head so beard overlaps) ----
  for (const side of [-1, 1]) drawArm(ctx, S, side, side < 0 ? pose.uaL : pose.uaR, side < 0 ? pose.faL : pose.faR, side < 0 ? pose.hL : pose.hR, key, fill, br);

  // ---- head ----
  ctx.save(); ctx.translate(0, -440 + br * 0.5); ctx.rotate(st.headRot || 0); ctx.scale(1.14, 1.14);
  const T = (d) => turn * d; // parallax offset by depth
  // neck
  ctx.fillStyle = shade(S.skin, -0.3); ctx.fillRect(-55, 60, 110, 70);
  // ears
  for (const d of [-1, 1]) { const e = new Path2D(); e.ellipse(d * 118 + T(-12), 10, 26, 38, 0, 0, TAU); vshape(ctx, e, { fill: shade(S.skin, -0.06), shade: { c: rgba('#5a2a1a', 0.35), dx: d * 8, dy: 0 } }); }
  // face
  const face = new Path2D(); face.moveTo(-118 + T(6), -60); face.bezierCurveTo(-124 + T(6), -170, 124 + T(6), -170, 118 + T(6), -60); face.bezierCurveTo(130 + T(6), 60, 70 + T(8), 140, 0 + T(10), 145); face.bezierCurveTo(-70 + T(8), 140, -130 + T(6), 60, -118 + T(6), -60); face.closePath();
  vshape(ctx, face, { fill: rad(ctx, -20 + T(10), -40, 10, 170, [[0, shade(S.skin, 0.1)], [1, shade(S.skin, -0.12)]]), shade: { c: rgba('#5a1e14', 0.32), dx: -30 + T(-10), dy: -20 }, rim: key, hi: fill });
  // cheeks
  for (const d of [-1, 1]) glow(ctx, d * 66 + T(14), 30, 46, '#ff6a5a', 0.10);
  // eyes
  const look = st.look || [0, 0], bl = clamp(st.blink || 0);
  const anger = (st.brow === 'angry' ? 1 : st.brow === 'worried' ? -0.6 : 0) * (st.browAmt ?? 1);
  for (const d of [-1, 1]) drawEye(ctx, S, d * 52 + T(20), -22, look, bl, d, anger);
  // brows
  const [tilt, lift] = BROWS[st.brow || 'neutral']; const ba = st.browAmt ?? 1;
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 54 + T(22), -82 - lift * ba + (st.browBounce || 0)); ctx.rotate(d * tilt * ba); const b = new Path2D(); b.moveTo(-44, 8); b.bezierCurveTo(-30, -16, 30, -18, 46, -2); b.bezierCurveTo(30, 4, -20, 10, -44, 8); b.closePath(); ctx.fillStyle = S.brows; ctx.fill(b); ctx.lineWidth = 10; ctx.strokeStyle = S.brows; ctx.lineJoin = 'round'; ctx.stroke(b); ctx.restore(); }
  // beard + mouth + mustache
  drawBeardMouth(ctx, S, st, T, key, fill);
  // nose (in front of mustache top)
  const n = new Path2D(); n.moveTo(-6 + T(30), -30); n.bezierCurveTo(-10 + T(30), 10, -40 + T(32), 20, -34 + T(32), 42); n.bezierCurveTo(-26 + T(32), 64, 30 + T(32), 64, 36 + T(32), 42); n.bezierCurveTo(40 + T(32), 22, 12 + T(30), 10, 8 + T(30), -30); n.closePath();
  vshape(ctx, n, { fill: shade(S.skin, -0.02), shade: { c: rgba('#6a2418', 0.4), dx: -12, dy: -12 }, rim: { c: rgba('#ffe1b8', 0.6), dx: 6, dy: 6 } });
  // hat
  drawHat(ctx, S, st, T, key, fill);
  ctx.restore();
  ctx.restore();
}

function drawEye(ctx, S, x, y, look, bl, d, anger = 0) {
  ctx.save(); ctx.translate(x, y);
  const eye = new Path2D(); eye.ellipse(0, 0, 30, 34, 0, 0, TAU);
  ctx.fillStyle = '#fbf6ee'; ctx.fill(eye); ctx.save(); ctx.clip(eye);
  ctx.fillStyle = rgba('#b9a89a', 0.5); ctx.beginPath(); ctx.ellipse(0, -26, 34, 18, 0, 0, TAU); ctx.fill();   // upper lid shadow
  const ix = clamp(look[0], -1, 1) * 12, iy = clamp(look[1], -1, 1) * 10;
  ctx.fillStyle = S.eye; ctx.beginPath(); ctx.arc(ix, iy + 2, 19, 0, TAU); ctx.fill();
  ctx.fillStyle = '#0b0705'; ctx.beginPath(); ctx.arc(ix, iy + 2, 11, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix - 7, iy - 6, 6, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(ix + 6, iy + 8, 2.6, 0, TAU); ctx.fill();
  // eyelid (blink): skin-coloured lid dropping from top
  if (anger) { // slanted upper lid: inner corner lower when angry, outer corner lower when worried
    const a = anger > 0 ? anger : -anger, inner = anger > 0 ? 1 : 0.2, outer = anger > 0 ? 0.15 : 1;
    ctx.fillStyle = shade(S.skin, -0.08); ctx.beginPath(); ctx.moveTo(-40, -40); ctx.lineTo(40, -40); ctx.lineTo(40, -40 + 40 * a * (d < 0 ? inner : outer)); ctx.lineTo(-40, -40 + 40 * a * (d < 0 ? outer : inner)); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(S.skin, -0.5); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(40, -40 + 40 * a * (d < 0 ? inner : outer)); ctx.lineTo(-40, -40 + 40 * a * (d < 0 ? outer : inner)); ctx.stroke(); }
  if (bl > 0) { ctx.fillStyle = shade(S.skin, -0.05); ctx.fillRect(-40, -40, 80, 80 * bl); ctx.strokeStyle = shade(S.skin, -0.45); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-34, -40 + 80 * bl); ctx.lineTo(34, -40 + 80 * bl); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = rgba('#3a1a10', 0.85); ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, 30, 34, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.restore();
}

function drawBeardMouth(ctx, S, st, T, key, fill) {
  const open = clamp(st.mouth || 0), set = st.mouthSet || 'closed', t = st.t || 0;
  const big = S.beardStyle === 'full', short = S.beardStyle === 'short';
  if (big || short) {
    const L = big ? 1 : 0.45; const bd = new Path2D();
    bd.moveTo(-122 + T(6), -10); bd.bezierCurveTo(-150, 120 * L + 40, -110, 250 * L + 40, -40 + T(8), 300 * L + 30);
    // wavy bottom edge
    for (let i = 0; i <= 6; i++) { const x = -40 + i * 14 + T(8), y = 300 * L + 30 + (i % 2 ? 22 : 0) * L; bd.lineTo(x, y); }
    bd.bezierCurveTo(110 + T(8), 250 * L + 40, 150, 120 * L + 40, 122 + T(6), -10);
    bd.bezierCurveTo(100 + T(10), 40, 60 + T(14), 30, 0 + T(14), 34); bd.bezierCurveTo(-60 + T(14), 30, -100 + T(10), 40, -122 + T(6), -10); bd.closePath();
    vshape(ctx, bd, { fill: lin(ctx, 0, 0, 0, 330, [[0, shade(S.beard, 0.06)], [1, shade(S.beard, -0.2)]]), rim: { c: rgba(S.beardHi, 0.9), dx: 12, dy: 8 }, hi: { c: rgba('#ffb066', 0.35), dx: -10, dy: 6 } });
    // strands
    ctx.save(); ctx.clip(bd); ctx.strokeStyle = rgba(S.beardHi, 0.45); ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const x = -110 + i * 17 + T(8); ctx.beginPath(); ctx.moveTo(x, 80 + (i % 3) * 20); ctx.bezierCurveTo(x + 10, 140, x - 12, 200, x + noise(i, 3) * 20, 260 * L + 40); ctx.stroke(); }
    ctx.restore();
    // braids with ribbons
    for (let i = 0; i < (S.braids || 0); i++) {
      const bx = (-1 + i) * 46 + T(8), by = 300 * L + 20, sw = Math.sin(t * 1.6 + i) * 6;
      for (let j = 0; j < 4; j++) { const p = new Path2D(); p.ellipse(bx + sw * j * 0.4, by + 18 + j * 26, 15 - j * 1.5, 16, 0.3 * (j % 2 ? 1 : -1), 0, TAU); vshape(ctx, p, { fill: S.beard, rim: { c: rgba(S.beardHi, 0.9), dx: 5, dy: 4 } }); }
      ctx.fillStyle = S.ribbon; ctx.save(); ctx.translate(bx + sw * 1.6, by + 124); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-22, -12); ctx.lineTo(-22, 12); ctx.closePath(); ctx.moveTo(0, 0); ctx.lineTo(22, -12); ctx.lineTo(22, 12); ctx.closePath(); ctx.fill(); ctx.fillStyle = shade(S.ribbon, 0.3); ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fill(); ctx.restore();
    }
  } else if (S.beardStyle === 'stubble') {
    const sb = new Path2D(); sb.moveTo(-118 + T(6), 10); sb.bezierCurveTo(-120, 100, -60, 146, 0 + T(10), 146); sb.bezierCurveTo(60, 146, 120, 100, 118 + T(6), 10); sb.bezierCurveTo(80, 60, -80, 60, -118 + T(6), 10); ctx.fillStyle = rgba(S.beard, 0.28); ctx.fill(sb);
  }
  // mouth
  const mx = T(24), my = 78; const w = set === 'grin' ? 46 : set === 'shout' ? 34 : 30, h = 6 + open * (set === 'shout' ? 52 : 36);
  ctx.save(); ctx.translate(mx, my);
  const m = new Path2D(); if (set === 'shout') { m.moveTo(-w, 10); m.bezierCurveTo(-w * 0.5, -6, w * 0.5, -6, w, 10); m.bezierCurveTo(w * 1.05, h * 0.9, w * 0.5, h + 16, 0, h + 16); m.bezierCurveTo(-w * 0.5, h + 16, -w * 1.05, h * 0.9, -w, 10); }
  else if (set === 'frown') { m.moveTo(-w, 10); m.bezierCurveTo(-w * 0.5, -10 - h * 0.3, w * 0.5, -10 - h * 0.3, w, 10); m.bezierCurveTo(w * 0.5, h * 0.4, -w * 0.5, h * 0.4, -w, 10); }
  else { m.moveTo(-w, 0); m.bezierCurveTo(-w * 0.6, set === 'grin' ? 18 : 4, w * 0.6, set === 'grin' ? 18 : 4, w, 0); m.bezierCurveTo(w * 0.7, h + 14, -w * 0.7, h + 14, -w, 0); }
  m.closePath(); ctx.fillStyle = '#3a0c10'; ctx.fill(m); ctx.save(); ctx.clip(m);
  ctx.fillStyle = '#f2ece0'; ctx.fillRect(-w, -4, w * 2, 11 + (set === 'grin' ? 6 : 0));               // teeth
  if (set === 'shout' && h > 20) ctx.fillRect(-w, h + 6, w * 2, 10);
  ctx.fillStyle = '#c4434a'; ctx.beginPath(); ctx.ellipse(0, h + 8, w * 0.6, 12, 0, 0, TAU); ctx.fill(); // tongue
  ctx.restore(); ctx.restore();
  // mustache (big curling for full beard)
  if (big || short) {
    for (const d of [-1, 1]) { const p = new Path2D(); p.moveTo(T(28), 50); p.bezierCurveTo(d * 40 + T(28), 34, d * 90 + T(24), 40, d * 112 + T(20), 70 + open * 6); p.bezierCurveTo(d * 120 + T(20), 88, d * 100 + T(20), 96, d * 90 + T(20), 84); p.bezierCurveTo(d * 70 + T(22), 66, d * 30 + T(26), 70, T(28), 66); p.closePath();
      vshape(ctx, p, { fill: shade(S.beard, 0.04), rim: { c: rgba(S.beardHi, 0.95), dx: 0, dy: 8 } }); }
  }
}

function drawHat(ctx, S, st, T, key, fill) {
  const t = st.t || 0;
  if (S.hat === 'tricorn') { ctx.save(); ctx.translate(0, -34);
    // fuses (slow matches) tucked under the brim, hanging beside the face; drawn first so the brim covers their roots
    if (S.fuses) {
      const F = [[-150, -112, -168, 24, 0], [-128, -118, -196, 80, 1], [150, -112, 172, 20, 2], [128, -118, 200, 74, 3]];
      for (const [x0, y0, x1, y1, i] of F) {
        const sw = Math.sin(t * 1.3 + i) * 5; ctx.strokeStyle = '#5a4630'; ctx.lineWidth = 12; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x0 + T(4), y0); ctx.bezierCurveTo(x0 * 1.15, y0 + 50, x1 * 0.95 + sw, y1 - 40, x1 + sw + T(4), y1); ctx.stroke();
        ctx.strokeStyle = rgba('#b0946a', 0.9); ctx.lineWidth = 4; ctx.stroke();
      }
    }
    // back brim (upturned) behind the crown — gives the tricorn silhouette
    const bb = new Path2D(); bb.moveTo(-262 + T(2), -205); bb.bezierCurveTo(-180, -250, -80, -268, 0 + T(2), -262); bb.bezierCurveTo(80, -268, 180, -250, 262 + T(2), -205); bb.bezierCurveTo(230, -150, 150, -160, 0 + T(2), -170); bb.bezierCurveTo(-150, -160, -230, -150, -262 + T(2), -205); bb.closePath();
    vshape(ctx, bb, { fill: shade(S.hatC, 0.05), rim: { c: rgba('#8fa6d6', 0.35), dx: 0, dy: 10 }, line: { c: S.trim, w: 7 } });
    // crown + brim
    const cr = new Path2D(); cr.moveTo(-120 + T(4), -120); cr.bezierCurveTo(-120, -250, 120, -250, 120 + T(4), -120); cr.lineTo(120 + T(4), -80); cr.lineTo(-120 + T(4), -80); cr.closePath(); vshape(ctx, cr, { fill: S.hatC, rim: { c: rgba('#8fa6d6', 0.4), dx: 8, dy: 8 } });
    const br = new Path2D(); br.moveTo(-262 + T(2), -205); br.bezierCurveTo(-200, -120, -120, -100, 0 + T(4), -104); br.bezierCurveTo(120, -100, 200, -120, 262 + T(2), -205); br.bezierCurveTo(230, -80, 120, -60, 0 + T(4), -64); br.bezierCurveTo(-120, -60, -230, -80, -262 + T(2), -205); br.closePath();
    vshape(ctx, br, { fill: lin(ctx, 0, -150, 0, -60, [[0, shade(S.hatC, 0.12)], [1, S.hatC]]), rim: { c: rgba('#ffcf8a', 0.35), dx: 0, dy: 10 }, line: { c: S.trim, w: 7 } });
    // front point
    const fp = new Path2D(); fp.moveTo(-70 + T(6), -100); fp.lineTo(T(8), -150); fp.lineTo(70 + T(6), -100); fp.lineTo(T(8), -66); fp.closePath(); vshape(ctx, fp, { fill: shade(S.hatC, 0.06), line: { c: S.trim, w: 6 } });
    // fuse tips: glowing, smoking
    if (S.fuses) {
      const F = [[-168, 24, 0], [-196, 80, 1], [172, 20, 2], [200, 74, 3]];
      for (const [x, y, i] of F) {
        const sw = Math.sin(t * 1.3 + i) * 5, px = x + sw + T(4), fl = (0.75 + 0.25 * Math.sin(t * 17 + i * 3)) * (st.fuse ?? 1);
        smoke(ctx, t, { x: px, y: y - 6, n: 12, life: 3.2, rise: 95, spread: 40, size: 18, grow: 3.6, color: '#d6d0c6', a: 0.42 * (st.fuse ?? 1), wind: -8 + i * 4, seed: 30 + i });
        glow(ctx, px, y, 90, '#ff6a10', 1.0 * fl); glow(ctx, px, y, 26, '#fff0b0', fl); ctx.fillStyle = rgba('#fff8d8', fl); ctx.beginPath(); ctx.arc(px, y, 7, 0, TAU); ctx.fill();
      }
      embers(ctx, t, { x: T(4), y: 20, w: 420, n: 10, rise: 80, life: 2.6, size: 3, color: '#ff9a3a', seed: 77, a: st.fuse ?? 1, drift: 30 });
    }
    ctx.restore();
  } else if (S.hat === 'bandana') {
    const b = new Path2D(); b.moveTo(-126 + T(4), -60); b.bezierCurveTo(-130, -200, 130, -200, 126 + T(4), -60); b.bezierCurveTo(60, -86, -60, -86, -126 + T(4), -60); b.closePath(); vshape(ctx, b, { fill: S.hatC, rim: key, shade: { c: rgba('#000', 0.3), dx: -16, dy: -10 } });
    ctx.fillStyle = rgba('#fff', 0.7); for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-90 + i * 22 + T(4), -110 - Math.sin(i / 8 * Math.PI) * 28, 4, 0, TAU); ctx.fill(); }
    ctx.fillStyle = S.hatC; ctx.beginPath(); ctx.moveTo(118, -84); ctx.lineTo(176, -40); ctx.lineTo(150, -20); ctx.closePath(); ctx.fill();
  } else if (S.hat === 'cap') {
    const c = new Path2D(); c.moveTo(-124 + T(4), -70); c.bezierCurveTo(-130, -210, 130, -210, 124 + T(4), -70); c.closePath(); vshape(ctx, c, { fill: S.hatC, rim: key });
    ctx.fillStyle = shade(S.hatC, 0.2); ctx.fillRect(-126 + T(4), -84, 252, 22);
  } else {
    const h = new Path2D(); h.moveTo(-124 + T(4), -40); h.bezierCurveTo(-140, -200, 140, -200, 124 + T(4), -40); h.bezierCurveTo(60, -120, -60, -120, -124 + T(4), -40); vshape(ctx, h, { fill: S.hair, rim: key });
  }
}

function drawArm(ctx, S, side, ua, fa, hand, key, fill, br) {
  ctx.save(); ctx.translate(side * 205, -270 + br * 0.3); ctx.scale(side, 1);
  ctx.rotate(-ua);  // positive ua swings the arm outward
  const sl = new Path2D(); sl.roundRect(-42, -20, 84, 190, 40); vshape(ctx, sl, { fill: S.coat, rim: key, shade: { c: rgba('#120818', 0.3), dx: 18, dy: 0 } });
  ctx.translate(0, 160); ctx.rotate(-fa);
  const fr = new Path2D(); fr.roundRect(-38, -16, 76, 160, 36); vshape(ctx, fr, { fill: shade(S.coat, -0.06), rim: key, shade: { c: rgba('#120818', 0.3), dx: 16, dy: 0 } });
  ctx.fillStyle = S.trim; ctx.beginPath(); ctx.roundRect(-44, 118, 88, 34, 10); ctx.fill(); ctx.fillStyle = rgba('#fff', 0.25); ctx.fillRect(-40, 122, 80, 6);
  // lace cuff
  ctx.fillStyle = S.shirt; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-32 + i * 16, 158, 11, 0, TAU); ctx.fill(); }
  ctx.translate(0, 190);
  const hd = new Path2D();
  if (hand === 'open') { hd.ellipse(0, 6, 36, 42, 0, 0, TAU); for (let i = 0; i < 4; i++) hd.roundRect(-30 + i * 16, 20, 14, 46 - Math.abs(i - 1.5) * 6, 7); hd.roundRect(26, -10, 34, 15, 7); }
  else if (hand === 'point') { hd.ellipse(0, 4, 36, 36, 0, 0, TAU); hd.roundRect(-8, 20, 16, 66, 8); }
  else { hd.ellipse(0, 6, 38, 38, 0, 0, TAU); }
  vshape(ctx, hd, { fill: S.skin, shade: { c: rgba('#5a1e14', 0.3), dx: 10, dy: -8 }, rim: { c: rgba('#ffd59a', 0.5), dx: -6, dy: 6 } });
  if (hand === 'fist') { ctx.strokeStyle = shade(S.skin, -0.35); ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-22 + i * 15, 22); ctx.lineTo(-22 + i * 15, 38); ctx.stroke(); } }
  ctx.restore();
}
