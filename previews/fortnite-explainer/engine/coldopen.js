// coldopen.js: hook v2 for the long-form (0 – 35 s). It keeps the narration and its timing and rebuilds the visuals:
// - Frame 1 is the island being torn into the black hole. No talking head for the first 21 s.
// - A cut every ~1.2–2 s.
// - Bold text punches land on the spoken words, with pop-in and shake.
// - A fake "game gone" screen (original UI).
// - Shocked faces in a crowd.
// - An island rebuild time-lapse.
// - A 1.2 s flash-forward tease: concert, giant, flipping island, mystery silhouette.
// - A ticking countdown, "DEC 5 · 2 PM ET", with a red pulse.
// - The island cracking, then the clock hand hitting 12.
// - The title sting.
// Word times are the Whisper timings of the final narration (audio/build/words_final.json).
import { clamp, hash } from './core.js';
import { expr, POSES } from './rig.js';
import { E, K } from './anim.js';

export const COLD_END = 35.0;
export function makeColdOpen({ A, act, camL, T }) {
  const fake = (actors = [], o = {}) => ({ id: 'COLD' + (o.k || ''), actors, props: o.props || [], fx: o.fx || [], narration: '', set: { id: o.set || 'island_day' }, camera: { framing: 'medium' }, _set: o.set || 'island_day' });
  const lerp = (a, b, e) => a.map((x, i) => x + (b[i] - x) * e);
  const shake = (c, amt, t) => { if (amt <= 0) return c; const j = (k) => Math.sin(t * (53 + k * 17) + k * 9) * amt; return { ...c, p: [c.p[0] + j(1) * 0.35, c.p[1] + j(2) * 0.3, c.p[2]], l: [c.l[0] + j(3) * 0.2, c.l[1] + j(4) * 0.2, c.l[2]], roll: (c.roll || 0) + j(5) * 0.012 }; };
  const decay = (t, t0, k = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * k));
  // ------------------------------------------------------------ 2D overlays
  const backOut = (u) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
  // segs: [[text, color], ...] on one line. o: { y (0..1), size (px at 1920 wide), rot (deg), t1 (out time) }
  function punch(ctx, W, H, t, t0, segs, o = {}) {
    const t1 = o.t1 ?? t0 + 1.2; if (t < t0 || t > t1 + 0.14) return; const u = t - t0, s = W / 1920;
    const pop = u < 0.2 ? 0.55 + 0.45 * backOut(clamp(u / 0.2)) : 1; const out = t > t1 ? clamp((t - t1) / 0.14) : 0;
    const sh = 16 * s * Math.exp(-u * 9); const dx = Math.sin(u * 95) * sh, dy = Math.cos(u * 77) * sh * 0.6;
    ctx.save(); ctx.globalAlpha = (u < 0.06 ? u / 0.06 : 1) * (1 - out); ctx.translate(W * (o.x ?? 0.5) + dx, H * (o.y ?? 0.5) + dy); ctx.rotate((o.rot ?? -3) * Math.PI / 180); ctx.scale(pop * (1 + out * 0.15), pop * (1 + out * 0.15));
    const fs = (o.size || 150) * s; ctx.font = `${fs}px Lilita`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const widths = segs.map(([tx]) => ctx.measureText(tx).width); const tw = widths.reduce((a, b) => a + b, 0); let x = -tw / 2;
    segs.forEach(([tx, col], i) => { ctx.lineWidth = fs * 0.2; ctx.strokeStyle = '#140A1A'; ctx.fillStyle = 'rgba(20,10,26,.55)'; ctx.fillText(tx, x + fs * 0.05, fs * 0.08); ctx.strokeText(tx, x, 0); ctx.fillStyle = col || '#FFFFFF'; ctx.fillText(tx, x, 0); x += widths[i]; });
    ctx.restore(); }
  function vignette(ctx, W, H, a, color = '0,0,0') { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.15, W / 2, H / 2, H * 0.9); g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(1, `rgba(${color},${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  // fake "game gone" status screen (original UI, generic)
  function gameGone(ctx, W, H, t, t0) { const s = W / 1920; ctx.save(); const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.12, W / 2, H / 2, H * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.96)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 4 * s) { ctx.fillStyle = 'rgba(255,255,255,.025)'; ctx.fillRect(0, y, W, 1.2 * s); }
    ctx.font = `${34 * s}px Lbl`; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillText('SERVER STATUS', 90 * s, 92 * s); ctx.fillStyle = Math.floor(t * 2) % 2 ? '#ff4a4a' : '#a02020'; ctx.beginPath(); ctx.arc(420 * s, 92 * s, 12 * s, 0, 7); ctx.fill(); ctx.fillStyle = '#ff6a6a'; ctx.fillText('OFFLINE', 446 * s, 92 * s);
    const hrs = clamp((t - 11.2) / 5.2) * 47.99; const hh = Math.floor(hrs), mm = Math.floor((hrs * 60) % 60), ss = Math.floor((hrs * 3600) % 60); ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = `${34 * s}px Lbl`; ctx.fillText('TIME OFFLINE', W - 90 * s, 92 * s);
    ctx.font = `${64 * s}px Lbl`; ctx.fillStyle = '#ffffff'; ctx.fillText(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, W - 90 * s, 160 * s);
    ctx.textAlign = 'center'; ctx.font = `${30 * s}px Lbl`; ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.3 * Math.sin(t * 4)})`; ctx.fillText('please stand by', W / 2, H - 110 * s); ctx.restore(); }
  // countdown clock: big face, ticking second hand, minute hand closing on 12, red pulse, date pill
  function clock(ctx, W, H, t, o) { const s = W / 1920, R = o.r * s, cx = W * o.x, cy = H * o.y; ctx.save(); const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 1.5);
    const rg = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * (1.5 + 0.15 * pulse)); rg.addColorStop(0, `rgba(255,40,40,${0.55 * (0.6 + 0.4 * pulse)})`); rg.addColorStop(1, 'rgba(255,40,40,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, R * 1.6, 0, 7); ctx.fill();
    ctx.fillStyle = '#140A1A'; ctx.beginPath(); ctx.arc(cx + 8 * s, cy + 12 * s, R * 1.04, 0, 7); ctx.fill(); ctx.fillStyle = '#FFF6E6'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.lineWidth = R * 0.07; ctx.strokeStyle = '#E0463A'; ctx.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, big = i % 5 === 0; ctx.strokeStyle = big ? '#140A1A' : 'rgba(20,10,26,.45)'; ctx.lineWidth = (big ? 0.035 : 0.012) * R; ctx.beginPath(); ctx.moveTo(cx + Math.sin(a) * R * (big ? 0.76 : 0.84), cy - Math.cos(a) * R * (big ? 0.76 : 0.84)); ctx.lineTo(cx + Math.sin(a) * R * 0.9, cy - Math.cos(a) * R * 0.9); ctx.stroke(); }
    const hand = (a, len, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w * R; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - Math.sin(a) * len * 0.15 * R, cy + Math.cos(a) * len * 0.15 * R); ctx.lineTo(cx + Math.sin(a) * len * R, cy - Math.cos(a) * len * R); ctx.stroke(); };
    hand(-0.06 * Math.PI * 2 * 0.6, 0.48, 0.07, '#140A1A');   // hour hand just shy of 12
    hand(o.min * Math.PI * 2, 0.74, 0.05, '#140A1A');
    const tick = Math.floor(t * 2) / 2, sub = t * 2 - Math.floor(t * 2); const sa = (tick * 6 + (sub < 0.12 ? -1.5 * Math.sin(sub / 0.12 * Math.PI) : 0)) / 60 * Math.PI * 2 * 5; hand(sa, 0.82, 0.018, '#E0463A');
    ctx.fillStyle = '#E0463A'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.06, 0, 7); ctx.fill();
    if (o.label && t >= o.labelT) { const u = t - o.labelT, pop = u < 0.2 ? 0.6 + 0.4 * backOut(clamp(u / 0.2)) : 1; ctx.save(); ctx.translate(cx, cy + R * 1.32); ctx.scale(pop, pop); ctx.font = `${74 * s}px Lilita`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(o.label).width + 70 * s;
      ctx.fillStyle = `rgba(224,40,40,${0.85 + 0.15 * pulse})`; ctx.beginPath(); ctx.roundRect(-w / 2, -54 * s, w, 108 * s, 22 * s); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(o.label, 0, 4 * s); ctx.restore(); }
    ctx.restore(); }
  function flashW(ctx, W, H, a, c = '#ffffff') { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  function glitch(ctx, W, H, t, amt) { if (amt <= 0.02) return; const n = 7; for (let i = 0; i < n; i++) { const y = hash(Math.floor(t * 30), i) * H, h = (10 + hash(i, Math.floor(t * 30) + 3) * 50) * H / 1080, dx = (hash(i, Math.floor(t * 30) + 7) - 0.5) * 120 * amt * W / 1920; ctx.drawImage(ctx.canvas, 0, y, W, h, dx, y, W, h); } }
  function sting(ctx, W, H, t) { const s = W / 1920; const a = clamp((t - 32.4) / 0.15) * (1 - clamp((t - 34.75) / 0.25)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, H); g.addColorStop(0, 'rgba(10,4,20,.35)'); g.addColorStop(1, 'rgba(10,4,20,.85)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { const an = hash(i, 201) * Math.PI * 2, r0 = (((t * 1.6 + hash(i, 202)) % 1)) * W * 0.9; ctx.strokeStyle = `rgba(255,${200 + 55 * hash(i, 203) | 0},150,${0.35 * a})`; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(an) * r0, H / 2 + Math.sin(an) * r0); ctx.lineTo(W / 2 + Math.cos(an) * (r0 + 180 * s), H / 2 + Math.sin(an) * (r0 + 180 * s)); ctx.stroke(); }
    ctx.restore(); const zoom = 1 + 0.6 * E.in3(clamp((t - 34.6) / 0.4));
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
    punch(ctx, W, H, t, 32.62, [['the ', '#FFFFFF'], ['ENTIRE', '#FFD93A'], [' history of', '#FFFFFF']], { y: 0.3, size: 104, rot: -2, t1: 34.85 });
    punch(ctx, W, H, t, 32.92, [['FORTNITE', '#FFD93A']], { y: 0.5, size: 270, rot: -3, t1: 34.85 });
    punch(ctx, W, H, t, 33.3, [['(before it ends)', '#FFFFFF']], { y: 0.71, size: 110, rot: -2, t1: 34.85 });
    ctx.restore(); flashW(ctx, W, H, K(t, [[34.7, 0], [34.95, 0.9], [35.0, 0.9]])); }
  // ------------------------------------------------------------ shots
  const faces = (lt, d, A0, v, V) => { const ns = v ? ['recruitB', 'banana', 'recruitA'] : ['recruitA', 'knight', 'recruitB', 'banana', 'recruitA']; const sx = V ? 0.6 : 1;
    const acts = ns.map((n, i) => { const late = clamp((lt - 0.08 - i * 0.07) / 0.12); const st = act(n, i, fake([{ id: n }], { k: 'f' + v }), lt, d, A0, { look: [(i - (ns.length - 1) / 2) * -0.15, -0.25] });
      return A('fc' + v + i, n, { ...st, face: expr(late > 0.5 ? 'shock' : 'neutral', { mouth: late > 0.5 ? (i % 2 ? 'wide_open' : 'round_o') : 'closed' }), arms: late > 0.5 ? (i % 2 ? POSES.hands_up_shock : POSES.hand_to_chin || POSES.hands_up_shock) : POSES.idle },
        { x: ((i - (ns.length - 1) / 2) * (v ? 1.5 : 1.25) + (i % 2 ? 0.1 : -0.1)) * sx, z: 5 + (i % 2) * 0.6 - (v ? 0 : 0.4), y: 0, res: v ? 3 : 2.4 }); });
    const k = lt / d; const c = v ? camL(k, [0.8, 1.7, 9.6], [0.5, 1.68, 9.0], [0, 1.65, 5], [0, 1.65, 5], 30) : camL(k, [-0.6, 1.6, 11], [-0.3, 1.6, 10.2], [0, 1.45, 5], [0, 1.5, 5], 34);
    return { set: 'studio', cam: c, actors: acts, dof: 6, glows: [{ p: [0, 1.6, 8.6], color: '#9a6aff', size: 9, opacity: 0.35 + 0.15 * Math.sin((A0 + lt) * 13) }], flash: ['#6a3ad8', 0.1 + 0.06 * Math.sin((A0 + lt) * 17)] }; };
  const ripShot = (lt, d, A0, o) => { const k = lt / d; const rk = o.k0 + (o.k1 - o.k0) * k; const cam = camL(k, o.c0, o.c1, o.l0, o.l1, o.fov || 40, 'sine');
    const bus = o.bus ? { p: lerp(o.bus[0], o.bus[1], E.in2(k)), r: [(A0 + lt) * 1.3, (A0 + lt) * 2.2, (A0 + lt) * 0.9], s: o.busS || 1 } : null;
    return { set: 'blackhole', cam: shake(cam, o.shake || 0.15, A0 + lt), actors: [], setState: { rip: { k: rk, p0: o.p0 || [0, 2, 8] }, bus, fly: o.fly ? { cam: cam.p } : null, hum: o.hum } }; };
  const S = [
    [0.0, 1.7, (lt, d, A0) => ripShot(lt, d, A0, { k0: 0.12, k1: 0.32, c0: [0, 3, 24], c1: [1.2, 3.6, 19], l0: [0, 2.5, -8], l1: [0, 3, -12], bus: [[-9, 9, 12], [-4, 6, 0]], fly: true, shake: 0.25 })],
    [1.7, 3.45, (lt, d, A0) => ripShot(lt, d, A0, { k0: 0.36, k1: 0.6, c0: [-34, 12, 10], c1: [-29, 10, 3], l0: [0, 3, -12], l1: [0, 3.5, -16], bus: [[-2, 6, -4], [-1, 5, -18]], busS: 1, fov: 44, shake: 0.1 })],
    [3.45, 5.65, (lt, d, A0) => ripShot(lt, d, A0, { k0: 0.7, k1: 1.0, c0: [0.5, 4.6, 6], c1: [0, 4.3, -4], l0: [0, 4, -30], l1: [0, 4, -30], fov: 38, hum: 0.6, shake: 0.08 + 0.5 * decay(A0 + lt, 4.45, 6) })],
    [5.65, 7.0, (lt, d, A0) => { const r = T.blackhole(fake([{ id: 'llama', face: 'shock' }], { set: 'black_hole' }), lt, d, A0, false, 11); r.cam = shake(r.cam, 0.4 * decay(A0 + lt, 5.86, 6), A0 + lt); return r; }],
    [7.0, 8.45, (lt, d, A0) => { const k = lt / d; const c = camL(k, [-40, 46, 40], [-34, 40, 30], [0, 0, 0], [0, 2, 0], 44, 'sine'); return { set: 'islandDusk', cam: shake(c, 0.25 + 0.3 * k, A0 + lt), actors: [], setState: { flip: -0.38 * E.in2(k), crack: 0.6 + 0.4 * k, rift: 1, bus: { p: [8 - k * 6, 30 + k * 16, -6], ry: k * 3 } }, flash: ['#4a1a8a', 0.12 + 0.1 * k] }; }],
    [8.45, 9.75, (lt, d, A0) => ripShot(lt, d, A0, { k0: 0.3, k1: 0.55, p0: [0, 0, 14], c0: [2, 10, 34], c1: [1, 8.5, 27], l0: [0, 3, -20], l1: [0, 3.5, -24], bus: [[6, 10, 16], [2, 6, -10]], fly: true, fov: 42, shake: 0.12 })],
    [9.75, 11.2, (lt, d, A0, V) => faces(lt, d, A0, 0, V)],
    [11.2, 12.75, (lt, d, A0) => { const k = lt / d; return { set: 'blackhole', cam: camL(k, [0, 4, 96], [0, 4, 88], [0, 4, -30], [0, 4, -30], 30), actors: [], setState: { hum: 1 }, ui: 'gone' }; }],
    [12.75, 14.1, (lt, d, A0, V) => faces(lt, d, A0, 1, V)],
    [14.1, 15.55, (lt, d, A0) => { const k = lt / d; return { set: 'blackhole', cam: shake(camL(k, [1.2, 5, 8], [0.4, 4.6, 4], [0, 4, -30], [0, 4, -30], 36), 0.05, A0 + lt), actors: [], setState: { hum: 1 } }; }],
    [15.55, 16.55, (lt, d, A0) => { const k = lt / d; return { set: 'blackhole', cam: camL(k, [0, 4, 70], [0, 4, 58], [0, 4, -30], [0, 4, -30], 30), actors: [], setState: { hum: 1 }, ui: 'gone' }; }],
    [16.55, 18.0, (lt, d, A0) => { const k = lt / d; const a = 0.6 + k * 0.5; return { set: 'islandDay', cam: { p: [Math.sin(a) * 70, 52 - k * 6, Math.cos(a) * 70], l: [0, 0, 0], fov: 42 }, actors: [], setState: { build: E.io(k) * 1.05 } }; }],
    [18.0, 19.0, (lt, d, A0) => T.aerial(fake([], { props: ['flying_bus', 'glider'] }), lt + 0.6, d + 0.6, A0, false, 5)],
    [19.0, 19.8, (lt, d, A0) => { const r = T.aerial(fake([], { set: 'island_dusk', fx: ['rift_crack'] }), lt + 1.2, d + 1.2, A0, false, 8); r.setState.rift = 1; return r; }],
    // flash-forward tease: 4 x 0.3 s
    [19.8, 20.1, (lt, d, A0) => T.concert(fake([{ id: 'dj' }], { set: 'concert_stage' }), lt + 1.5, 3, A0, false, 13)],
    [20.1, 20.4, (lt, d, A0) => T.space(fake([{ id: 'giant_silhouette' }], { set: 'cosmos' }), lt + 1.0, 3, A0, false, 17)],
    [20.4, 20.7, (lt, d, A0) => { const k = lt / d; return { set: 'islandDay', cam: { p: [-60, 30, 50], l: [0, 8, 0], fov: 40 }, actors: [], setState: { flip: -Math.PI * (0.25 + 0.5 * k) } }; }],
    [20.7, 21.0, (lt, d, A0) => { const st = act('agent', 0, fake([{ id: 'agents', face: 'half_lidded_dry', pose: 'folded_arms' }], { k: 'x' }), lt, d, A0, { look: [0, 0] }); return { set: 'islandDusk', cam: { p: [0, 1.4, 7.6 - lt], l: [0, 1.7, 0], fov: 30 }, actors: [A('cx', 'agent', { ...st, arms: POSES.folded_arms || st.arms }, { x: 0, z: 0, res: 2.4, tint: '#0e0a14' })], glows: [{ p: [0, 1.8, -1.2], color: '#ff6a40', size: 7, opacity: 0.7 }, { p: [0, 1.45, 0.3], color: '#ffd8a0', size: 0.9, opacity: 0.9 }], setState: { rift: 1 } }; }],
    [21.0, 22.45, (lt, d, A0) => { const r = T.studio(fake([{ id: 'host', face: 'warm_smile', pose: 'explain_one_hand' }], { set: 'office_studio' }), lt, d, A0, false, 6); return r; }],
    [22.45, 24.3, (lt, d, A0) => { const k = lt / d; return { set: 'islandDusk', cam: camL(k, [20, 14, 30], [16, 12, 26], [0, 4, 0], [0, 4, 0], 40), actors: [], dof: 7, setState: { rift: 1 }, ui: 'clock', clock: { x: 0.5, y: 0.42, r: 250 + 20 * k, min: -0.035 + 0.01 * k, label: 'DEC 5 · 2 PM ET', labelT: 23.4 } }; }],
    [24.3, 25.7, (lt, d, A0) => { const r = T.aerial(fake([], { set: 'island_dusk', fx: ['rift_crack'] }), lt, d, A0, false, 21); r.setState = { ...r.setState, rift: 1, storm: { r: 60 - 20 * (lt / d), c: [0, 0], wind: 0.5 } }; return r; }],
    [25.7, 27.75, (lt, d, A0) => { const k = lt / d; return { set: 'islandDusk', cam: camL(k, [-14, 10, 24], [-12, 9, 20], [0, 4, 0], [0, 4, 0], 40), actors: [], dof: 7, setState: { rift: 1, crack: 0.2 * k }, ui: 'clock', clock: { x: 0.3, y: 0.46, r: 300, min: -0.02 + 0.008 * k, label: 'DEC 5 · 2 PM ET', labelT: 0 } }; }],
    [27.75, 29.55, (lt, d, A0) => { const k = lt / d; const c = camL(k, [30, 30, 40], [22, 22, 30], [0, 0, 0], [0, 1, 0], 42, 'sine'); return { set: 'islandDusk', cam: shake(c, 0.1 + 0.5 * k, A0 + lt), actors: [], setState: { crack: 0.15 + 0.85 * k, rift: 1 }, flash: ['#ff6a20', 0.06 + 0.1 * k] }; }],
    [29.55, 30.55, (lt, d, A0) => { const t = A0 + lt; const hit = t >= 29.64; return { set: 'islandDusk', cam: shake({ p: [0, 6, 20], l: [0, 4, 0], fov: 40 }, hit ? 0.9 * decay(t, 29.64, 5) : 0, t), actors: [], dof: 9, setState: { crack: 1, rift: 1 }, ui: 'clock', clock: { x: 0.5, y: 0.48, r: 360, min: hit ? 0 : -0.006, label: 'DEC 5 · 2 PM ET', labelT: 0 } }; }],
    [30.55, 32.4, (lt, d, A0) => { const k = lt / d; return { set: 'islandDusk', cam: camL(k, [-6, 34, 46], [-2, 36, 26], [0, 30, -6], [2, 34, -20], 40, 'io'), actors: [], setState: { crack: 1, rift: 1, bus: { p: [k * 6 - 3, 34 + Math.sin(lt) * 0.5, 8 - k * 26], ry: Math.PI / 2 } } }; }],
    [32.4, 35.0, (lt, d, A0) => { const k = lt / d; const e = E.in2(k); return { set: 'blackhole', cam: { p: [0, 4, 46 - 34 * e], l: [0, 4, -30], fov: 40 + 40 * e, roll: e * 0.8 }, actors: [], setState: { hum: 0.6 } }; }],
  ];
  function frame(t, V) { let i = S.findIndex(s => t >= s[0] && t < s[1]); if (i < 0) i = S.length - 1; const [t0, t1, fn] = S[i]; const lt = t - t0, d = t1 - t0; const r = fn(lt, d, t0, V);
    const cutFlash = i > 0 && lt < 0.05 && (t0 >= 19.8 && t0 <= 20.7) ? 0.85 : 0;
    return { ...r, glows: r.glows || [], overlay: (ctx, W, H) => {
      if (r.ui === 'gone') gameGone(ctx, W, H, t, t0);
      if (r.ui === 'clock') { vignette(ctx, W, H, 0.55, '20,4,10'); clock(ctx, W, H, t, r.clock); }
      // text punches on the words
      punch(ctx, W, H, t, 4.45, [['fortnite ', '#FFFFFF'], ['deleted', '#FFD93A'], [' itself', '#FFFFFF']], { y: 0.72, size: 150, t1: 5.62 });
      punch(ctx, W, H, t, 5.84, [['2019', '#FFD93A']], { y: 0.5, size: 330, rot: -4, t1: 6.95 });
      punch(ctx, W, H, t, 10.6, [['millions ', '#FFFFFF'], ['watching', '#FFD93A']], { y: 0.8, size: 140, t1: 11.55 });
      punch(ctx, W, H, t, 12.06, [['2 DAYS.', '#FFD93A']], { y: 0.36, size: 190, rot: -4, t1: 14.05 });
      punch(ctx, W, H, t, 13.25, [['NO GAME.', '#FFFFFF']], { y: 0.6, size: 190, rot: 3, t1: 14.05 });
      punch(ctx, W, H, t, 26.37, [['OUT OF TIME', '#FFD93A']], { x: 0.66, y: 0.42, size: 170, rot: -4, t1: 27.7 });
      if (t >= 29.64 && t < 30.55) flashW(ctx, W, H, 0.85 * decay(t, 29.64, 6), '#ff3a2a');
      if (t >= 32.4) sting(ctx, W, H, t);
      // flashes at the big cuts
      flashW(ctx, W, H, K(t, [[0, 0.0]]) + (t >= 16.55 && t < 17.1 ? 1 - (t - 16.55) / 0.55 : 0) + cutFlash);
      if (t >= 19.8 && t < 21.0) glitch(ctx, W, H, t, 0.7);
      if (t >= 16.2 && t < 16.55) glitch(ctx, W, H, t, (t - 16.2) / 0.35);
    } }; }
  return { frame };
}
