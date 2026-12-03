// ep001/timeline.js: MOTE Log #001, "I Rode the Jellyfish That Never Dies". It's the SILENT proof.
// The beat timing is cut to ESTIMATED VO line lengths (Liam at about 2.8 words/s, plus pauses), and it gets re-timed to the real VO later.
import { clamp, hash, resetUid } from '../engine/core.js';
import { K, E, blinkT, darts } from '../engine/anim.js';
import { mote, REGION, POSES } from '../engine/mote.js';
import { INK, stampTitle, captions, endCard, iconCard, misprint } from '../engine/frame.js';
export const FPS = 30; export const DURATION = 42;
// VO lines (from ep001/script.md) with estimated [start, end] times
export const VO = [
  [0.35, 6.6, "Day one. I've been shrunk smaller than a grain of sand... and this jellyfish should be impossible."],
  [7.0, 9.4, "It's barely bigger than a pinky nail."],
  [9.8, 13.7, "But when it gets old, hurt, or starving... it doesn't die."],
  [14.0, 16.8, 'It sinks, folds itself into a little blob...'],
  [17.2, 19.4, '...and turns back into a baby.'],
  [20.0, 23.1, 'Its cells switch jobs, becoming new kinds of cells,'],
  [23.4, 28.9, 'and it grows up all over again. Scientists have watched it do this again and again.'],
  [29.2, 31.9, "It's not unkillable. Fish still eat it."],
  [32.2, 35.1, 'But old age? Old age can\'t touch it.'],
  [35.6, 41.4, "Next log: the frog that freezes solid... and wakes up. Follow so you don't miss it."],
];
const WORDS = VO.flatMap(([s, e, txt]) => { const ws = txt.split(/\s+/).filter(Boolean); const wt = ws.map(w => 0.6 + w.replace(/[^a-z]/gi, '').length * 0.12 + (/[.,?!…]$/.test(w) ? 0.5 : 0)); const tot = wt.reduce((a, b) => a + b, 0); let t = s;
  return ws.map((w, i) => { const d = (e - s) * wt[i] / tot; const o = { w, s: t, e: t + d * 0.85 }; t += d; return o; }); });
const wordT = (re, from = 0) => (WORDS.find(w => w.s >= from && re.test(w.w)) || { s: from }).s;
const U = 0.62 / (REGION[3] - REGION[1]);
const lerp3 = (a, b, e) => a.map((x, i) => x + (b[i] - x) * e);
const cam = (k, p0, p1, l0, l1, fov = 30, ease = 'io3') => { const e = E[ease](clamp(k)); return { p: lerp3(p0, p1, e), l: lerp3(l0, l1, e), fov }; };
function M(T, o = {}) { const st = { t: T, pose: o.pose || 'idle', mouth: o.mouth || 'smile', blink: blinkT(T, 7), look: o.look || darts(T, 7, 0.12), wind: o.wind ?? 0.3, windDir: o.windDir ?? -1, brow: o.brow || 0, lift: o.lift || 0, squash: o.squash, eyeScale: o.eyeScale, notebook: o.notebook };
  const r = mote(st); return { key: 'mote' + (o.k || ''), region: REGION, height: (REGION[3] - REGION[1]) * U * (o.scale || 1), res: o.res ?? 3, svg: r.svg, anchors: r.anchors, x: o.p[0], y: o.p[1], z: o.p[2], roll: o.roll || 0, shadow: o.shadow ?? false }; }
const JP = [0, 1.2, -3];   // the hero jelly's home position
// ---------------------------------------------------------------- shots
const SHOTS = [
  // B1: frame 1 = stamp slam + title over the drifting speck; then Mote close; jelly drifts in
  [0, 2.7, (lt, d, T) => { const sp = [-0.4 + lt * 0.05, 0.3 + Math.sin(T) * 0.05, 1.6]; return { cam: cam(lt / d, [0.4, 0.9, 4.6], [0.3, 0.8, 4.2], [-0.2, 0.6, 0], [-0.25, 0.55, 0], 32), actors: [M(T, { pose: 'cling', p: [sp[0], sp[1] + 0.05, sp[2] + 0.28], wind: 0.55, mouth: 'gulp', look: [0.6, -0.2] })], setState: { speck: { p: sp }, jelly: { p: [2.4, 1.6, -9], scale: 0.7 } }, post: { focusY: 0.42, focusW: 0.12 }, glows: [{ actor: 0, anchor: [0, -270], color: '#FFF6C0', size: 0.45, opacity: 0.8 }] }; }],
  [2.7, 4.7, (lt, d, T) => { const sp = [-0.27, 0.3 + Math.sin(T) * 0.05, 1.6]; return { cam: cam(lt / d, [-0.05, 0.62, 2.85], [-0.12, 0.6, 2.55], [-0.27, 0.6, 1.6], [-0.27, 0.6, 1.6], 30), actors: [M(T, { pose: 'cling', p: [sp[0], sp[1] + 0.05, sp[2] + 0.28], wind: 0.6, mouth: 'smile', look: [0.2, 0], res: 6 })], setState: { speck: { p: sp }, jelly: { p: [1.5, 1.4, -6], scale: 0.8 } }, post: { focusY: 0.5, focusW: 0.1 } }; }],
  [4.7, 7.0, (lt, d, T) => { const sp = [-0.2, 0.3 + Math.sin(T) * 0.05, 1.6]; const k = lt / d; return { cam: cam(k, [-0.9, 0.7, 4.0], [-1.0, 0.75, 3.6], [0.4, 0.9, -1], [0.3, 1.0, -1.5], 34), actors: [M(T, { pose: 'cling', p: [sp[0], sp[1] + 0.05, sp[2] + 0.28], wind: 0.5, mouth: k > 0.4 ? 'wow' : 'smile', look: [0.8, -0.4], eyeScale: 1 + 0.15 * k })], setState: { speck: { p: sp }, jelly: { p: lerp3([2.0, 1.6, -5], JP, E.io(k)), scale: 1 } }, post: { focusY: 0.45, focusW: 0.16 } }; }],
  // B2: size gauge (pinky nail vs jelly, "~4.5 mm")
  [7.0, 9.8, (lt, d, T) => ({ cam: cam(lt / d, [0, 1.6, 6.5], [0, 1.5, 6.0], JP, JP, 34), actors: [M(T, { pose: 'idle', p: [-2.6, 0.9, 0.6], mouth: 'o', look: [0.6, -0.2] })], setState: { jelly: { p: JP } }, post: { focusY: 0.5, focusW: 0.18, tilt: 1.3 }, ui: 'gauge' })],
  // B3: Mote rides the bell; icons old / hurt / starving; "DOESN'T DIE" stamp
  [9.8, 14.0, (lt, d, T) => { const k = lt / d; const jp = [JP[0], JP[1] + Math.sin(T * 0.8) * 0.15, JP[2]]; return { cam: cam(k, [0.9, 4.1, 0.9], [0.6, 4.0, 0.6], [0, 3.6, -2.6], [0, 3.65, -2.6], 32), actors: [M(T, { pose: 'ride', p: [jp[0], jp[1] + 2.42 + Math.sin(T * 2.4) * 0.12, jp[2] + 0.4], wind: 0.85, windDir: -1, mouth: 'grin', k: 'r', res: 4 })], setState: { jelly: { p: jp, pulse: 1.2 } }, post: { focusY: 0.42, focusW: 0.12 }, ui: 'icons' }; }],
  // B4: sinks to the floor, folds into a blob; Mote hops off
  [14.0, 17.2, (lt, d, T) => { const k = lt / d; const jp = [0, lerp3([JP[1]], [-6.2], E.io(clamp(k * 1.4)))[0], -3]; const fold = clamp((k - 0.45) / 0.45); const hop = clamp((k - 0.62) / 0.3);
    const mp = lerp3([0, jp[1] + 2.42 * (1 - fold * 0.7), -2.6], [-3.0, -8, 1.0], E.io(hop)); mp[1] += Math.sin(hop * Math.PI) * 1.2;
    return { cam: cam(k, [2.2, 1.0, 5.5], [2.6, -5.2, 4.6], [0, 0.2, -3], [0, -6.8, -3], 36), actors: [M(T, { pose: hop > 0 && hop < 1 ? 'hop' : 'ride', p: mp, wind: 0.9, windDir: 1, mouth: hop > 0 ? 'o' : 'grin', k: 'r', res: 4 })], setState: { jelly: { p: jp, fold, pulse: 1 - fold }, floor: true }, post: { focusY: 0.48, focusW: 0.12 } }; }],
  // B5: blob -> polyp colony sprouts; Mote's jaw drops
  [17.2, 20.0, (lt, d, T) => { const k = lt / d; return { cam: cam(k, [-4.2, -7.0, 4.4], [-4.0, -6.9, 4.0], [-1.2, -6.9, -0.8], [-1.0, -6.8, -1.0], 36), actors: [M(T, { pose: 'jaw', p: [-3.0, -8, 1.0], mouth: k > 0.3 ? 'jaw' : 'o', look: [0.8, -0.6], eyeScale: 1.2, brow: 1, k: 'j', res: 4 })], setState: { jelly: { p: [0, -6.2, -3], fold: 1 - clamp(k * 3) }, polyp: clamp((k - 0.2) / 0.7), floor: true }, post: { focusY: 0.5, focusW: 0.1 } }; }],
  // B6: cell-diagram cutaway (2D, in riso inks over the colony)
  [20.0, 23.4, (lt, d, T) => ({ cam: { p: [0, -5.6, 4.6], l: [0, -6, -1], fov: 36 }, actors: [], setState: { polyp: 1, floor: true }, post: { tilt: 2 }, ui: 'cells' })],
  // B7: baby jellies bud off and swim up (the loop motif)
  [23.4, 29.2, (lt, d, T) => { const k = lt / d; return { cam: cam(k, [2.6, -6.4, 6.0], [1.2, -2.2, 6.4], [0, -5.6, -2], [0, -2.0, -2], 38, 'sine'), actors: [M(T, { pose: 'idle', p: [-3.0, -8, 1.0], mouth: 'grin', look: [0.4, -0.9], k: 'b' })], setState: { polyp: 1, buds: k * 1.25, floor: true }, post: { focusY: 0.5, focusW: 0.16 }, ui: 'loop' }; }],
  // B8: a fish shadow looms; Mote ducks
  [29.2, 32.2, (lt, d, T) => { const k = lt / d; return { cam: cam(k, [-2.4, -7.35, 3.4], [-2.5, -7.4, 3.1], [-3.0, -7.55, 1.0], [-3.0, -7.55, 1.0], 34), actors: [M(T, { pose: k > 0.25 ? 'duck' : 'idle', p: [-3.0, -8, 1.0], mouth: k > 0.25 ? 'flat' : 'o', look: [0.2, -0.9], k: 'd', res: 4 })], setState: { polyp: 1, floor: true, fish: 0.15 + 0.7 * k }, post: { focusY: 0.55, focusW: 0.12 }, ui: 'dark' }; }],
  // B9: notebook: "AGE: can't touch it"
  [32.2, 35.4, (lt, d, T) => ({ cam: cam(lt / d, [-2.7, -7.45, 2.8], [-2.75, -7.47, 2.5], [-3.0, -7.62, 1.0], [-3.0, -7.62, 1.0], 30), actors: [M(T, { pose: 'write', p: [-3.0, -8, 1.0], mouth: 'smile', look: [0.5, 0.6], k: 'w', res: 5 })], setState: { polyp: 1, floor: true, buds: 1.2 }, post: { focusY: 0.52, focusW: 0.12 }, ui: 'notebook' })],
  // B10: end card (NEXT LOG) over Mote waving on the speck, jelly behind
  [35.4, 42.0, (lt, d, T) => { const sp = [0, 0.25 + Math.sin(T) * 0.05, 1.6]; return { cam: cam(lt / d, [0.3, 0.9, 4.4], [0.2, 0.85, 4.1], [0, 0.6, 0], [0, 0.6, 0], 32), actors: [M(T, { pose: 'wave', p: [sp[0], sp[1] + 0.05, sp[2] + 0.28], wind: 0.4, mouth: 'grin', look: [0, 0] })], setState: { speck: { p: sp }, jelly: { p: [1.6, 2.4, -6], scale: 0.9 } }, post: { focusY: 0.35, focusW: 0.14 } }; }],
];
// ---------------------------------------------------------------- 2D beat overlays (riso inks)
const s_ = (W) => W / 1080;
function gauge(ctx, W, H, T, t0) { const u = T - t0, s = s_(W); const a = clamp(u / 0.2); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; const x = W * 0.68, y = H * 0.36;
  misprint(ctx, T, (c) => { ctx.strokeStyle = c || INK.navy; ctx.lineWidth = 7 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 90 * s, y + 280 * s); ctx.lineTo(x - 90 * s, y - 40 * s); ctx.quadraticCurveTo(x - 90 * s, y - 150 * s, x, y - 150 * s); ctx.quadraticCurveTo(x + 90 * s, y - 150 * s, x + 90 * s, y - 40 * s); ctx.lineTo(x + 90 * s, y + 280 * s); ctx.stroke();
    if (!c) { ctx.fillStyle = INK.paper; ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.roundRect(x - 62 * s, y - 120 * s, 124 * s, 140 * s, 40 * s); if (!c) { ctx.fillStyle = INK.pink; ctx.globalAlpha = a * 0.55; ctx.fill(); ctx.globalAlpha = a; } ctx.stroke(); }, 4 * s);
  const k = clamp((u - 0.4) / 0.4); ctx.strokeStyle = INK.navy; ctx.lineWidth = 5 * s; ctx.setLineDash([12 * s, 10 * s]); ctx.beginPath(); ctx.moveTo(x - 62 * s, y - 160 * s); ctx.lineTo(x - 62 * s, y - 190 * s); ctx.moveTo(x + 62 * s, y - 160 * s); ctx.lineTo(x + 62 * s, y - 190 * s); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(x - 62 * s, y - 180 * s); ctx.lineTo(x - 62 * s + 124 * s * k, y - 180 * s); ctx.stroke();
  if (k > 0.6) { ctx.font = `${70 * s}px Lilita`; ctx.textAlign = 'center'; ctx.fillStyle = INK.navy; ctx.fillText('~4.5 mm', x, y - 215 * s); ctx.font = `${34 * s}px Lbl`; ctx.fillStyle = INK.teal; ctx.fillText('PINKY NAIL', x, y + 330 * s); } ctx.restore(); }
const ICONS = { old: (c, z) => { c.strokeStyle = INK.navy; c.lineWidth = z * 0.06; c.beginPath(); c.moveTo(-z * 0.22, -z * 0.32); c.lineTo(z * 0.22, -z * 0.32); c.lineTo(-z * 0.22, z * 0.32); c.lineTo(z * 0.22, z * 0.32); c.closePath(); c.fillStyle = INK.yellow; c.fill(); c.stroke(); },
  hurt: (c, z) => { c.save(); c.rotate(-0.6); c.fillStyle = INK.pink; c.strokeStyle = INK.navy; c.lineWidth = z * 0.05; c.beginPath(); c.roundRect(-z * 0.36, -z * 0.12, z * 0.72, z * 0.24, z * 0.1); c.fill(); c.stroke(); c.fillStyle = INK.paper; c.fillRect(-z * 0.1, -z * 0.1, z * 0.2, z * 0.2); c.restore(); },
  hungry: (c, z) => { c.fillStyle = INK.teal; c.strokeStyle = INK.navy; c.lineWidth = z * 0.05; c.beginPath(); c.arc(0, -z * 0.04, z * 0.3, 0, Math.PI); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-z * 0.12, -z * 0.18); c.lineTo(-z * 0.12, -z * 0.36); c.moveTo(z * 0.12, -z * 0.18); c.lineTo(z * 0.12, -z * 0.36); c.stroke(); } };
function icons(ctx, W, H, T) { const s = s_(W); const t1 = wordT(/^old/i, 9.8), t2 = wordT(/^hurt/i, 9.8), t3 = wordT(/^starving/i, 9.8), td = wordT(/^die/i, 9.8);
  [[t1, 'old', 'OLD AGE'], [t2, 'hurt', 'INJURY'], [t3, 'hungry', 'STARVING']].forEach(([t0, k, lab], i) => iconCard(ctx, W * (0.24 + i * 0.26), H * 0.47, 220 * s, T, t0 - 0.1, ICONS[k], lab));
  const u = T - td; if (u > -0.05) { const sc = 1.8 - 0.8 * clamp((u + 0.05) / 0.14); ctx.save(); ctx.translate(W / 2, H * 0.47); ctx.rotate(-0.15); ctx.scale(sc, sc); ctx.globalAlpha = clamp((u + 0.05) * 8);
    ctx.strokeStyle = ctx.fillStyle = INK.pink; ctx.lineWidth = 12 * s; ctx.strokeRect(-330 * s, -80 * s, 660 * s, 160 * s); ctx.font = `${118 * s}px Lilita`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText("DOESN'T DIE", 0, 8 * s); ctx.restore(); } }
function cells(ctx, W, H, T, t0) { const u = T - t0, s = s_(W); const a = clamp(u / 0.25) * (1 - clamp((T - 23.2) / 0.2)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = INK.paper; ctx.beginPath(); ctx.arc(W / 2, H * 0.44, W * 0.42, 0, 7); ctx.fill(); ctx.strokeStyle = INK.navy; ctx.lineWidth = 10 * s; ctx.stroke(); ctx.clip();
  const cols = [INK.pink, INK.teal, INK.yellow]; const shapes = ['round', 'long', 'star'];
  for (let i = 0; i < 26; i++) { const gx = (i % 6) - 2.5, gy = Math.floor(i / 6) - 2; const x = W / 2 + gx * 150 * s + (gy % 2) * 75 * s, y = H * 0.44 + gy * 150 * s; const ph = clamp((u - 0.4 - hash(i, 5) * 1.6) / 0.35); const from = i % 3, to = (i + 1) % 3; const sh = ph > 0.5 ? shapes[to] : shapes[from];
    ctx.fillStyle = ph > 0.5 ? cols[to] : cols[from]; ctx.strokeStyle = INK.navy; ctx.lineWidth = 5 * s; const r = 58 * s * (1 - 0.35 * Math.sin(ph * Math.PI)); ctx.beginPath();
    if (sh === 'round') ctx.arc(x, y, r, 0, 7); else if (sh === 'long') ctx.ellipse(x, y, r * 1.25, r * 0.55, 0.5, 0, 7); else { for (let k = 0; k < 10; k++) { const ang = k / 10 * Math.PI * 2, rr = k % 2 ? r * 0.55 : r; ctx.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); } ctx.closePath(); }
    ctx.fill(); ctx.stroke(); ctx.fillStyle = INK.navy; ctx.beginPath(); ctx.arc(x, y, 12 * s, 0, 7); ctx.fill(); }
  ctx.restore(); ctx.save(); ctx.globalAlpha = a; ctx.font = `${60 * s}px Lilita`; ctx.textAlign = 'center'; ctx.fillStyle = INK.navy; ctx.fillText('CELLS SWITCH JOBS', W / 2, H * 0.44 - W * 0.47); ctx.restore(); }
function loop(ctx, W, H, T, t0) { const u = T - t0, s = s_(W); const a = clamp(u / 0.3); if (a <= 0) return; const x = W * 0.5, y = H * 0.25, r = 150 * s; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(u * 1.6);
  misprint(ctx, T, (c) => { ctx.strokeStyle = c || INK.teal; ctx.lineWidth = 22 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, r, 0.3, Math.PI * 1.75); ctx.stroke(); const ex = Math.cos(Math.PI * 1.75) * r, ey = Math.sin(Math.PI * 1.75) * r; ctx.fillStyle = c || INK.teal; ctx.beginPath(); ctx.moveTo(ex + 36 * s, ey - 10 * s); ctx.lineTo(ex - 20 * s, ey - 40 * s); ctx.lineTo(ex - 10 * s, ey + 34 * s); ctx.closePath(); ctx.fill(); }, 4 * s);
  ctx.restore(); const n = Math.min(3, Math.floor(clamp((T - wordT(/^again/i, 25)) / 0.9 + 1, 0, 9))); if (T > wordT(/^again/i, 25) - 0.05) { ctx.save(); ctx.font = `${64 * s}px Lilita`; ctx.textAlign = 'center'; ctx.fillStyle = INK.navy; ctx.fillText('AGAIN ' + '& AGAIN '.repeat(Math.max(0, n - 1)), x, y + r + 90 * s); ctx.restore(); } }
function dark(ctx, W, H, T, t0) { const k = clamp((T - t0) / 1.0) * (1 - clamp((T - 32.0) / 0.2)); ctx.save(); ctx.globalAlpha = 0.35 * k; ctx.fillStyle = INK.navy; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function notebook(ctx, W, H, T, t0) { const u = T - t0 - 1.2, s = s_(W); if (u < 0) return; const k = 1 - Math.pow(1 - clamp(u / 0.35), 3); ctx.save(); ctx.translate(W / 2, H * (0.95 - 0.5 * k)); ctx.rotate(-0.05);
  ctx.fillStyle = INK.yellow; ctx.strokeStyle = INK.navy; ctx.lineWidth = 8 * s; ctx.beginPath(); ctx.roundRect(-420 * s, -300 * s, 840 * s, 600 * s, 30 * s); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK.paper; ctx.beginPath(); ctx.roundRect(-390 * s, -270 * s, 780 * s, 540 * s, 18 * s); ctx.fill();
  for (let i = 0; i < 7; i++) { ctx.strokeStyle = 'rgba(0,163,180,.5)'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(-370 * s, (-190 + i * 72) * s); ctx.lineTo(370 * s, (-190 + i * 72) * s); ctx.stroke(); }
  ctx.fillStyle = INK.navy; ctx.font = `${44 * s}px Lbl`; ctx.textAlign = 'left'; ctx.fillText('FIELD LOG #001 · Turritopsis', -360 * s, -205 * s);
  const txt = "AGE: can't touch it"; const n = Math.floor(clamp((u - 0.35) / 1.0) * txt.length); ctx.font = `${92 * s}px Lilita`; ctx.fillStyle = INK.pink; ctx.fillText(txt.slice(0, n), -350 * s, -40 * s);
  if (n >= txt.length) { ctx.strokeStyle = INK.navy; ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.moveTo(-350 * s, 0); ctx.quadraticCurveTo(0, 30 * s, 330 * s, -6 * s); ctx.stroke(); } ctx.font = `${44 * s}px Lbl`; ctx.fillStyle = INK.teal; ctx.fillText('(still gets eaten by fish)', -350 * s, 120 * s); ctx.restore(); }
// ---------------------------------------------------------------- main entry
export function frameAt(T) { resetUid(); let i = SHOTS.findIndex(s => T >= s[0] && T < s[1]); if (i < 0) i = SHOTS.length - 1; const [t0, t1, fn] = SHOTS[i]; const r = fn(T - t0, t1 - t0, T);
  return { set: 'ocean', cam: r.cam, actors: r.actors || [], setState: r.setState, glows: r.glows || [], post: r.post, overlay: (ctx, W, H) => {
    if (r.ui === 'dark') dark(ctx, W, H, T, t0); if (r.ui === 'gauge') gauge(ctx, W, H, T, t0); if (r.ui === 'icons') icons(ctx, W, H, T); if (r.ui === 'cells') cells(ctx, W, H, T, t0); if (r.ui === 'loop') loop(ctx, W, H, T, t0); if (r.ui === 'notebook') notebook(ctx, W, H, T, t0);
    stampTitle(ctx, W, H, T, { log: '001', title: 'THE JELLYFISH THAT NEVER DIES', t0: 0, hold: 2.5 });
    endCard(ctx, W, H, T, { t0: 35.8, next: 'The frog that freezes solid', log: '002' });
    if (T > 2.4) captions(ctx, W, H, T, WORDS, { y: r.ui === 'notebook' ? 0.86 : 0.72 });
  } }; }
