// kits/explainer3d/adult.js — grown-up 3D explainer characters (Justin W Film), reusable across episodes.
// Adult proportions (head ~1/7 of the height: neck, torso, hips, two-part arms and legs, mitten hands, shoes),
// simple stylised faces (white eyes + dark pupils, brows, nose, ears, a mouth that smiles, opens, laughs and talks).
// Original design for this channel. Not the toon3d "bean", not a copy of any other channel's characters.
//
//   import { adult, POSE, EXPR, PEOPLE, mixPose, addPose, idle, walk, talk } from '/kits/explainer3d/adult.js';
//   const hero = adult(PEOPLE.hero); hero.position.set(0, 0, 0); st.add(hero);
//   hero.pose(addPose(POSE.stand, idle(t)));  hero.face(EXPR.happy, t);
//
// Units: metres. Height 1.8 by default (opts.height). Faces +Z; its LEFT is +X. Feet on y = 0.
// pose fields (radians): armL/armR [fwd, out, twist], elbowL/elbowR, legL/legR [fwd, out], kneeL/kneeR,
//   lean (+ forward), side (+ toward its left), twist (upper body, + toward its left), bob (y metres),
//   headTurn (+ its left), headNod (+ chin down), headTilt, hipY (whole body yaw), sitDrop (y metres)
// face fields: lid 0..1, brow -1..1 (raised), browAngle (+ angry, - worried), pupil [x, y] -1..1, mouth
//   'smile'|'grin'|'flat'|'frown'|'o'|'open'|'laugh', talk 0..1 (needs t), squint 0..1
import * as THREE from 'three';
import { mat } from '/kits/explainer3d/stage.js';
import { E, clamp, lerp, noise } from '/engine/core.js';

export const SKIN = { light: '#f2c9a8', fair: '#eab898', tan: '#d09a70', brown: '#a8714c', dark: '#6e4630' };

const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
const G = (x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };
const ellip = (rx, ry, rz, m, x = 0, y = 0, z = 0, seg = 28) => { const o = mesh(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), m, x, y, z); o.scale.set(rx, ry, rz); return o; };
const caps = (r, len, m, y = 0) => mesh(new THREE.CapsuleGeometry(r, len, 6, 16), m, 0, y, 0);

export function adult(o = {}) {
  const s = (o.height || 1.8) / 1.8, gw = o.girth || 1;          // girth widens torso/belly/limbs (stocky people)
  const skin = mat(SKIN[o.skin] || o.skin || SKIN.fair, { rough: 0.62 });
  const shirt = mat(o.shirt || '#e8743b', { rough: 0.88 });
  const shirt2 = mat(o.shirtTrim || o.shirt || '#e8743b', { rough: 0.88 });
  const pants = mat(o.pants || '#2c3e66', { rough: 0.9 });
  const shoe = mat(o.shoes || '#f4f4f2', { rough: 0.7 });
  const sole = mat(o.sole || '#d9d4cc', { rough: 0.8 });
  const hairM = mat(o.hairColor || '#4a2f1e', { rough: 0.8 });
  const white = mat('#fbfbf8', { rough: 0.35 });
  const iris = mat(o.eyeColor || '#3b2a20', { rough: 0.3 });
  const dark = mat('#2a1a16', { rough: 0.6 });
  const lipM = mat('#8a3a34', { rough: 0.6 });

  const root = new THREE.Group(); root.name = o.name || 'adult';
  const rig = G(); rig.scale.setScalar(s); root.add(rig);
  const HIP_Y = 0.97;
  const hips = G(0, HIP_Y, 0); rig.add(hips);
  // pelvis / shorts
  const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(0.15 * gw, 0.12 * gw, 6, 16), pants); pelvis.rotation.z = Math.PI / 2; pelvis.scale.set(1, 1, 0.78); pelvis.position.y = 0.0; pelvis.castShadow = true; hips.add(pelvis);
  // ---- upper body
  const spine = G(); hips.add(spine);
  const prof = [[0.0, 0.0], [0.155, 0.0], [0.165, 0.08], [0.17 * (gw > 1.1 ? 1.12 : 1), 0.2], [0.185, 0.34], [0.19, 0.44], [0.17, 0.5], [0.09, 0.545], [0.0, 0.55]];
  const torso = mesh(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r * gw, y)), 28), shirt); torso.scale.z = 0.66 + 0.1 * (gw - 1); spine.add(torso);
  if (gw > 1.1) { const belly = ellip(0.16 * gw, 0.17, 0.13 * gw, shirt, 0, 0.17, 0.035 * gw); spine.add(belly); }
  if (o.collar !== false) { const col = mesh(new THREE.TorusGeometry(0.062, 0.016, 8, 24), shirt2, 0, 0.535, 0.005); col.rotation.x = Math.PI / 2; col.scale.set(1.15, 0.9, 1); spine.add(col); }
  if (o.stripe) { const st = mesh(new THREE.CylinderGeometry(0.19 * gw * 1.005, 0.188 * gw * 1.005, 0.06, 28, 1, true), mat(o.stripe, { rough: 0.85 }), 0, 0.3, 0); st.scale.z = torso.scale.z; spine.add(st); }
  const neck = mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.1, 16), skin, 0, 0.58, 0); spine.add(neck);
  // ---- head
  const head = G(0, 0.6, 0); spine.add(head);
  const skull = ellip(0.098, 0.124, 0.108, skin, 0, 0.13, 0); head.add(skull);
  const jaw = ellip(0.084, 0.082, 0.09, skin, 0, 0.088, 0.01); head.add(jaw);
  for (const sx of [-1, 1]) { const ear = ellip(0.016, 0.032, 0.022, skin, sx * 0.097, 0.13, -0.005); head.add(ear); }
  const nose = ellip(0.017, 0.022, 0.02, skin, 0, 0.122, 0.106); head.add(nose);
  // eyes
  const eyes = { L: null, R: null }, pupils = {}, brows = {};
  for (const [k, sx] of [['L', 1], ['R', -1]]) {
    const eg = G(sx * 0.037, 0.152, 0.088); head.add(eg);
    const ball = ellip(0.021, 0.024, 0.014, white, 0, 0, 0.0); eg.add(ball);
    const pg = G(0, 0, 0.011); eg.add(pg);
    const p = ellip(0.0115, 0.0135, 0.006, iris, 0, 0, 0.0); pg.add(p);
    const hl = ellip(0.003, 0.003, 0.002, white, 0.004, 0.005, 0.005); hl.castShadow = false; pg.add(hl);
    eyes[k] = eg; pupils[k] = pg;
    const b = mesh(new THREE.CapsuleGeometry(0.0075, 0.03, 4, 8), mat(o.browColor || o.hairColor || '#3a2418', { rough: 0.8 }), sx * 0.039, 0.188, 0.098); b.rotation.z = Math.PI / 2; head.add(b); brows[k] = b;
  }
  // mouth shapes (one visible at a time)
  const mouth = G(0, 0.083, 0.098); head.add(mouth);
  const mk = {};
  mk.smile = mesh(new THREE.TorusGeometry(0.026, 0.0055, 6, 20, Math.PI), lipM); mk.smile.rotation.z = Math.PI; mk.smile.position.y = 0.012;
  mk.grin = new THREE.Group(); { const m = ellip(0.03, 0.016, 0.01, dark, 0, -0.002, 0); const t = ellip(0.026, 0.006, 0.006, white, 0, 0.006, 0.004); m.scale.y = 0.016; mk.grin.add(m, t); }
  mk.flat = mesh(new THREE.CapsuleGeometry(0.0045, 0.03, 4, 8), lipM); mk.flat.rotation.z = Math.PI / 2;
  mk.frown = mesh(new THREE.TorusGeometry(0.022, 0.005, 6, 20, Math.PI), lipM); mk.frown.position.y = -0.01;
  mk.o = ellip(0.013, 0.017, 0.008, dark);
  mk.open = new THREE.Group(); { const m = ellip(0.026, 0.02, 0.01, dark); const t = ellip(0.02, 0.005, 0.006, white, 0, 0.012, 0.004); mk.open.add(m, t); }
  mk.laugh = new THREE.Group(); { const m = ellip(0.032, 0.025, 0.012, dark, 0, -0.004, 0); const t = ellip(0.026, 0.006, 0.007, white, 0, 0.014, 0.005); const tg = ellip(0.016, 0.008, 0.006, mat('#c0504a'), 0, -0.016, 0.004); mk.laugh.add(m, t, tg); }
  for (const k in mk) { mk[k].visible = false; mouth.add(mk[k]); mk[k].traverse(x => { x.castShadow = false; }); }
  // hair
  const hairG = G(); head.add(hairG);
  const hairStyle = o.hair || 'short';
  if (hairStyle !== 'bald') {
    const cap = mesh(new THREE.SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, hairStyle === 'receding' ? 1.15 : 1.42), hairM, 0, 0.135, -0.006);
    cap.scale.set(0.106, 0.134, 0.117); cap.rotation.x = -0.42; hairG.add(cap);
    if (hairStyle === 'short' || hairStyle === 'swoop') { const fr = ellip(0.07, 0.03, 0.05, hairM, 0.012, 0.232, 0.05); fr.rotation.z = -0.25; hairG.add(fr); }
    if (hairStyle === 'curly' || hairStyle === 'receding') {
      const n = hairStyle === 'curly' ? 16 : 11;
      for (let i = 0; i < n; i++) { const a = (i / (n - 1)) * Math.PI * 1.2 - Math.PI * 0.1; const r = 0.103; const yy = 0.13 + Math.sin(i * 2.3) * 0.02 + (hairStyle === 'curly' ? 0.04 : 0);
        const c = ellip(0.03, 0.03, 0.03, hairM, Math.cos(a) * r, yy, -Math.sin(a) * r * 0.95 - 0.01); hairG.add(c); }
    }
    for (const sx of [-1, 1]) { const sb = ellip(0.012, 0.03, 0.02, hairM, sx * 0.094, 0.135, 0.02); hairG.add(sb); }
  }
  if (o.beard) { const bd = ellip(0.088, 0.07, 0.09, hairM, 0, 0.07, 0.02); bd.scale.multiplyScalar(1); head.add(bd); }
  if (o.mustache) { const mm = mat(o.mustache === true ? (o.hairColor || '#777') : o.mustache, { rough: 0.85 });
    for (const sx of [-1, 1]) { const m = ellip(0.022, 0.011, 0.012, mm, sx * 0.016, 0.1, 0.107); m.rotation.z = sx * 0.25; head.add(m); } }
  if (o.glasses) { const gm = mat(o.glasses === true ? '#1c1c1e' : o.glasses, { rough: 0.4 });
    for (const sx of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.026, 0.0055, 8, 24), gm, sx * 0.038, 0.152, 0.112); r.scale.y = 0.85; head.add(r);
      const tmp = mesh(new THREE.BoxGeometry(0.006, 0.006, 0.1), gm, sx * 0.064, 0.158, 0.065); tmp.rotation.y = sx * 0.15; head.add(tmp); }
    head.add(mesh(new THREE.BoxGeometry(0.024, 0.005, 0.005), gm, 0, 0.158, 0.116)); }
  if (o.sunglasses) { const sg = G(); head.add(sg); for (const sx of [-1, 1]) { const l = ellip(0.03, 0.02, 0.008, mat('#151820', { rough: 0.15, metal: 0.3 }), sx * 0.038, 0.155, 0.114); sg.add(l); } sg.add(mesh(new THREE.BoxGeometry(0.03, 0.006, 0.006), mat('#151820'), 0, 0.16, 0.118)); root.userData.sunglasses = sg; }

  // ---- arms
  const arms = {}, elbows = {}, hands = {};
  for (const [k, sx] of [['L', 1], ['R', -1]]) {
    const sh = G(sx * 0.205 * gw, 0.475, 0); spine.add(sh);
    const ua = caps(0.047 * Math.sqrt(gw), 0.2, skin, -0.14); sh.add(ua);
    const sleeve = caps(0.062 * Math.sqrt(gw), o.longSleeves ? 0.2 : 0.07, shirt, o.longSleeves ? -0.14 : -0.06); sh.add(sleeve);
    const sph = ellip(0.075 * gw, 0.07, 0.07, shirt, 0, -0.01, 0); sh.add(sph);
    const el = G(0, -0.29, 0); sh.add(el);
    el.add(ellip(0.043 * Math.sqrt(gw), 0.043 * Math.sqrt(gw), 0.043 * Math.sqrt(gw), o.longSleeves ? shirt : skin));
    const fa = caps(0.041 * Math.sqrt(gw), 0.19, o.longSleeves ? shirt : skin, -0.12); el.add(fa);
    const hand = G(0, -0.27, 0); el.add(hand);
    const palm = ellip(0.036, 0.055, 0.022, skin, 0, -0.03, 0.005); hand.add(palm);
    const thumb = mesh(new THREE.CapsuleGeometry(0.012, 0.03, 4, 8), skin, -sx * 0.03, -0.02, 0.02); thumb.rotation.z = sx * 0.6; thumb.rotation.x = -0.4; hand.add(thumb);
    arms[k] = sh; elbows[k] = el; hands[k] = hand;
  }
  // ---- legs
  const legs = {}, knees = {}, feet = {};
  for (const [k, sx] of [['L', 1], ['R', -1]]) {
    const hp = G(sx * 0.09 * gw, -0.02, 0); hips.add(hp);
    const long = o.legs === 'long';
    const th = caps(0.068 * Math.sqrt(gw), 0.3, long ? pants : skin, -0.22); hp.add(th);
    const sh = caps(0.079 * Math.sqrt(gw), long ? 0.3 : 0.16, pants, long ? -0.22 : -0.12); hp.add(sh);
    const kn = G(0, -0.45, 0); hp.add(kn);
    kn.add(ellip(0.058, 0.058, 0.058, long ? pants : skin));
    const shin = caps(0.054, 0.3, long ? pants : skin, -0.2); kn.add(shin);
    const ft = G(0, -0.41, 0); kn.add(ft);
    if (o.sandals) { const sl = mesh(new THREE.BoxGeometry(0.1, 0.025, 0.26), mat(o.shoes || '#6b4a2e'), 0, -0.06, 0.05); ft.add(sl); const fs = ellip(0.045, 0.035, 0.11, skin, 0, -0.03, 0.06); ft.add(fs);
      const strap = mesh(new THREE.BoxGeometry(0.1, 0.02, 0.03), mat(o.shoes || '#6b4a2e'), 0, -0.022, 0.07); ft.add(strap); }
    else { const sh2 = ellip(0.055, 0.045, 0.13, shoe, 0, -0.035, 0.05); ft.add(sh2); const so = mesh(new THREE.BoxGeometry(0.1, 0.02, 0.25), sole, 0, -0.068, 0.05); ft.add(so); }
    legs[k] = hp; knees[k] = kn; feet[k] = ft;
  }
  const seed = o.seed || 1;
  const api = {
    pose(p) {
      p = { ...POSE_DEFAULT, ...p };
      rig.position.y = (p.bob || 0) - (p.sitDrop || 0);
      rig.rotation.y = p.hipY || 0; rig.rotation.x = p.tiltBody || 0;
      spine.rotation.set(p.lean, p.twist, -p.side);
      for (const [k, sx] of [['L', 1], ['R', -1]]) {
        const a = p['arm' + k]; arms[k].rotation.set(-a[0], sx * (a[2] || 0), sx * a[1], 'ZXY');
        elbows[k].rotation.set(-p['elbow' + k], 0, 0);
        const l = p['leg' + k]; legs[k].rotation.set(-l[0], 0, sx * l[1], 'ZXY');
        knees[k].rotation.set(p['knee' + k], 0, 0);
        feet[k].rotation.set(-(p['foot' + k] || 0), 0, 0);
        hands[k].rotation.set(-(p['wrist' + k] || 0), 0, 0);
      }
      head.rotation.set(p.headNod, p.headTurn, -p.headTilt, 'YXZ');
      return api;
    },
    face(e, t = null, opt = {}) {
      e = { ...EXPR.neutral, ...e };
      let lid = e.lid;
      if (t != null && opt.blink !== false) { const per = 3.1 + (seed % 5) * 0.37, ph = (t + seed * 0.71) % per; if (ph < 0.13) lid = Math.max(lid, 1 - Math.abs(ph - 0.065) / 0.065); }
      const sq = e.squint || 0;
      for (const k of ['L', 'R']) { eyes[k].scale.y = Math.max(0.08, 1 - lid * 0.92 - sq * 0.45); pupils[k].position.x = (e.pupil[0] || 0) * 0.008 * (k === 'L' ? 1 : 1); pupils[k].position.y = (e.pupil[1] || 0) * 0.008; }
      const bl = e.brow * 0.012, ba = e.browAngle * 0.35;
      brows.L.position.y = 0.188 + bl + (e.browL || 0) * 0.012; brows.R.position.y = 0.188 + bl + (e.browR || 0) * 0.012;
      brows.L.rotation.z = Math.PI / 2 - ba; brows.R.rotation.z = Math.PI / 2 + ba;
      let m = e.mouth;
      if (t != null && e.talk > 0) { const v = Math.abs(Math.sin(t * 13.7 + seed)) * (0.6 + 0.4 * Math.sin(t * 4.1)); if (v * e.talk > 0.35) m = m === 'laugh' ? 'laugh' : 'open'; else if (m === 'open') m = 'flat'; }
      for (const k in mk) mk[k].visible = k === m;
      if (m === 'open' || m === 'laugh') { const v = t != null ? 0.75 + 0.25 * Math.abs(Math.sin(t * 9 + seed)) : 1; mk[m].scale.set(1, v * (e.mouthH || 1), 1); }
      return api;
    },
    hand: hands, parts: { rig, hips, spine, head, arms, elbows, legs, knees, feet, torso, hairG, mouth: mk },
    hold(side, obj) { hands[side].add(obj); return obj; },
    height: 1.86 * s,
  };
  Object.assign(root, api);
  root.pose(POSE.stand); root.face(EXPR.neutral);
  root.traverse(x => { if (x.isMesh) { x.castShadow = x.castShadow !== false; } });
  return root;
}

export const POSE_DEFAULT = { armL: [0, 0.08, 0], armR: [0, 0.08, 0], elbowL: 0.12, elbowR: 0.12, legL: [0, 0.02], legR: [0, 0.02], kneeL: 0.03, kneeR: 0.03,
  lean: 0, side: 0, twist: 0, bob: 0, headTurn: 0, headNod: 0, headTilt: 0, hipY: 0, sitDrop: 0, footL: 0, footR: 0 };
export const POSE = {
  stand: {},
  relaxed: { armL: [0.05, 0.1, 0], armR: [0.05, 0.12, 0], elbowL: 0.2, elbowR: 0.25, legL: [0.02, 0.04], legR: [-0.04, 0.03] },
  handsHips: { armL: [-0.15, 0.7, 0.3], armR: [-0.15, 0.7, 0.3], elbowL: 1.9, elbowR: 1.9 },
  armsUp: { armL: [0.3, 2.5, 0], armR: [0.3, 2.5, 0], elbowL: 0.3, elbowR: 0.3, headNod: -0.15 },
  shocked: { armL: [0.5, 0.45, 0], armR: [0.5, 0.45, 0], elbowL: 1.3, elbowR: 1.3, lean: -0.08, headNod: -0.05 },
  lookUp: { headNod: -0.55, lean: -0.08, armL: [0.1, 0.12, 0], armR: [0.1, 0.12, 0] },
  pointUp: { armR: [2.4, 0.35, 0], elbowR: 0.15, headNod: -0.35 },
  pointAt: { armR: [1.45, 0.1, 0], elbowR: 0.08 },
  push: { armL: [1.5, 0.15, 0], armR: [1.5, 0.15, 0], elbowL: 0.35, elbowR: 0.35, lean: 0.22, legL: [0.35, 0.02], legR: [-0.35, 0.02], kneeL: 0.3, kneeR: 0.05 },
  holdCup: { armR: [0.55, 0.12, 0], elbowR: 1.55, wristR: 0.2 },
  // seated on a chair (seat ~0.45 m): thighs forward, shins down
  sit: { legL: [1.5, 0.12], legR: [1.5, 0.1], kneeL: 1.5, kneeR: 1.45, footL: -0.1, footR: -0.1, sitDrop: 0.48, armL: [0.35, 0.25, 0], armR: [0.35, 0.25, 0], elbowL: 0.6, elbowR: 0.6, lean: -0.15 },
  // reclined, floating in a ring (place the root at the water line)
  float: { tiltBody: -1.15, legL: [0.85, 0.12], legR: [0.75, 0.1], kneeL: 0.5, kneeR: 0.4, armL: [0.2, 1.25, 0], armR: [0.2, 1.25, 0], elbowL: 0.7, elbowR: 0.7, headNod: 0.85, lean: 0.15 },
  climb: { armL: [2.2, 0.25, 0], armR: [1.7, 0.25, 0], elbowL: 0.5, elbowR: 0.9, legL: [0.9, 0.08], kneeL: 1.4, legR: [0.1, 0.05], kneeR: 0.3 },
};
export const EXPR = {
  neutral: { lid: 0.12, brow: 0, browAngle: 0, pupil: [0, 0], mouth: 'flat', talk: 0, squint: 0 },
  happy: { lid: 0.1, brow: 0.3, mouth: 'smile', squint: 0.25 },
  grin: { lid: 0.1, brow: 0.4, mouth: 'grin', squint: 0.35 },
  laugh: { lid: 0.3, brow: 0.6, mouth: 'laugh', squint: 0.6 },
  smug: { lid: 0.35, brow: 0.1, browL: 0.6, mouth: 'smile' },
  shocked: { lid: -0.1, brow: 0.9, browAngle: -0.2, mouth: 'o', squint: 0 },
  worried: { lid: 0.12, brow: 0.5, browAngle: -0.6, mouth: 'frown' },
  annoyed: { lid: 0.4, brow: -0.3, browAngle: 0.5, mouth: 'flat' },
  dazed: { lid: 0.45, brow: 0.2, browAngle: -0.2, mouth: 'o', pupil: [0.3, 0.2] },
  relaxed: { lid: 0.55, brow: 0.1, mouth: 'smile', squint: 0.1 },
  talk: { lid: 0.12, brow: 0.3, mouth: 'smile', talk: 1 },
};
export const mixPose = (a, b, k) => { const o = { ...POSE_DEFAULT, ...a }; const B = { ...POSE_DEFAULT, ...b };
  for (const q in B) o[q] = Array.isArray(B[q]) ? B[q].map((v, i) => lerp(o[q][i] ?? 0, v, k)) : lerp(o[q] ?? 0, B[q], k); return o; };
export const addPose = (a, d) => { const o = { ...POSE_DEFAULT, ...a }; for (const q in d) o[q] = Array.isArray(d[q]) ? (o[q] || [0, 0, 0]).map((v, i) => v + (d[q][i] || 0)) : (o[q] || 0) + d[q]; return o; };
export const mixExpr = (a, b, k) => { const A = { ...EXPR.neutral, ...a }, B = { ...EXPR.neutral, ...b }; const o = {};
  for (const q in { ...A, ...B }) { const x = A[q], y = B[q]; o[q] = typeof x === 'number' && typeof y === 'number' ? lerp(x, y, k) : Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], k)) : (k < 0.5 ? x : y); } return o; };
// breathing + small sway (a delta for addPose)
export const idle = (t, seed = 1, amp = 1) => ({ bob: Math.sin(t * 2.1 + seed) * 0.004 * amp, side: noise(t * 0.4, seed) * 0.025 * amp, headTurn: noise(t * 0.3, seed + 4) * 0.08 * amp,
  headNod: noise(t * 0.35, seed + 9) * 0.04 * amp, armL: [noise(t * 0.5, seed + 2) * 0.04 * amp, 0, 0], armR: [noise(t * 0.5, seed + 3) * 0.04 * amp, 0, 0] });
// belly laugh: rocking back, shoulders bouncing
export const laughing = (t, amp = 1) => ({ lean: (-0.12 - Math.abs(Math.sin(t * 9)) * 0.06) * amp, bob: Math.abs(Math.sin(t * 9)) * 0.012 * amp, headNod: (-0.25 - Math.abs(Math.sin(t * 9)) * 0.1) * amp });
// walk cycle: full pose; move the root at ~1.25 * speed m/s yourself
export function walk(t, o = {}) { const sp = o.speed || 1.7, a = (o.amp || 1), ph = t * sp * Math.PI * 2, s1 = Math.sin(ph), c1 = Math.cos(ph);
  return { ...POSE_DEFAULT, legL: [s1 * 0.45 * a, 0.02], legR: [-s1 * 0.45 * a, 0.02], kneeL: Math.max(0, -c1) * 0.7 * a + 0.05, kneeR: Math.max(0, c1) * 0.7 * a + 0.05,
    armL: [-s1 * 0.35 * a, 0.1, 0], armR: [s1 * 0.35 * a, 0.1, 0], elbowL: 0.3, elbowR: 0.3, bob: Math.abs(c1) * 0.03 * a, twist: s1 * 0.06 * a }; }

// The Justin W Film regulars
export const PEOPLE = {
  hero: { name: 'hero', height: 1.8, skin: 'fair', hair: 'short', hairColor: '#4a2f1e', shirt: '#e8743b', pants: '#2c3e66', shoes: '#f4f4f2', seed: 3 },
  neighbor: { name: 'neighbor', height: 1.76, girth: 1.28, skin: 'light', hair: 'receding', hairColor: '#a9a9ad', browColor: '#8a8a8e', mustache: '#9a9a9e', glasses: true,
    shirt: '#7fcfb4', shirtTrim: '#5fb197', pants: '#c8b48a', sandals: true, shoes: '#6b4a2e', eyeColor: '#3a4a5a', seed: 7 },
};
