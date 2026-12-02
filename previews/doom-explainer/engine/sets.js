// sets.js — layered background modules. Each set(f, opt) returns { back:[{d,svg}], front:[{d,svg}] }.
// d = depth factor used by the camera (0 = infinitely far, 1 = actor plane, >1 = foreground occluder).
// All sets are built wider than 1920 (x -260..2180) so camera pushes/pans never reveal edges.
import { C, SCENE } from './palette.js';
import { fmt, rng, uid, FPS } from './core.js';
import { glow, sparkle, flecks, flame, arc } from './fx.js';

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" fill="${fill}" ${extra}/>`;
const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const lin = (stops, x2 = 0, y2 = 1) => { const id = uid('lg'); return { id, def: `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>` }; };
const ridge = (pts, base, fill) => path(`M${fmt(pts[0][0])} ${fmt(base)} ` + pts.map(p => `L${fmt(p[0])} ${fmt(p[1])}`).join(' ') + ` L${fmt(pts[pts.length - 1][0])} ${fmt(base)} Z`, fill);
function faceted(x0, x1, base, peaks, seed, cLight, cDark) { // faceted mountain range: each peak split into light/dark faces
  const r = rng(seed); let s = ''; const step = (x1 - x0) / peaks;
  for (let i = 0; i < peaks; i++) { const cx = x0 + step * (i + 0.5) + (r() - 0.5) * step * 0.4, h = base - (0.55 + r() * 0.45) * step * 0.9, wl = step * (0.7 + r() * 0.4), wr = step * (0.7 + r() * 0.4);
    s += path(`M${fmt(cx - wl)} ${fmt(base)} L${fmt(cx)} ${fmt(h)} L${fmt(cx + wr)} ${fmt(base)} Z`, cLight) + path(`M${fmt(cx)} ${fmt(h)} L${fmt(cx + wr)} ${fmt(base)} L${fmt(cx + wr * 0.15)} ${fmt(base)} Z`, cDark); }
  return s;
}

// ================================================================ COSMOS
export function cosmos(f, o = {}) {
  const P = SCENE.cosmos; const sky = lin([[0, '#03061A'], [0.55, P.sky0], [1, P.sky1]]); const r = rng(11);
  let far = `<defs>${sky.def}</defs>` + rect(-400, -300, 2720, 1700, `url(#${sky.id})`);
  // nebula masses (soft rounded shapes, low opacity)
  [[300, 300, 520, 180, P.nebula[0]], [1500, 220, 600, 200, P.nebula[1]], [1100, 760, 700, 220, P.nebula[2]], [-100, 820, 500, 200, P.nebula[1]]].forEach(([x, y, w, h, c], i) => {
    far += `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" opacity="0.45"/><ellipse cx="${x + 80}" cy="${y - 30}" rx="${w * 0.6}" ry="${h * 0.6}" fill="${c}" opacity="0.5"/><ellipse cx="${x - 120}" cy="${y + 40}" rx="${w * 0.4}" ry="${h * 0.45}" fill="#5A4AA0" opacity="0.18"/>`; });
  for (let i = 0; i < 260; i++) { const x = -300 + r() * 2520, y = -200 + r() * 1480, s = 0.7 + r() * 1.6; far += `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(s)}" fill="${P.star}" opacity="${fmt(0.35 + r() * 0.6)}"/>`; }
  let mid = ''; const r2 = rng(23);
  for (let i = 0; i < 90; i++) { const x = -300 + r2() * 2520, y = -200 + r2() * 1480, s = 1.6 + r2() * 2.2, ph = r2() * 6; mid += `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(s)}" fill="${P.star}" opacity="${fmt(0.55 + 0.45 * Math.sin(f * 0.15 + ph))}"/>`; }
  for (let i = 0; i < 9; i++) { const x = -100 + r2() * 2100, y = r2() * 1000, s = 7 + r2() * 9, ph = r2() * 6; mid += sparkle(x, y, s * (0.75 + 0.25 * Math.sin(f * 0.12 + ph)), P.star, 0.9); }
  // sun with rays (top right)
  let sun = glow(1700, 150, 240, '#FFD27A', 0.5) + `<circle cx="1700" cy="150" r="34" fill="#FFE7A8"/><circle cx="1700" cy="150" r="22" fill="#FFF8E0"/>`;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + f * 0.004; sun += `<path d="M${fmt(1700 + Math.cos(a) * 42)} ${fmt(150 + Math.sin(a) * 42)} L${fmt(1700 + Math.cos(a + 0.08) * 70)} ${fmt(150 + Math.sin(a + 0.08) * 70)} L${fmt(1700 + Math.cos(a - 0.08) * 70)} ${fmt(150 + Math.sin(a - 0.08) * 70)} Z" fill="#FFD98A" opacity="0.8"/>`; }
  // ringed planet + moon (faceted)
  let planets = `<g transform="translate(330 250)"><ellipse cx="0" cy="0" rx="150" ry="34" fill="none" stroke="#9C86D8" stroke-width="10" opacity="0.6" transform="rotate(-14)"/><circle r="92" fill="#6F5AB8"/><path d="M-92 0 A92 92 0 0 0 92 0 Z" fill="#5A4699"/><path d="M-60 -68 L10 -90 L60 -40 L-20 -30 Z" fill="#8B76CF" opacity="0.8"/><path d="M-150 36 Q0 -40 150 -36" stroke="#C4B4F0" stroke-width="10" fill="none" opacity="0.85" transform="rotate(-14)"/></g>`;
  planets += `<g transform="translate(1260 170)"><circle r="30" fill="#D8D2C4"/><path d="M-30 0 A30 30 0 0 0 30 0 Z" fill="#B8B0A0"/><circle cx="-8" cy="-8" r="6" fill="#B8B0A0"/><circle cx="10" cy="8" r="4" fill="#A8A090"/></g>`;
  // earth
  const eid = uid('ea'); const ex = o.earthX ?? 1320, ey = o.earthY ?? 600, er = o.earthR ?? 210; const sp = f * 0.6;
  let earth = glow(ex, ey, er * 1.5, '#5AB0FF', 0.4) + `<clipPath id="${eid}"><circle cx="${ex}" cy="${ey}" r="${er}"/></clipPath><circle cx="${ex}" cy="${ey}" r="${er}" fill="#2F6FB8"/><g clip-path="url(#${eid})">`;
  [[-0.5, -0.4, 0.5, 0.35], [0.25, -0.05, 0.42, 0.5], [-0.3, 0.45, 0.3, 0.22], [0.9, 0.35, 0.3, 0.3], [-1.1, 0.05, 0.4, 0.4]].forEach(([bx, by, rx, ry], i) => { for (const k of [0, 1]) { const cx = ex + (((bx * er + sp + k * er * 2.6) % (er * 2.6)) - er * 1.3), cy = ey + by * er; earth += `<path d="M${fmt(cx - rx * er)} ${fmt(cy)} L${fmt(cx - rx * er * 0.4)} ${fmt(cy - ry * er)} L${fmt(cx + rx * er * 0.5)} ${fmt(cy - ry * er * 0.8)} L${fmt(cx + rx * er)} ${fmt(cy + ry * er * 0.1)} L${fmt(cx + rx * er * 0.3)} ${fmt(cy + ry * er)} L${fmt(cx - rx * er * 0.6)} ${fmt(cy + ry * er * 0.7)} Z" fill="${i % 2 ? '#5FA84E' : '#7DB85A'}"/><path d="M${fmt(cx + rx * er * 0.5)} ${fmt(cy - ry * er * 0.8)} L${fmt(cx + rx * er)} ${fmt(cy + ry * er * 0.1)} L${fmt(cx + rx * er * 0.3)} ${fmt(cy + ry * er)} Z" fill="#4C8E40" opacity="0.7"/>`; } });
  earth += `<path d="M${fmt(ex + er * 0.25)} ${fmt(ey - er * 1.1)} A${fmt(er * 1.05)} ${fmt(er * 1.05)} 0 0 1 ${fmt(ex + er * 0.25)} ${fmt(ey + er * 1.1)} L${fmt(ex + er * 1.2)} ${fmt(ey + er)} L${fmt(ex + er * 1.2)} ${fmt(ey - er)} Z" fill="#06102A" opacity="0.35"/><ellipse cx="${ex - er * 0.3}" cy="${ey - er * 0.75}" rx="${er * 0.5}" ry="${er * 0.12}" fill="#FFFFFF" opacity="0.5"/></g><circle cx="${ex}" cy="${ey}" r="${er + 6}" fill="none" stroke="#9AD4FF" stroke-width="8" opacity="0.6"/>`;
  // comet streak crossing (deterministic timing)
  const ct = ((f + 40) % 140) / 140; const cx = -200 + ct * 2400, cy = 80 + ct * 380; const comet = ct < 0.95 ? `<path d="M${fmt(cx)} ${fmt(cy)} L${fmt(cx - 220)} ${fmt(cy - 38)} L${fmt(cx - 220)} ${fmt(cy - 30)} Z" fill="#CFE8FF" opacity="0.55"/><circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="4" fill="#FFFFFF"/>` : '';
  // tiny ship crossing slowly near the earth
  const shx = 760 + f * 0.9; const ship = `<g transform="translate(${fmt(shx)} 480) rotate(-8)"><path d="M0 0 L26 -4 L34 0 L26 4 Z" fill="#D8DCE4"/><path d="M6 -2 L-6 -8 L2 -1 Z M6 2 L-6 8 L2 1 Z" fill="#9AA0AE"/>${glow(-4, 0, 14, '#8FD0FF', 0.8)}</g>`;
  // platform rock where the actor stands (actor plane) + foreground drifting rocks
  const rockX = o.rockX ?? 520, rockY = o.rockY ?? 860;
  const rock = `<g transform="translate(${rockX} ${rockY})"><path d="M-210 0 L-160 -18 L-60 -26 L70 -22 L190 -10 L220 4 L150 70 L40 120 L-60 110 L-170 50 Z" fill="#5A5476"/><path d="M-210 0 L-160 -18 L-60 -26 L70 -22 L190 -10 L220 4 L120 14 L-40 10 Z" fill="#8A82AE"/><path d="M40 120 L150 70 L220 4 L120 14 Z" fill="#433E5E"/><path d="M-60 110 L40 120 L120 14 L-40 10 Z" fill="#4E4870"/>${[[-120, -10], [-20, -12], [90, -6]].map(([x, y]) => `<path d="M${x} ${y} l14 -10 l12 10 Z" fill="#9C94C0"/>`).join('')}</g>`;
  const bob = Math.sin(f / FPS * 1.1) * 6; const fg = `<g transform="translate(0 ${fmt(bob)})"><path d="M1780 940 L1850 900 L1960 920 L2000 990 L1900 1040 L1800 1010 Z" fill="#2E2A44"/><path d="M1780 940 L1850 900 L1960 920 L1880 960 Z" fill="#48426A"/><path d="M-120 140 L-40 100 L40 130 L20 200 L-80 210 Z" fill="#2E2A44"/><path d="M-120 140 L-40 100 L40 130 L-30 150 Z" fill="#48426A"/></g>`;
  return { back: [{ d: 0.04, svg: far }, { d: 0.1, svg: mid }, { d: 0.12, svg: sun + planets }, { d: 0.25, svg: comet + earth + ship }, { d: 1, svg: rock }], front: [{ d: 1.5, svg: fg }] };
}

// ================================================================ VILLAGE SQUARE (Latverian village, original design)
function house(x, base, w, h, o) {
  const V = SCENE.village; let s = rect(x, base - h, w, h, o.plaster || V.plaster) + rect(x + w * 0.62, base - h, w * 0.38, h, V.plasterShade, 'opacity="0.55"');
  // timber framing
  s += rect(x, base - h, w, 10, V.timber) + rect(x, base - h * 0.52, w, 9, V.timber) + rect(x, base - h, 10, h, V.timber) + rect(x + w - 10, base - h, 10, h, V.timber);
  s += `<path d="M${fmt(x + 10)} ${fmt(base - h * 0.52)} L${fmt(x + w * 0.3)} ${fmt(base - h + 10)} M${fmt(x + w - 10)} ${fmt(base - h * 0.52)} L${fmt(x + w * 0.7)} ${fmt(base - h + 10)}" stroke="${V.timber}" stroke-width="8"/>`;
  // roof
  const ov = 26; s += path(`M${fmt(x - ov)} ${fmt(base - h + 4)} L${fmt(x + w / 2)} ${fmt(base - h - o.roof)} L${fmt(x + w + ov)} ${fmt(base - h + 4)} Z`, o.roofC || V.roof) + path(`M${fmt(x + w / 2)} ${fmt(base - h - o.roof)} L${fmt(x + w + ov)} ${fmt(base - h + 4)} L${fmt(x + w / 2 + 10)} ${fmt(base - h + 4)} Z`, V.roofDark);
  for (let i = 1; i < 4; i++) { const yy = base - h - o.roof + o.roof * i / 4 + 4; const half = (w / 2 + ov) * i / 4; s += `<path d="M${fmt(x + w / 2 - half)} ${fmt(yy)} L${fmt(x + w / 2 + half)} ${fmt(yy)}" stroke="${V.roofDark}" stroke-width="3" opacity="0.6"/>`; }
  // windows (upper floor lit or dark) with shutters
  const wins = o.wins || 2; for (let i = 0; i < wins; i++) { const wx = x + w * (i + 0.5) / wins - 22, wy = base - h + 34; s += rect(wx - 12, wy, 12, 56, o.shut || '#4E6E58') + rect(wx + 44, wy, 12, 56, o.shut || '#4E6E58') + rect(wx, wy, 44, 56, o.lit && i === 0 ? V.windowLit : V.window) + rect(wx + 20, wy, 4, 56, V.timber) + rect(wx, wy + 26, 44, 4, V.timber) + rect(wx - 6, wy + 56, 56, 7, V.timber); }
  // door + ground floor window
  s += rect(x + w * 0.18, base - 110, 56, 110, '#5A3A28') + path(`M${fmt(x + w * 0.18)} ${fmt(base - 110)} Q${fmt(x + w * 0.18 + 28)} ${fmt(base - 140)} ${fmt(x + w * 0.18 + 56)} ${fmt(base - 110)} Z`, '#5A3A28') + `<circle cx="${fmt(x + w * 0.18 + 44)}" cy="${fmt(base - 54)}" r="4" fill="${C.gold}"/>`;
  s += rect(x + w * 0.58, base - 100, 60, 52, V.window) + rect(x + w * 0.58 - 4, base - 48, 68, 8, V.timber);
  if (o.vine) s += `<path d="M${fmt(x + w - 6)} ${fmt(base)} Q${fmt(x + w - 30)} ${fmt(base - h * 0.4)} ${fmt(x + w - 8)} ${fmt(base - h * 0.85)}" stroke="${V.vine}" stroke-width="7" fill="none"/>` + [0.2, 0.35, 0.5, 0.62, 0.75].map((t, i) => `<ellipse cx="${fmt(x + w - 16 - (i % 2) * 12)}" cy="${fmt(base - h * t)}" rx="14" ry="9" fill="${V.vine}"/>`).join('');
  return s;
}
function stall(x, base, w, c1, c2, goods) {
  let s = rect(x + 8, base - 150, 8, 150, '#5A3E2C') + rect(x + w - 16, base - 150, 8, 150, '#5A3E2C');
  const n = 7; for (let i = 0; i < n; i++) s += path(`M${fmt(x + w * i / n)} ${fmt(base - 160)} L${fmt(x + w * (i + 1) / n)} ${fmt(base - 160)} L${fmt(x + w * (i + 1) / n)} ${fmt(base - 128)} Q${fmt(x + w * (i + 0.5) / n)} ${fmt(base - 112)} ${fmt(x + w * i / n)} ${fmt(base - 128)} Z`, i % 2 ? c2 : c1);
  s += rect(x, base - 62, w, 62, '#7A5638') + rect(x, base - 66, w, 8, '#5E4029');
  s += goods.map((g, i) => `<circle cx="${fmt(x + 24 + i * (w - 48) / (goods.length - 1 || 1))}" cy="${fmt(base - 76)}" r="12" fill="${g}"/>`).join('');
  return s;
}
export function village(f, o = {}) {
  const V = SCENE.village; const base = o.base ?? 760; const sky = lin([[0, '#AFC3CC'], [1, '#E2E2D4']]);
  let far = `<defs>${sky.def}</defs>` + rect(-400, -300, 2720, 1400, `url(#${sky.id})`);
  far += [[200, 150, 70, 22], [900, 110, 90, 26], [1600, 170, 80, 24]].map(([x, y, w, h], i) => `<g transform="translate(${fmt(x + ((f * 0.25 + i * 300) % 400))} ${y})"><ellipse rx="${w}" ry="${h}" fill="#FFFFFF" opacity="0.8"/><ellipse cx="${w * 0.5}" cy="${-h * 0.4}" rx="${w * 0.6}" ry="${h * 0.8}" fill="#FFFFFF" opacity="0.8"/></g>`).join('');
  far += faceted(-300, 2300, base - 240, 9, 4, '#9DB0A6', '#869A90');
  // distant roof line + castle on the hill
  let roofs = `<path d="M1300 ${base - 330} L1300 ${base - 470} L1330 ${base - 500} L1360 ${base - 470} L1360 ${base - 330} Z M1380 ${base - 330} L1380 ${base - 420} L1450 ${base - 420} L1450 ${base - 330} Z M1460 ${base - 330} L1460 ${base - 500} L1490 ${base - 540} L1520 ${base - 500} L1520 ${base - 330} Z" fill="#7C8C88"/>`;
  const r = rng(5); for (let x = -300; x < 2300; x += 70 + r() * 40) { const h = 60 + r() * 70; roofs += rect(x, base - 220 - h, 64, h + 40, '#B9B4A2') + path(`M${fmt(x - 6)} ${fmt(base - 220 - h)} L${fmt(x + 32)} ${fmt(base - 260 - h)} L${fmt(x + 70)} ${fmt(base - 220 - h)} Z`, '#8E5646'); }
  // facades
  let fac = ''; const hs = [[-260, 300, 340, 120, { wins: 2, vine: true }], [60, 280, 390, 110, { wins: 2, lit: true, shut: '#3E5C7A' }], [360, 360, 360, 150, { wins: 3, roofC: '#8A4232', vine: true }], [740, 0, 0, 0], [1150, 330, 370, 130, { wins: 2, lit: true }], [1500, 300, 330, 120, { wins: 2, vine: true, shut: '#7A4A3A' }], [1820, 360, 360, 140, { wins: 3 }]];
  for (const [x, w, h, roof, oo] of hs) if (w) fac += house(x, base - 4, w, h, oo);
  // clock tower centre-back (original design: plain dial, no text)
  fac += rect(800, base - 520, 180, 520, '#D9CDB2') + rect(890, base - 520, 90, 520, V.plasterShade, 'opacity="0.6"') + path(`M780 ${base - 516} L890 ${base - 640} L1000 ${base - 516} Z`, V.roof) + path(`M890 ${base - 640} L1000 ${base - 516} L900 ${base - 516} Z`, V.roofDark);
  fac += `<circle cx="890" cy="${base - 430}" r="50" fill="#F4EEDC" stroke="${V.timber}" stroke-width="8"/>` + [0, 1, 2, 3].map(i => `<rect x="887" y="${base - 474}" width="6" height="10" fill="${V.timber}" transform="rotate(${i * 90} 890 ${base - 430})"/>`).join('') + `<path d="M890 ${base - 430} L890 ${base - 462} M890 ${base - 430} L912 ${base - 420}" stroke="#2A2420" stroke-width="6" stroke-linecap="round"/>`;
  fac += rect(840, base - 300, 100, 160, V.window) + path(`M840 ${base - 300} Q890 ${base - 350} 940 ${base - 300} Z`, V.window) + rect(820, base - 140, 140, 140, '#5A3A28') + path(`M820 ${base - 140} Q890 ${base - 200} 960 ${base - 140} Z`, '#5A3A28');
  // bunting strings
  const bunt = (x0, x1, y, sag, n, seed) => { let s = `<path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}" stroke="#4A3A30" stroke-width="3" fill="none"/>`; const cs = [V.awnA, '#E7C65A', V.awnC, '#6E9E58', V.awnB]; for (let i = 1; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, yy = y + sag * 4 * t * (1 - t) + Math.sin(f * 0.12 + i + seed) * 1.5; s += path(`M${fmt(x - 12)} ${fmt(yy)} L${fmt(x + 12)} ${fmt(yy)} L${fmt(x)} ${fmt(yy + 26)} Z`, cs[i % cs.length]); } return s; };
  fac += bunt(-200, 820, base - 330, 60, 14, 1) + bunt(960, 2100, base - 320, 70, 15, 2);
  // stalls
  let mid = stall(120, base + 10, 300, V.awnA, V.awnB, ['#C8503A', '#E2A93A', '#8AB04A', '#C8503A']) + stall(1460, base + 10, 300, V.awnC, V.awnB, ['#E2C27A', '#B8703A', '#E2C27A']);
  // ground: cobbles
  let ground = rect(-400, base, 2720, 700, V.cobble); const r3 = rng(9);
  for (let row = 0; row < 12; row++) { const y = base + 12 + row * (14 + row * 4.2); const ch = 9 + row * 2.6; for (let x = -400 + (row % 2) * 30; x < 2320; x += 60 + row * 6) ground += `<rect x="${fmt(x + r3() * 6)}" y="${fmt(y)}" width="${fmt(44 + row * 5)}" height="${fmt(ch)}" rx="${fmt(ch * 0.45)}" fill="${V.cobbleDark}" opacity="0.6"/>`; }
  ground += rect(-400, base, 2720, 14, '#7E7C74');
  // foreground occluders: barrel + crates (left), cart wheel (right)
  const fg = `<g><rect x="-60" y="${base + 120}" width="150" height="190" rx="24" fill="#7A5232"/><rect x="-60" y="${base + 150}" width="150" height="12" fill="#4A3424"/><rect x="-60" y="${base + 260}" width="150" height="12" fill="#4A3424"/><rect x="50" y="${base + 190}" width="40" height="120" fill="#5E3E26" opacity="0.6"/><rect x="100" y="${base + 200}" width="140" height="120" fill="#9A7448"/><path d="M100 ${base + 200} L240 ${base + 320} M240 ${base + 200} L100 ${base + 320}" stroke="#7A5632" stroke-width="10"/><circle cx="60" cy="${base + 104}" r="22" fill="#C8503A"/><circle cx="20" cy="${base + 110}" r="20" fill="#D8A040"/></g><g transform="translate(1900 ${base + 190})"><circle r="120" fill="none" stroke="#5A3E2C" stroke-width="22"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="-6" y="-118" width="12" height="236" fill="#5A3E2C" transform="rotate(${i * 30})"/>`).join('')}<circle r="22" fill="#4A3424"/></g>`;
  return { back: [{ d: 0.15, svg: far }, { d: 0.35, svg: roofs }, { d: 0.7, svg: fac }, { d: 0.85, svg: mid }, { d: 1, svg: ground }], front: [{ d: 1.35, svg: fg }, { d: 1.2, svg: flecks(f, { seed: 4, n: 26, op: 0.45, size: [1.5, 3.5], speed: 0.5, color: '#FFF8E8' }) }] };
}

// ================================================================ WARM TENT / STUDY (Romani caravan-camp tent interior, night outside)
export function tent(f, o = {}) {
  const T = SCENE.tent; const base = o.base ?? 860; let wall = rect(-400, -300, 2720, 1500, T.wall);
  for (let x = -400; x < 2320; x += 160) wall += rect(x, -300, 80, 1500, T.wallLight, 'opacity="0.35"') + rect(x + 150, -300, 10, 1500, T.wallDark, 'opacity="0.6"');
  wall += path(`M-400 -300 L2320 -300 L2320 60 Q960 160 -400 60 Z`, T.wallDark, 'opacity="0.45"');
  // triangular entrance opening (night, snowy pines, stars) — left
  const ox = o.openX ?? 380; const op = `M${ox - 200} ${base} L${ox} 80 L${ox + 200} ${base} Z`; const cid = uid('op');
  let open = `<clipPath id="${cid}"><path d="${op}"/></clipPath><g clip-path="url(#${cid})">${rect(-400, 0, 1400, 1000, T.night)}`;
  const r = rng(31); for (let i = 0; i < 40; i++) open += `<circle cx="${fmt(ox - 200 + r() * 400)}" cy="${fmt(80 + r() * 520)}" r="${fmt(1 + r() * 1.8)}" fill="#FFF6DC" opacity="${fmt(0.4 + 0.6 * Math.abs(Math.sin(f * 0.1 + i)))}"/>`;
  open += faceted(ox - 300, ox + 300, base - 120, 3, 8, '#3A4A78', '#2E3C66');
  for (const [tx, th] of [[ox - 120, 260], [ox + 40, 320], [ox + 150, 220]]) { open += path(`M${tx - th * 0.3} ${base - 60} L${tx} ${base - 60 - th} L${tx + th * 0.3} ${base - 60} Z`, '#1E3A3A') + path(`M${tx - th * 0.18} ${base - 60 - th * 0.45} L${tx} ${base - 60 - th * 0.62} L${tx + th * 0.18} ${base - 60 - th * 0.45} L${tx} ${base - 60 - th * 0.52} Z`, '#E8EEF2'); }
  open += rect(ox - 300, base - 70, 600, 100, '#D8E0EA') + flecks(f, { seed: 7, n: 30, x0: ox - 200, x1: ox + 200, y0: 60, y1: base, speed: 0.7, size: [1.5, 3], op: 0.9 }) + `</g>`;
  open += `<path d="M${ox - 200} ${base} L${ox} 80 L${ox - 40} 80 L${ox - 260} ${base} Z" fill="${T.wallDark}"/><path d="M${ox + 200} ${base} L${ox} 80 L${ox + 50} 80 L${ox + 280} ${base} Z" fill="${T.wallLight}"/><path d="M${ox} 80 L${ox} ${base}" stroke="${T.wallDark}" stroke-width="3" opacity="0.4"/>`;
  // hanging rug with geometric diamonds
  let deco = `<g transform="translate(${o.rugX ?? 760} 150)">${rect(0, 0, 300, 380, T.rug)}${rect(14, 14, 272, 352, 'none', `stroke="#E2B46A" stroke-width="6"`)}${[110, 260].map(y => `<path d="M150 ${y - 70} L230 ${y} L150 ${y + 70} L70 ${y} Z" fill="#E2B46A"/><path d="M150 ${y - 42} L198 ${y} L150 ${y + 42} L102 ${y} Z" fill="#2E6E6A"/><path d="M150 ${y - 16} L168 ${y} L150 ${y + 16} L132 ${y} Z" fill="#E2B46A"/>`).join('')}${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => rect(10 + i * 29, 380, 8, 26, '#E2B46A')).join('')}</g>`;
  // shelves with oversized bottles and books (right)
  const sx = o.shelfX ?? 1380; deco += rect(sx, 260, 460, 22, T.shelf) + rect(sx, 470, 460, 22, T.shelf) + rect(sx + 10, 260, 14, 600, T.shelf) + rect(sx + 436, 260, 14, 600, T.shelf);
  const bottle = (x, y, h, c, i) => `<path d="M${x - 22} ${y} L${x - 22} ${y - h * 0.62} Q${x - 22} ${y - h * 0.75} ${x - 8} ${y - h * 0.78} L${x - 8} ${y - h} L${x + 8} ${y - h} L${x + 8} ${y - h * 0.78} Q${x + 22} ${y - h * 0.75} ${x + 22} ${y - h * 0.62} L${x + 22} ${y} Z" fill="${c}" opacity="0.88"/><rect x="${x - 10}" y="${y - h - 10}" width="20" height="12" rx="3" fill="#7A5232"/><rect x="${x - 14}" y="${y - h * 0.5}" width="12" height="${h * 0.35}" rx="5" fill="#FFFFFF" opacity="0.35"/>` + (i === 1 ? glow(x, y - h * 0.4, 50, c, 0.4 + 0.15 * Math.sin(f * 0.2)) : '');
  deco += bottle(sx + 70, 260, 110, '#6FBF8A', 0) + bottle(sx + 140, 260, 80, '#9A7AD0', 1) + bottle(sx + 330, 260, 120, '#5AA0C8', 0) + bottle(sx + 400, 260, 70, '#D07A6A', 0);
  [['#8A3A30', 26, 110], ['#3E5E8A', 22, 96], ['#C8A040', 30, 118], ['#4E7A4A', 20, 88], ['#6A4A8A', 24, 104]].forEach(([c, w, h], i) => { deco += `<rect x="${sx + 60 + i * 34}" y="${470 - h}" width="${w}" height="${h}" fill="${c}"/><rect x="${sx + 60 + i * 34}" y="${470 - h + 12}" width="${w}" height="5" fill="#E2B46A"/>`; });
  deco += bottle(sx + 330, 470, 100, '#7AC8B0', 1);
  // hanging lamp
  const lx = o.lampX ?? 1180, sw = Math.sin(f / FPS * 1.4) * 4; deco += `<path d="M${lx} -20 L${lx + sw} 120" stroke="#3A2A20" stroke-width="4"/><g transform="translate(${fmt(lx + sw)} 120)">${glow(0, 40, 200, '#FFC870', 0.5)}<path d="M-30 0 L30 0 L22 70 L-22 70 Z" fill="#6A4A2A"/><rect x="-20" y="12" width="40" height="50" fill="#FFD98A"/><path d="M-36 -4 L36 -4 L0 -30 Z" fill="#4A3424"/></g>`;
  // floor + rug
  let floor = rect(-400, base, 2720, 600, '#7A5A3C') + path(`M200 ${base + 40} L1720 ${base + 40} L1900 ${base + 300} L20 ${base + 300} Z`, T.rug);
  for (let i = 0; i < 7; i++) floor += path(`M${300 + i * 220} ${base + 90} L${370 + i * 220} ${base + 160} L${300 + i * 220} ${base + 230} L${230 + i * 220} ${base + 160} Z`, i % 2 ? '#E2B46A' : '#2E6E6A');
  floor += path(`M200 ${base + 40} L1720 ${base + 40} L1730 ${base + 56} L190 ${base + 56} Z`, T.rugDark);
  // foreground: book stack + candle on the bench edge (right)
  const fg = `<g transform="translate(${o.fgX ?? 1660} ${base + 120})">${rect(-140, 0, 320, 300, '#5C3E2A')}${rect(-140, 0, 320, 18, '#7A5638')}<rect x="-100" y="-60" width="150" height="30" fill="#8A3A30"/><rect x="-90" y="-90" width="130" height="30" fill="#3E5E8A"/><rect x="-110" y="-116" width="160" height="26" fill="#C8A040"/><rect x="80" y="-70" width="34" height="70" fill="#EFE3CB"/>${flame(97, -72, 30, f, 2)}</g>`;
  return { back: [{ d: 0.6, svg: wall }, { d: 0.75, svg: open + deco }, { d: 1, svg: floor }], front: [{ d: 1.3, svg: fg }, { d: 1.2, svg: flecks(f, { seed: 12, n: 18, op: 0.35, size: [1, 2.5], speed: 0.25, color: '#FFE8B0' }) }] };
}

// ================================================================ GREEN THRONE HALL
export function throneHall(f, o = {}) {
  const T = SCENE.throne; const base = o.base ?? 800; let wall = rect(-400, -300, 2720, 1500, T.wall);
  // tall windows with diamond panes (symmetrical)
  const win = (cx, w, h, top) => { let s = rect(cx - w / 2 - 14, top - 14, w + 28, h + 28, T.wallDark) + rect(cx - w / 2, top, w, h, T.windowGlow) + rect(cx - w / 2 + 8, top + 8, w - 16, h - 16, T.window);
    for (let row = 0; row < 4; row++) for (let col = 0; col < 2; col++) { const x = cx - w / 4 + col * w / 2, y = top + 40 + row * (h - 60) / 4 + 20; s += path(`M${x} ${y - 30} L${x + 18} ${y} L${x} ${y + 30} L${x - 18} ${y} Z`, T.diamond, `opacity="${fmt(0.85 + 0.15 * Math.sin(f * 0.05 + row))}"`); }
    s += rect(cx - 5, top, 10, h, T.windowGlow) + glow(cx, top + h * 0.5, w * 1.3, '#BFE07A', 0.18); return s; };
  wall += win(560, 170, 470, 90) + win(1360, 170, 470, 90) + win(960, 220, 300, 40);
  // columns
  for (const x of [200, 760, 1160, 1720]) wall += rect(x - 50, -300, 100, 1200, T.wallLight) + rect(x + 10, -300, 40, 1200, T.wallDark) + rect(x - 64, base - 70, 128, 70, T.wallDark) + rect(x - 60, 80, 120, 26, T.gold, 'opacity="0.8"');
  // banners: plain geometric diamond emblem (original, no logo)
  for (const x of [380, 1540]) wall += path(`M${x - 60} 60 L${x + 60} 60 L${x + 60} 420 L${x} 380 L${x - 60} 420 Z`, '#2E6A38') + rect(x - 60, 60, 120, 16, T.gold) + path(`M${x} 160 L${x + 34} 220 L${x} 280 L${x - 34} 220 Z`, T.gold) + path(`M${x} 186 L${x + 18} 220 L${x} 254 L${x - 18} 220 Z`, '#2E6A38');
  // stairs + throne platform
  let stage = ''; for (let i = 0; i < 4; i++) stage += rect(560 - i * 60, base - 30 - (3 - i) * 26 + 26, 800 + i * 120, 26, i % 2 ? '#2A4A34' : '#24412E') + rect(560 - i * 60, base - 30 - (3 - i) * 26 + 26, 800 + i * 120, 4, T.gold, 'opacity="0.7"');
  // floor and aisle
  let floor = rect(-400, base, 2720, 600, T.floor);
  for (let i = 0; i < 9; i++) floor += `<path d="M${-400 + i * 340} ${base} L${-1200 + i * 540} 1500" stroke="#1A3324" stroke-width="4"/>`;
  floor += path(`M800 ${base} L1120 ${base} L1500 1400 L420 1400 Z`, T.aisle) + `<path d="M800 ${base} L420 1400 M1120 ${base} L1500 1400" stroke="${T.gold}" stroke-width="10"/>`;
  // candelabras (mid) with flickering flames
  let cand = ''; for (const [x, s] of [[640, 1], [1280, 1]]) { cand += rect(x - 6, base - 300, 12, 300, T.gold) + rect(x - 40, base - 12, 80, 12, T.gold) + `<path d="M${x - 60} ${base - 300} Q${x} ${base - 250} ${x + 60} ${base - 300}" stroke="${T.gold}" stroke-width="8" fill="none"/>`; for (const dx of [-60, 0, 60]) cand += rect(x + dx - 7, base - 346, 14, 44, '#EFE3CB') + flame(x + dx, base - 346, 26, f, x + dx); }
  // foreground lamps (occluders) at the frame edges
  const fg = [-40, 1960].map((x, i) => `<g>${rect(x - 16, base - 520, 32, 1000, '#1A2E20')}${rect(x - 70, base - 560, 140, 60, '#1A2E20')}${flame(x, base - 560, 50, f, 9 + i)}</g>`).join('');
  return { back: [{ d: 0.8, svg: wall }, { d: 0.9, svg: stage }, { d: 1, svg: floor + cand }], front: [{ d: 1.25, svg: fg }, { d: 1.1, svg: flecks(f, { seed: 21, n: 22, op: 0.35, size: [1, 2.5], speed: 0.2, color: '#E8F0A0' }) }] };
}
// throne prop: back (behind actor) + arms/seat front (in front of the actor's legs/cloak)
export function throne(cx, base, f) {
  const T = SCENE.throne;
  const back = `<g>${glow(cx, base - 330, 260, '#BFE07A', 0.15)}${path(`M${cx - 170} ${base - 130} L${cx - 150} ${base - 480} L${cx} ${base - 560} L${cx + 150} ${base - 480} L${cx + 170} ${base - 130} Z`, '#2F6A3A')}${path(`M${cx} ${base - 560} L${cx + 150} ${base - 480} L${cx + 170} ${base - 130} L${cx + 20} ${base - 130} Z`, '#24562E')}${path(`M${cx - 120} ${base - 160} L${cx - 110} ${base - 450} L${cx} ${base - 510} L${cx + 110} ${base - 450} L${cx + 120} ${base - 160} Z`, 'none', `stroke="${T.gold}" stroke-width="10"`)}${path(`M${cx} ${base - 470} L${cx + 26} ${base - 420} L${cx} ${base - 370} L${cx - 26} ${base - 420} Z`, T.gold)}${rect(cx - 150, base - 140, 300, 50, '#2A5A33')}</g>`;
  const front = `<g>${rect(cx - 210, base - 230, 70, 230, '#2F6A3A')}${rect(cx - 210, base - 250, 80, 30, T.gold)}${rect(cx + 140, base - 230, 70, 230, '#24562E')}${rect(cx + 130, base - 250, 80, 30, T.gold)}${rect(cx - 150, base - 92, 300, 92, '#2A5A33')}${rect(cx - 150, base - 92, 300, 10, T.gold)}${path(`M${cx} ${base - 70} L${cx + 18} ${base - 46} L${cx} ${base - 22} L${cx - 18} ${base - 46} Z`, T.gold)}</g>`;
  return { back, front };
}

// ================================================================ ORIGIN LAB with PORTAL
export function lab(f, o = {}) {
  const L = SCENE.lab; const base = o.base ?? 820; const pc = o.portal ?? { x: 1180, y: 470, r: 280 }; const power = o.power ?? 0.6;
  let wall = rect(-400, -300, 2720, 1500, L.wall) + rect(-400, base - 260, 2720, 260, L.wallDark);
  for (let x = -400; x < 2320; x += 240) wall += rect(x, base - 260, 6, 260, '#2A2A20');
  // shelves with books & jars (left), schematic panels (original diagrams)
  wall += rect(40, 180, 380, 18, '#3A2A1E') + rect(40, 360, 380, 18, '#3A2A1E');
  [['#7A3A30', 26, 120], ['#3E5E6A', 22, 100], ['#9A7A3A', 30, 130], ['#4E6A3A', 22, 96], ['#6A4A6A', 26, 110], ['#7A3A30', 20, 90]].forEach(([c, w, h], i) => { wall += rect(70 + i * 40, 180 - h, w, h, c) + rect(70 + i * 40, 360 - h * 0.8, w, h * 0.8, ['#5A6A7A', '#8A5A3A', '#3A5A4A'][i % 3]); });
  wall += `<g transform="translate(500 120)">${rect(0, 0, 220, 170, '#2E4E7A')}${rect(10, 10, 200, 150, 'none', 'stroke="#CFE0F0" stroke-width="3"')}<circle cx="110" cy="85" r="46" fill="none" stroke="#CFE0F0" stroke-width="4"/><circle cx="110" cy="85" r="18" fill="none" stroke="#CFE0F0" stroke-width="4"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M110 85 L${fmt(110 + Math.cos(i * 0.785) * 64)} ${fmt(85 + Math.sin(i * 0.785) * 64)}" stroke="#CFE0F0" stroke-width="3"/>`).join('')}</g>`;
  wall += `<g transform="translate(1720 140)">${rect(0, 0, 200, 220, '#EFE3CB')}<path d="M20 160 Q60 40 100 120 T180 60" stroke="#3A3A30" stroke-width="5" fill="none"/>${[0, 1, 2, 3].map(i => rect(24, 30 + i * 22, 80 - i * 12, 6, '#8A8A7A')).join('')}</g>`;
  // rear cables
  let cables = ''; for (let i = 0; i < 6; i++) cables += `<path d="M${pc.x - 400 + i * 40} -40 Q${pc.x - 300 + i * 50} ${200 + i * 30} ${pc.x - 140 + i * 50} ${pc.y - 120}" stroke="${L.wire}" stroke-width="${8 - i * 0.6}" fill="none"/>`;
  // copper coil stacks either side of the portal
  const coil = (x) => { let s = rect(x - 30, base - 430, 60, 430, L.steelDark); for (let i = 0; i < 16; i++) s += rect(x - 46, base - 420 + i * 24, 92, 16, i % 2 ? L.copper : L.copperDark, 'rx="8"'); s += `<circle cx="${x}" cy="${base - 460}" r="34" fill="${L.steel}"/>` + glow(x, base - 460, 70 + 30 * power, '#9BFF6A', 0.35 * power) + `<circle cx="${x}" cy="${base - 460}" r="${fmt(14 + 6 * power)}" fill="#D8FFC0" opacity="${fmt(0.4 + 0.6 * power)}"/>`; return s; };
  // portal: interior (behind ring) -> ring -> rim arcs
  const pid = uid('pt'); let inside = `<clipPath id="${pid}"><circle cx="${pc.x}" cy="${pc.y}" r="${pc.r - 30}"/></clipPath><g clip-path="url(#${pid})">${rect(pc.x - pc.r, pc.y - pc.r, pc.r * 2, pc.r * 2, '#0A2A12')}`;
  for (let i = 0; i < 7; i++) { const rr = (pc.r - 30) * (1 - i / 7); const a = f * (0.6 + i * 0.25) * (i % 2 ? 1 : -1); inside += `<circle cx="${pc.x}" cy="${pc.y}" r="${fmt(rr)}" fill="none" stroke="${i % 2 ? '#3FD65A' : '#1E8A36'}" stroke-width="${fmt(18 - i)}" stroke-dasharray="${fmt(rr * 1.2)} ${fmt(rr * 0.5)}" transform="rotate(${fmt(a)} ${pc.x} ${pc.y})" opacity="${fmt(0.5 + 0.4 * power)}"/>`; }
  // a horned silhouette deep inside the portal (sits behind the ring)
  const dm = o.demon ?? 0; if (dm > 0) inside += `<g transform="translate(${pc.x} ${pc.y + 40}) scale(${fmt(0.8 + dm * 0.25)})" opacity="${fmt(dm)}"><path d="M-110 120 Q-120 -10 -60 -50 L-100 -150 L-30 -70 Q0 -84 30 -70 L100 -150 L60 -50 Q120 -10 110 120 Z" fill="#120604"/><path d="M-40 -20 L-12 -8 L-40 0 Z M40 -20 L12 -8 L40 0 Z" fill="#FFD23A"/></g>`;
  inside += glow(pc.x, pc.y, pc.r * 0.6, '#9BFF6A', 0.5 * power, '#F4FFE0') + `</g>`;
  let ring = `<circle cx="${pc.x}" cy="${pc.y}" r="${pc.r - 15}" fill="none" stroke="${L.steelDark}" stroke-width="44"/><circle cx="${pc.x}" cy="${pc.y}" r="${pc.r - 15}" fill="none" stroke="${L.steel}" stroke-width="28"/><circle cx="${pc.x}" cy="${pc.y}" r="${pc.r - 30}" fill="none" stroke="#3FD65A" stroke-width="${fmt(4 + 5 * power)}" opacity="${fmt(0.6 + 0.4 * power)}"/>`;
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; ring += `<rect x="${fmt(pc.x + Math.cos(a) * (pc.r - 15) - 12)}" y="${fmt(pc.y + Math.sin(a) * (pc.r - 15) - 12)}" width="24" height="24" rx="4" fill="${i % 4 ? L.copper : '#D8D0B8'}" transform="rotate(${fmt(a * 180 / Math.PI)} ${fmt(pc.x + Math.cos(a) * (pc.r - 15))} ${fmt(pc.y + Math.sin(a) * (pc.r - 15))})"/>`; }
  ring += rect(pc.x - 200, base - 40, 400, 40, L.steelDark) + rect(pc.x - 160, pc.y + pc.r - 20, 320, base - 40 - (pc.y + pc.r - 20), L.steelDark);
  let arcs = ''; if (power > 0.5) { const n = Math.round((power - 0.4) * 6); for (let i = 0; i < n; i++) { const a0 = (i * 1.7 + f * 0.05), a1 = a0 + 0.6; arcs += arc(pc.x + Math.cos(a0) * pc.r, pc.y + Math.sin(a0) * pc.r, pc.x + Math.cos(a1) * (pc.r + 60), pc.y + Math.sin(a1) * (pc.r + 60), f, i + 3, '#B8FF9A', 2.5, 6); } arcs += arc(pc.x - 330, base - 460, pc.x - pc.r + 10, pc.y - 40, f, 1, '#B8FF9A', 2.5) + arc(pc.x + 330, base - 460, pc.x + pc.r - 10, pc.y - 40, f, 2, '#B8FF9A', 2.5); }
  let floor = rect(-400, base, 2720, 600, L.floor); for (let x = -400; x < 2320; x += 120) floor += `<path d="M${x} ${base} L${x - 260} 1400" stroke="${L.floorDark}" stroke-width="3"/>`; floor += rect(-400, base, 2720, 8, L.floorDark);
  floor += `<ellipse cx="${pc.x}" cy="${base + 20}" rx="${pc.r * 1.1}" ry="40" fill="#9BFF6A" opacity="${fmt(0.12 * power)}"/>`;
  // foreground machine console (occluder, left-front)
  const fx = o.consoleX ?? 160; const fg = `<g transform="translate(${fx} ${base + 60})">${rect(-140, -170, 330, 400, '#4E5A54')}${rect(-140, -170, 330, 20, '#6E7A74')}${rect(-110, -130, 120, 80, '#16241C')}<path d="M-104 -90 ${[...Array(10)].map((_, i) => `L${-104 + i * 12} ${fmt(-90 + Math.sin(f * 0.4 + i) * 22 * power)}`).join(' ')}" stroke="#9BFF6A" stroke-width="3" fill="none"/>${[0, 1, 2].map(i => `<circle cx="${50 + i * 40}" cy="-110" r="12" fill="${['#D04A3A', '#E2B43A', '#4ACA6A'][i]}" opacity="${fmt(0.5 + 0.5 * ((Math.floor(f / 6) + i) % 2))}"/>`).join('')}<rect x="40" y="-70" width="16" height="60" fill="#2A2A28"/><circle cx="48" cy="-74" r="14" fill="#C8503A"/>${rect(-120, 0, 290, 30, '#3A4440')}</g>`;
  return { back: [{ d: 0.85, svg: wall + cables }, { d: 0.95, svg: inside + ring + coil(pc.x - 330) + coil(pc.x + 330) + arcs }, { d: 1, svg: floor }], front: [{ d: 1.3, svg: fg }], portal: pc };
}

// ================================================================ BALCONY at dusk (overlooking a Latverian town)
export function balcony(f, o = {}) {
  const B = SCENE.balcony; const base = o.base ?? 860; const sky = lin([[0, B.sky0], [0.55, B.sky1], [1, B.sky2]]);
  let far = `<defs>${sky.def}</defs>` + rect(-400, -300, 2720, 1500, `url(#${sky.id})`);
  far += `<circle cx="1500" cy="300" r="70" fill="#FFE2B0" opacity="0.9"/>` + glow(1500, 300, 260, '#FFC890', 0.35);
  const r = rng(3); for (let i = 0; i < 50; i++) far += `<circle cx="${fmt(-300 + r() * 2500)}" cy="${fmt(-200 + r() * 420)}" r="${fmt(1 + r() * 1.5)}" fill="#FFF6DC" opacity="${fmt(0.3 + 0.5 * Math.abs(Math.sin(f * 0.08 + i)))}"/>`;
  let mtn = faceted(-400, 2400, 640, 7, 2, B.mtnFar, '#4E3F78') + faceted(-300, 2300, 700, 9, 6, B.mtnMid, '#3D3062');
  // town silhouette with lit windows + castle towers
  let town = ''; const r2 = rng(17); for (let x = -300; x < 2300; x += 60 + r2() * 50) { const h = 60 + r2() * 110; town += rect(x, 760 - h, 58, h + 80, B.mtnNear) + path(`M${fmt(x - 4)} ${fmt(760 - h)} L${fmt(x + 29)} ${fmt(720 - h - r2() * 30)} L${fmt(x + 62)} ${fmt(760 - h)} Z`, B.mtnNear); for (let k = 0; k < 2; k++) if (r2() > 0.35) town += rect(x + 12 + k * 22, 780 - h + 20 + r2() * 40, 10, 14, '#FFD27A', `opacity="${fmt(0.6 + 0.4 * Math.sin(f * 0.05 + x))}"`); }
  town += `<path d="M300 760 L300 470 L330 430 L360 470 L360 760 Z M380 760 L380 520 L470 520 L470 760 Z M490 760 L490 440 L525 390 L560 440 L560 760 Z" fill="#2A2246"/>` + [[318, 500], [508, 470], [420, 560]].map(([x, y]) => rect(x, y, 14, 22, '#FFD27A')).join('');
  // balcony floor + back wall pieces + rail (front)
  let floor = rect(-400, base - 40, 2720, 700, '#7E7494') + rect(-400, base - 40, 2720, 12, '#6A6080'); for (let x = -400; x < 2320; x += 150) floor += `<path d="M${x} ${base - 28} L${x - 200} 1400" stroke="#6A6080" stroke-width="3"/>`;
  floor += rect(-400, 0, 220, base, B.stoneDark) + rect(2140, 0, 220, base, B.stoneDark);
  let rail = rect(-400, base - 160, 2720, 26, B.stone) + rect(-400, base - 134, 2720, 8, B.stoneDark);
  for (let x = -380; x < 2320; x += 70) rail += path(`M${x} ${base - 126} Q${x - 14} ${base - 90} ${x} ${base - 60} Q${x - 12} ${base - 50} ${x} ${base - 40} L${x + 34} ${base - 40} Q${x + 46} ${base - 50} ${x + 34} ${base - 60} Q${x + 48} ${base - 90} ${x + 34} ${base - 126} Z`, B.stone) + rect(x + 22, base - 126, 12, 86, B.stoneDark, 'opacity="0.6"');
  rail += rect(-400, base - 44, 2720, 16, B.stoneDark);
  // foreground: a tall pillar edge + hanging lantern (occluders)
  const fg = `<g>${rect(-160, -200, 220, 1500, '#5E5470')}${rect(20, -200, 40, 1500, '#4A4060')}<g transform="translate(1880 ${fmt(140 + Math.sin(f / FPS) * 3)})"><path d="M0 -400 L0 0" stroke="#2A2230" stroke-width="5"/>${glow(0, 40, 160, '#FFC870', 0.5)}<path d="M-26 0 L26 0 L20 80 L-20 80 Z" fill="#3A3040"/><rect x="-16" y="10" width="32" height="60" fill="#FFD98A"/></g></g>`;
  return { back: [{ d: 0.1, svg: far }, { d: 0.25, svg: mtn }, { d: 0.45, svg: town }, { d: 1, svg: floor }], front: [{ d: 1.08, svg: rail }, { d: 1.35, svg: fg }] };
}

// ================================================================ extra core modules for the full video
export function snowMemorial(f, o = {}) {
  const base = o.base ?? 800; const sky = lin([[0, '#5A6A8A'], [1, '#B8C4D4']]);
  let far = `<defs>${sky.def}</defs>` + rect(-400, -300, 2720, 1500, `url(#${sky.id})`) + faceted(-400, 2400, 560, 6, 12, '#8494B0', '#6A7A98') + faceted(-300, 2300, 650, 8, 13, '#6E7E9C', '#5A6A88');
  let firs = ''; const r = rng(44); for (let i = 0; i < 18; i++) { const x = -300 + i * 150 + r() * 60, h = 180 + r() * 160, y = base - 20 + r() * 30; firs += path(`M${fmt(x - h * 0.28)} ${fmt(y)} L${fmt(x)} ${fmt(y - h)} L${fmt(x + h * 0.28)} ${fmt(y)} Z`, '#24403E') + path(`M${fmt(x - h * 0.22)} ${fmt(y - h * 0.3)} L${fmt(x)} ${fmt(y - h * 0.56)} L${fmt(x + h * 0.22)} ${fmt(y - h * 0.3)} L${fmt(x)} ${fmt(y - h * 0.4)} Z M${fmt(x - h * 0.12)} ${fmt(y - h * 0.66)} L${fmt(x)} ${fmt(y - h)} L${fmt(x + h * 0.12)} ${fmt(y - h * 0.66)} L${fmt(x)} ${fmt(y - h * 0.74)} Z`, '#EEF2F6'); }
  let ground = rect(-400, base, 2720, 700, '#E6ECF2') + `<ellipse cx="400" cy="${base + 80}" rx="300" ry="30" fill="#D2DAE4"/><ellipse cx="1500" cy="${base + 120}" rx="400" ry="40" fill="#D2DAE4"/>`;
  ground += `<g transform="translate(${o.stoneX ?? 1240} ${base + 30})"><path d="M-110 0 L-110 -220 Q0 -300 110 -220 L110 0 Z" fill="#9AA2AC"/><path d="M40 -280 Q110 -250 110 -220 L110 0 L60 0 Z" fill="#7E8690"/><path d="M-110 -214 Q0 -300 110 -214 Q0 -268 -110 -214 Z" fill="#F4F7FA"/>${rect(-60, -150, 120, 8, '#6E7680')}${rect(-46, -120, 92, 6, '#6E7680')}${rect(-140, -8, 280, 26, '#F4F7FA', 'rx="13"')}</g>`;
  ground += [[300, base + 20, 70], [1800, base + 40, 90]].map(([x, y, s]) => `<ellipse cx="${x}" cy="${y}" rx="${s}" ry="${s * 0.55}" fill="#8A929E"/><ellipse cx="${x - s * 0.1}" cy="${y - s * 0.35}" rx="${s * 0.8}" ry="${s * 0.25}" fill="#F4F7FA"/>`).join('');
  return { back: [{ d: 0.2, svg: far }, { d: 0.6, svg: firs }, { d: 1, svg: ground }], front: [{ d: 1.2, svg: flecks(f, { seed: 33, n: 70, op: 0.85, size: [2, 5], speed: 1.0 }) }] };
}
export function classroom(f, o = {}) {
  const base = o.base ?? 820; let wall = rect(-400, -300, 2720, 1500, '#D8CDB4') + rect(-400, base - 300, 2720, 300, '#8A6040') + rect(-400, base - 300, 2720, 12, '#6E4A30');
  wall += rect(360, 120, 1200, 440, '#5A4030') + rect(380, 140, 1160, 400, '#2E5A44');
  // chalk: generic shapes and a sine plot (not a copied formula board)
  wall += `<g stroke="#E6EEE6" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.85"><path d="M440 220 l60 0 M440 260 l120 0 M440 300 l90 0 M440 340 l140 0"/><path d="M700 380 ${[...Array(30)].map((_, i) => `L${700 + i * 14} ${fmt(380 - Math.sin(i / 4) * 80 * Math.exp(-i / 18))}`).join(' ')}"/><path d="M700 260 L700 480 L1140 480"/><circle cx="1320" cy="300" r="90"/><path d="M1230 300 L1410 300 M1320 210 L1320 390"/></g>`;
  wall += rect(1620, 160, 160, 220, '#EFE3CB') + rect(1640, 190, 100, 8, '#8A8A7A') + rect(1640, 220, 70, 8, '#8A8A7A') + rect(120, 180, 160, 200, '#C8B48A') + [0, 1, 2, 3].map(i => rect(140, 200 + i * 40, 120, 26, ['#E2D0A0', '#EFE3CB'][i % 2])).join('');
  let floor = rect(-400, base, 2720, 600, '#9A7452'); for (let x = -400; x < 2320; x += 90) floor += `<path d="M${x} ${base} L${x - 180} 1400" stroke="#86623F" stroke-width="3"/>`;
  const fg = [200, 1700].map(x => `<g>${rect(x - 160, base + 90, 320, 30, '#6E4A30')}${rect(x - 140, base + 120, 20, 200, '#5A3A24')}${rect(x + 120, base + 120, 20, 200, '#5A3A24')}</g>`).join('');
  return { back: [{ d: 0.85, svg: wall }, { d: 1, svg: floor }], front: [{ d: 1.25, svg: fg }] };
}
export const SETS = { cosmos, village, tent, throneHall, lab, balcony, snowMemorial, classroom };
