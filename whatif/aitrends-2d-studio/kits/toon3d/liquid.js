// kits/toon3d/liquid.js — toon liquids for the Toon 3D style (London Beer Flood pack): a curling beer WAVE with a foam crest,
// a flat flood POOL that can rise, a gushing TORRENT (a stream that arcs out of a hole) and a SPLASH fountain.
// All deterministic: call .update(t) every frame with the shot-local time. No bodies, no gore: danger reads as liquid, foam and debris.
//
//   import * as LQ from '/kits/toon3d/liquid.js';
//   const wave = LQ.beerWave({ w: 12, h: 5 }); wave.position.set(0, 0, -20); st.add(wave);     // crest faces +Z
//   draw: wave.position.z = -20 + t * 6; wave.update(t);
//   const pool = LQ.beerPool({ w: 8, d: 30 }); pool.setLevel(0.6); pool.update(t);
//   const jet = LQ.torrent({ from: [0, 3, 0], vel: [0, 0, 4], r: 0.45 }); jet.setFlow(k); jet.update(t);
//   const sp = LQ.splash({ size: 1 }); sp.update(t);
// Colours: LQ.BEER = { body, light, dark, foam }. Pass { color, foam } to make it water, mud, etc.
import { THREE, toon, canvasTex, outline, ramp } from './toon.js';
import { rng, noise, clamp, lerp } from '/engine/core.js';
import * as FX from './fx.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const BEER = { body: '#6e3f16', light: '#9a5e24', dark: '#3e220c', foam: '#f3e7c6' };
const C = (h) => new THREE.Color(h);
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

// streaky liquid texture (vertical flow lines + bubbles), tinted by the material colour
let _streak = null;
function streakTex() {
  return (_streak ||= canvasTex(256, 256, (g, w, h) => {
    const r = rng(11); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { const x = r() * w, ww = 3 + r() * 10; g.fillStyle = `rgba(${r() < 0.55 ? '255,236,190' : '60,30,10'},${0.12 + r() * 0.18})`; g.fillRect(x, 0, ww, h); }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,240,210,.35)'; g.beginPath(); g.arc(r() * w, r() * h, 1.5 + r() * 3.5, 0, 7); g.fill(); }
  }, { repeat: [1, 1] }));
}
const flowTex = (rep) => { const t = streakTex().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t; };

// ---------------------------------------------------------------------------------------------
// beerWave({ w, h, back, color, foam, seed, crestFoam, spray }) — a curling wall of liquid running across X, crest facing +Z.
// Origin = the wave's foot on the ground, centred in X. Height ~h, lip overhangs ~0.7h in front of the origin.
// Extras: .update(t) (foam churn, spray, a slow surge), .lipZ (local z of the lip), .h, .w
export function beerWave(o = {}) {
  const { w = 12, h = 5, back = 1.8, color = BEER.body, light = BEER.light, foam = BEER.foam, seed = 1, spray = true, steps = 36 } = o;
  const r = rng(seed); const g = new THREE.Group(); g.h = h; g.w = w;
  // the curl profile (forward z, up y) in units of h; the shape closes along the ground
  const P = [[-back, 0], [-back * 0.55, 0.32], [-0.75, 0.8], [-0.2, 0.99], [0.25, 0.98], [0.6, 0.86], [0.78, 0.68], [0.66, 0.56], [0.44, 0.6], [0.3, 0.5], [0.26, 0.3], [0.36, 0.1], [0.62, 0]];
  const sh = new THREE.Shape(); sh.moveTo(P[0][0] * h, P[0][1] * h); sh.splineThru(P.slice(1).map(([z, y]) => new THREE.Vector2(z * h, y * h))); sh.lineTo(P[0][0] * h, 0);
  let geo = new THREE.ExtrudeGeometry(sh, { depth: w, steps, bevelEnabled: false, curveSegments: 48 });
  geo.translate(0, 0, -w / 2); geo.rotateY(-Math.PI / 2);   // shape x -> world z (forward), extrusion -> world x
  geo.deleteAttribute('uv'); geo.deleteAttribute('normal'); geo = mergeVertices(geo, 1e-4);
  // irregular crest along X (deterministic), applied to the body and the foam alike
  const ph = [r() * 10, r() * 10, r() * 10];
  const bend = (x, y, z) => { const k = smooth(0.15, 1, y / h); const n1 = noise(x * 0.32 + ph[0], 3), n2 = noise(x * 0.18 + ph[1], 5);
    return [x, y * (1 + 0.13 * n1 * k), z + (0.22 * n2 + 0.08 * noise(x * 0.9 + ph[2], 9)) * h * k]; };
  const pos = geo.attributes.position; const col = new Float32Array(pos.count * 3); const cb = C(color), cl = C(light), cf = C(foam), tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = bend(pos.getX(i), pos.getY(i), pos.getZ(i)); pos.setXYZ(i, x, y, z);
    const k = y / h; tmp.copy(cb).lerp(cl, smooth(0.1, 0.85, k)); if (k > 0.88 || (z > 0.5 * h && k > 0.5)) tmp.lerp(cf, 0.55); col.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const mat = new THREE.MeshToonMaterial({ color: 0xffffff, vertexColors: true, gradientMap: ramp(), side: THREE.DoubleSide });
  const body = new THREE.Mesh(geo, mat); body.castShadow = true; body.receiveShadow = true; g.add(body);
  // foam: churning cream balls along the crest, the lip and the foot
  const foamM = toon(foam, { emissive: C(foam), emissiveIntensity: 0.28 }), foamM2 = toon('#e4d2a6', { emissive: C('#e4d2a6'), emissiveIntensity: 0.2 });
  const sph = new THREE.SphereGeometry(1, 14, 10); const F = [];
  const rows = [[0.05, 1.0, 0.075, 0.9], [0.62, 0.8, 0.065, 1.0], [0.74, 0.64, 0.05, 1.1], [0.55, 0.06, 0.06, 0.9]];
  for (const [z0, y0, s0, dens] of rows) for (let x = -w / 2; x <= w / 2; x += 0.55 / dens) {
    const m = new THREE.Mesh(sph, r() < 0.7 ? foamM : foamM2); const [bx, by, bz] = bend(x + (r() - 0.5) * 0.3, y0 * h, z0 * h + (r() - 0.5) * 0.15 * h);
    m.position.set(bx, by, bz); const s = s0 * h * (0.6 + r() * 0.7); m.scale.setScalar(s); m.castShadow = false; g.add(m); F.push({ m, base: [bx, by, bz], s, ph: r() * 10, sp: 2 + r() * 3 });
  }
  outline(g, { px: 2.6, color: '#2a160a' });
  // spray: puffy cream clouds blown off the crest
  const sprays = [];
  if (spray) for (let i = 0; i < Math.max(2, Math.round(w / 4)); i++) { const s = FX.smoke({ count: 6, size: 0.085 * h, rise: 0.12 * h, life: 1.8, spread: 0.35 * h, color: foam, seed: seed * 10 + i, drift: [0, 0.15 * h] }); const x = -w / 2 + (i + 0.5) * (w / Math.max(2, Math.round(w / 4))); const [bx, by, bz] = bend(x, 0.95 * h, 0.5 * h); s.position.set(bx, by, bz); g.add(s); sprays.push(s); }
  g.lipZ = 0.75 * h;
  g.update = (t) => {
    for (const f of F) { const n = noise(t * f.sp + f.ph, 4); f.m.position.set(f.base[0] + n * 0.08 * h, f.base[1] + Math.abs(noise(t * f.sp * 1.3 + f.ph, 6)) * 0.06 * h, f.base[2] + n * 0.05 * h); f.m.scale.setScalar(f.s * (0.9 + 0.18 * noise(t * 3 + f.ph, 8))); }
    sprays.forEach((s, i) => s.update(t + i * 0.7));
    body.scale.y = 1 + 0.025 * Math.sin(t * 2.3 + ph[0]);
  };
  g.update(0); return g;
}

// ---------------------------------------------------------------------------------------------
// beerPool({ w, d, color, foam, patches, seed }) — a flat flood surface (top at y = 0 of the group; move it with setLevel).
// Flow lines drift along +Z ({ flow: speed }). Foam patches bob on top. .setLevel(y), .update(t)
export function beerPool(o = {}) {
  const { w = 8, d = 20, color = BEER.body, foam = BEER.foam, patches = Math.round(w * d / 10), seed = 3, flow = 0.4, rep = [w / 4, d / 4] } = o;
  const r = rng(seed); const g = new THREE.Group();
  const map = flowTex(rep); const mat = toon(color, { map, fresh: true });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(w, d, 1, 1), mat); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; top.userData.noOutline = true; g.add(top);
  // a thin dark body below the surface so the pool has a visible edge from low angles
  const side = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), toon(BEER.dark)); side.position.y = -0.505; side.userData.noOutline = true; g.add(side);
  const fm = toon(foam, { emissive: C(foam), emissiveIntensity: 0.25 }); const sph = new THREE.SphereGeometry(1, 12, 8); const F = [];
  const fg = new THREE.Group(); g.add(fg);
  for (let i = 0; i < patches; i++) { const p = new THREE.Group(); const n = 2 + Math.floor(r() * 4); for (let j = 0; j < n; j++) { const b = new THREE.Mesh(sph, fm); const s = 0.12 + r() * 0.22; b.scale.set(s * 1.4, s * 0.35, s); b.position.set((r() - 0.5) * 0.6, 0, (r() - 0.5) * 0.5); p.add(b); }
    p.position.set((r() - 0.5) * w * 0.92, 0.02, (r() - 0.5) * d * 0.96); fg.add(p); F.push({ p, z0: p.position.z, ph: r() * 10 }); }
  outline(fg, { px: 2, color: '#2a160a' });
  g.setLevel = (y) => { g.position.y = y; return g; };
  g.update = (t) => { map.offset.set(Math.sin(t * 0.3) * 0.05, -t * flow / 4); for (const f of F) { f.p.position.y = 0.02 + Math.sin(t * 2 + f.ph) * 0.02; let z = f.z0 + t * flow; z = ((z + d / 2) % d + d) % d - d / 2; f.p.position.z = z; } };
  g.update(0); return g;
}

// ---------------------------------------------------------------------------------------------
// torrent({ from: [x,y,z], vel: [vx,vy,vz], r, time, color, foam, seed }) — a thick stream thrown out of a hole, falling on a parabola.
// .setFlow(k 0..1) grows it from the hole, .update(t) scrolls the flow; .end = landing point (THREE.Vector3)
export function torrent(o = {}) {
  const { from = [0, 2, 0], vel = [0, 0, 4], r = 0.4, time = 1.2, color = BEER.body, foam = BEER.foam, seed = 5, grav = 9, splashSize = 1 } = o;
  const g = new THREE.Group(); const pts = []; const N = 40;
  for (let i = 0; i <= N; i++) { const s = (i / N) * time; const y = from[1] + vel[1] * s - 0.5 * grav * s * s; pts.push(new THREE.Vector3(from[0] + vel[0] * s, Math.max(y, 0), from[2] + vel[2] * s)); if (y <= 0) break; }
  const curve = new THREE.CatmullRomCurve3(pts); const segs = 48, radial = 14;
  const geo = new THREE.TubeGeometry(curve, segs, r, radial, false);
  // widen the stream as it falls
  const p = geo.attributes.position, nrm = geo.attributes.normal; for (let i = 0; i < p.count; i++) { const seg = Math.floor(i / (radial + 1)) / segs; const k = 1 + seg * 0.7; p.setXYZ(i, p.getX(i) + nrm.getX(i) * r * (k - 1), p.getY(i) + nrm.getY(i) * r * (k - 1), p.getZ(i) + nrm.getZ(i) * r * (k - 1)); }
  const map = flowTex([3, 1]); const mat = toon(color, { map, fresh: true });
  const tube = new THREE.Mesh(geo, mat); tube.castShadow = true; g.add(tube);
  outline(tube, { px: 2.4, color: '#2a160a' });
  const total = geo.index.count; g.end = pts[pts.length - 1].clone();
  const lip = new THREE.Group(); const fm = toon(foam, { emissive: C(foam), emissiveIntensity: 0.25 }); const sph = new THREE.SphereGeometry(1, 12, 8); const rr = rng(seed);
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(sph, fm); const a = (i / 7) * Math.PI * 2; b.position.set(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, 0); b.scale.setScalar(r * (0.28 + rr() * 0.2)); lip.add(b); }
  lip.position.set(...from); lip.lookAt(from[0] + vel[0], from[1] + vel[1], from[2] + vel[2]); outline(lip, { px: 2, color: '#2a160a' }); g.add(lip);
  const sp = splash({ size: splashSize * r * 2.2, seed, color, foam }); sp.position.copy(g.end); g.add(sp);
  let flow = 1;
  g.setFlow = (k) => { flow = clamp(k); const n = Math.floor(total * flow / 6) * 6; geo.setDrawRange(0, n); tube.visible = n > 0; if (tube.userData.hull) tube.userData.hull.visible = n > 0; lip.visible = flow > 0.02; sp.visible = flow > 0.95; return g; };
  g.update = (t) => { map.offset.x = -t * 1.6; lip.children.forEach((b, i) => b.scale.setScalar(r * (0.3 + 0.12 * Math.sin(t * 9 + i)))); sp.update(t); };
  g.setFlow(1); g.update(0); return g;
}

// ---------------------------------------------------------------------------------------------
// splash({ size, count, seed, color, foam, period }) — a looping fountain of droplets and foam blobs (impact points, burst vats)
export function splash(o = {}) {
  const { size = 1, count = 18, seed = 7, color = BEER.light, foam = BEER.foam, period = 0.9 } = o; const r = rng(seed); const g = new THREE.Group();
  const sph = new THREE.SphereGeometry(1, 10, 8); const mA = toon(color), mB = toon(foam, { emissive: C(foam), emissiveIntensity: 0.25 }); const P = [];
  for (let i = 0; i < count; i++) { const m = new THREE.Mesh(sph, r() < 0.5 ? mA : mB); m.castShadow = false; g.add(m); const a = r() * Math.PI * 2, sp = 0.5 + r() * 0.8; P.push({ m, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: 2.2 + r() * 1.6, s: 0.08 + r() * 0.1, t0: r() * period }); }
  outline(g, { px: 1.8, color: '#2a160a' });
  g.update = (t) => { for (const p of P) { const a = (((t + p.t0) % period) + period) % period; const y = (p.vy * a - 4.5 * a * a) * size; p.m.position.set(p.vx * a * size * 1.6, Math.max(0, y), p.vz * a * size * 1.6); p.m.scale.setScalar(Math.max(0.001, p.s * size * (1 - a / period * 0.6))); } };
  g.update(0); return g;
}
