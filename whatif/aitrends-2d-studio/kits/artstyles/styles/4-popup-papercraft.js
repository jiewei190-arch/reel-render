// 4. Pop-up book papercraft — every object becomes a flat cut-paper piece in a fixed paper colour (two tones split by
// N·L, like a darker sheet glued on top). Pieces are stacked in layers (sky < clouds < mountains < hills < pines <
// ground < animals); each layer drops a soft shadow on the ones behind it, cut edges are slightly ragged and catch a
// white paper-core highlight, fibre texture everywhere. Fold tabs under the animals come from the 2D overlay.
// Animated at 12 fps for a stop-motion feel.
const hx = h => `vec3(${[1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(',')})`;
export default {
  id: '4-popup-papercraft', name: 'Pop-up book papercraft', fps: 12,
  setup(c) {
    const p = c.fsq(`
      vec2 jit(vec2 uv){ vec2 p = uv * uRes / uScale; return uv + (vec2(vnoise(p * .09), vnoise(p * .09 + 9.)) - .5) * 3.2 * uScale / uRes; }
      float layerOf(vec2 uv){ vec3 id = idAt(uv); float r = id.r; float d = linDepth(uv);
        if (r == 0.) return 0.; if (r == 8.) return 1.;
        if (r == 2. || (r == 3. && d > 100.)) return d > 165. ? 2. : 2.6;
        if (r == 10.) return 3.; if (r == 4. || r == 9.) return d > 30. ? 4. : 5.;
        if (r == 1. || r == 3.) return 5.5; if (r == 5.) return 6.;
        if (r == 6.) return 8.; if (r == 7.) return 9. + id.g * .2; return 5.5; }
      vec3 paperOf(vec2 uv, float r, float part, float lit){
        vec3 a, b;
        if (r == 0.) { a = ${hx('#a9d2ec')}; b = a; }
        else if (r == 8.) { a = ${hx('#fbf8f1')}; b = ${hx('#e6e2da')}; }
        else if (r == 2.) { a = ${hx('#8ea3d2')}; b = ${hx('#6a7fb5')}; }
        else if (r == 3.) { a = ${hx('#f8f6f0')}; b = ${hx('#dde3ee')}; }
        else if (r == 10.) { a = ${hx('#86ad6c')}; b = ${hx('#6f975a')}; }
        else if (r == 4.) { a = ${hx('#3f8b57')}; b = ${hx('#2b6942')}; }
        else if (r == 9.) { a = ${hx('#7a5236')}; b = a; }
        else if (r == 5.) { a = ${hx('#a8a297')}; b = ${hx('#878177')}; }
        else if (r == 1.) { a = ${hx('#b9c26c')}; b = ${hx('#a3ad5a')}; }
        else if (r == 6.) { if (part == 10.) { a = ${hx('#efe4c8')}; b = ${hx('#d4c5a2')}; } else { a = ${hx('#9a6438')}; b = ${hx('#74472a')}; } }
        else if (r == 7.) { a = ${hx('#a3a19b')}; b = ${hx('#77756f')}; }
        else { a = vec3(.8); b = a; }
        vec3 col = mix(b, a, lit);
        if ((r == 6. || r == 7.) && luma(texture2D(tColor, uv).rgb) < .1) col = ${hx('#2b2420')};   // eyes / nose / hooves
        if (r == 6. && part != 10. && luma(texture2D(tColor, uv).rgb) > .45) col = ${hx('#d2b48a')}; // pale rump & neck
        return col; }
      void main(){
        vec2 p = vUv * uRes / uScale, uv = jit(vUv);
        vec3 id = idAt(uv); float r = id.r, L0 = layerOf(uv);
        vec3 n = nrmAt(uv); float lit = step(.42, dot(n, normalize(vec3(-.45, .6, .65))));
        if (r == 1. || r == 0. || r == 8.) lit = 1.;
        vec3 col = paperOf(uv, r, id.b, lit);
        // drop shadows from nearer layers (light from top-left)
        float sh = 0.;
        for (int k = 1; k <= 7; k++){ float s = float(k) * 3.4; vec2 o = vec2(-s, s * 1.15) * uScale / uRes;
          float L1 = layerOf(jit(vUv + o)); sh += clamp((L1 - L0) * .9, 0., 1.) * (1. - float(k) / 9.); }
        col *= 1. - .36 * clamp(sh / 3.2, 0., 1.);
        // cut edge: paper core catches light along the top-left edge of a piece
        float eL = layerOf(jit(vUv + vec2(-1.6, 1.6) * uScale / uRes));
        if (eL < L0 - .3) col = mix(col, vec3(1.), .45);
        // paper fibre + tooth
        float fib = fbm(p * vec2(.6, .15)) * .5 + fbm(p * .25) * .5;
        col *= .93 + .1 * fib + .03 * (hash12(floor(p)) - .5);
        col *= .97 + .05 * fbm(p * .01 + r * 3.);
        vec4 o = texture2D(tOverlay, vUv); col = mix(col, o.rgb / max(o.a, .001), o.a);
        vec2 v = vUv - vec2(.5, .55); col *= 1.04 - dot(v, v) * .7;
        gl_FragColor = vec4(col, 1.);
      }`);
    const { S, project, boneWorld } = c;
    function tabs() {
      const g = c.overlay.begin();
      const tab = (a, b, h) => {               // trapezoid fold tab on the floor between ground points a and b
        g.save(); g.shadowColor = 'rgba(40,30,10,.35)'; g.shadowBlur = 10; g.shadowOffsetX = 5; g.shadowOffsetY = 6;
        g.beginPath(); g.moveTo(a.x - 10, a.y); g.lineTo(b.x + 10, b.y); g.lineTo(b.x - 14, b.y + h); g.lineTo(a.x + 14, a.y + h); g.closePath();
        g.fillStyle = '#e9e0c8'; g.fill(); g.restore();
        g.strokeStyle = 'rgba(90,70,40,.55)'; g.lineWidth = 2.5; g.setLineDash([9, 7]); g.beginPath(); g.moveTo(a.x - 6, a.y + 2); g.lineTo(b.x + 6, b.y + 2); g.stroke(); g.setLineDash([]);
        g.fillStyle = 'rgba(120,100,60,.18)'; g.fillRect(Math.min(a.x, b.x) + 18, a.y + h * 0.55, Math.abs(b.x - a.x) - 36, 4);
      };
      for (const an of [S.wolves[1], S.elk, S.wolves[0]]) {
        const f = boneWorld(an, 'FrontLowerLeg.L'), bk = boneWorld(an, 'BackLowerLeg.L');
        const A = project([bk.x, 0, an.position.z - 0.05]), B = project([f.x, 0, an.position.z - 0.05]);
        const a = A.x < B.x ? A : B, b = A.x < B.x ? B : A; a.x -= 25; b.x += 25;
        tab(a, b, an === S.elk ? 46 : 40);
      }
      c.overlay.commit();
    }
    return { render(t) { c.gbuffer(t); tabs(); p.render(null, t); } };
  },
};
