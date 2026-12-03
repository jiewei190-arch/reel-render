// stage.js — composes a set + actors + overlays into one 1920x1080 SVG for a frame.
// Camera: { x, y, z } at the actor plane. Each layer with depth d moves by cam*d and scales by 1+(z-1)*d (parallax).
import { W, H, fmt, uid, rng } from './core.js';

export const layerT = (d, cam) => { const s = 1 + (cam.z - 1) * d; return `translate(${fmt(W / 2 - (cam.x || 0) * d)} ${fmt(H / 2 - (cam.y || 0) * d)}) scale(${fmt(s)}) translate(${-W / 2} ${-H / 2})`; };
export const place = (svg, x, y, s = 1, flip = 1) => `<g transform="translate(${fmt(x)} ${fmt(y)}) scale(${fmt(s * flip)} ${fmt(s)})">${svg}</g>`;
export const shadow = (x, y, w, op = 0.22) => `<ellipse cx="${fmt(x)}" cy="${fmt(y + 2)}" rx="${fmt(w)}" ry="${fmt(w * 0.14)}" fill="#000" opacity="${op}"/>`;
// camera shake: deterministic
export const shake = (f, amt, seed = 1) => { if (amt <= 0) return [0, 0]; const r = rng(seed * 977 + f); return [(r() - 0.5) * 2 * amt, (r() - 0.5) * 2 * amt]; };

export function compose({ set, actors = '', actorsBack = '', mid = '', cam = { x: 0, y: 0, z: 1 }, overlay = '', post = '' }) {
  let s = '';
  for (const L of set.back) s += `<g transform="${layerT(L.d, cam)}">${L.svg}</g>`;
  s += `<g transform="${layerT(1, cam)}">${actorsBack}${mid}${actors}</g>`;
  for (const L of set.front) s += `<g transform="${layerT(L.d, cam)}">${L.svg}</g>`;
  s += post; // screen-space effects (flash)
  s += overlay; // screen-space UI (labels / proof badge) – never moves with the camera
  return s;
}
export const svgDoc = (body, w = W, h = H, fontHref = 'fonts/nunito-latin-900-normal.woff2') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><style>@font-face{font-family:Lbl;src:url('${fontHref}')}text{font-family:Lbl,'Nunito','DejaVu Sans',sans-serif;font-weight:900}</style><rect width="${w}" height="${h}" fill="#000"/>${body}</svg>`;

// name label: bold white text + curved arrow (separate layers so either can be moved). Font: Nunito 900 = SUBSTITUTE (exact source font unknown).
export function nameLabel(text, x, y, tx, ty, op = 1, size = 56) {
  const mx = (x + tx) / 2 + (ty - y) * 0.25, my = (y + ty) / 2 - (tx - x) * 0.25 + 20; const a = Math.atan2(ty - my, tx - mx);
  const hx = tx, hy = ty, l = 20; const p1 = [hx - Math.cos(a - 0.5) * l, hy - Math.sin(a - 0.5) * l], p2 = [hx - Math.cos(a + 0.5) * l, hy - Math.sin(a + 0.5) * l];
  return `<g opacity="${fmt(op)}"><text x="${fmt(x)}" y="${fmt(y)}" font-size="${size}" fill="#FFFFFF" stroke="#1A1A1A" stroke-opacity="0.25" stroke-width="2" paint-order="stroke" text-anchor="middle">${text}</text><path d="M${fmt(x + 10)} ${fmt(y + 16)} Q${fmt(mx)} ${fmt(my)} ${fmt(tx)} ${fmt(ty)}" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${fmt(p1[0])} ${fmt(p1[1])} L${fmt(hx)} ${fmt(hy)} L${fmt(p2[0])} ${fmt(p2[1])}" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}
export function proofBadge(shotLabel, f, total) {
  return `<g><rect x="28" y="26" width="404" height="56" rx="12" fill="#101418" opacity="0.72"/><circle cx="58" cy="54" r="9" fill="#E0463A"/><text x="78" y="66" font-size="30" fill="#FFFFFF" letter-spacing="1">SILENT VISUAL PROOF</text></g>` +
    `<g><rect x="${W - 452}" y="${H - 66}" width="424" height="42" rx="10" fill="#101418" opacity="0.6"/><text x="${W - 440}" y="${H - 36}" font-size="22" fill="#E8E8E8">${shotLabel}</text><text x="${W - 40}" y="${H - 36}" font-size="22" fill="#A8B0B8" text-anchor="end">f${String(f).padStart(3, '0')}/${total}</text></g>`;
}
