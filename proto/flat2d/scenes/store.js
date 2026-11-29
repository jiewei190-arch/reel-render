// Scene 1 — general store, old shopkeeper behind the counter with a candy jar.
'use strict';
SCENES.store = (() => {
  const WIN_L = [-0.62, -0.78], LAMP_R = [0.85, -0.5];
  const INK = '#2a160d';
  function wall(x) {
    x.fillStyle = lin(x, 0, -360, 0, 1500, [[0, '#4a2a1e'], [0.5, '#7b4a30'], [1, '#5e3826']]); x.fillRect(-360, -360, 1800, 1900);
    const r = rng(11);
    for (let px = -360; px < 1440; px += 64 + r() * 26) { // planks
      brush(x, [px, -360, px + (r() - .5) * 8, 300, px + (r() - .5) * 8, 900, px + (r() - .5) * 6, 1500], 5, 'rgba(35,16,8,0.45)', r() * 1e6 | 0);
      for (let k = 0; k < 3; k++) { const ky = r() * 1500 - 300, kx = px + 20 + r() * 30; x.fillStyle = 'rgba(40,18,8,0.25)'; x.fill(ellipse(kx, ky, 5 + r() * 5, 10 + r() * 10, 2, r() * 1e5 | 0, 8)); }
      x.fillStyle = 'rgba(255,190,130,0.05)'; x.fillRect(px + 6, -360, 14, 1900);
    }
    // window (left)
    const wx = -320, wy = 110, ww = 430, wh = 860;
    toon(x, wrect(wx - 30, wy - 30, ww + 60, wh + 60, 4, 3), { base: '#3a2216', line: 5, ink: INK });
    x.save(); x.clip(wrect(wx, wy, ww, wh, 3, 4));
    x.fillStyle = lin(x, 0, wy, 0, wy + wh, [[0, '#ffe7b8'], [0.55, '#ffd08a'], [1, '#f2a565']]); x.fillRect(wx, wy, ww, wh);
    // the street outside, washed out by light
    x.fillStyle = 'rgba(214,140,96,0.45)'; x.fill(wpoly([wx, wy + 520, wx + 120, wy + 520, wx + 120, wy + 380, wx + 260, wy + 380, wx + 260, wy + 470, wx + ww, wy + 470, wx + ww, wy + wh, wx, wy + wh], 4, 9));
    x.fillStyle = 'rgba(255,250,230,0.6)'; x.fillRect(wx, wy, ww, wh * 0.4); x.restore();
    x.strokeStyle = '#3a2216'; x.lineWidth = 18; x.beginPath(); x.moveTo(wx + ww / 2, wy); x.lineTo(wx + ww / 2, wy + wh); for (let k = 1; k < 3; k++) { x.moveTo(wx, wy + wh * k / 3); x.lineTo(wx + ww, wy + wh * k / 3); } x.stroke();
    // shelves with stock
    const rows = [250, 480, 710, 940];
    rows.forEach((sy, ri) => {
      let px = 170; const rr = rng(100 + ri);
      while (px < 1460) {
        const kind = rr(); const hue = ['#c0392b', '#d68a2e', '#3c6e8f', '#5e8a4a', '#d9c27a', '#8e4a7a', '#b5553a', '#e0d3b0'][rr() * 8 | 0];
        const c = mixh(hue, '#6a4a3a', 0.22); let w;
        if (kind < 0.3) { // jar
          w = 62 + rr() * 22; const h = 90 + rr() * 40;
          toon(x, blob([px, sy, px + w, sy, px + w + 2, sy - h * 0.9, px + w - 6, sy - h, px + 6, sy - h, px - 2, sy - h * 0.9], 2, rr() * 1e5 | 0), { base: mixh(c, '#f3e6c8', 0.25), shade: shadeOf(c, 0.4), so: 14, L: WIN_L, rim: '#ffe2b0', ro: 4, R: LAMP_R, line: 3.5, ink: INK,
            after: q => { q.fillStyle = 'rgba(255,255,255,0.35)'; q.fillRect(px + 10, sy - h + 14, 7, h - 30); } });
          toon(x, wrect(px + 2, sy - h - 16, w - 4, 18, 2, rr() * 1e5 | 0), { base: '#b89a5a', shade: '#7a5a3a', so: 6, L: WIN_L, line: 3, ink: INK });
        } else if (kind < 0.6) { // can
          w = 50 + rr() * 8; const h = 74 + rr() * 16;
          toon(x, wrect(px, sy - h, w, h, 2, rr() * 1e5 | 0), { base: '#b7b2a8', shade: '#6d6680', so: 12, L: WIN_L, line: 3.5, ink: INK,
            after: q => { q.fillStyle = c; q.fillRect(px, sy - h * 0.75, w, h * 0.5); q.fillStyle = 'rgba(255,240,210,0.5)'; q.fillRect(px + w * 0.3, sy - h * 0.6, w * 0.4, h * 0.2); q.fillStyle = 'rgba(40,20,60,0.3)'; q.fillRect(px + w - 12, sy - h, 12, h); } });
        } else if (kind < 0.85) { // box
          w = 74 + rr() * 40; const h = 100 + rr() * 60;
          toon(x, wrect(px, sy - h, w, h, 3, rr() * 1e5 | 0), { base: c, shade: shadeOf(c, 0.45), so: 18, L: WIN_L, rim: rimOf(c, 0.5), ro: 4, R: LAMP_R, line: 3.5, ink: INK,
            after: q => { q.fillStyle = 'rgba(255,240,210,0.7)'; q.fill(ellipse(px + w / 2, sy - h * 0.55, w * 0.3, h * 0.14, 2, 5, 8)); q.fillStyle = mixh(c, '#000', 0.35); q.fillRect(px, sy - h * 0.2, w, 8); } });
        } else { // bottle
          w = 34; const h = 130 + rr() * 30; const bc = ['#3d6b3a', '#6b3a1f', '#2f4f6f'][rr() * 3 | 0];
          toon(x, blob([px, sy, px + w, sy, px + w, sy - h * 0.6, px + w * 0.7, sy - h * 0.75, px + w * 0.65, sy - h, px + w * 0.35, sy - h, px + w * 0.3, sy - h * 0.75, px, sy - h * 0.6], 1, rr() * 1e5 | 0), { base: bc, shade: shadeOf(bc, 0.5), so: 8, L: WIN_L, rim: '#ffd9a0', ro: 3, R: LAMP_R, line: 3, ink: INK,
            after: q => { q.fillStyle = 'rgba(255,255,255,0.3)'; q.fillRect(px + 6, sy - h * 0.55, 5, h * 0.45); q.fillStyle = '#e8dcc0'; q.fillRect(px, sy - h * 0.4, w, h * 0.18); } });
        }
        px += w + 6 + rr() * 14;
      }
      // shelf board + shadow under it
      x.fillStyle = lin(x, 0, sy + 22, 0, sy + 90, [[0, 'rgba(25,10,20,0.55)'], [1, 'rgba(25,10,20,0)']]); x.fillRect(150, sy + 22, 1300, 70);
      toon(x, wrect(150, sy, 1320, 24, 3, 40 + ri), { base: '#8a5634', shade: '#5a3226', so: 8, L: [0, -1], rim: '#e8a070', ro: 4, R: [0, -1], line: 4, ink: INK });
    });
    // hanging lamp cord + shade
    x.strokeStyle = '#1e120c'; x.lineWidth = 5; x.beginPath(); x.moveTo(840, -360); x.lineTo(840, 70); x.stroke();
    toon(x, blob([800, 70, 880, 70, 960, 170, 720, 170], 3, 7), { base: '#2f5a46', shade: '#1c3330', so: 22, L: [-0.8, -0.6], rim: '#9fd0a0', ro: 5, R: LAMP_R, line: 5, ink: INK });
    x.fillStyle = '#fff2c0'; x.fill(ellipse(840, 172, 118, 16, 2, 4, 12));
    // lower cabinet behind the counter
    toon(x, wrect(-360, 1080, 1800, 500, 4, 77), { base: '#5e3624', shade: '#3e2020', so: 0, line: 5, ink: INK });
    for (let k = 0; k < 9; k++) toon(x, wrect(-330 + k * 200, 1110, 170, 150, 3, 90 + k), { base: '#6e4128', shade: '#442424', so: 12, L: WIN_L, rim: '#c07a50', ro: 3, R: LAMP_R, line: 4, ink: INK, after: q => { q.fillStyle = '#c9a050'; q.fill(ellipse(-245 + k * 200, 1185, 10, 7, 1, k, 8)); } });
  }

  function counter(x) {
    x.translate(0, 48);
    // counter top (slight perspective slab) + front
    toon(x, wpoly([-360, 1290, 1440, 1290, 1440, 1350, -360, 1350], 3, 5), { base: '#b0703e', shade: '#7a4630', so: 0, line: 6, ink: INK, after: q => { q.fillStyle = lin(q, 0, 1290, 0, 1350, [[0, 'rgba(255,220,170,0.55)'], [1, 'rgba(255,220,170,0)']]); q.fillRect(-360, 1290, 1800, 60); } });
    toon(x, wrect(-360, 1350, 1800, 960, 4, 6), { base: '#7d4a2c', line: 6, ink: INK, after: q => {
      q.fillStyle = lin(q, 0, 1350, 0, 1500, [[0, 'rgba(20,8,20,0.55)'], [1, 'rgba(20,8,20,0)']]); q.fillRect(-360, 1350, 1800, 150);
    } });
    const r = rng(55);
    for (let k = 0; k < 7; k++) { const px = -300 + k * 260; toon(x, wrect(px, 1420, 210, 420, 4, 60 + k), { base: '#8b5432', shade: '#4e2a26', so: 16, L: WIN_L, rim: '#d08a58', ro: 4, R: LAMP_R, line: 4.5, ink: INK }); for (let g = 0; g < 5; g++) brush(x, [px + 30 + r() * 150, 1440, px + 40 + r() * 140, 1600, px + 30 + r() * 150, 1820], 4, 'rgba(50,24,12,0.35)', k * 10 + g); }
    // bottom shadow + kick plate
    x.fillStyle = 'rgba(20,8,16,0.5)'; x.fillRect(-360, 1880, 1800, 400);
    // candy jar
    const jx = 270, jy = 1300;
    x.fillStyle = 'rgba(30,12,20,0.35)'; x.fill(ellipse(jx + 10, jy + 4, 140, 16, 2, 3, 12));
    const jar = blob([jx - 120, jy - 10, jx - 135, jy - 120, jx - 128, jy - 250, jx - 92, jy - 300, jx + 92, jy - 300, jx + 128, jy - 250, jx + 135, jy - 120, jx + 120, jy - 10, jx, jy + 2], 2, 21);
    x.save(); x.clip(jar);
    x.fillStyle = 'rgba(230,240,235,0.25)'; x.fill(jar);
    const cr = rng(9); const cols = ['#e8423a', '#ffb52e', '#3fa66b', '#ff6fa8', '#5a8cf0', '#fff1a0', '#a058d0'];
    for (let i = 0; i < 70; i++) { const cx = jx - 125 + cr() * 250, cy = jy - 10 - Math.pow(cr(), 0.8) * 200, rr = 18 + cr() * 10; const c = cols[cr() * cols.length | 0];
      toon(x, ellipse(cx, cy, rr, rr * (0.8 + cr() * 0.3), 3, i, 9), { base: c, shade: shadeOf(c, 0.45), so: 9, L: WIN_L, rim: '#fff', ro: 3, R: LAMP_R, line: 2.5, ink: '#3a1a14', after: q => { if (cr() < 0.5) { q.strokeStyle = 'rgba(255,255,255,0.8)'; q.lineWidth = 4; q.beginPath(); q.moveTo(cx - rr, cy); q.quadraticCurveTo(cx, cy - rr * 0.8, cx + rr, cy); q.stroke(); } } }); }
    x.fillStyle = lin(x, jx - 130, 0, jx + 130, 0, [[0, 'rgba(255,255,255,0.0)'], [0.15, 'rgba(255,255,255,0.45)'], [0.25, 'rgba(255,255,255,0.05)'], [0.85, 'rgba(120,180,200,0.15)'], [1, 'rgba(255,255,255,0.35)']]); x.fill(jar);
    x.restore(); ink(x, jar, 5, INK);
    toon(x, blob([jx - 100, jy - 300, jx + 100, jy - 300, jx + 104, jy - 340, jx - 104, jy - 340], 2, 4), { base: '#c9a34a', shade: '#8a6430', so: 10, L: WIN_L, rim: '#fff0b0', ro: 4, R: LAMP_R, line: 5, ink: INK });
    toon(x, ellipse(jx, jy - 352, 30, 18, 2, 5), { base: '#d9b452', shade: '#8a6430', so: 8, L: WIN_L, line: 4, ink: INK });
    // little hand-lettered tag
    x.save(); x.translate(jx + 40, jy - 150); x.rotate(0.12); toon(x, wrect(-50, -30, 110, 64, 3, 8), { base: '#f3e6c4', shade: '#c9b08a', so: 6, L: WIN_L, line: 3.5, ink: INK }); x.fillStyle = '#7a2018'; x.font = '30px Luckiest'; x.textAlign = 'center'; x.fillText('1¢', 5, 12); x.restore();
  }

  function register(x) { // foreground prop, right edge, darker (closer to camera, outside the key light)
    const bx = 860; const c = '#5a4a40';
    toon(x, wpoly([bx, 1310, bx + 420, 1310, bx + 420, 1000, bx + 380, 960, bx + 60, 960, bx + 20, 1020], 4, 3), { base: c, shade: '#2e2232', so: 30, L: WIN_L, rim: '#f0b070', ro: 6, R: [-0.6, -0.8], line: 6, ink: '#160c08' });
    toon(x, wpoly([bx + 60, 960, bx + 380, 960, bx + 340, 860, bx + 110, 860], 4, 4), { base: '#3a2e2c', shade: '#221822', so: 10, L: WIN_L, rim: '#ffc080', ro: 5, R: [-0.6, -0.8], line: 5, ink: '#160c08' });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) toon(x, ellipse(bx + 100 + j * 62, 1050 + i * 70, 22, 18, 2, i * 4 + j, 8), { base: '#e8dcc0', shade: '#8a7a80', so: 6, L: WIN_L, line: 3, ink: '#160c08' });
    x.fillStyle = '#ffcf6a'; x.font = '44px Luckiest'; x.fillText('$ .05', bx + 150, 930);
  }

  function oldMan(x, t) {
    const L = WIN_L, R = LAMP_R; const SK = '#eab08a', SKS = '#c98478', SKR = '#ffd6a8';
    const b = Math.sin(t * Math.PI * 2 / 2.9); // breath
    const look = smooth(1.5, 1.9, t) * (1 - smooth(2.7, 3.1, t)); // glance to the candy jar and back
    const blink = [0.85, 3.0].some(bt => t > bt && t < bt + 0.17) ? 1 : 0;
    const smile = smooth(2.9, 3.3, t);
    x.save(); x.translate(600, 790); x.scale(1.3, 1.3);
    // neck
    toon(x, blob([-58, 100, 58, 100, 74, 175, 0, 200, -74, 175], 2, 3), { base: SK, shade: SKS, so: 34, L, line: 5, ink: INK, after: q => { q.fillStyle = 'rgba(90,40,60,0.35)'; q.fillRect(-80, 100, 160, 45); } });
    // torso
    x.save(); x.translate(0, 180); x.scale(1 + b * 0.006, 1 + b * 0.014); x.translate(0, -180);
    toon(x, blob([-90, 165, -215, 205, -285, 290, -315, 470, 315, 470, 285, 290, 215, 205, 90, 165], 3, 2), { base: '#e8dcc0', shade: shadeOf('#e8dcc0', 0.38), so: 34, L, rim: '#fff0d0', ro: 8, R, line: 6, ink: INK });
    const vest = blob([-215, 222, -70, 196, 0, 345, 70, 196, 215, 222, 290, 310, 318, 470, -318, 470, -290, 310], 3, 3);
    toon(x, vest, { base: '#3e6a50', shade: '#24384a', so: 38, L, rim: '#a8e0b0', ro: 8, R, line: 6, ink: INK });
    [0, 1, 2].forEach(k => toon(x, ellipse(22, 372 + k * 32, 8, 8, 1, k, 8), { base: '#d8c070', shade: '#8a7030', so: 3, L, line: 2.5, ink: INK }));
    // collar + bow tie
    toon(x, wpoly([-70, 165, 0, 215, -30, 240, -95, 200], 2, 1), { base: '#f6eedc', shade: '#b8a8b0', so: 6, L, line: 4, ink: INK });
    toon(x, wpoly([70, 165, 0, 215, 30, 240, 95, 200], 2, 2), { base: '#f6eedc', shade: '#b8a8b0', so: 6, L, line: 4, ink: INK });
    toon(x, blob([0, 212, -58, 186, -66, 236, 0, 222, 66, 236, 58, 186], 2, 5), { base: '#b8302a', shade: '#6a1c2a', so: 10, L, rim: '#ff9a80', ro: 4, R, line: 4.5, ink: INK });
    toon(x, ellipse(0, 214, 13, 12, 1, 3, 8), { base: '#c8382e', shade: '#6a1c2a', so: 5, L, line: 3.5, ink: INK });
    // upper arms going down to the counter
    toon(x, blob([-250, 240, -320, 300, -350, 430, -300, 470, -230, 430, -215, 320], 3, 8), { base: '#e8dcc0', shade: shadeOf('#e8dcc0', 0.4), so: 30, L, rim: '#fff0d0', ro: 7, R, line: 6, ink: INK });
    toon(x, blob([250, 240, 320, 300, 350, 430, 300, 470, 230, 430, 215, 320], 3, 9), { base: '#e8dcc0', shade: shadeOf('#e8dcc0', 0.4), so: 30, L, rim: '#fff0d0', ro: 7, R, line: 6, ink: INK });
    x.restore();
    // head
    const hb = b * 4, rot = -0.05 * look + 0.02 * Math.sin(t * 1.1); const fx = -12 * look;
    x.save(); x.translate(0, hb); x.rotate(rot);
    [-1, 1].forEach(s => toon(x, ellipse(s * 150 + fx * 0.3, 12, 30, 44, 3, s + 5), { base: SK, shade: SKS, so: 14, L, rim: SKR, ro: 6, R, line: 5, ink: INK, after: q => brush(q, [s * 150, -10, s * 158, 10, s * 150, 30], 5, 'rgba(120,50,40,0.6)', 3) }));
    const head = blob([0, -150, 92, -140, 140, -80, 152, 0, 142, 72, 112, 122, 56, 152, 0, 160, -56, 152, -112, 122, -142, 72, -152, 0, -140, -80, -92, -140], 2.5, 4);
    toon(x, head, { base: SK, shade: SKS, so: 40, L, rim: SKR, ro: 9, R, line: 6, ink: INK, after: q => {
      q.fillStyle = 'rgba(255,255,255,0.35)'; q.fill(ellipse(-48 + fx * 0.3, -112, 46, 20, 3, 9)); // bald shine
      glow(q, -80 + fx, 52, 50, 'rgba(240,90,90,0.45)', 1, 'source-over'); glow(q, 80 + fx, 52, 50, 'rgba(240,90,90,0.4)', 1, 'source-over');
      [-1, 0, 1].forEach(k => brush(q, [-60 + fx, -95 + k * 16, 0 + fx, -100 + k * 16 - 4, 60 + fx, -95 + k * 16], 4, 'rgba(140,60,50,0.45)', k + 20)); // forehead lines
    } });
    // white side hair
    [-1, 1].forEach(s => toon(x, blob([s * 138, -78, s * 168, -60, s * 186, -20, s * 178, 30, s * 158, 52, s * 146, 20, s * 150, -30], 3, s + 30), { base: '#f2eee8', shade: '#a79ab8', so: 12, L, rim: '#fff', ro: 4, R, line: 4.5, ink: INK }));
    x.save(); x.translate(fx, 0);
    // eyes
    [-1, 1].forEach(s => {
      const ex = s * 58, ey = -8; const gx = -7 * look, gy = 3 * look;
      if (!blink) {
        toon(x, ellipse(ex, ey, 21, 15, 1.5, s + 40), { base: '#fbf6ee', shade: '#c8b8c8', so: 6, L: [0, 1], line: 3.5, ink: INK });
        x.fillStyle = '#4a2c1c'; x.fill(ellipse(ex + gx, ey + gy + 1, 10.5, 11, 0.5, 3, 10)); x.fillStyle = '#120806'; x.fill(ellipse(ex + gx, ey + gy + 1, 5.5, 6, 0, 3, 10));
        x.fillStyle = '#fff'; x.fill(ellipse(ex + gx - 4, ey + gy - 3, 3.5, 3.5, 0, 1, 8));
        brush(x, [ex - 24, ey - 6, ex, ey - 17 + smile * 2, ex + 24, ey - 6], 7, INK, s + 50); // upper lid
      } else brush(x, [ex - 24, ey + 2, ex, ey + 8, ex + 24, ey + 2], 7, INK, s + 51);
      brush(x, [ex - 18, ey + 24 - smile * 4, ex, ey + 30 - smile * 4, ex + 18, ey + 24 - smile * 4], 4, 'rgba(130,60,50,0.55)', s + 52); // bags
      brush(x, [ex + s * 34, ey - 4, ex + s * 46, ey + 2, ex + s * 52, ey + 6], 3.5, 'rgba(130,60,50,0.6)', s + 53); // crow's feet
      brush(x, [ex + s * 34, ey + 8, ex + s * 46, ey + 14, ex + s * 50, ey + 22], 3.5, 'rgba(130,60,50,0.6)', s + 54);
      // bushy eyebrows
      toon(x, blob([ex - s * 32, ey - 38, ex - s * 10, ey - 52, ex + s * 22, ey - 50, ex + s * 40, ey - 36, ex + s * 20, ey - 38, ex - s * 8, ey - 36], 3, s + 60), { base: '#f4f0ea', shade: '#a99ab8', so: 6, L, line: 4, ink: INK });
      // glasses
      const gl = ellipse(ex, ey + 2, 44, 40, 1, s + 70, 14);
      x.save(); x.globalAlpha = 0.16; x.fillStyle = '#fff8e0'; x.fill(gl); x.restore();
      x.save(); x.clip(gl); x.strokeStyle = 'rgba(255,255,255,0.6)'; x.lineWidth = 6; x.beginPath(); x.arc(ex, ey + 2, 34, Math.PI * 1.05, Math.PI * 1.35); x.stroke(); x.restore();
      ink(x, gl, 5.5, '#3a2416');
    });
    brush(x, [-18, -6, 0, -14, 18, -6], 5, '#3a2416', 4);
    // nose
    toon(x, blob([0, -8, 26, 18, 34, 48, 14, 62, -14, 62, -34, 48, -26, 18], 2, 8), { base: '#efa587', shade: '#b0606a', so: 14, L, rim: SKR, ro: 4, R, line: 5, ink: INK, after: q => { q.fillStyle = 'rgba(255,255,255,0.5)'; q.fill(ellipse(-8, 34, 8, 6, 1, 2, 8)); } });
    // mouth + mustache
    brush(x, [-30, 116 - smile * 4, 0, 124 + smile * 3, 30, 116 - smile * 4], 6, '#6a2a22', 9);
    toon(x, blob([-98, 82 - smile * 4, -66, 58, -20, 60, 0, 70, 20, 60, 66, 58, 98, 82 - smile * 4, 104, 106, 72, 96, 40, 104, 0, 94, -40, 104, -72, 96, -104, 106], 2.5, 10), { base: '#f6f2ec', shade: '#a99ab8', so: 12, L, rim: '#fff', ro: 4, R, line: 5, ink: INK,
      after: q => { for (let k = -3; k <= 3; k++) brush(q, [k * 24, 70, k * 26, 85, k * 28, 98], 3, 'rgba(150,140,175,0.6)', k + 80); } });
    brush(x, [-26, 140, 0, 146, 26, 140], 4, 'rgba(140,60,50,0.5)', 11); // chin crease
    x.restore(); x.restore();
    x.restore();
  }

  function hands(x, t) { // forearms + clasped hands resting on the counter (drawn over the counter top)
    const L = WIN_L, R = LAMP_R; const SK = '#eab08a', SKS = '#b06a6a';
    const tap = Math.max(0, Math.sin(t * Math.PI * 2 * 1.6)) * smooth(0.3, 0.6, t) * (1 - smooth(1.4, 1.6, t)) * 8;
    x.save(); x.translate(600, 790); x.scale(1.3, 1.3);
    toon(x, blob([-330, 400, -240, 410, -60, 440, -50, 480, -260, 480, -350, 460], 3, 12), { base: '#e8dcc0', shade: shadeOf('#e8dcc0', 0.4), so: 18, L, rim: '#fff0d0', ro: 6, R, line: 6, ink: INK });
    toon(x, blob([330, 400, 240, 410, 60, 440, 50, 480, 260, 480, 350, 460], 3, 13), { base: '#e8dcc0', shade: shadeOf('#e8dcc0', 0.4), so: 18, L, rim: '#fff0d0', ro: 6, R, line: 6, ink: INK });
    toon(x, blob([-80, 428, 10, 420, 70, 440, 76, 472, 20, 486, -70, 484, -96, 460], 2, 14), { base: SK, shade: SKS, so: 12, L, rim: '#ffd6a8', ro: 5, R, line: 5, ink: INK });
    for (let k = 0; k < 4; k++) { const fy = k === 1 ? -tap : 0; toon(x, blob([10 + k * 17, 424 + fy, 26 + k * 17, 420 + fy, 32 + k * 17, 470, 14 + k * 17, 474], 1, 20 + k), { base: SK, shade: SKS, so: 6, L, line: 4, ink: INK }); }
    x.restore();
  }

  function shaft(x, t) { // god-ray from the window + dust motes
    x.save(); x.globalCompositeOperation = 'screen';
    x.fillStyle = lin(x, -100, 300, 700, 1500, [[0, 'rgba(255,214,150,0.38)'], [0.6, 'rgba(255,190,120,0.12)'], [1, 'rgba(255,190,120,0)']]);
    x.fill(blob([-320, 120, 110, 120, 900, 1300, 400, 1500], 0, 1)); x.restore();
    const r = rng(5); x.save(); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) { const bx = r() * 700, by = 200 + r() * 1100; const px = bx + Math.sin(t * 0.6 + i) * 20 + t * 8, py = by - t * 12 + Math.cos(t * 0.8 + i * 2) * 14; x.fillStyle = `rgba(255,230,180,${0.25 + 0.35 * r()})`; x.beginPath(); x.arc(px, py, 1.5 + r() * 2.5, 0, 7); x.fill(); }
    x.restore();
    glow(x, 840, 200, 380 + Math.sin(t * 9) * 4, 'rgba(255,200,110,0.35)'); // lamp pool
  }

  return {
    grade: { warm: '#ff9a3c', warmA: 0.32, wx: 300, wy: 500, cool: '#2a1a50', coolA: 0.35, bloom: 0.38, vig: 0.6, vigc: '40,16,30', lift: '#1c0f14', grain: 0.07, paper: 0.3 },
    draw(ctx, t, cam) {
      drawLayer(ctx, cam, 0.82, 'store_wall', wall);
      liveLayer(ctx, cam, 0.92, x => oldMan(x, t));
      drawLayer(ctx, cam, 1.0, 'store_counter', counter);
      liveLayer(ctx, cam, 1.0, x => hands(x, t));
      drawLayer(ctx, cam, 1.18, 'store_register', register);
      liveLayer(ctx, cam, 0.9, x => shaft(x, t));
    },
  };
})();
