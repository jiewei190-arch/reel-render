// node kits/animstyles/grid.mjs previews/anim  -> previews/anim/grid.png (4x2 labelled grid of the 8 stills)
import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const dir = path.resolve(process.argv[2] || 'previews/anim');
const names = ['1-rubber-hose', '2-flat-tv', '3-paper-cutout', '4-notebook-doodle', '5-pixel-sprite', '6-soft-3d-toy'];
const label = { '1-rubber-hose': '1930s rubber hose', '2-flat-tv': 'Flat TV cartoon', '3-paper-cutout': 'Paper cut-out', '4-notebook-doodle': 'Notebook doodle', '5-pixel-sprite': '16-bit pixel sprite', '6-soft-3d-toy': 'Soft 3D toy' };
const cw = 405, ch = 720;
const html = `<html><body style="margin:0;background:#141414;font:700 30px 'DejaVu Sans',sans-serif;color:#f2f2f2"><div style="display:grid;grid-template-columns:repeat(3,${cw}px);gap:18px;padding:18px">${names.map((n, i) =>
  `<div><img src="data:image/png;base64,${fs.readFileSync(path.join(dir, n + '.png')).toString('base64')}" style="width:${cw}px;height:${ch}px;display:block;border-radius:6px"><div style="padding:10px 4px 2px"><span style="display:inline-block;background:#ffd21f;color:#141414;border-radius:6px;padding:0 10px;margin-right:10px">${i + 1}</span>${label[n]}</div></div>`).join('')}</div></body></html>`;
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium' });
const p = await b.newPage({ viewport: { width: 3 * cw + 4 * 18, height: 400 } }); await p.setContent(html);
await p.screenshot({ path: path.join(dir, 'grid.png'), fullPage: true }); await b.close(); console.log('grid ->', path.join(dir, 'grid.png'));
