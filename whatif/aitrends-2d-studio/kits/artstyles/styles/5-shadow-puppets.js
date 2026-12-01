// 5. Firelight shadow puppets — the scene is projected as shadows on a backlit paper screen. A mask pass splits the
// G-buffer into: puppets pressed against the screen (animals, rocks, near pines, the ground strip with a cut-paper
// grass edge — razor sharp, near-black), scenery held further back (far pines, hills — softer), and translucent
// coloured-paper mountains (a warm gel). The screen is a flickering fire-lit paper sheet with fibres, seams and a heavy
// vignette; light wraps slightly round the silhouettes. Joint pins (with light leaking round them), eye holes and
// control rods are drawn per frame at the animals' bone positions.
export default {
  id: '5-shadow-puppets', name: 'Firelight shadow puppets', fps: 24,
  setup(c) {
    const { THREE, S, project, boneWorld } = c;
    const rtM = new THREE.WebGLRenderTarget(c.W, c.H);
    const mask = c.fsq(`void main(){
        vec2 p = vUv * uRes / uScale; float r = roleAt(vUv), d = linDepth(vUv);
        float near = (r == 6. || r == 7. || r == 5.) ? 1. : 0.;
        float gnd = (r == 1. || r == 3. && d < 90.) ? 1. : 0.;
        float far = (r == 4. || r == 9. || r == 10.) ? 1. : 0.;
        float mtn = (r == 2. || r == 3. && d >= 90.) ? 1. : 0.;
        // cut-paper grass along the top of the ground strip
        if (gnd < .5){ float cell = floor(p.x / 8.); float h = (6. + 22. * hash12(vec2(cell, 3.))) * (1. - abs(fract(p.x / 8.) * 2. - 1.));
          if (roleAt(vUv - vec2(0., h * uScale / uRes.y)) == 1. && linDepth(vUv - vec2(0., h * uScale / uRes.y)) < 60.) gnd = 1.; }
        gl_FragColor = vec4(near, far * .62 + gnd * .82 * (1. - near), mtn, r == 8. ? 1. : 0.); }`);
    const fin = c.fsq(`uniform sampler2D tM, tMb, tMbb; uniform float uFlick; uniform vec2 uLight;
      void main(){
        vec2 p = vUv * uRes / uScale;
        vec4 m = texture2D(tM, vUv), mb = texture2D(tMb, vUv), mbb = texture2D(tMbb, vUv);
        // backlit paper screen
        float rr = length((vUv - uLight) * vec2(1., 1.45));
        vec3 scr = mix(vec3(1., .9, .64), vec3(.95, .58, .2), smoothstep(.05, .45, rr));
        scr = mix(scr, vec3(.5, .16, .04), smoothstep(.45, .95, rr));
        scr *= uFlick * (.96 + .08 * vnoise(p * .004 + uTime * .7));
        float fib = fbm(p * vec2(.35, .08)) * .6 + fbm(p * .05) * .4; scr *= .9 + .16 * fib;
        scr *= 1. - .12 * (1. - smoothstep(0., 3., abs(mod(p.y, 640.) - 320.) - 316.));   // paper sheet seams
        scr *= 1. - .25 * mbb.a;                                                          // clouds: faint thin-paper shapes
        vec3 col = scr;
        col *= mix(vec3(1.), vec3(.86, .5, .36), mb.b * .6);                            // translucent mountain gel
        col *= 1. - .86 * max(mb.g, m.g * .8);                                                            // far scenery, soft
        float sil = smoothstep(.15, .6, m.r * .7 + mb.r * .3);
        vec3 wrap = scr * .22 * (1. - mbb.r) ;                                           // light wrapping round the edges
        col = mix(col, vec3(.035, .02, .015) + wrap, sil);
        vec4 o = texture2D(tOverlay, vUv); col = mix(col, o.rgb / max(o.a, .001), o.a);
        vec2 v = vUv - vec2(.5, .52); col *= 1. - dot(v * vec2(1.2, 1.), v * vec2(1.2, 1.)) * 1.1;
        gl_FragColor = vec4(max(col, 0.), 1.); }`, { tM: { value: rtM.texture }, tMb: { value: null }, tMbb: { value: null }, uFlick: { value: 1 }, uLight: { value: new THREE.Vector2(0.5, 0.5) } });
    const n = (t, f, s) => Math.sin(t * f + s) * 0.5 + Math.sin(t * f * 2.31 + s * 1.7) * 0.3 + Math.sin(t * f * 5.13 + s * 0.3) * 0.2;
    const pins = { elk: ['FrontUpperLeg.L', 'FrontLowerLeg.L', 'BackUpperLeg.L', 'BackLowerLeg.L', 'Neck1', 'Head'], wolf: ['FrontUpperLeg.L', 'BackUpperLeg.L', 'Neck1'] };
    function puppetry(t) {
      const g = c.overlay.begin();
      const rod = (a, x2) => { g.strokeStyle = 'rgba(10,6,4,.92)'; g.lineWidth = 6; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(x2, 1940); g.stroke(); g.fillStyle = '#0a0604'; g.beginPath(); g.arc(a.x, a.y, 9, 0, 7); g.fill(); };
      const pin = (a, glow) => { g.strokeStyle = `rgba(255,196,110,${0.75 * glow})`; g.lineWidth = 2.5; g.beginPath(); g.arc(a.x, a.y, 9, 0, 7); g.stroke();
        g.fillStyle = 'rgba(14,9,6,1)'; g.beginPath(); g.arc(a.x, a.y, 6.5, 0, 7); g.fill(); g.fillStyle = `rgba(255,210,140,${0.55 * glow})`; g.beginPath(); g.arc(a.x - 1.5, a.y - 1.5, 1.8, 0, 7); g.fill(); };
      const B = (an, nm) => project(boneWorld(an, nm));
      // control rods: one to the body, one to the head
      rod(B(S.elk, 'Torso'), 300); rod(B(S.elk, 'Head'), 760);
      S.wolves.forEach((w, i) => { rod(B(w, 'Torso'), 560 + i * 180); });
      pins.elk.forEach(nm => pin(B(S.elk, nm), 1));
      S.wolves.forEach(w => pins.wolf.forEach(nm => pin(B(w, nm), 0.9)));
      // punched eye holes: firelight shines through
      for (const [an, dx, dy] of [[S.elk, 0, 0], [S.wolves[0], 0, 0], [S.wolves[1], 0, 0]]) { const h = B(an, 'Head'), hp = boneWorld(an, 'Head');
        const e = project([hp.x + (an === S.elk ? 0.16 : -0.2), hp.y + (an === S.elk ? 0.1 : 0.06), hp.z + 0.05]);
        g.fillStyle = 'rgba(255,214,140,.95)'; g.beginPath(); g.ellipse(e.x, e.y, 7, 4.5, -0.3, 0, 7); g.fill(); }
      c.overlay.commit();
    }
    return { render(t) {
      c.gbuffer(t); mask.render(rtM, t); puppetry(t);
      fin.u.tMb.value = c.blur(rtM.texture, 2, 1.2, 2);
      fin.u.tMbb.value = c.blur(rtM.texture, 6, 1.5, 2);
      fin.u.uFlick.value = 0.92 + 0.09 * n(t, 7, 1) + 0.03 * n(t, 19, 4);
      fin.u.uLight.value.set(0.48 + 0.03 * n(t, 3, 2), 0.5 + 0.025 * n(t, 4, 7));
      fin.render(null, t);
    } };
  },
};
