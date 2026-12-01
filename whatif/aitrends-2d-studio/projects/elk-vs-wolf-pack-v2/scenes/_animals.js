// Rigged GLTF animals for Toon 3D shots (Animal Survival Showdown).
// Loads a Quaternius "Ultimate Animated Animal Pack" glTF (CC0) once, clones it per use with SkeletonUtils, swaps its
// materials for the kit's toon ramp, adds a SKINNED inverted-hull outline (the kit's outline() only handles static meshes),
// and drives the clips deterministically from shot time (no clock: every frame sets action.time, then mixer.update(0)).
//
//   const elk = await animal('elk');  stage.add(elk);
//   every frame: elk.anim([{ clip: 'Idle', t }]);                       // one clip at local time t (seconds, loops)
//                elk.anim([{ clip: 'Walk', t, w: 1 - k }, { clip: 'Gallop', t, w: k }]);   // cross-fade by weight
//                elk.anim([{ clip: 'Attack_Kick', t: 0.4, loop: false }]);              // one-shots clamp at the end
//
// Adding a new animal = one line in SPECS (file + facing + scale + colour tweaks). See NOTES.md.
import { THREE, toon, INK, OUTLINE, blob } from '/kits/toon3d/toon.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const BASE = '/project/models/';
// scale: model units -> toon units so the bull elk stands ~1.5 m (2 units) at the shoulder like the real thing.
// tint: optional per-material colour overrides (matched by material name).
export const SPECS = {
  elk:  { file: 'Stag.gltf', scale: 1, tint: {} },
  wolf: { file: 'Wolf.gltf', scale: 1, tint: {} },
  cow:  { file: 'Deer.gltf', scale: 1, tint: {} },   // Quaternius 'Deer' (antlerless) stands in for cow elk / calves
};

const cache = new Map();
function load(file) {
  if (!cache.has(file)) cache.set(file, new GLTFLoader().loadAsync(BASE + file));
  return cache.get(file);
}

// skinned outline hull: same idea as toon.js hullMat (constant on-screen width), plus the skinning chunks
const _hull = new Map();
function skinHullMat(px, color) {
  const k = `${px}|${color}`; if (_hull.has(k)) return _hull.get(k);
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uColor: { value: new THREE.Color(color) }, uPx: { value: px }, uMax: { value: 0.03 } }]),
    vertexShader: `uniform float uPx; uniform float uK; uniform float uMax;
      #include <common>
      #include <skinning_pars_vertex>
      #include <fog_pars_vertex>
      void main(){
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec3 n = normalize(normalMatrix * objectNormal); vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
        float w = min(uPx * uK * max(-mvPosition.z, 0.1), uMax); mvPosition.xyz += n * w; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform vec3 uColor;
      #include <common>
      #include <fog_pars_fragment>
      void main(){ gl_FragColor = vec4(uColor, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
    side: THREE.BackSide, fog: true,
  });
  m.uniforms.uK = OUTLINE.uK; _hull.set(k, m); return m;
}

// animal(kind, { px, height }) -> Promise<THREE.Group> with .anim(list), .clips, .head (bone, for react.js FX), .headR
export async function animal(kind, o = {}) {
  const spec = SPECS[kind]; const gltf = await load(spec.file);
  const root = new THREE.Group();
  const model = SkeletonUtils.clone(gltf.scene); model.scale.setScalar(spec.scale * (o.scale || 1)); root.add(model);
  const hulls = [];
  model.traverse(m => {
    if (!m.isMesh) return;
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    const mats = [].concat(m.material).map(src => {
      const c = spec.tint[src.name] || '#' + src.color.getHexString();
      const t = toon(c, { fresh: true }); t.name = src.name; return t;
    });
    m.material = Array.isArray(m.material) ? mats : mats[0];
    if (m.isSkinnedMesh) hulls.push(m);
  });
  for (const m of hulls) {
    const h = new THREE.SkinnedMesh(m.geometry, skinHullMat(o.px ?? 2.6, INK));
    h.bind(m.skeleton, m.bindMatrix); h.userData.isHull = true; h.castShadow = false; h.frustumCulled = false;
    m.parent.add(h); h.position.copy(m.position); h.quaternion.copy(m.quaternion); h.scale.copy(m.scale);
  }
  const mixer = new THREE.AnimationMixer(model);
  const clips = Object.fromEntries(gltf.animations.map(c => [c.name, c]));
  const actions = {};
  const act = (name) => { if (!actions[name]) { const a = mixer.clipAction(clips[name]); a.play(); a.enabled = false; actions[name] = a; } return actions[name]; };
  root.anim = (list) => {
    for (const a of Object.values(actions)) { a.enabled = false; a.weight = 0; }
    for (const L of list) {
      if (!clips[L.clip]) throw new Error(`${kind}: no clip ${L.clip}`);
      const a = act(L.clip), d = clips[L.clip].duration;
      a.enabled = true; a.setEffectiveWeight(L.w ?? 1); a.setEffectiveTimeScale(1); a.paused = false;
      a.time = L.loop === false ? Math.min(Math.max(L.t, 0), d - 1e-3) : (((L.t % d) + d) % d);
    }
    mixer.update(0);
  };
  root.clips = clips; root.model = model; root.kind = kind;
  model.traverse(b => { if (b.isBone && /head/i.test(b.name) && !root.head) root.head = b; });
  root.headR = o.headR ?? 0.3;
  if (o.blob !== false) root.add(blob(o.blobR ?? 1.0, 0.3));
  root.anim([{ clip: 'Idle', t: 0 }]);
  return root;
}
export const clipLen = (a, name) => a.clips[name].duration;
