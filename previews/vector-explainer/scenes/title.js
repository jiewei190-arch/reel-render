// Title card: "THE ENTIRE HISTORY OF / PIRATES", letters drop in, compass rose + crossed cutlasses, embers.
import { W, H, clamp, lerp, ramp, ease, camera, text, rgba, lin, rad, TAU } from '../engine/core.js';
import { glow, embers, dust, vignette, rays } from '../engine/fx.js';
function compass(ctx, x, y, r, rot, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a; ctx.strokeStyle = '#e3b04b'; ctx.lineWidth = 3;
  for (const rr of [r, r * 0.86, r * 0.4]) { ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke(); }
  for (let i = 0; i < 64; i++) { const a2 = i / 64 * TAU, l = i % 8 === 0 ? 0.8 : 0.93; ctx.beginPath(); ctx.moveTo(Math.cos(a2) * r * l, Math.sin(a2) * r * l); ctx.lineTo(Math.cos(a2) * r * 0.99, Math.sin(a2) * r * 0.99); ctx.stroke(); }
  for (let i = 0; i < 8; i++) { const a2 = i / 8 * TAU, L = i % 2 ? r * 0.55 : r * 0.84; ctx.fillStyle = i % 2 ? 'rgba(227,176,75,.5)' : 'rgba(227,176,75,.85)'; ctx.beginPath(); ctx.moveTo(Math.cos(a2) * L, Math.sin(a2) * L); ctx.lineTo(Math.cos(a2 + 0.25) * r * 0.12, Math.sin(a2 + 0.25) * r * 0.12); ctx.lineTo(Math.cos(a2 - 0.25) * r * 0.12, Math.sin(a2 - 0.25) * r * 0.12); ctx.fill(); }
  ctx.restore();
}
function cutlass(ctx, x, y, rot, k) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = k;
  const bl = new Path2D(); bl.moveTo(-10, 0); bl.lineTo(-10, -360); bl.quadraticCurveTo(20, -420, 34, -380); bl.quadraticCurveTo(30, -200, 14, 0); bl.closePath();
  ctx.fillStyle = lin(ctx, -10, 0, 34, 0, [[0, '#9aa6b8'], [0.5, '#eef3fa'], [1, '#7d899c']]); ctx.fill(bl);
  ctx.fillStyle = '#e3b04b'; ctx.beginPath(); ctx.roundRect(-46, -6, 92, 18, 9); ctx.fill(); ctx.fillStyle = '#3a2216'; ctx.fillRect(-9, 12, 22, 90); ctx.fillStyle = '#e3b04b'; ctx.beginPath(); ctx.arc(2, 108, 14, 0, TAU); ctx.fill();
  ctx.restore();
}
export default function title(ctx, t, d) {
  const cam = camera(ctx, { z: lerp(1.08, 1.0, ramp(t, 0, d, ease.out)), t });
  cam.layer(0.3, () => { ctx.fillStyle = rad(ctx, W / 2, H / 2, 50, 1200, [[0, '#1b3a4e'], [0.6, '#0d1b2a'], [1, '#05090f']]); ctx.fillRect(-200, -200, W + 400, H + 400); compass(ctx, W / 2, H / 2 + 20, 470, t * 0.05, 0.18); rays(ctx, t, W / 2, -100, { n: 7, len: 1300, a: 0.06 }); });
  cam.layer(0.7, () => { const k = ramp(t, 0.2, 0.9, ease.back); cutlass(ctx, W / 2 - 140, 760, -0.6 * k - 0.1, clamp(k)); cutlass(ctx, W / 2 + 140, 760, 0.6 * k + 0.1, clamp(k)); glow(ctx, W / 2, 520, 600, '#ff9a3a', 0.12); });
  cam.layer(1, () => {
    text(ctx, 'THE ENTIRE HISTORY OF', W / 2, 330, { font: '70px Lilita', fill: '#f2e7cf', alpha: ramp(t, 0.1, 0.6), spacing: 10, shadow: { blur: 0, y: 6, color: 'rgba(0,0,0,.6)' } });
    const word = 'PIRATES'; ctx.font = '300px Lilita'; ctx.letterSpacing = '8px'; const tw = ctx.measureText(word).width; let x = W / 2 - tw / 2;
    for (let i = 0; i < word.length; i++) {
      ctx.font = '300px Lilita'; ctx.letterSpacing = '8px'; const cw = ctx.measureText(word[i]).width + 8; const k = ramp(t, 0.5 + i * 0.08, 1.0 + i * 0.08, ease.back);
      ctx.save(); ctx.translate(x + cw / 2, 530 - (1 - k) * 220); ctx.rotate((1 - k) * (i % 2 ? 0.3 : -0.3)); ctx.globalAlpha = clamp(k * 3);
      ctx.font = '300px Lilita'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.fillStyle = '#2a0d08'; ctx.fillText(word[i], 0, 16); ctx.strokeStyle = '#2a0d08'; ctx.lineWidth = 26; ctx.strokeText(word[i], 0, 0);
      ctx.fillStyle = lin(ctx, 0, -110, 0, 110, [[0, '#fff1b8'], [0.45, '#f2b544'], [1, '#b8651c']]); ctx.fillText(word[i], 0, 0);
      ctx.restore(); x += cw;
    }
    const rk = ramp(t, 1.4, 1.9, ease.out); ctx.save(); ctx.globalAlpha = rk; ctx.fillStyle = '#7a1d1d'; ctx.beginPath(); ctx.moveTo(W / 2 - 520 * rk, 700); ctx.lineTo(W / 2 + 520 * rk, 700); ctx.lineTo(W / 2 + 490 * rk, 740); ctx.lineTo(W / 2 + 520 * rk, 780); ctx.lineTo(W / 2 - 520 * rk, 780); ctx.lineTo(W / 2 - 490 * rk, 740); ctx.closePath(); ctx.fill(); ctx.restore();
    text(ctx, 'PART 1  ·  THE GOLDEN AGE  ·  c. 1650 – 1730', W / 2, 742, { font: '42px Lilita', fill: '#f8e9c8', alpha: ramp(t, 1.7, 2.1), spacing: 3 });
  });
  embers(ctx, t, { x: W / 2, y: H + 20, w: W, n: 60, rise: 150, life: 6, size: 4, color: '#ff9a3a', seed: 4 }); dust(ctx, t, { n: 30 });
  vignette(ctx, 0.6);
}
