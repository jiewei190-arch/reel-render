// node kits/artstyles/grid.mjs previews/styles  -> previews/styles/grid.png (4x2 labelled grid of the 8 stills)
import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const dir = path.resolve(process.argv[2] || 'previews/styles');
const names = ['1-stained-glass', '2-cross-stitch', '3-blueprint', '4-popup-papercraft', '5-shadow-puppets', '6-woodblock', '7-neon', '8-mosaic'];
const label = { '1-stained-glass': 'Stained glass', '2-cross-stitch': 'Cross-stitch', '3-blueprint': 'Blueprint', '4-popup-papercraft': 'Pop-up papercraft', '5-shadow-puppets': 'Shadow puppets', '6-woodblock': 'Woodblock print', '7-neon': 'Neon sign', '8-mosaic': 'Ancient mosaic' };
const cw = 405, ch = 720;
const html = `<html><body style="margin:0;background:#141414;font:700 30px 'DejaVu Sans',sans-serif;color:#f2f2f2"><div style="display:grid;grid-template-columns:repeat(4,${cw}px);gap:18px;padding:18px">${names.map((n, i) =>
  `<div><img src="data:image/png;base64,${fs.readFileSync(path.join(dir, n + '.png')).toString('base64')}" style="width:${cw}px;height:${ch}px;display:block;border-radius:6px"><div style="padding:10px 4px 2px"><span style="display:inline-block;background:#ffd21f;color:#141414;border-radius:6px;padding:0 10px;margin-right:10px">${i + 1}</span>${label[n]}</div></div>`).join('')}</div></body></html>`;
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium' });
const p = await b.newPage({ viewport: { width: 4 * cw + 5 * 18, height: 400 } }); await p.setContent(html);
await p.screenshot({ path: path.join(dir, 'grid.png'), fullPage: true }); await b.close(); console.log('grid ->', path.join(dir, 'grid.png'));
