// Episode 1 · CH3 "The guy in the chair" — section shot file (ids = episode1/shotlist.md ch3-001…044, + the tl.json cut-ins).
// Same contract as engine/shots.js / engine/ep1/coldopen.js. Graphic inserts (chapter card, heist board, HUD panels, padlock, phone,
// split screen, counter) are "graphic cards": a card whose spec has paint(ctx, st, W, H) instead of a puppet (Card.draw is extended below,
// for this module only). Layouts switch to a portrait variant in the 9:16 cut so nothing is cropped.
import { poseAt, POSES, CAST, at, drawPuppet } from '../puppet.js';
import { Card } from '../world.js';
import { SHOTS as P, C, card, life, tilt, REG, U } from '../shots.js';
export { REG, U } from '../shots.js';

const V = typeof location !== 'undefined' && new URLSearchParams(location.search).has('vertical');
const PE = CAST.peter, NE = CAST.ned, ND = CAST.nedDesk, SP = CAST.spidey, HA = CAST.happy;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pop = k => { k = clamp(k); return 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2); };   // ease-out with overshoot
const sm = k => { k = clamp(k); return k * k * (3 - 2 * k); };

// ---------- graphic cards ----------
if (!Card.prototype.__ch3Paint) {
  const d0 = Card.prototype.draw;
  Card.prototype.draw = function (st) {
    if (!this.spec.paint) return d0.call(this, st);
    const c = this.cv.getContext('2d'), [x0, y0, x1, y1] = this.region; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height);
    c.setTransform(this.res, 0, 0, this.res, -x0 * this.res, -y0 * this.res); c.translate(x0, y0);   // paint space: (0,0) top-left .. (W,H)
    c.save(); this.spec.paint(c, st, x1 - x0, y1 - y0); c.restore(); this.tex.needsUpdate = true;
  };
  Card.prototype.__ch3Paint = true;
}
// a graphic spec + its region (W×H local units; U m per unit; bottom edge sits at the card's y)
const G = (name, W, H, paint) => { REG['g_' + name] = [-W / 2, -H, W / 2, 0]; return { spec: { paint }, reg: 'g_' + name }; };
const gcard = (g, key, x, z, res, st, extra = {}) => card(g.spec, key, x, z, g.reg, res, st, extra);

// palette (our tag style)
const CREAM = '#fbf0d8', LIP = '#e8d6b0', INK = '#3a1a12', RED = '#c8322e', BLUE = '#3f7fb8', YEL = '#f2c14e', HOLO = '#7ad8ff';
const font = (c, px) => { c.font = `${px}px Lilita`; };
function tag(c, x, y, w, h, rot = -0.03) {   // cream rounded tag with a red rivet; origin at its centre
  c.save(); c.translate(x, y); c.rotate(rot); c.shadowColor = 'rgba(20,8,4,.45)'; c.shadowBlur = 22; c.shadowOffsetY = 10;
  c.fillStyle = CREAM; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h * 0.26); c.fill(); c.shadowColor = 'transparent';
  c.fillStyle = LIP; c.beginPath(); c.roundRect(-w / 2, h / 2 - h * 0.13, w, h * 0.13, [0, 0, h * 0.26, h * 0.26]); c.fill();
  const rh = V ? Math.min(h, 260) : h; c.fillStyle = RED; c.beginPath(); c.arc(-w / 2 + rh * 0.3, V ? -h / 2 + rh * 0.3 : -h * 0.02, rh * 0.085, 0, 7); c.fill(); c.restore();
}
function text(c, s, x, y, px, col = INK, align = 'center') { font(c, px); c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function glowText(c, s, x, y, px, col = HOLO, align = 'center') { c.save(); c.shadowColor = col; c.shadowBlur = px * 0.5; text(c, s, x, y, px, col, align); c.restore(); }
function holoPanel(c, x, y, w, h, a = 1) {
  c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(30,90,140,.45)'; c.strokeStyle = HOLO; c.lineWidth = 8; c.shadowColor = HOLO; c.shadowBlur = 30;
  c.beginPath(); c.roundRect(x, y, w, h, 26); c.fill(); c.stroke(); c.shadowBlur = 0; c.globalAlpha = a * 0.25; c.strokeStyle = HOLO; c.lineWidth = 2;
  for (let yy = y + 14; yy < y + h; yy += 14) { c.beginPath(); c.moveTo(x + 10, yy); c.lineTo(x + w - 10, yy); c.stroke(); } c.restore();
}
function padlock(c, cx, cy, s, open = 0, col = HOLO) {   // holographic padlock, shackle lifts with open (0..1)
  c.save(); c.translate(cx, cy); c.scale(s, s); c.shadowColor = col; c.shadowBlur = 40; c.strokeStyle = col; c.lineWidth = 34; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-90, -40 - open * 70); c.lineTo(-90, -130 - open * 70); c.arc(0, -130 - open * 70, 90, Math.PI, 0); c.lineTo(90, -40 - open * 70 + (open > 0 ? 40 : 0)); c.stroke();
  c.fillStyle = 'rgba(122,216,255,.35)'; c.lineWidth = 14; c.beginPath(); c.roundRect(-150, -60, 300, 240, 40); c.fill(); c.stroke();
  c.fillStyle = col; c.beginPath(); c.arc(0, 40, 30, 0, 7); c.fill(); c.fillRect(-12, 40, 24, 70); c.restore();
}

// ---- 001 chapter card ----
const gTitle = V ? G('title', 760, 520, (c, st, W, H) => { const k = pop(st.t / 0.35); c.translate(W / 2, H / 2); c.scale(k, k); tag(c, 0, 0, W - 60, H - 70);
    text(c, '3', -W / 2 + 120, -95, 150, RED); text(c, 'the guy', 30, -95, 120); text(c, 'in the chair', 0, 60, 120); })
  : G('title', 1700, 360, (c, st, W, H) => { const k = pop(st.t / 0.35); c.translate(W / 2, H / 2); c.scale(k, k); tag(c, 0, 0, W - 80, H - 90);
    text(c, '3 ·', -W / 2 + 230, -6, 150, RED); text(c, 'the guy in the chair', 90, -6, 150); });
const gChair = G('chair', 620, 1300, (c, st, W, H) => {   // generic rolling desk chair (backrest, seat, gas lift, star base)
  c.translate(W / 2, H); const blue = '#3f6a8a', dk = '#2a2a34';
  c.fillStyle = dk; for (const d of [-1, 1]) { c.fillRect(d * 40 - 10 - (d > 0 ? 0 : 0), -640, 20, 0); }
  c.fillStyle = blue; c.beginPath(); c.roundRect(-190, -1180, 380, 470, 70); c.fill(); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.roundRect(-190, -1180, 60, 470, [70, 0, 0, 70]); c.fill();
  c.fillStyle = dk; c.fillRect(-25, -720, 50, 90); c.fillStyle = blue; c.beginPath(); c.roundRect(-240, -660, 480, 90, 40); c.fill();
  c.fillStyle = '#8a8a92'; c.fillRect(-18, -570, 36, 420); c.fillStyle = dk; c.beginPath(); c.moveTo(-260, -110); c.lineTo(260, -110); c.lineTo(30, -170); c.lineTo(-30, -170); c.closePath(); c.fill();
  for (const x of [-250, 0, 250]) { c.beginPath(); c.arc(x, -60, 48, 0, 7); c.fill(); }
});
// ---- 002 heist board ----
const heistPaint = (c, st, W, H) => {
  c.fillStyle = '#2a4a7a'; c.beginPath(); c.roundRect(0, 0, W, H, 30); c.fill();
  c.strokeStyle = 'rgba(200,225,255,.18)'; c.lineWidth = 2; for (let x = 20; x < W; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 20; y < H; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.strokeStyle = '#e8f2ff'; c.lineWidth = 9; const s = Math.min(W / 1600, 1), ox = W * 0.08, oy = H * 0.12, bw = W * 0.84, bh = H * 0.6;   // generic building plan
  c.strokeRect(ox, oy, bw, bh); for (const f of [0.33, 0.62]) { c.beginPath(); c.moveTo(ox + bw * f, oy); c.lineTo(ox + bw * f, oy + bh * 0.45); c.moveTo(ox + bw * f, oy + bh * 0.62); c.lineTo(ox + bw * f, oy + bh); c.stroke(); }
  c.beginPath(); c.moveTo(ox, oy + bh * 0.5); c.lineTo(ox + bw * 0.25, oy + bh * 0.5); c.moveTo(ox + bw * 0.7, oy + bh * 0.4); c.lineTo(ox + bw, oy + bh * 0.4); c.stroke();
  c.lineWidth = 4; for (const [fx, fy] of [[0.33, 0.45], [0.62, 0.45]]) { c.beginPath(); c.arc(ox + bw * fx, oy + bh * fy, bh * 0.17, -Math.PI / 2, 0); c.stroke(); }
  // pins + red string
  const pins = [[ox + bw * 0.12, oy + bh * 0.2], [ox + bw * 0.48, oy + bh * 0.8], [ox + bw * 0.86, oy + bh * 0.22], [W * 0.5, V ? H * 0.5 - 70 : H * 0.8 - 110]];
  c.strokeStyle = '#e83a3a'; c.lineWidth = 7; c.beginPath(); pins.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
  for (const [x, y] of pins) { c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(x, y, 16, 0, 7); c.fill(); }
  // photos (generic shapes) + the sticky note
  for (const [x, y, r] of [[ox + bw * 0.12, oy + bh * 0.2, -0.08], [ox + bw * 0.86, oy + bh * 0.22, 0.07]]) { c.save(); c.translate(x, y + 70); c.rotate(r); c.fillStyle = '#f2efe6'; c.fillRect(-70, -40, 140, 110); c.fillStyle = '#8aa0b8'; c.fillRect(-55, -28, 110, 80); c.fillStyle = '#3a4a5a'; c.beginPath(); c.arc(0, 10, 20, 0, 7); c.fill(); c.fillRect(-30, 30, 60, 22); c.restore(); }
  const nk = pop((st.t - 0.5) / 0.35); if (nk > 0) { c.save(); c.translate(W * 0.5, V ? H * 0.5 : H * 0.8 - 40); c.rotate(0.05); c.scale(nk, nk); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 16; c.fillStyle = '#ffe36a'; c.fillRect(-(V ? 250 : 320), -80, V ? 500 : 640, 160); c.shadowBlur = 0;
    text(c, 'the guy in the chair', 0, 0, V ? 50 : 66, INK); c.fillStyle = '#e83a3a'; c.beginPath(); c.arc(0, -70, 16, 0, 7); c.fill(); c.restore(); }
};
const gHeist = V ? G('heist', 560, 940, heistPaint) : G('heist', 1640, 920, heistPaint);
// ---- 004 monitor map (on Ned's desk monitor) ----
const mapPaint = (c, st, W, H) => {
  c.fillStyle = '#0e2a3a'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(106,212,154,.25)'; c.lineWidth = 2; for (let x = 0; x < W; x += 30) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.strokeStyle = '#6ad49a'; c.lineWidth = 8; const ox = W * 0.1, oy = H * 0.15, bw = W * 0.8, bh = H * 0.7; c.strokeRect(ox, oy, bw, bh);
  c.beginPath(); c.moveTo(ox + bw * 0.4, oy); c.lineTo(ox + bw * 0.4, oy + bh * 0.4); c.moveTo(ox + bw * 0.4, oy + bh * 0.6); c.lineTo(ox + bw * 0.4, oy + bh); c.moveTo(ox + bw * 0.4, oy + bh * 0.55); c.lineTo(ox + bw, oy + bh * 0.55); c.stroke();
  const on = Math.floor(st.t * 3) % 2 === 0; c.fillStyle = on ? '#ffd24a' : 'rgba(255,210,74,.3)'; c.shadowColor = '#ffd24a'; c.shadowBlur = on ? 30 : 0; c.beginPath(); c.roundRect(ox + bw * 0.4 - 18, oy + bh * 0.42, 36, bh * 0.16, 6); c.fill(); c.shadowBlur = 0;
  c.fillStyle = '#e8463a'; c.beginPath(); const px = ox + bw * (0.15 + 0.2 * sm(st.t / 2)), py = oy + bh * 0.75; c.arc(px, py, 18, 0, 7); c.fill();
  c.setLineDash([16, 12]); c.strokeStyle = 'rgba(255,210,74,.8)'; c.lineWidth = 5; c.beginPath(); c.moveTo(px, py); c.lineTo(ox + bw * 0.4, oy + bh * 0.5); c.stroke(); c.setLineDash([]);
  text(c, 'door 2', ox + bw * 0.4 + 30, oy + bh * 0.36, 44, '#ffd24a', 'left');
};
const gMap = G('map', 1600, 900, mapPaint), gMapV = G('mapv', 900, 900, mapPaint);
// ---- 007 phone (Happy) ----
const gPhoneSmall = G('phs', 120, 220, (c, st) => { const bz = Math.sin(st.t * 60) * (st.t < 1.2 ? 4 : 0); c.translate(60 + bz, 110); c.fillStyle = '#1e1e24'; c.beginPath(); c.roundRect(-50, -100, 100, 200, 18); c.fill(); c.fillStyle = st.t < 1.2 ? '#9ad0ff' : '#2a3a5a'; c.fillRect(-40, -82, 80, 160); });
// ---- 009 texting wall ----
const phonePaint = (c, st, W, H) => {
  c.translate(W / 2, H / 2); c.fillStyle = '#1e1e24'; c.beginPath(); c.roundRect(-300, -H / 2 + 20, 600, H - 40, 70); c.fill(); c.fillStyle = '#eef0f4'; c.beginPath(); c.roundRect(-270, -H / 2 + 70, 540, H - 140, 30); c.fill();
  c.save(); c.beginPath(); c.rect(-270, -H / 2 + 70, 540, H - 140); c.clip();
  const msgs = ['hey!', 'mission update??', 'saw a guy steal an atm', 'stopped him 👍', 'any big missions?', 'hello?', 'helloooo', 'ok talk later'];
  const n = Math.min(msgs.length, 2 + Math.floor(st.t * 3.2)), lh = 120, base = H / 2 - 100 - n * lh;
  for (let i = 0; i < n; i++) { const y = Math.max(-H / 2 + 90, base) + i * lh + Math.min(0, H / 2 - 100 - n * lh - (-H / 2 + 90)); font(c, 46); const w = Math.min(470, c.measureText(msgs[i]).width + 60);
    c.fillStyle = '#3f7fb8'; c.beginPath(); c.roundRect(240 - w, y, w, 84, 30); c.fill(); text(c, msgs[i], 240 - w / 2, y + 42, 46, '#fff'); text(c, 'read', 240, y + 102, 26, '#8a8a96', 'right'); }
  c.restore(); c.fillStyle = '#2a2a32'; c.beginPath(); c.roundRect(-70, -H / 2 + 36, 140, 20, 10); c.fill();
};
const gPhone = G('phone', 700, 1300, phonePaint);
// ---- 011 gift box ----
const gGift = G('gift', 560, 520, (c, st, W, H) => {
  c.translate(W / 2, H); c.fillStyle = '#d8463a'; c.fillRect(-230, -330, 460, 330); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-230, -330, 80, 330); c.fillStyle = '#e8574a'; c.fillRect(-250, -380, 500, 70);
  c.fillStyle = YEL; c.fillRect(-30, -380, 60, 380); c.fillRect(-250, -360, 500, 40);
  for (const d of [-1, 1]) { c.save(); c.translate(0, -390); c.rotate(d * 0.5); c.beginPath(); c.ellipse(d * 70, -30, 80, 44, 0, 0, 7); c.fill(); c.restore(); }
  c.save(); c.translate(130, -170); c.rotate(-0.1); c.fillStyle = CREAM; c.beginPath(); c.roundRect(-70, -60, 140, 120, 20); c.fill(); text(c, 'S', 0, 4, 90, RED); c.restore();
});
// ---- 012 / 015 holographic padlock ----
const gLock = G('lock', 900, 900, (c, st, W, H) => { const k = pop(st.t / 0.4); if (k <= 0) return; c.globalAlpha = 0.85 + 0.15 * Math.sin(st.t * 8); padlock(c, W / 2, H / 2 + 40, 1.6 * k);
  if (st.t > 0.4) { c.globalAlpha = clamp((st.t - 0.4) / 0.3); glowText(c, 'locked', W / 2, H - 80, 90); } });
const gShatter = G('shatter', 900, 900, (c, st, W, H) => { const t = st.t, br = 0.7;
  if (t < br) { c.globalAlpha = 0.9; padlock(c, W / 2, H / 2 + 40, 1.4, sm((t - 0.3) / 0.35) * 0.3); if (t > 0.45) { c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.beginPath(); c.moveTo(W / 2 - 80, H / 2 - 20); c.lineTo(W / 2 + 10, H / 2 + 60); c.lineTo(W / 2 - 30, H / 2 + 140); c.moveTo(W / 2 + 10, H / 2 + 60); c.lineTo(W / 2 + 120, H / 2 + 20); c.stroke(); } return; }
  const k = t - br; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + Math.sin(i * 7.1), v = 260 + (i * 53 % 170), x = W / 2 + Math.cos(a) * v * k * 1.6, y = H / 2 + 60 + Math.sin(a) * v * k * 1.6 + 200 * k * k;
    c.save(); c.translate(x, y); c.rotate(k * (3 + i % 5)); c.globalAlpha = clamp(1 - k / 1.2); c.fillStyle = i % 3 ? HOLO : '#e8f8ff'; c.shadowColor = HOLO; c.shadowBlur = 20; c.beginPath(); c.moveTo(-30, -20); c.lineTo(34, -6); c.lineTo(-6, 30); c.closePath(); c.fill(); c.restore(); }
  c.globalAlpha = clamp((k - 0.15) / 0.3); glowText(c, 'unlocked', W / 2, H - 90, 100, '#8aff9a'); });
// ---- 013 training wheels panel ----
const gTW = G('tw', 820, 760, (c, st, W, H) => { const k = pop(st.t / 0.35); c.translate(W / 2, H / 2); c.scale(k, k); c.translate(-W / 2, -H / 2); holoPanel(c, 30, 30, W - 60, H - 60, 0.95);
  glowText(c, 'training wheels', W / 2, 140, 74); glowText(c, 'protocol', W / 2, 225, 74); padlock(c, W / 2, 470, 0.55);
  c.strokeStyle = HOLO; c.lineWidth = 6; for (const d of [-1, 1]) { c.beginPath(); c.arc(W / 2 + d * 250, 520, 60, 0, 7); c.stroke(); c.beginPath(); c.moveTo(W / 2 + d * 250, 460); c.lineTo(W / 2 + d * 250, 580); c.moveTo(W / 2 + d * 190, 520); c.lineTo(W / 2 + d * 310, 520); c.stroke(); } });
// ---- 017 / 018 mask + Karen's voice ----
const lens = (c, d, k, t) => {   // waveform inside the mask lenses (lens centres measured on the spidey face card)
  c.save(); c.translate(d * 66, -768); c.globalAlpha = k; c.shadowColor = HOLO; c.shadowBlur = 24; c.fillStyle = HOLO;
  for (let i = -3; i <= 3; i++) { const h = (14 + 34 * Math.abs(Math.sin(t * 9 + i * 1.3 + d))) * (1 - Math.abs(i) / 5); c.beginPath(); c.roundRect(i * 11 - 4, -h / 2, 8, h, 4); c.fill(); } c.restore(); };
const MASK = { paint: null };
const gMask = { spec: { paint: (c, st, W, H) => { c.translate(380, 1260); drawPuppet(c, SP, { ...st, pose: POSES.rest }); const k = clamp((st.t - (st.waveFrom ?? 0.4)) / 0.3); if (k > 0) { lens(c, -1, k, st.t); lens(c, 1, k, st.t); } } }, reg: 'face' };
// ---- 019 web menu ----
const WEBS = ['web shooter', 'taser web', 'web grenade', 'ricochet web', 'split web', 'web wings', 'rapid fire', 'web net', 'zip line', 'splash web', 'web bomb', 'tracer web', 'web glue', 'spin web', 'web whip'];
const menuPaint = (c, st, W, H) => { holoPanel(c, 20, 20, W - 40, H - 40, 0.95); glowText(c, 'web combinations: 576', W / 2, 95, V ? 52 : 64);
  c.save(); c.beginPath(); c.rect(40, 150, W - 80, H - 200); c.clip(); const sp = 140 * st.t * st.t + 80 * st.t, rows = V ? 1 : 2, colW = (W - 80) / rows;
  for (let i = 0; i < 60; i++) { const r = i % rows, row = Math.floor(i / rows), y = 200 + row * 96 - sp * 4; if (y < 100 || y > H) continue; const x = 40 + r * colW + 30;
    c.globalAlpha = 0.9; c.strokeStyle = HOLO; c.lineWidth = 4; c.beginPath(); c.roundRect(x, y - 38, colW - 60, 76, 18); c.stroke(); text(c, WEBS[i % WEBS.length], x + 30, y, 46, '#e8f8ff', 'left'); text(c, '✓', x + colW - 100, y, 46, '#8aff9a'); }
  c.restore(); };
const gMenu = V ? G('menu', 620, 1000, menuPaint) : G('menu', 1500, 860, menuPaint);
// ---- 022 X-ray belt ----
const xrayPaint = (c, st, W, H) => { c.fillStyle = '#5a6068'; c.beginPath(); c.roundRect(0, 0, W, H, 40); c.fill(); c.fillStyle = '#1a2230'; c.beginPath(); c.roundRect(60, 60, W - 120, H - 220, 24); c.fill();
  c.fillStyle = '#2a2a32'; c.fillRect(0, H - 150, W, 60); for (let x = (st.t * 120) % 60; x < W; x += 60) { c.fillStyle = '#3a3a44'; c.fillRect(x, H - 150, 30, 60); }
  const bx = W * 0.25 + W * 0.25 * sm(st.t / 1.2), by = (H - 160) / 2 + 30, gl = clamp((st.t - 0.9) / 0.4);   // backpack x-ray silhouette (blue-green), its gadget glows purple
  c.fillStyle = 'rgba(120,200,220,.55)'; c.beginPath(); c.roundRect(bx - 150, by - 170, 300, 340, 70); c.fill(); c.strokeStyle = 'rgba(120,200,220,.8)'; c.lineWidth = 16; c.beginPath(); c.arc(bx, by - 170, 70, Math.PI, 0); c.stroke();
  c.fillStyle = 'rgba(40,80,100,.8)'; c.fillRect(bx - 110, by - 60, 220, 50); c.fillRect(bx - 60, by + 40, 120, 70);
  c.save(); c.shadowColor = '#c070ff'; c.shadowBlur = 30 + 60 * gl; c.fillStyle = gl > 0 ? `rgba(200,120,255,${0.5 + 0.5 * gl})` : 'rgba(120,200,220,.7)'; c.beginPath(); c.arc(bx + 20, by + 75, 40 + 10 * gl * Math.sin(st.t * 14), 0, 7); c.fill(); c.restore();
  c.fillStyle = gl > 0.3 ? '#e8463a' : '#6ad49a'; c.beginPath(); c.arc(W - 110, H - 40, 22, 0, 7); c.fill(); text(c, 'scan', 110, H - 40, 50, '#e8e8f0', 'left'); };
const gXray = V ? G('xray', 860, 1000, xrayPaint) : G('xray', 1500, 880, xrayPaint);
// ---- 024 backpack, 029 web splat, 036 sweat ----
const gPack = G('pack', 520, 600, (c, st, W, H) => { c.translate(W / 2, H); c.fillStyle = '#8a5a9a'; c.beginPath(); c.roundRect(-220, -560, 440, 540, 90); c.fill(); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.roundRect(-220, -560, 90, 540, [90, 0, 0, 90]); c.fill();
  c.fillStyle = '#6e4480'; c.beginPath(); c.roundRect(-150, -300, 300, 200, 40); c.fill(); c.strokeStyle = '#f2c14e'; c.lineWidth = 8; c.beginPath(); c.moveTo(-130, -310); c.lineTo(130, -310); c.stroke();
  const gl = 0.6 + 0.4 * Math.sin(st.t * 9); c.save(); c.shadowColor = '#c070ff'; c.shadowBlur = 50 * gl; c.fillStyle = `rgba(214,150,255,${0.5 + 0.4 * gl})`; c.beginPath(); c.roundRect(-150, -300, 300, 200, 40); c.fill(); c.restore(); });
const gSplat = G('splat', 900, 1000, (c, st, W, H) => { const k = sm(st.t / 0.25); c.translate(W / 2, H * 0.55); c.scale(k, k); c.strokeStyle = 'rgba(245,245,250,.95)'; c.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; c.lineWidth = 12; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 430, Math.sin(a) * 470); c.stroke(); }
  c.lineWidth = 8; for (let r = 80; r < 460; r += 75) { c.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, rr = r * (i % 2 ? 0.9 : 1); i ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 1.08) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr * 1.08); } c.stroke(); } });
const gSweat = G('sweat', 800, 700, (c, st, W, H) => { for (const [x, y, ph] of [[150, 160, 0], [640, 120, 0.5], [690, 330, 1.1]]) { const yy = y + ((st.t + ph) % 1.2) * 90; c.fillStyle = '#8ad0ff'; c.globalAlpha = 0.9; c.beginPath(); c.moveTo(x, yy - 40); c.quadraticCurveTo(x + 26, yy, x, yy + 22); c.quadraticCurveTo(x - 26, yy, x, yy - 40); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 6, yy + 4, 6, 0, 7); c.fill(); } });
// ---- 027 split screen ----
const splitPaint = (c, st, W, H) => { const k = pop(st.t / 0.35);
  const panel = (x, y, w, h, col, label) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 34); c.fill(); c.strokeStyle = CREAM; c.lineWidth = 16; c.stroke(); tag(c, x + w / 2, y + 20, Math.min(w * 0.8, 640), 110, -0.02); text(c, label, x + w / 2 + 20, y + 12, 72); };
  c.globalAlpha = clamp(k); if (V) { panel(40, 40, W - 80, H / 2 - 80, '#3a4a7a', 'the guy in the chair'); panel(40, H / 2 + 20, W - 80, H / 2 - 80, '#6a5a4a', 'the guy in the elevator'); }
  else { panel(40, 40, W / 2 - 70, H - 120, '#3a4a7a', 'the chair'); panel(W / 2 + 30, 40, W / 2 - 70, H - 120, '#6a5a4a', 'the elevator'); }
  if (!V) { c.fillStyle = '#d22a36'; c.beginPath(); c.arc(W / 2, H / 2 - 40, 70, 0, 7); c.fill(); text(c, '+', W / 2, H / 2 - 44, 110, CREAM); } };
const gSplit = V ? G('split', 900, 1640, splitPaint) : G('split', 1800, 1000, splitPaint);
const gDoors = G('doors', 700, 900, (c, st, W, H) => { c.fillStyle = '#c8beb4'; c.fillRect(40, 0, W - 80, H); c.fillStyle = '#9a9088'; c.fillRect(W / 2 - 6, 0, 12, H); c.strokeStyle = '#c8a040'; c.lineWidth = 14; c.beginPath(); c.moveTo(40, H * 0.55); c.lineTo(W - 40, H * 0.55); c.stroke(); text(c, '▲ 500 ft', W / 2, 60, 60, '#ff9a3a'); });
// ---- 040 name badge ----
const gBadge = G('badge', 560, 380, (c, st, W, H) => { c.translate(W / 2, H / 2); c.rotate(-0.06); c.fillStyle = '#f6f2ea'; c.beginPath(); c.roundRect(-250, -160, 500, 320, 30); c.fill(); c.fillStyle = '#d22a36'; c.beginPath(); c.roundRect(-250, -160, 500, 100, [30, 30, 0, 0]); c.fill();
  text(c, 'hello, i am', 0, -108, 54, '#fff'); text(c, 'guy in', 0, 0, 74, '#2a2a6a'); text(c, 'the chair', 0, 86, 74, '#2a2a6a'); });
// ---- 041 split light (hallway | rooftop) ----
const gDusk = G('dusk', 1200, 1400, (c, st, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(60,40,140,.80)'); g.addColorStop(1, 'rgba(255,140,90,.55)'); c.fillStyle = g; c.fillRect(W / 2, 0, W / 2, H);
  c.fillStyle = 'rgba(20,14,50,.85)'; for (let i = 0; i < 9; i++) { const x = W / 2 + i * 70, h = 180 + (i * 97 % 260); c.fillRect(x, H * 0.62 - h, 62, h); for (let j = 0; j < 5; j++) if ((i + j) % 2) { c.fillStyle = 'rgba(255,210,120,.8)'; c.fillRect(x + 14, H * 0.62 - h + 20 + j * 34, 12, 14); c.fillStyle = 'rgba(20,14,50,.85)'; } }
  c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(W / 2 - 3, 0, 6, H); });
// Peter | Spidey: one puppet, the left half Peter, the right half the masked hero
const halfSpec = { paint: (c, st, W, H) => { const [x0, y0] = REG[st.reg]; c.translate(-x0, -y0);
  c.save(); c.beginPath(); c.rect(-2000, -2000, 2000 + 4, 4000); c.clip(); drawPuppet(c, PE, st); c.restore();
  c.save(); c.beginPath(); c.rect(4, -2000, 2000, 4000); c.clip(); drawPuppet(c, SP, { ...st, brow: 'neutral' }); c.restore();
  c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(-2, -1300, 6, 1300); } };
// ---- 043 dust fade (Ned dissolves into soft motes) ----
const fadeSpec = (S, from, dur, ghostOnly = false) => ({ paint: (c, st, W, H) => { const [x0, y0] = REG[st.reg]; c.translate(-x0, -y0); const k = clamp((st.t - from) / dur);
  if (!ghostOnly && k < 1) { c.save(); drawPuppet(c, S, st); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { const hx = Math.sin(i * 12.9898) * 43758.5453, hy = Math.sin(i * 78.233) * 12345.678; const fx = (hx - Math.floor(hx)), fy = (hy - Math.floor(hy)); const th = fy * 0.7 + fx * 0.3; if (k > th) { c.beginPath(); c.arc(-420 + fx * 840, -1250 + fy * 1240, 46, 0, 7); c.fill(); } } c.restore(); }
  c.save(); for (let i = 0; i < 140; i++) { const a = Math.sin(i * 3.7) * 0.5 + 0.5, b = Math.sin(i * 9.1) * 0.5 + 0.5, born = from + b * 0.7 * dur, age = (st.t - born); if (age < 0) continue; const x = -300 + a * 600 + Math.sin(age * 2 + i) * 40 + age * 60, y = -1150 + b * 1000 - age * 160;
    c.globalAlpha = clamp(1 - age / 2.4) * 0.85; c.fillStyle = i % 3 ? '#ffe0a8' : '#f2c14e'; c.shadowColor = '#ffd890'; c.shadowBlur = 16; c.beginPath(); c.arc(x, y, 7 + (i % 4) * 3, 0, 7); c.fill(); } c.restore(); } });
// ---- 044 "5 years" counter ----
const counterPaint = (c, st, W, H) => { const k = pop(st.t / 0.35), n = Math.min(5, Math.floor(sm(st.t / 1.4) * 5.999)), sub = st.t * 14 % 1;
  c.translate(W / 2, H / 2); c.scale(k, k); tag(c, 0, 0, W - 80, H - 80, -0.02);
  c.fillStyle = '#2a2a34'; c.beginPath(); c.roundRect(V ? -150 : -390, V ? -360 : -170, 300, 300, 30); c.fill();
  c.save(); c.beginPath(); c.rect(V ? -150 : -390, V ? -360 : -170, 300, 300); c.clip(); const cx = V ? 0 : -240, cy = V ? -210 : -20, roll = n < 5 ? sub : 0;
  text(c, String(n), cx, cy - roll * 300, 260, '#f6f2ea'); if (n < 5) text(c, String(n + 1), cx, cy + 300 - roll * 300, 260, '#f6f2ea'); c.restore();
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(V ? -150 : -390, (V ? -210 : -20) - 3, 300, 6);
  text(c, 'years', V ? 0 : 200, V ? 40 : -20, 210, RED); if (st.later) text(c, 'gone.', V ? 0 : 200, V ? 200 : 150, 110, INK); };
const gCounter = V ? G('counter', 760, 900, counterPaint) : G('counter', 1500, 700, counterPaint);

const gNone = G('none', 10, 10, () => {});
const anchor = (x, z) => gcard(gNone, 'anchor', x, z, 0.1, t => ({ t }), { y: 1.0 });
// 9:16 hook: the player draws the hook at 118 px; shrink it (same font) when a line is wider than the frame
let VT = null; if (V && typeof location !== 'undefined') { try { const bd = new URLSearchParams(location.search).get('build') || 'build'; VT = await (await fetch(`${bd}/vertical.json`)).json(); } catch (e) {} }
let hookPatched = false;
function patchHook() {   // called from camFn (each frame, before the player draws the hook): once the output ctx exists, swap the hook font size
  if (hookPatched || !VT || typeof window === 'undefined' || !window.__internals) return; hookPatched = true;
  const ctx = window.__internals.ctx, HOOKF = '118px Lilita, "Noto Color Emoji"', d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
  d.set.call(ctx, HOOKF); const mw = Math.max(...(VT.hook || ['']).map(l => ctx.measureText(l).width)); const px = Math.min(118, Math.floor(118 * (1080 * 0.9 - 90) / mw));
  Object.defineProperty(ctx, 'font', { configurable: true, get() { return d.get.call(this); }, set(v) { d.set.call(this, v === HOOKF ? `${px}px Lilita, "Noto Color Emoji"` : v); } });
}

// ---------- extra cast (original background designs) ----------
const KID = [
  { ...CAST.mj, coat: '#3f7fb8', coat2: '#2c5a8a', hair: '#7a4e2a', hairHi: '#94643a', skin: '#f0c29c', trim: '#3f7fb8' },
  { ...PE, coat: '#6aa84a', coat2: '#4f8a3a', hair: '#1a1612', hairHi: '#2e2820', skin: '#a06a44', trim: '#6aa84a', sneakers: '#f2efe6' },
  { ...CAST.betty, coat: '#f2c14e', coat2: '#d8a03a', hair: '#2a1a16', hairHi: '#4a3028', headband: '#d8463a', skin: '#d8a078', trim: '#f2c14e' },
  { ...PE, coat: '#8a5a9a', coat2: '#6e4480', hair: '#d8923e', hairHi: '#eaa856', skin: '#f2c6a0', trim: '#8a5a9a', hairStyle: 'swept' },
];
const TEACHER = { tall: 1.02, broad: 1.06, belly: 12, top: 'jacket', skin: '#d8a078', coat: '#7a6a5a', coat2: '#5e5044', vest: '#e8e2d4', shirt: '#eef0f2', tie: '#8a2a2a', pants: '#4a4a52', boots: '#2a1e16', belt: '#2a1e16', buckle: '#9aa0aa', trim: '#7a6a5a', hair: '#8a8a8e', hairHi: '#a8a8ae', hairStyle: 'swept', temples: '#c8c8cc', hat: 'none', beard: 'none', brows: '#5a5a5e', eye: '#2c2016', glasses: '#3a2a22' };
const GOON = { tall: 1.04, broad: 1.12, top: 'hoodie', skin: '#c48e66', coat: '#3a3a44', coat2: '#2a2a32', shirt: '#1e1e24', pants: '#2a2a32', boots: '#1e1e22', sneakers: '#8a8a92', hair: '#1a1612', hairHi: '#2e2820', hairStyle: 'buzz', hat: 'cap', hatC: '#1e1e24', beard: 'stubble', beardC: '#1a1612', brows: '#1a1612', eye: '#2a1a10', trim: '#3a3a44' };

// ---------- per-shot set state (refs reset every frame for the current set, then the shot's own tweak) ----------
const SET = () => (typeof window !== 'undefined' && window.__internals ? window.__internals.sets : null);
function resetRefs(name) { const S = SET(); if (!S) return; const r = S[name] && S[name].refs; if (!r) return;
  if (name === 'monumentElevator') { r.purple.intensity = 0; r.hatchLight.intensity = 0; }
  if (name === 'gym') r.particles.material && (r.particles.material.opacity = 0);
}
const camAt = (cam, k) => { const e = sm(k); return { p: cam.p.map((x, j) => x + (cam.p2[j] - x) * e), l: cam.l.map((x, j) => x + (cam.l2[j] - x) * e), fov: cam.fov }; };

const nedSit = (key, x, z, st, extra = {}) => card(ND, key, x, z, 'seated', 1.0, st, { y: -0.12, ...extra });
const ROOMSET = (t) => ({ ...life(t, 0) });
const bustCam = (x, z, push = 0.07, fov = 34, dx = 0) => C([x + dx, 1.43, z + 1.9], [x, 1.4, z], push, fov);
// graphic-panel framing: panel of height h (m) centred at (x, yc, z), filling ~90% of the frame height
const panelCam = (x, yc, z, h, fov = 40, push = 0.05, pan = 0) => { const d = h * 1.12 / (2 * Math.tan(fov * Math.PI / 360)); return C([x - pan, yc, z + d], [x - pan * 0.5, yc, z], push, fov); };
const PH = (g) => (REG[g.reg][3] - REG[g.reg][1]) * U;   // panel height in metres

const S0 = {
  // ===== the guy in the chair =====
  'ch3-001': { set: 'void', cam: V ? C([0, 1.05, 3.1], [0, 0.95, 0], 0.06, 40) : C([0, 1.5, 3.9], [0, 1.45, 0], 0.06, 40),
    cast: [V ? anchor(0, 0) : gcard(gTitle, 'gTitle', 0, -0.4, 1.1, t => ({ t }), { y: 2.0 }),
      nedSit('nedSeatV', 0, 0.05, t => { const k = sm(t / 0.6); return { ...life(t, 50), x: 0, pose: poseAt(t, [[0, 'handsUp'], [0.7, 'present']]), brow: 'raised', mouth: 'grin', look: [0.3, 0], flip: t < 0.6 && Math.floor(t * 10) % 2 === 1, tilt: tilt(t, 0.03) }; }, { y: -0.12 }),
      gcard(gChair, 'gChair', 0, -0.1, 1.2, t => ({ t }), { y: -0.12, scale: 0.45 })],
    pre: (t, sh) => { if (V) return; const k = sm(t / 0.6); for (const a of sh.cast.slice(1)) a.x = -3.2 * (1 - k); } },
  'ch3-002': { set: 'void', cast: [gcard(gHeist, 'gHeist', 0, 0, V ? 1.6 : 1.15, t => ({ t }), { y: 0.35 })], cam: panelCam(0, 0.35 + PH(gHeist) / 2, 0, PH(gHeist) * (V ? 1.05 : 0.9), 40, 0.06, 0) },
  'ch3-003': { set: 'nedRoom', cam: C([-0.55, 1.3, 0.55], [-1.6, 1.15, -1.2], 0.07, 34),
    cast: [nedSit('nedSeat', -1.6, -1.15, t => ({ ...life(t, 51), pose: poseAt(t, [[0, 'rest'], [0.35, 'finger']]), brow: 'smug', mouth: 'grin', look: [0.7, -0.1], tilt: 0.05 + tilt(t, 0.02) }))] },
  'ch3-004': { set: 'nedRoom', cam: V ? C([-2.2, 1.55, -1.45], [-2.2, 1.55, -2.6], 0.08, 40) : C([-2.15, 1.55, -1.05], [-2.2, 1.55, -2.6], 0.08, 40),
    cast: [gcard(V ? gMapV : gMap, 'gMap', -2.2, -2.55, 1.0, t => ({ t }), { y: 1.2, scale: 0.4 })] },
  'ch3-005': { set: 'peterRoom', cam: C([-1.0, 0.55, 1.6], [-2.6, 1.75, -1.3], 0.06, 44),
    cast: [card(NE, 'ned', -2.7, -1.35, 'full', 0.9, t => ({ ...life(t, 52), pose: poseAt(t, [[0, 'rest'], [0.3, 'handsUp']]), brow: 'raised', mouth: 'grin', look: [0.5, -0.3], tilt: tilt(t, 0.05) }), { y: 0.5 })] },
  'ch3-006': { set: 'nedRoom', fx: 'app', cam: C([-0.4, 1.3, 1.4], [-1.55, 1.05, -1.2], 0.08, 38),
    cast: [nedSit('nedSeat', -1.6, -1.15, t => ({ ...life(t, 53), pose: poseAt(t, [[0, 'handsUp'], [0.7, 'hips']]), brow: 'smug', mouth: 'grin', look: [0.7, 0], flip: t < 0.6 && Math.floor(t * 10) % 2 === 1, tilt: 0.05 }))],
    label: { text: 'guy in the chair', at: 'nedSeat', side: 'right', from: 0.7 } },
  // ===== Happy, the suit, the protocol =====
  'ch3-007': { set: 'peterRoom', cam: C([1.6, 1.5, 2.2], [1.2, 1.2, -1.6], 0.07, 40),
    cast: [card(HA, 'happy', 1.2, -1.6, 'full', 0.9, t => ({ ...life(t, 54), pose: poseAt(t, [[0, 'hold'], [1.3, 'rest']]), brow: at(t, [[0, 'neutral'], [0.9, 'sad']]), mouth: 'flat', look: at(t, [[0, [0, 0.5]], [0.9, [0.4, -0.2]]]), tilt: at(t, [[0, 0], [0.9, -0.06]]) })),
      gcard(gPhoneSmall, 'gPhs', 1.2, -1.45, 1.6, t => ({ t }), { y: 0.98 })],
    pre: (t, sh) => { sh.cast[1].y = t < 1.3 ? 0.98 : 0.98 - 0.6 * sm((t - 1.3) / 0.3); sh.cast[1].x = t < 1.3 ? 1.2 : 1.2 + 0.18 * sm((t - 1.3) / 0.3); },
    label: { text: 'happy hogan', world: [1.2, 1.7, -1.6], side: 'left', from: 0.3 } },
  'ch3-008': { set: 'peterRoom', cam: bustCam(1.2, -1.6, 0.08, 34, 0.15),
    cast: [card(HA, 'happyB', 1.2, -1.6, 'bust', 1.6, t => ({ ...life(t, 55), pose: POSES.rest, brow: 'sad', browAmt: 1.2, mouth: at(t, [[0, 'flat'], [1.0, 'frown']]), look: at(t, [[0, [0.2, -0.6]], [1.0, [-0.5, 0.2]]]), lid: 0.35, tilt: -0.05 + tilt(t, 0.02) }))] },
  'ch3-009': { set: 'peterRoom', cam: panelCam(0.2, 1.3, -1.0, PH(gPhone) * 1.02, 38, 0.06),
    cast: [gcard(gPhone, 'gPhone', 0.2, -1.0, 1.2, t => ({ t }), { y: 1.3 - PH(gPhone) / 2 })] },
  'ch3-010': { set: 'peterRoom', cam: bustCam(0.3, -1.2, 0.07, 34, -0.2),
    cast: [card(PE, 'peterB', 0.3, -1.2, 'bust', 1.6, t => ({ ...life(t, 56), pose: POSES.hold, brow: at(t, [[0, 'raised'], [1.1, 'worried']]), mouth: at(t, [[0, 'smile'], [1.1, 'flat']]), look: [0.1, 0.55], tilt: 0.06 + tilt(t, 0.02) }))] },
  'ch3-011': { set: 'peterRoom', cam: V ? C([2.0, 1.15, 0.4], [1.45, 0.6, -1.0], 0.07, 40) : C([2.4, 1.2, 0.6], [1.3, 0.6, -1.0], 0.07, 40),
    cast: [gcard(gGift, 'gGift', 1.05, -0.75, 1.4, t => ({ t }), { y: 0.0, scale: 0.6 })] },
  'ch3-012': { set: 'peterRoom', cam: C([2.2, 1.25, 0.4], [1.5, 0.95, -1.0], 0.06, 40),
    cast: [gcard(gLock, 'gLock', 1.5, -0.95, 1.2, t => ({ t }), { y: 0.55, scale: 0.6 })] },
  'ch3-013': { set: 'peterRoom', cam: V ? bustCam(0.1, -1.2, 0.06, 38) : C([0.55, 1.43, 0.85], [0.55, 1.4, -1.2], 0.06, 36),
    cast: [card(PE, 'peterB', V ? -0.05 : 0.0, -1.2, 'bust', 1.6, t => ({ ...life(t, 57), pose: poseAt(t, [[0, 'rest'], [0.9, 'chin']]), brow: at(t, [[0, 'raised'], [1.2, 'smug']]), mouth: at(t, [[0, 'o'], [1.2, 'flat']]), look: [0.8, -0.1], lid: at(t, [[0, 0], [1.2, 0.35]]), tilt: -0.04 }), {}),
      gcard(gTW, 'gTW', V ? 0.12 : 1.15, -1.3, 1.2, t => ({ t }), { y: V ? 1.45 : 1.0, scale: V ? 0.38 : 0.5 })],
    label: V ? null : { text: 'training wheels protocol', world: [1.15, 1.9, -1.3], side: 'left', from: 0.6, size: 84 } },
  // ===== the DC hack =====
  'ch3-014': { set: 'hotelRoom', cam: V ? C([-0.6, 1.55, 2.6], [-0.6, 0.95, -1.2], 0.06, 46) : C([-0.45, 1.45, 1.6], [-0.6, 0.9, -1.2], 0.07, 46),
    cast: [...(V ? [anchor(-0.6, -1.05)] : []), card(NE, 'nedHotel', 0.05, -1.05, 'seated', 1.0, t => ({ ...life(t, 58), pose: POSES.hold, brow: 'raised', mouth: 'grin', look: [-0.7, 0.5], lean: -0.08, flip: true }), { y: 0.25 }),
      card(PE, 'peterHotel', -1.25, -1.05, 'seated', 1.0, t => ({ ...life(t, 59), pose: POSES.hold, brow: 'worried', mouth: 'flat', look: [0.7, 0.5], lean: 0.08 }), { y: 0.25 })],
    label: { text: 'washington, d.c.', world: [-0.6, 1.6, -1.2], side: 'left', from: 0.3 } },
  'ch3-015': { set: 'hotelRoom', cam: C([-0.4, 1.35, 0.6], [-0.55, 0.95, -1.2], 0.06, 44),
    cast: [gcard(gShatter, 'gShatter', -0.55, -1.0, 1.2, t => ({ t }), { y: 0.62, scale: 0.6 })] },
  'ch3-016': { set: 'peterRoom', cam: bustCam(0.2, -1.6, 0.08, 34, 0.25),
    cast: [card(NE, 'nedB', 0.2, -1.6, 'bust', 1.6, t => ({ ...life(t, 60), pose: { ua: [0.35 + 0.08 * Math.sin(t * 24), 0.35 + 0.08 * Math.sin(t * 24 + 2)], fa: [-1.3, -1.3], h: ['fist', 'fist'] }, brow: 'angry', browAmt: 0.6, mouth: 'clench', look: [0.2, 0.6], tilt: tilt(t, 0.03) }))] },
  // ===== Karen =====
  'ch3-017': { set: 'peterRoom', cam: C([0.25, 1.45, -0.55], [0.15, 1.4, -2.2], 0.08, 34),
    cast: [card(gMask.spec, 'gMask', 0.15, -2.2, 'face', 1.6, t => ({ ...life(t, 61), t, waveFrom: 0.4, look: [0, 0], tilt: 0.04 }), { y: -0.05 })] },
  'ch3-018': { set: 'peterRoom', cam: C([0.6, 1.45, 2.2], [0.3, 1.2, -1.4], 0.07, 40),
    cast: [...(V ? [anchor(0.25, -1.4)] : []), card(PE, 'peterF', -0.35, -1.3, 'full', 0.9, t => ({ ...life(t, 62), pose: poseAt(t, [[0, 'rest'], [0.5, 'wave'], [1.8, 'rest']]), brow: 'raised', mouth: 'smile', look: [0.7, 0.1], turn: 0.25 })),
      card(gMask.spec, 'gMaskS', 0.75, -1.5, 'face', 1.0, t => ({ t, waveFrom: 0, look: [-0.6, 0] }), { y: 0.25, scale: 0.42 })],
    label: { text: 'karen', world: [0.75, 1.15, -1.5], side: 'right', from: 0.6, ...(V ? { size: 90 } : {}) } },
  'ch3-019': { set: 'peterRoom', cam: panelCam(0, 1.4, -1.6, PH(gMenu), 40, 0.04),
    cast: [gcard(gMenu, 'gMenu', 0, -1.6, V ? 1.5 : 1.15, t => ({ t }), { y: 1.4 - PH(gMenu) / 2 })] },
  'ch3-020': { set: 'peterRoom', cam: C([0.1, 1.3, 2.4], [0.1, 1.1, -1.2], 0.07, 40),
    cast: [card(NE, 'ned', 0.1, -1.2, 'full', 0.9, t => ({ ...life(t, 63), pose: poseAt(t, [[0, 'rest'], [0.3, 'hips']]), brow: 'smug', mouth: 'grin', look: [0.4, -0.1], tilt: 0.05 + tilt(t, 0.02), lean: -0.02 }))] },
  // ===== the monument =====
  'ch3-021': { set: 'monument', cam: C([4, 1.6, 14], [0, 14, -18], 0.06, 50) },
  'ch3-022': { set: 'monument', cam: panelCam(0.5, 1.4, 6, PH(gXray), 42, 0.06),
    cast: [gcard(gXray, 'gXray', 0.5, 6, V ? 1.3 : 1.1, t => ({ t }), { y: 1.4 - PH(gXray) / 2 })] },
  'ch3-023': { set: 'monumentElevator', cam: C([0.3, 1.5, 2.4], [0, 1.25, -0.6], 0.06, 58),
    cast: [card(NE, 'ned', 0.05, -0.35, 'full', 0.8, t => ({ ...life(t, 64), pose: POSES.recoil, brow: 'worried', mouth: 'o', look: at(t, [[0, [0, -0.6]], [0.9, [-0.6, 0]]]), tilt: tilt(t, 0.04) })),
      card(KID[0], 'kid0', -0.75, -0.75, 'full', 0.7, t => ({ ...life(t, 65), pose: POSES.cover, brow: 'worried', mouth: 'flat', look: [0.3, -0.5] })),
      card(KID[1], 'kid1', 0.8, -0.8, 'full', 0.7, t => ({ ...life(t, 66), pose: POSES.headHold, brow: 'shock', mouth: 'o', look: [-0.3, -0.6], flip: true }))] },
  'ch3-024': { set: 'monumentElevator', cam: bustCam(0, -0.3, 0.08, 36, 0.12),
    cast: [card(NE, 'nedB', 0, -0.3, 'bust', 1.6, t => ({ ...life(t, 67), pose: { ua: [0.35, 0.35], fa: [-1.6, -1.6], h: ['side', 'side'] }, brow: 'worried', browAmt: 1.2, mouth: 'o', look: at(t, [[0, [-0.5, -0.4]], [1.0, [0.5, -0.3]]]), tilt: tilt(t, 0.05, 1) })),
      gcard(gPack, 'gPack', 0, -0.05, 1.2, t => ({ t }), { y: 0.62, scale: 0.55 })],
    pre: (t) => { const S = SET(); if (S) S.monumentElevator.refs.purple.intensity = 3 + 1.5 * Math.sin(t * 9); } },
  'ch3-025': { set: 'monument', cam: C([2.6, 1.0, 6], [0.2, 14.5, -16], 0.05, 46),
    cast: [card(SP, 'spideyClimb', 0.0, -15.7, 'full', 0.6, t => ({ ...life(t, 68), pose: Math.floor(t * 3) % 2 ? { ua: [2.6, 1.0], fa: [0.2, 1.6], h: ['open', 'open'] } : { ua: [1.0, 2.6], fa: [1.6, 0.2], h: ['open', 'open'] }, back: true }), { y: 12, scale: 2.2 }),],
    pre: (t, sh) => { sh.cast[0].y = 12 + t * 1.2; } },
  'ch3-026': { set: 'monumentElevator', cam: C([0.85, 1.05, 1.9], [0.15, 1.85, -0.3], 0.06, 56),
    cast: [card(SP, 'spideyHang', 0.2, -0.25, 'face', 1.2, t => ({ ...life(t, 69), pose: POSES.handsUp, brow: 'neutral' }), { roll: Math.PI }),
      card(NE, 'nedUp', -0.15, 0.05, 'full', 0.8, t => ({ ...life(t, 70), pose: poseAt(t, [[0, 'recoil'], [0.8, 'handsUp']]), brow: at(t, [[0, 'shock'], [0.8, 'raised']]), mouth: at(t, [[0, 'o'], [0.8, 'grin']]), look: [0.4, -0.9], tilt: -0.08 }))],
    pre: (t, sh) => { const S = SET(); if (S) S.monumentElevator.refs.hatchLight.intensity = 3; sh.cast[0].y = 4.25 - 0.25 * sm(t / 0.5); } },
  'ch3-027': V ? { set: 'void', cam: C([0, 2.0, 5.3], [0, 2.0, 0], 0.04, 40),
      cast: [gcard(gSplit, 'gSplit', 0, -0.6, 0.9, t => ({ t }), { y: 0.4 }),
        nedSit('nedSplitA', 0.0, -0.3, t => ({ ...life(t, 71), pose: POSES.hips, brow: 'smug', mouth: 'grin', look: [0.4, 0] }), { y: 1.8, scale: 0.85 }),
        card(NE, 'nedSplitB', 0.0, -0.3, 'bust', 1.0, t => ({ ...life(t, 72), pose: POSES.recoil, brow: 'worried', mouth: 'o', look: [-0.4, -0.3] }), { y: 0.05, scale: 0.85 })] }
    : { set: 'void', cam: C([0, 1.35, 3.3], [0, 1.32, 0], 0.04, 40),
      cast: [gcard(gSplit, 'gSplit', 0, -0.6, 0.9, t => ({ t }), { y: 0.3 }),
        nedSit('nedSplitA', -0.85, -0.3, t => ({ ...life(t, 71), pose: POSES.hips, brow: 'smug', mouth: 'grin', look: [0.4, 0] }), { y: 0.3, scale: 1.0 }),
        gcard(gChair, 'gChairS', -0.85, -0.4, 1.2, t => ({ t }), { y: 0.3, scale: 0.45 }),
        card(NE, 'nedSplitB', 0.85, -0.3, 'full', 0.8, t => ({ ...life(t, 72), pose: POSES.recoil, brow: 'worried', mouth: 'o', look: [-0.4, -0.3] }), { y: 0.32, scale: 0.95 })] },
  'ch3-028': { set: 'monumentElevator', cam: bustCam(0, -0.3, 0.06, 36, 0.12),
    cast: [card(NE, 'nedB', 0, -0.3, 'bust', 1.6, t => ({ ...life(t, 73), pose: poseAt(t, [[0, 'rest'], [0.6, 'fist']]), brow: 'worried', mouth: at(t, [[0, 'flat'], [0.6, 'smile']]), look: [0.1, 0], tilt: -0.06 + tilt(t, 0.02) }))] },
  // ===== homecoming =====
  'ch3-029': { set: 'schoolNight', cam: C([4.2, 1.5, 11.5], [0.8, 1.2, 5.8], 0.06, 46),
    cast: [card(NE, 'nedShoot', 2.6, 8.0, 'full', 0.8, t => ({ ...life(t, 74), pose: poseAt(t, [[0, 'hold'], [0.4, 'point']]), brow: 'worried', mouth: 'clench', blink: t > 0.35 ? 1 : 0, look: [-0.8, 0], flip: true, lean: 0.04 })),
      card(GOON, 'goon', -0.6, 5.75, 'full', 0.8, t => ({ ...life(t, 75), pose: t > 0.75 ? POSES.handsUp : POSES.fist, brow: t > 0.75 ? 'shock' : 'angry', mouth: t > 0.75 ? 'o' : 'clench', look: [0.8, 0] }), { y: 0.2 }),
      gcard(gSplat, 'gSplat', -0.6, 5.85, 1.0, t => ({ t: Math.max(0, t - 0.75) }), { y: 0.6, scale: 0.55 })] },
  'ch3-029b': { set: 'schoolNight', cam: C([0.2, 1.35, 8.6], [-0.6, 1.2, 5.75], 0.07, 40),
    cast: [card(GOON, 'goon', -0.6, 5.75, 'full', 0.8, t => ({ ...life(t, 76), pose: { ua: [2.35 + 0.1 * Math.sin(t * 7), 2.35 - 0.1 * Math.sin(t * 7)], fa: [0.45, 0.45], h: ['open', 'open'] }, brow: 'shock', mouth: 'o', look: [0.6 * Math.sin(t * 3), 0], tilt: 0.05 * Math.sin(t * 6) }), { y: 0.2 }),
      gcard(gSplat, 'gSplat', -0.6, 5.85, 1.0, t => ({ t: 1 }), { y: 0.6, scale: 0.55 })] },
  'ch3-030': { set: 'gym', cam: C([3, 2.0, 7], [0, 1.4, -2], 0.05, 50),
    cast: [card(NE, 'ned', 0.4, -0.6, 'full', 0.75, t => ({ ...life(t, 77), pose: Math.floor(t * 2.5) % 2 ? POSES.handsUp : POSES.shrug, brow: 'raised', mouth: 'grin', look: [0.3, 0], tilt: tilt(t * 3, 0.06) })),
      ...KID.map((k, i) => card(k, 'kidG' + i, [-2.4, -1.1, 1.8, 2.9][i], [-2.2, -1.2, -1.8, -0.4][i], 'full', 0.65, t => ({ ...life(t, 78 + i), pose: Math.floor(t * 2.5 + i) % 2 ? POSES.wave : POSES.handsUp, brow: 'raised', mouth: i % 2 ? 'smile' : 'grin', look: [0.4 - i * 0.2, 0], flip: i % 2 === 1, tilt: tilt(t * 3, 0.05, i) })))] },
  'ch3-031': { set: 'gym', cam: C([-6.0, 1.6, -1.6], [-6.2, 1.2, -6.6], 0.06, 44),
    cast: [card(PE, 'peterBk', -5.3, -5.4, 'full', 0.7, t => ({ ...life(t, 82), back: true, pose: POSES.rest }))],
    pre: (t, sh) => { const k = sm(t / 1.9); sh.cast[0].x = -5.3 - 1.1 * k; sh.cast[0].z = -5.4 - 1.3 * k; } },
  'ch3-032': { set: 'gym', cam: C([4.0, 1.43, -0.5], [4.2, 1.4, -2.4], 0.06, 36),
    cast: [card(NE, 'nedB', 4.2, -2.4, 'bust', 1.6, t => ({ ...life(t, 83), pose: POSES.hold, brow: at(t, [[0, 'neutral'], [0.8, 'worried']]), mouth: at(t, [[0, 'smile'], [0.8, 'flat']]), look: at(t, [[0, [0.3, 0]], [0.6, [-0.85, -0.05]]]), tilt: at(t, [[0, 0], [0.8, -0.06]]) }))] },
  // ===== the computer lab =====
  'ch3-033': { set: 'computerLab', cam: C([0.6, 1.7, 2.6], [-2.9, 1.1, -2.4], 0.06, 46),
    cast: [card(NE, 'nedSneak', -3.0, -2.2, 'full', 0.75, t => ({ ...life(t, 84), pose: poseAt(t, [[0, 'hold'], [1.2, 'rest']]), brow: 'worried', mouth: 'clench', look: at(t, [[0, [-0.8, 0]], [1.2, [0.7, 0]]]), flip: t < 1.2, lean: 0.05 }))],
    pre: (t, sh) => { sh.cast[0].x = -3.0 + 0.9 * sm(t / 2.2); } },
  'ch3-034': { set: 'computerLab', cam: C([0.75, 1.35, -0.3], [-0.55, 1.0, -1.9], 0.06, 42),
    cast: [nedSit('nedLab', -0.15, -1.55, t => ({ ...life(t, 85), pose: poseAt(t, [[0, 'rest'], [0.5, 'finger']]), brow: 'smug', mouth: 'grin', look: [-0.6, 0.2], tilt: 0.05, flip: true })),
      gcard(gMap, 'gMapLab', -0.75, -2.3, 0.8, t => ({ t }), { y: 0.85, scale: 0.2 })],
    label: { text: 'guy in the chair', at: 'nedSeat', world: [0.05, 1.45, -1.55], side: 'right', from: 0.5 } },
  'ch3-035': { set: 'computerLab', cam: C([0.4, 1.5, 0.6], [-2.6, 1.2, -2.4], 0.06, 46),
    cast: [card(TEACHER, 'teacher', -3.3, -2.55, 'full', 0.8, t => ({ ...life(t, 86), pose: POSES.hold, brow: 'angry', browAmt: 0.6, mouth: 'flat', look: [0.8, 0.1] })),
      nedSit('nedLab', -0.55, -1.2, t => ({ ...life(t, 87), pose: poseAt(t, [[0, 'rest'], [0.5, 'recoil']]), brow: 'shock', mouth: 'o', look: [-0.9, -0.1], flip: true }))] },
  'ch3-036': { set: 'computerLab', cam: bustCam(-0.6, -1.5, 0.09, 34, 0.15),
    cast: [card(NE, 'nedB', -0.6, -1.5, 'bust', 1.6, t => ({ ...life(t, 88), pose: POSES.recoil, brow: 'worried', browAmt: 1.3, mouth: 'grin', look: [-0.2, 0], tilt: 0.03 * Math.sin(t * 30) })),
      gcard(gSweat, 'gSweat', -0.6, -1.45, 1.0, t => ({ t }), { y: 1.3, scale: 0.6 })] },
  'ch3-037': { set: 'computerLab', cam: C([1.6, 1.8, 2.6], [-2.2, 1.0, -2.2], 0.04, 48),
    cast: [card(TEACHER, 'teacher', -3.0, -2.4, 'full', 0.7, t => ({ ...life(t, 89), pose: poseAt(t, [[0, 'hold'], [0.4, 'shrug'], [1.4, 'rest']]), brow: 'raised', mouth: 'flat', look: [0.7, 0], back: t > 1.5 })),
      nedSit('nedLab', -0.9, -1.4, t => ({ ...life(t, 90), pose: POSES.recoil, brow: 'worried', mouth: 'grin', look: [-0.9, 0], flip: true }))],
    pre: (t, sh) => { const k = sm((t - 1.5) / 0.9); sh.cast[0].x = -3.0 - 0.4 * k; sh.cast[0].z = -2.4 - 0.4 * k; } },
  // ===== crew =====
  'ch3-038': { ...P.s23a },
  'ch3-039': { set: 'rooftop', cam: C([0.0, 1.35, 2.9], [-0.15, 1.15, 0], 0.06, 40),
    cast: [card(NE, 'nedRoof', -0.55, 0, 'full', 0.9, t => ({ ...life(t, 91), pose: poseAt(t, [[0, 'rest'], [0.7, 'present'], [1.5, 'rest']]), brow: 'raised', mouth: 'grin', look: [0.8, 0], lean: t > 0.7 && t < 1.3 ? 0.09 : 0.02 })),
      card(SP, 'spideyRoof', 0.35, 0, 'full', 0.9, t => ({ ...life(t, 92), pose: poseAt(t, [[0, 'rest'], [1.0, 'shrug']]), brow: at(t, [[0, 'neutral'], [1.0, 'raised']]), lean: t > 0.85 && t < 1.3 ? 0.06 : 0, tilt: 0.06 }))] },
  'ch3-040': { set: 'hallway', cam: V ? C([0.0, 1.15, 1.75], [0, 1.12, 0], 0.07, 40) : C([0.25, 1.12, 1.3], [0.05, 1.1, 0], 0.08, 38),
    cast: [card(NE, 'nedB', 0, 0, 'bust', 1.6, t => ({ ...life(t, 93), pose: poseAt(t, [[0, 'rest'], [0.6, { ua: [0.12, 0.25], fa: [0.08, 2.2], h: ['side', 'open'] }]]), brow: 'smug', mouth: 'grin', look: [0.2, 0.4], tilt: 0.05 })),
      gcard(gBadge, 'gBadge', V ? -0.02 : -0.12, 0.08, 1.4, t => ({ t }), { y: V ? 0.9 : 0.8, scale: 0.5 })] },
  'ch3-041': { set: 'hallway', cam: C([0.1, 1.4, 3.2], [0.1, 1.25, -1], 0.05, 40),
    cast: [card(halfSpec, 'half', V ? 0.1 : -0.45, -1, 'full', 0.9, t => ({ ...life(t, 94), reg: 'full', pose: POSES.rest, brow: 'raised', mouth: 'smile', look: [0.6, 0], tilt: 0.03 })),
      card(NE, 'ned', V ? 0.95 : 0.8, -1, 'full', 0.9, t => ({ ...life(t, 95), pose: poseAt(t, [[0, 'rest'], [0.6, 'present']]), brow: 'raised', mouth: 'grin', look: [-0.8, 0], flip: true })),
      gcard(gDusk, 'gDusk', V ? 0.1 : -0.45, -1.25, 0.6, t => ({ t }), { y: -0.6, scale: 3.0 })] },
  'ch3-042': { set: 'hallway', cam: C([0.05, 1.45, 1.75], [0.0, 1.42, 0], 0.06, 36),
    cast: [card(halfSpec, 'halfB', 0, 0, 'bust', 1.6, t => ({ ...life(t, 96), reg: 'bust', pose: POSES.rest, brow: 'neutral', mouth: 'smile', look: [0, 0], tilt: 0.02 }))] },
  'ch3-043': { set: 'hallway', cam: C([0.2, 1.45, 3.6], [0.2, 1.2, -1], 0.05, 40),
    cast: [card(fadeSpec(NE, 0.6, 1.3), 'nedFade', 0.2, -1, 'full', 0.9, t => ({ ...life(t, 97), reg: 'full', pose: POSES.rest, brow: 'sad', mouth: 'flat', look: [0, 0.2] }))] },
  'ch3-043b': { set: 'hallway', cam: C([0.2, 1.45, 3.2], [0.2, 1.2, -1], 0.04, 40),
    cast: [card(fadeSpec(NE, -1.4, 1.3, true), 'nedFadeB', 0.2, -1, 'full', 0.9, t => ({ t: t + 0.0, reg: 'full' }))] },
  'ch3-044': { set: 'void', cast: [gcard(gCounter, 'gCounter', 0, 0, 1.1, t => ({ t }), { y: 0.5 })], cam: panelCam(0, 0.5 + PH(gCounter) / 2, 0, PH(gCounter) * (V ? 1.7 : 1.2), 40, 0.05) },
  'ch3-044b': { set: 'void', cast: [gcard(gCounter, 'gCounter', 0, 0, 1.1, t => ({ t: t + 2.0, later: true }), { y: 0.5 })], cam: panelCam(0, 0.5 + PH(gCounter) / 2, 0, PH(gCounter) * (V ? 1.7 : 1.12), 40, 0.04) },
};
// the 043b ghost particles continue from the dissolve: their clock starts where 043 left off
S0['ch3-043b'].cast[0].st = t => ({ t: t + 2.02, reg: 'full' });
S0['ch3-043b'].cast[0].spec = fadeSpec(NE, 0.6, 1.3, true);

// wrap: every shot resets its set refs, runs its per-frame tweak pre(t), then the usual camera ease.
// camFn only gets k (0..1), so shot durations come from the section's tl.json (t = k * duration).
const DUR = {};
if (typeof location !== 'undefined') { try { const bd = new URLSearchParams(location.search).get('build') || 'build'; const tl = await (await fetch(`${bd}/tl.json`)).json(); for (const s of tl.shots) DUR[s.id] = s.end - s.start; } catch (e) {} }
export const SHOTS = {};
for (const [id, sh] of Object.entries(S0)) {
  const s = { ...sh }; if (s.cast) s.cast = s.cast.map(a => ({ ...a }));
  s.camFn = (k) => { patchHook(); resetRefs(s.set); if (s.pre) s.pre(k * (DUR[id] || 2), s); return camAt(s.cam, k); };
  SHOTS[id] = s;
}
