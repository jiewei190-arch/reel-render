// 1. Stained glass — the frame is cut into Voronoi glass cells (small cells on the animals, big ones in the landscape),
// each cell takes one saturated colour from the lit colour pass, wrapped in thick black lead came (Voronoi borders +
// object silhouettes). Glass gets ripple texture, thickness darkening near the lead, backlight from a sun behind
// the window, and bloom that spills over the lead like real light through glass.
// Material override: none (uses the shared lit colour pass). Post: glass pass -> blur -> composite.
export default {
  id: '1-stained-glass', name: 'Stained glass', fps: 24,
  sky: ['#3d7fd0', '#79b2e6', '#cfe3ef'],
  setup(c) {
    const { THREE } = c;
    const rtGlass = new THREE.WebGLRenderTarget(c.W, c.H, { type: THREE.HalfFloatType });
    const VORO = `
      // returns x = distance to cell border (cell units), yz = seed position (cell units)
      vec3 voro(vec2 x){ vec2 n = floor(x), f = fract(x), mg, mr; float md = 8.;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++){ vec2 g = vec2(i, j), o = hash22(n + g) * .8 + .1, r = g + o - f; float d = dot(r, r); if (d < md){ md = d; mr = r; mg = g; } }
        md = 8.;
        for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++){ vec2 g = mg + vec2(i, j), o = hash22(n + g) * .8 + .1, r = g + o - f; if (dot(mr - r, mr - r) > 1e-5) md = min(md, dot(.5 * (mr + r), normalize(r - mr))); }
        return vec3(md, n + mg + hash22(n + mg) * .8 + .1); }
      vec3 sat(vec3 c, float k){ float l = luma(c); return clamp(mix(vec3(l), c, k), 0., 1.); }`;
    const glass = c.fsq(VORO + `
      void main(){
        vec2 p = vUv * uRes / uScale;                       // logical px, y up
        float role = roleAt(vUv);
        bool animal = role == 6. || role == 7.;
        float size = animal ? 44. : (role == 0. || role == 8. ? 95. : 62.);
        float off = animal ? 0. : 37.;
        vec3 v = voro(p / size + off);
        vec2 seedUv = (v.yz - off) * size / (uRes / uScale);
        vec3 col = texture2D(tColor, vUv).rgb;
        if (all(equal(idAt(seedUv), idAt(vUv)))) col = texture2D(tColor, seedUv).rgb;
        else col = floor(col * 4. + .5) / 4.;
        float h = hash12(v.yz * 7.13);
        // glass colour: saturated, per-pane tint & brightness variation
        col = sat(col, 1.65) * (.82 + .36 * h);
        if (role == 0.) col = mix(col, vec3(.25, .5, .95), .35) * (.85 + .3 * hash12(v.yz + 3.));
        if (role == 1.) col = mix(col, vec3(.45, .72, .2), .3);
        if (role == 7.) col = mix(col, vec3(.35, .42, .78), .45);
        if (role == 6.) col *= 1.15;
        // glass body: ripples, seeds (bubbles), thickness darkening toward the lead
        float rip = fbm(p * .035 + h * 10.) * .5 + fbm(p * vec2(.12, .02) + h * 3.) * .5;
        col *= .78 + .45 * rip;
        col *= mix(.55, 1., smoothstep(0., .22, v.x));
        float bub = step(.997, hash12(floor(p / 3.))) * .12; col += bub;
        // backlight: sun behind the window, upper right
        float sun = exp(-length((p - vec2(820., 1750.)) / vec2(900., 1100.)) * 1.6);
        col *= .8 + .75 * sun; if (role == 2. || role == 3.) col *= .85;
        // lead came: cell borders + silhouettes (thick), with a dull highlight
        float wb = (animal ? 3.2 : 4.5) / size;
        float lead = 1. - smoothstep(wb, wb + 1.2 / size, v.x);
        float sil = idEdge(vUv, animal ? 6. : 4.5);
        if (role == 2. || role == 6. || role == 7.) sil = max(sil, nEdge(vUv, 2.5, role == 2. ? .25 : .5) * (role == 2. ? 1. : .0));
        lead = max(lead, sil);
        vec3 leadCol = vec3(.06, .055, .05) + .07 * smoothstep(.4, 1., fbm(p * .2));
        gl_FragColor = vec4(mix(col, leadCol, lead), 1.);
      }`);
    const comp = c.fsq(`uniform sampler2D tGlass, tBloom, tBloom2; void main(){
        vec2 p = vUv * uRes / uScale;
        vec3 g = texture2D(tGlass, vUv).rgb, b = texture2D(tBloom, vUv).rgb, b2 = texture2D(tBloom2, vUv).rgb;
        vec3 col = g + b * .55 + b2 * .35;
        vec2 q = vUv - .5; col *= 1. - dot(q, q) * .9;      // window recess vignette
        gl_FragColor = vec4(col, 1.); }`, { tGlass: { value: rtGlass.texture }, tBloom: { value: null }, tBloom2: { value: null } });
    const bright = c.fsq(`uniform sampler2D tSrc; void main(){ vec3 g = texture2D(tSrc, vUv).rgb; gl_FragColor = vec4(g * smoothstep(.45, 1.1, luma(g)), 1.); }`, { tSrc: { value: rtGlass.texture } });
    const rtB = new THREE.WebGLRenderTarget(c.W / 2, c.H / 2, { type: THREE.HalfFloatType });
    return { render(t) {
      c.gbuffer(t); glass.render(rtGlass, t); bright.render(rtB, t);
      comp.u.tBloom.value = c.blur(rtB.texture, 4, 1.5, 2);
      const b8 = c.blur(comp.u.tBloom.value, 12, 2, 2); comp.u.tBloom2.value = b8;
      comp.render(null, t);
    } };
  },
};
