// 3. Blueprint / technical drawing — white line-art on blueprint blue. Lines come from the G-buffer: object silhouettes
// (ID edges), facet creases (normal edges) and depth breaks. Shading becomes ink hatching driven by N·L (45° single
// hatch, cross-hatch in deep shadow), cast shadows on the ground are hatched from the colour pass. A 2D overlay
// adds the drafting layer that tracks the animals: dimension lines, leaders, labels, a title block, a grid.
const A = (g, x1, y1, x2, y2, s = 18) => { const a = Math.atan2(y2 - y1, x2 - x1); g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - s * Math.cos(a - 0.35), y2 - s * Math.sin(a - 0.35)); g.lineTo(x2 - s * Math.cos(a + 0.35), y2 - s * Math.sin(a + 0.35)); g.closePath(); g.fill(); };
function dim(g, x1, y1, x2, y2, label, off = 0) {   // dimension line with arrows both ends + centred label
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); A(g, x2, y2, x1, y1); A(g, x1, y1, x2, y2);
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, a = Math.atan2(y2 - y1, x2 - x1);
  g.save(); g.translate(mx, my); g.rotate(Math.abs(a) > 1.2 ? a + Math.PI : a); g.textAlign = 'center';
  const w = g.measureText(label).width + 20; g.clearRect(-w / 2, -22 + off, w, 40); g.fillText(label, 0, 10 + off); g.restore();
}
function tag(g, x, y, bx, ty, lines) {             // leader with dot + boxed label
  g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
  g.font = '700 34px "DejaVu Sans Mono", monospace'; const w = Math.max(...lines.map(l => g.measureText(l).width)) + 34, h = lines.length * 44 + 18;
  const tx = bx + (x > bx + w ? w : 0); g.beginPath(); g.moveTo(x, y); g.lineTo(Math.min(Math.max(x, bx), bx + w), ty - h / 2); g.stroke(); g.strokeRect(bx, ty - h / 2, w, h); g.strokeRect(bx + 6, ty - h / 2 + 6, w - 12, h - 12);
  g.textAlign = 'left'; lines.forEach((l, i) => g.fillText(l, bx + 17, ty - h / 2 + 46 + i * 44));
}
export default {
  id: '3-blueprint', name: 'Blueprint', fps: 24,
  setup(c) {
    const p = c.fsq(`
      float hatch(vec2 p, float ang, float sp, float w){ float v = dot(p, vec2(cos(ang), sin(ang))) / sp; return 1. - smoothstep(w * .5, w * .5 + .12, abs(fract(v) - .5) * 2. * .5 * sp / 1.); }
      void main(){
        vec2 p = vUv * uRes / uScale;
        vec3 paper = vec3(.09, .27, .55) * (.9 + .16 * fbm(p * .004)) + .03 * (fbm(p * .08) - .5);
        // drafting grid
        vec2 g1 = abs(fract(p / 24. + .5) - .5) * 24., g2 = abs(fract(p / 120. + .5) - .5) * 120.;
        float grid = max((1. - smoothstep(.4, 1.1, min(g1.x, g1.y))) * .13, (1. - smoothstep(.6, 1.6, min(g2.x, g2.y))) * .26);
        float role = roleAt(vUv), d = linDepth(vUv);
        float line = 0.;
        if (role != 0.){
          float sil = idEdge(vUv, role >= 6. ? 2.2 : 1.6);
          float cr = nEdge(vUv, 1.5, role >= 6. ? .55 : .2) * (role == 1. ? 0. : 1.);
          line = max(sil, cr * (role >= 6. ? .55 : .8));
          // hatching from lighting
          vec3 n = nrmAt(vUv); float l = clamp(dot(n, normalize(vec3(-.5, .55, .65))), 0., 1.);
          float h = 0.;
          if (role == 1.){ float sh = 1. - smoothstep(.36, .46, luma(texture2D(tColor, vUv).rgb)); h = hatch(p, .785, 11., .22) * sh * .8; }
          else if (role != 8. && d < 160.){
            float dark = 1. - l;
            h = hatch(p, .785, role >= 6. ? 9. : 12., .22) * smoothstep(.45, .6, dark) + hatch(p, -.785, role >= 6. ? 9. : 12., .2) * smoothstep(.7, .82, dark);
            h *= role >= 6. ? .85 : .55;
          }
          line = max(line, h);
          if (role >= 6.) paper += vec3(.05, .07, .09);              // faint fill on the subjects
          if (d > 120.) line *= .75;                                // far mountains drawn lighter
        }
        vec4 o = texture2D(tOverlay, vUv);
        vec3 ink = vec3(.93, .97, 1.);
        vec3 col = mix(paper, ink, clamp(max(grid, line * .95), 0., 1.));
        col = mix(col, ink, o.a);
        vec2 v = vUv - .5; col *= 1. - dot(v, v) * .5;
        gl_FragColor = vec4(col, 1.);
      }`);
    const { S, project, boneWorld } = c;
    const P = (o, name) => project(boneWorld(o, name));
    function drawOverlay(t) {
      const g = c.overlay.begin(); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 3; g.font = '700 34px "DejaVu Sans Mono", monospace';
      const elk = S.elk, w = S.wolves[0];
      const head = P(elk, 'Head'), torso = P(elk, 'Torso'), hoof = P(elk, 'FrontLowerLeg.L'), back = P(elk, 'BackLowerLeg.R');
      const ground = project([elk.position.x + 0.9, 0, elk.position.z]);
      // antler span (horizontal dimension above the rack)
      const ay = head.y - 270; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(head.x - 170, ay - 20); g.lineTo(head.x - 170, head.y - 120); g.moveTo(head.x + 150, ay - 20); g.lineTo(head.x + 150, head.y - 120); g.stroke(); g.setLineDash([]);
      dim(g, head.x - 170, ay, head.x + 150, ay, 'ANTLER SPAN 5 FT', -40);
      // shoulder height (vertical dimension at the chest)
      tag(g, torso.x - 40, torso.y + 20, 70, 1540, ['BULL ELK', 'WT  700 LB', 'HT  5 FT @SHLDR']);
      // wolf
      const wt = P(w, 'Torso'), wh = P(w, 'Head');
      tag(g, wt.x, wt.y, 600, 1540, ['GRAY WOLF', 'WT  110 LB', 'TOP 35 MPH']);
      const start = project([2.6, 0.45, 1.3]); g.setLineDash([14, 10]); g.beginPath(); g.moveTo(start.x + 60, start.y + 40); g.lineTo(wh.x + 10, wh.y + 30); g.stroke(); g.setLineDash([]); A(g, start.x + 60, start.y + 40, wh.x + 10, wh.y + 30, 24);
      g.font = '700 30px "DejaVu Sans Mono", monospace'; g.textAlign = 'left'; g.fillText('LUNGE VECTOR', Math.min(start.x - 120, 680), start.y - 70);
      // header + title block
      g.font = '700 54px "DejaVu Sans Mono", monospace'; g.textAlign = 'left'; g.fillText('FIG. 3', 60, 130); g.font = '700 34px "DejaVu Sans Mono", monospace'; g.fillText('THE STANDOFF - ELEVATION', 60, 180);
      g.lineWidth = 4; g.strokeRect(40, 40, 1000, 1840); g.lineWidth = 2; g.strokeRect(52, 52, 976, 1816);
      const bx = 560, by = 1650; g.lineWidth = 3; g.strokeRect(bx, by, 468, 218); g.beginPath(); g.moveTo(bx, by + 72); g.lineTo(bx + 468, by + 72); g.moveTo(bx, by + 144); g.lineTo(bx + 468, by + 144); g.moveTo(bx + 234, by + 144); g.lineTo(bx + 234, by + 218); g.stroke();
      g.font = '700 30px "DejaVu Sans Mono", monospace'; g.fillText('ELK vs WOLF PACK', bx + 16, by + 47); g.font = '700 24px "DejaVu Sans Mono", monospace';
      g.fillText('MEADOW ENCOUNTER, NO. 1', bx + 16, by + 117); g.fillText('SCALE 1:24', bx + 16, by + 190); g.fillText('SHEET 3 / 8', bx + 250, by + 190);
      c.overlay.commit();
    }
    return { render(t) { c.gbuffer(t); drawOverlay(t); p.render(null, t); } };
  },
};
