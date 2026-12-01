// 5. 16-bit pixel-art game — everything is drawn into a 180x320 buffer and blown up 6x with nearest-neighbour.
// The guy is drawn by the shared rig at 1/6 size into a sprite layer, then hard-thresholded, snapped to a 16-colour
// palette and given a 1-px dark outline (so he reads like a hand-pixelled sprite). Limited animation: poses update at
// 8 fps (sprite frames) while position moves every frame, like a game. Parallax: the camera tracks the runner and four
// background layers scroll at different speeds. Game UI: HP bar that drains on impact, "K.O.!" star burst,
// a typewriter dialogue box for "...I'M OKAY".
import { pose, fk, peel, T, guy, dizzyStars, bananaPeel, star, CAM, prog, E, clamp, rng, lerp } from '../draw2d.js';
const W = 180, H = 320, K = 6;
const PAL = ['#1a1c2c', '#f4f4f4', '#ffcd9a', '#d9925f', '#e43b44', '#a22633', '#3a5fcd', '#253a8e', '#5d3a1a', '#feae34', '#7a1e2e', '#8b9bb4', '#f77b8a', '#ffe762', '#38b764', '#3e2731'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
export default {
  id: '5-pixel-sprite', name: '16-bit pixel sprite', fps: 24,
  setup(cv) {
    const out = cv.getContext('2d'); out.imageSmoothingEnabled = false;
    const lo = document.createElement('canvas'); lo.width = W; lo.height = H; const g = lo.getContext('2d');
    const sp = document.createElement('canvas'); sp.width = W; sp.height = H; const s = sp.getContext('2d', { willReadFrequently: true });
    const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const OPT = { mode: 'flat', ink: '#1a1c2c', lw: 0, skin: '#ffcd9a', shirt: '#e43b44', pants: '#3a5fcd', sock: '#ffcd9a', shoe: '#f4f4f4', hair: '#5d3a1a', back: c => c === '#e43b44' ? '#a22633' : c === '#3a5fcd' ? '#253a8e' : c === '#ffcd9a' ? '#d9925f' : c,
      face: { ink: '#1a1c2c', white: '#f4f4f4', pupil: '#1a1c2c', skin: '#ffcd9a', lid: '#d9925f', lw: 9, mouthFill: '#7a1e2e', visemes: true } };
    function quantize() {
      const im = s.getImageData(0, 0, W, H), d = im.data, solid = new Uint8Array(W * H);
      for (let i = 0; i < W * H; i++) { const a = d[i * 4 + 3]; if (a < 110) { d[i * 4 + 3] = 0; continue; } solid[i] = 1;
        let best = 0, bd = 1e9; for (let k = 0; k < PAL.length; k++) { const p = PAL[k], dr = d[i * 4] - p[0], dg = d[i * 4 + 1] - p[1], db = d[i * 4 + 2] - p[2], dd = dr * dr * 2 + dg * dg * 3 + db * db; if (dd < bd) { bd = dd; best = k; } }
        d[i * 4] = PAL[best][0]; d[i * 4 + 1] = PAL[best][1]; d[i * 4 + 2] = PAL[best][2]; d[i * 4 + 3] = 255; }
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (solid[i]) continue;
        if (solid[i - 1] || solid[i + 1] || solid[i - W] || solid[i + W]) { d[i * 4] = 26; d[i * 4 + 1] = 28; d[i * 4 + 2] = 44; d[i * 4 + 3] = 255; } }
      s.putImageData(im, 0, 0);
    }
    const ridge = (cam, f, base, amp, freq, col, seed) => { const r = rng(seed); const ph = r() * 10; for (let x = 0; x < W; x++) { const wx = x + Math.round(cam * f); const h = base - Math.round(amp * (0.6 * Math.abs(Math.sin(wx * freq + ph)) + 0.4 * Math.abs(Math.sin(wx * freq * 2.7 + ph * 2)))); px(x, h, 1, H - h, col); } };
    return { render(t) {
      const tq = Math.floor(t * 8) / 8;                          // sprite frames at 8 fps
      const Pm = pose(t), P = pose(tq); P.x = Pm.x; P.y = Pm.y; P.rot = Pm.rot; P.mouthOpen = Pm.mouthOpen; P.mouthRound = Pm.mouthRound; P.mouthWide = Pm.mouthWide;
      const cam = t < T.slip ? lerp(-300, 0, prog(t, 0, T.slip)) : 0;      // camera follows the runner, then locks
      const shake = Math.round(CAM(t).shake / K);
      // ---- background (parallax)
      const bands = ['#3b5dc9', '#41a6f6', '#73eff7'];
      g.clearRect(0, 0, W, H);
      for (let y = 0; y < 190; y++) { const k = y / 190 * 2.99, i = Math.floor(k), f = k - i; px(0, y, W, 1, bands[i]);
        if (i < 2 && f > 0.6) for (let x = (y % 2); x < W; x += (f > 0.8 ? 1 : 2)) px(x, y, 1, 1, bands[i + 1]); }
      px(0, 190, W, H - 190, '#73eff7');
      for (const [cx, cy] of [[30, 40], [120, 62], [230, 30]]) { const x = ((cx - cam * 0.08 / K) % 260 + 260) % 260 - 40; px(x, cy, 26, 6, '#f4f4f4'); px(x + 5, cy - 4, 14, 4, '#f4f4f4'); px(x, cy + 6, 26, 2, '#94b0c2'); }
      ridge(cam / K, 0.2, 200, 40, 0.07, '#566c86', 3); ridge(cam / K, 0.2, 202, 6, 0.3, '#94b0c2', 3);
      ridge(cam / K, 0.45, 222, 22, 0.05, '#257179', 5);
      ridge(cam / K, 0.7, 236, 12, 0.09, '#38b764', 7);
      const gx = Math.round(cam / K); const GY = Math.round(1460 / K);
      for (let x = 0; x < W; x++) { const wx = x + gx; px(x, GY, 1, 2, '#a7f070'); px(x, GY + 2, 1, 1, '#38b764'); px(x, GY + 3, 1, H - GY - 3, ((Math.floor((GY + 3) / 1)) && ((wx % 16 === 0) || (wx + 8) % 16 === 0) ? '#5d275d' : '#b86f50')); }
      for (let y = GY + 3; y < H; y++) if ((y - GY - 3) % 8 === 0) px(0, y, W, 1, '#5d275d');
      for (let y = GY + 3; y < H; y += 8) for (let x = 0; x < W; x++) { const wx = x + gx + (Math.floor(y / 8) % 2) * 8; if (wx % 16 !== 0) continue; px(x, y, 1, 8, '#5d275d'); }
      // ---- sprite layer (guy, peel, stars, K.O.)
      s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, W, H); s.save(); s.scale(1 / K, 1 / K); s.translate(-cam, 0);
      bananaPeel(s, peel(t), { lw: 0, fill: '#feae34', inner: '#ffe762', stem: '#5d3a1a', s: 1.3 });
      const F = fk(P); guy(s, t, P, F, OPT);
      dizzyStars(s, F, P, t, { r: 34, draw: (gg, x, y, r, a) => { star(gg, x, y, r, a); gg.fillStyle = '#ffe762'; gg.fill(); } });
      s.restore();
      const ka = t - T.land;
      if (ka > 0.05 && ka < 1.1) { const k = E.back(clamp(ka / 0.2)); s.save(); s.translate(W / 2, 110); s.scale(k, k); star(s, 0, 0, 40, 0.2); s.fillStyle = '#e43b44'; s.fill(); star(s, 0, 0, 27, 0.2); s.fillStyle = '#feae34'; s.fill();
        s.font = '900 22px "DejaVu Sans Mono", monospace'; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillStyle = '#f4f4f4'; s.fillText('K.O.!', 0, 1); s.restore(); }
      quantize();
      // dust: chunky pixel puffs
      for (const [x, t0, sz] of [[560, T.slip, 1], [700, T.land, 2], [640, T.flop + 0.2, 1]]) { const a = t - t0; if (a < 0 || a > 0.5) continue; const fr = Math.floor(a * 12);
        for (const d of [-1, 1]) { const cx = x / K + d * (4 + fr * 3 * sz), r = Math.max(1, 3 * sz - fr); px(cx - r, GY - r * 2, r * 2, r * 2, '#f4f4f4'); px(cx - r, GY - 1, r * 2, 1, '#94b0c2'); } }
      g.drawImage(sp, 0, 0);
      // ---- UI: HP bar + dialogue box
      const hp = t < T.land ? 10 : t < T.land + 0.4 ? Math.max(1, Math.round(10 - (t - T.land) * 25)) : 1;
      px(6, 8, 52, 9, '#1a1c2c'); g.font = '700 7px "DejaVu Sans Mono", monospace'; g.fillStyle = '#f4f4f4'; g.fillText('HP', 8, 15);
      for (let i = 0; i < 10; i++) px(20 + i * 3.6, 10, 3, 5, i < hp ? (hp < 3 ? '#e43b44' : '#38b764') : '#333c57');
      if (t > T.talk - 0.15) { const txt = '...I\'M OKAY', n = Math.floor(clamp((t - T.talk) / 1.15) * txt.length);
        px(8, 262, W - 16, 40, '#1a1c2c'); px(9, 263, W - 18, 38, '#f4f4f4'); px(10, 264, W - 20, 36, '#1a1c2c');
        g.font = '700 12px "DejaVu Sans Mono", monospace'; g.fillStyle = '#f4f4f4'; g.textBaseline = 'alphabetic'; g.fillText(txt.slice(0, n), 16, 287);
        if (Math.floor(t * 4) % 2 === 0 && n === txt.length) px(W - 20, 292, 5, 3, '#feae34'); }
      out.imageSmoothingEnabled = false; out.setTransform(1, 0, 0, 1, 0, 0); out.drawImage(lo, shake * K, 0, W * K, H * K);
      // scanline hint
      out.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < 1920; y += 6) out.fillRect(0, y + 4, 1080, 2);
    } };
  },
};
