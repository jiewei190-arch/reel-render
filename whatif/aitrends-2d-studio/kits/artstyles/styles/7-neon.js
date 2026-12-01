// 7. Neon sign — the scene is redrawn as bent glass tubes on a dark brick wall. Tube paths are the silhouettes from the
// ID buffer (each edge is owned by the nearer object, so it takes that object's gas colour), plus the antler and
// mountain-ridge lines. Each tube has a white-hot core, a coloured body and two bloom halos; the wall picks up the
// coloured spill. Tubes buzz and flicker per subject (the wolves' tube drops out for a few frames). A neon headline
// is drawn by the 2D overlay and goes through the same tube shader.
export default {
  id: '7-neon', name: 'Neon sign', fps: 24,
  setup(c) {
    const { THREE } = c;
    const rtT = new THREE.WebGLRenderTarget(c.W, c.H, { type: THREE.HalfFloatType });
    const tubes = c.fsq(`uniform vec4 uFl;   // flicker: elk, wolves, landscape, sign
      vec3 gas(float r, float part, float d){
        if (r == 6.) return part == 10. ? vec3(1., .82, .25) : vec3(1., .42, .12);
        if (r == 7.) return vec3(.15, .9, 1.);
        if (r == 2. || r == 3.) return d > 120. ? vec3(.75, .3, 1.) : vec3(.4, .55, 1.);
        if (r == 4. || r == 9. || r == 10.) return vec3(.2, 1., .45);
        if (r == 8.) return vec3(1., .5, .85);
        if (r == 1. || r == 5.) return vec3(.25, .45, 1.);
        return vec3(0.); }
      float fl(float r){ return r == 6. ? uFl.x : r == 7. ? uFl.y : uFl.z; }
      bool tubeRole(float r, float d){ return r == 6. || r == 7. || r == 2. || (r == 3. && d > 90.) || r == 8. || ((r == 4.) && d < 32.) || r == 5.; }
      // tube coverage at radius rad: is there an ID change within rad? returns owner (nearest) role/part/depth
      vec4 edge(vec2 uv, float rad){ vec3 c0 = idAt(uv); float d0 = linDepth(uv); vec4 best = vec4(-1.); float bd = 1e9;
        for (int i = 0; i < 12; i++){ float a = float(i) * .5236; vec2 o = vec2(cos(a), sin(a)) * rad * uScale / uRes; vec3 ci = idAt(uv + o);
          if (any(notEqual(ci, c0))){ float di = linDepth(uv + o); vec3 own = di < d0 ? ci : c0; float od = min(di, d0); if (od < bd){ bd = od; best = vec4(own, od); } } }
        return best; }
      void main(){
        vec2 p = vUv * uRes / uScale;
        vec3 col = vec3(0.);
        vec4 e1 = edge(vUv, 2.), e2 = edge(vUv, 4.2);
        vec4 e = e2.x >= 0. ? e2 : e1;
        if (e.x >= 0. && tubeRole(e.x, e.w) && !(e.x == 1.)){
          vec3 g = gas(e.x, e.z, e.w); float f = fl(e.x);
          float core = e1.x >= 0. ? 1. : 0.;
          col = g * (.75 + .25 * core) * f + vec3(1., .95, .9) * core * .55 * f;
          col += vec3(.05) * (1. - f);                               // unlit glass
          if (e.w > 120.) col *= .7;
        }
        // mountain ridge + antler interior creases
        float rr = roleAt(vUv); float dd = linDepth(vUv);
        if (rr == 2. && dd > 60.){ float n = nEdge(vUv, 2.5, .35); col = max(col, vec3(.55, .3, 1.) * n * .65 * uFl.z); }
        // overlay sign
        vec4 o = texture2D(tOverlay, vUv); col = max(col, (o.rgb / max(o.a, .001)) * o.a * uFl.w);
        gl_FragColor = vec4(col, 1.); }`, { uFl: { value: new THREE.Vector4(1, 1, 1, 1) } });
    const fin = c.fsq(`uniform sampler2D tT, tB1, tB2;
      void main(){
        vec2 p = vUv * uRes / uScale;
        // brick wall
        vec2 bq = p / vec2(150., 56.); float row = floor(bq.y); bq.x += mod(row, 2.) * .5; vec2 bc = floor(bq), bf = fract(bq);
        vec2 mort = min(bf, 1. - bf) * vec2(150., 56.); float m = smoothstep(2., 5., min(mort.x, mort.y));
        vec3 brick = vec3(.2, .095, .075) * (.7 + .5 * hash12(bc)) * (.8 + .35 * fbm(p * .08));
        vec3 wall = mix(vec3(.035, .03, .03), brick, m) * (.75 + .3 * fbm(p * .01));
        vec3 t = texture2D(tT, vUv).rgb, b1 = texture2D(tB1, vUv).rgb, b2 = texture2D(tB2, vUv).rgb;
        vec3 col = wall * (.35 + 2.2 * (b2 + b1 * .5)) + t + b1 * 1.1 + b2 * .9;
        vec2 v = vUv - .5; col *= 1. - dot(v, v) * .9;
        col = 1. - exp(-col * 1.25);                                   // soft tone-map so cores clip white
        gl_FragColor = vec4(col, 1.); }`, { tT: { value: rtT.texture }, tB1: { value: null }, tB2: { value: null } });
    function sign(t) {
      const g = c.overlay.begin(); g.lineJoin = g.lineCap = 'round';
      g.font = 'italic 700 150px "DejaVu Serif", serif'; g.textAlign = 'center';
      g.strokeStyle = '#ff4fb0'; g.lineWidth = 8; g.strokeText('who wins?', 540, 300);
      g.font = '700 62px "DejaVu Sans", sans-serif'; g.strokeStyle = '#7fe8ff'; g.lineWidth = 5; g.strokeText('ELK  vs  WOLF PACK', 540, 410);
      c.overlay.commit();
    }
    const H = (k) => { const x = Math.sin(k * 127.1) * 43758.5453; return x - Math.floor(x); };
    return { render(t) {
      c.gbuffer(t); sign(t);
      const fr = Math.floor(t * 24);
      const wolfOff = (fr >= 44 && fr <= 46) || fr === 49 || (fr >= 70 && fr <= 71);
      tubes.u.uFl.value.set(0.94 + 0.06 * H(fr), wolfOff ? 0.12 : 0.95 + 0.05 * H(fr + 7), 0.92 + 0.04 * H(fr + 3), fr % 47 === 5 ? 0.3 : 1);
      tubes.render(rtT, t);
      fin.u.tB1.value = c.blur(rtT.texture, 3, 1.3, 2);
      fin.u.tB2.value = c.blur(fin.u.tB1.value, 10, 2.2, 3);
      fin.render(null, t);
    } };
  },
};
