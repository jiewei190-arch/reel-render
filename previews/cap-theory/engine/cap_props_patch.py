# one-shot patch: extra hand props for the Captain America episode (st.prop = card | baby | bundle | phone | hammer | briefcase)
import pathlib
p = pathlib.Path(__file__).with_name('puppet.js'); s = p.read_text(encoding='utf8')
anchor = "  if (st.back && (st.prop === 'shield' || st.prop === 'shieldBack')) starShield(ctx, 0, SH + 200, 165, t);\n"
assert anchor in s and 'capProps(' not in s
s = s.replace(anchor, anchor + "  if (st.prop && !st.back) capProps(ctx, st, SH, W0, t);\n")
s += r'''
// ---- Captain America episode hand props (our own generic designs) ----
function capProps(ctx, st, SH, W0, t) {
  const k = st.prop;
  if (k === 'card') { ctx.save(); ctx.translate(70, SH + 150); ctx.rotate(-0.06); const c = P(); c.roundRect(-150, -100, 300, 200, 12); part(ctx, c, '#fbf0d8', { dark: 0.08 });
    ctx.fillStyle = '#c8322e'; ctx.fillRect(-150, -100, 300, 22); const tx = st.cardText || ''; ctx.fillStyle = '#3a1a12'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let fs = 64; ctx.font = `${fs}px Lilita`; while (ctx.measureText(tx).width > 270 && fs > 26) { fs -= 4; ctx.font = `${fs}px Lilita`; } ctx.fillText(tx, 0, 14); ctx.restore(); }
  if (k === 'baby') { ctx.save(); ctx.translate(-10, SH + 200); ctx.rotate(-0.35); const b = P(); b.ellipse(0, 0, 135, 80, 0, 0, TAU); part(ctx, b, '#d8e6f2', { dark: 0.12 });
    line(ctx, 'rgba(60,80,110,.35)', 6, [[-80, -30], [40, 50]]); const f = P(); f.ellipse(-82, -8, 42, 40, 0, 0, TAU); part(ctx, f, '#f2c8a8', { dark: 0.1 });
    ctx.fillStyle = '#3a2a22'; for (const x of [-96, -70]) { ctx.beginPath(); ctx.arc(x, -12, 4.5, 0, TAU); ctx.fill(); } ctx.restore(); }
  if (k === 'bundle') { ctx.save(); ctx.translate(0, SH + 330); const b = P(); b.ellipse(0, 0, 165, 150, 0, 0, TAU); part(ctx, b, '#c8b48e', { dark: 0.16 });
    for (const a of [-0.6, 0.2, 0.9]) line(ctx, 'rgba(90,64,36,.4)', 6, [[Math.cos(a) * 40 - 120, Math.sin(a) * 40 - 60], [Math.cos(a) * 60 + 100, Math.sin(a) * 50 + 70]]);
    line(ctx, '#7a5432', 10, [[-150, -40], [150, 40]]); ctx.restore(); }
  if (k === 'phone') { ctx.save(); ctx.translate(140, SH + 40); ctx.rotate(0.12); const ph = P(); ph.roundRect(-40, -70, 80, 140, 12); part(ctx, ph, '#2a2a32', { dark: 0 }); ctx.fillStyle = '#9ad0ff'; ctx.fillRect(-32, -60, 64, 118); ctx.restore(); }
  if (k === 'hammer') { ctx.save(); ctx.translate(150, SH - 380); ctx.rotate(0.1); ctx.fillStyle = 'rgba(160,210,255,.35)'; ctx.beginPath(); ctx.arc(0, -60, 170 + 12 * Math.sin(t * 20), 0, TAU); ctx.fill();
    const hd = P(); hd.roundRect(-95, -130, 190, 105, 14); part(ctx, hd, '#9aa4b2', { dark: 0.2 }); const hn = P(); hn.roundRect(-16, -26, 32, 200, 10); part(ctx, hn, '#6a4428', { dark: 0.15 });
    ctx.strokeStyle = '#e8f4ff'; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { const a = t * 7 + i * 2.1; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 110, -70 + Math.sin(a) * 90); ctx.lineTo(Math.cos(a + 0.4) * 170, -70 + Math.sin(a + 0.4) * 140); ctx.lineTo(Math.cos(a + 0.2) * 220, -70 + Math.sin(a + 0.7) * 180); ctx.stroke(); } ctx.restore(); }
  if (k === 'briefcase') { ctx.save(); ctx.translate(-W0 - 40, SH + 470); ctx.fillStyle = 'rgba(160,210,255,.3)'; ctx.beginPath(); ctx.arc(0, 0, 150, 0, TAU); ctx.fill(); const bc = P(); bc.roundRect(-110, -70, 220, 150, 14); part(ctx, bc, '#c9ccd4', { dark: 0.18 });
    line(ctx, '#7a808a', 10, [[-40, -70], [-40, -100], [40, -100], [40, -70]]); ctx.fillStyle = '#7ad0ff'; ctx.fillRect(-80, -20, 160, 14); ctx.restore(); }
}
'''
p.write_text(s, encoding='utf8'); print('ok')
