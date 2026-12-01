// Blackbeard intro: night deck, warm lantern key + cool moon rim, smoke wreath, name plate, "lit fuses" callout.
import { W, H, clamp, lerp, ramp, ease, env, camera, text, rgba, lin, rad, noise } from '../engine/core.js';
import { glow, embers, smoke, vignette, rays, arrow, label, dust, wash } from '../engine/fx.js';
import { sky, clouds, lantern, waveLayer, ship } from '../engine/props.js';
import { drawCharacter, BLACKBEARD, poseAt, blinkAt } from '../engine/rig.js';
export function deckBackdrop(ctx, t, cam) {
  cam.layer(0.15, () => { sky(ctx, [[0, '#0b1230'], [0.6, '#263a6a'], [1, '#4a3a5e']]); glow(ctx, 1500, 230, 260, '#b9ccff', 0.35); ctx.fillStyle = '#f2f4ff'; ctx.beginPath(); ctx.arc(1500, 230, 70, 0, 7); ctx.fill(); clouds(ctx, t, { y: 300, n: 7, color: '#1c2747', rim: '#a9bcf0', rimA: 0.45, speed: 8, seed: 4 }); });
  cam.layer(0.3, () => { waveLayer(ctx, t, { y: 760, amp: 10, len: 300, speed: 0.8, color: [[0, '#1d3157'], [1, '#0a1428']], crest: '#7f9fd6', crestA: 0.3, seed: 2 }); ship(ctx, { x: 420, y: 770, s: 0.32, roll: Math.sin(t * 0.8) * 0.03, t, lit: 1, hull: '#241a22', sail: '#7f8aa8', key: { c: rgba('#a9bcf0', 0.4), dx: -6, dy: 8 } }); });
  // deck rail + rigging (foreground)
  cam.layer(0.7, () => {
    ctx.fillStyle = lin(ctx, 0, 820, 0, H, [[0, '#4a2c1c'], [1, '#1c0f0a']]); ctx.fillRect(-300, 830, W + 600, 400);
    ctx.fillStyle = '#6a4028'; ctx.fillRect(-300, 820, W + 600, 26); for (let x = -260; x < W + 300; x += 150) { ctx.fillStyle = '#3a2216'; ctx.fillRect(x, 846, 26, 120); }
    ctx.strokeStyle = rgba('#20140e', 0.9); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-100, 0); ctx.lineTo(260, 830); ctx.moveTo(60, 0); ctx.lineTo(380, 830); ctx.stroke(); ctx.lineWidth = 3; for (let y = 120; y < 820; y += 70) { ctx.beginPath(); ctx.moveTo(-100 + y * 0.434, y); ctx.lineTo(60 + y * 0.386, y); ctx.stroke(); }
    lantern(ctx, t, 1620, 330, 1.2, 2);
  });
}
export default function beard(ctx, t, d, G) {
  const cam = camera(ctx, { x: lerp(-40, 40, ramp(t, 0, d, ease.sine)), z: lerp(1.0, 1.12, ramp(t, 0, d, ease.sine)), t, shake: 0.15 });
  deckBackdrop(ctx, t, cam);
  // character enters from below with a little settle
  const enter = ease.back(clamp(t / 1.1));
  const pose = poseAt(t, [[0, 'hips'], [3.2, 'present'], [5.6, 'hips'], [9.5, 'menace'], [13.5, 'point']]);
  cam.layer(1, () => {
    glow(ctx, 960, 560, 700, '#ff8a3a', 0.12);
    drawCharacter(ctx, BLACKBEARD, { x: 980, y: lerp(1500, 840, enter), s: 0.98, t, pose, turn: Math.sin(t * 0.6) * 0.35 + (t > 9.5 ? 0.3 : 0), headRot: Math.sin(t * 0.9) * 0.04,
      blink: blinkAt(t, 3), brow: t > 9 ? 'angry' : t > 3 ? 'smug' : 'raised', look: t > 9.5 ? [0.6, 0.2] : [Math.sin(t * 0.5) * 0.5, 0], mouth: G.mouth('am_onyx'), mouthSet: t > 9 ? 'frown' : 'grin', fuse: ramp(t, 0.4, 1.4) });
  });
  cam.layer(1.2, () => embers(ctx, t, { x: 960, y: 1120, w: 2000, n: 30, rise: 120, life: 6, size: 3, color: '#ff9a3a', seed: 9 }));
  // name plate: EDWARD TEACH → BLACKBEARD
  const l0 = G.lines[0]; const nameK = ramp(t, 2.0, 2.6, ease.out), swap = ramp(t, 3.4, 3.9);
  ctx.save(); ctx.translate(lerp(-700, 0, nameK), 0);
  ctx.fillStyle = rgba('#0c0a12', 0.72); ctx.beginPath(); ctx.roundRect(80, 820, 680, 170, 18); ctx.fill(); ctx.fillStyle = '#e3b04b'; ctx.fillRect(80, 820, 12, 170);
  text(ctx, 'EDWARD TEACH', 420, 880, { font: '64px Lilita', fill: '#f2e7cf', alpha: 1 - swap, spacing: 2 });
  text(ctx, 'BLACKBEARD', 420, 880 - (1 - swap) * 30, { font: '84px Lilita', fill: '#ffcf6a', alpha: swap, stroke: '#2a0d08', lw: 8, spacing: 3 });
  text(ctx, swap > 0.5 ? 'a.k.a. Edward Teach  ·  c. 1680 – 1718' : 'English pirate  ·  c. 1680 – 1718', 420, 950, { font: '34px Lilita', fill: '#c9bfae' });
  ctx.restore();
  // callout: lit fuses under the hat (when the line mentions them)
  const ck = ramp(t, 6.2, 7.4, ease.lin), ca = 1 - ramp(t, d - 1.2, d - 0.6);
  ctx.save(); ctx.globalAlpha = ca;
  arrow(ctx, 1480, 250, 1235, 440, ck, { bend: -0.25, color: '#ffe9b8', seed: 3 });
  label(ctx, 'lit fuses!', 1560, 160, ramp(t, 6.0, 6.8, ease.lin), { size: 92, color: '#ffe08a', rot: -0.06 });
  label(ctx, '(per a 1724 account)', 1590, 238, ramp(t, 6.8, 7.6, ease.lin), { size: 44, color: '#f2e7cf', rot: -0.06 });
  ctx.restore();
  vignette(ctx, 0.6); wash(ctx, '#ff9a5a', 0.12);
}
