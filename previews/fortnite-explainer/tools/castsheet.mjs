// castsheet.mjs — renders the original cast (pose + expression variety) to assets/characters/*.svg and a PNG preview.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { actor } from '../engine/cast.js'; import { POSES, expr } from '../engine/rig.js'; import { resetUid } from '../engine/core.js';
const { chromium } = createRequire(import.meta.url)('playwright');
fs.mkdirSync('assets/characters', { recursive: true });
const items = [['recruitA', { arms: POSES.explain_one_hand, face: expr('warm_smile') }], ['recruitB', { arms: POSES.point, face: expr('angry') }], ['banana', { arms: POSES.hands_up_shock, face: expr('shock') }], ['banana', { arms: POSES.shrug, face: expr('half_lidded_dry'), turn: 0.4 }],
  ['knight', { arms: POSES.folded_arms, face: expr('half_lidded_dry'), plume: 8 }], ['knight', { arms: POSES.raised_power_hand, face: expr('teeth_grit') }], ['dj', { arms: POSES.palms_up, face: expr('warm_smile'), mouth: 'grin' }], ['dj', { arms: POSES.hands_up_shock, face: expr('eyes_closed') }], ['llama', { bob: 6, look: [0.5, 0] }]];
resetUid(); let body = ''; const cw = 230; items.forEach(([n, st], i) => { const x = i * cw + cw / 2; body += `<ellipse cx="${x}" cy="452" rx="70" ry="9" fill="#00000022"/><g transform="translate(${x} 450) scale(1.25)">${actor(n, st).svg}</g><text x="${x}" y="500" font-size="18" text-anchor="middle" font-family="sans-serif" font-weight="700" fill="#2A2420">${n}</text>`; });
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${items.length * cw}" height="520" viewBox="0 0 ${items.length * cw} 520"><rect width="100%" height="100%" fill="#E9E4DA"/>${body}</svg>`;
fs.writeFileSync('assets/characters/cast_sheet.svg', svg);
const b = await chromium.launch(); const p = await b.newPage(); await p.goto('file://' + path.resolve('assets/characters/cast_sheet.svg')); await (await p.$('svg')).screenshot({ path: 'assets/previews/cast_sheet.png' }); await b.close();
