// kits/explainer3d/stage.js — the bright "3D explainer" look (Justin W Film): clean soft-shadowed PBR, sunny sky,
// a soft studio environment for gentle reflections, no outlines. Pairs with adult.js (characters) and set.js (cutaways).
//   import { stage, mat, rbox, cyl, ball } from '/kits/explainer3d/stage.js';
// Units: metres. An adult is ~1.8 m tall. Characters face +Z (toward the default camera); their LEFT is +X.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { E, key, ease, clamp, lerp, rng, noise } from '/engine/core.js';
export { THREE, key, ease, clamp, lerp, rng, noise };

// ---------- materials (shared + cached) ----------
const _m = new Map();
// mat('#c0392b', { rough: 0.7, metal: 0, emissive, ei, opacity, side, fresh })
export function mat(color, o = {}) {
  const k = o.fresh ? null : JSON.stringify([color, o]);
  if (k && _m.has(k)) return _m.get(k);
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: o.rough ?? 0.72, metalness: o.metal ?? 0,
    ...(o.emissive ? { emissive: new THREE.Color(o.emissive), emissiveIntensity: o.ei ?? 1 } : {}),
    ...(o.opacity != null ? { transparent: true, opacity: o.opacity, depthWrite: o.depthWrite ?? false } : {}),
    ...(o.side ? { side: o.side } : {}), ...(o.map ? { map: o.map } : {}), ...(o.flat ? { flatShading: true } : {}) });
  if (k) _m.set(k, m); return m;
}
export const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c), ...o });
export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.repeat); }
  return t;
}

// ---------- primitives (cast + receive shadows) ----------
const M = (c) => (typeof c === 'string' ? mat(c) : c);
const prep = (m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; return m; };
const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
export const rbox = (w, h, d, c, x = 0, y = 0, z = 0, r = 0.03) => at(prep(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), M(c))), x, y, z);
export const box = (w, h, d, c, x = 0, y = 0, z = 0) => at(prep(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c))), x, y, z);
export const cyl = (rt, rb, h, c, x = 0, y = 0, z = 0, seg = 24) => at(prep(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), M(c))), x, y, z);
export const ball = (r, c, x = 0, y = 0, z = 0, seg = 24) => at(prep(new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), M(c))), x, y, z);
export const capsule = (r, len, c, x = 0, y = 0, z = 0) => at(prep(new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 14), M(c))), x, y, z);
export const torus = (r, t, c, x = 0, y = 0, z = 0, arc = Math.PI * 2) => at(prep(new THREE.Mesh(new THREE.TorusGeometry(r, t, 12, 32, arc), M(c))), x, y, z);
export function plane(w, h, c, x = 0, y = 0, z = 0) { return at(prep(new THREE.Mesh(new THREE.PlaneGeometry(w, h), M(c)), false, true), x, y, z); }
export function ground(w, d, c, x = 0, z = 0) { const m = plane(w, d, c, x, 0, z); m.rotation.x = -Math.PI / 2; return m; }
export const group = (...kids) => { const g = new THREE.Group(); kids.forEach(k => k && g.add(k)); return g; };
export function blob(r = 0.5, a = 0.3) {   // soft contact shadow
  const tex = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.5, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: a, depthWrite: false, color: '#1a1410' }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.005; m.renderOrder = 1; return m;
}

// ---------- the stage ----------
export const LOOKS = {
  //        sky gradient (top -> horizon)       hemi sky / ground / amount     sun colour, power, direction        env   exposure
  sunny:  { bg: ['#4a9be0', '#8fc6f0', '#d9eef8'], hemi: ['#cfe6ff', '#b59a74', 1.0], sun: ['#fff4e0', 3.0, [-6, 11, 7]], env: 0.55, exposure: 1.0 },
  morning:{ bg: ['#7fb3e6', '#bcd9f0', '#f6e6cf'], hemi: ['#dfe9ff', '#a08a70', 0.95], sun: ['#ffe8c8', 2.7, [-8, 8, 8]], env: 0.5, exposure: 1.0 },
  studio: { bg: ['#e9eef3', '#f7f8fa'], hemi: ['#ffffff', '#c9c2b8', 1.1], sun: ['#ffffff', 2.4, [-4, 9, 7]], env: 0.7, exposure: 1.0 },
  dusk:   { bg: ['#3d4a8a', '#c98a8a', '#f4c48a'], hemi: ['#b8b0d8', '#6a4a3a', 0.8], sun: ['#ffbe80', 2.4, [-9, 6, 5]], env: 0.4, exposure: 1.0 },
};
let _env = null;
export function stage(T, o = {}) {
  const R = T.getRenderer(); const L = { ...LOOKS[o.look || 'sunny'], ...o };
  const scene = new THREE.Scene();
  const bg = L.bg; scene.background = Array.isArray(bg) ? canvasTex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); bg.forEach((c, i) => gr.addColorStop(i / (bg.length - 1), c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) : new THREE.Color(bg);
  if (!_env) { const pm = new THREE.PMREMGenerator(R); _env = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); }
  scene.environment = _env; scene.environmentIntensity = L.env;
  if (o.fog) scene.fog = new THREE.Fog(new THREE.Color(o.fog[2] || bg[bg.length - 1]), o.fog[0], o.fog[1]);
  const camera = new THREE.PerspectiveCamera(o.fov || 35, E.W / E.H, 0.05, 600);
  const hemi = new THREE.HemisphereLight(new THREE.Color(L.hemi[0]), new THREE.Color(L.hemi[1]), L.hemi[2]); scene.add(hemi);
  const [sc, si, sd] = L.sun; const sun = new THREE.DirectionalLight(new THREE.Color(sc), si);
  const tgt = o.target || [0, 1, 0]; sun.target.position.set(...tgt); sun.position.set(tgt[0] + sd[0], tgt[1] + sd[1], tgt[2] + sd[2]);
  sun.castShadow = o.shadow !== false; const ss = o.shadowSize || 10; sun.shadow.mapSize.set(o.shadowMap || 2048, o.shadowMap || 2048);
  Object.assign(sun.shadow.camera, { left: -ss, right: ss, top: ss, bottom: -ss, near: 0.5, far: 120 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(new THREE.Color('#d8e6ff'), o.fillPower ?? 0.55); fill.position.set(7, 4, 9); scene.add(fill);
  const w = Math.round(E.W * E.PX), h = Math.round(E.H * E.PX);
  const composer = new EffectComposer(R, new THREE.WebGLRenderTarget(w, h, { samples: o.samples ?? 4, type: THREE.HalfFloatType }));
  composer.addPass(new RenderPass(scene, camera)); composer.addPass(new OutputPass());
  const api = {
    scene, camera, sun, fill, hemi, composer, exposure: L.exposure ?? 1,
    add: (...objs) => { objs.forEach(ob => ob && scene.add(ob)); return objs[0]; },
    cam: (pos, look, fov) => { camera.position.set(...pos); camera.lookAt(...look); if (fov && fov !== camera.fov) { camera.fov = fov; camera.updateProjectionMatrix(); } },
    render: () => { R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = api.exposure; R.shadowMap.type = THREE.PCFSoftShadowMap; composer.render(); },
    dispose: () => { scene.traverse(x => x.geometry?.dispose?.()); composer.renderTarget1?.dispose(); composer.renderTarget2?.dispose(); },
  };
  return api;
}
// keyframed camera: camMove(st, t, [[0, {pos, look, fov}], [3, {...}]])
export function camMove(st, t, keys, fn = ease.inOut) { const v = key(t, keys, fn); st.cam(v.pos, v.look, v.fov); return v; }
// gentle hand-held float so a held shot never looks frozen
export function drift(t, amp = 0.03, seed = 1) { return [noise(t * 0.35, seed) * amp, noise(t * 0.3, seed + 7) * amp * 0.6, noise(t * 0.25, seed + 3) * amp * 0.5]; }
export const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
