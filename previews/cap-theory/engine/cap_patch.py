import re, pathlib
p = pathlib.Path(__file__).with_name('puppet.js'); s = p.read_text(encoding='utf8')
def R(a, b, n=1):
    global s
    assert a in s, a[:80]; s = s.replace(a, b, n)

# 1. gloves: hands use S.glove when set
R("hand(ctx, S.skin, pose.h[j]); ctx.restore();", "hand(ctx, S.glove || S.skin, pose.h[j]); ctx.restore();")
# 2. wings behind everything (Sam)
R("  if (S.cape && !st.back) capeBack(ctx, S, SH, bw, t);   // behind everything, legs included",
  "  if (S.wings) wingsBack(ctx, S, SH, bw, t, st);\n  if (S.cape && !st.back) capeBack(ctx, S, SH, bw, t);   // behind everything, legs included")
# 3. cap suit front + no belt drawing conflict: treat 'cap' like suit for legs? keep normal legs (pants colour) but boots coloured
R("  if (!st.back && S.top === 'robe') robeFront(ctx, S, SH, HIP, W0, W1, t);",
  "  if (!st.back && S.top === 'robe') robeFront(ctx, S, SH, HIP, W0, W1, t);\n  if (S.top === 'cap') capFront(ctx, S, SH, HIP, W0, W1, body, !!st.back);")
R("if (!st.back && !['hoodie', 'suit', 'cardigan', 'robe'].includes(S.top)) {", "if (!st.back && !['hoodie', 'suit', 'cardigan', 'robe', 'cap'].includes(S.top)) {")
# 4. shield prop on the left forearm side, in front of the body (after the arms)
R("  // head (pivot at the neck; tilt ±4–6°)", "  if (st.prop === 'shield' && !st.back) starShield(ctx, -W0 * 0.55, SH + 230, 150, t);\n  if (st.prop === 'shieldUp' && !st.back) starShield(ctx, 0, SH + 120, 175, t);\n  if (st.back && (st.prop === 'shield' || st.prop === 'shieldBack')) starShield(ctx, 0, SH + 200, 165, t);\n  // head (pivot at the neck; tilt ±4–6°)")

s += r'''
// ---------- Captain America episode additions (our own flat designs; generic star-on-circle shield, no logos) ----------
export function star5(ctx, x, y, r, rot = 0) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + rot + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); }
export function starShield(ctx, x, y, R, t = 0, tone = 0) {
  ctx.save(); ctx.translate(x, y);
  const rings = [['#c8323c', 1], ['#f2efe6', 0.8], ['#c8323c', 0.6], ['#2f5aa8', 0.4]];
  ctx.fillStyle = 'rgba(20,10,20,.25)'; ctx.beginPath(); ctx.ellipse(8, 10, R, R, 0, 0, TAU); ctx.fill();
  for (const [c, k] of rings) { const g = ctx.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.05, 0, 0, R * k); g.addColorStop(0, shade(c, 0.14 + tone)); g.addColorStop(1, shade(c, -0.08 + tone)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * k, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#f6f3ea'; star5(ctx, 0, 0, R * 0.36); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.arc(0, 0, R * 0.92, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
  ctx.restore();
}
function capFront(ctx, S, SH, HIP, W0, W1, body, back) {
  ctx.save(); ctx.clip(body);
  if (!back) {
    // stripes across the belly (red/white), chest panel
    const y0 = SH + 190, y1 = HIP - 10;
    for (let k = 0, y = y0; y < y1; k++, y += 26) { ctx.fillStyle = k % 2 ? (S.stripeB || '#f2efe6') : (S.stripeA || '#c8323c'); ctx.fillRect(-W1 - 60, y, (W1 + 60) * 2, 26); }
    ctx.fillStyle = 'rgba(20,10,30,.18)'; ctx.fillRect(-W1 - 60, y0 - 6, (W1 + 60) * 2, 6);
    // centre chest star
    ctx.fillStyle = S.starC || '#f2efe6'; star5(ctx, 0, SH + 105, 62); ctx.fill(); ctx.strokeStyle = 'rgba(30,20,40,.25)'; ctx.lineWidth = 4; ctx.stroke();
    // shoulder straps
    if (S.straps) { ctx.fillStyle = S.straps; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 70, SH - 6); ctx.lineTo(d * 102, SH - 6); ctx.lineTo(d * 86, SH + 190); ctx.lineTo(d * 58, SH + 190); ctx.closePath(); ctx.fill(); } }
  } else { ctx.fillStyle = shade(S.coat, -0.08); ctx.fillRect(-W1 - 60, SH + 190, (W1 + 60) * 2, 30); }
  ctx.restore();
  // belt with a buckle
  const bl = P(); bl.roundRect(-W1 - 2, HIP - 12, (W1 + 2) * 2, 30, 6); part(ctx, bl, S.belt || '#6a4428', { dark: 0 }); ctx.fillStyle = S.buckle || '#c8a050'; ctx.beginPath(); ctx.roundRect(-24, HIP - 18, 48, 42, 6); ctx.fill();
}
function wingsBack(ctx, S, SH, bw, t, st) {
  const fl = Math.sin(t * 1.1) * 0.04 + (st.wingSpread || 0);
  for (const d of [-1, 1]) {
    ctx.save(); ctx.translate(d * 60, SH + 40); ctx.scale(d, 1); ctx.rotate(-0.35 - fl);
    for (let i = 0; i < 6; i++) { const f = P(); const L = 520 - i * 50, y = i * 46; f.moveTo(0, y); f.quadraticCurveTo(L * 0.5, y - 40 - i * 4, L, y + 30); f.quadraticCurveTo(L * 0.55, y + 46, 0, y + 50); f.closePath();
      part(ctx, f, i % 2 ? (S.wingB || '#c9ccd4') : (S.wingA || '#e8eaee'), { dark: 0.12, dx: 0, dy: -10 }); if (i === 1 || i === 3) { ctx.save(); ctx.clip(f); ctx.fillStyle = i === 1 ? '#c8323c' : '#2f5aa8'; ctx.fillRect(L * 0.55, y - 80, L, 200); ctx.restore(); } }
    ctx.restore();
  }
}
const CAPBASE = { top: 'cap', tall: 1.04, broad: 1.12, waist: 0.82, coat: '#2f5aa8', coat2: '#244a8c', pants: '#2f5aa8', boots: '#c8323c', glove: '#c8323c', trim: '#c8323c', belt: '#6a4428', buckle: '#c8a050', hat: 'none', beard: 'none', eye: '#3a5a8a', armW: 1.1, legW: 1.06 };
CAST.steve = { ...CAPBASE, skin: '#ecc19c', hair: '#e8c66a', hairHi: '#f6dc90', hairStyle: 'swept', brows: '#b08a40', straps: '#8a5a36' };
CAST.steveBeard = { ...CAST.steve, coat: '#3a4a66', coat2: '#2c3a52', pants: '#3a4a66', starC: '#c9ccd4', stripeA: '#3a4a66', stripeB: '#4a5a76', beard: 'short', beardC: '#b08a40', beardHi: '#d0aa60', glove: '#5a4a3a', boots: '#3a2e26' };
CAST.steveOld = { tall: 0.94, broad: 1.0, age: true, top: 'jacket', skin: '#e8bc98', coat: '#5a6a80', coat2: '#46546a', vest: '#f2efe6', shirt: '#f2efe6', tie: '#2f5aa8', pants: '#5a6a80', boots: '#2a2420', belt: '#2a2420', buckle: '#9aa0aa', trim: '#5a6a80', hair: '#d8d6d2', hairHi: '#f2f0ec', hairStyle: 'swept', hat: 'none', beard: 'none', brows: '#c8c6c2', eye: '#3a5a8a' };
CAST.steve1940 = { tall: 0.9, broad: 0.78, armW: 0.82, legW: 0.85, top: 'jacket', skin: '#ecc19c', coat: '#7a6a52', coat2: '#5e5040', vest: '#e8dcc0', shirt: '#f2efe6', tie: '#3a4a6a', pants: '#5a5a4a', boots: '#2a2018', belt: '#3a2a1e', buckle: '#b89a60', trim: '#7a6a52', hair: '#e8c66a', hairHi: '#f6dc90', hairStyle: 'swept', hat: 'none', beard: 'none', brows: '#b08a40', eye: '#3a5a8a' };
CAST.sam = { ...CAPBASE, coat: '#f2efe6', coat2: '#d8d4cc', pants: '#2f5aa8', starC: '#2f5aa8', stripeA: '#c8323c', stripeB: '#2f5aa8', skin: '#8a5a3c', hair: '#1a1412', hairHi: '#2e2622', hairStyle: 'buzz', brows: '#141010', eye: '#2a1a10', wings: true, straps: '#2f5aa8' };
CAST.samCasual = { tall: 1.02, broad: 1.06, top: 'jacket', skin: '#8a5a3c', coat: '#4a5a3a', coat2: '#3a482c', vest: '#2a2a32', shirt: '#e8e6e0', pants: '#3a3a44', boots: '#2a2420', belt: '#2a2420', buckle: '#9aa0aa', trim: '#4a5a3a', hair: '#1a1412', hairHi: '#2e2622', hairStyle: 'buzz', hat: 'none', beard: 'stubble', beardC: '#1a1412', brows: '#141010', eye: '#2a1a10' };
CAST.bucky = { tall: 1.0, broad: 1.06, top: 'jacket', skin: '#e2b08c', coat: '#2a2c34', coat2: '#1e2026', vest: '#3a3c44', shirt: '#4a4c54', pants: '#2a2c34', boots: '#1a1a1e', belt: '#1a1a1e', buckle: '#8a8e96', trim: '#2a2c34', hair: '#3a2a22', hairHi: '#5a4234', hairStyle: 'long', hat: 'none', beard: 'stubble', beardC: '#3a2a22', brows: '#2a1e18', eye: '#4a6a8a', glove: '#9aa2ae' };
CAST.peggy = { tall: 0.95, broad: 0.9, top: 'jacket', skin: '#f0c6a4', coat: '#5a6a4a', coat2: '#46543a', vest: '#e8dcc0', shirt: '#f2efe6', tie: '#3a4a3a', pants: '#5a6a4a', boots: '#2a2018', belt: '#3a2a1e', buckle: '#b89a60', trim: '#5a6a4a', hair: '#6a3e22', hairHi: '#8a5434', hairStyle: 'bob', hat: 'none', beard: 'none', brows: '#4a2a18', eye: '#4a3020', necklace: false };
CAST.tony = { tall: 0.97, broad: 1.0, top: 'jacket', skin: '#e2ac84', coat: '#2a2a32', coat2: '#1e1e26', vest: '#8a2a30', shirt: '#8a2a30', pants: '#2a2a32', boots: '#16161c', belt: '#16161c', buckle: '#9aa0aa', trim: '#2a2a32', hair: '#2a1e18', hairHi: '#4a362c', hairStyle: 'swept', hat: 'none', beard: 'goatee', beardC: '#2a1e18', brows: '#2a1e18', eye: '#4a3020' };
CAST.walker = { ...CAPBASE, coat: '#2a4a8a', coat2: '#1e3868', starC: '#c9ccd4', stripeA: '#c8323c', stripeB: '#e8e4dc', skin: '#ecc19c', hair: '#7a5a38', hairHi: '#9a7a50', hairStyle: 'buzz', brows: '#6a4a2a', eye: '#4a6a8a', straps: '#5a4030', glove: '#5a4030', boots: '#3a2e26' };
CAST.isaiah = { tall: 0.95, broad: 1.08, age: true, top: 'cardigan', skin: '#6e4630', coat: '#7a6a5a', coat2: '#5e5044', shirt: '#e8e0d0', pants: '#4a4a52', boots: '#2a2420', hair: '#c8c4c0', hairHi: '#e8e6e2', hairStyle: 'buzz', hat: 'none', beard: 'short', beardC: '#c8c4c0', beardHi: '#e8e6e2', brows: '#a8a4a0', eye: '#2a1a10', trim: '#7a6a5a' };
CAST.fan = (v) => ({ tall: [0.96, 1.02, 0.92][v % 3], broad: 1, top: 'hoodie', skin: ['#f0c29c', '#9a6440', '#e2a47a', '#6e4630'][v % 4], coat: ['#c8323c', '#2f5aa8', '#4a8a5a', '#d8a040'][v % 4], coat2: '#3a3a4a', shirt: '#e8e6e0', pants: '#3e4a66', boots: '#2a2a32', sneakers: '#f2efe6', hair: ['#5a3a1e', '#1a1612', '#a0602c', '#2a221c'][v % 4], hairHi: '#6a5040', hairStyle: ['swoop', 'buzz', 'curly', 'bob'][v % 4], hat: 'none', beard: 'none', brows: '#3a2414', eye: '#3a2414', trim: '#e8e0c8' });
CAST.critic = { tall: 1.0, broad: 1.06, top: 'jacket', skin: '#e2ac84', coat: '#3a3a4a', coat2: '#2a2a36', vest: '#e8e6e0', shirt: '#e8e6e0', tie: '#8a2a30', pants: '#2a2a36', boots: '#16161c', belt: '#16161c', buckle: '#9aa0aa', trim: '#3a3a4a', hair: '#3a2a22', hairHi: '#5a4234', hairStyle: 'swept', hat: 'none', beard: 'none', brows: '#2a1e18', eye: '#3a2a1a', glasses: '#2a2a32' };
'''
p.write_text(s, encoding='utf8'); print('ok')
