// player.js — maps a global frame index to (shot, local time, camera, caption) and draws it.
'use strict';
(async () => {
  try {
    const recipe = await (await fetch(new URLSearchParams(location.search).get('recipe') || 'shots.json')).json();
    await document.fonts.load('120px Luckiest');
    makeTextures();
    const ctx = document.getElementById('c').getContext('2d');
    let acc = 0; const shots = recipe.shots.map(s => { const o = { ...s, f0: acc, nf: Math.round(s.dur * FPS) }; acc += o.nf; return o; });
    window.TOTAL_FRAMES = acc; window.SHOTS = shots.map(s => ({ scene: s.scene, f0: s.f0, nf: s.nf }));
    window.renderFrame = (f) => {
      const s = shots.find(s => f >= s.f0 && f < s.f0 + s.nf) || shots[shots.length - 1];
      const lf = f - s.f0, t = lf / FPS, u = lf / Math.max(1, s.nf - 1);
      const e = s.cam.ease === 'linear' ? u : ease(u);
      const cam = { x: lerp(s.cam.from.x, s.cam.to.x, e), y: lerp(s.cam.from.y, s.cam.to.y, e), z: lerp(s.cam.from.z, s.cam.to.z, e), rot: 0 };
      const sc = SCENES[s.scene]; BOIL.k = Math.floor(f / 3);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      sc.draw(ctx, t, cam, f);
      post(ctx, f, sc.grade);
      let cap = null, age = 0; for (const [ct, txt] of s.captions) if (t >= ct) { cap = txt; age = Math.round((t - ct) * FPS); }
      caption(ctx, cap, age);
      if (lf < 3) { ctx.fillStyle = `rgba(0,0,0,${[0.55, 0.25, 0.08][lf]})`; ctx.fillRect(0, 0, W, H); } // soft cut
      ctx.restore();
    };
    for (const s of shots) { const sc = SCENES[s.scene]; if (sc && sc.warm) sc.warm(); }
    window.READY = true;
  } catch (e) { window.BOOT_ERROR = String(e && e.stack || e); }
})();
