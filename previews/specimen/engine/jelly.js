// jelly.js: an anatomically modelled Turritopsis-style hydromedusa (procedural three.js). The materials come from the look.
// Parts:
// - bell: an exumbrella (outer dome) plus a subumbrella (inner surface) with mesogloea thickness and a velum lip;
// - manubrium: the red-orange gut, a cruciform vase hanging inside the bell;
// - 4 radial canals with gonads, and a ring canal at the margin;
// - tentacle bulbs plus ~72 fine marginal tentacles (tubes along swaying curves);
// - 4 short frilled oral arms.
// Every part is tagged so a look can assign materials: userData.part = bell | sub | gut | canal | gonad | ring | bulb | tentacle | arm.
import * as THREE from 'three';
const H = (i, s = 0) => { let h = Math.imul((i | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((s | 0) + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 13; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
export function buildJelly(M, o = {}) {
  const R = o.R ?? 1.0, NT = o.tentacles ?? 72, t = o.t ?? 0, pulse = o.pulse ?? 0.3; const g = new THREE.Group();
  const add = (geo, part) => { const m = new THREE.Mesh(geo, M[part] || M.bell); m.userData.part = part; m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const k = 1 - 0.12 * pulse, hgt = R * 0.95 * (1 + 0.1 * pulse);
  // exumbrella profile (top -> margin), slightly bell-shaped (taller than a hemisphere, like Turritopsis)
  const outer = []; for (let i = 0; i <= 40; i++) { const u = i / 40; const a = u * Math.PI / 2; const r = Math.sin(a) * R * k * (1 + 0.06 * Math.sin(u * Math.PI)); const y = Math.cos(a) * hgt * (1 - 0.08 * u * u); outer.push(new THREE.Vector2(Math.max(0.001, r), y)); }
  outer.push(new THREE.Vector2(R * k * 0.99, -R * 0.04)); outer.push(new THREE.Vector2(R * k * 0.86, -R * 0.06));   // margin + velum lip
  add(new THREE.LatheGeometry(outer, 96), 'bell');
  const inner = outer.slice(0, 40).map(v => new THREE.Vector2(Math.max(0.001, v.x * 0.86), v.y * 0.8 - R * 0.06)); add(new THREE.LatheGeometry(inner, 96), 'sub');
  // ring canal
  const ring = add(new THREE.TorusGeometry(R * k * 0.95, R * 0.022, 8, 96), 'ring'); ring.rotation.x = Math.PI / 2; ring.position.y = -R * 0.02;
  // manubrium: a cruciform vase (four lobes) hanging from the apex of the subumbrella
  const vase = []; for (let i = 0; i <= 24; i++) { const u = i / 24; vase.push(new THREE.Vector2(R * (0.08 + 0.2 * Math.sin(u * Math.PI * 0.9) * (1 - 0.3 * u)), hgt * 0.62 - u * hgt * 0.78)); }
  const vg = new THREE.LatheGeometry(vase, 48); { const p = vg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x); const f = 1 + 0.32 * Math.cos(4 * a); p.setX(i, x * f); p.setZ(i, z * f); } vg.computeVertexNormals(); } add(vg, 'gut');
  // radial canals + gonads (on the inner bell, at 45° offsets)
  for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2 + Math.PI / 4; const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; const v = inner[Math.min(39, Math.round(4 + u * 35))]; pts.push(new THREE.Vector3(Math.cos(a) * v.x * 1.01, v.y, Math.sin(a) * v.x * 1.01)); }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, R * 0.018, 6), 'canal');
    const gp = pts[8]; const gm = add(new THREE.SphereGeometry(R * 0.11, 16, 10), 'gonad'); gm.position.copy(gp).multiplyScalar(0.92); gm.scale.set(1, 0.6, 0.55); gm.lookAt(0, gp.y, 0); }
  // marginal tentacles: bulb at the margin, then a long fine tube along a gently swaying curve
  for (let i = 0; i < NT; i++) { const a = i / NT * Math.PI * 2 + H(i, 1) * 0.04; const bx = Math.cos(a) * R * k * 0.97, bz = Math.sin(a) * R * k * 0.97; const L = R * (1.6 + 1.4 * H(i, 2)) * (o.tentLen ?? 1);
    const bulb = add(new THREE.SphereGeometry(R * 0.028, 8, 6), 'bulb'); bulb.position.set(bx, -R * 0.03, bz);
    const pts = []; for (let s = 0; s <= 14; s++) { const u = s / 14; const sw = Math.sin(t * 1.4 + i * 0.7 - u * 4.5) * R * 0.12 * u * u; const curl = Math.sin(u * 3 + i) * R * 0.05 * u;
      pts.push(new THREE.Vector3(bx * (1 - 0.12 * u) + Math.cos(a + 1.57) * (sw + curl) + (o.drift ?? 0) * u * u * R, -R * 0.03 - L * u, bz * (1 - 0.12 * u) + Math.sin(a + 1.57) * (sw + curl))); }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, R * (0.006 + 0.004 * H(i, 3)) * (o.tentR ?? 1), 5), 'tentacle'); }
  // oral arms: 4 short frilled lips at the manubrium mouth
  for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2; const pts = []; for (let s = 0; s <= 10; s++) { const u = s / 10; pts.push(new THREE.Vector3(Math.cos(a) * R * (0.1 + 0.12 * u) + Math.sin(u * 9 + q) * R * 0.03, -hgt * 0.16 - u * R * 0.42, Math.sin(a) * R * (0.1 + 0.12 * u) + Math.cos(u * 9 + q) * R * 0.03)); }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, R * 0.035, 7), 'arm'); }
  return g;
}
