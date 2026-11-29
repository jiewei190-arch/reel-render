// Scene 4 — frightened witness close-up (Ruth), lit by the fire from screen-left, cool moonlight rim on the right.
'use strict';
SCENES.witness = (() => {
  const INK = '#1a0c10';
  const flick = t => 0.8 + 0.2 * (noise1(t * 7, 3) * 0.6 + noise1(t * 15, 8) * 0.4);
  function bg(x) { // defocused night + fire: drawn sharp, then blurred once (cached)
    const c = canvas(W + 2 * MARGIN, H + 2 * MARGIN), q = c.getContext('2d'); q.translate(MARGIN, MARGIN);
    q.fillStyle = lin(q, 0, -360, 0, H + 360, [[0, '#0a0c26'], [0.5, '#1c1638'], [1, '#2a1424']]); q.fillRect(-360, -360, 1800, 2700);
    q.fillStyle = rad(q, -60, 900, 40, 900, [[0, 'rgba(255,150,60,0.95)'], [0.35, 'rgba(230,80,30,0.6)'], [1, 'rgba(120,20,30,0)']]); q.fillRect(-360, 0, 1400, 1900);
    const r = rng(7); q.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++) { const bx = -300 + r() * 900, by = 300 + r() * 1300, br = 20 + r() * 60; q.fillStyle = `rgba(255,${120 + r() * 100 | 0},50,${0.15 + r() * 0.3})`; q.beginPath(); q.arc(bx, by, br, 0, 7); q.fill(); q.strokeStyle = `rgba(255,220,150,${0.2 * r()})`; q.lineWidth = 3; q.stroke(); }
    q.globalCompositeOperation = 'source-over'; q.fillStyle = 'rgba(10,8,24,0.85)'; q.fill(wpoly([700, 1300, 820, 1150, 900, 1180, 1000, 1080, 1440, 1100, 1440, 2300, 700, 2300], 6, 3)); // far trees right
    x.filter = 'blur(16px)'; x.drawImage(c, -MARGIN, -MARGIN); x.filter = 'none';
  }
  function body(x, t, b) {
    const L = [-0.95, -0.25], R = [1, -0.2]; const T = { line: 7, ink: INK, L, R, rim: '#9ab8ff', ro: 10, hatch: 0.45 };
    // cardigan shoulders + nightgown
    toon(x, blob([-560, 1100, -500, 720, -380, 600, -200, 545, 200, 545, 380, 600, 500, 720, 560, 1100], 3, 1), { ...T, base: '#c49a6a', shade: '#5a4a7a', so: 90, inner: q => { for (let k = 0; k < 14; k++) brush(q, [-460 + k * 70, 600, -470 + k * 70, 800, -460 + k * 70, 1000], 4, 'rgba(90,60,40,0.25)', k); } });
    toon(x, blob([-200, 545, 0, 760, 200, 545, 150, 1100, -150, 1100], 3, 2), { ...T, base: '#efe6e0', shade: '#7a7aa8', so: 40, after: q => { brush(q, [-120, 620, 0, 700, 120, 620], 5, 'rgba(120,110,160,0.6)', 3); } });
    toon(x, blob([-210, 540, -100, 520, 0, 690, -60, 700], 2, 4), { ...T, base: '#cfa070', shade: '#5a4a7a', so: 16, line: 6 });
    toon(x, blob([210, 540, 100, 520, 0, 690, 60, 700], 2, 5), { ...T, base: '#cfa070', shade: '#5a4a7a', so: 16, line: 6 });
    // neck
    toon(x, blob([-95, 300, 95, 300, 110, 560, 0, 640, -110, 560], 2, 6), { ...T, base: '#e8a07a', shade: '#6a4a8a', so: 60, after: q => { q.fillStyle = 'rgba(60,30,80,0.45)'; q.fillRect(-120, 300, 240, 90); brush(q, [-40, 520, 0, 560, 40, 520], 4, 'rgba(110,50,60,0.5)', 2); } });
    // hand clutching the collar (rises a little when she gasps)
    const hy = 860 - smooth(1.5, 1.9, t) * 30 + b * 4;
    x.save(); x.translate(-250, hy); x.rotate(-0.35); x.scale(1.3, 1.3);
    toon(x, blob([-70, -10, 10, -40, 80, -30, 100, 30, 80, 100, -30, 110, -80, 60], 2, 7), { ...T, base: '#f0ac84', shade: '#6a4a8a', so: 26, rim: '#ffb07a', R: [-1, -0.3], ro: 6 });
    for (let k = 0; k < 4; k++) toon(x, blob([-40 + k * 34, -50, -12 + k * 34, -58, -8 + k * 34, 10, -36 + k * 34, 14], 1, 8 + k), { ...T, base: '#f0ac84', shade: '#6a4a8a', so: 10, line: 5, rim: '#ffb07a', R: [-1, -0.3], ro: 4, after: q => brush(q, [-36 + k * 34, -40, -14 + k * 34, -44], 2.5, 'rgba(120,50,50,0.6)', k) });
    x.restore();
  }
  return {
    grade: { warm: '#ff7a2a', warmA: 0.4, wx: 100, wy: 800, cool: '#18206a', cool2: '#2a1a50', coolA: 0.45, bloom: 0.5, vig: 0.65, vigc: '10,8,30', lift: '#120a1a', grain: 0.08, paper: 0.3 },
    draw(ctx, t, cam) {
      drawLayer(ctx, cam, 0.25, 'witness_bg', bg);
      liveLayer(ctx, cam, 1.0, x => {
        const b = Math.sin(t * Math.PI * 2 / 0.9); // fast, shallow breathing
        const tremble = [noise1(t * 22, 1) * 2.2, noise1(t * 19, 2) * 2.2];
        const fk = flick(t);
        x.save(); x.translate(540 + tremble[0], 780 + tremble[1]);
        x.save(); x.translate(0, b * 6); body(x, t, b); x.restore();
        // expression timeline: staring at the fire -> blink -> eyes dart to camera -> tears well up
        let E = exprMix(EXPR.scared, EXPR.crying, smooth(2.2, 3.4, t) * 0.55);
        E.gaze = [lerp(-0.75, 0.05, smooth(1.55, 1.75, t)), lerp(0.05, 0.1, smooth(1.55, 1.75, t))];
        E.blinkK = blinkAt(t, [1.2]); E.tremble = 1; E.tear = 0.35 + smooth(1.8, 3.2, t) * 0.65; E.irisK = 0.8; E.pupil = 0.38;
        E.lid = Math.max(E.lid, 1.15 + 0.15 * smooth(1.6, 1.8, t));
        const skin = mixh('#f6b48a', '#ff9a6a', (fk - 0.8) * 1.5);
        const C = CHARS.ruth({ skin, skinS: '#7a5aa0', skinR: '#a8c0ff', L: [-0.95, -0.25], R: [1, -0.25], catch: '#ffa040' });
        drawHead(x, C, E, t, 0, 0, 2.15, -0.04 + Math.sin(t * 0.9) * 0.015);
        // firelight wash on the lit side of the face, flickering
        x.save(); x.globalCompositeOperation = 'soft-light'; x.fillStyle = rad(x, -420, 0, 50, 800, [[0, `rgba(255,140,50,${0.75 * fk})`], [1, 'rgba(255,140,50,0)']]); x.fillRect(-600, -700, 1200, 2000); x.restore();
        x.restore();
      });
    },
  };
})();
