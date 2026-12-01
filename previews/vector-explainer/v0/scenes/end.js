// Ending: sunset at Ocracoke, Blackbeard's sloop at anchor, Royal Navy sloops approach. "To be continued."
import { W, H, clamp, lerp, ramp, ease, camera, text, rgba, lin, rad, noise } from '../engine/core.js';
import { glow, vignette, arrow, label, wash, embers, rays, dust } from '../engine/fx.js';
import { sky, clouds, waveLayer, ship } from '../engine/props.js';
import { at } from './storm.js';
export default function end(ctx, t, d, G) {
  const cam = camera(ctx, { x: lerp(-100, 120, ramp(t, 0, d, ease.inOut)), z: lerp(1.0, 1.12, ramp(t, 0, d, ease.inOut)), t });
  cam.layer(0.05, () => { sky(ctx, [[0, '#1a1438'], [0.4, '#7a2a4a'], [0.7, '#ff7a3a'], [1, '#ffd27a']]); glow(ctx, 980, 700, 700, '#ffb04a', 0.6); ctx.fillStyle = '#ffe9b0'; ctx.beginPath(); ctx.arc(980, 690, 110, 0, 7); ctx.fill(); rays(ctx, t, 980, 690, { n: 12, len: 1400, a: 0.08, dir: -Math.PI / 2, spread: 3 }); });
  cam.layer(0.12, () => clouds(ctx, t, { y: 300, n: 8, color: '#4a1e3e', rim: '#ffa060', rimA: 0.7, speed: 6, seed: 13 }));
  cam.layer(0.3, () => { ctx.fillStyle = '#3a1a30'; ctx.beginPath(); ctx.moveTo(-300, 720); ctx.quadraticCurveTo(300, 680, 700, 715); ctx.lineTo(700, 740); ctx.lineTo(-300, 740); ctx.fill(); ctx.beginPath(); ctx.moveTo(1300, 718); ctx.quadraticCurveTo(1800, 670, 2300, 712); ctx.lineTo(2300, 740); ctx.lineTo(1300, 740); ctx.fill();
    waveLayer(ctx, t, { y: 730, amp: 6, len: 300, speed: 0.6, color: [[0, '#d9704a'], [1, '#2a1438']], crest: '#ffe0a0', crestA: 0.5, seed: 3 });
    for (let i = 0; i < 40; i++) { const w = 200 * (1 - i / 40) + Math.sin(t * 2 + i) * 30; ctx.fillStyle = rgba('#ffd27a', 0.5 * (1 - i / 40)); ctx.fillRect(980 - w / 2, 740 + i * 8, w, 3); } });
  const nk = ramp(t, at(G, 0, 0.45), d, ease.inOut);
  cam.layer(0.6, () => {
    ship(ctx, { x: 520, y: 840, s: 0.6, t, roll: Math.sin(t * 0.7) * 0.02, hull: '#1c0e18', sail: '#3a1a2a', sails: 'furled', lit: 1, key: { c: rgba('#ffb070', 0.5), dx: 10, dy: 8 }, masts: [[-60, 520], [140, 440]] });
    [[0, 0], [1, 260]].forEach(([i, off]) => ship(ctx, { x: lerp(2300, 1500, nk) + off, y: 850 + i * 30, s: 0.5 - i * 0.06, t: t + i, flip: true, roll: Math.sin(t * 0.8 + i) * 0.03, hull: '#1c1420', sail: '#e8c8a8', sailLit: '#ffb070', flagC: '#f2ece0', emblem: 'cross', key: { c: rgba('#ffb070', 0.6), dx: -10, dy: 8 }, masts: [[-40, 480], [120, 400]] }));
  });
  cam.layer(0.9, () => waveLayer(ctx, t, { y: 940, amp: 14, len: 500, speed: 0.8, color: [[0, '#5a2a48'], [1, '#140818']], crest: '#ffc080', crestA: 0.45, seed: 5 }));
  const lk = ramp(t, at(G, 0, 0.55), at(G, 0, 0.55) + 0.7, ease.lin);
  label(ctx, 'Royal Navy', 1600, 470, lk, { size: 90, color: '#fff1d0', rot: -0.04 }); arrow(ctx, 1640, 520, 1720, 650, lk, { bend: -0.2, color: '#fff1d0', seed: 2 });
  text(ctx, 'OCRACOKE INLET, NORTH CAROLINA  ·  NOV 1718', 110, 110, { font: '44px Lilita', fill: '#fff1dc', align: 'left', alpha: ramp(t, at(G, 0, 0.5), at(G, 0, 0.5) + 0.6), spacing: 3, shadow: { blur: 12, y: 3 } });
  const ek = ramp(t, G.lines[0].e + 0.2, G.lines[0].e + 1.0, ease.back);
  text(ctx, 'NEXT: THE LAST FIGHT', W / 2, 300, { font: '120px Lilita', fill: '#ffe08a', stroke: '#1a0812', lw: 16, alpha: clamp(ek), spacing: 4 });
  embers(ctx, t, { x: W / 2, y: H + 20, w: W, n: 30, rise: 100, life: 6, size: 3, color: '#ffb04a', seed: 8 }); wash(ctx, '#ff8a3a', 0.12); vignette(ctx, 0.65, '#12061a');
}
