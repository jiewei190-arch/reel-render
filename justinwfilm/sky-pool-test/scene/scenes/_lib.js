// Sky pool episode: the shared world (hero's cutaway house with the roof pool, the neighbor's house, yard, trees).
import { stage, ground, blob, mat, rbox, box, cyl, ball, THREE, camMove, drift, add3, key, ease, clamp, lerp } from '/kits/explainer3d/stage.js';
import { groundLayers, cutHouse, tree, bush, fence, lawnChair, ringFloat, dust } from '/kits/explainer3d/set.js';
import { adult, PEOPLE, POSE, EXPR, addPose, mixPose, idle } from '/kits/explainer3d/adult.js';
export { THREE, camMove, drift, add3, key, ease, clamp, lerp };

export const NX = 11.5;   // neighbor house centre x
// sitting in a swim ring (ring at the waist, legs under water, arms on the ring)
export const IN_RING = { legL: [1.1, 0.25], legR: [1.0, 0.2], kneeL: 0.9, kneeR: 1.0, armL: [0.35, 1.05, 0], armR: [0.35, 1.05, 0], elbowL: 0.9, elbowR: 0.9, lean: -0.28, headNod: 0.12 };

export function world(T, o = {}) {
  const st = stage(T, { look: o.look || 'sunny', fov: o.fov || 38, target: o.target || [0, 2.5, -3], shadowSize: o.shadowSize || 10, shadowMap: o.shadowMap || 2048 });
  const gl = groundLayers({ w: 80, d: 60, x: 4 }); st.add(gl);
  const house = cutHouse({ ...(o.house || {}) }); st.add(house.group);
  let nb = null;
  if (o.neighborHouse !== false) { nb = cutHouse({ x: NX, wallColor: '#cfe3ef', interior: '#f3e6d4', sofaColor: '#b8574f', windowX: -1.2, roofPool: !!o.nPool, roofColor: '#8f98a3', ...(o.nbHouse || {}) }); st.add(nb.group); }
  // backdrop: trees, bushes, distant hills
  const backs = [[-8, -12, 1.2, 1], [-5.5, -15, 1.0, 2], [3.5, -13, 1.1, 3], [8, -16, 1.3, 4], [15.5, -12, 1.1, 5], [19, -15, 1.2, 6], [-12, -18, 1.4, 7], [24, -19, 1.3, 8], [-2, -20, 1.5, 9]];
  for (const [x, z, s, sd] of backs) { const t = tree(s, sd); t.position.set(x, 0, z); st.add(t); }
  for (const [x, z] of [[-6.2, -4], [-6.5, -8], [5.2, -8.5], [17.2, -5], [16.8, -2.2]]) { const b = bush(1.1, Math.abs(x * 3 + z)); b.position.set(x, 0, z); st.add(b); }
  for (const [x, z, s, c] of [[-30, -58, 16, '#8cc46a'], [10, -60, 20, '#7dbb5e'], [45, -56, 15, '#8cc46a']]) { const h = ball(s, c, x, -s * 0.72, z, 32); h.castShadow = false; st.add(h); }
  // a fence between the yards, along z
  const f = fence(8, 1.4); f.rotation.y = Math.PI / 2; f.position.set(5.0, 0, -4.2); st.add(f);
  let chair = null, neighbor = null;
  if (o.chair !== false) { chair = lawnChair(); chair.position.set(6.4, 0, -1.6); chair.rotation.y = 0; st.add(chair, blob(0.5, 0.25).translateX(6.4).translateZ(-1.6)); }
  if (o.neighbor) { neighbor = adult(PEOPLE.neighbor); st.add(neighbor); }
  let hero = null, ring = null;
  if (o.hero) { hero = adult({ ...PEOPLE.hero, sunglasses: !!o.sunglasses }); st.add(hero); }
  if (o.ring) { ring = ringFloat('#ff6f61', 0.42); st.add(ring); }
  return { st, house, nb, hero, neighbor, chair, ring, gl };
}
// water surface height (world y) at the hero pool for a given level
export const poolTop = (house, lvl = 1.2) => house.RT + 0.12 + lvl;
// put a person in the ring floating at (x, z) on the pool water; bobbing with t
export function floatAt(w, x, z, t, lvl = 1.2, yaw = 0.35) {
  const y = poolTop(w.house, lvl) + Math.sin(t * 2.0) * 0.03;
  w.ring.position.set(x, y - 0.02, z); w.ring.rotation.set(Math.sin(t * 1.3) * 0.05, t * 0.15, Math.sin(t * 1.7) * 0.04);
  w.hero.position.set(x, y - 1.08, z - 0.05); w.hero.rotation.y = yaw;
}
export const CAM = {
  wide: { pos: [0, 3.0, 24], look: [0, 2.6, -2.5], fov: 38 },
  wideHigh: { pos: [0, 4.2, 25], look: [0, 3.6, -2.5], fov: 38 },
};
export { adult, PEOPLE, POSE, EXPR, addPose, mixPose, idle, dust, mat, rbox, box, cyl, ball, blob };
