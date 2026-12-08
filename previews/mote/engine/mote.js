// mote.js: MOTE, an ORIGINAL puppet rig for "MOTE: Tiny Field Log". It is a pure function (state) -> { svg, anchors }.
// Design:
// - a round bean body with the face on its upper half;
// - an oversized explorer helmet (sun yellow) with a headlamp;
// - a teal field vest with pockets;
// - a pink scarf whose tail streams with st.wind;
// - stubby navy boots;
// - big eyes;
// - a notebook and pencil for the write pose.
// The colours are the series' riso inks, so the print separation stays clean.
// Poses: idle, cling, ride, hop, jaw, duck, write. Mouths: smile, grin, o, jaw, flat, wow.
import { fmt } from './core.js';
const NAVY = '#1F2A44', PAPER = '#F3EEE3', PINK = '#FF48B0', TEAL = '#00A3B4', YEL = '#FFD23F', SKIN = '#F8CBA8', SKIN_S = '#E9A98A', TEAL_S = '#007E8C', YEL_S = '#E8B020', PINK_S = '#D83090';
const L = 4.2; // ink line width
export const REGION = [-160, -330, 160, 14];
export const POSES = {   // [left, right] shoulder angle a (0 = down, 90 = out, 180 = up) and elbow bend b, both in degrees
  idle: [{ a: 22, b: 12 }, { a: 22, b: 12 }], cling: [{ a: 160, b: 30 }, { a: 160, b: 30 }], ride: [{ a: 120, b: -25 }, { a: 95, b: 35 }], hop: [{ a: 150, b: -10 }, { a: 150, b: -10 }],
  jaw: [{ a: 40, b: -20 }, { a: 40, b: -20 }], duck: [{ a: 165, b: 95 }, { a: 165, b: 95 }], write: [{ a: 50, b: 95 }, { a: 40, b: 110 }], point: [{ a: 22, b: 12 }, { a: 100, b: 0 }], wave: [{ a: 22, b: 12 }, { a: 150, b: 30 }],
};
const rad = (d) => d * Math.PI / 180;
function arm(side, sx, sy, p, up = 30, fore = 28) {   // side -1 = left (viewer), 1 = right
  const a1 = rad(p.a), a2 = rad(p.a + (p.b || 0)); const ex = sx + side * Math.sin(a1) * up, ey = sy + Math.cos(a1) * up; const hx = ex + side * Math.sin(a2) * fore, hy = ey + Math.cos(a2) * fore;
  const path = `M${fmt(sx)} ${fmt(sy)} L${fmt(ex)} ${fmt(ey)} L${fmt(hx)} ${fmt(hy)}`;
  return { svg: `<path d="${path}" stroke="${NAVY}" stroke-width="${fmt(17 + L * 2)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${path}" stroke="${SKIN}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="${fmt(hx)}" cy="${fmt(hy)}" r="12.5" fill="${SKIN}" stroke="${NAVY}" stroke-width="${L}"/>`, hand: [hx, hy] };
}
export function mote(st = {}) {
  const pose = st.pose || 'idle'; const arms = st.arms || POSES[pose] || POSES.idle; const t = st.t || 0;
  const sq = st.squash ?? (pose === 'duck' ? 0.78 : pose === 'hop' ? 1.08 : 1); const lift = st.lift || 0;     // squash/stretch on the bean
  const bw = 64 / Math.sqrt(sq), bh = 80 * sq, by = -26 - bh - lift;   // body centre
  const lookX = (st.look?.[0] ?? 0) * 7, lookY = (st.look?.[1] ?? 0) * 5;
  let s = '';
  // boots and legs
  const legSpread = pose === 'ride' ? 38 : 22, bootY = pose === 'hop' ? -lift - 18 : pose === 'ride' ? -8 : 0;
  for (const sd of [-1, 1]) { const x = sd * legSpread; if (pose === 'ride' || pose === 'hop') s += `<path d="M${fmt(sd * 16)} ${fmt(by + bh * 0.8)} L${fmt(x)} ${fmt(bootY - 14)}" stroke="${NAVY}" stroke-width="${fmt(14 + L * 2)}" stroke-linecap="round"/><path d="M${fmt(sd * 16)} ${fmt(by + bh * 0.8)} L${fmt(x)} ${fmt(bootY - 14)}" stroke="${TEAL_S}" stroke-width="14" stroke-linecap="round"/>`;
    s += `<path d="M${fmt(x - 16)} ${fmt(bootY)} L${fmt(x - 16)} ${fmt(bootY - 22)} Q${fmt(x)} ${fmt(bootY - 32)} ${fmt(x + 14)} ${fmt(bootY - 22)} L${fmt(x + 14 + sd * 8)} ${fmt(bootY)} Z" fill="${NAVY}"/><rect x="${fmt(x - 17)}" y="${fmt(bootY - 6)}" width="${fmt(32 + Math.max(0, sd) * 8)}" height="6" rx="2" fill="${YEL}"/>`; }
  // scarf tail behind the body (streams opposite to motion; st.wind 0..1)
  const w = st.wind ?? 0.25, nx = by + bh * 0.2; let tail = `M${fmt(-bw * 0.55)} ${fmt(nx)}`; const segs = 6, dir = st.windDir ?? -1;
  for (let i = 1; i <= segs; i++) { const u = i / segs; tail += ` L${fmt(-bw * 0.55 + dir * (20 + w * 90) * u * 1.4)} ${fmt(nx + 18 * u * (1 - w) + Math.sin(t * (6 + w * 10) - u * 4) * (6 + w * 14) * u)}`; }
  s += `<path d="${tail}" stroke="${NAVY}" stroke-width="${fmt(22 + L * 2)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${tail}" stroke="${PINK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  // arms behind for cling/duck/hop (raised)
  const shY = by + bh * 0.12, armsUp = pose === 'duck';
  const aL = arm(-1, -bw * 0.86, shY, arms[0]), aR = arm(1, bw * 0.86, shY, arms[1]);
  if (armsUp) s += aL.svg + aR.svg;
  // bean body
  s += `<ellipse cx="0" cy="${fmt(by)}" rx="${fmt(bw)}" ry="${fmt(bh)}" fill="${SKIN}" stroke="${NAVY}" stroke-width="${L}"/>`;
  s += `<path d="M${fmt(bw * 0.35)} ${fmt(by - bh * 0.8)} Q${fmt(bw * 1.02)} ${fmt(by)} ${fmt(bw * 0.4)} ${fmt(by + bh * 0.85)} Q${fmt(bw * 0.8)} ${fmt(by)} ${fmt(bw * 0.35)} ${fmt(by - bh * 0.8)} Z" fill="${SKIN_S}" opacity="0.8"/>`;
  // vest (teal) over the lower half, pockets, a zip line
  const vy = by + bh * 0.3; s += `<path d="M${fmt(-bw * 0.97)} ${fmt(vy)} Q0 ${fmt(vy - 14)} ${fmt(bw * 0.97)} ${fmt(vy)} Q${fmt(bw * 1.0)} ${fmt(by + bh * 0.62)} 0 ${fmt(by + bh + 1)} Q${fmt(-bw * 1.0)} ${fmt(by + bh * 0.62)} ${fmt(-bw * 0.97)} ${fmt(vy)} Z" fill="${TEAL}" stroke="${NAVY}" stroke-width="${L}"/>`;
  s += `<path d="M0 ${fmt(vy - 7)} L0 ${fmt(by + bh)}" stroke="${NAVY}" stroke-width="${L * 0.7}"/>` + [-1, 1].map(sd => `<rect x="${fmt(sd > 0 ? bw * 0.18 : -bw * 0.62)}" y="${fmt(by + bh * 0.3)}" width="${fmt(bw * 0.44)}" height="${fmt(bh * 0.26)}" rx="5" fill="${TEAL_S}" stroke="${NAVY}" stroke-width="${L * 0.7}"/>`).join('');
  // scarf wrap at the neck line
  s += `<path d="M${fmt(-bw * 0.9)} ${fmt(nx - 8)} Q0 ${fmt(nx + 12)} ${fmt(bw * 0.9)} ${fmt(nx - 8)} L${fmt(bw * 0.86)} ${fmt(nx + 12)} Q0 ${fmt(nx + 32)} ${fmt(-bw * 0.86)} ${fmt(nx + 12)} Z" fill="${PINK}" stroke="${NAVY}" stroke-width="${L}"/><path d="M${fmt(-bw * 0.6)} ${fmt(nx + 4)} Q0 ${fmt(nx + 22)} ${fmt(bw * 0.6)} ${fmt(nx + 4)}" stroke="${PINK_S}" stroke-width="3" fill="none"/>`;
  // face: big eyes (blink, look), brows, cheeks, mouth
  const ey = by - bh * 0.42, ex = bw * 0.36, er = 19 * (st.eyeScale || 1), blink = Math.min(1, st.blink || 0) * (pose === 'duck' ? 0 : 1), squint = pose === 'duck' ? 1 : 0;
  for (const sd of [-1, 1]) { const cx = sd * ex; if (squint) { s += `<path d="M${fmt(cx - sd * 11)} ${fmt(ey - 8)} L${fmt(cx + sd * 9)} ${fmt(ey)} L${fmt(cx - sd * 11)} ${fmt(ey + 8)}" stroke="${NAVY}" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; continue; }
    const ry = er * 1.12 * (1 - blink * 0.92); s += `<ellipse cx="${fmt(cx)}" cy="${fmt(ey)}" rx="${fmt(er)}" ry="${fmt(Math.max(1.5, ry))}" fill="#FFFFFF" stroke="${NAVY}" stroke-width="${L}"/>`;
    if (blink < 0.6) s += `<circle cx="${fmt(cx + lookX)}" cy="${fmt(ey + lookY)}" r="${fmt(er * 0.55)}" fill="${NAVY}"/><circle cx="${fmt(cx + lookX - 4)}" cy="${fmt(ey + lookY - 5)}" r="${fmt(er * 0.2)}" fill="#FFFFFF"/><circle cx="${fmt(cx + lookX + 4)}" cy="${fmt(ey + lookY + 4)}" r="${fmt(er * 0.08)}" fill="#FFFFFF"/>`;
    const bra = (st.brow || 0) * 8; s += `<path d="M${fmt(cx - 12)} ${fmt(ey - er * 1.35 - bra + (sd * (st.browTilt || 0)))} Q${fmt(cx)} ${fmt(ey - er * 1.6 - bra)} ${fmt(cx + 12)} ${fmt(ey - er * 1.35 - bra - (sd * (st.browTilt || 0)))}" stroke="${NAVY}" stroke-width="5" fill="none" stroke-linecap="round"/>`; }
  s += [-1, 1].map(sd => `<ellipse cx="${fmt(sd * bw * 0.62)}" cy="${fmt(ey + er * 1.15)}" rx="9" ry="5" fill="${PINK}" opacity="0.55"/>`).join('');
  const my = ey + er * 1.4, m = st.mouth || 'smile';
  s += m === 'jaw' ? `<path d="M-15 ${fmt(my - 4)} Q0 ${fmt(my - 9)} 15 ${fmt(my - 4)} Q17 ${fmt(my + 38)} 0 ${fmt(my + 42)} Q-17 ${fmt(my + 38)} -15 ${fmt(my - 4)} Z" fill="${NAVY}"/><ellipse cx="0" cy="${fmt(my + 32)}" rx="9" ry="5" fill="${PINK}"/>`
    : m === 'o' || m === 'wow' ? `<ellipse cx="0" cy="${fmt(my + 4)}" rx="${m === 'wow' ? 10 : 7}" ry="${m === 'wow' ? 13 : 8}" fill="${NAVY}"/>`
    : m === 'grin' ? `<path d="M-17 ${fmt(my - 2)} Q0 ${fmt(my + 20)} 17 ${fmt(my - 2)} Z" fill="${NAVY}"/><path d="M-12 ${fmt(my)} Q0 ${fmt(my + 5)} 12 ${fmt(my)}" stroke="#fff" stroke-width="3" fill="none"/>`
    : m === 'flat' ? `<path d="M-10 ${fmt(my + 2)} L10 ${fmt(my + 2)}" stroke="${NAVY}" stroke-width="5" stroke-linecap="round"/>`
    : m === 'gulp' ? `<path d="M-12 ${fmt(my + 4)} Q-6 ${fmt(my)} 0 ${fmt(my + 4)} Q6 ${fmt(my + 8)} 12 ${fmt(my + 4)}" stroke="${NAVY}" stroke-width="5" fill="none" stroke-linecap="round"/>`
    : `<path d="M-13 ${fmt(my)} Q0 ${fmt(my + 12)} 13 ${fmt(my)}" stroke="${NAVY}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  // oversized explorer helmet with headlamp (tilts with st.helmTilt)
  const hy = by - bh * 0.78, hw = bw * 1.32; const ht = st.helmTilt || 0;
  s += `<g transform="rotate(${fmt(ht)} 0 ${fmt(hy)})"><ellipse cx="0" cy="${fmt(hy + 6)}" rx="${fmt(hw * 1.22)}" ry="17" fill="${YEL_S}" stroke="${NAVY}" stroke-width="${L}"/>`;
  s += `<path d="M${fmt(-hw)} ${fmt(hy + 2)} Q${fmt(-hw)} ${fmt(hy - hw * 1.18)} 0 ${fmt(hy - hw * 1.2)} Q${fmt(hw)} ${fmt(hy - hw * 1.18)} ${fmt(hw)} ${fmt(hy + 2)} Z" fill="${YEL}" stroke="${NAVY}" stroke-width="${L}"/>`;
  s += `<path d="M${fmt(hw * 0.3)} ${fmt(hy - hw * 1.05)} Q${fmt(hw * 0.9)} ${fmt(hy - hw * 0.7)} ${fmt(hw * 0.86)} ${fmt(hy - 4)}" stroke="${YEL_S}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M${fmt(-hw * 0.98)} ${fmt(hy - 12)} Q0 ${fmt(hy - 22)} ${fmt(hw * 0.98)} ${fmt(hy - 12)} L${fmt(hw)} ${fmt(hy + 1)} Q0 ${fmt(hy - 9)} ${fmt(-hw)} ${fmt(hy + 1)} Z" fill="${NAVY}"/>`;
  s += `<path d="M${fmt(-hw * 0.55)} ${fmt(hy - hw * 0.95)} Q0 ${fmt(hy - hw * 1.32)} ${fmt(hw * 0.55)} ${fmt(hy - hw * 0.95)}" stroke="${NAVY}" stroke-width="3" fill="none" opacity="0.5"/>`;
  const lx = 0, lyy = hy - hw * 0.45; s += `<rect x="${fmt(lx - 20)}" y="${fmt(lyy - 16)}" width="40" height="32" rx="9" fill="${NAVY}"/><circle cx="${fmt(lx)}" cy="${fmt(lyy)}" r="12" fill="${st.lamp === false ? '#9AA4B8' : '#FFFFFF'}" stroke="${YEL}" stroke-width="3"/></g>`;
  if (!armsUp) s += aL.svg + aR.svg;
  // notebook + pencil (write pose): notebook in the left hand, pencil scribbling in the right
  if (pose === 'write' || st.notebook) { const [nx2, ny2] = aL.hand; s += `<g transform="translate(${fmt(nx2 - 66)} ${fmt(ny2 - 12)}) rotate(-12)"><rect x="-6" y="-4" width="64" height="76" rx="5" fill="${YEL}" stroke="${NAVY}" stroke-width="${L}"/><rect x="2" y="2" width="54" height="66" rx="3" fill="#FFFFFF" stroke="${NAVY}" stroke-width="2"/>` + [0, 1, 2, 3, 4].map(i => `<path d="M8 ${16 + i * 11} L${50 - (i === 4 ? 18 : 0)} ${16 + i * 11}" stroke="${TEAL}" stroke-width="2"/>`).join('') + `</g>`;
    const [px, py] = aR.hand; const wob = Math.sin(t * 14) * 5; s += `<path d="M${fmt(px - 4)} ${fmt(py + 6)} L${fmt(px - 30 + wob)} ${fmt(py - 26)}" stroke="${NAVY}" stroke-width="${fmt(9 + L)}" stroke-linecap="round"/><path d="M${fmt(px - 4)} ${fmt(py + 6)} L${fmt(px - 30 + wob)} ${fmt(py - 26)}" stroke="${YEL}" stroke-width="9" stroke-linecap="round"/><circle cx="${fmt(px - 4)}" cy="${fmt(py + 6)}" r="4" fill="${PINK}"/>`; }
  return { svg: s, anchors: { lamp: [0, by - bh * 0.78 - bw * 1.32 * 0.45], handL: aL.hand, handR: aR.hand, head: [0, ey], feet: [0, 0] } };
}
