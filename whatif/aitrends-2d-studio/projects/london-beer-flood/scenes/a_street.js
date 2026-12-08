// St Giles street shots: s01 hook (the wave rears over the rooftops), s02 the sniff, s08 the wave pours down the street,
// s09 houses collapse / basements fill, s10 aftermath at dusk. No bodies: danger reads as the wave, falling bricks, dust, silhouettes.
import { registerShot, ease, prog, clamp, lerp } from '/engine/core.js';
import { camMove, drift } from '/kits/toon3d/toon.js';
import { POSE, EXPR, addPose, mixPose, mixExpr, idle, run, nod, tremble } from '/kits/toon3d/rig.js';
import * as FX from '/kits/toon3d/fx.js';
import * as LQ from '/kits/toon3d/liquid.js';
import { reactions, shakeCam } from '/kits/toon3d/react.js';
import { sunnyLook } from '/kits/toon3d/sky.js';
import { dimScene, drawInsert } from '/kits/toon3d/insert.js';
import * as PR from '/kits/toon3d/props.js';
import { THREE, LDN, at, tag, hookTitle, CAST, street, streetDusk } from './_lib.js';
// a barrel centred on its own middle (so it can float on its side)
function floatingBarrel() { const b = PR.barrel({ color: '#6a4628' }); const g = new THREE.Group(); b.position.y = -0.45; g.add(b); return g; }

const TINT = { rays: false, tint: '#ffe2b0', tintAmount: 0.16 };

// two neighbours chatting in the street (used by s01 + s02)
function chatScene(T) {
  const s = street(T, { target: [0, 0, -6], shadowSize: 16, z0: 16, len: 54 });
  s.molly = CAST.molly(); s.molly.position.set(-1.35, 0.0, 4.2); s.molly.rotation.y = 0.9; s.stage.add(s.molly);
  s.ned = CAST.ned(); s.ned.position.set(1.15, 0.08, 3.9); s.ned.rotation.y = -1.0; s.stage.add(s.ned);
  s.wave = LQ.beerWave({ w: 9.5, h: 12, seed: 2, back: 1.6 }); s.wave.position.set(-0.2, 0, -31); s.stage.add(s.wave);
  return s;
}
function chatDraw(s, t, rise) {
  s.set.update(t); s.sky.update(t); s.wave.update(t);
  const k = ease.out(clamp(rise)); s.wave.scale.set(1, 0.06 + 0.94 * k, 1); s.wave.position.z = -31 + 2.5 * k; s.wave.visible = k > 0.001;
}

// s01 "In 1814, London was hit by a tsunami." — low angle down the street: two neighbours chat; a brown wave rears over the rooftops
const S01 = [{ fx: 'shake', at: 2.62, amp: 0.05, dur: 0.6 }];
registerShot('s01', { kind: '3d',
  init(T) { return chatScene(T); },
  draw(s, t, info) {
    const ts = at(info, 'tsunami', 2.64); chatDraw(s, t, prog(t, 0.35, ts + 0.1));
    s.molly.pose(addPose(POSE.relaxed, { ...idle(t, 2), armR: [0.5 + 0.25 * Math.sin(t * 3), 0.3, 0.4], elbowR: 1.2 })); s.molly.face({ ...EXPR.happy, talk: t < 2.2 ? 0.7 : 0, pupil: [0.5, 0] }, t);
    s.ned.pose(addPose(POSE.stand, { ...idle(t, 4), ...nod(t, 0.05, 1.2) })); s.ned.face({ ...EXPR.happy, lower: 0.3, pupil: [-0.5, 0] }, t);
    camMove(s.stage, t, [[0, { pos: [0.1, 0.7, 10.6], look: [0, 4.4, -12], fov: 58 }], [info.dur, { pos: [0.05, 0.65, 9.9], look: [0, 4.7, -12], fov: 57 }]], ease.sine);
    shakeCam(s.stage, t, S01);
  },
  overlay(g, t, info, s) { sunnyLook(g, t, TINT); hookTitle(g, t, 1 - prog(t, info.dur - 0.25, info.dur)); },
});

// s02 "Of beer." — close on Molly: a long sniff, then a suspicious squint; "???"
const S02 = [{ fx: 'question', on: 'molly', at: 0.75, until: 1.85 }];
registerShot('s02', { kind: '3d',
  init(T) { return chatScene(T); },
  draw(s, t, info) {
    chatDraw(s, t + 3, 1);
    const sniff = ease.inOut(prog(t, 0.05, 0.6)) * (1 - ease.inOut(prog(t, 0.7, 1.0)));
    s.molly.rotation.y = 0.35;
    s.molly.pose(addPose(POSE.relaxed, { ...idle(t, 2), headNod: -0.22 * sniff + 0.03 * Math.sin(t * 22) * sniff, headTilt: 0.05 }));
    s.molly.face(t < 0.75 ? { ...EXPR.neutral, lid: lerp(0.3, 0.85, sniff), brow: 0.3 * sniff, mouth: 'line' } : mixExpr(EXPR.neutral, { ...EXPR.suspicious, pupil: [-0.55, 0.05] }, ease.out(prog(t, 0.75, 1.0))), t, { blink: t > 1.2 });
    s.ned.pose(addPose(POSE.stand, idle(t, 4))); s.ned.face(EXPR.neutral, t);
    const d = drift(t, 0.02, 3); camMove(s.stage, t, [[0, { pos: [-0.7 + d[0], 2.3 + d[1], 8.4], look: [-1.32, 2.15, 4.2], fov: 33 }], [info.dur, { pos: [-0.8, 2.3, 7.9], look: [-1.34, 2.2, 4.2], fov: 32 }]]);
  },
  overlay(g, t, info, s) { sunnyLook(g, t, TINT); reactions(g, t, s, S02); },
});

// s08 "and floods St Giles, one of the poorest streets in town." — tracking: the wave pours down the street; silhouettes run ahead of it
const V8 = { cam: 3.4, run: 3.7, wave: 4.9 };
registerShot('s08', { kind: '3d',
  init(T) {
    const s = street(T, { z0: 24, len: 66, target: [0, 0, 6], shadowSize: 20 });
    s.wave = LQ.beerWave({ w: 8.4, h: 4.8, seed: 8, back: 1.4 }); s.wave.position.set(-0.2, 0, -13); s.stage.add(s.wave);
    s.pool = LQ.beerPool({ w: 8.2, d: 40, flow: 4, seed: 8 }); s.pool.setLevel(1.1); s.stage.add(s.pool);
    s.run = [[-0.9, -3.2, 0], [0.7, -4.6, 0.37], [-0.2, -6.4, 0.71], [1.4, -7.0, 0.2]].map(([x, z, ph], i) => { const b = CAST.runner(i); b.userData.r = [x, z, ph]; s.stage.add(b); return b; });
    s.sp = [0, 1, 2].map(i => { const p = LQ.splash({ size: 1.4, seed: 30 + i, period: 0.8 }); s.stage.add(p); return p; });
    return s;
  },
  draw(s, t, info) {
    s.set.update(t); s.sky.update(t); s.wave.update(t);
    const wz = -13 + t * V8.wave; s.wave.position.z = wz; s.pool.position.set(-0.2, 1.1, wz - 20.3); s.pool.update(t);
    s.sp.forEach((p, i) => { p.position.set(-2.8 + i * 2.8, 0.1, wz + 2.6); p.update(t + i * 0.3); });
    s.run.forEach((b, i) => { const [x, z, ph] = b.userData.r; b.position.set(x + Math.sin(t * 2 + i) * 0.15, 0, z + t * V8.run); b.rotation.y = 0; b.pose(run(t + ph)); });
    const cz = 6 + t * V8.cam;
    s.stage.cam([0.7 + Math.sin(t * 9) * 0.03, 1.7 + Math.abs(Math.sin(t * 7)) * 0.05, cz], [0, 2.6, cz - 14], 54);
  },
  overlay(g, t, info, s) { sunnyLook(g, t, TINT); reactions(g, t, s, [{ fx: 'speedlines', at: 0, scale: 1.1 }]); },
});

// s09 "Houses collapse. Basements fill." — from the street: a house front sags in a cloud of dust; beer cascades into the basement area
registerShot('s09', { kind: '3d',
  init(T) {
    const s = street(T, { target: [-2, 0, 0], shadowSize: 12 });
    const L = s.set.left[1]; s.house = L; s.zb = L.position.z; s.x0 = L.position.x;
    s.pool = LQ.beerPool({ w: 4.6, d: 30, flow: 1.2, seed: 9 }); s.pool.setLevel(0.32); s.pool.position.x = -0.1; s.pool.position.z = s.zb; s.stage.add(s.pool);
    s.area = LQ.beerPool({ w: 1.15, d: 30, flow: 0.6, seed: 10, patches: 6 }); s.area.position.set(s.set.areaX, s.set.areaY, s.zb); s.stage.add(s.area);
    s.jets = [-2.6, 0.2, 2.4].map((dz, i) => { const j = LQ.torrent({ from: [-2.62, 0.3, s.zb + dz], vel: [-1.5, 0.4, 0], r: 0.26 + i * 0.03, time: 0.8, seed: 40 + i, splashSize: 0.7 }); s.stage.add(j); return j; });
    s.dust = [[-3.8, 0.2, s.zb - 1.5], [-3.8, 0.4, s.zb + 1.6], [-3.4, 5.5, s.zb]].map(([x, y, z], i) => { const d = FX.smoke({ count: 8, size: 0.45, rise: 0.5, life: 2.4, spread: 2.0, color: '#b9ab94', seed: 60 + i, drift: [0.5, 0] }); d.position.set(x, y, z); s.stage.add(d); return d; });
    return s;
  },
  draw(s, t, info) {
    s.set.update(t); s.sky.update(t); s.pool.update(t); s.area.update(t);
    const hc = at(info, 'collapse', 0.22), bf = at(info, 'Basements', 1.08);
    const sag = ease.inOut(prog(t, hc - 0.15, hc + 0.75)); s.house.rotation.set(0, Math.PI / 2, 0); s.house.rotateX(0.06 * sag); s.house.position.set(s.x0, -0.4 * sag, s.zb);
    s.dust.forEach((d, i) => { d.visible = t > hc - 0.1; d.update(Math.max(0, t - hc + 0.4) + i * 0.3); d.scale.setScalar(clamp((t - hc + 0.1) * 2)); });
    const fill = ease.inOut(prog(t, 0.0, bf + 0.9)); s.area.setLevel(lerp(-1.75, -0.62, fill)); s.area.position.x = s.set.areaX;
    s.jets.forEach((j, i) => { j.setFlow(prog(t, 0.05 + i * 0.12, 0.45 + i * 0.12)); j.update(t + i * 0.2); });
    camMove(s.stage, t, [[0, { pos: [1.0, 3.2, s.zb + 5.6], look: [-3.1, 0.2, s.zb - 0.6], fov: 54 }], [info.dur, { pos: [0.7, 3.0, s.zb + 4.9], look: [-3.1, 0.0, s.zb - 0.6], fov: 54 }]]);
    shakeCam(s.stage, t, [{ at: hc - 0.05, amp: 0.06, dur: 0.6 }]);
  },
  overlay(g, t, info, s) { sunnyLook(g, t, TINT); },
});

// s10 "Eight people died, by most counts." — dusk, quiet: knee-deep beer, a floating hat, an empty cart; neighbours with lanterns, heads bowed
registerShot('s10', { kind: '3d',
  init(T) {
    const s = streetDusk(T);
    s.pool = LQ.beerPool({ w: 7.6, d: 46, flow: 0.08, seed: 12 }); s.pool.setLevel(0.55); s.pool.position.set(-0.2, 0.55, -15); s.stage.add(s.pool);
    s.hat = LDN.topHat({ color: '#2a2624' }); s.stage.add(s.hat);
    s.bar = floatingBarrel(); s.stage.add(s.bar);
    s.nb = [[-1.25, -0.6, 0.25], [0.15, -1.6, -0.05], [1.35, -0.4, -0.3]].map(([x, z, ry], i) => { const b = CAST.neighbour(i); b.position.set(x, 0, z); b.rotation.y = ry; s.stage.add(b);
      const ln = LDN.lantern({ lit: true }); ln.position.set(0, -0.6, 0.02); b.hold(i === 1 ? 'L' : 'R', ln); const gl = FX.glow(1.6, '#ffb24a', 0.75); gl.position.set(0, 0.22, 0); ln.add(gl); b.userData.ln = ln; return b; });
    const pl = new THREE.PointLight(new THREE.Color('#ffb060'), 5, 9, 1.6); pl.position.set(0.1, 1.3, 0.4); s.stage.add(pl);
    return s;
  },
  draw(s, t, info) {
    s.set.update(t); s.pool.update(t);
    s.hat.position.set(0.9 + t * 0.06, 0.6 + Math.sin(t * 1.6) * 0.02, 2.4); s.hat.rotation.set(0.25 + Math.sin(t * 1.3) * 0.05, t * 0.15, 0.12);
    s.bar.position.set(-1.9, 0.42 + Math.sin(t * 1.4 + 1) * 0.02, 1.2); s.bar.rotation.set(Math.PI / 2, 0.4, 0.2);
    s.nb.forEach((b, i) => { const arm = i === 1 ? { armL: [0.55, 0.15, 0], elbowL: 0.6 } : { armR: [0.55, 0.15, 0], elbowR: 0.6 }; b.pose(addPose(POSE.stand, { ...idle(t, 6 + i, 0.6), ...arm, headNod: 0.38 + i * 0.04 })); b.face({ ...EXPR.sad, lid: 0.62, pupil: [0, -0.5] }, t); });
    camMove(s.stage, t, [[0, { pos: [0.4, 2.4, 7.4], look: [0, 1.5, -1], fov: 44 }], [info.dur, { pos: [0.3, 2.3, 6.6], look: [0, 1.5, -1], fov: 43 }]], ease.sine);
  },
  overlay(g, t, info) { const a0 = at(info, 'Eight', 0.17); if (t < a0) return; dimScene(g, 5, 0.38); drawInsert(g, { type: 'bigtext', title: '8 DEAD', lines: ['by most counts'], color: '#ffd25a' }, t - a0); },
});
