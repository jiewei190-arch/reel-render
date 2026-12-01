// Animal Survival Showdown #1 — Bull Elk vs Wolf Pack. 12 shots, one per narration line (see story/shots.json).
// Elk side = -X (faces +X), wolf side = +X (faces -X). Every move is a real behaviour (testing the herd, the bull standing
// his ground, front-hoof strikes, antler swings, wolves backing off); hits are cartoon stars + dust + recoil, nobody is hurt.
import { registerShot, clamp, lerp, ease, prog, E } from '/engine/core.js';
import { camMove, drift } from '/kits/toon3d/toon.js';
import { shakeCam } from '/kits/toon3d/react.js';
import { animal } from './_animals.js';
import { at, meadow, stage, titleCard, tapeCard, roundBanner, impact, dizzy, dust, stamp, snowfall, RED, BLUE, YEL } from './_lib.js';

const ELK = 0.7, WOLF = 0.55, COW = 0.62, CALF = 0.4;
const R = Math.PI / 2;
const mk = (kind, n, scale) => Promise.all(Array.from({ length: n }, () => animal(kind, { scale })));
// one pool per shot (a clone can only live in one scene; shots are cached two at a time for transitions)
const POOL = {};
for (const [id, spec] of Object.entries({ s01: [1, 3], s02: [1, 0], s03: [1, 0], s04: [0, 1], s05: [1, 6], s06: [1, 5, 3], s07: [1, 4, 2], s08: [1, 2], s09: [1, 3], s10: [1, 7], s11: [1, 4], s12: [1, 3] })) {
  const [e, w, h = 0] = spec;
  POOL[id] = { elk: e ? (await mk('elk', 1, ELK))[0] : null, wolves: await mk('wolf', w, WOLF), herd: h ? [...(await mk('cow', Math.min(h, 2), COW)), ...(h > 2 ? await mk('cow', 1, CALF) : [])] : [] };
}
const place = (o, x, z, ry) => { o.position.set(x, 0, z); o.rotation.y = ry; return o; };
function base(T, id, o = {}) {
  const st = stage(T, o); const set = meadow(st, o); const P = POOL[id];
  [P.elk, ...P.wolves, ...P.herd].forEach(a => a && st.add(a));
  return { stage: st, set, elk: P.elk, w: P.wolves, herd: P.herd };
}
// FRAME 1 layout: reused by the last shot so the ending loops straight back into the opening
const F1 = { elk: [-1.35, 1.3], elkRy: R * 0.62, wolves: [[0.9, 3.0], [2.3, 1.0], [2.6, -1.9]] };
const F1CAM = { pos: [0.2, 1.9, 13.6], look: [0.2, 2.6, 0], fov: 44 };
const faceTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
function frame1Pose(s, t) {
  place(s.elk, ...F1.elk, F1.elkRy); s.elk.anim([{ clip: 'Idle', t: t + 0.4 }]);
  s.w.forEach((w, i) => { place(w, ...F1.wolves[i], faceTo(F1.wolves[i], F1.elk)); w.anim([{ clip: 'Idle_2_HeadLow', t: t + i * 0.9 }]); });
}

// ---------------------------------------------------------------- s01: frame 1 — squared up + WHO WINS?
registerShot('s01', { kind: '3d',
  init(T) { return base(T, 's01'); },
  draw(s, t, info) {
    frame1Pose(s, t);
    const d = drift(t, 0.04, 2); camMove(s.stage, t, [[0, F1CAM], [info.dur, { pos: [0.2 + d[0], 1.8, 12.6], look: [0.2, 2.5, 0], fov: 44 }]]);
  },
  overlay(g, t) { titleCard(g, t, { static: true }); },
});

// ---------------------------------------------------------------- s02: red corner, the bull elk
registerShot('s02', { kind: '3d',
  init(T) { return base(T, 's02', { target: [-1, 0, 0] }); },
  draw(s, t, info) {
    place(s.elk, -0.6, 0, R * 0.55); s.elk.anim([{ clip: 'Idle_2', t: t + 0.8 }]);
    camMove(s.stage, t, [[0, { pos: [2.6, 1.0, 9.4], look: [-0.4, 3.1, 0], fov: 40 }], [info.dur, { pos: [1.8, 0.9, 8.6], look: [-0.4, 3.1, 0], fov: 40 }]]);
  },
  overlay(g, t, info) { tapeCard(g, t - 0.1, { corner: 'RED CORNER', name: 'BULL ELK', color: RED, side: -1, y: 250,
    rows: [['WEIGHT', 'ABOUT 700 LB', 'adult bull'], ['HEIGHT', 'ABOUT 5 FT', 'at the shoulder']] }); },
});

// ---------------------------------------------------------------- s03: special weapon — antlers (low hero angle)
registerShot('s03', { kind: '3d',
  init(T) { return base(T, 's03', { target: [-1, 0, 0] }); },
  draw(s, t, info) {
    const hb = at(info, 'antlers', 0.6);
    place(s.elk, -0.4, 0, R * 0.35);
    s.elk.anim(t > hb && t < hb + 0.8 ? [{ clip: 'Attack_Headbutt', t: t - hb, loop: false }] : [{ clip: 'Idle', t: t + 1.7 }]);
    camMove(s.stage, t, [[0, { pos: [2.4, 1.4, 7.0], look: [-0.3, 3.7, 0.4], fov: 40 }], [info.dur, { pos: [1.8, 1.4, 6.4], look: [-0.3, 3.7, 0.4], fov: 40 }]]);
  },
  overlay(g, t) { tapeCard(g, t - 0.1, { corner: 'SPECIAL WEAPON', name: 'ANTLERS', color: RED, side: -1, y: 250,
    rows: [['LENGTH', 'ABOUT 5 FT', 'per antler, typical bull'], ['WEIGHT', 'ABOUT 30 LB', 'the pair']] }); },
});

// ---------------------------------------------------------------- s04: blue corner, the gray wolf (trots up to camera)
registerShot('s04', { kind: '3d',
  init(T) { return base(T, 's04', { target: [1, 0, 0] }); },
  draw(s, t, info) {
    const w = s.w[0], k = ease.out(prog(t, 0, 1.6));
    place(w, lerp(3.2, 0.9, k), lerp(-2.5, 0.4, k), -R * lerp(0.95, 0.45, k));
    w.anim(k < 1 ? [{ clip: 'Walk', t, w: 1 - prog(t, 1.2, 1.6) }, { clip: 'Idle', t, w: prog(t, 1.2, 1.6) }] : [{ clip: 'Idle', t }]);
    camMove(s.stage, t, [[0, { pos: [-1.2, 0.8, 7.0], look: [1.0, 1.8, 0], fov: 40 }], [info.dur, { pos: [-1.0, 0.7, 6.2], look: [1.0, 1.8, 0], fov: 40 }]]);
  },
  overlay(g, t) { tapeCard(g, t - 0.1, { corner: 'BLUE CORNER', name: 'GRAY WOLF', color: BLUE, side: 1, y: 250,
    rows: [['WEIGHT', 'ABOUT 110 LB', 'average male'], ['TOP SPEED', 'ABOUT 35 MPH', 'NPS Yellowstone']] }); },
});

// ---------------------------------------------------------------- s05: "and he never fights alone" — the pack arrives
registerShot('s05', { kind: '3d',
  init(T) { return base(T, 's05'); },
  draw(s, t, info) {
    place(s.elk, -2.4, 2.0, R * 0.8); s.elk.anim([{ clip: 'Idle_2', t }]);
    const spots = [[0.6, 0.8], [1.6, -0.9], [2.0, 2.0], [2.8, 0.4], [3.2, -2.0], [3.6, 1.6]];
    s.w.forEach((w, i) => { const t0 = i === 0 ? -5 : 0.05 + i * 0.12, k = ease.out(prog(t, t0, t0 + 1.0)); const [x, z] = spots[i];
      place(w, lerp(x + 9, x, k), lerp(z - 3, z, k), -R + 0.25 * (1 - k)); w.anim(k < 1 ? [{ clip: 'Gallop', t: t + i * 0.2 }] : [{ clip: 'Idle_2_HeadLow', t: t + i }]); });
    camMove(s.stage, t, [[0, { pos: [1.5, 1.1, 6.0], look: [1.6, 1.0, 0], fov: 40 }], [0.9, { pos: [0.6, 3.2, 14.5], look: [1.2, 1.6, 0], fov: 42 }], [info.dur, { pos: [1.1, 3.2, 14.0], look: [1.2, 1.6, 0], fov: 42 }]]);
  },
  overlay(g, t, info, s) { dust(g, s.stage, s.w.slice(1).map((w, i) => [w.position.x, w.position.z, 0.9 + i * 0.12, 0.8]).filter(p => t > p[2]), t); },
});

// ---------------------------------------------------------------- s06: ROUND 1 — the pack tests the herd
registerShot('s06', { kind: '3d',
  init(T) { return base(T, 's06', { shadowSize: 16 }); },
  draw(s, t, info) {
    place(s.elk, -2.2, 0.6, R * 0.8); s.elk.anim([{ clip: 'Idle_2', t }]);
    const hp = [[-3.6, -1.2, R * 0.6], [-4.4, 1.0, R * 0.9], [-3.2, 2.2, R * 0.7]];
    s.herd.forEach((c, i) => { place(c, ...hp[i]); c.anim([{ clip: i === 2 ? 'Idle' : 'Idle_2', t: t + i }]); });
    // wolves pace a wide arc around the herd, heads low, looking in
    s.w.forEach((w, i) => { const a = 0.9 - i * 0.42 + t * 0.12, rad = 6.2 + (i % 2) * 0.8, cx = -3.2;
      const x = cx + Math.cos(a) * rad, z = Math.sin(a) * rad * 0.7; place(w, x, z, Math.atan2(-Math.sin(a), 0.7 * Math.cos(a))); w.anim([{ clip: 'Walk', t: t + i * 0.3 }]); });
    camMove(s.stage, t, [[0, { pos: [2.5, 7.5, 13.5], look: [-2.6, 0.5, 0], fov: 40 }], [info.dur, { pos: [1.2, 6.6, 12.0], look: [-2.8, 0.6, 0], fov: 40 }]]);
  },
  overlay(g, t) { roundBanner(g, t - 0.05, 1, { dur: 1.5, sub: 'TESTING THE HERD' }); },
});

// ---------------------------------------------------------------- s07: ROUND 2 — the bull stands his ground, antlers down
registerShot('s07', { kind: '3d',
  init(T) { return base(T, 's07'); },
  draw(s, t, info) {
    const down = at(info, 'antlers', info.dur * 0.6), step = ease.inOut(prog(t, 0.2, 1.2));
    place(s.elk, lerp(-2.6, -1.9, step), 0.2, R); s.elk.anim(t < down ? [{ clip: step < 1 ? 'Walk' : 'Idle', t, w: 1 }] : [{ clip: 'Idle_Headlow', t: t - down }]);
    s.herd.forEach((c, i) => { place(c, -4.6 - i * 1.1, -1.4 + i * 2.4, R * 0.7); c.anim([{ clip: 'Idle', t: t + i * 1.3 }]); });
    const back = ease.out(prog(t, down + 0.1, down + 0.9));
    s.w.forEach((w, i) => { const z = -1.5 + i * 1.1, x = 1.6 + (i % 2) * 1.2 + back * (0.9 + i * 0.2);
      place(w, x, z, -R + (i - 1.5) * 0.12); w.anim(back > 0 && back < 1 ? [{ clip: 'Idle_HitReact1', t: (t - down) * 0.8, loop: false }] : [{ clip: 'Idle_2_HeadLow', t: t + i }]); });
    camMove(s.stage, t, [[0, { pos: [-0.2, 1.0, 11.6], look: [-0.2, 2.4, 0], fov: 40 }], [down, { pos: [-0.6, 0.9, 10.4], look: [-0.6, 2.4, 0], fov: 40 }], [info.dur, { pos: [-1.0, 0.8, 9.2], look: [-1.0, 2.4, 0], fov: 40 }]]);
    shakeCam(s.stage, t, [{ fx: 'shake', at: down, amp: 0.05, dur: 0.3 }]);
  },
  overlay(g, t, info, s) { roundBanner(g, t - 0.05, 2, { dur: 1.4, sub: 'STANDING HIS GROUND' }); const down = at(info, 'antlers', info.dur * 0.6); dust(g, s.stage, [[-1.2, 0.2, down, 1.2]], t); },
});

// ---------------------------------------------------------------- s08: ROUND 3 — too close: front-hoof strike
registerShot('s08', { kind: '3d',
  init(T) { return base(T, 's08'); },
  draw(s, t, info) {
    const hit = at(info, 'punches', info.dur * 0.55) + 0.15, w = s.w[0], w2 = s.w[1];
    place(s.elk, -1.4, 0, R);
    // elk rears (Jump_toIdle) then strikes with a front hoof (Attack_Kick) on the word
    s.elk.anim(t < hit - 0.55 ? [{ clip: 'Idle_Headlow', t: t + 1 }] : t < hit + 0.4 ? [{ clip: 'Attack_Kick', t: t - (hit - 0.35), loop: false }] : [{ clip: 'Idle', t: t - hit }]);
    // wolf darts in, gets struck, recoils back with a hop, then shakes it off
    const inK = ease.inOut(prog(t, hit - 1.0, hit - 0.1)), outK = ease.out(prog(t, hit, hit + 0.6));
    place(w, lerp(2.4, 0.4, inK) + outK * 2.6, 0.2, -R);
    w.anim(t < hit - 1.0 ? [{ clip: 'Idle_2_HeadLow', t }] : t < hit ? [{ clip: 'Attack', t: (t - (hit - 1.0)) * 1.1, loop: false }] : t < hit + 0.7 ? [{ clip: 'Idle_HitReact2', t: t - hit, loop: false }] : [{ clip: 'Idle', t: t - hit }]);
    place(w2, 3.8, -1.6, -R - 0.2); w2.anim([{ clip: 'Idle_2_HeadLow', t: t + 1 }]);
    camMove(s.stage, t, [[0, { pos: [0.4, 1.0, 9.6], look: [0.4, 2.2, 0], fov: 40 }], [hit, { pos: [0.3, 0.9, 8.4], look: [0.3, 2.1, 0], fov: 40 }], [info.dur, { pos: [0.7, 1.0, 9.2], look: [0.7, 2.2, 0], fov: 40 }]]);
    shakeCam(s.stage, t, [{ fx: 'shake', at: hit, amp: 0.1, dur: 0.35 }]);
  },
  overlay(g, t, info, s) {
    roundBanner(g, t - 0.05, 3, { dur: 1.3, sub: 'TOO CLOSE' });
    const hit = at(info, 'punches', info.dur * 0.55) + 0.15;
    impact(g, s.stage, [0.6, 1.1, 0.2], t - hit, { size: 1.1 });
    dizzy(g, s.stage, [s.w[0].position.x + 0.9, 1.6, 0.2], t - hit - 0.5, { dur: 1.6 });
    dust(g, s.stage, [[0.5, 0.2, hit, 1.1], [-1.0, 0, hit - 0.3, 0.9]], t);
  },
});

// ---------------------------------------------------------------- s09: "wolves have been killed trying" — antler swing, wolf tumbles back and retreats
registerShot('s09', { kind: '3d',
  init(T) { return base(T, 's09'); },
  draw(s, t, info) {
    const hit = at(info, 'killed', 0.9) + 0.1, w = s.w[0];
    place(s.elk, -1.0, 0.0, R * 0.75);
    s.elk.anim(t > hit - 0.4 && t < hit + 0.4 ? [{ clip: 'Attack_Headbutt', t: t - (hit - 0.4), loop: false }] : [{ clip: 'Idle_Headlow', t }]);
    const inK = ease.inOut(prog(t, hit - 0.9, hit - 0.15)), outK = ease.out(prog(t, hit, hit + 0.5)), flee = ease.in(prog(t, hit + 0.9, hit + 2.2));
    place(w, lerp(2.0, 0.9, inK) + outK * 1.8 + flee * 7, lerp(1.4, 0.9, inK), t < hit + 0.9 ? -R - 0.3 : R);
    w.anim(t < hit ? [{ clip: t < hit - 0.9 ? 'Idle_2_HeadLow' : 'Attack', t: t < hit - 0.9 ? t : t - (hit - 0.9), loop: t < hit - 0.9 }] : t < hit + 0.9 ? [{ clip: 'Idle_HitReact1', t: (t - hit) * 0.7, loop: false }] : [{ clip: 'Gallop', t }]);
    s.w.slice(1).forEach((x, i) => { place(x, 3.6 + i * 1.2, -1.4 - i * 0.9, -R); x.anim([{ clip: t < hit + 0.3 ? 'Idle_2_HeadLow' : 'Idle_HitReact2', t: t < hit + 0.3 ? t + i : t - hit - 0.3, loop: t < hit + 0.3 }]); });
    camMove(s.stage, t, [[0, { pos: [2.6, 1.4, 9.0], look: [0.5, 2.1, 0], fov: 40 }], [info.dur, { pos: [1.8, 1.3, 10.0], look: [0.8, 2.0, 0], fov: 40 }]]);
    shakeCam(s.stage, t, [{ fx: 'shake', at: hit, amp: 0.08, dur: 0.3 }]);
  },
  overlay(g, t, info, s) { const hit = at(info, 'killed', 0.9) + 0.1; impact(g, s.stage, [0.4, 1.5, 0.8], t - hit, { size: 1.0, rot: -0.3 }); dust(g, s.stage, [[1.6, 1.0, hit + 0.2, 1], [3.5, 1.0, hit + 1.2, 1]], t); },
});

// ---------------------------------------------------------------- s10: THE TWIST — past 4 wolves, success levels off; the extras slack off
registerShot('s10', { kind: '3d',
  init(T) { return base(T, 's10', { shadowSize: 14 }); },
  draw(s, t, info) {
    place(s.elk, -3.4, 0.4, R); s.elk.anim([{ clip: 'Idle_Headlow', t }]);
    const slack = at(info, 'slack', info.dur * 0.8);
    const front = [[0.0, -1.4], [0.4, 0.0], [0.0, 1.4], [0.6, 2.6]], rear = [[3.6, -0.8], [4.4, 0.9], [3.8, 2.4]];
    s.w.forEach((w, i) => { if (i < 4) { place(w, ...front[i], -R); w.anim([{ clip: 'Idle_2_HeadLow', t: t + i * 0.7 }]); }
      else { const k = i - 4, sat = ease.inOut(prog(t, slack - 0.3 + k * 0.1, slack + 0.4 + k * 0.1)); place(w, ...rear[k], -R + sat * (1.2 + k * 0.6));
        w.anim([{ clip: sat < 0.5 ? 'Idle_2_HeadLow' : (k === 1 ? 'Eating' : 'Idle_2'), t: t + k }]); } });
    camMove(s.stage, t, [[0, { pos: [2.6, 4.0, 13.0], look: [0.8, 0.6, 0.4], fov: 40 }], [info.dur, { pos: [2.2, 3.4, 11.5], look: [0.8, 0.7, 0.4], fov: 40 }]]);
  },
  overlay(g, t, info, s) {
    const tw = at(info, 'twist', 0.6), four = at(info, '4', info.dur * 0.5), slack = at(info, 'slack', info.dur * 0.8);
    stamp(g, t - tw, "HERE'S THE TWIST", 'BIGGER ≠ BETTER', { y: 330, size2: 96 });
    if (t > four - 0.1) { // tags: four workers vs the rest
      const lbl = (txt, x, y, col, age) => { if (age < 0) return; const k = ease.outBack(prog(age, 0, 0.25)); g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = col; g.beginPath(); g.roundRect(-150, -46, 300, 92, 24); g.fill(); g.lineWidth = 7; g.strokeStyle = '#1c1412'; g.stroke();
        g.font = '900 52px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1c1412'; g.fillText(txt, 0, 4); g.restore(); };
      lbl('4 HUNT', 360, 700, YEL, t - four);
      lbl('SLACKING', 800, 700, '#9fd0ff', t - slack + 0.1);
    }
  },
});

// ---------------------------------------------------------------- s11: in most real encounters the hunt fails — wolves peel off
registerShot('s11', { kind: '3d',
  init(T) { return base(T, 's11'); },
  draw(s, t, info) {
    place(s.elk, -1.6, 0.2, R); s.elk.anim([{ clip: 'Idle', t: t + 2 }]);
    const go = at(info, 'fails', info.dur * 0.35);
    s.w.forEach((w, i) => { const k = prog(t, go + i * 0.15, go + i * 0.15 + 2.8), turn = ease.inOut(prog(t, go + i * 0.15 - 0.3, go + i * 0.15 + 0.2));
      place(w, 1.8 + (i % 2) * 1.1 + k * 9, -1.5 + i * 1.1 - k * 4, -R + turn * (Math.PI * 0.85)); w.anim([{ clip: turn < 0.5 ? 'Idle_2_HeadLow' : 'Walk', t: t * (1 + i * 0.05) }]); });
    camMove(s.stage, t, [[0, { pos: [-0.4, 1.4, 11.5], look: [0.4, 2.2, 0], fov: 40 }], [info.dur, { pos: [-1.8, 1.2, 9.5], look: [-0.8, 2.4, 0], fov: 40 }]]);
  },
  overlay(g, t, info) { const m = at(info, 'most', 0.4), f = at(info, 'fails', info.dur * 0.35);
    stamp(g, t - m, 'IN MOST REAL ENCOUNTERS', t > f ? 'THE HUNT FAILS' : '…', { y: 330, size2: 100 }); },
});

// ---------------------------------------------------------------- s12: WINNER: the healthy bull… until late winter → back to frame 1
registerShot('s12', { kind: '3d',
  init(T) { return base(T, 's12'); },
  draw(s, t, info) {
    const winter = at(info, 'late', info.dur * 0.35), back = at(info, 'back', info.dur * 0.8) - 1.2, dur = info.dur;
    s.set.setSnow(ease.inOut(prog(t, winter, winter + 1.2)) * 0.7);
    place(s.elk, ...F1.elk, F1.elkRy);
    s.elk.anim(t < winter ? [{ clip: 'Idle_2', t }] : [{ clip: 'Idle_Headlow', t: (t - winter) * 0.6 }]);   // worn out: head low, slow breaths
    s.w.forEach((w, i) => { const k = ease.out(prog(t, back + i * 0.15, dur - 0.25)); const [x, z] = F1.wolves[i];
      place(w, lerp(x + 7, x, k), z, k < 0.9 ? -R : faceTo(F1.wolves[i], F1.elk)); w.anim(k < 0.98 ? [{ clip: 'Walk', t: t + i * 0.3 }] : [{ clip: 'Idle_2_HeadLow', t: t + i * 0.9 - dur }]); });
    // settle exactly on frame 1's camera at the end (loop)
    camMove(s.stage, t, [[0, { pos: [-0.6, 1.5, 8.2], look: [-1.2, 2.0, 1.3], fov: 40 }], [winter, { pos: [-0.5, 1.5, 8.8], look: [-1.1, 1.9, 1.3], fov: 40 }], [back + 0.4, { pos: [0.0, 1.6, 11.6], look: [-0.2, 1.4, 0.4], fov: 42 }], [dur - 0.05, F1CAM]]);
  },
  overlay(g, t, info) {
    const win = at(info, 'winner', 0.1), winter = at(info, 'late', info.dur * 0.35), dur = info.dur;
    snowfall(g, t, prog(t, winter - 0.2, winter + 0.8) * (1 - prog(t, dur - 0.6, dur)));
    if (t < winter + 0.3) { g.save(); g.globalAlpha = 1 - prog(t, winter, winter + 0.3); stamp(g, t - win, 'WINNER', 'HEALTHY BULL', { y: 330, color: YEL }); g.restore(); }
    else if (t < dur - 1.6) { g.save(); g.globalAlpha = 1 - prog(t, dur - 1.9, dur - 1.6); stamp(g, t - winter - 0.3, '…UNTIL', 'LATE WINTER', { y: 330, color: '#bfe3ff' }); g.restore(); }
  },
});
