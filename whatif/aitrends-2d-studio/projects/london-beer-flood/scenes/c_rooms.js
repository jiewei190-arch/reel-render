// Rooms: s11 the inquest (VERDICT card + CASE CLOSED stamp), s12 the jury shrugs, s13 the brewer gets his tax back (end card).
import { registerShot, ease, prog, clamp, lerp, text, E, FONTS } from '/engine/core.js';
import { camMove, drift } from '/kits/toon3d/toon.js';
import { POSE, EXPR, addPose, mixPose, mixExpr, idle, shrug, nod } from '/kits/toon3d/rig.js';
import { reactions } from '/kits/toon3d/react.js';
import { dimScene, drawInsert } from '/kits/toon3d/insert.js';
import { THREE, LDN, at, tag, CAST, room } from './_lib.js';

// the inquest room: coroner on the raised bench, jurors seated in the box (s11 + s12)
function courtScene(T) {
  const s = room(T, 'court');
  s.judge = CAST.judge(); s.judge.position.set(0, 0.45, -3.55); s.stage.add(s.judge);
  s.jury = [[-4.55, 0.5, 0.9], [-4.55, 0.5, -0.6], [-4.55, 0.5, -2.1], [-5.65, 1.0, 0.15], [-5.65, 1.0, -1.35]].map(([x, seat, z], i) => { const b = CAST.juror(i); b.position.set(x, seat - 0.8, z); b.rotation.y = Math.PI / 2 - 0.25; s.stage.add(b); return b; });
  return s;
}
function courtDraw(s, t, shr = 0) {
  s.judge.pose(addPose(POSE.stand, { ...idle(t, 9, 0.7), armL: [0.9, 0.2, 0.3], armR: [0.9, 0.2, 0.3], elbowL: 0.9, elbowR: 0.9, headNod: 0.05 }));
  s.judge.face({ ...EXPR.deadpan, lid: 0.55 }, t);
  s.jury.forEach((b, i) => { const k = clamp(shr * (1 - i * 0.06) - (i % 2) * 0.05); b.pose(addPose(shrug(POSE.sit, k), { ...idle(t, 20 + i, 0.6), headTurn: lerp(0, 0.35, k) })); b.face(mixExpr({ ...EXPR.bored, lid: 0.5 }, { ...EXPR.deadpan, brow: 0.35, mouth: 'frown', pupil: [0.2, 0] }, k), t); });
}
// a red rubber stamp mark
function stamp(g, str, age) {
  if (age < 0) return; const k = ease.outBack(clamp(age / 0.22)); const s = lerp(1.8, 1, k);
  g.save(); g.translate(E.W / 2 + 40, E.H * 0.6); g.rotate(-0.16); g.scale(s, s); g.globalAlpha = clamp(age / 0.1) * 0.92;
  g.lineWidth = 12; g.strokeStyle = '#c8282a'; g.beginPath(); g.roundRect(-250, -70, 500, 140, 18); g.stroke();
  text(g, str, 0, 4, { size: 84, color: '#c8282a', weight: 700 }); g.restore();
}
// s11 "The inquest called it an act of God." — the coroner's bench; VERDICT card, CASE CLOSED stamp
registerShot('s11', { kind: '3d',
  init(T) { return courtScene(T); },
  draw(s, t, info) { courtDraw(s, t, 0); camMove(s.stage, t, [[0, { pos: [1.4, 2.7, 7.4], look: [-0.9, 2.2, -2], fov: 44 }], [info.dur, { pos: [1.0, 2.6, 6.4], look: [-0.7, 2.3, -2], fov: 42 }]], ease.sine); },
  overlay(g, t, info) { const a0 = at(info, 'act', 1.32) - 0.25; if (t < a0) return; dimScene(g, 8, 0.5);
    drawInsert(g, { type: 'document', title: 'VERDICT', lines: ['Inquest, St Giles', 'an act of God'], highlight: 1, color: '#d8b04a' }, t - a0);
    stamp(g, 'CASE CLOSED', t - (at(info, 'God', 1.78) + 0.35)); },
});
// s12 "Nobody was blamed." — the jury, all at once: a shrug
registerShot('s12', { kind: '3d',
  init(T) { return courtScene(T); },
  draw(s, t, info) { const k = ease.inOut(prog(t, 0.05, 0.45)); courtDraw(s, t, k);
    camMove(s.stage, t, [[0, { pos: [-0.2, 2.7, 4.6], look: [-5.0, 1.4, -0.6], fov: 50 }], [info.dur, { pos: [-0.5, 2.6, 4.1], look: [-5.0, 1.4, -0.6], fov: 49 }]]); },
});

// s13 "And the brewery? It got its beer tax refunded." — the brewery office: a clerk hands over a fat purse; the brewer, smug
const V = new THREE.Vector3(), W2 = new THREE.Vector3();
registerShot('s13', { kind: '3d',
  init(T) {
    const s = room(T, 'office');
    s.brewer = CAST.brewer(); s.brewer.position.set(-0.2, 0, -2.25); s.stage.add(s.brewer);
    s.clerk = CAST.clerk(); s.clerk.position.set(1.75, 0, 0.15); s.clerk.rotation.y = Math.PI + 0.75; s.stage.add(s.clerk);
    s.pouch = LDN.coinPouch(); s.stage.add(s.pouch);
    s.coins = [0, 1, 2].map(i => { const c = LDN.coin(); c.position.set(0.3 + i * 0.16, 1.07, -0.9 + i * 0.05); c.rotation.z = 0.0; s.stage.add(c); return c; });
    return s;
  },
  draw(s, t, info) {
    const give = ease.inOut(prog(t, 0.55, 1.25)), lift = ease.inOut(prog(t, 1.3, 1.8)); const rf = at(info, 'refunded', 1.94);
    s.clerk.pose(addPose(POSE.stand, { ...idle(t, 31), armR: [lerp(0.4, 1.35, give) - 0.6 * lift, 0.15, 0], elbowR: lerp(1.0, 0.15, give) }));
    s.clerk.face({ ...EXPR.deadpan, pupil: [0, 0.1] }, t);
    s.brewer.pose(addPose(POSE.stand, { ...idle(t, 33), armL: [lerp(0.2, 1.1, give) + 0.5 * lift, 0.2, 0.2], elbowL: lerp(0.3, 0.6, give) + 0.6 * lift, headTilt: 0.1 * lift }));
    s.brewer.face(mixExpr({ ...EXPR.neutral, pupil: [0.3, 0] }, { ...EXPR.smug, pupil: [0, 0] }, prog(t, 1.2, 1.6)), t);
    s.brewer.updateMatrixWorld(true); s.clerk.updateMatrixWorld(true);
    s.clerk.hand.R.getWorldPosition(V); s.brewer.hand.L.getWorldPosition(W2);
    const k = prog(t, 1.05, 1.3); s.pouch.position.lerpVectors(V, W2, ease.inOut(k)); s.pouch.position.y -= 0.28; s.pouch.rotation.y = t * 0.3;
    camMove(s.stage, t, [[0, { pos: [1.5, 2.45, 5.6], look: [0.4, 1.85, -1.2], fov: 40 }], [info.dur, { pos: [1.0, 2.35, 4.4], look: [0.2, 1.95, -1.4], fov: 38 }]], ease.sine);
  },
  overlay(g, t, info, s) {
    const rf = at(info, 'refunded', 1.94);
    reactions(g, t, s, [{ fx: 'sparkle', on: 'brewer', at: 1.35, scale: 0.9 }, { fx: 'sparkle', on: 'pouch', at: 1.5, scale: 0.6, height: 0.6 }]);
    if (t >= rf - 0.1) { dimScene(g, 6, 0.4); drawInsert(g, { type: 'bigtext', title: 'TAX REFUNDED', lines: ['by Parliament'], color: '#ffc63a', size: 150 }, t - rf + 0.1); }
    tag(g, 'THE LONDON BEER FLOOD · 1814', prog(t, rf + 0.9, rf + 1.2), 0.12, 44);
  },
});
