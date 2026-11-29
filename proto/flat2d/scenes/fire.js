// Scene 3 — farmhouse on fire at night, two silhouettes (woman + kid) watching.
'use strict';
SCENES.fire = (() => {
  const GY = 1180, INK = '#0e0810';
  const flick = t => 0.82 + 0.18 * (noise1(t * 7, 3) * 0.6 + noise1(t * 13, 9) * 0.4);

  function sky(x) {
    x.fillStyle = lin(x, 0, -360, 0, GY, [[0, '#05071a'], [0.5, '#121640'], [0.8, '#3a1e44'], [1, '#8a3a30']]); x.fillRect(-360, -360, 1800, GY + 400);
    const r = rng(12); for (let i = 0; i < 220; i++) { const sx = -360 + r() * 1800, sy = -360 + r() * 1100; x.fillStyle = `rgba(255,245,220,${0.2 + r() * 0.6})`; x.beginPath(); x.arc(sx, sy, 0.8 + r() * 1.8, 0, 7); x.fill(); }
    glow(x, 540, 900, 900, 'rgba(255,110,40,0.35)');
  }
  function far(x) {
    // treeline + distant barn/silo silhouettes, lit faintly by the fire
    const pts = []; for (let px = -380; px <= 1460; px += 26) pts.push(px, GY - 70 - Math.abs(fbm(px * 0.01, 4)) * 110 - Math.max(0, Math.sin(px * 0.05)) * 26);
    pts.push(1460, GY + 100, -380, GY + 100); toon(x, wpoly(pts, 3, 4), { base: '#0c1028', line: 0, wash: 0.3, pool: 0, after: q => { q.fillStyle = lin(q, 0, GY - 200, 0, GY, [[0, 'rgba(255,120,50,0.0)'], [1, 'rgba(255,120,50,0.25)']]); q.fillRect(-400, GY - 300, 1900, 400); } });
    toon(x, wpoly([1060, GY - 20, 1060, GY - 250, 1110, GY - 290, 1160, GY - 250, 1160, GY - 20], 3, 5), { base: '#121530', rim: '#ff8a4a', ro: 4, R: [-1, 0], line: 3, ink: INK, wash: 0.3 });
    toon(x, wpoly([1170, GY - 20, 1170, GY - 140, 1250, GY - 210, 1330, GY - 140, 1330, GY - 20], 3, 6), { base: '#141834', rim: '#ff8a4a', ro: 4, R: [-1, 0], line: 3, ink: INK, wash: 0.3 });
  }
  function field(x) {
    x.fillStyle = lin(x, 0, GY - 30, 0, 2300, [[0, '#3a2030'], [0.15, '#1e1a2e'], [1, '#0a0a16']]); x.fillRect(-360, GY - 30, 1800, 1300);
    x.fillStyle = rad(x, 540, GY + 20, 20, 700, [[0, 'rgba(255,130,50,0.55)'], [1, 'rgba(255,130,50,0)']]); x.fillRect(-360, GY - 30, 1800, 900);
    const r = rng(21); for (let i = 0; i < 520; i++) { const gx = -360 + r() * 1800, gy = GY + Math.pow(r(), 1.6) * 1000; const hgt = 8 + (gy - GY) * 0.05; const lit = clamp(1 - Math.hypot(gx - 540, gy - GY) / 700);
      brush(x, [gx, gy, gx + (r() - .5) * 10, gy - hgt * 0.6, gx + (r() - .5) * 18, gy - hgt], 2 + (gy - GY) * 0.006, mix('#1a1426', '#ff9a50', lit * 0.7, 0.9), i); }
    // fence receding left
    for (let k = 0; k < 9; k++) { const fx = 300 - k * 70, fy = GY + 30 + k * 26, fh = 50 + k * 12; x.fillStyle = '#120c16'; x.fill(wrect(fx, fy - fh, 6 + k * 1.6, fh, 1, k)); }
    x.strokeStyle = '#120c16'; x.lineWidth = 4; x.beginPath(); x.moveTo(300, GY + 6); x.lineTo(-300, GY + 30 + 9 * 26 - 80); x.stroke();
  }
  function house(x) {
    const wall = '#3a2228', lit = '#a8482e';
    // side wing + main block + gable roof + porch
    toon(x, wpoly([740, GY, 740, 1000, 900, 1000, 900, GY], 3, 1), { base: wall, shade: '#1a0e18', so: 30, L: [-1, -0.3], line: 5, ink: INK, inner: q => { q.fillStyle = lin(q, 740, 0, 900, 0, [[0, 'rgba(255,120,60,0.4)'], [1, 'rgba(0,0,0,0)']]); q.fillRect(740, 990, 170, 200); } });
    toon(x, wpoly([720, 1010, 920, 1010, 900, 950, 740, 950], 3, 2), { base: '#1e1418', line: 5, ink: INK });
    const front = wpoly([330, GY, 330, 880, 750, 880, 750, GY], 3, 3);
    toon(x, front, { base: wall, line: 6, ink: INK, inner: q => { q.fillStyle = lin(q, 0, 880, 0, GY, [[0, 'rgba(255,140,60,0.55)'], [1, 'rgba(120,40,30,0.2)']]); q.fillRect(320, 870, 440, 320); for (let yy = 900; yy < GY; yy += 22) { q.strokeStyle = 'rgba(10,4,10,0.35)'; q.lineWidth = 2; q.beginPath(); q.moveTo(330, yy); q.lineTo(750, yy + 2); q.stroke(); } } });
    toon(x, wpoly([290, 905, 540, 690, 790, 905, 760, 905, 540, 725, 320, 905], 3, 4), { base: '#1a1016', line: 6, ink: INK }); // roof edge
    toon(x, wpoly([320, 905, 540, 725, 760, 905], 3, 5), { base: '#2a1820', line: 5, ink: INK, inner: q => { q.fillStyle = 'rgba(255,120,50,0.35)'; q.fillRect(300, 700, 500, 220); } });
    toon(x, wrect(620, 700, 50, 150, 2, 6), { base: '#4a2a26', rim: '#ff9a5a', ro: 4, R: [-1, 0], line: 5, ink: INK }); // chimney
    // porch
    toon(x, wpoly([300, 1070, 780, 1070, 760, 1030, 320, 1030], 3, 7), { base: '#1c1218', line: 5, ink: INK });
    [340, 450, 630, 740].forEach((px, i) => toon(x, wrect(px - 7, 1070, 14, GY - 1070, 1, i + 8), { base: '#1c1218', rim: '#ff9a5a', ro: 3, R: [0, -1], line: 3.5, ink: INK }));
    toon(x, wpoly([300, GY, 780, GY, 790, GY + 20, 290, GY + 20], 2, 9), { base: '#160e14', line: 4, ink: INK });
  }
  // windows: lists of [x,y,w,h]
  const WINS = [[380, 940, 80, 100], [620, 940, 80, 100], [370, 1095, 70, 70], [520, 1095, 60, 85], [650, 1095, 70, 70], [790, 1050, 60, 60]];
  function windows(x, t) {
    WINS.forEach(([wx, wy, ww, wh], i) => { const fk = flick(t + i);
      toon(x, wrect(wx, wy, ww, wh, 2, 40 + i), { base: mix('#ff9a2e', '#fff0a0', fk - 0.6), line: 5, ink: INK, wash: 0.2, pool: 0, after: q => { q.fillStyle = 'rgba(160,30,10,0.55)'; q.fill(flameP(wx + ww / 2, wy + wh, ww * 0.9, wh * 0.8, t, i + 3)); } });
      x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.moveTo(wx + ww / 2, wy); x.lineTo(wx + ww / 2, wy + wh); x.moveTo(wx, wy + wh / 2); x.lineTo(wx + ww, wy + wh / 2); x.stroke();
      glow(x, wx + ww / 2, wy + wh / 2, 120, `rgba(255,170,60,${0.35 * fk})`);
    });
  }
  function flameP(cx, by, w, h, t, seed) {
    const n = 4, pts = [cx - w / 2, by];
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n, tipx = cx - w / 2 + w * a + noise1(t * 3 + i * 5, seed) * w * 0.12;
      const hh = h * (0.55 + 0.45 * Math.sin(Math.PI * a)) * (0.75 + 0.35 * noise1(t * 5 + i * 3.1, seed + 1));
      if (i > 0) pts.push(cx - w / 2 + w * (i / n), by - h * (0.25 + 0.12 * noise1(t * 4 + i, seed + 2)));
      pts.push(tipx, by - hh);
    }
    pts.push(cx + w / 2, by, cx, by + h * 0.04); return blob(pts, 0, seed);
  }
  function flame(x, cx, by, w, h, t, seed) {
    const layers = [['#c0281a', 1, 1], ['#ff6a1a', 0.8, 0.82], ['#ffb43a', 0.58, 0.62], ['#fff2b0', 0.32, 0.38]];
    layers.forEach(([c, sw, sh], k) => { x.fillStyle = c; x.fill(flameP(cx, by, w * sw, h * sh, t + k * 0.13, seed + k * 17)); });
    ink(x, flameP(cx, by, w, h, t, seed), 3, 'rgba(90,10,10,0.55)');
  }
  function fire(x, t) {
    const fk = flick(t);
    glow(x, 540, 860, 760 * fk, 'rgba(255,110,40,0.38)');
    // roof fire
    const R = [[360, 905, 160, 260, 1], [450, 820, 200, 380, 2], [560, 760, 240, 470, 3], [670, 850, 200, 360, 4], [760, 905, 150, 240, 5], [820, 1000, 120, 170, 6], [405, 945, 90, 130, 7], [660, 945, 90, 150, 8]];
    R.forEach(([cx, by, w, h, s]) => flame(x, cx, by, w, h * (0.9 + 0.1 * fk), t, s));
    glow(x, 560, 720, 300 * fk, 'rgba(255,200,100,0.5)');
    // embers
    const r = rng(33); x.save(); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 110; i++) { const ph = (r() + t * (0.18 + r() * 0.2)) % 1; const ex = 420 + r() * 300 + Math.sin(ph * 9 + i) * 40 - ph * 160, ey = 820 - ph * 900; x.fillStyle = `rgba(255,${160 + r() * 80 | 0},80,${(1 - ph) * 0.9})`; x.beginPath(); x.arc(ex, ey, 1.5 + r() * 3, 0, 7); x.fill(); }
    x.restore();
  }
  function smoke(x, t) { // soft billowing column: radial puffs, dark top, ember-lit underside
    const r = rng(44);
    for (let i = 0; i < 34; i++) { const ph = (r() + t * 0.05) % 1; const sx = 560 + (r() - 0.5) * 220 - ph * 620 + Math.sin(ph * 6 + i) * 40, sy = 700 - ph * 1200; const sr = 110 + ph * 300 + r() * 60; const a = Math.min(1, ph * 6) * (1 - ph) * 0.8;
      x.fillStyle = rad(x, sx, sy, sr * 0.1, sr, [[0, `rgba(36,26,44,${a})`], [0.6, `rgba(30,22,40,${a * 0.6})`], [1, 'rgba(30,22,40,0)']]); x.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
      x.fillStyle = rad(x, sx, sy + sr * 0.45, 0, sr * 0.6, [[0, `rgba(255,110,50,${a * 0.35 * (1 - ph)})`], [1, 'rgba(255,110,50,0)']]); x.fillRect(sx - sr, sy - sr * 0.2, sr * 2, sr * 1.4); }
  }
  function watchers(x, t) {
    const b = Math.sin(t * Math.PI * 2 / 3.2); const R = [0.55, -0.83], R2 = [-0.8, -0.4];
    const S = { base: '#120a18', line: 5, ink: '#05030a', rim: '#ff8a40', ro: 9, R, rim2: '#5a6ab0', ro2: 4, R2, wash: 0.25, pool: 0, hatch: 0 };
    // woman from behind
    x.save(); x.translate(330, 1420 + b * 3);
    toon(x, blob([-250, 600, -230, 230, -170, 130, -70, 90, 70, 90, 170, 130, 230, 230, 250, 600], 3, 1), S);
    toon(x, blob([0, -170, 120, -140, 160, -40, 170, 80, 140, 160, 70, 190, 0, 180, -70, 190, -140, 160, -170, 80, -160, -40, -120, -140], 3, 2), { ...S, after: q => { for (let k = 0; k < 8; k++) brush(q, [-120 + k * 34, -150, -110 + k * 34, -20, -120 + k * 34 + (k % 2) * 8, 150], 3, 'rgba(255,140,80,0.12)', k); } });
    brush(x, [130, -100, 175 + Math.sin(t * 2) * 6, -20, 165, 60], 6, '#140a18', 3);
    x.restore();
    // kid holding her hand
    x.save(); x.translate(640, 1600 - b * 2);
    toon(x, blob([-150, 400, -140, 140, -100, 70, -40, 50, 40, 50, 100, 70, 140, 140, 150, 400], 3, 4), S);
    toon(x, ellipse(0, -40, 105, 110, 4, 5), S);
    brush(x, [-20, -150, 0, -185, 30, -180], 7, '#140a18', 6);
    x.restore();
    toon(x, blob([480, 1770, 560, 1700, 600, 1720, 520, 1800], 2, 7), S); // joined hands
  }
  return {
    grade: { warm: '#ff7a2a', warmA: 0.45, wx: 540, wy: 860, cool: '#101a5a', coolA: 0.5, bloom: 0.75, vig: 0.7, vigc: '10,6,30', lift: '#0e0a1a', grain: 0.08, paper: 0.28 },
    draw(ctx, t, cam) {
      drawLayer(ctx, cam, 0.05, 'fire_sky', sky);
      liveLayer(ctx, cam, 0.4, x => smoke(x, t));
      drawLayer(ctx, cam, 0.3, 'fire_far', far);
      drawLayer(ctx, cam, 0.55, 'fire_field', field);
      drawLayer(ctx, cam, 0.55, 'fire_house', house);
      liveLayer(ctx, cam, 0.55, x => { windows(x, t); fire(x, t); });
      liveLayer(ctx, cam, 1.0, x => watchers(x, t));
    },
  };
})();
