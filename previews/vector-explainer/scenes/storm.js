// Cold open: storm at sea. Wave layers in parallax, ship riding the mid layer, rain, lightning flashes, "not navy" callout.
import { W, H, clamp, lerp, ramp, ease, camera, text, rgba, lin, noise } from '../engine/core.js';
import { glow, rain, flash, bolt, vignette, arrow, label, wash, smoke } from '../engine/fx.js';
import { sky, clouds, waveLayer, ship } from '../engine/props.js';
export const at = (G, li, fr) => G.lines[li].s + fr * (G.lines[li].e - G.lines[li].s);
export default function storm(ctx, t, d, G) {
  const strikes = [0.9, 3.6, 6.4, 8.3], fl = flash(t, strikes);
  const cam = camera(ctx, { z: lerp(1.0, 1.16, ramp(t, 0, d, ease.sine)), x: lerp(-60, 60, ramp(t, 0, d, ease.sine)), t, shake: 0.6 + fl * 0.8 });
  cam.layer(0.1, () => {
    sky(ctx, [[0, '#070b16'], [0.55, '#18223a'], [1, '#2a3550']]);
    clouds(ctx, t, { y: 120, n: 10, color: '#121a2c', rim: '#6f86b8', rimA: 0.25 + fl * 0.6, speed: 24, seed: 2, scale: 1.4 });
    bolt(ctx, 1380, -40, 1240, 520, 11, flash(t, [strikes[0], strikes[2]]) * 1.2); bolt(ctx, 520, -40, 640, 480, 23, flash(t, [strikes[1], strikes[3]]) * 1.2);
    clouds(ctx, t, { y: 300, n: 9, color: '#1a2338', rim: '#8aa0d0', rimA: 0.2 + fl * 0.5, speed: 40, seed: 5, scale: 1.1 });
  });
  cam.layer(0.35, () => waveLayer(ctx, t, { y: 650, amp: 26, len: 380, speed: 1.1, color: [[0, '#1f3550'], [1, '#0b1626']], crest: '#9cc0e8', crestA: 0.3 + fl * 0.3, seed: 1 }));
  let shipY = 0, shipR = 0;
  cam.layer(0.6, () => {
    const mid = { y: 760, amp: 46, len: 620, speed: 1.4, seed: 3 };
    const fx = x => mid.y + Math.sin(x / mid.len * 6.283 + t * mid.speed + mid.seed) * mid.amp;
    shipY = fx(960) + 18; shipR = Math.atan2(fx(1060) - fx(860), 200) * 0.9;
    ship(ctx, { x: 960, y: shipY, s: 0.95, roll: shipR + Math.sin(t * 1.9) * 0.02, t, lit: 0.9, hull: '#2a1c18', sail: '#8d8c88', key: { c: rgba('#a9c2ff', 0.25 + fl * 0.7), dx: 8, dy: 10 }, sailLit: fl > 0.2 ? '#dfe9ff' : null });
    waveLayer(ctx, t, { ...mid, color: [[0, '#1b3350'], [1, '#081120']], crest: '#b8d6f5', crestA: 0.45 + fl * 0.3, chop: 0.6 });
    // spray at the bow
    smoke(ctx, t, { x: 640, y: shipY - 40, n: 8, life: 1.4, rise: 80, spread: 60, size: 40, grow: 2, color: '#cfe0f5', a: 0.18, wind: -60, seed: 4 });
  });
  cam.layer(1.0, () => waveLayer(ctx, t, { y: 960, amp: 60, len: 900, speed: 1.6, color: [[0, '#132741'], [1, '#050b16']], crest: '#c4dcf5', crestA: 0.55 + fl * 0.3, seed: 6 }));
  rain(ctx, t, { n: 520, a: 0.28 + fl * 0.25 });
  wash(ctx, '#cfe0ff', fl * 0.55, 'lighter'); wash(ctx, '#1a3a7a', 0.25);
  vignette(ctx, 0.75);
  // location tag
  const tg = ramp(t, 0.8, 1.5, ease.out) * (1 - ramp(t, 4.5, 5.2));
  text(ctx, 'THE CARIBBEAN  ·  c. 1718', 110, 110, { font: '46px Lilita', fill: '#e9eefb', align: 'left', alpha: tg, spacing: 4, shadow: { blur: 12, y: 3, color: 'rgba(0,0,0,.6)' } });
  ctx.fillStyle = rgba('#e3b04b', tg); ctx.fillRect(110, 140, 280 * tg, 5);
  // "not navy" callout on the flag
  const k = ramp(t, at(G, 1, 0.1), at(G, 1, 0.1) + 0.8, ease.lin), out = 1 - ramp(t, d - 0.9, d - 0.4);
  ctx.save(); ctx.globalAlpha = out; arrow(ctx, 1420, 170, 1090, 230, k, { bend: 0.2, color: '#fff3d6', seed: 5 }); label(ctx, 'not navy.', 1560, 130, ramp(t, at(G, 1, 0.0), at(G, 1, 0.0) + 0.5, ease.lin), { size: 96, color: '#ffe08a', rot: -0.05 }); ctx.restore();
}
