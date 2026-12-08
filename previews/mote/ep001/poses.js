// ep001/poses.js: the Mote character sheet (for look approval). It shows 7 poses on the ocean set, through the same riso post stack.
import { resetUid } from '../engine/core.js';
import { blinkT } from '../engine/anim.js';
import { mote, REGION } from '../engine/mote.js';
import { INK } from '../engine/frame.js';
export const FPS = 30; export const DURATION = 2;
const P = [['idle', 'smile'], ['cling', 'gulp'], ['ride', 'grin'], ['hop', 'o'], ['jaw', 'jaw'], ['duck', 'flat'], ['write', 'smile']];
export function frameAt(T) { resetUid(); const U = 0.62 / (REGION[3] - REGION[1]);
  const actors = P.map(([pose, mouth], i) => { const r = mote({ t: T + i, pose, mouth, blink: 0, look: [0.2, 0], wind: 0.5, brow: pose === 'jaw' ? 1 : 0, eyeScale: pose === 'jaw' ? 1.2 : 1 }); const row = i < 4 ? 0 : 1, col = row ? i - 4 : i;
    return { key: 'p' + i, region: REGION, height: (REGION[3] - REGION[1]) * U, res: 4, svg: r.svg, anchors: r.anchors, x: (col - (row ? 1 : 1.5)) * 0.5, y: row ? -0.05 : 0.85, z: 0, shadow: false }; });
  return { set: 'ocean', cam: { p: [0, 0.6, 4.6], l: [0, 0.55, 0], fov: 30 }, actors, setState: {}, post: { tilt: 0.2, focusW: 0.4 }, overlay: (ctx, W, H) => { const s = W / 1080; ctx.font = `${80 * s}px Lilita`; ctx.textAlign = 'center'; ctx.fillStyle = INK.navy; ctx.fillText('MOTE · character sheet', W / 2, 220 * s);
    ctx.font = `${40 * s}px Lbl`; ctx.fillStyle = INK.pink; ctx.fillText('idle · cling · ride · hop', W / 2, 300 * s); ctx.fillText('jaw-drop · duck · write', W / 2, 360 * s); } }; }
