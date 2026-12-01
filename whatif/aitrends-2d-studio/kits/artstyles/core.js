// kits/artstyles/core.js — shared machinery for the art-style looks.
// One G-buffer per frame (lit colour, view normals, object/role IDs + depth), a fullscreen-pass helper, a separable blur,
// a 2D overlay canvas uploaded as a texture, and 3D->screen projection. A style module only adds materials + shaders.
//
// Style module contract (styles/<n>-<name>.js):
//   export default {
//     id, name, fps,                        // fps: 24 normally; 12 = "on twos" stop-motion
//     sky: ['#top', '#horizon'],            // colour-pass background gradient (optional)
//     material(role, srcColor, mesh, core)  // optional material override for the colour pass (return a THREE material or null)
//     setup(core) -> { render(t) }          // build fullscreen passes; render(t) draws the final frame to the screen
//   }
import * as THREE from 'three';
import { buildScene, ROLE } from './scene.js';
export { THREE, ROLE };

THREE.ColorManagement.enabled = false;          // everything stays in display (sRGB-ish) space: hex in == pixel out

export const GLSL = /* glsl */`
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1,0)), u.x), mix(hash12(i+vec2(0,1)), hash12(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++){ s += a * vnoise(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
float luma(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
`;

let core = null;
export async function boot(canvas, styleId, scale = 1) {
  const W = Math.round(1080 * scale), H = Math.round(1920 * scale);
  canvas.width = W; canvas.height = H; canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, alpha: false });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;

  const mod = (await import(`./styles/${styleId}.js`)).default;
  const S = await buildScene();
  const mk = (o = {}) => new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
  const rt = {
    color: mk({ samples: 4 }),
    normal: mk({ samples: 0 }),
    id: mk({ minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) }),
  };
  // per-mesh material sets
  const skyTex = (cols) => { const c = document.createElement('canvas'); c.width = 4; c.height = 512; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 512); cols.forEach((col, i) => gr.addColorStop(i / (cols.length - 1), col)); g.fillStyle = gr; g.fillRect(0, 0, 4, 512); const t = new THREE.CanvasTexture(c); return t; };
  const bgColor = skyTex(mod.sky || ['#5f9fd8', '#a9cbe6', '#f1e6c8']);
  const normalMat = new THREE.MeshNormalMaterial();
  for (const m of S.meshes) {
    const src = [].concat(m.material);
    const colorM = src.map((s, i) => (mod.material && mod.material(m.userData.role, '#' + s.color.getHexString(), m, i)) || s);
    const idM = src.map((s, i) => new THREE.MeshBasicMaterial({ color: new THREE.Color(m.userData.role / 255, m.userData.inst / 255, (m.userData.part ?? i) / 255), fog: false }));
    m.userData.mats = { color: Array.isArray(m.material) ? colorM : colorM[0], id: Array.isArray(m.material) ? idM : idM[0], normal: normalMat };
  }
  const setMats = (k) => { for (const m of S.meshes) m.material = m.userData.mats[k]; };
  const black = new THREE.Color(0, 0, 0), flatN = new THREE.Color(0.5, 0.5, 1);
  function gbuffer(t) {
    S.update(t);
    setMats('color'); S.scene.background = bgColor; S.scene.fog = S.fog;
    renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(rt.color); renderer.render(S.scene, S.camera);
    S.scene.fog = null;
    setMats('normal'); S.scene.background = flatN; renderer.setRenderTarget(rt.normal); renderer.render(S.scene, S.camera);
    setMats('id'); S.scene.background = black; renderer.setRenderTarget(rt.id); renderer.render(S.scene, S.camera);
    renderer.setRenderTarget(null);
  }
  // fullscreen pass helper
  const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsScene = new THREE.Scene(), fsMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); fsScene.add(fsMesh);
  const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
  function fsq(frag, uniforms = {}) {
    const u = { tColor: { value: rt.color.texture }, tNormal: { value: rt.normal.texture }, tId: { value: rt.id.texture }, tDepth: { value: rt.id.depthTexture },
      tOverlay: { value: overlay.tex }, uRes: { value: new THREE.Vector2(W, H) }, uTime: { value: 0 }, uScale: { value: scale },
      uNear: { value: S.camera.near }, uFar: { value: S.camera.far }, ...uniforms };
    const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: `precision highp float; varying vec2 vUv; uniform sampler2D tColor, tNormal, tId, tDepth, tOverlay; uniform vec2 uRes; uniform float uTime, uScale, uNear, uFar;
      float linDepth(vec2 uv){ float z = texture2D(tDepth, uv).x * 2. - 1.; return (2. * uNear * uFar) / (uFar + uNear - z * (uFar - uNear)); }
      ${GLSL}
      vec3 idAt(vec2 uv){ return floor(texture2D(tId, uv).rgb * 255. + .5); }
      float roleAt(vec2 uv){ return idAt(uv).r; }
      vec3 nrmAt(vec2 uv){ return normalize(texture2D(tNormal, uv).xyz * 2. - 1.); }
      // 1 where any of 8 neighbours at radius r (logical px) has a different object/part id
      float idEdge(vec2 uv, float r){ vec2 px = r * uScale / uRes; vec3 c = idAt(uv); float e = 0.;
        for (int i = 0; i < 8; i++){ float a = float(i) * .785398; vec3 o = idAt(uv + vec2(cos(a), sin(a)) * px); e = max(e, any(notEqual(o, c)) ? 1. : 0.); } return e; }
      // crease edges from view normals
      float nEdge(vec2 uv, float r, float th){ vec2 px = r * uScale / uRes; vec3 n = nrmAt(uv); float e = 0.;
        e = max(e, 1. - dot(n, nrmAt(uv + vec2(px.x, 0.)))); e = max(e, 1. - dot(n, nrmAt(uv - vec2(px.x, 0.))));
        e = max(e, 1. - dot(n, nrmAt(uv + vec2(0., px.y)))); e = max(e, 1. - dot(n, nrmAt(uv - vec2(0., px.y)))); return smoothstep(th, th * 1.6, e); }
      ${frag}`, depthTest: false, depthWrite: false });
    return { mat, u, render(target = null, t = 0) { u.uTime.value = t; fsMesh.material = mat; renderer.setRenderTarget(target); renderer.render(fsScene, fsCam); renderer.setRenderTarget(null); } };
  }
  // separable gaussian blur at reduced resolution; returns a texture
  const blurCache = new Map();
  function blur(srcTex, div = 4, radius = 1, iters = 2) {
    const k = `${div}`; if (!blurCache.has(k)) {
      const w = Math.max(1, Math.round(W / div)), h = Math.max(1, Math.round(H / div));
      const a = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }), b = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
      const p = fsq(`uniform sampler2D tSrc; uniform vec2 uDir; void main(){ vec2 px = uDir / vec2(${w}., ${h}.);
        vec4 s = texture2D(tSrc, vUv) * .2270270270;
        s += (texture2D(tSrc, vUv + px * 1.3846153846) + texture2D(tSrc, vUv - px * 1.3846153846)) * .3162162162;
        s += (texture2D(tSrc, vUv + px * 3.2307692308) + texture2D(tSrc, vUv - px * 3.2307692308)) * .0702702703;
        gl_FragColor = s; }`, { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } });
      blurCache.set(k, { a, b, p });
    }
    const B = blurCache.get(k);
    let src = srcTex;
    for (let i = 0; i < iters; i++) {
      B.p.u.tSrc.value = src; B.p.u.uDir.value.set(radius, 0); B.p.render(B.a);
      B.p.u.tSrc.value = B.a.texture; B.p.u.uDir.value.set(0, radius); B.p.render(B.b); src = B.b.texture;
    }
    return B.b.texture;
  }
  // 2D overlay canvas (logical 1080x1920 units, scaled), uploaded as tOverlay
  const oc = document.createElement('canvas'); oc.width = W; oc.height = H; const og = oc.getContext('2d');
  const overlay = { canvas: oc, g: og, tex: new THREE.CanvasTexture(oc),
    begin() { og.setTransform(1, 0, 0, 1, 0, 0); og.clearRect(0, 0, W, H); og.setTransform(scale, 0, 0, scale, 0, 0); return og; },
    commit() { overlay.tex.needsUpdate = true; } };
  overlay.tex.minFilter = THREE.LinearFilter;
  const _v = new THREE.Vector3();
  const project = (p) => { _v.set(...(p.isVector3 ? p.toArray() : p)).project(S.camera); return { x: (_v.x * 0.5 + 0.5) * 1080, y: (0.5 - _v.y * 0.5) * 1920, z: _v.z }; };
  const boneWorld = (animal, name) => { let b = null; animal.model.traverse(o => { if (!b && o.isBone && o.name.replace(/[^A-Za-z0-9]/g, '') === name.replace(/[^A-Za-z0-9]/g, '')) b = o; }); return b ? b.getWorldPosition(new THREE.Vector3()) : null; };

  core = { THREE, renderer, W, H, scale, S, rt, gbuffer, fsq, blur, overlay, project, boneWorld, ROLE };
  const style = mod.setup(core);
  window.FPS = mod.fps || 24; window.STYLE = { id: mod.id, name: mod.name };
  window.renderFrame = (t) => { const T0 = performance.now(); style.render(t); renderer.getContext().finish(); return performance.now() - T0; };
  window.renderFrame(0);
}
