// 2. Modern flat TV cartoon — thick even outlines, flat bright fills, big expressive face, held on twos (12 fps),
// five drawn mouth shapes (rest / M / E / A / O) snapped from the TTS envelope, motion lines, impact burst, dust.
import { pose, fk, peel, T, guy, dizzyStars, bananaPeel, puffs, star, CAM, prog, E, clamp } from '../draw2d.js';
const INK = '#1e1b2e', LW = 9;
export default {
  id: '2-flat-tv', name: 'Modern flat TV cartoon', fps: 12,
  setup(cv) {
    const g = cv.getContext('2d');
    const bg = document.createElement('canvas'); bg.width = 1080; bg.height = 1920; const b = bg.getContext('2d');
    // static background: flat sky, sun, puffy clouds, hill, tree, fence, ground
    b.fillStyle = '#7fd4ff'; b.fillRect(0, 0, 1080, 1920);
    b.fillStyle = '#ffe14d'; b.strokeStyle = INK; b.lineWidth = LW; b.beginPath(); b.arc(860, 300, 95, 0, 7); b.fill(); b.stroke();
    const cloud = (x, y, s) => { b.fillStyle = '#fff'; b.beginPath(); for (const [dx, dy, r] of [[0, 0, 50], [50, -25, 60], [110, 0, 50], [55, 15, 45]]) b.moveTo(x + (dx + r) * s, y + dy * s), b.arc(x + dx * s, y + dy * s, r * s, 0, 7); b.fill(); b.stroke(); b.fill(); };
    cloud(120, 420, 1.2); cloud(560, 600, 0.9);
    b.fillStyle = '#5fd06a'; b.beginPath(); b.moveTo(-20, 1280); b.quadraticCurveTo(300, 1010, 700, 1200); b.quadraticCurveTo(950, 1310, 1100, 1190); b.lineTo(1100, 1480); b.lineTo(-20, 1480); b.closePath(); b.fill(); b.stroke();
    b.fillStyle = '#8a5a3a'; b.beginPath(); b.roundRect(150, 980, 46, 300, 10); b.fill(); b.stroke();
    b.fillStyle = '#2fb35a'; b.beginPath(); b.arc(173, 940, 130, 0, 7); b.fill(); b.stroke(); b.beginPath(); b.arc(100, 1010, 80, 0, 7); b.fill(); b.stroke(); b.beginPath(); b.arc(250, 1010, 85, 0, 7); b.fill(); b.stroke();
    b.fillStyle = '#fff'; for (let x = 420; x < 1100; x += 70) { b.beginPath(); b.moveTo(x, 1460); b.lineTo(x, 1295); b.lineTo(x + 20, 1275); b.lineTo(x + 40, 1295); b.lineTo(x + 40, 1460); b.closePath(); b.fill(); b.stroke(); }
    b.fillRect(400, 1330, 700, 24); b.strokeRect(400, 1330, 700, 24);
    b.fillStyle = '#4cbf55'; b.fillRect(-10, 1460, 1100, 600); b.beginPath(); b.moveTo(-10, 1460); b.lineTo(1100, 1460); b.stroke();
    b.fillStyle = '#e8c58a'; b.beginPath(); b.moveTo(-10, 1560); b.lineTo(1100, 1530); b.lineTo(1100, 1640); b.lineTo(-10, 1680); b.closePath(); b.fill(); b.stroke();
    const OPT = { mode: 'flat', ink: INK, lw: LW, skin: '#ffc794', shirt: '#ff5a3c', pants: '#3466d6', sock: '#ffc794', shoe: '#ffffff', hair: '#3b2416', stripe: '#ffd23a',
      back: c => c, face: { ink: INK, white: '#fff', pupil: INK, skin: '#ffc794', lw: 7, tongue: '#ff6f7d', mouthFill: '#5a1220', visemes: true } };
    return { render(t) {
      const P = pose(t), F = fk(P), sh = CAM(t).shake;
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.save(); g.translate(sh, sh * 0.6);
      // motion lines while running
      if (t < T.slip) for (let i = 0; i < 3; i++) { const y = F.hip[1] - 120 + i * 70, x = F.hip[0] - 120; g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 60 - i * 30, y); g.lineTo(x - 160 - i * 30, y); g.stroke(); }
      // shadow
      g.fillStyle = 'rgba(20,60,30,.25)'; g.beginPath(); g.ellipse(F.hip[0] + 20, 1465, 120 * (1 - clamp((1460 - F.hip[1] - 250) / 1000)), 16, 0, 0, 7); g.fill();
      const pe = peel(t); bananaPeel(g, pe, { ink: INK, lw: 7 });
      puffs(g, [[560, 1460, T.slip, 0.6], [700, 1465, T.land, 1.3], [640, 1465, T.flop + 0.2, 0.7]], t, { ink: INK, lw: 6 });
      // impact burst behind him on landing
      const ia = t - T.land; if (ia > 0 && ia < 0.3) { g.save(); g.translate(700, 1400); const k = E.out(ia / 0.3); g.scale(0.6 + 0.6 * k, 0.6 + 0.6 * k); star(g, 0, 0, 260, 0.2); g.fillStyle = '#ffe14d'; g.fill(); g.lineWidth = LW; g.strokeStyle = INK; g.stroke(); g.restore(); }
      guy(g, t, P, F, OPT);
      dizzyStars(g, F, P, t, { ink: INK, lw: 6 });
      // sweat drop on "okay"
      if (t > 4.3 && t < T.flop) { const h = F.toS(F.local.head); g.fillStyle = '#9fe0ff'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); const y = h[1] - 40 + (t - 4.3) * 60; g.moveTo(h[0] - 110, y - 30); g.quadraticCurveTo(h[0] - 90, y, h[0] - 110, y + 10); g.quadraticCurveTo(h[0] - 130, y, h[0] - 110, y - 30); g.fill(); g.stroke(); }
      g.restore();
    } };
  },
};
