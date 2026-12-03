// anatomy.js: an ANONYMOUS sagittal head-and-neck section (facing +x), built as a layered 3D relief (extruded shapes with bevels).
// It is generic anatomy, not any real person's likeness. Parts carry userData.part:
// skin, bone (skull, mandible, vertebrae, hyoid), brain, air (nasal cavity, pharynx, trachea), tongue, palate, disc, gland (accent).
// The gland sits at the back of the nasopharynx, over the torus tubarius: the "tubarial gland" region (the placeholder hook).
import * as THREE from 'three';
const V = (a) => a.map(([x, y]) => new THREE.Vector2(x, y));
function shape(pts, holes = []) { const s = new THREE.Shape(); s.setFromPoints(new THREE.SplineCurve(V(pts.concat([pts[0]]))).getPoints(pts.length * 10)); holes.forEach(h => { const p = new THREE.Path(); p.setFromPoints(new THREE.SplineCurve(V(h.concat([h[0]]))).getPoints(h.length * 10)); s.holes.push(p); }); return s; }
const SKIN = [[-0.55, -1.75], [-0.6, -1.0], [-0.82, -0.35], [-1.02, 0.15], [-0.98, 0.62], [-0.62, 1.02], [0.0, 1.16], [0.55, 0.98], [0.82, 0.62], [0.86, 0.36], [0.84, 0.28], [1.08, 0.0], [1.06, -0.06], [0.9, -0.08], [0.94, -0.2], [0.87, -0.29], [0.91, -0.38], [0.86, -0.5], [0.82, -0.64], [0.6, -0.76], [0.4, -0.82], [0.3, -0.98], [0.33, -1.75]];
const CRAN_O = [[-0.92, 0.12], [-0.9, 0.6], [-0.56, 0.96], [0.0, 1.08], [0.5, 0.92], [0.74, 0.6], [0.76, 0.36], [0.55, 0.3], [0.2, 0.28], [-0.25, 0.08], [-0.6, -0.12]];
const CRAN_I = [[-0.83, 0.14], [-0.81, 0.58], [-0.52, 0.88], [0.0, 0.99], [0.46, 0.85], [0.66, 0.58], [0.66, 0.4], [0.5, 0.36], [0.15, 0.36], [-0.25, 0.16], [-0.58, -0.04]];
const BRAIN = [[-0.78, 0.18], [-0.76, 0.56], [-0.5, 0.84], [0.0, 0.94], [0.42, 0.82], [0.6, 0.58], [0.6, 0.44], [0.3, 0.4], [-0.05, 0.36], [-0.3, 0.2], [-0.55, 0.02]];
const FACE_BONE = [[0.56, 0.32], [0.72, 0.34], [0.8, 0.2], [0.74, 0.02], [0.7, -0.08], [0.5, -0.06], [0.42, 0.12]];
const MANDIBLE = [[0.25, -0.26], [0.78, -0.42], [0.8, -0.6], [0.6, -0.7], [0.35, -0.62], [0.12, -0.5], [0.0, -0.22], [0.08, -0.16], [0.18, -0.42], [0.36, -0.5], [0.58, -0.56], [0.7, -0.5], [0.62, -0.44]];
const NASAL = [[0.98, -0.02], [0.8, 0.12], [0.4, 0.2], [0.1, 0.14], [0.02, 0.02], [0.08, -0.05], [0.4, -0.02], [0.82, -0.04]];
const PHARYNX = [[0.02, 0.06], [0.1, 0.02], [0.14, -0.3], [0.12, -0.7], [0.14, -1.0], [0.16, -1.75], [0.0, -1.75], [-0.02, -1.0], [-0.04, -0.6], [-0.06, -0.2]];
const TONGUE = [[0.2, -0.18], [0.5, -0.14], [0.78, -0.26], [0.7, -0.38], [0.45, -0.46], [0.22, -0.5], [0.14, -0.36]];
const PALATE = [[0.78, -0.07], [0.5, -0.09], [0.22, -0.12], [0.12, -0.2], [0.18, -0.14], [0.5, -0.12], [0.76, -0.11]];
export const GLAND = { x: 0.07, y: 0.07 };
export function buildHead(M, o = {}) { const g = new THREE.Group(); const ex = (s, depth, z, part, bevel = 0.02) => { const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 24 }); const m = new THREE.Mesh(geo, M[part] || M.skin); m.position.z = z; m.userData.part = part; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  ex(shape(SKIN), 0.18, -0.18, 'skin', 0.04);
  ex(shape(CRAN_O, [CRAN_I]), 0.06, 0.02, 'bone');
  ex(shape(BRAIN), 0.05, 0.0, 'brain'); const gy = new THREE.Group(); for (let i = 0; i < 9; i++) { const c = new THREE.EllipseCurve(-0.4 + i * 0.12, 0.62 + Math.sin(i) * 0.08, 0.07, 0.11, 0, Math.PI, false, i * 0.4); const pts = c.getPoints(16).map(p => new THREE.Vector3(p.x, p.y, 0.065)); const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), M.gyri || new THREE.LineBasicMaterial({ color: '#555' })); l.userData.part = 'gyri'; gy.add(l); } g.add(gy);
  ex(shape(FACE_BONE), 0.05, 0.02, 'bone'); ex(shape(MANDIBLE), 0.06, 0.02, 'bone');
  ex(shape(NASAL), 0.03, 0.01, 'air', 0.01); ex(shape(PHARYNX), 0.03, 0.01, 'air', 0.01); ex(shape(TONGUE), 0.07, 0.01, 'tongue'); ex(shape(PALATE), 0.04, 0.03, 'palate', 0.01);
  for (let i = 0; i < 9; i++) { const y = -0.2 - i * 0.17; const vb = new THREE.Shape(); vb.moveTo(-0.32, y); vb.lineTo(-0.08, y + 0.01); vb.lineTo(-0.07, y - 0.12); vb.lineTo(-0.31, y - 0.13); vb.closePath(); ex(vb, 0.06, 0.02, 'bone', 0.015);
    const sp = new THREE.Shape(); sp.moveTo(-0.32, y - 0.03); sp.lineTo(-0.5, y - 0.07); sp.lineTo(-0.5, y - 0.1); sp.lineTo(-0.32, y - 0.09); sp.closePath(); ex(sp, 0.04, 0.02, 'bone', 0.01);
    if (i < 8) { const d = new THREE.Shape(); d.moveTo(-0.31, y - 0.135); d.lineTo(-0.075, y - 0.125); d.lineTo(-0.075, y - 0.165); d.lineTo(-0.31, y - 0.17); d.closePath(); ex(d, 0.05, 0.02, 'disc', 0.008); } }
  const hy = new THREE.Shape(); hy.absellipse(0.32, -0.78, 0.1, 0.03, 0, Math.PI * 2); ex(hy, 0.04, 0.02, 'bone', 0.01);
  const gl = new THREE.Shape(); gl.absellipse(GLAND.x, GLAND.y, 0.085, 0.035, 0, Math.PI * 2, false, -0.5); const gm = ex(gl, 0.06, 0.05, 'gland', 0.015);
  return g; }
