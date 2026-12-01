// 8. Ancient mosaic — the frame is laid in square tesserae with grout. Each tile is slightly rotated, jittered and
// sized at random, takes the colour-pass colour at its centre snapped to an earthy 16-stone palette (with per-stone
// tone variation), and is shaded as a bevelled, slightly glossy stone. Animals use smaller tiles; tiles whose centre sits
// on a subject outline become dark stones, so outlines are rows of tesserae like the real thing. Grout gets ambient
// occlusion from the stones around it; the whole floor gets uneven wear.
const PAL = ['#efe6d0', '#d8c7a2', '#c09a5e', '#9a6a3e', '#7a4f30', '#8c4f2e', '#4a3224', '#262120', '#5e5a56', '#8a8682',
  '#b5b0a6', '#4f5d3f', '#7c8a4a', '#a3a463', '#5d7290', '#8ea1b5', '#b9c6cf'];
const hx = h => `vec3(${[1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(',')})`;
export default {
  id: '8-mosaic', name: 'Ancient mosaic', fps: 24,
  setup(c) {
    const p = c.fsq(`
      vec3 pal(int i){ ${PAL.map((h, i) => `if (i == ${i}) return ${hx(h)};`).join(' ')} return vec3(1.); }
      vec3 snap(vec3 col){ float bd = 1e9; vec3 best = col; for (int i = 0; i < ${PAL.length}; i++){ vec3 d = col - pal(i); float dd = dot(d, d); if (dd < bd){ bd = dd; best = pal(i); } } return best; }
      vec2 toUv(vec2 lp){ return lp / (uRes / uScale); }
      // tile lookup in grid of size s: returns (inside 0..1 bevel distance, tile centre)
      vec4 tile(vec2 p, float s, float salt){
        vec2 cell = floor(p / s); vec2 h = hash22(cell + salt);
        vec2 ctr = (cell + .5) * s + (h - .5) * s * .14;
        float ang = (hash12(cell + salt + 3.) - .5) * .22, half_ = s * (.4 + .05 * hash12(cell + 9. + salt));
        vec2 q = p - ctr; q = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * q;
        vec2 dq = half_ - abs(q); float inside = min(dq.x, dq.y);
        return vec4(inside, ctr, q.x + q.y * 1.3); }
      void main(){
        vec2 p = vUv * uRes / uScale;
        float role = roleAt(vUv); bool small = role == 6. || role == 7.;
        float s = small ? 13. : 21., salt = small ? 0. : 51.;
        vec4 T = tile(p, s, salt);
        vec2 cuv = toUv(T.yz);
        float rc = roleAt(cuv);
        vec3 base = texture2D(tColor, cuv).rgb;
        base = clamp((base - .5) * 1.25 + .5, 0., 1.);
        if (rc == 0.) base = mix(base, vec3(.72, .8, .86), .4);
        vec3 cn = nrmAt(cuv); float lt = dot(cn, normalize(vec3(-.5, .6, .6))); float lum = luma(texture2D(tColor, cuv).rgb);
        float tone = lt > .45 ? 2. : lt > .05 ? 1. : 0.;
        vec3 stone = snap(base);
        vec3 cid = idAt(cuv);
        if (rc == 6.){ stone = cid.b == 10. ? ${hx('#efe6d0')} : tone == 2. ? ${hx('#a8763f')} : tone == 1. ? ${hx('#7a4f30')} : ${hx('#4a3224')}; if (cid.b != 10. && lum > .45) stone = ${hx('#d8c7a2')}; if (lum < .07) stone = ${hx('#262120')}; }
        else if (rc == 7.){ stone = tone == 2. ? ${hx('#b5b0a6')} : tone == 1. ? ${hx('#8a8682')} : ${hx('#5e5a56')}; if (lum < .1) stone = ${hx('#262120')}; }
        else if (rc == 4. || rc == 10.) stone = tone >= 1. ? ${hx('#7c8a4a')} : ${hx('#5f6b3f')};
        else if (rc == 9.) stone = ${hx('#8c4f2e')};
        else if (rc == 1.) stone = lum < .4 ? ${hx('#8e8a52')} : (hash12(floor(p / s) + 2.) > .5 ? ${hx('#b9b47a')} : ${hx('#c9b98a')});
        else if (rc == 2.) stone = tone == 2. ? ${hx('#8ea1b5')} : ${hx('#6d7f99')};
        else if (rc == 3.) stone = ${hx('#efe6d0')};
        else if (rc == 0.) stone = hash12(floor(p / s) + 5.) > .4 ? ${hx('#d9e0e2')} : ${hx('#c4d0d6')};
        else if (rc == 8.) stone = ${hx('#f4efe2')};
        // dark outline stones along subject silhouettes + mountain/sky line
        float ow = small ? 6.5 : 7.5;
        float onEdge = 0.; { vec2 c0 = idAt(cuv).rg; for (int i = 0; i < 8; i++){ float a = float(i) * .785398; vec2 o = vec2(cos(a), sin(a)) * ow * uScale / uRes; if (any(notEqual(idAt(cuv + o).rg, c0))) onEdge = 1.; } }
        bool outlined = rc >= 6. && rc <= 7. || rc == 2. || rc == 3. || rc == 8. || rc == 4.;
        if (onEdge > .5 && outlined && rc != 1.) stone = rc >= 6. ? ${hx('#262120')} : rc == 4. ? ${hx('#3d4630')} : ${hx('#4a5068')};
        vec2 cell = floor(p / s);
        stone *= .88 + .2 * hash12(cell + salt + 17.);
        stone += (hash22(cell + salt + 4.).x - .5) * .05;
        // bevel + gloss
        float ins = T.x;
        float bev = smoothstep(0., 3., ins);
        vec3 nrm = normalize(vec3(-dFdx(bev) * 3., -dFdy(bev) * 3., 1.));
        float lit = .82 + .28 * dot(nrm, normalize(vec3(-.5, .6, .6)));
        vec3 col = stone * lit * (.9 + .12 * fbm(p * .35 + cell));
        col += pow(max(dot(nrm, normalize(vec3(-.3, .4, .86))), 0.), 30.) * .12 * (1. - bev);
        // grout with AO
        vec3 grout = vec3(.66, .61, .52) * (.85 + .2 * fbm(p * .3)) * (1. - .45 * smoothstep(-3., 0., ins));
        col = mix(grout, col, smoothstep(-.4, .6, ins));
        col *= .86 + .2 * fbm(p * .006);                                    // floor wear
        vec2 v = vUv - .5; col *= 1. - dot(v, v) * .55;
        gl_FragColor = vec4(col, 1.); }`);
    p.mat.extensions = { derivatives: true };
    return { render(t) { c.gbuffer(t); p.render(null, t); } };
  },
};
