// plain G-buffer colour (debug / reference)
export default { id: '0-base', name: 'Base', fps: 24,
  setup(c) { const p = c.fsq(`void main(){ gl_FragColor = vec4(texture2D(tColor, vUv).rgb, 1.); }`); return { render(t) { c.gbuffer(t); p.render(null, t); } }; } };
