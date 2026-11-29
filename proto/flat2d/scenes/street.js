// Scene 2 — a big intimidating man in a plaid shirt walking down a small-town street at dusk.
'use strict';
SCENES.street = (() => {
  const VX = 540, VY = 1040, F = 900, CH = 260; const INK = '#1c1020';
  const pj = (X, Y, Z) => [VX + X * F / Z, VY + Y * F / Z];
  const quad = (a, b, c, d, bow = 2, seed = 1) => wpoly([...a, ...b, ...c, ...d], bow, seed);
  const HAZE = '#e98a72';
  const hz = (c, z, k = 0.85) => mixh(c, HAZE, clamp(z / 4200) * k);

  function sky(x) {
    x.fillStyle = lin(x, 0, -360, 0, VY + 40, [[0, '#1b1840'], [0.3, '#4a2a66'], [0.55, '#a8487a'], [0.75, '#f07a52'], [0.9, '#ffb466'], [1, '#ffe0a0']]); x.fillRect(-360, -360, 1800, VY + 400);
    glow(x, VX, VY - 30, 700, 'rgba(255,190,110,0.55)'); glow(x, VX, VY - 30, 220, 'rgba(255,240,200,0.9)');
    x.fillStyle = '#fff4d0'; x.fill(ellipse(VX, VY - 40, 64, 64, 0, 1, 20));
    const r = rng(3); // streaky clouds lit from below
    for (let i = 0; i < 11; i++) {
      const cy = -250 + r() * 1050, cx = -300 + r() * 1700, w = 160 + r() * 300, h = 45 + r() * 50; const k = clamp((cy + 200) / 1100);
      const n = 7, pts = []; for (let k = 0; k <= n; k++) { const a = k / n; pts.push(cx - w + 2 * w * a, cy - h * (0.35 + 0.65 * Math.sin(Math.PI * a)) * (0.75 + 0.45 * r())); }
      pts.push(cx + w * 0.8, cy + h * 0.18, cx, cy + h * 0.26, cx - w * 0.8, cy + h * 0.18); const P = blob(pts, 8, i);
      toon(x, P, { base: mixh('#5a2f6a', '#e0607a', k), shade: mixh('#3a2050', '#a04070', k), so: 22, L: [0, -1], rim: mixh('#ff9a7a', '#ffd090', k), ro: 9, R: [0, 1], line: 0 });
    }
    // far hills + treeline
    [[VY - 10, '#c46a7c', 7], [VY + 10, '#9a4a72', 9]].forEach(([y, c, s]) => {
      const pts = []; for (let px = -380; px <= 1460; px += 40) pts.push(px, y - 30 - Math.abs(fbm(px * 0.004, s)) * 120 - Math.abs(hash(px + s)) * 14);
      pts.push(1460, y + 200, -380, y + 200); x.fillStyle = c; x.fill(wpoly(pts, 3, s));
    });
  }

  function town(x) {
    // ground
    x.fillStyle = lin(x, 0, VY, 0, 2300, [[0, '#b06a78'], [0.12, '#7a4a6a'], [0.5, '#4a3256'], [1, '#2e2240']]); x.fillRect(-360, VY - 2, 1800, 1300);
    // sidewalks
    [-1, 1].forEach(s => {
      x.fillStyle = s < 0 ? '#6a4a6a' : '#5e4264'; x.fill(quad(pj(s * 300, CH, 260), pj(s * 300, CH, 6000), pj(s * 460, CH, 6000), pj(s * 460, CH, 260), 0, 1));
      x.fillStyle = s < 0 ? '#9a6a7a' : '#8a5a78'; x.fill(quad(pj(s * 300, CH, 260), pj(s * 300, CH, 6000), pj(s * 310, CH - 12, 6000), pj(s * 310, CH - 12, 260), 0, 2));
    });
    // glowing reflection of sun on asphalt
    x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = lin(x, 0, VY, 0, 1900, [[0, 'rgba(255,190,120,0.55)'], [1, 'rgba(255,150,120,0)']]); x.fill(quad(pj(-120, CH, 6000), pj(120, CH, 6000), pj(260, CH, 280), pj(-260, CH, 280), 0, 3)); x.restore();
    // centre dashes
    for (let z = 300; z < 5000; z += 260) { x.fillStyle = mix('#e8b04a', HAZE, clamp(z / 4000) * 0.7, 0.85); x.fill(quad(pj(-6, CH, z), pj(6, CH, z), pj(6, CH, z + 120), pj(-6, CH, z + 120), 0, z)); }
    // cracks / asphalt strokes
    const r = rng(8); for (let i = 0; i < 40; i++) { const z = 300 + r() * 2500, X = (r() - 0.5) * 560; const a = pj(X, CH, z), b = pj(X + (r() - .5) * 80, CH, z + 60 + r() * 100); brush(x, [a[0], a[1], (a[0] + b[0]) / 2 + (r() - .5) * 10, (a[1] + b[1]) / 2, b[0], b[1]], 3, 'rgba(30,18,40,0.35)', i); }
    // buildings, far -> near, both sides
    const B = []; [-1, 1].forEach(s => { const rr = rng(s > 0 ? 41 : 42); let z = 300; while (z < 5200) { const d = 380 + rr() * 260; B.push({ s, z0: z, z1: z + d, h: 330 + rr() * 280, c: ['#8a3b2e', '#b58a3a', '#3f6e6a', '#c9b48a', '#56607a', '#9a5a3a', '#6a4a7a'][rr() * 7 | 0], aw: ['#b8302a', '#2f6a5a', '#c99a3a', '#3a4a8a'][rr() * 4 | 0], lit: rr(), seed: rr() * 1e6 | 0 }); z += d + (rr() < 0.3 ? 120 + rr() * 200 : 0); } });
    B.sort((a, b) => b.z1 - a.z1);
    for (const b of B) {
      const X = b.s * 470, Xb = b.s * 900, top = CH - b.h, zm = (b.z0 + b.z1) / 2;
      // end wall facing the camera (in shadow, backlit)
      toon(x, quad(pj(X, CH, b.z0), pj(Xb, CH, b.z0), pj(Xb, top, b.z0), pj(X, top, b.z0), 2, b.seed), { base: hz(mixh(b.c, '#2a1840', 0.55), b.z0, 0.7), line: 3, ink: hz(INK, b.z0, 0.6) });
      // facade facing the street
      const fac = quad(pj(X, CH, b.z1), pj(X, CH, b.z0), pj(X, top, b.z0), pj(X, top, b.z1), 2, b.seed + 1);
      const [fx0, fy0] = pj(X, top, b.z0), [fx1] = pj(X, top, b.z1);
      toon(x, fac, { base: hz(mixh(b.c, '#3a2050', 0.18), zm), line: 3.5, ink: hz(INK, zm, 0.6), after: q => {
        q.fillStyle = lin(q, fx1, 0, fx0, 0, [[0, 'rgba(255,170,110,0.45)'], [1, 'rgba(40,20,60,0.35)']]); q.fill(fac); // grazing sun -> warm far end
        q.fillStyle = 'rgba(30,15,40,0.35)'; q.fill(quad(pj(X, top, b.z1), pj(X, top, b.z0), pj(X, top + 34, b.z0), pj(X, top + 34, b.z1), 0, 2)); // cornice shadow
        // clapboard lines
        for (let y = top + 50; y < CH - 200; y += 26) { const a = pj(X, y, b.z0), c = pj(X, y, b.z1); q.strokeStyle = `rgba(30,15,40,${0.16 * (1 - clamp(zm / 4000))})`; q.lineWidth = 1.5; q.beginPath(); q.moveTo(a[0], a[1]); q.lineTo(c[0], c[1]); q.stroke(); }
      } });
      // upper windows
      if (b.h > 400) { const n = 2 + (b.z1 - b.z0 > 500 ? 1 : 0); for (let i = 0; i < n; i++) { const za = b.z0 + (b.z1 - b.z0) * (i + 0.25) / n, zb = b.z0 + (b.z1 - b.z0) * (i + 0.75) / n; const lit = (b.lit * 7 + i) % 1 < 0.45; const wc = lit ? '#ffd27a' : '#ff9a6a';
        toon(x, quad(pj(X, top + 70, za), pj(X, top + 70, zb), pj(X, top + 190, zb), pj(X, top + 190, za), 1, b.seed + i), { base: hz(wc, zm, 0.4), line: 3, ink: hz(INK, zm, 0.6), after: q => { q.fillStyle = 'rgba(60,30,60,0.35)'; q.fill(quad(pj(X, top + 70, za), pj(X, top + 70, zb), pj(X, top + 110, zb), pj(X, top + 110, za), 0, 1)); } });
        if (lit) { const c = pj(X, top + 130, (za + zb) / 2); glow(x, c[0], c[1], 260 * F / zm * 0.25, 'rgba(255,200,110,0.35)'); } } }
      // shop window + door + striped awning
      const za = b.z0 + 40, zb = b.z1 - 40;
      toon(x, quad(pj(X, CH - 190, za), pj(X, CH - 190, zb), pj(X, CH - 20, zb), pj(X, CH - 20, za), 1, b.seed + 9), { base: hz(b.lit > 0.5 ? '#ffc870' : '#4a3a6a', zm, 0.5), line: 3, ink: hz(INK, zm, 0.6) });
      const XA = b.s * 350; const ns = 8;
      for (let i = 0; i < ns; i++) { const z0 = b.z0 + (b.z1 - b.z0) * i / ns, z1 = b.z0 + (b.z1 - b.z0) * (i + 1) / ns; x.fillStyle = hz(i % 2 ? '#e8dcc0' : b.aw, zm, 0.75); x.fill(quad(pj(X, CH - 260, z0), pj(X, CH - 260, z1), pj(XA, CH - 200, z1), pj(XA, CH - 200, z0), 0, i)); }
      ink(x, quad(pj(X, CH - 260, b.z0), pj(X, CH - 260, b.z1), pj(XA, CH - 200, b.z1), pj(XA, CH - 200, b.z0), 1, 3), 2.5, hz(INK, zm, 0.6));
      // sign board on the false front
      if (b.h > 360) { const zs = b.z0 + (b.z1 - b.z0) * 0.15, ze = b.z1 - (b.z1 - b.z0) * 0.15; toon(x, quad(pj(X, CH - 320, zs), pj(X, CH - 320, ze), pj(X, CH - 280, ze), pj(X, CH - 280, zs), 1, b.seed + 5), { base: hz('#e8d4a8', zm, 0.6), line: 2.5, ink: hz(INK, zm, 0.6) }); }
    }
    // telephone poles (right) and street lamps (left)
    let prev = null;
    for (let z = 4800; z >= 500; z -= 700) {
      const X = 380, top = CH - 820; const a = pj(X, CH, z), b = pj(X, top, z); const w = Math.max(2, 22 * F / z); const c = hz('#24142c', z, 0.75);
      x.fillStyle = c; x.fill(wpoly([a[0] - w / 2, a[1], a[0] + w / 2, a[1], b[0] + w * 0.35, b[1], b[0] - w * 0.35, b[1]], 1, z));
      const ca = pj(X - 110, top + 40, z), cb = pj(X + 110, top + 40, z); x.strokeStyle = c; x.lineWidth = w * 0.5; x.beginPath(); x.moveTo(ca[0], ca[1]); x.lineTo(cb[0], cb[1]); x.stroke();
      const tips = [pj(X - 100, top + 36, z), pj(X + 100, top + 36, z), pj(X - 40, top + 36, z)];
      if (prev) { x.strokeStyle = hz('#24142c', z, 0.6); x.lineWidth = 1.6; tips.forEach((t, i) => { const p = prev[i]; x.beginPath(); x.moveTo(p[0], p[1]); x.quadraticCurveTo((p[0] + t[0]) / 2, (p[1] + t[1]) / 2 + 40 * F / z, t[0], t[1]); x.stroke(); }); }
      prev = tips;
    }
    for (let z = 4400; z >= 900; z -= 1000) {
      const X = -380, top = CH - 520; const a = pj(X, CH, z), b = pj(X, top, z), w = Math.max(2, 14 * F / z); const c = hz('#24142c', z, 0.7);
      x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); const h = pj(X + 70, top + 10, z); x.quadraticCurveTo(b[0], b[1] - w * 2, h[0], h[1]); x.stroke();
      glow(x, h[0], h[1] + w, 220 * F / z, 'rgba(255,214,140,0.7)'); x.fillStyle = '#fff0c8'; x.fill(ellipse(h[0], h[1] + w * 0.8, w * 1.4, w * 0.7, 0, 1, 10));
    }
  }

  function man(x, t) {
    const DUSK = '#2a1f45', mk = c => mixh(c, DUSK, 0.38); const RIM = '#ffb070', RIM2 = '#ff8a6a';
    const R = [1, -0.25], R2 = [-1, -0.25], L = [0, -1];
    const ph = t * Math.PI * 2 / 1.1; // one stride cycle = 1.1 s
    const bob = -Math.abs(Math.sin(ph)) * 14, sway = Math.sin(ph) * 0.03;
    const u = t / 3.5, sc = lerp(0.64, 0.76, u), fy = lerp(1650, 1760, u);
    const T = { base: '', line: 7, ink: INK, R, R2, rim: RIM, rim2: RIM2, ro: 10, ro2: 8, L };
    // long cast shadow toward camera
    x.save(); x.fillStyle = 'rgba(30,12,40,0.55)'; x.fill(blob([VX - 80 * sc, fy - 5, VX + 80 * sc, fy - 5, VX + 260, 2400, VX - 220, 2400], 6, 3)); x.restore();
    x.save(); x.translate(VX + Math.sin(ph) * 10, fy); x.scale(sc, sc);
    // legs
    [-1, 1].forEach(s => {
      const lift = Math.max(0, Math.sin(ph + (s > 0 ? Math.PI : 0))); const fl = -lift * 46, fs = 1 + lift * 0.08;
      const leg = blob([s * 30, -540, s * 190, -545, s * 175, -300, s * 160 + s * 4, -90 + fl, s * 55, -90 + fl, s * 45, -300], 3, s + 3);
      toon(x, leg, { ...T, base: mk('#2f4472'), shade: mk('#1a2040'), so: 30, after: q => { q.strokeStyle = 'rgba(160,190,255,0.25)'; q.lineWidth = 4; q.beginPath(); q.moveTo(s * 110, -520); q.lineTo(s * 108, -120 + fl); q.stroke(); brush(q, [s * 70, -330, s * 110, -315, s * 150, -330], 5, 'rgba(20,20,50,0.5)', s); } });
      x.save(); x.translate(s * 108, -40 + fl); x.scale(fs, fs);
      toon(x, blob([-75, -60, 75, -60, 92, 0, 70, 32, -70, 32, -92, 0], 2, s + 7), { ...T, base: mk('#5a3424'), shade: mk('#2e1a1a'), so: 16 });
      x.restore();
    });
    x.save(); x.translate(0, bob); x.rotate(sway);
    // belt
    toon(x, wpoly([-205, -585, 205, -585, 200, -530, -200, -530], 2, 4), { ...T, base: mk('#3a2418'), shade: mk('#1e1214'), so: 10, line: 6 });
    toon(x, wrect(-34, -582, 68, 50, 2, 5), { ...T, base: mk('#c9a050'), shade: mk('#6a4a2a'), so: 10, line: 5 });
    // arms (behind torso edge)
    [-1, 1].forEach(s => {
      const sw = Math.sin(ph + (s > 0 ? 0 : Math.PI)); // arm swings opposite to leg
      x.save(); x.translate(s * 262, -890); x.rotate(-s * 0.1 + sw * 0.07 * s); x.scale(0.86, 0.86);
      const fsc = 1 + Math.max(0, sw) * 0.08;
      toon(x, blob([-s * 30, 0, s * 70, 10, s * 95, 200, s * 70, 330, -s * 40, 330, -s * 60, 160], 3, s + 9), { ...T, base: mk('#a3302a'), shade: mk('#4a1820'), so: 34, inner: q => plaid(q, mk) });
      toon(x, blob([-s * 30, 320, s * 70, 316, s * 80, 470, s * 40, 560, -s * 26, 560, -s * 44, 450], 3, s + 11), { ...T, base: mk('#d89a74'), shade: mk('#7a4a50'), so: 26, after: q => { for (let k = 0; k < 6; k++) brush(q, [s * (k * 12 - 20), 380 + k * 20, s * (k * 12 - 12), 392 + k * 20], 3, 'rgba(40,20,20,0.5)', k); } });
      toon(x, wpoly([-s * 50, 300, s * 90, 300, s * 92, 352, -s * 52, 352], 2, s + 12), { ...T, base: mk('#b8403a'), shade: mk('#4a1820'), so: 10, line: 6 }); // rolled cuff
      x.save(); x.translate(s * 22, 590); x.scale(fsc, fsc); toon(x, blob([-58, -40, 58, -44, 70, 20, 50, 58, -50, 58, -68, 18], 2, s + 13), { ...T, base: mk('#d08a68'), shade: mk('#7a4a50'), so: 18, after: q => { for (let k = 0; k < 3; k++) brush(q, [-40 + k * 30, -10, -36 + k * 30, 40], 3, 'rgba(40,20,20,0.6)', k); } }); x.restore();
      x.restore();
    });
    // torso
    const torso = blob([-120, -935, -275, -900, -300, -770, -258, -600, -205, -560, 205, -560, 258, -600, 300, -770, 275, -900, 120, -935], 3, 6);
    toon(x, torso, { ...T, base: mk('#a3302a'), shade: mk('#4a1820'), so: 50, inner: q => plaid(q, mk), after: q => { brush(q, [0, -880, 4, -700, 0, -570], 5, 'rgba(20,8,16,0.6)', 2); for (let k = 0; k < 4; k++) { q.fillStyle = mk('#e8dcc0'); q.fill(ellipse(16, -840 + k * 75, 7, 7, 0, k, 8)); } brush(q, [-200, -640, -60, -610, 60, -610, 200, -640], 8, 'rgba(20,8,30,0.4)', 4); } });
    // undershirt V + collar
    toon(x, wpoly([-70, -935, 70, -935, 0, -845], 1, 2), { ...T, base: mk('#9a9aa8'), shade: mk('#4a4a60'), so: 10, line: 5 });
    [-1, 1].forEach(s => toon(x, wpoly([s * 20, -950, s * 130, -940, s * 110, -880, s * 8, -850], 2, s + 15), { ...T, base: mk('#b8382e'), shade: mk('#4a1820'), so: 12, inner: q => plaid(q, mk), line: 6 }));
    // neck + head (small head on a huge body reads "intimidating")
    toon(x, blob([-74, -1000, 74, -1000, 92, -935, -92, -935], 2, 7), { ...T, base: mk('#c98a6a'), shade: mk('#6a3a48'), so: 30 });
    x.save(); x.translate(0, -1050); x.rotate(Math.sin(t * 0.7) * 0.03);
    [-1, 1].forEach(s => toon(x, ellipse(s * 82, 8, 18, 28, 2, s + 20), { ...T, base: mk('#c98a6a'), shade: mk('#6a3a48'), so: 8, line: 5 }));
    toon(x, blob([0, -110, 72, -96, 92, -20, 90, 50, 64, 100, 0, 116, -64, 100, -90, 50, -92, -20, -72, -96], 2, 8), { ...T, base: mk('#d4967a'), shade: mk('#6a3a48'), so: 30, line: 6 });
    // eyes in cap shadow: just two cold glints under a heavy brow
    x.fillStyle = 'rgba(20,10,30,0.55)'; x.fill(blob([-92, -40, 92, -40, 88, 12, 0, 4, -88, 12], 1, 9));
    [-1, 1].forEach(s => { x.fillStyle = '#f4e6d0'; x.fill(ellipse(s * 34, -8, 11, 5.5, 0, s, 8)); x.fillStyle = '#1a0c10'; x.fill(ellipse(s * 33, -8, 4.5, 4.5, 0, s, 8)); brush(x, [s * 60, -28, s * 34, -18, s * 10, -12], 9, INK, s + 30); });
    toon(x, blob([-14, -6, 14, -6, 22, 36, 0, 44, -22, 36], 1, 10), { ...T, base: mk('#c07a62'), shade: mk('#6a3a48'), so: 8, line: 4.5 });
    // beard
    toon(x, blob([-92, 10, -70, 40, -40, 50, 0, 46, 40, 50, 70, 40, 92, 10, 90, 80, 50, 140, 0, 156, -50, 140, -90, 80], 3, 11), { ...T, base: mk('#4a2c1e'), shade: mk('#1e1014'), so: 16, line: 6, after: q => { for (let k = 0; k < 14; k++) brush(q, [-80 + k * 12, 70 + (k % 3) * 8, -78 + k * 12, 110 + (k % 4) * 8], 3, 'rgba(10,4,8,0.45)', k); } });
    brush(x, [-30, 78, 0, 72, 30, 78], 7, '#1a0a0c', 12); // scowl
    // trucker cap
    toon(x, blob([-96, -36, -98, -86, -60, -128, 0, -140, 60, -128, 98, -86, 96, -36], 2, 13), { ...T, base: mk('#2f3a4a'), shade: mk('#141a26'), so: 20, line: 6, after: q => { q.fillStyle = mk('#e8dcc0'); q.fill(wrect(-40, -116, 80, 44, 2, 3)); } });
    toon(x, blob([-110, -40, 110, -40, 120, -18, 0, -8, -120, -18], 2, 14), { ...T, base: mk('#232c3a'), shade: mk('#0e121a'), so: 8, line: 6 });
    x.restore();
    x.restore(); x.restore();
  }
  function plaid(q, mk) {
    q.save(); q.globalAlpha = 0.5; q.fillStyle = mk('#2a0e10');
    for (let y = -1200; y < 800; y += 72) q.fillRect(-500, y, 1000, 26);
    for (let x0 = -500; x0 < 500; x0 += 72) q.fillRect(x0, -1200, 26, 2000);
    q.globalAlpha = 0.35; q.fillStyle = mk('#f0a080'); for (let y = -1200; y < 800; y += 72) q.fillRect(-500, y + 44, 1000, 4); for (let x0 = -500; x0 < 500; x0 += 72) q.fillRect(x0 + 44, -1200, 4, 2000);
    q.restore();
  }

  return {
    grade: { warm: '#ff8a3c', warmA: 0.35, wx: VX, wy: VY - 100, cool: '#241a5a', cool2: '#5a2a6a', coolA: 0.4, bloom: 0.5, vig: 0.6, vigc: '30,12,40', lift: '#1a1024', grain: 0.07, paper: 0.3 },
    draw(ctx, t, cam) {
      drawLayer(ctx, cam, 0.08, 'street_sky', sky);
      drawLayer(ctx, cam, 0.55, 'street_town', town);
      liveLayer(ctx, cam, 1.0, x => man(x, t));
    },
  };
})();
