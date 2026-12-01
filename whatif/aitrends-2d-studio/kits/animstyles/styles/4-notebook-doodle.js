// 4. Hand-drawn notebook doodle — ballpoint lines on lined paper. Every stroke is re-traced with fresh hand jitter every
// 2 frames ("boiling" line), circles overshoot like a real pen, the stick-figure-plus guy keeps a face that acts,
// scribbled dust clouds, motion lines, a scrawled "BONK!" and doodled stars.
import { pose, fk, peel, T, guy, face, dizzyStars, bananaPeel, CAM, prog, E, clamp, rng, star } from '../draw2d.js';
const PEN = '#1d2a6e';
export default {
  id: '4-notebook-doodle', name: 'Notebook doodle', fps: 24,
  setup(cv) {
    const g = cv.getContext('2d');
    const paper = document.createElement('canvas'); paper.width = 1080; paper.height = 1920; const b = paper.getContext('2d');
    b.fillStyle = '#fbfaf3'; b.fillRect(0, 0, 1080, 1920);
    b.strokeStyle = 'rgba(80,140,210,.45)'; b.lineWidth = 2.5; for (let y = 230; y < 1920; y += 62) { b.beginPath(); b.moveTo(0, y); b.lineTo(1080, y); b.stroke(); }
    b.strokeStyle = 'rgba(220,70,80,.6)'; b.lineWidth = 3; b.beginPath(); b.moveTo(150, 0); b.lineTo(150, 1920); b.stroke();
    for (const y of [300, 960, 1620]) { b.fillStyle = '#e3e1d8'; b.beginPath(); b.arc(65, y, 30, 0, 7); b.fill(); }
    const rr = rng(2); for (let i = 0; i < 9000; i++) { b.fillStyle = `rgba(120,110,90,${rr() * 0.05})`; b.fillRect(rr() * 1080, rr() * 1920, 2, 2); }
    let R = rng(1);
    const jit = (a = 3.2) => (R() - 0.5) * a;
    const line = (gg, pts, w = 5, col = PEN) => {      // hand-drawn polyline, re-jittered each boil
      gg.strokeStyle = col; gg.lineWidth = w; gg.lineCap = gg.lineJoin = 'round'; gg.beginPath();
      for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i]; if (i === 0) { gg.moveTo(x + jit(), y + jit()); continue; }
        const [px, py] = pts[i - 1], n = Math.max(1, Math.round(Math.hypot(x - px, y - py) / 22));
        for (let k = 1; k <= n; k++) gg.lineTo(px + (x - px) * k / n + jit(), py + (y - py) * k / n + jit()); }
      gg.stroke(); };
    const ellipse = (gg, x, y, rx, ry, w = 5) => { const pts = [], a0 = R() * 6.28, n = 28; for (let i = 0; i <= n + 3; i++) { const a = a0 + i / n * 6.28, k = 1 + (i > n ? 0.08 * (i - n) : 0) + jit(0.05); pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); } line(gg, pts, w); };
    const circle = (gg, x, y, r, w = 5) => ellipse(gg, x, y, r, r, w);
    const OPT = { mode: 'doodle', ink: PEN, lw: 5, shoe: PEN, line: (gg, pts, w) => line(gg, pts, w), circle: (gg, x, y, r) => circle(gg, x, y, r), ellipse: (gg, x, y, rx, ry) => ellipse(gg, x, y, rx, ry),
      face: { ink: PEN, white: '#fbfaf3', pupil: PEN, skin: '#fbfaf3', lw: 5, mouthFill: '#fbfaf3', mouthInk: PEN } };
    const scribble = (gg, x, y, r) => { const pts = []; for (let i = 0; i < 22; i++) { const a = i * 1.9; pts.push([x + Math.cos(a) * r * (0.6 + R() * 0.5), y + Math.sin(a) * r * 0.5 * (0.6 + R() * 0.5)]); } line(gg, pts, 3); };
    return { render(t) {
      R = rng(Math.floor(t * 12) * 13 + 7);                 // boil: new hand jitter every 2 frames
      const P = pose(t), F = fk(P), sh = CAM(t).shake;
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(paper, 0, 0); g.save(); g.translate(sh, sh * 0.6);
      // doodled scenery
      line(g, [[170, 1462], [400, 1458], [700, 1463], [1060, 1458]], 6);
      for (let i = 0; i < 10; i++) { const x = 200 + i * 90; line(g, [[x, 1462], [x + 10, 1440], [x + 18, 1462]], 3); }
      circle(g, 860, 340, 70); for (let i = 0; i < 9; i++) { const a = i * 0.7; line(g, [[860 + Math.cos(a) * 95, 340 + Math.sin(a) * 95], [860 + Math.cos(a) * 135, 340 + Math.sin(a) * 135]], 4); }
      line(g, [[280, 1460], [285, 1200]], 6); line(g, [[300, 1460], [302, 1200]], 6);
      for (const [x, y, r] of [[292, 1120, 90], [220, 1180, 60], [370, 1180, 62]]) ellipse(g, x, y, r, r * 0.85, 5);
      ellipse(g, 520, 520, 90, 38, 4); ellipse(g, 590, 500, 70, 34, 4);
      // peel (outline only, with hatching)
      const pe = peel(t); g.save(); bananaPeel(g, pe, { ink: PEN, lw: 5, fill: '#fbfaf3', inner: '#fbfaf3', stem: '#fbfaf3' }); g.restore();
      // motion lines
      if (t < T.slip) for (let i = 0; i < 3; i++) { const y = F.hip[1] - 160 + i * 90, x = F.hip[0] - 150; line(g, [[x - i * 20, y], [x - 160 - i * 20, y]], 4); }
      if (t > T.air && t < T.land) for (let i = 0; i < 3; i++) { const x = F.hip[0] - 120 + i * 120, y = F.hip[1] + 170; line(g, [[x, y], [x - 30, y + 110]], 4); }
      // scribbled dust
      for (const [x, y, t0, s] of [[560, 1440, T.slip, 0.6], [700, 1440, T.land, 1.4], [640, 1440, T.flop + 0.2, 0.8]]) { const a = t - t0; if (a > 0 && a < 0.6) { scribble(g, x - 90 * s * (1 + a), y, 70 * s); scribble(g, x + 120 * s * (1 + a), y, 70 * s); } }
      guy(g, t, P, F, OPT);
      // scrawled BONK!
      const ia = t - T.land; if (ia > 0 && ia < 0.6) { g.save(); g.translate(560 + jit(4), 1180 + jit(4)); g.rotate(-0.18); const k = E.back(clamp(ia / 0.15)); g.scale(k, k);
        g.font = 'italic 900 150px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = PEN; g.strokeText('BONK!', 0, 0); g.restore();
        for (let i = 0; i < 10; i++) { const a = i * 0.63; line(g, [[700 + Math.cos(a) * 170, 1400 + Math.sin(a) * 90], [700 + Math.cos(a) * 250, 1400 + Math.sin(a) * 140]], 4); } }
      dizzyStars(g, F, P, t, { draw: (gg, x, y, r, a) => { const pts = []; for (let i = 0; i <= 10; i++) { const aa = a - Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(aa) * rr2, y + Math.sin(aa) * rr2]); } line(gg, pts, 4); } });
      g.restore();
    } };
  },
};
