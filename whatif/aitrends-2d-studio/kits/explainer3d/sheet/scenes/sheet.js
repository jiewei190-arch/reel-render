import { registerShot } from '/engine/core.js';
import { stage, ground, blob } from '/kits/explainer3d/stage.js';
import { adult, PEOPLE, POSE, EXPR, addPose } from '/kits/explainer3d/adult.js';
const base = (T) => { const st = stage(T, { look: 'studio', fov: 30, target: [0, 1, 0], shadowSize: 4 }); st.add(ground(40, 40, '#e9e4dc')); return st; };
registerShot('cast', { kind: '3d', init(T) { const st = base(T); const h = adult(PEOPLE.hero); h.position.set(-0.45, 0, 0); const n = adult(PEOPLE.neighbor); n.position.set(0.45, 0, 0);
  h.pose(POSE.relaxed).face(EXPR.happy); n.pose(POSE.handsHips).face(EXPR.smug); st.add(h, n, blob(0.35).translateX(-0.45), blob(0.4).translateX(0.45)); return { stage: st }; },
  draw(s) { s.stage.cam([0, 1.1, 6.4], [0, 0.95, 0], 30); } });
registerShot('faces', { kind: '3d', init(T) { const st = base(T); const h = adult(PEOPLE.hero); h.position.set(-0.17, 0, 0); h.rotation.y = 0.25; const n = adult(PEOPLE.neighbor); n.position.set(0.19, 0, 0); n.rotation.y = -0.25;
  h.pose(POSE.stand).face(EXPR.shocked); n.pose(addPose(POSE.stand, { lean: -0.15, headNod: -0.2 })).face(EXPR.laugh); st.add(h, n); return { stage: st }; },
  draw(s) { s.stage.cam([0, 1.62, 1.6], [0, 1.6, 0], 30); } });
registerShot('poses', { kind: '3d', init(T) { const st = base(T); const a = adult(PEOPLE.hero); a.position.set(-0.8, 0, 0); a.pose(POSE.pointUp).face(EXPR.grin);
  const b = adult(PEOPLE.hero); b.position.set(0, 0, 0); b.pose(POSE.push).face(EXPR.worried); b.rotation.y = 0.6;
  const c = adult(PEOPLE.neighbor); c.position.set(0.8, 0, 0); c.pose(POSE.sit).face(EXPR.happy); st.add(a, b, c); return { stage: st }; },
  draw(s) { s.stage.cam([0, 1.2, 7.5], [0, 0.9, 0], 30); } });
