// 6. Woodblock print — a flat colour print from separate "blocks": a black key block (thick outlines from ID +
// crease edges, wobbled like a carved line) and colour blocks that each take one ink from a 9-ink palette per subject,
// two tones max. Colour blocks are printed slightly off-register from the key; every ink is modulated by a wood-grain
// pattern and speckle where the block didn't take ink. Sky gets a graded band at the top, mist bands with carved
// outlines float across the mountains, the meadow gets carved grass strokes, and a vermilion sun sits in the sky.
const hx = h => `vec3(${[1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(',')})`;
export default {
  id: '6-woodblock', name: 'Woodblock print', fps: 24,
  setup(c) {
    const p = c.fsq(`
      const vec3 PAPER = ${hx('#eee2c4')}, INK = ${hx('#1d1915')}, INDIGO = ${hx('#2c4a74')}, BLUE = ${hx('#7ea3c2')}, OCHRE = ${hx('#c48a3c')},
        BROWN = ${hx('#7b4a2a')}, SAGE = ${hx('#93a062')}, GREEN = ${hx('#3c5c3c')}, GREY = ${hx('#8c8780')}, VERM = ${hx('#d0482e')}, PINE2 = ${hx('#5a7a4a')};
      float grain(vec2 p, float seed){ return fbm(vec2(p.x * .004 + seed, p.y * .09 + fbm(p * .01) * 3.)); }
      // mist band mask in logical px (y up); returns (inside, edge)
      vec2 mist(vec2 p){ float m = 0., e = 0.;
        for (int i = 0; i < 2; i++){ float y0 = i == 0 ? 1230. : 1040., amp = i == 0 ? 28. : 22.;
          float cy = y0 + amp * sin(p.x * .009 + float(i) * 2.) + 14. * sin(p.x * .023 + 1.);
          float hw = (i == 0 ? 34. : 28.) * (.65 + .35 * sin(p.x * .006 + float(i)));
          float x0 = i == 0 ? -60. : 300., x1 = i == 0 ? 640. : 1140.;
          float inX = smoothstep(x0, x0 + 80., p.x) * (1. - smoothstep(x1 - 80., x1, p.x));
          float dd = abs(p.y - cy) - hw * inX;
          m = max(m, step(dd, 0.) * step(.05, inX)); e = max(e, (1. - smoothstep(2., 4.5, abs(dd))) * step(.05, inX)); }
        return vec2(m, e); }
      vec3 plate(vec2 uv, vec2 p){
        vec3 id = idAt(uv); float r = id.r, d = linDepth(uv);
        vec3 n = nrmAt(uv); float lit = dot(n, normalize(vec3(-.5, .6, .6)));
        float lum = luma(texture2D(tColor, uv).rgb);
        vec3 c = PAPER;
        if (r == 0.){ float g = smoothstep(1500., 1880., p.y); c = mix(PAPER, mix(BLUE, INDIGO, smoothstep(1700., 1900., p.y)), g);
          float sd = length(p - vec2(905., 1755.)); if (sd < 62.) c = VERM; }
        else if (r == 8.) c = PAPER;
        else if (r == 2.){ float g = smoothstep(.0, 1., (p.y - 900.) / 800.); c = mix(BLUE, INDIGO, g * .8 + .2 * step(lit, .3)); }
        else if (r == 3.) c = d > 90. ? PAPER : PAPER;
        else if (r == 10.) c = PINE2;
        else if (r == 4.) c = lit > .35 ? PINE2 : GREEN;
        else if (r == 9.) c = BROWN;
        else if (r == 5.) c = GREY;
        else if (r == 1.) c = SAGE;
        else if (r == 6.){ c = id.b == 10. ? PAPER : (lum > .45 ? OCHRE : (lit > .25 ? BROWN : mix(BROWN, INK, .35))); if (lum < .08) c = INK; }
        else if (r == 7.){ c = lit > .2 ? GREY : mix(GREY, INDIGO, .45); if (lum < .1) c = INK; }
        if ((r == 2. || r == 3. || r == 10. || r == 0. || r == 8.) && mist(p).x > .5) c = PAPER;
        return c; }
      void main(){
        vec2 p = vUv * uRes / uScale;
        vec2 off = vec2(3.5, -2.5) * uScale / uRes;                // colour blocks off-register
        vec3 col = plate(vUv + off, p + vec2(3.5, -2.5));
        // ink take: wood grain + speckle (paper shows through)
        float gr = grain(p, floor(roleAt(vUv + off)) * 7.);
        float take = .78 + .3 * gr - .25 * step(.82, vnoise(p * .25) * gr * 1.4);
        col = mix(PAPER, col, clamp(take, 0., 1.));
        // carved grass strokes on the meadow
        float r0 = roleAt(vUv);
        if (r0 == 1.){ vec2 q = p / vec2(26., 18.); vec2 ce = floor(q), f = fract(q) - .5; float h = hash12(ce);
          float stroke = (1. - smoothstep(.04, .1, abs(f.x + f.y * .35 * (h - .5) - (h - .5) * .3))) * step(abs(f.y), .32) * step(.45, h);
          col = mix(col, GREEN, stroke * .85); }
        // key block: thick, slightly wobbly carved outline
        vec2 wob = (vec2(vnoise(p * .05), vnoise(p * .05 + 5.)) - .5) * 2.2 * uScale / uRes;
        float key = idEdge(vUv + wob, r0 >= 6. ? 3.6 : 2.6);
        if (r0 == 2. || r0 >= 6.) key = max(key, nEdge(vUv + wob, 2., r0 >= 6. ? .7 : .35) * .9);
        if (r0 == 1.) key *= step(.5, idEdge(vUv, 1.) * (1. - step(.5, float(roleAt(vUv + vec2(0., 4. * uScale / uRes.y)) == 1.))));
        key = max(key, mist(p).y * (r0 == 2. || r0 == 3. || r0 == 10. || r0 == 0. ? 1. : 0.));
        if (r0 == 0.){ float sd = length(p - vec2(905., 1755.)); key = max(key, 1. - smoothstep(2., 4., abs(sd - 62.))); }
        col = mix(col, INK, key * (.85 + .15 * gr));
        // paper fibres + sheet border
        col *= .95 + .07 * fbm(p * vec2(.4, .1));
        vec2 b = min(p, vec2(1080., 1920.) - p); float border = step(min(b.x, b.y), 34.);
        col = mix(col, PAPER * (.96 + .05 * fbm(p * .3)), border);
        gl_FragColor = vec4(col, 1.);
      }`);
    return { render(t) { c.gbuffer(t); p.render(null, t); } };
  },
};
