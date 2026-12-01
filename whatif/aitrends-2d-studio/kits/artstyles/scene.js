// kits/artstyles/scene.js — the one comparison scene every style re-renders:
// a bull elk (left, facing right) holding off a 3-wolf pack in a mountain meadow. Lead wolf lunges, elk rears and strikes,
// wolf recoils; the camera pushes in. Fully deterministic from t (seconds). Quaternius CC0 Stag / Wolf models from the
// elk-vs-wolf-pack project, cloned with SkeletonUtils and driven like that project's _animals.js.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

export const ROLE = { SKY: 0, GROUND: 1, MOUNTAIN: 2, SNOW: 3, TREE: 4, ROCK: 5, ELK: 6, WOLF: 7, CLOUD: 8, TRUNK: 9, FARHILL: 10 };
export const DUR = 3.5;
const MODELS = '/projects/elk-vs-wolf-pack/models/';
const R = Math.PI / 2;

function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const easeIO = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const easeOut = k => 1 - Math.pow(1 - k, 3);

const cache = new Map();
const load = (f) => { if (!cache.has(f)) cache.set(f, new GLTFLoader().loadAsync(MODELS + f)); return cache.get(f); };

async function animal(file, scale, role, inst) {
  const gltf = await load(file);
  const root = new THREE.Group(); const model = SkeletonUtils.clone(gltf.scene); model.scale.setScalar(scale); root.add(model);
  const meshes = [];
  model.traverse(m => { if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    const horns = /horn/i.test(m.name);   // antlers are their own mesh: bone-coloured, part id 10
    const mats = [].concat(m.material).map(s => new THREE.MeshLambertMaterial({ color: horns ? new THREE.Color('#d8c8a8') : s.color.clone().convertLinearToSRGB(), name: horns ? 'Horns' : s.name }));
    m.material = mats.length > 1 ? mats : mats[0];
    m.userData.role = role; m.userData.inst = inst; if (horns) m.userData.part = 10; meshes.push(m); });
  const mixer = new THREE.AnimationMixer(model), clips = Object.fromEntries(gltf.animations.map(c => [c.name, c])), actions = {};
  const act = (n) => { if (!actions[n]) { const a = mixer.clipAction(clips[n]); a.play(); a.enabled = false; actions[n] = a; } return actions[n]; };
  root.anim = (list) => { for (const a of Object.values(actions)) { a.enabled = false; a.weight = 0; }
    for (const L of list) { const a = act(L.clip), d = clips[L.clip].duration; a.enabled = true; a.setEffectiveWeight(L.w ?? 1); a.setEffectiveTimeScale(1);
      a.time = L.loop === false ? clamp(L.t, 0, d - 1e-3) : (((L.t % d) + d) % d); }
    mixer.update(0); };
  root.clips = clips; root.model = model; root.meshes = meshes; root.role = role;
  return root;
}

export async function buildScene() {
  const scene = new THREE.Scene(), r = rng(7), meshes = [];
  const fog = new THREE.Fog(new THREE.Color('#dfe3e6'), 70, 260);
  const camera = new THREE.PerspectiveCamera(46, 1080 / 1920, 0.3, 400);
  const add = (m, role, inst = 0, parent = scene) => { m.userData.role = role; m.userData.inst = inst; m.castShadow = m.receiveShadow = true; parent.add(m); meshes.push(m); return m; };
  const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: new THREE.Color(c), ...o });

  // lights
  scene.add(new THREE.HemisphereLight(new THREE.Color('#dbe8ff'), new THREE.Color('#6b6a48'), 1.1));
  const sun = new THREE.DirectionalLight(new THREE.Color('#fff1d6'), 2.0); sun.position.set(-7, 12, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 50 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  // ground
  const ground = add(new THREE.Mesh(new THREE.PlaneGeometry(600, 600), lam('#a6ad5f')), ROLE.GROUND); ground.rotation.x = -R; ground.castShadow = false;
  // snow patches + darker grass patches
  for (let i = 0; i < 18; i++) { const p = add(new THREE.Mesh(new THREE.CircleGeometry(1, 20), lam(i % 3 ? '#8f9a4f' : '#eef1f4')), i % 3 ? ROLE.GROUND : ROLE.SNOW, i + 1);
    p.rotation.x = -R; const a = r() * 6.28, d = 6 + r() * 30; p.position.set(Math.cos(a) * d, 0.01 + i * 0.001, -Math.abs(Math.sin(a) * d) - 2); p.scale.set(1.2 + r() * 3, 0.8 + r() * 1.6, 1); p.castShadow = false; }
  // rocks
  const rockM = lam('#8b8780');
  for (const [x, z, s] of [[-3.4, 2.6, 0.55], [3.6, 3.4, 0.4], [-5.5, -3, 0.9], [5.2, -4.5, 1.1], [0.4, -6, 0.7]]) {
    const m = add(new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockM), ROLE.ROCK, Math.round(x * 10 + 50)); m.position.set(x, s * 0.35, z); m.scale.y = 0.6; m.rotation.set(r(), r() * 6, r()); }
  // pines (two stands, mid-distance)
  const pineA = lam('#2f5a3c'), pineB = lam('#3d714a'), trunkM = lam('#6b4a32');
  let ti = 1;
  const pine = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); const id = ti++;
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.2, 8), trunkM), ROLE.TRUNK, id, g).position.y = 0.6;
    for (let k = 0; k < 3; k++) { const c = add(new THREE.Mesh(new THREE.ConeGeometry(1.5 - k * 0.38, 1.9, 9), k % 2 ? pineB : pineA), ROLE.TREE, id, g); c.position.y = 1.5 + k * 1.05; c.userData.part = k; } };
  for (let i = 0; i < 9; i++) pine(-7 - r() * 10, -14 - r() * 16, 1.3 + r() * 1.1);
  for (let i = 0; i < 9; i++) pine(7 + r() * 10, -15 - r() * 16, 1.3 + r() * 1.1);
  for (let i = 0; i < 14; i++) pine(-40 + r() * 80, -38 - r() * 12, 2.2 + r() * 1.2);
  // far hills + mountains with snow caps (faceted)
  const hillM = lam('#7f9a6a');
  for (let i = 0; i < 7; i++) { const m = add(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 6, 0, 6.29, 0, 1.6), hillM), ROLE.FARHILL, i + 1); m.position.set(-90 + i * 30 + r() * 10, -2, -70 - r() * 10); m.scale.set(22 + r() * 10, 9 + r() * 5, 10); m.castShadow = false; }
  const mtnM = lam('#7d8db3', { flatShading: true }), mtnM2 = lam('#97a6c6', { flatShading: true }), capM = lam('#f3f6fb', { flatShading: true });
  const mtn = (x, z, h, rad, m, id) => { const c = add(new THREE.Mesh(new THREE.ConeGeometry(rad, h, 7, 1), m), ROLE.MOUNTAIN, id); c.position.set(x, h / 2 - 3, z); c.rotation.y = r() * 6; c.castShadow = false;
    const cap = add(new THREE.Mesh(new THREE.ConeGeometry(rad * 0.3, h * 0.3, 7, 1), capM), ROLE.SNOW, 100 + id); cap.position.set(x, h - 3 - h * 0.15 + 0.05, z); cap.rotation.y = c.rotation.y; cap.castShadow = false; };
  mtn(-55, -190, 95, 60, mtnM2, 1); mtn(60, -200, 105, 62, mtnM2, 2); mtn(5, -175, 120, 58, mtnM, 3); mtn(-110, -170, 70, 50, mtnM, 4); mtn(115, -165, 75, 50, mtnM, 5); mtn(-20, -150, 62, 40, mtnM2, 6); mtn(40, -145, 55, 38, mtnM, 7);
  // clouds (soft puff clusters)
  const cloudM = lam('#ffffff', { emissive: new THREE.Color('#6a6a6a') });
  for (const [x, y, z, s, n] of [[-50, 118, -230, 14, 5], [45, 135, -235, 16, 6], [-10, 160, -250, 13, 4]]) for (let k = 0; k < n; k++) {
    const m = add(new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), cloudM), ROLE.CLOUD, Math.round(x)); m.position.set(x + (k - n / 2) * s * 0.7, y + Math.sin(k * 2.1) * s * 0.25, z); m.scale.set(s * (0.7 + 0.4 * ((k * 7) % 3) / 2), s * 0.55, s * 0.6); m.castShadow = false; }

  // animals
  const elk = await animal('Stag.gltf', 0.7, ROLE.ELK, 1); scene.add(elk);
  const wolves = []; for (let i = 0; i < 3; i++) { const w = await animal('Wolf.gltf', 0.58, ROLE.WOLF, i + 1); scene.add(w); wolves.push(w); }
  [elk, ...wolves].forEach(a => a.meshes.forEach(m => meshes.push(m)));

  const kick = elk.clips.Attack_Kick.duration, wAtk = wolves[0].clips.Attack.duration;
  const T_LUNGE = 0.55, T_REAR = 1.0, T_HIT = 1.55;
  function update(t) {
    // elk: head-low threat -> rears + front-hoof strike -> head low again
    elk.position.set(-1.35, 0, -0.5); elk.rotation.y = R * 0.62;
    elk.anim(t < T_REAR ? [{ clip: 'Idle_Headlow', t: t + 0.5 }] : t < T_REAR + kick ? [{ clip: 'Attack_Kick', t: t - T_REAR, loop: false }] : [{ clip: 'Idle_Headlow', t: t - T_REAR - kick }]);
    // lead wolf: crouch -> lunge -> struck, recoils -> crouches again
    const w = wolves[0], inK = easeIO(prog(t, T_LUNGE, T_HIT)), outK = easeOut(prog(t, T_HIT, T_HIT + 0.7));
    w.position.set(lerp(2.3, 0.95, inK) + outK * 1.3, 0, lerp(1.0, 0.75, inK) + outK * 0.3); w.rotation.y = -R - 0.35;
    w.anim(t < T_LUNGE ? [{ clip: 'Idle_2_HeadLow', t: t + 0.3 }] : t < T_HIT ? [{ clip: 'Attack', t: (t - T_LUNGE) * (wAtk / (T_HIT - T_LUNGE + 0.15)), loop: false }]
      : t < T_HIT + 0.9 ? [{ clip: 'Idle_HitReact1', t: (t - T_HIT) * 0.9, loop: false }] : [{ clip: 'Idle_2_HeadLow', t: t - T_HIT }]);
    // flankers stay crouched, heads low
    wolves[1].position.set(2.35, 0, -1.3); wolves[1].rotation.y = -R + 0.15; wolves[1].anim([{ clip: 'Idle_2_HeadLow', t: t + 1.1 }]);
    wolves[2].position.set(3.0, 0, -3.6); wolves[2].rotation.y = -R - 0.2; wolves[2].anim([{ clip: 'Idle_2_HeadLow', t: t + 2.3 }]);
    // camera push-in
    const k = easeIO(prog(t, 0, DUR));
    camera.position.set(lerp(0.75, 0.6, k), lerp(0.95, 0.9, k), lerp(10.6, 9.0, k)); camera.lookAt(lerp(0.55, 0.45, k), lerp(2.3, 2.1, k), 0); camera.updateProjectionMatrix();
    scene.updateMatrixWorld(true);
  }
  update(0);
  return { scene, camera, fog, sun, meshes, elk, wolves, update, DUR };
}
