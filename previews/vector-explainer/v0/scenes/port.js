// Port town at dusk: layered town silhouettes, harbour reflections, lanterns, chimney smoke; an out-of-work sailor; callouts.
import { W, H, clamp, lerp, ramp, ease, camera, text, rgba, lin, rad, noise, hash } from '../engine/core.js';
import { glow, embers, vignette, arrow, label, stamp, wash, dust, smoke } from '../engine/fx.js';
import { sky, clouds, town, lantern, ship, waveLayer } from '../engine/props.js';
import { drawCharacter, SAILOR, poseAt, blinkAt } from '../engine/rig.js';
import { at } from './storm.js';
export default function port(ctx, t, d, G) {
  const cam = camera(ctx, { x: lerp(-120, 120, ramp(t, 0, d, ease.inOut)), z: lerp(1.0, 1.08, ramp(t, 0, d, ease.sine)), t });
  cam.layer(0.05, () => { sky(ctx, [[0, '#2a1d4a'], [0.45, '#8a3d5e'], [0.75, '#f08a4b'], [1, '#ffc56b']]); glow(ctx, 1250, 640, 520, '#ffb35a', 0.55); ctx.fillStyle = '#ffe2a0'; ctx.beginPath(); ctx.arc(1250, 640, 90, 0, 7); ctx.fill(); });
  cam.layer(0.1, () => clouds(ctx, t, { y: 260, n: 7, color: '#6a3456', rim: '#ffb070', rimA: 0.55, speed: 6, seed: 8, scale: 0.9 }));
  cam.layer(0.2, () => { ctx.fillStyle = '#5a3050'; ctx.beginPath(); ctx.moveTo(-300, 640); for (let x = -300; x < W + 400; x += 40) ctx.lineTo(x, 600 - Math.sin(x * 0.004) * 60 - noise(x * 0.01, 2) * 30); ctx.lineTo(W + 400, 700); ctx.lineTo(-300, 700); ctx.fill(); });
  // harbour water + reflections
  cam.layer(0.3, () => {
    ctx.fillStyle = lin(ctx, 0, 650, 0, H, [[0, '#d97a52'], [0.4, '#6a3456'], [1, '#2a1838']]); ctx.fillRect(-300, 650, W + 700, 500);
    for (let i = 0; i < 60; i++) { const x = 1250 + (hash(i, 3) - 0.5) * 500 * (1 + i / 60), y = 670 + i * 6, w = (80 + hash(i, 4) * 160) * (1 - i / 80) + Math.sin(t * 2 + i) * 20; ctx.fillStyle = rgba('#ffd28a', 0.5 * (1 - i / 60)); ctx.fillRect(x - w / 2, y, w, 3); }
    ship(ctx, { x: 300, y: 700, s: 0.42, t, roll: Math.sin(t * 0.7) * 0.02, hull: '#3a2030', sail: '#c78e7a', sails: 'furled', lit: 1, emblem: null, flagC: '#2a2040' });
    ship(ctx, { x: 1700, y: 705, s: 0.36, t, roll: Math.sin(t * 0.6 + 1) * 0.02, hull: '#3a2030', sails: 'furled', lit: 1, emblem: null, flagC: '#3a2a50', flip: true });
  });
  cam.layer(0.45, () => town(ctx, t, { y: 660, n: 14, color: '#4a2846', rimC: '#ffb070', rimA: 0.5, seed: 3, scale: 0.7, hMin: 140, hMax: 260 }));
  cam.layer(0.6, () => { town(ctx, t, { y: 760, color: '#2c1a32', rimC: '#ff9a5a', rimA: 0.6, seed: 11, scale: 0.95, x0: -300, x1: 520 }); town(ctx, t, { y: 760, color: '#2c1a32', rimC: '#ff9a5a', rimA: 0.6, seed: 12, scale: 0.95, x0: 1450, x1: W + 300 }); });
  // dock (foreground) with lanterns
  cam.layer(0.85, () => {
    ctx.fillStyle = lin(ctx, 0, 840, 0, H, [[0, '#5a3424'], [1, '#22120c']]); ctx.fillRect(-400, 850, W + 800, 300);
    ctx.strokeStyle = rgba('#1a0c08', 0.6); ctx.lineWidth = 3; for (let x = -400; x < W + 400; x += 120) { ctx.beginPath(); ctx.moveTo(x, 850); ctx.lineTo(x - 60, H); ctx.stroke(); }
    ctx.fillStyle = rgba('#ffb070', 0.35); ctx.fillRect(-400, 850, W + 800, 5);
    for (const [x, s] of [[120, 1], [1820, 1]]) { ctx.fillStyle = '#2a1810'; ctx.fillRect(x - 10, 360, 20, 500); ctx.fillRect(x - 10, 360, 80 * (x < 960 ? 1 : -1), 14); lantern(ctx, t, x + 70 * (x < 960 ? 1 : -1), 430, 1.1, x); }
    // barrels & crates
    for (const [x, y] of [[1500, 900], [1590, 910]]) { const b = new Path2D(); b.roundRect(x - 50, y - 130, 100, 130, 30); ctx.fillStyle = '#6a3e22'; ctx.fill(b); ctx.fillStyle = '#2a1810'; ctx.fillRect(x - 52, y - 110, 104, 10); ctx.fillRect(x - 52, y - 34, 104, 10); ctx.fillStyle = rgba('#ffb070', 0.35); ctx.fillRect(x + 36, y - 120, 8, 110); }
  });
  // the sailor
  const L1 = at(G, 1, 0), L1e = G.lines[1].e;
  const pose = poseAt(t, [[0, 'rest'], [at(G, 1, 0.1), 'present'], [at(G, 1, 0.62), 'shrug']]);
  cam.layer(1, () => drawCharacter(ctx, SAILOR(0), { x: 820, y: 1030, s: 0.78, t, pose, turn: t > at(G, 1, 0.62) ? -0.2 : 0.25, look: t > at(G, 1, 0.62) ? [0, 0.3] : [0.4, -0.1], blink: blinkAt(t, 5), brow: t > at(G, 1, 0.62) ? 'worried' : 'neutral', mouthSet: t > at(G, 1, 0.62) ? 'frown' : 'closed', headRot: t > at(G, 1, 0.62) ? -0.06 : 0 }));
  // callouts timed to the words
  const tags = [['underpaid', 0.18, 1180, 300, -0.05], ['overworked', 0.34, 1220, 420, 0.04]];
  for (const [s, fr, x, y, r] of tags) { const k = ramp(t, at(G, 1, fr), at(G, 1, fr) + 0.5, ease.lin); ctx.save(); ctx.globalAlpha = 1 - ramp(t, at(G, 1, 0.6), at(G, 1, 0.66)); label(ctx, s, x, y, k, { size: 88, color: '#fff1c8', rot: r }); arrow(ctx, x - 170, y + 30, 1010, 520 + (y - 330) * 0.4, k, { bend: 0.15, color: '#fff1c8', seed: y, head: 26, w: 7 }); ctx.restore(); }
  stamp(ctx, 'WAR ENDS · 1713', 1360, 300, ramp(t, at(G, 1, 0.58), at(G, 1, 0.58) + 0.35, ease.lin), { size: 82, color: '#e8463a', rot: -0.08 });
  const uk = ramp(t, at(G, 1, 0.82), at(G, 1, 0.82) + 0.8, ease.lin); label(ctx, 'unemployed.', 1340, 520, uk, { size: 110, color: '#ffe08a', rot: -0.03 }); arrow(ctx, 1180, 580, 1000, 640, uk, { bend: -0.3, color: '#ffe08a', seed: 9 });
  text(ctx, 'A PORT TOWN, EARLY 1700s', 110, 110, { font: '46px Lilita', fill: '#fff1dc', align: 'left', alpha: ramp(t, 0.5, 1.1) * (1 - ramp(t, 4, 4.6)), spacing: 4, shadow: { blur: 12, y: 3 } });
  dust(ctx, t, { n: 40, color: '#ffd59a', a: 0.35 });
  wash(ctx, '#ff7a3a', 0.12); vignette(ctx, 0.55, '#12061a');
}
