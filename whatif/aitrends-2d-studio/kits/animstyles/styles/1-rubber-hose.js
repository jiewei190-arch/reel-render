// 1. 1930s rubber-hose cartoon — black & white, noodle limbs (one bezier per limb, no elbows), white four-finger gloves,
// pie-cut eyes, derby hat; idle poses bounce on the ragtime beat. Film treatment: gate weave, exposure flicker, grain,
// dust specks and scratches re-rolled every frame, heavy vignette, and a classic iris-out on the end.
import { pose, fk, peel, T, guy, dizzyStars, bananaPeel, puffs, star, CAM, prog, E, clamp, rng } from '../draw2d.js';
const INK = '#111', LW = 7, BEAT = 2.2;   // beats per second (matches the ragtime sting in the mix)
export default {
  id: '1-rubber-hose', name: '1930s rubber-hose', fps: 24,
  setup(cv) {
    const out = cv.getContext('2d');
    const sc = document.createElement('canvas'); sc.width = 1080; sc.height = 1920; const g = sc.getContext('2d');
    const bg = document.createElement('canvas'); bg.width = 1080; bg.height = 1920; const b = bg.getContext('2d');
    const gr = b.createLinearGradient(0, 0, 0, 1460); gr.addColorStop(0, '#9a9a96'); gr.addColorStop(1, '#e4e2dc'); b.fillStyle = gr; b.fillRect(0, 0, 1080, 1920);
    b.strokeStyle = INK; b.lineWidth = LW;
    const hill = (pts, col) => { b.fillStyle = col; b.beginPath(); b.moveTo(-20, 1480); pts.forEach(([x, y, cx, cy]) => b.quadraticCurveTo(cx, cy, x, y)); b.lineTo(1100, 1480); b.closePath(); b.fill(); b.stroke(); };
    hill([[400, 1150, 150, 1000], [1100, 1200, 800, 1000]], '#bdbab2'); hill([[600, 1330, 250, 1180], [1100, 1300, 900, 1200]], '#cfccc4');
    // wobbly cartoon tree with a face-less round canopy
    b.fillStyle = '#7a7670'; b.beginPath(); b.moveTo(150, 1460); b.bezierCurveTo(190, 1300, 120, 1200, 175, 1080); b.lineTo(215, 1080); b.bezierCurveTo(170, 1200, 240, 1300, 210, 1460); b.closePath(); b.fill(); b.stroke();
    b.fillStyle = '#555'; for (const [x, y, r] of [[195, 1010, 120], [110, 1060, 80], [280, 1060, 85]]) { b.beginPath(); b.arc(x, y, r, 0, 7); b.fill(); b.stroke(); }
    b.fillStyle = '#efeee9'; b.beginPath(); b.arc(850, 330, 90, 0, 7); b.fill(); b.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; b.beginPath(); b.moveTo(850 + Math.cos(a) * 110, 330 + Math.sin(a) * 110); b.lineTo(850 + Math.cos(a) * 150, 330 + Math.sin(a) * 150); b.stroke(); }
    b.fillStyle = '#dcd9d0'; b.fillRect(-10, 1460, 1100, 500); b.beginPath(); b.moveTo(-10, 1460); b.lineTo(1100, 1460); b.stroke();
    for (let i = 0; i < 18; i++) { b.lineWidth = 4; b.beginPath(); const x = (i * 137) % 1080, y = 1520 + (i * 53) % 300; b.moveTo(x, y); b.lineTo(x + 40, y); b.stroke(); }
    // grain tiles
    const grains = [0, 1, 2, 3].map(k => { const c = document.createElement('canvas'); c.width = 540; c.height = 960; const x = c.getContext('2d'); const im = x.createImageData(540, 960); const r = rng(k + 3);
      for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() - 0.5) * 120; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); return c; });
    const OPT = { mode: 'hose', ink: INK, lw: 6, skin: '#ecebe6', shoe: INK, back: c => c, face: { ink: INK, white: '#fff', pupil: INK, skin: '#ecebe6', mode: 'pie', lw: 6, mouthFill: '#111', tongue: '#777' } };
    return { render(t) {
      const P = pose(t), fr = Math.round(t * 24);
      const beat = Math.sin(t * BEAT * Math.PI * 2);
      if ((t > T.sit + 0.45 && t < T.flop) || t < T.slip) { P.sy *= 1 + 0.05 * Math.max(0, beat); P.sx = 2 - P.sy; if (t > T.sit) P.lFk += 18 * Math.max(0, beat); }
      const F = fk(P), sh = CAM(t).shake;
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.save(); g.translate(sh, sh * 0.6);
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(F.hip[0] + 20, 1466, 110, 14, 0, 0, 7); g.fill();
      bananaPeel(g, peel(t), { ink: INK, lw: 6, fill: '#d8d6cf', inner: '#fff', stem: '#333' });
      puffs(g, [[560, 1460, T.slip, 0.6], [700, 1465, T.land, 1.3], [640, 1465, T.flop + 0.2, 0.7]], t, { ink: INK, lw: 5, fill: '#f4f3ef' });
      // speed lines + "whiff" swirls when running
      if (t < T.slip) for (let i = 0; i < 3; i++) { g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); const x = F.hip[0] - 140 - i * 40, y = F.hip[1] - 150 + i * 80; g.moveTo(x, y); g.bezierCurveTo(x - 60, y - 30, x - 90, y + 30, x - 170, y); g.stroke(); }
      const ia = t - T.land; if (ia > 0 && ia < 0.25) { g.save(); g.translate(700, 1400); g.scale(0.7 + E.out(ia / 0.25), 0.7 + E.out(ia / 0.25)); star(g, 0, 0, 230, 0.3); g.fillStyle = '#fff'; g.fill(); g.lineWidth = LW; g.strokeStyle = INK; g.stroke(); g.restore(); }
      guy(g, t, P, F, OPT);
      dizzyStars(g, F, P, t, { ink: INK, lw: 5, fill: '#fff', n: 5, draw: (gg, x, y, r, a, front) => { star(gg, x, y, r, a); gg.fillStyle = front ? '#fff' : '#bbb'; gg.fill(); gg.lineWidth = 5; gg.strokeStyle = INK; gg.stroke(); } });
      g.restore();
      // ---- film: weave + flicker + grain + dust + scratches + vignette + iris-out
      const r = rng(fr * 7 + 1), wx = (r() - 0.5) * 6, wy = (r() - 0.5) * 8;
      out.setTransform(1, 0, 0, 1, 0, 0); out.fillStyle = '#000'; out.fillRect(0, 0, 1080, 1920);
      out.filter = `brightness(${0.94 + r() * 0.1}) contrast(1.12)`; out.drawImage(sc, wx, wy); out.filter = 'none';
      out.globalCompositeOperation = 'overlay'; out.globalAlpha = 0.55; out.drawImage(grains[fr % 4], 0, 0, 1080, 1920); out.globalAlpha = 1; out.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 14; i++) { out.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.7)' : 'rgba(255,255,255,.6)'; out.beginPath(); out.arc(r() * 1080, r() * 1920, 1 + r() * 3.5, 0, 7); out.fill(); }
      if (r() < 0.45) { out.strokeStyle = 'rgba(255,255,255,.35)'; out.lineWidth = 1.5 + r() * 2; const x = r() * 1080; out.beginPath(); out.moveTo(x, 0); out.lineTo(x + (r() - 0.5) * 30, 1920); out.stroke(); }
      const v = out.createRadialGradient(540, 900, 380, 540, 960, 1150); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.78)'); out.fillStyle = v; out.fillRect(0, 0, 1080, 1920);
      if (t > 5.22) { const h = F.toS(F.local.head), k = E.in(prog(t, 5.22, 5.55)), rad = 1300 * (1 - k) + 0.1;
        out.fillStyle = '#000'; out.beginPath(); out.rect(0, 0, 1080, 1920); out.moveTo(h[0] + rad, h[1]); out.arc(h[0], h[1], rad, 0, Math.PI * 2, true); out.fill('evenodd'); }
    } };
  },
};
