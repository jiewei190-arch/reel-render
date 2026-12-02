// dev helper: screenshot rigtest.html  ->  node rigshot.mjs out.png [query]
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.dirname(new URL(import.meta.url).pathname), [out, query = ''] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, q.url.split('?')[0]); if (!p.startsWith(ROOT) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0);
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } }); pg.on('pageerror', e => console.log('[pageerror]', e.message));
await pg.goto(`http://localhost:${srv.address().port}/${process.env.PAGE || "rigtest.html"}?${query}`); await pg.waitForFunction(() => window.READY);
await pg.screenshot({ path: out }); await b.close(); srv.close();
