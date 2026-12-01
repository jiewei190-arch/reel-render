// Animated parchment map: Caribbean + American coast, Nassau pin, dotted raiding route drawn on, ship icon, year ticker.
import { W, H, clamp, lerp, ramp, ease, camera, text, rgba, lin, rad, noise, hash, rng, TAU } from '../engine/core.js';
import { glow, vignette, label, arrow, dust } from '../engine/fx.js';
import { at } from './storm.js';
const P = (lon, lat) => [(lon + 98) * 48 + 20, (37 - lat) * 46 + 60];
const LAND = {
  main: [[-104, 45], [-74, 45], [-74, 40.5], [-75.5, 38.5], [-76, 37], [-75.6, 35.6], [-76.5, 34.7], [-77.9, 33.9], [-79.2, 33.2], [-80.4, 32.4], [-81.2, 31.5], [-81.4, 30.4], [-80.6, 28.4], [-80.1, 26.6], [-80.4, 25.2], [-81.1, 25.1], [-81.8, 26.1], [-82.6, 27.6], [-82.8, 28.8], [-83.7, 29.9], [-85.3, 29.7], [-86.5, 30.4], [-88.5, 30.4], [-89.6, 30.2], [-89.3, 29.2], [-90.5, 29.1], [-92, 29.6], [-94, 29.6], [-95.3, 28.9], [-97, 27.8], [-97.4, 26], [-97.6, 24], [-97.7, 22], [-97.2, 20.5], [-96.2, 19.2], [-95, 18.6], [-94.5, 18.2], [-92.5, 18.6], [-91, 19], [-90.4, 20.5], [-90, 21.2], [-88.2, 21.6], [-87, 21.5], [-87.4, 20], [-87.8, 18.4], [-88.3, 17], [-88.9, 15.9], [-87.5, 15.8], [-85.5, 15.9], [-83.3, 15], [-83.5, 13], [-83.6, 11], [-82.5, 9.5], [-81, 8.8], [-79.5, 9.5], [-77.5, 8.6], [-76, 9.5], [-75.5, 10.6], [-74.2, 11.2], [-72, 11.8], [-71.5, 10.8], [-70, 12.2], [-68, 10.5], [-64, 10.6], [-61.8, 10.7], [-60, 8.5], [-56, 6], [-56, 0], [-104, 0]],
  cuba: [[-84.9, 21.9], [-84, 22.7], [-82.5, 23.1], [-80.5, 23.1], [-79.2, 22.5], [-77.6, 21.8], [-76, 21.2], [-74.2, 20.2], [-74.5, 20], [-75.8, 19.9], [-77.7, 19.8], [-77.2, 20.6], [-78.5, 21.5], [-80.5, 22], [-81.8, 22.2], [-82.8, 22.6], [-84.4, 21.8]],
  hisp: [[-74.4, 18.4], [-73, 19.9], [-71.7, 19.8], [-70, 19.7], [-68.4, 18.6], [-68.7, 18.2], [-70, 18.2], [-71.4, 17.6], [-72.8, 18.2], [-74.4, 18.3]],
  jam: [[-78.3, 18.4], [-77, 18.5], [-76.2, 18], [-76.9, 17.8], [-77.8, 17.9]],
  pr: [[-67.2, 18.5], [-65.6, 18.4], [-65.7, 18], [-67.2, 18]],
};
const DOTS = [[-78, 24.4, 0.5], [-77.35, 25.06, 0.25], [-78.4, 26.6, 0.45], [-77.2, 26.4, 0.4], [-76.2, 25.1, 0.35], [-76, 23.6, 0.3], [-75, 23, 0.3], [-73.3, 21.1, 0.3], [-61.4, 15.4, 0.25], [-61, 14.6, 0.25], [-61.2, 13.2, 0.2], [-61.7, 12.1, 0.2], [-61.8, 17.1, 0.2], [-62.7, 17.3, 0.2], [-59.5, 13.1, 0.2], [-64.7, 32.3, 0.2]];
const ROUTE = [[-77.35, 25.06], [-75.6, 23.2], [-74, 20.6], [-73.2, 19.2], [-75.5, 17.2], [-79, 16.6], [-83, 18.8], [-85.2, 21.6], [-83, 23.8], [-79.6, 24.6], [-79.3, 27.5], [-79.6, 30.5], [-78.6, 32.6], [-75.8, 34.6]];
function path(pts) { const p = new Path2D(); pts.forEach(([lo, la], i) => (i ? p.lineTo(...P(lo, la)) : p.moveTo(...P(lo, la)))); p.closePath(); return p; }
function routePts() { const pts = ROUTE.map(([a, b]) => P(a, b)); const out = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; for (let k = 0; k < 20; k++) { const u = k / 20; out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)]); } } out.push(pts.at(-1)); // smooth with chaikin
  let s = out; for (let it = 0; it < 2; it++) { const n = [s[0]]; for (let i = 0; i < s.length - 1; i++) { n.push([s[i][0] * 0.75 + s[i + 1][0] * 0.25, s[i][1] * 0.75 + s[i + 1][1] * 0.25]); n.push([s[i][0] * 0.25 + s[i + 1][0] * 0.75, s[i][1] * 0.25 + s[i + 1][1] * 0.75]); } n.push(s.at(-1)); s = n; } return s; }
const RP = routePts();
export default function map(ctx, t, d, G) {
  const nas = P(-77.35, 25.06);
  const z = lerp(1.35, 1.0, ramp(t, 0, 2.6, ease.inOut)), cx = lerp(nas[0] - W / 2, 40, ramp(t, 0, 2.6, ease.inOut));
  const cam = camera(ctx, { x: cx, y: lerp(nas[1] - H / 2, 30, ramp(t, 0, 2.6, ease.inOut)), z: z * lerp(1, 1.05, ramp(t, 3, d, ease.sine)), t });
  cam.layer(1, () => {
    // parchment
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#ecd9ae'], [1, '#d9bf8a']]); ctx.fillRect(-400, -300, W + 800, H + 600);
    const r = rng(9); for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H, rr = 40 + r() * 160; ctx.fillStyle = rad(ctx, x, y, 0, rr, [[0, rgba('#a67c3c', 0.08 * r())], [1, rgba('#a67c3c', 0)]]); ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    // sea tint + grid
    ctx.strokeStyle = rgba('#7a5a30', 0.18); ctx.lineWidth = 2; for (let lo = -95; lo <= -60; lo += 5) { ctx.beginPath(); ctx.moveTo(...P(lo, 40)); ctx.lineTo(...P(lo, 4)); ctx.stroke(); } for (let la = 10; la <= 35; la += 5) { ctx.beginPath(); ctx.moveTo(...P(-104, la)); ctx.lineTo(...P(-54, la)); ctx.stroke(); }
    // land masses: wash fill, coast hatching, ink outline
    for (const k in LAND) { const p = path(LAND[k]); ctx.save(); ctx.shadowColor = rgba('#5a8a8a', 0.35); ctx.shadowBlur = 30; ctx.fillStyle = '#d8c08a'; ctx.fill(p); ctx.restore();
      ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#a8b67a'], [1, '#c4a866']]); ctx.fill(p); ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 3.5; ctx.lineJoin = 'round'; ctx.stroke(p);
      ctx.save(); ctx.strokeStyle = rgba('#3a6a7a', 0.25); ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.lineWidth = 14; ctx.globalCompositeOperation = 'multiply'; ctx.stroke(p); ctx.restore(); }
    for (const [lo, la, s] of DOTS) { const [x, y] = P(lo, la); ctx.fillStyle = '#b4b47a'; ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, y, 30 * s + 4, 14 * s + 3, -0.5, 0, TAU); ctx.fill(); ctx.stroke(); }
    // sea labels
    for (const [s, lo, la, sz] of [['Caribbean Sea', -78.5, 15.6, 58], ['Gulf of Mexico', -90.5, 25.2, 46], ['Atlantic Ocean', -66, 28, 58]]) { const [x, y] = P(lo, la); text(ctx, s, x, y, { font: `italic ${sz}px Caveat`, fill: rgba('#4a6a72', 0.75) }); }
    // the route
    const rk = ramp(t, at(G, 0, 0.35), d - 1.2, ease.inOut), n = Math.floor(RP.length * rk);
    ctx.save(); ctx.strokeStyle = '#a3241c'; ctx.lineWidth = 7; ctx.setLineDash([2, 18]); ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < n; i++) (i ? ctx.lineTo(...RP[i]) : ctx.moveTo(...RP[i])); ctx.stroke(); ctx.restore();
    // ship icon on the route head
    if (n > 2) { const [x, y] = RP[n - 1], [px, py] = RP[Math.max(0, n - 6)]; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(y - py, x - px) * 0.15); ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.lineTo(18, 12); ctx.lineTo(-18, 12); ctx.fill(); ctx.fillStyle = '#f4ead2'; ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-2, -4); ctx.lineTo(-2, -44); ctx.lineTo(-24, -6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(2, -4); ctx.lineTo(2, -38); ctx.lineTo(20, -6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#111'; ctx.fillRect(-2, -56, 18, 11); ctx.restore(); }
    // Nassau pin
    const pk = ramp(t, at(G, 0, 0.86) - 0.4, at(G, 0, 0.86), ease.back), pulse = (t * 0.8) % 1;
    ctx.strokeStyle = rgba('#c8281e', (1 - pulse) * clamp(pk)); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(nas[0], nas[1], 20 + pulse * 60, 0, TAU); ctx.stroke();
    ctx.save(); ctx.translate(nas[0], nas[1]); ctx.scale(pk, pk); ctx.fillStyle = '#c8281e'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-30, -40, -26, -76, 0, -76); ctx.bezierCurveTo(26, -76, 30, -40, 0, 0); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -52, 11, 0, TAU); ctx.fill(); ctx.restore();
    label(ctx, 'NASSAU', nas[0] + 150, nas[1] - 70, ramp(t, at(G, 0, 0.86), at(G, 0, 0.86) + 0.5, ease.lin), { size: 70, color: '#c8281e', outline: 'rgba(240,226,190,.95)', rot: -0.04 });
    label(ctx, 'pirate base', nas[0] + 150, nas[1] - 10, ramp(t, at(G, 0, 0.9), at(G, 0, 0.9) + 0.5, ease.lin), { size: 44, color: '#4a2a14', outline: 'rgba(240,226,190,.95)', rot: -0.04 });
    const ck = ramp(t, at(G, 0, 0.66), at(G, 0, 0.66) + 0.6, ease.lin), cpt = P(-79.6, 32.6); label(ctx, 'American coast', cpt[0] + 300, cpt[1] - 40, ck, { size: 58, color: '#4a2a14', outline: 'rgba(240,226,190,.95)', rot: -0.05 }); arrow(ctx, cpt[0] + 150, cpt[1] - 10, cpt[0] + 30, cpt[1] + 20, ck, { color: '#4a2a14', w: 6, head: 24, bend: 0.2 });
  });
  // year ticker (screen space)
  const yk = ramp(t, at(G, 0, 0.08), at(G, 0, 0.5), ease.inOut), yr = Math.round(lerp(1650, 1730, yk)), vis = ramp(t, at(G, 0, 0.05), at(G, 0, 0.05) + 0.4);
  ctx.save(); ctx.globalAlpha = vis; ctx.fillStyle = rgba('#2a1a10', 0.85); ctx.beginPath(); ctx.roundRect(80, 70, 430, 130, 16); ctx.fill(); ctx.fillStyle = '#c8281e'; ctx.fillRect(80, 70, 12, 130); ctx.restore();
  text(ctx, 'THE GOLDEN AGE', 296, 105, { font: '34px Lilita', fill: '#e3b04b', alpha: vis, spacing: 4 }); text(ctx, `1650 → ${yr}`, 296, 160, { font: '64px Lilita', fill: '#f4ead2', alpha: vis });
  vignette(ctx, 0.55, '#3a2410');
}
