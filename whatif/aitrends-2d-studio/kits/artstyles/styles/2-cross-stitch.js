// 2. Cross-stitch embroidery — the frame is an aida-cloth grid; every cell takes the colour-pass colour at its centre,
// snapped to a 16-colour thread palette, and is drawn as an X of two twisted floss strands (bottom leg, then top leg)
// with a cylindrical sheen. The whole frame is stitched (bare cloth shows between strands), animal and mountain outlines are
// back-stitched along the grid lines in dark floss. Animated "on twos" (12 fps) and the stitches fill in at the start.
const PAL = ['#f4f1ea', '#d8d4cc', '#a9a6a0', '#77736e', '#4a4643', '#221d1a', '#5a3a22', '#86603a', '#b08655', '#d9bf8f',
  '#244a30', '#386a40', '#5c8a46', '#8aa64f', '#b5bf63', '#5c6c96', '#7d8db3', '#a3b0cf', '#cfd8ea', '#6f9fd6', '#a8c8e8', '#9b5a3a'];
const hex = h => `vec3(${[1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(',')})`;
export default {
  id: '2-cross-stitch', name: 'Cross-stitch embroidery', fps: 12,
  setup(c) {
    const p = c.fsq(`
      vec3 pal(int i){ ${PAL.map((h, i) => `if (i == ${i}) return ${hex(h)};`).join(' ')} return vec3(1.); }
      vec3 snap(vec3 col){ float bd = 1e9; vec3 best = col; for (int i = 0; i < ${PAL.length}; i++){ vec3 q = pal(i); vec3 d = col - q; float dd = dot(d, d); if (dd < bd){ bd = dd; best = q; } } return best; }
      const float CS = 15.;                                       // stitch cell, logical px
      vec2 L(vec2 cell){ return (cell + .5) * CS / (uRes / uScale); }
      bool stitched(float role){ return true; }
      // one floss strand along direction dir through the cell: returns (coverage, shade)
      vec2 strand(vec2 q, vec2 dir, float seed){
        vec2 nrm = vec2(-dir.y, dir.x); float d = dot(q, nrm), a = dot(q, dir);
        float w = .25, len = .7;
        float cov = (1. - smoothstep(w - .03, w, abs(d))) * (1. - smoothstep(len - .06, len, abs(a)));
        float prof = sqrt(max(0., 1. - (d / w) * (d / w)));
        float twist = .5 + .5 * sin((a * 9. + d * 14.) * 3.1416 + seed * 6.);   // plied floss
        float sh = .55 + .35 * prof + .18 * twist * prof + .25 * pow(prof, 12.);  // sheen
        return vec2(cov, sh);
      }
      void main(){
        vec2 p = vUv * uRes / uScale; vec2 cell = floor(p / CS), q = fract(p / CS) - .5;
        // aida cloth: woven blocks with holes at the grid corners
        vec2 wv = fract(p / (CS / 3.)); float weave = .9 + .1 * sin(wv.x * 6.283) * sin(wv.y * 6.283);
        vec3 cloth = vec3(.93, .89, .80) * weave * (.94 + .06 * fbm(p * .05));
        vec2 hq = abs(fract(p / CS + .5) - .5) * CS; float hole = 1. - smoothstep(1.2, 2.6, length(hq));
        cloth *= 1. - .45 * hole;
        vec2 cu = L(cell); float role = roleAt(cu);
        vec3 col = cloth;
        float reveal = smoothstep(0., .9, uTime) ;                 // stitches appear in the first ~0.9 s
        bool on = stitched(role) && hash12(cell + 11.) < reveal * 1.05;
        if (on){
          vec3 th = snap(texture2D(tColor, cu).rgb * 1.04);
          th *= .96 + .08 * hash12(cell);
          vec2 s1 = strand(q, normalize(vec2(1., -1.)), hash12(cell + 1.)), s2 = strand(q, normalize(vec2(1., 1.)), hash12(cell + 2.));
          // contact shadow on the cloth
          float sh = max(s1.x, s2.x); col *= 1. - .35 * smoothstep(0., 1., strand(q - vec2(.06, -.06), normalize(vec2(1., 1.)), 0.).x * (1. - sh));
          col = mix(col, th * s1.y, s1.x);
          col = mix(col, th * s2.y * 1.04, s2.x);
        }
        // back-stitch outlines on grid lines between cells of different subjects (animals + mountain/sky)
        float bs = 0.;
        for (int k = 0; k < 2; k++){
          vec2 dir = k == 0 ? vec2(1., 0.) : vec2(0., 1.);
          float side = dot(q, dir) > 0. ? 1. : -1.;
          vec2 nb = cell + dir * side; float r2 = roleAt(L(nb)); vec3 i1 = idAt(cu), i2 = idAt(L(nb));
          bool big = (role == 6. || role == 7. || r2 == 6. || r2 == 7.) || ((role == 2. || role == 3.) && r2 == 0.) || ((r2 == 2. || r2 == 3.) && role == 0.);
          if (big && any(notEqual(i1, i2)) && !(i1.r == 1. && i2.r == 1.)){
            float d = abs(abs(dot(q, dir)) - .5) * CS; float along = dot(q, vec2(dir.y, dir.x));
            float line = (1. - smoothstep(1.3, 2.4, d)) * step(abs(along), .47);
            bs = max(bs, line * (.75 + .25 * sin(along * 18.)));
          }
        }
        col = mix(col, vec3(.16, .12, .10) * (1. + .3 * bs), bs * step(hash12(cell + 7.), reveal * 1.05 + .01));
        // soft studio light + fabric vignette
        vec2 v = vUv - vec2(.45, .55); col *= 1.05 - dot(v, v) * .6;
        gl_FragColor = vec4(col, 1.);
      }`);
    return { render(t) { c.gbuffer(t); p.render(null, t); } };
  },
};
