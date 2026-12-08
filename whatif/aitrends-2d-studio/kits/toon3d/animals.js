// kits/toon3d/animals.js — toon animals that share the bean style (outline, toon ramp, big lidded eyes).
//   import { emu } from '/kits/toon3d/animals.js';
//   const e = emu({ general: true }); stage.add(e);   every frame: e.update(t, { run: 1, lid: 0.5, look: [0, 0] })
// Facing +Z like the beans. Animals are comic: they run, peck, strut and look smug. They are never shown hurt.
import { THREE, toon, flat, outline, ball, cyl, blob, INK, canvasTex } from './toon.js';
import { rng, noise, clamp, lerp } from '/engine/core.js';

const sph = new THREE.SphereGeometry(1, 20, 14);
function lidEye(parent, pos, n, size, o = {}) {
  const eg = new THREE.Group(); eg.position.copy(pos); eg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); eg.scale.set(size, size * 1.1, size * 0.6); parent.add(eg);
  const w = new THREE.Mesh(sph, toon('#fbf8f2', { emissive: new THREE.Color('#fbf8f2'), emissiveIntensity: 0.25 })); w.userData.outlinePx = 2; eg.add(w);
  const pg = new THREE.Group(); eg.add(pg); const p = new THREE.Mesh(sph, flat(o.pupil || '#1a1214')); p.scale.set(0.36, 0.4, 0.1); p.position.z = 0.95; p.userData.noOutline = true; pg.add(p);
  const roll = new THREE.Group(); eg.add(roll); const lp = new THREE.Group(); roll.add(lp);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(1.1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(o.lid || '#6a7890')); lid.userData.noOutline = true; lp.add(lid);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.08, 6, 20, Math.PI).rotateX(Math.PI / 2), flat(INK)); rim.userData.noOutline = true; lp.add(rim);
  return { eg, pg, lp, roll, p };
}

// emu({ seed, scale, general: bool (tiny peaked cap + medal), body, neck }) — ~2.4 units tall (head), same scale as a bean
export function emu(o = {}) {
  const { seed = 1, scale = 1, general = false, body: bodyC = '#5b4535', neck: neckC = '#7d8ea6', legC = '#5f6670' } = o; const r = rng(seed);
  const root = new THREE.Group(); const g = new THREE.Group(); g.scale.setScalar(scale); root.add(g);
  const bodyG = new THREE.Group(); bodyG.position.y = 1.32; g.add(bodyG);
  const bm = toon(bodyC), bm2 = toon(shadeC(bodyC, 0.1)), bm3 = toon(shadeC(bodyC, -0.12));
  const b = new THREE.Mesh(sph, bm); b.scale.set(0.5, 0.46, 0.66); b.castShadow = true; bodyG.add(b);
  // shaggy feather tufts around the back/bottom
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const t = new THREE.Mesh(sph, i % 2 ? bm2 : bm3); t.scale.set(0.22, 0.2, 0.26); t.position.set(Math.cos(a) * 0.36, -0.16 - Math.abs(Math.sin(a)) * 0.08 + r() * 0.05, Math.sin(a) * 0.5 - 0.06); t.castShadow = true; bodyG.add(t); }
  const tail = new THREE.Mesh(sph, bm3); tail.scale.set(0.3, 0.26, 0.24); tail.position.set(0, 0.0, -0.66); tail.castShadow = true; bodyG.add(tail);
  // neck: a chain of balls from the chest up to the head
  const nm = toon(neckC); const neck = [];
  for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(sph, i < 2 ? bm : nm); s.scale.setScalar(0.12 - i * 0.006); s.castShadow = true; bodyG.add(s); neck.push(s); }
  const head = new THREE.Group(); bodyG.add(head);
  const hs = new THREE.Mesh(sph, nm); hs.scale.set(0.21, 0.2, 0.25); hs.castShadow = true; head.add(hs);
  const crown = new THREE.Mesh(sph, bm3); crown.scale.set(0.12, 0.08, 0.14); crown.position.set(0, 0.14, -0.05); head.add(crown);
  const beak = new THREE.Mesh(sph, toon('#3a3434')); beak.scale.set(0.08, 0.045, 0.16); beak.position.set(0, -0.04, 0.25); beak.castShadow = true; head.add(beak);
  const eyes = [-1, 1].map(s => lidEye(head, new THREE.Vector3(s * 0.12, 0.05, 0.15), new THREE.Vector3(s * 0.6, 0.15, 0.78).normalize(), 0.11, { lid: shadeC(neckC, -0.05) }));
  if (general) {
    const capM = toon('#4f5e3a'); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.08, 20), capM); top.position.set(0, 0.21, -0.01); top.rotation.x = -0.15; head.add(top);
    const vis = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.015, 16, 1, false, -1.1, 2.2), toon('#1e1a18')); vis.position.set(0, 0.175, 0.1); head.add(vis);
    const badge = new THREE.Mesh(sph, toon('#d8b04a')); badge.scale.setScalar(0.025); badge.position.set(0, 0.22, 0.15); head.add(badge);
    const medal = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16), toon('#d8b04a')); medal.rotation.x = Math.PI / 2; medal.position.set(0.12, 0.12, 0.6); bodyG.add(medal);
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.01), toon('#c0392b')); rib.position.set(0.12, 0.21, 0.6); bodyG.add(rib);
  }
  // legs: hip (in the feathers) -> knee-ankle (bends backward) -> three-toed foot
  const lm = toon(legC); const legs = [-1, 1].map(s => {
    const hip = new THREE.Group(); hip.position.set(s * 0.17, 1.12, 0.02); g.add(hip);
    const up = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.6, 10).translate(0, -0.3, 0), lm); up.castShadow = true; hip.add(up);
    const ank = new THREE.Group(); ank.position.y = -0.6; hip.add(ank); const aj = new THREE.Mesh(sph, lm); aj.scale.setScalar(0.06); aj.userData.noOutline = true; ank.add(aj);
    const lo = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.5, 10).translate(0, -0.25, 0), lm); lo.castShadow = true; ank.add(lo);
    const foot = new THREE.Group(); foot.position.y = -0.5; ank.add(foot);
    for (const a of [-0.45, 0, 0.45]) { const toe = new THREE.Mesh(sph, lm); toe.scale.set(0.03, 0.025, 0.11); toe.position.set(Math.sin(a) * 0.08, -0.01, Math.cos(a) * 0.08); toe.rotation.y = a; toe.castShadow = true; foot.add(toe); }
    return { hip, ank, foot, s };
  });
  root.add(blob(0.6, 0.28));
  outline(g, { px: 2.8 });
  const blinkAt = (t) => { const tt = (t + seed * 1.37) % 3.7; return tt < 0.14 ? Math.sin((tt / 0.14) * Math.PI) : 0; };
  root.update = (t, u = {}) => {
    const { run = 0, peck = 0, lid = 0.35, look = [0, 0], blink = true, lidAngle = 0, headTurn = 0, neckLean = 0, ph = seed * 0.7 } = u;
    const sp = 2.6, w = (t * sp + ph) * Math.PI * 2, rr = clamp(run);
    // legs: idle stance blends into a running cycle
    legs.forEach(L => { const s = Math.sin(w + (L.s > 0 ? 0 : Math.PI)); const c = Math.cos(w + (L.s > 0 ? 0 : Math.PI));
      L.hip.rotation.x = lerp(-0.35, -0.35 - s * 0.75, rr); L.ank.rotation.x = lerp(0.75, 0.75 + Math.max(0, c) * 0.9, rr); L.foot.rotation.x = -(L.hip.rotation.x + L.ank.rotation.x); });
    const bob = rr * Math.abs(Math.sin(w)) * 0.09; bodyG.position.y = 1.32 + bob - rr * 0.05; bodyG.rotation.x = rr * 0.18 + noise(t * 0.7, seed) * 0.03;
    // neck curve: S-shape up; leans forward when running, dips when pecking
    const pk = peck * Math.max(0, Math.sin(t * 3.2 + seed)) ** 2;
    const lean = 0.3 + rr * 0.45 + neckLean + pk * 1.4;
    for (let i = 0; i < neck.length; i++) { const k = i / (neck.length - 1); const ang = lerp(0.25, -0.1, k) + lean * k; neck[i].position.set(0, 0.22 + k * 0.78 * Math.cos(lean * 0.9 * k) - pk * k * 0.9, 0.42 + k * 0.18 + Math.sin(ang) * 0.5 * k + pk * k * 0.25); }
    const top = neck[neck.length - 1].position; head.position.set(0, top.y + 0.1, top.z + 0.04); head.rotation.set(pk * 1.2 + rr * 0.2 - 0.05, headTurn + Math.sin(t * 2.3 + seed) * 0.05 * (1 - rr), 0);
    const bl = blink ? blinkAt(t) : 0;
    eyes.forEach((e, i) => { e.lp.rotation.x = lerp(-1.05, 1.5708, Math.max(lid, bl)); e.roll.rotation.z = (i ? 1 : -1) * lidAngle; e.pg.rotation.set(-look[1] * 0.4, look[0] * 0.5, 0); });
  };
  root.head = head; root.eyes = eyes; root.headR = 0.24;   // used by react.js (FX anchored over the head / eyes)
  root.update(0); return root;
}
function shadeC(hex, k) { const c = new THREE.Color(hex); c.lerp(k < 0 ? new THREE.Color(0, 0, 0) : new THREE.Color(1, 1, 1), Math.abs(k)); return '#' + c.getHexString(); }

// horse({ seed, scale, coat, mane, sock, blaze, saddle: bool, cloth, number, bridle }) — a toon racehorse in the bean style (Frank Hayes Short).
// ~3.0 units to the ears, withers ~2.3, facing +Z. A rider sits on `horse.seat` (a group on the saddle that rides the gallop bob):
//   const h = horse({ saddle: true, cloth: '#c8322a', number: '4' }); const r = bean({...}); h.seat.add(r); r.pose(POSE.ride);
// every frame: h.update(t, { gallop: 0..1, speed: 2.1 (strides/s), nod, lid, look, headTurn, graze, tuck, nuzzle, ph, blink })
//   gallop: 0 = standing (weight shift + tail swish), 1 = full gallop; tuck: 0..1 legs folded for a jump; graze: neck down to the grass;
//   nuzzle: neck forward and low (head toward someone in front). The horse is never shown hurt.
export function horse(o = {}) {
  const { seed = 1, scale = 1, coat = '#8a5232', mane = '#2a1a14', sock = '#f4efe6', blaze = true, saddle = false, cloth = '#c8322a', clothTrim = '#f2c230', number = null, bridle = '#3a2418', socks = [1, 0, 0, 1] } = o;
  const r = rng(seed); const root = new THREE.Group(); const g = new THREE.Group(); g.scale.setScalar(scale); root.add(g);
  const cm = toon(coat), cm2 = toon(shadeC(coat, -0.12)), mm = toon(mane), sm = toon(sock), hoofM = toon('#2a2224'), muzM = toon(shadeC(coat, 0.18));
  const bodyG = new THREE.Group(); bodyG.position.y = 1.78; g.add(bodyG);
  const barrel = new THREE.Mesh(sph, cm); barrel.scale.set(0.46, 0.5, 0.95); barrel.castShadow = true; bodyG.add(barrel);
  const chest = new THREE.Mesh(sph, cm); chest.scale.set(0.44, 0.5, 0.42); chest.position.set(0, 0.06, 0.62); chest.castShadow = true; bodyG.add(chest);
  const rump = new THREE.Mesh(sph, cm); rump.scale.set(0.47, 0.52, 0.46); rump.position.set(0, 0.08, -0.62); rump.castShadow = true; bodyG.add(rump);
  // tail: a chain of mane-coloured balls, swishes
  const tailG = new THREE.Group(); tailG.position.set(0, 0.32, -1.02); bodyG.add(tailG); const tail = [];
  for (let i = 0; i < 11; i++) { const b = new THREE.Mesh(sph, mm); b.scale.setScalar(0.11 - i * 0.005); b.scale.y *= 1.5; b.userData.outlinePx = 1.6; b.castShadow = true; tailG.add(b); tail.push(b); }
  // neck (pivot at the chest) + head group at the top
  const neckG = new THREE.Group(); neckG.position.set(0, 0.25, 0.72); bodyG.add(neckG);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 1.0, 16).translate(0, 0.5, 0), cm); neck.castShadow = true; neckG.add(neck);
  const manes = []; for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(sph, mm); b.scale.set(0.065, 0.12, 0.1); b.position.set(0, 0.1 + i * 0.105, -0.27 + i * 0.012 + (i / 8) * 0.06); b.rotation.x = -0.3; b.castShadow = true; b.userData.outlinePx = 1.6; neckG.add(b); manes.push(b); }
  const head = new THREE.Group(); head.position.set(0, 1.0, 0.02); neckG.add(head);
  const skull = new THREE.Mesh(sph, cm); skull.scale.set(0.24, 0.25, 0.3); skull.castShadow = true; head.add(skull);
  const face = new THREE.Mesh(sph, cm); face.scale.set(0.17, 0.17, 0.36); face.position.set(0, -0.08, 0.3); face.rotation.x = 0.35; face.castShadow = true; head.add(face);
  const muz = new THREE.Mesh(sph, muzM); muz.scale.set(0.16, 0.14, 0.16); muz.position.set(0, -0.2, 0.56); muz.castShadow = true; head.add(muz);
  for (const s of [-1, 1]) { const n = new THREE.Mesh(sph, flat('#2a1a18')); n.scale.set(0.025, 0.035, 0.02); n.position.set(s * 0.07, -0.16, 0.7); n.userData.noOutline = true; head.add(n); }
  if (blaze) { const bl = new THREE.Mesh(sph, sm); bl.scale.set(0.05, 0.05, 0.32); bl.position.set(0, 0.02, 0.33); bl.rotation.x = 0.42; bl.userData.noOutline = true; head.add(bl); }
  const forelock = new THREE.Mesh(sph, mm); forelock.scale.set(0.12, 0.08, 0.1); forelock.position.set(0, 0.22, 0.12); forelock.rotation.x = 0.4; head.add(forelock);
  const ears = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * 0.12, 0.2, -0.02); head.add(e); const c = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 10).translate(0, 0.1, 0), cm); c.scale.z = 0.6; c.castShadow = true; e.add(c); e.rotation.z = -s * 0.25; return e; });
  if (bridle) { const bm = toon(bridle); const band = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 6, 20), bm); band.position.set(0, -0.12, 0.47); band.rotation.x = Math.PI / 2 + 0.35; band.scale.set(1.05, 1.2, 1); head.add(band); }
  const eyes = [-1, 1].map(s => lidEye(head, new THREE.Vector3(s * 0.19, 0.06, 0.14), new THREE.Vector3(s * 0.8, 0.1, 0.55).normalize(), 0.085, { lid: shadeC(coat, -0.08) }));
  // legs: hip/shoulder pivot -> upper -> knee (hock) -> cannon -> hoof. fore at +z, hind at -z
  const legs = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz], i) => {
    const hip = new THREE.Group(); hip.position.set(sx * 0.24, 1.42, sz * 0.66); g.add(hip);
    const up = new THREE.Mesh(new THREE.CylinderGeometry(sz > 0 ? 0.1 : 0.13, 0.075, 0.66, 10).translate(0, -0.33, 0), cm); up.castShadow = true; hip.add(up);
    const knee = new THREE.Group(); knee.position.y = -0.66; hip.add(knee); const kj = new THREE.Mesh(sph, cm); kj.scale.setScalar(0.078); kj.userData.noOutline = true; knee.add(kj);
    const so = socks[i] ? sm : cm2; const lo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 10).translate(0, -0.3, 0), socks[i] ? so : cm); lo.castShadow = true; knee.add(lo);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 0.13, 12), hoofM); hoof.position.y = -0.66; hoof.castShadow = true; knee.add(hoof);
    return { hip, knee, sx, sz };
  });
  // saddle + cloth + the rider seat
  const seat = new THREE.Group(); seat.position.set(0, 0.52 - 0.84, -0.12); bodyG.add(seat);
  if (saddle) {
    const clothT = number ? canvasTex(256, 192, (x, W, H) => { x.fillStyle = cloth; x.fillRect(0, 0, W, H); x.strokeStyle = clothTrim; x.lineWidth = 14; x.strokeRect(8, 8, W - 16, H - 16); x.fillStyle = '#ffffff'; x.font = '700 120px Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(number, W / 2, H / 2 + 6); }) : null;
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.42), clothT ? toon('#ffffff', { map: clothT, side: THREE.DoubleSide }) : toon(cloth, { side: THREE.DoubleSide })); p.position.set(s * 0.465, 0.22, -0.12); p.rotation.y = s * Math.PI / 2; p.rotation.z = 0; p.userData.noOutline = true; bodyG.add(p); }
    const pad = new THREE.Mesh(sph, toon(cloth)); pad.scale.set(0.42, 0.08, 0.34); pad.position.set(0, 0.47, -0.12); bodyG.add(pad);
    const sd = new THREE.Mesh(sph, toon('#5a3420')); sd.scale.set(0.3, 0.07, 0.26); sd.position.set(0, 0.53, -0.1); sd.castShadow = true; bodyG.add(sd);
  }
  root.add(blob(1.0, 0.26));
  outline(g, { px: 2.8 });
  const blinkAt = (t) => { const tt = (t + seed * 1.91) % 4.3; return tt < 0.14 ? Math.sin((tt / 0.14) * Math.PI) : 0; };
  const OFF = [0.62, 0.5, 0.12, 0.0];   // rotary gallop footfall order: hind L, hind R, fore L, fore R (phase offsets in cycles)
  root.update = (t, u = {}) => {
    const { gallop = 0, speed = 2.1, nod = 1, lid = 0.25, look = [0, 0], blink = true, lidAngle = 0, headTurn = 0, graze = 0, tuck = 0, nuzzle = 0, ph = seed * 0.37, earsBack = 0 } = u;
    const G = clamp(gallop), w = (t * speed + ph) * Math.PI * 2;
    legs.forEach((L, i) => {
      const a = w + OFF[i] * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); const fore = L.sz > 0;
      const shift = noise(t * 0.6 + i, seed) * 0.04;
      let hip = lerp(shift + (fore ? 0 : 0.06), fore ? s * 0.75 : s * 0.7 - 0.05, G);
      let kn = lerp(fore ? 0.02 : -0.1, fore ? Math.max(0, c) * 1.5 : -(0.25 + Math.max(0, -c) * 0.9), G);
      // jump tuck: fore legs folded up under the chest, hind legs trailing back
      hip = lerp(hip, fore ? 1.05 : -0.75, clamp(tuck)); kn = lerp(kn, fore ? 2.1 : -0.35, clamp(tuck));
      L.hip.rotation.x = -hip; L.knee.rotation.x = kn;
    });
    const bob = G * Math.abs(Math.sin(w)) * 0.12; bodyG.position.y = 1.78 + bob - G * 0.05; bodyG.rotation.x = G * Math.sin(w + 0.6) * 0.07 + tuck * -0.12 + noise(t * 0.5, seed + 3) * 0.01;
    tail.forEach((b, i) => { const k = i / (tail.length - 1); const sw = Math.sin(t * 2.1 + seed - i * 0.5) * 0.12 * (1 - G * 0.5); b.position.set(sw * k * (i + 1) * 0.6, -k * (0.9 - G * 0.45), -k * (0.15 + G * 0.6)); });
    const gz = clamp(graze), nz = clamp(nuzzle);
    neckG.rotation.x = 0.45 - G * 0.25 + G * Math.sin(w + 0.4) * 0.1 * nod + gz * 1.35 + nz * 0.95 + (1 - G) * Math.sin(t * 1.3 + seed) * 0.03 * nod;
    neckG.rotation.y = headTurn * 0.5;
    head.rotation.set(-0.7 + G * 0.2 - gz * 0.3 + nz * 0.05 + Math.sin(t * 1.7 + seed) * 0.03 * nod, headTurn * 0.5, 0);
    ears.forEach((e, i) => { e.rotation.x = -0.15 - earsBack * 0.9 + (i ? 1 : -1) * noise(t * 0.9, seed + i) * 0.15; });
    const bl = blink ? blinkAt(t) : 0;
    eyes.forEach((e, i) => { e.lp.rotation.x = lerp(-1.05, 1.5708, Math.max(lid, bl)); e.roll.rotation.z = (i ? 1 : -1) * lidAngle; e.pg.rotation.set(-look[1] * 0.4, look[0] * 0.5, 0); });
  };
  root.seat = seat; root.bodyG = bodyG; root.neckG = neckG;
  root.head = head; root.eyes = eyes; root.headR = 0.3;   // react.js anchors (FX over the head)
  root.update(0); return root;
}
