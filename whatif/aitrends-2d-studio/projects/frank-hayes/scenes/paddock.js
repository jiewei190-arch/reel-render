// s05 (the paddock: Frank meets Sweet Kiss, she nuzzles his cap off), s06 (ODDS card over the odds board), s15 (sunset pasture + end card)
import { registerShot, ease, prog, clamp, lerp, E, text, alpha } from '/engine/core.js';
import { toonStage, camMove } from '/kits/toon3d/toon.js';
import { POSE, EXPR, addPose, mixPose, mixExpr, idle } from '/kits/toon3d/rig.js';
import * as PR from '/kits/toon3d/props.js';
import { SETS } from '/kits/toon3d/sets.js';
import { sunnySky, sunnyLook } from '/kits/toon3d/sky.js';
import { reactions } from '/kits/toon3d/react.js';
import { insertShot } from '/kits/toon3d/insert.js';
import { at, frank, sweetKiss, SILK, course } from './_lib.js';

registerShot('s05', { kind: '3d',
  init(T) { const st = toonStage(T, { light: 'sunny', fov: 38, shadowSize: 7, target: [0.5, 0, 0] }); const set = SETS.pasture(st, { paddock: true, signTxt: 'BELMONT PARK', signSub: 'NEW YORK  ·  1923', fenceZ: -4, signX: 0.5 }); const sky = sunnySky(st, { clouds: 9, seed: 6 });
    const f = frank(); f.position.set(-0.7, 0, 0.7); f.rotation.y = 0.9; st.add(f); const h = sweetKiss({ scale: 1.0 }); h.position.set(1.55, 0, -0.4); h.rotation.y = -Math.PI / 2 + 0.5; st.add(h);
    const cap = PR.jockeyCap({ color: SILK.main, color2: SILK.stripe }); cap.scale.setScalar(0.8); cap.visible = false; st.add(cap);
    return { stage: st, set, sky, f, h, cap, v: new f.position.constructor() }; },
  draw(s, t, info) { const tn = at(info, 'shot', 2.65); s.sky.update(t);
    const nz = ease.inOut(prog(t, tn - 0.55, tn - 0.05)) * (1 - ease.inOut(prog(t, tn + 0.5, tn + 1.1)));
    s.h.update(t, { nuzzle: nz, lid: lerp(0.3, 0.55, nz), look: [-0.3, 0], headTurn: -0.1 + nz * 0.15, nod: 0.6 });
    const surprise = ease.out(prog(t, tn, tn + 0.2)), laugh = ease.inOut(prog(t, tn + 0.45, tn + 0.8));
    s.f.pose(addPose(mixPose(POSE.relaxed, { ...POSE.relaxed, armR: [1.2, 0.3, 0], elbowR: 1.4, headNod: -0.1 }, ease.inOut(prog(t, 0.3, 1.0)) * (1 - surprise)), { ...idle(t, 4), headNod: -surprise * 0.15 + laugh * Math.sin(t * 14) * 0.04, lean: -surprise * 0.08 }));
    s.f.face(t < tn ? { ...EXPR.happy, lid: 0.25 } : mixExpr(EXPR.shocked, { ...EXPR.grin, lower: 0.6 }, laugh), t);
    s.f.parts.hat.visible = t < tn;
    if (t >= tn) { const d = t - tn; s.f.parts.head.getWorldPosition(s.v); s.cap.visible = true; const land = 0.62;
      const dd = Math.min(d, land); s.cap.position.set(s.v.x - 0.9 * dd, Math.max(0.06, s.v.y + 0.3 + 1.6 * dd - 7.5 * dd * dd), s.v.z + 0.5 * dd); s.cap.rotation.set(dd * 5, 0.4, dd * 3); if (d > land) s.cap.rotation.set(0.15, 0.4, 0.1); }
    camMove(s.stage, t, [[0, { pos: [0.2, 2.5, 10.2], look: [0.3, 1.9, 0], fov: 40 }], [info.dur, { pos: [0.2, 2.4, 8.8], look: [0.3, 1.9, 0], fov: 39 }]]); },
  overlay(g, t, info, s) { const tn = at(info, 'shot', 2.65); sunnyLook(g, t, { rays: { from: [-60, -80], strength: 0.7 } }); reactions(g, t, s, [{ fx: 'hearts', on: 'h', at: tn + 0.15 }, { fx: 'sparkle', on: 'f', at: tn + 0.5, scale: 0.7 }]); },
});

// s06 "Sweet Kiss. Twenty-to-one." — the ODDS card over the odds board in front of the grandstand
const board = { init(T) { return course(T, { fov: 40, shadowSize: 10, board: { lines: ['SWEET KISS|20-1', 'PALE MOON|3-1', 'IRON DUKE|5-2', 'GREY LADY|6-1'], x: 0, z: -4.6, hl: 0 } }); },
  draw(s, t) { s.set.update(t, { cheer: 0.2 }); s.sky.update(t); camMove(s.stage, t, [[0, { pos: [0.3, 3.3, 7.5], look: [0, 3.5, -4.6], fov: 42 }], [3, { pos: [0.1, 3.4, 6.2], look: [0, 3.6, -4.6], fov: 40 }]]); } };
insertShot('s06', { scene: board, insert: { type: 'versus', title: 'ODDS', lines: ['SWEET KISS', '20 : 1'], colorL: '#ff5a4a' } });

// s15 "And Sweet Kiss? She never raced again." — sunset pasture: she grazes alone, lifts her head and looks at the lens. End card.
registerShot('s15', { kind: '3d',
  init(T) { const st = toonStage(T, { light: 'dusk', fov: 38, shadowSize: 7, target: [0, 0, 0] }); const set = SETS.pasture(st, { fenceZ: -5 });
    const sky = sunnySky(st, { clouds: 7, seed: 9, top: '#34407a', mid: '#e0907a', horizon: '#ffd49a', sunGlow: '#ffcf80', glow: 0.9, cloudColor: '#f6c2a8' });
    const h = sweetKiss({ saddle: false }); h.position.set(-0.6, 0, 0); h.rotation.y = Math.PI / 2 - 0.35; st.add(h); return { stage: st, set, sky, h }; },
  draw(s, t, info) { const k = at(info, 'kiss', 0.43); s.sky.update(t); const up = ease.inOut(prog(t, k - 0.05, k + 0.55));
    s.h.update(t, { graze: 1 - up, lid: lerp(0.45, 0.32, up), look: [lerp(0, -0.6, up), lerp(0, 0.1, up)], headTurn: up * 0.75, nod: 0.4 });
    camMove(s.stage, t, [[0, { pos: [0.2, 2.3, 11.0], look: [0.1, 2.1, 0], fov: 40 }], [info.dur, { pos: [0.2, 2.35, 9.6], look: [0.1, 2.3, 0], fov: 39 }]]); },
  overlay(g, t, info, s) { const k = at(info, 'kiss', 0.43); reactions(g, t, s, [{ fx: 'question', on: 'h', at: k + 0.45, until: k + 1.7 }]);
    const e = ease.out(prog(t, 2.35, 2.9)); if (e > 0) { g.save(); g.globalAlpha = e; text(g, 'FRANK HAYES', E.W / 2, E.H * 0.17, { size: 96, color: '#ffffff', stroke: 20, strokeColor: '#141014', weight: 700 });
      text(g, 'Belmont Park  ·  4 June 1923', E.W / 2, E.H * 0.17 + 92, { size: 52, color: '#ffd25a', stroke: 14, strokeColor: '#141014', weight: 700 }); g.restore(); } },
});
