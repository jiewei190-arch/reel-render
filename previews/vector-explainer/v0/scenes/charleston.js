// Blockade of Charleston (May 1718): pirate ships across the harbour mouth, a day counter, then the ransom reveal: a chest of medicine.
import { W, H, clamp, lerp, ramp, ease, camera, text, rgba, lin, rad, noise, hash, TAU } from '../engine/core.js';
import { glow, vignette, arrow, label, stamp, wash, dust, smoke } from '../engine/fx.js';
import { sky, clouds, town, ship, waveLayer, bottle } from '../engine/props.js';
import { at } from './storm.js';
function spires(ctx, y, c) { for (const [x, h] of [[820, 300], [1080, 360], [1400, 260]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.lineTo(x - 30, y - h * 0.6); ctx.lineTo(x, y - h); ctx.lineTo(x + 30, y - h * 0.6); ctx.lineTo(x + 30, y); ctx.fill(); } }
export default function charleston(ctx, t, d, G) {
  const R = at(G, 0, 0.58);                 // "And the ransom he demanded?"
  const rk = ramp(t, R - 0.3, R + 0.5, ease.inOut);
  const cam = camera(ctx, { x: lerp(-60, 60, ramp(t, 0, R, ease.sine)), z: lerp(1.02, 1.1, ramp(t, 0, R, ease.sine)), t });
  cam.layer(0.05, () => { sky(ctx, [[0, '#3d5d8a'], [0.6, '#e8a77a'], [1, '#ffd9a0']]); glow(ctx, 400, 500, 500, '#ffe0a0', 0.5); clouds(ctx, t, { y: 220, n: 7, color: '#c08a8a', rim: '#ffe0b0', rimA: 0.6, speed: 8, seed: 3, scale: 0.9 }); });
  cam.layer(0.25, () => { spires(ctx, 620, '#5a4a6a'); town(ctx, t, { y: 640, color: '#5a4a6a', rimC: '#ffd0a0', rimA: 0.5, seed: 21, scale: 0.6, hMin: 120, hMax: 220, winA: 0.4, smokeA: 0.2 }); ctx.fillStyle = '#d99a7a'; ctx.fillRect(-300, 636, W + 600, 30); });
  cam.layer(0.45, () => waveLayer(ctx, t, { y: 660, amp: 6, len: 300, speed: 0.6, color: [[0, '#c98a7a'], [1, '#3a5a7a']], crest: '#ffe0c0', crestA: 0.3, seed: 1 }));
  cam.layer(0.7, () => { [[260, 0.42, 1], [700, 0.5, 0], [1200, 0.46, 2], [1650, 0.4, 3]].forEach(([x, s, i]) => ship(ctx, { x, y: 790 + Math.sin(t + i) * 5, s, t: t + i, roll: Math.sin(t * 0.8 + i) * 0.03, flip: i % 2 === 1, hull: '#2a1a1a', sail: '#d8c8b0', key: { c: rgba('#ffd9a0', 0.5), dx: -8, dy: 10 } })); });
  cam.layer(0.9, () => waveLayer(ctx, t, { y: 880, amp: 14, len: 500, speed: 0.9, color: [[0, '#3a5a7a'], [1, '#14243a']], crest: '#ffe0c0', crestA: 0.4, seed: 4 }));
  text(ctx, 'CHARLESTON  ·  MAY 1718', 110, 110, { font: '46px Lilita', fill: '#fff8ec', align: 'left', alpha: ramp(t, 0.4, 1.0) * (1 - rk), spacing: 4, shadow: { blur: 12, y: 3, color: 'rgba(40,20,40,.6)' } });
  // blockade bracket + day counter
  const bk = ramp(t, at(G, 0, 0.18), at(G, 0, 0.18) + 0.7, ease.lin) * (1 - rk);
  ctx.save(); ctx.globalAlpha = 1 - rk; label(ctx, 'BLOCKADE', W / 2, 960, bk, { size: 92, color: '#ffe08a', rot: -0.02 }); ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(180, 900); ctx.lineTo(180, 930); ctx.lineTo(180 + (W - 360) * ease.out(bk), 930); if (bk > 0.95) ctx.lineTo(W - 180, 900); ctx.stroke(); ctx.restore();
  const dk = ramp(t, at(G, 0, 0.34), at(G, 0, 0.52), ease.inOut), day = Math.max(1, Math.round(lerp(1, 7, dk)));
  if (dk > 0 && rk < 1) { ctx.save(); ctx.globalAlpha = (1 - rk) * clamp(dk * 5); ctx.translate(1640, 230); ctx.rotate(0.05); ctx.fillStyle = '#f4ead2'; ctx.beginPath(); ctx.roundRect(-110, -110, 220, 230, 14); ctx.fill(); ctx.fillStyle = '#b8281e'; ctx.beginPath(); ctx.roundRect(-110, -110, 220, 60, [14, 14, 0, 0]); ctx.fill(); text(ctx, 'DAY', 0, -80, { font: '40px Lilita', fill: '#fff' }); text(ctx, String(day), 0, 30, { font: '130px Lilita', fill: '#2a1a10' }); ctx.restore(); label(ctx, '~ a week', 1640, 410, ramp(t, at(G, 0, 0.5), at(G, 0, 0.5) + 0.5, ease.lin) * (1 - rk), { size: 70, color: '#fff' }); }
  // ransom reveal panel
  if (rk > 0) {
    ctx.save(); ctx.globalAlpha = rk; ctx.fillStyle = rad(ctx, W / 2, H / 2, 50, 1100, [[0, '#2f5a5a'], [1, '#0e1c24']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    const ck = ramp(t, R + 0.2, R + 0.8, ease.back), mk = ramp(t, at(G, 0, 0.86), at(G, 0, 0.86) + 0.5, ease.back);
    ctx.save(); ctx.translate(W / 2 + 280, 860); ctx.scale(clamp(ck, 0, 1.2), clamp(ck, 0, 1.2));
    glow(ctx, 0, -200, 500, '#9ff0d0', 0.3 * mk);
    // medicine chest: open wooden box with bottles
    const bx = new Path2D(); bx.roundRect(-300, -170, 600, 190, 12); ctx.fillStyle = '#7a4a2a'; ctx.fill(bx);
    [['#3f8f6a', -210], ['#8a3a3a', -90], ['#3a5a9a', 30], ['#9a7a2a', 150]].forEach(([c, x], i) => bottle(ctx, x + 30, -110 + (1 - clamp(mk * 1.3 - i * 0.1)) * 60, 0.9, c));
    const fr = new Path2D(); fr.roundRect(-310, -110, 620, 140, 12); ctx.fillStyle = lin(ctx, 0, -110, 0, 30, [[0, '#9a5e34'], [1, '#5a3018']]); ctx.fill(fr); ctx.fillStyle = '#d9a63e'; ctx.fillRect(-310, -70, 620, 12);
    ctx.fillStyle = '#f2ece0'; ctx.beginPath(); ctx.roundRect(-70, -60, 140, 70, 8); ctx.fill(); ctx.fillStyle = '#c8281e'; ctx.fillRect(-12, -52, 24, 54); ctx.fillRect(-40, -36, 80, 22);
    ctx.restore();
    text(ctx, 'THE RANSOM:', 560, 330, { font: '84px Lilita', fill: '#f4ead2', alpha: rk, spacing: 4 });
    const gk = ramp(t, R + 0.4, R + 0.8, ease.back); text(ctx, 'GOLD', 560, 470, { font: '120px Lilita', fill: '#f2b544', alpha: clamp(gk), stroke: '#2a1206', lw: 14 });
    const xk = ramp(t, at(G, 0, 0.8), at(G, 0, 0.8) + 0.3, ease.out); ctx.strokeStyle = '#e8463a'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(400, 470); ctx.lineTo(400 + 330 * xk, 470 - 20 * xk); ctx.stroke();
    label(ctx, 'medicine.', 590, 620, mk, { size: 130, color: '#9ff0d0', rot: -0.06 });
    arrow(ctx, 820, 660, 1040, 720, mk, { bend: 0.3, color: '#9ff0d0', seed: 6 });
  }
  vignette(ctx, 0.5, '#1a0a1a'); wash(ctx, '#ffb070', 0.08);
}
