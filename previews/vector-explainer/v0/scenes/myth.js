// Myth check: two illustrated cards (walking the plank / buried treasure) with rubber-stamp verdicts.
import { W, H, clamp, lerp, ramp, ease, camera, text, rgba, lin, rad, noise, TAU } from '../engine/core.js';
import { glow, vignette, stamp, label, arrow, dust } from '../engine/fx.js';
import { waveLayer, coin } from '../engine/props.js';
import { at } from './storm.js';
function card(ctx, x, y, k, title, draw, t) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y + (1 - ease.back(k)) * 600); ctx.rotate((1 - k) * 0.2 + (x < W / 2 ? -0.03 : 0.03));
  ctx.fillStyle = rgba('#000', 0.4); ctx.beginPath(); ctx.roundRect(-370 + 18, -330 + 22, 740, 660, 26); ctx.fill();
  ctx.fillStyle = '#f4ead2'; ctx.beginPath(); ctx.roundRect(-370, -330, 740, 660, 26); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(-340, -300, 680, 430, 18); ctx.clip(); draw(ctx, t); ctx.restore();
  ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-340, -300, 680, 430, 18); ctx.stroke();
  text(ctx, title, 0, 220, { font: '72px Lilita', fill: '#2a1a10', spacing: 2 }); ctx.restore();
}
function plank(ctx, t) {
  ctx.fillStyle = lin(ctx, 0, -300, 0, 130, [[0, '#6aa8d0'], [1, '#bfe2ef']]); ctx.fillRect(-340, -300, 680, 430);
  waveLayer(ctx, t, { y: 10, amp: 10, len: 160, speed: 1.4, color: [[0, '#2f7aa8'], [1, '#164a70']], crest: '#e8f6ff', crestA: 0.7, x0: -360, x1: 360, seed: 2 });
  ctx.fillStyle = '#5a3018'; ctx.fillRect(-340, -150, 220, 300); ctx.fillStyle = '#7a4a26'; ctx.save(); ctx.translate(-130, -150); ctx.rotate(0.02 + Math.sin(t * 3) * 0.01); ctx.fillRect(0, -16, 300, 26); ctx.restore();
  // fin
  const fx = 140 + Math.sin(t * 1.2) * 60; ctx.fillStyle = '#3a4a5a'; ctx.beginPath(); ctx.moveTo(fx - 40, 14); ctx.quadraticCurveTo(fx, -60, fx + 30, 14); ctx.fill();
  text(ctx, '?', 120, -200, { font: '120px Lilita', fill: '#2a1a10' });
}
function treasure(ctx, t) {
  ctx.fillStyle = '#e8d3a0'; ctx.fillRect(-340, -300, 680, 430);
  ctx.strokeStyle = '#9a6a3a'; ctx.lineWidth = 6; ctx.setLineDash([4, 18]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-280, 60); ctx.bezierCurveTo(-200, -200, 0, 60, 120, -110); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = '#c8281e'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(90, -150); ctx.lineTo(170, -70); ctx.moveTo(170, -150); ctx.lineTo(90, -70); ctx.stroke();
  for (let i = 0; i < 7; i++) coin(ctx, -200 + i * 30, 70 - (i % 3) * 14, 22, 0.3, t + i);
  ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(240, 80); ctx.lineTo(300, -120); ctx.stroke(); ctx.fillStyle = '#8a8f99'; ctx.beginPath(); ctx.moveTo(220, 70); ctx.lineTo(260, 90); ctx.lineTo(250, 130); ctx.lineTo(205, 110); ctx.fill();
}
export default function myth(ctx, t, d, G) {
  const cam = camera(ctx, { z: lerp(1.0, 1.04, ramp(t, 0, d, ease.sine)), t });
  cam.layer(0.4, () => { ctx.fillStyle = rad(ctx, W / 2, H / 2, 60, 1200, [[0, '#2b4a5a'], [1, '#0c1820']]); ctx.fillRect(-200, -200, W + 400, H + 400); ctx.strokeStyle = rgba('#fff', 0.04); ctx.lineWidth = 2; for (let x = -200; x < W + 200; x += 60) { ctx.beginPath(); ctx.moveTo(x, -200); ctx.lineTo(x + 300, H + 200); ctx.stroke(); } });
  const hk = ramp(t, 0.1, 0.6, ease.back); text(ctx, 'MYTH CHECK', W / 2, 110, { font: '96px Lilita', fill: '#ffe08a', stroke: '#14100a', lw: 14, alpha: clamp(hk), spacing: 6 });
  const p = at(G, 0, 0.2), b = at(G, 0, 0.66);
  cam.layer(1, () => { card(ctx, 520, 600, ramp(t, p - 0.5, p + 0.2), 'WALKING THE PLANK', plank, t); card(ctx, 1400, 600, ramp(t, b - 0.5, b + 0.2), 'BURIED TREASURE', treasure, t); });
  stamp(ctx, 'MOSTLY MYTH', 520, 470, ramp(t, at(G, 0, 0.4), at(G, 0, 0.4) + 0.35, ease.lin), { size: 92, color: '#e8463a', rot: -0.14 });
  label(ctx, 'few cases, all after 1730', 520, 990, ramp(t, at(G, 0, 0.45), at(G, 0, 0.45) + 0.6, ease.lin), { size: 50, color: '#f4ead2', rot: -0.02 });
  stamp(ctx, 'VERY RARE', 1400, 470, ramp(t, at(G, 0, 0.88), at(G, 0, 0.88) + 0.35, ease.lin), { size: 92, color: '#e8a23a', rot: 0.1 });
  dust(ctx, t, { n: 30 }); vignette(ctx, 0.55);
}
