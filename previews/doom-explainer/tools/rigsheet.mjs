// rigsheet.mjs — exports editable SVG rig/expression sheets to assets/characters/ and PNG previews to assets/previews/.
// node tools/rigsheet.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
import { human, doom, CAST, EXPRESSIONS, EXPRESSION_NAMES, POSES, villager, expr } from '../engine/rig.js';
import { resetUid, tr } from '../engine/core.js';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..');
const OUTC = path.join(ROOT, 'assets/characters'), OUTP = path.join(ROOT, 'assets/previews'); fs.mkdirSync(OUTC, { recursive: true }); fs.mkdirSync(OUTP, { recursive: true });
const FONT = `<style>@font-face{font-family:Lbl;src:url('../../fonts/nunito-latin-900-normal.woff2')}text{font-family:Lbl,'Nunito','DejaVu Sans',sans-serif;font-weight:900}</style>`;
const wrap = (w, h, body, bg = '#E9E4DA') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${FONT}<rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
const label = (x, y, t, s = 22) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" fill="#2A2420">${t}</text>`;
const sheets = {};
// 1. expression sheets: head-and-shoulders crops for each character
function exprSheet(name, build, scale, crop) {
  resetUid(); let body = ''; const cw = 300, ch = 330;
  EXPRESSION_NAMES.forEach((e, i) => { const x = (i % 4) * cw + cw / 2, y = Math.floor(i / 4) * ch;
    const r = build(expr(e)); const cid = 'cell' + i; body += `<clipPath id="${cid}"><rect x="${x - cw / 2 + 4}" y="${y + 4}" width="${cw - 8}" height="${ch - 44}" rx="10"/></clipPath><g clip-path="url(#${cid})"><rect x="${x - cw / 2}" y="${y}" width="${cw}" height="${ch}" fill="#D9D2C4"/><g transform="translate(${x} ${y + crop}) scale(${scale})">${r.svg}</g></g>` + label(x, y + ch - 14, e.replace(/_/g, ' ')); });
  return wrap(4 * cw, 2 * ch, `<defs><clipPath id="none"/></defs>` + body);
}
sheets['doom_masked_expressions'] = exprSheet('doom', f => doom({ face: f, arms: POSES.idle }), 1.6, 560);
sheets['victor_young_expressions'] = exprSheet('victor', f => human(CAST.victor, { face: f, arms: POSES.idle }), 1.75, 520);
sheets['cynthia_expressions'] = exprSheet('cynthia', f => human(CAST.cynthia, { face: f }), 1.65, 520);
sheets['reed_expressions'] = exprSheet('reed', f => human(CAST.reed, { face: f }), 1.55, 600);
// 2. turnaround/pose sheet per character (full body)
function poseSheet(build, poses, scale = 1) {
  resetUid(); let body = ''; const cw = 260; poses.forEach((p, i) => { const x = i * cw + cw / 2; const r = build(p); body += `<g transform="translate(${x} 470) scale(${scale})">${r.svg}</g><ellipse cx="${x}" cy="472" rx="70" ry="8" fill="#00000022"/>` + label(x, 510, p.label, 18); });
  return wrap(poses.length * cw, 530, body);
}
sheets['doom_poses'] = poseSheet(p => doom(p), [
  { label: 'idle', arms: POSES.idle }, { label: 'explain', arms: POSES.explain_one_hand, face: expr('half_lidded_dry') }, { label: 'point', arms: POSES.point, face: expr('angry') },
  { label: 'folded arms', arms: POSES.folded_arms, armsFront: [true, true], face: expr('half_lidded_dry') }, { label: 'raised power hand', arms: POSES.raised_power_hand, face: expr('angry') },
  { label: '3/4 turn', arms: POSES.hand_to_chest, turn: 0.6, armsFront: [false, true] }, { label: 'seated', seated: true, arms: POSES.seated_rest }, { label: 'back view', back: true, cloakWave: 2, cloakAmp: 5, backArm: { a: 105, b: 40, w: 10, hand: 'palm' } }], 1.3);
sheets['victor_poses'] = poseSheet(p => human(p.spec || CAST.victor, p), [
  { label: 'idle (camp)', arms: POSES.idle }, { label: 'explain', arms: POSES.explain_one_hand, face: expr('warm_smile') }, { label: 'hand to chin', arms: POSES.hand_to_chin, face: expr('half_lidded_dry') },
  { label: 'shock', arms: POSES.hands_up_shock, face: expr('shock') }, { label: 'college', spec: CAST.victor_college, arms: POSES.folded_arms, face: expr('angry') }, { label: 'college 3/4', spec: CAST.victor_college, arms: POSES.point, turn: 0.5, face: expr('teeth_grit') }], 1.3);
sheets['support_cast'] = poseSheet(p => human(p.spec, p), [
  { label: 'Cynthia', spec: CAST.cynthia, arms: POSES.hand_to_chest, face: expr('warm_smile') }, { label: 'Cynthia power', spec: CAST.cynthia, arms: POSES.raised_power_hand, face: expr('angry') },
  { label: 'Reed', spec: CAST.reed, arms: POSES.explain_one_hand, face: expr('neutral') }, { label: 'Reed shrug', spec: CAST.reed, arms: POSES.shrug, face: expr('half_lidded_dry') }, { label: 'Reed (college)', spec: CAST.reed_college, arms: POSES.hand_to_chin, face: expr('sad') },
  { label: 'Werner', spec: CAST.werner, arms: POSES.palms_up, face: expr('warm_smile') }], 1.2);
sheets['villagers'] = poseSheet(p => human(villager(p.i), p), [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ label: 'villager ' + i, i, arms: i % 3 ? POSES.idle : POSES.hand_to_chest, face: expr(['neutral', 'shock', 'warm_smile', 'sad'][i % 4]) })), 1.2);
const b = await chromium.launch(); const page = await b.newPage({ deviceScaleFactor: 1 });
for (const [n, svg] of Object.entries(sheets)) { fs.writeFileSync(path.join(OUTC, n + '.svg'), svg); await page.goto('file://' + path.join(OUTC, n + '.svg')); const el = await page.$('svg'); await el.screenshot({ path: path.join(OUTP, n + '.png') }); console.log(n); }
await b.close();
