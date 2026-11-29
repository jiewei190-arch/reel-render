// render.mjs — deterministic headless renderer: Chromium (Canvas2D) -> PNG frames -> ffmpeg.
//   node render.mjs                         full clip -> out/test.mp4
//   node render.mjs --stills 1.2,5,9.5      PNG stills at global seconds -> out/stills/
//   node render.mjs --sheet                 12-frame contact sheet -> out/contact_sheet.png
//   options: --workers N (default 4)  --crf 18
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'out'); fs.mkdirSync(OUT, { recursive: true });
const args = {}; { const a = process.argv.slice(2); for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) { const k = a[i].slice(2); args[k] = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true; } }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
}).listen(0);
const URL_ = `http://127.0.0.1:${server.address().port}/index.html` + (args.recipe ? `?recipe=${args.recipe}` : '');
const LAUNCH = process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {};

async function open(browser) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  page.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text()); });
  await page.goto(URL_);
  await page.waitForFunction('window.READY === true || !!window.BOOT_ERROR', null, { timeout: 120000 });
  const err = await page.evaluate('window.BOOT_ERROR'); if (err) throw new Error(err);
  return page;
}
const grab = async (page, f) => { await page.evaluate(i => window.renderFrame(i), f); return page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1080, height: 1920 } }); };
const run = (cmd, a) => { const r = spawnSync(cmd, a, { stdio: 'inherit' }); if (r.status) throw new Error(cmd + ' failed'); };

const t0 = Date.now();
if (args.stills || args.sheet) {
  const browser = await chromium.launch(LAUNCH); const page = await open(browser);
  const total = await page.evaluate('window.TOTAL_FRAMES');
  const frames = args.sheet ? [...Array(12)].map((_, i) => Math.round((i + 0.5) * total / 12)) : String(args.stills).split(',').map(s => Math.min(total - 1, Math.round(+s * 24)));
  const dir = path.join(OUT, args.sheet ? 'sheet' : (args.recipe ? 'rig' : 'stills')); fs.mkdirSync(dir, { recursive: true });
  const files = [];
  for (const f of frames) { const p = path.join(dir, `f${String(f).padStart(4, '0')}.png`); fs.writeFileSync(p, await grab(page, f)); files.push(p); console.log('wrote', path.relative(ROOT, p)); }
  await browser.close();
  if (args.sheet) { // 6x2 grid, each tile 360x640
    run('ffmpeg', ['-y', '-v', 'error', ...files.flatMap(f => ['-i', f]), '-filter_complex', files.map((_, i) => `[${i}]scale=360:640[s${i}]`).join(';') + ';' + files.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=12:layout=${[...Array(12)].map((_, i) => `${(i % 6) * 360}_${Math.floor(i / 6) * 640}`).join('|')}`, path.join(OUT, 'contact_sheet.png')]);
    console.log('wrote out/contact_sheet.png');
  }
} else {
  const b0 = await chromium.launch(LAUNCH); const p0 = await open(b0); const total = await p0.evaluate('window.TOTAL_FRAMES'); await b0.close();
  const N = +(args.workers || 4); const chunk = Math.ceil(total / N); const parts = []; let done = 0;
  console.log(`rendering ${total} frames with ${N} workers`);
  await Promise.all([...Array(N)].map(async (_, k) => {
    const a = k * chunk, b = Math.min(total, a + chunk); if (a >= b) return;
    const browser = await chromium.launch(LAUNCH); const page = await open(browser);
    const out = path.join(OUT, `part_${k}.mp4`); parts[k] = out;
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '24', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(args.crf || 18), '-pix_fmt', 'yuv420p', '-r', '24', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = a; f < b; f++) { const img = await grab(page, f); if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r)); if (++done % 24 === 0) console.log(`  ${done}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();
  }));
  const list = path.join(OUT, 'parts.txt'); fs.writeFileSync(list, parts.filter(Boolean).map(p => `file '${p}'`).join('\n'));
  run('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', path.join(OUT, 'test.mp4')]);
  parts.filter(Boolean).forEach(p => fs.rmSync(p)); fs.rmSync(list);
  console.log(`wrote out/test.mp4 (${total} frames)`);
}
console.log(`time: ${((Date.now() - t0) / 1000).toFixed(1)} s`);
server.close();
