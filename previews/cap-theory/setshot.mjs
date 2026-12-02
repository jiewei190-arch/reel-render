// dev helper: node episode1/setshot.mjs out.png "set|x,y,z,tx,ty,tz,fov" ["set|cam" ...]  -> one PNG per view (out_1.png ...) + out.png contact sheet
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'); const [out, ...views] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const shots = [];
for (const [i, v] of views.entries()) { const [set, cam] = v.split('|'); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } }); pg.on('pageerror', e => console.log('[pageerror]', set, e.message));
  await pg.goto(`http://localhost:${srv.address().port}/player.html?set=${set}&cam=${cam}&ss=${process.env.SS || 1}`); await pg.waitForFunction('window.READY===true||!!window.BOOT_ERROR', null, { timeout: 90000 }); const be = await pg.evaluate('window.BOOT_ERROR'); if (be) { console.log('BOOT_ERROR', be); continue; }
  await pg.evaluate(() => window.renderFrame(0)); const f = out.replace(/\.png$/, `_${i + 1}.png`); await pg.screenshot({ path: f }); shots.push(f); await pg.close(); }
await b.close(); srv.close(); console.log(shots.join('\n'));
