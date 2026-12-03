// still.mjs: renders style.html?look=X to style_frames/X.png (1080x1920)
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'); const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('Content-Type', types[path.extname(p)] || 'application/octet-stream'); r.end(d); }); }).listen(0);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const look of (process.argv[2] || 'A,B,C').split(',')) { const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', e => console.log('[err]', e.message)); pg.on('console', m => { if (m.type() === 'error') console.log('[c]', m.text().slice(0, 300)); });
  const t = Date.now(); await pg.goto(`http://localhost:${srv.address().port}/style.html?look=${look}&ss=${process.argv[3] || 1.5}`); await pg.waitForFunction('window.READY===true||!!window.BOOT_ERROR', null, { timeout: 300000 });
  const be = await pg.evaluate('window.BOOT_ERROR'); if (be) console.log('BOOT_ERROR', be); await pg.locator('#out').screenshot({ path: path.join(root, 'style_frames', look + '.png') }); console.log(look, Date.now() - t, 'ms'); await pg.close(); }
await b.close(); srv.close();
