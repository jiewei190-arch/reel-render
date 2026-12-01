// 3. Construction-paper cut-out — every body part is a separate paper piece (rigid, pinned at the joints with brass
// fasteners), each with a small drop shadow onto the layer below; replacement paper mouths; torn-edge construction-paper
// scenery in layers; a fibre texture multiplied over everything. Animated at 12 fps for the jerky cut-out feel.
import { pose, fk, peel, T, guy, face, dizzyStars, bananaPeel, puffs, star, CAM, prog, E, clamp, rng } from '../draw2d.js';
const torn = (b, pts, r, amp = 7) => { b.beginPath(); pts.forEach(([x, y], i) => { if (i === 0) b.moveTo(x, y); else { const [px, py] = pts[i - 1]; const n = Math.max(2, Math.hypot(x - px, y - py) / 14); for (let k = 1; k <= n; k++) b.lineTo(px + (x - px) * k / n + (r() - 0.5) * amp, py + (y - py) * k / n + (r() - 0.5) * amp); } }); b.closePath(); };
export default {
  id: '3-paper-cutout', name: 'Construction-paper cut-out', fps: 12,
  setup(cv) {
    const g = cv.getContext('2d');
    const bg = document.createElement('canvas'); bg.width = 1080; bg.height = 1920; const b = bg.getContext('2d'); const r = rng(5);
    const layer = (pts, col) => { b.save(); b.shadowColor = 'rgba(40,25,10,.35)'; b.shadowBlur = 10; b.shadowOffsetX = 5; b.shadowOffsetY = 8; torn(b, pts, r); b.fillStyle = col; b.fill(); b.restore(); };
    b.fillStyle = '#7cc3e6'; b.fillRect(0, 0, 1080, 1920);
    layer([[820, 230], [940, 260], [970, 370], [900, 450], [780, 430], [740, 320]], '#f7a530');
    for (const [x, y, s] of [[90, 420, 1], [520, 640, 0.8]]) layer([[x, y], [x + 80 * s, y - 60 * s], [x + 190 * s, y - 70 * s], [x + 280 * s, y - 10 * s], [x + 250 * s, y + 40 * s], [x + 20 * s, y + 45 * s]], '#fbf7ee');
    layer([[-30, 1200], [200, 1030], [420, 1120], [640, 990], [900, 1110], [1110, 1040], [1110, 1500], [-30, 1500]], '#6aa84f');
    layer([[-30, 1320], [260, 1210], [560, 1290], [820, 1230], [1110, 1300], [1110, 1500], [-30, 1500]], '#8cc04a');
    layer([[120, 1300], [150, 1000], [190, 1000], [215, 1300]], '#8a5a34');
    layer([[60, 1020], [90, 880], [170, 820], [270, 870], [300, 990], [230, 1060], [110, 1070]], '#3f8f3a');
    layer([[-30, 1452], [1110, 1448], [1110, 1960], [-30, 1960]], '#c99a5b');
    layer([[-30, 1452], [1110, 1448], [1110, 1490], [-30, 1494]], '#5e9e3a');
    for (let i = 0; i < 9; i++) layer([[i * 130 + 20, 1600 + (i % 3) * 70], [i * 130 + 90, 1590 + (i % 3) * 70], [i * 130 + 80, 1620 + (i % 3) * 70], [i * 130 + 30, 1625 + (i % 3) * 70]], '#b4864c');
    // paper fibre texture (multiplied over the final frame)
    const tex = document.createElement('canvas'); tex.width = 1080; tex.height = 1920; const x = tex.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1080, 1920);
    const rr = rng(9); for (let i = 0; i < 26000; i++) { x.strokeStyle = `rgba(${rr() < 0.5 ? '90,70,40' : '255,255,255'},${0.05 + rr() * 0.12})`; x.lineWidth = 1 + rr(); const px = rr() * 1080, py = rr() * 1920, a = rr() * 6.28, l = 3 + rr() * 12; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
    const piece = (gg, fn) => { gg.save(); gg.shadowColor = 'rgba(30,20,10,.45)'; gg.shadowBlur = 7; gg.shadowOffsetX = 4; gg.shadowOffsetY = 7; fn(); gg.restore(); };
    const OPT = { mode: 'paper', ink: 'rgba(0,0,0,0)', lw: 0, skin: '#f2b98e', shirt: '#2f9fd8', pants: '#e8d23a', sock: '#f2b98e', shoe: '#c8402f', hair: '#e2672a', stripe: '#fff', back: c => c, piece,
      faceFn: (gg, P, t) => face(gg, P, t, { ink: '#2a2018', white: '#fffdf6', pupil: '#2a2018', skin: '#f2b98e', lid: '#e8a97c', lw: 5, mouthFill: '#7a1e1e', tongue: '#e8736e', visemes: true }) };
    return { render(t) {
      const P = pose(t), F = fk(P), sh = CAM(t).shake;
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.save(); g.translate(sh, sh * 0.6);
      piece(g, () => bananaPeel(g, peel(t), { lw: 0, fill: '#f6d531', inner: '#fbf1b0', stem: '#7a5a22' }));
      puffs(g, [[560, 1460, T.slip, 0.6], [700, 1465, T.land, 1.3], [640, 1465, T.flop + 0.2, 0.7]], t, { draw: (gg, px, py, r) => piece(gg, () => { gg.fillStyle = '#fbf7ee'; gg.beginPath(); gg.arc(px, py, r, 0, 7); gg.fill(); }) });
      const ia = t - T.land; if (ia > 0 && ia < 0.3) piece(g, () => { g.save(); g.translate(700, 1400); g.scale(0.7 + 0.6 * E.out(ia / 0.3), 0.7 + 0.6 * E.out(ia / 0.3)); star(g, 0, 0, 240, 0.3); g.fillStyle = '#f04e3e'; g.fill(); star(g, 0, 0, 150, 0.3); g.fillStyle = '#ffd23a'; g.fill(); g.restore(); });
      guy(g, t, P, F, OPT);
      // brass fasteners at the joints
      const J = F.local; for (const p of [J.armF.el, J.armF.sh, J.legF.knee, J.legF.hip, J.neck]) { const s = F.toS(p); g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(s[0], s[1], 7, 0, 7); g.fill(); g.fillStyle = '#f3dc8e'; g.beginPath(); g.arc(s[0] - 2, s[1] - 2, 2.5, 0, 7); g.fill(); }
      dizzyStars(g, F, P, t, { draw: (gg, x, y, r, a) => piece(gg, () => { star(gg, x, y, r, a); gg.fillStyle = '#ffd23a'; gg.fill(); }) });
      g.restore();
      g.globalCompositeOperation = 'multiply'; g.drawImage(tex, 0, 0); g.globalCompositeOperation = 'source-over';
    } };
  },
};
