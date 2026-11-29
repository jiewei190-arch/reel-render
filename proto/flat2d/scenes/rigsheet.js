// Rig sheet: 4 characters x 3 expressions, same rig code as the clip.
'use strict';
SCENES.rigsheet = {
  grade: { warm: '#ffb070', warmA: 0.15, vig: 0.25, vigc: '60,40,40', grain: 0.05, paper: 0.4 },
  draw(ctx, t) {
    ctx.fillStyle = '#efe3cc'; ctx.fillRect(0, 0, W, H);
    const rows = [['walt', ['warm', 'neutral', 'scared']], ['hank', ['angry', 'neutral', 'shock']], ['ruth', ['scared', 'crying', 'warm']], ['benny', ['warm', 'shock', 'crying']]];
    BOIL.amt = 2;
    rows.forEach(([name, exprs], r) => exprs.forEach((e, c) => {
      const C = CHARS[name](); const E = { ...EXPR[e] };
      drawHead(ctx, C, E, t, 180 + c * 360, 230 + r * 470, 0.78);
      ctx.fillStyle = '#5a3a2a'; ctx.font = '30px Luckiest'; ctx.textAlign = 'center'; ctx.fillText(`${name} · ${e}`, 180 + c * 360, 450 + r * 470);
    }));
    BOIL.amt = 0;
  },
};
