// The pirate articles: crew votes (raised hands, ticked checklist), then the share split over a treasure chest with arrows + labels.
import { W, H, clamp, lerp, ramp, ease, camera, text, rgba, lin, rad, noise, TAU } from '../engine/core.js';
import { glow, embers, vignette, arrow, label, dust, wash, rays } from '../engine/fx.js';
import { sky, chest, coin, lantern } from '../engine/props.js';
import { drawCharacter, SAILOR, BLACKBEARD, poseAt, blinkAt } from '../engine/rig.js';
import { at } from './storm.js';
function scroll(ctx, t, x, y, k, items) {
  const h = 520 * ease.out(k); ctx.save(); ctx.translate(x, y); ctx.rotate(-0.03);
  ctx.fillStyle = rgba('#000', 0.35); ctx.beginPath(); ctx.roundRect(-250 + 14, 14, 500, h, 10); ctx.fill();
  ctx.fillStyle = lin(ctx, 0, 0, 0, 520, [[0, '#f3e4bf'], [1, '#e0c890']]); ctx.beginPath(); ctx.roundRect(-250, 0, 500, h, 10); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(-250, 0, 500, h); ctx.clip();
  text(ctx, 'ARTICLES', 0, 62, { font: '64px Lilita', fill: '#6a2a1a', spacing: 6 }); ctx.fillStyle = '#6a2a1a'; ctx.fillRect(-150, 100, 300, 4);
  items.forEach(([s, tk], i) => { const yy = 170 + i * 110; ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 4; ctx.strokeRect(-210, yy - 26, 52, 52);
    if (tk > 0) { ctx.strokeStyle = '#b8281e'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-204, yy); ctx.lineTo(-188, yy + 18 * clamp(tk * 2)); if (tk > 0.5) ctx.lineTo(-188 + 48 * (tk - 0.5) * 2, yy + 18 - 54 * (tk - 0.5) * 2); ctx.stroke(); }
    text(ctx, s, -130, yy, { font: '46px Caveat', fill: '#3a2210', align: 'left' }); });
  ctx.restore();
  for (const yy of [0, h]) { ctx.fillStyle = lin(ctx, 0, yy - 22, 0, yy + 22, [[0, '#b89058'], [0.5, '#f0d8a0'], [1, '#8a6436']]); ctx.beginPath(); ctx.roundRect(-275, yy - 22, 550, 44, 22); ctx.fill(); }
  ctx.restore();
}
export default function loot(ctx, t, d, G) {
  const L1 = G.lines[1].s, sw = ramp(t, L1 - 0.6, L1 + 0.5, ease.inOut);   // camera swings from crew to treasure
  const cam = camera(ctx, { x: lerp(-80, 860, sw), y: lerp(0, 40, sw), z: lerp(1.0, 1.05, sw), t });
  cam.layer(0.3, () => { ctx.fillStyle = rad(ctx, 1400, 300, 50, 1800, [[0, '#4a3a5a'], [0.5, '#24203a'], [1, '#0e0c18']]); ctx.fillRect(-600, -300, W * 2 + 1200, H + 600); rays(ctx, t, 1100, -200, { n: 8, len: 1500, a: 0.07, color: '#ffd9a0' }); });
  cam.layer(0.6, () => { ctx.fillStyle = lin(ctx, 0, 820, 0, H, [[0, '#5a3424'], [1, '#1e100a']]); ctx.fillRect(-600, 830, W * 2 + 1200, 400); ctx.strokeStyle = rgba('#000', 0.3); ctx.lineWidth = 3; for (let x = -600; x < W * 2 + 600; x += 140) { ctx.beginPath(); ctx.moveTo(x, 830); ctx.lineTo(x - 80, H + 40); ctx.stroke(); } lantern(ctx, t, 1500, 250, 1.1, 1); lantern(ctx, t, 2600, 230, 1.1, 2); });
  // beat 1: crew vote
  cam.layer(1, () => {
    const v = at(G, 0, 0.45);
    [[260, 1, 0.66, 0.12], [620, 3, 0.7, 0.0], [980, 0, 0.66, 0.24]].forEach(([x, i, s, delay]) => {
      const pose = poseAt(t, [[0, 'rest'], [v + delay, 'vote']], 0.3);
      drawCharacter(ctx, SAILOR(i), { x: x + 380, y: 1090, s: s * 1.18, t: t + i, pose, flip: x > 700, turn: x > 700 ? -0.3 : 0.3, look: [x > 700 ? -0.3 : 0.4, -0.4], blink: blinkAt(t, i + 11), brow: t > v ? 'raised' : 'neutral', mouthSet: t > v ? 'grin' : 'closed', mouth: t > v ? 0.3 : 0 });
    });
    scroll(ctx, t, 260, 180, ramp(t, 0.1, 1.0), [['elect a captain', ramp(t, at(G, 0, 0.5), at(G, 0, 0.62), ease.lin)], ['vote him out?', ramp(t, at(G, 0, 0.8), at(G, 0, 0.95), ease.lin)], ['split the loot', ramp(t, L1 + 0.3, L1 + 0.8, ease.lin)]]);
    // beat 2: chest + shares
    chest(ctx, t, 2050, 900, 1.15, ramp(t, L1 - 0.2, L1 + 0.6, ease.back));
    embers(ctx, t, { x: 2050, y: 720, w: 400, n: 24, rise: 90, life: 3, size: 3, color: '#ffd36a', seed: 3, a: ramp(t, L1, L1 + 1) });
    // piles of coins: crew piles (1 share each), captain pile (2 shares)
    const pk = ramp(t, at(G, 1, 0.35), at(G, 1, 0.55), ease.back);
    const pile = (x, y, n, k) => { for (let i = 0; i < n; i++) { const kk = clamp(k * n - i); if (kk <= 0) continue; coin(ctx, x + Math.sin(i * 2.4) * 18 * (i % 3), y - i * 13 - (1 - kk) * 120, 34, 0.2, t + i); } };
    pile(1560, 950, 5, pk); pile(1680, 950, 5, pk); pile(1800, 950, 5, pk);
    const ck = ramp(t, at(G, 1, 0.7), at(G, 1, 0.88), ease.back); pile(2420, 950, 10, ck); pile(2500, 950, 10, ck);
  });
  // labels (world space under camera)
  cam.layer(1, () => {
    const k1 = ramp(t, at(G, 1, 0.4), at(G, 1, 0.4) + 0.6, ease.lin), k2 = ramp(t, at(G, 1, 0.75), at(G, 1, 0.75) + 0.6, ease.lin);
    label(ctx, '1 share each', 1600, 600, k1, { size: 74, color: '#fff1c8', rot: -0.05 }); for (const x of [1560, 1680, 1800]) arrow(ctx, 1640, 650, x, 860, k1, { bend: (x - 1680) / 900, color: '#fff1c8', w: 6, head: 22, seed: x });
    label(ctx, 'captain: ~2', 2470, 560, k2, { size: 84, color: '#ffe08a', rot: 0.04 }); arrow(ctx, 2470, 620, 2460, 790, k2, { bend: -0.2, color: '#ffe08a', seed: 4 });
  });
  text(ctx, 'THE PIRATE ARTICLES', 110, 110, { font: '46px Lilita', fill: '#fff1dc', align: 'left', alpha: ramp(t, 0.3, 0.9) * (1 - ramp(t, L1 - 0.8, L1 - 0.3)), spacing: 4, shadow: { blur: 12, y: 3 } });
  dust(ctx, t, { n: 40 }); wash(ctx, '#ff9a5a', 0.1); vignette(ctx, 0.6);
}
