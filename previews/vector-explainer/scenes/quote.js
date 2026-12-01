// Close-up: Blackbeard says "Surrender. Now." — mouth flaps from the voice envelope; big type punches in.
import { W, H, clamp, lerp, ramp, ease, camera, text, rgba, rad, noise } from '../engine/core.js';
import { glow, embers, vignette, smoke, wash, rays } from '../engine/fx.js';
import { drawCharacter, BLACKBEARD, POSES, blinkAt } from '../engine/rig.js';
export function fireBg(ctx, t) { ctx.fillStyle = rad(ctx, W / 2, H * 0.75, 50, 1300, [[0, '#ff7a2a'], [0.35, '#a8261a'], [0.75, '#3a0a12'], [1, '#12040a']]); ctx.fillRect(-400, -300, W + 800, H + 600); rays(ctx, t, W / 2, H * 1.1, { n: 11, len: 1600, a: 0.12, dir: -Math.PI / 2, spread: 2.2, color: '#ffb36a' }); for (let i = 0; i < 5; i++) smoke(ctx, t, { x: 200 + i * 380, y: 1150, n: 6, life: 5, rise: 140, spread: 120, size: 120, grow: 2.5, color: '#2a0a10', a: 0.35, wind: 10, seed: i }); }
export default function quote(ctx, t, d, G) {
  const l = G.lines[0]; const cam = camera(ctx, { z: lerp(1.0, 1.1, ramp(t, 0, d, ease.out)), t, shake: 0.4 + (t > l.s && t < l.e ? 0.6 : 0) });
  cam.layer(0.3, () => fireBg(ctx, t));
  cam.layer(1, () => drawCharacter(ctx, BLACKBEARD, { x: 1290, y: 1480, s: 1.72, t: t + 20, pose: POSES.rest, turn: -0.25, headRot: -0.03 + noise(t * 3, 1) * 0.02, look: [-0.5, 0.15], blink: 0, brow: 'angry', browAmt: 1.2, mouth: G.mouth('am_onyx'), mouthSet: 'shout', fuse: 1 }));
  embers(ctx, t, { x: W / 2, y: H + 20, w: W, n: 50, rise: 260, life: 3.5, size: 4, color: '#ffae4a', seed: 6 });
  const k1 = ramp(t, l.s, l.s + 0.25, ease.back), k2 = ramp(t, l.s + (l.e - l.s) * 0.55, l.s + (l.e - l.s) * 0.55 + 0.2, ease.back);
  ctx.save(); ctx.translate(500, 420); ctx.rotate(-0.08); ctx.scale(lerp(1.6, 1, clamp(k1)), lerp(1.6, 1, clamp(k1)));
  text(ctx, 'SURRENDER.', 0, 0, { font: '170px Lilita', fill: '#fff1d0', stroke: '#2a0606', lw: 22, alpha: clamp(k1 * 2), shadow: { y: 12, color: 'rgba(0,0,0,.5)' } }); ctx.restore();
  ctx.save(); ctx.translate(500, 610); ctx.rotate(-0.05); ctx.scale(lerp(2, 1, clamp(k2)), lerp(2, 1, clamp(k2)));
  text(ctx, 'NOW.', 0, 0, { font: '210px Lilita', fill: '#ffcf4a', stroke: '#2a0606', lw: 24, alpha: clamp(k2 * 2), shadow: { y: 12, color: 'rgba(0,0,0,.5)' } }); ctx.restore();
  vignette(ctx, 0.7, '#120208');
}
