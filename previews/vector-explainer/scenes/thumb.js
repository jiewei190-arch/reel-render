// 1280x720 thumbnail (drawn in 1920x1080 space, scaled): big Blackbeard face, one bold word, hand-drawn arrow.
import { W, H, clamp, text, rgba, lin } from '../engine/core.js';
import { glow, embers, vignette, arrow, label, wash } from '../engine/fx.js';
import { drawCharacter, BLACKBEARD, POSES } from '../engine/rig.js';
import { fireBg } from './quote.js';
export default function thumb(ctx, t) {
  fireBg(ctx, t);
  drawCharacter(ctx, BLACKBEARD, { x: 1330, y: 1500, s: 1.75, t, pose: POSES.rest, turn: -0.3, headRot: -0.05, look: [-0.7, 0.1], blink: 0, brow: 'angry', browAmt: 1.25, mouth: 0.75, mouthSet: 'shout', fuse: 1 });
  embers(ctx, t, { x: W / 2, y: H, w: W, n: 50, rise: 200, life: 4, size: 6, color: '#ffae4a', seed: 2 });
  vignette(ctx, 0.55, '#120208');
  ctx.save(); ctx.translate(430, 470); ctx.rotate(-0.08);
  text(ctx, 'FEARED', 0, 0, { font: '250px Lilita', fill: lin(ctx, 0, -110, 0, 110, [[0, '#fff3c0'], [0.5, '#ffc23a'], [1, '#e0701c']]), stroke: '#1a0404', lw: 30, shadow: { y: 16, color: 'rgba(0,0,0,.6)' } });
  ctx.restore();
  arrow(ctx, 520, 640, 930, 700, 1, { bend: 0.35, color: '#ffffff', w: 16, head: 60, seed: 4 });
  label(ctx, 'lit fuses?!', 360, 760, 1, { size: 110, color: '#fff', rot: -0.06 });
}
