// render.mjs — deterministic frame renderer: headless Chromium draws frame f via window.renderFrame(f); screenshots are piped to ffmpeg.
// Pipeline adapted from previews/spidey-theory/render.mjs (resumable 48-frame chunks, parallel workers).
//   node render.mjs                     -> build/proof_silent.mp4
//   node render.mjs --stills 40,150,...  (frame numbers) -> build/stills/*.png + contact sheet
// Uses the pre-installed Chromium (never `playwright install`).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const LAUNCH = { args: ['--disable-dev-shm-usage', '--force-color-profile=srgb', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] };
const HERE = path.dirname(fileURLToPath(import.meta.url)), BUILD = path.join(HERE, 'build'); fs.mkdirSync(BUILD, { recursive: true });
const args = {}; { const a = process.argv.slice(2); for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) { const k = a[i].slice(2); args[k] = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true; } }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
const server = http.createServer((req, res) => { const p = path.join(HERE, decodeURIComponent(req.url.split('?')[0])); if (!p.startsWith(HERE) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(res); }).listen(0);
const PORT = server.address().port;
const QS = (args.short ? 'short=' + args.short + '&' : '') + (args.part ? 'part=' + args.part + '&' : '') + (args.vertical ? 'vertical=1&' : '') + (args.timeline ? 'timeline=' + args.timeline + '&' : '') + (args.ss ? 'ss=' + args.ss + '&' : '');
async function open(browser) { const page = await browser.newPage({ viewport: args.vertical ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 } }); page.on('pageerror', e => console.log('[pageerror]', e.message)); await page.goto(`http://localhost:${PORT}/player.html?${QS}`); await page.waitForFunction('window.READY===true||!!window.BOOT_ERROR', null, { timeout: 120000 }); const be = await page.evaluate('window.BOOT_ERROR'); if (be) throw new Error(be); return page; }
const withTimeout = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout: ' + what)), ms))]);
const shot = (page, f, type = 'jpeg') => withTimeout(page.evaluate(i => window.renderFrame(i), f), 90000, 'frame ' + f).then(() => page.locator('#out').screenshot({ type, ...(type === 'jpeg' ? { quality: 96 } : {}) }));
let FPS = 30; const t0 = Date.now(); const FT = []; const el = () => ((Date.now() - t0) / 1000).toFixed(1) + 's';
try {
  if (args.stills) {
    const b = await chromium.launch(LAUNCH); const p = await open(b); FPS = await p.evaluate('window.FPS'); const dir = path.join(BUILD, 'stills'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const fs_ = String(args.stills).split(',').map(Number); const items = [];
    for (const f of fs_) { const img = await shot(p, f, 'png'); const n = path.join(dir, `f${String(f).padStart(3, '0')}.png`); fs.writeFileSync(n, img); items.push({ f, img }); }
    console.log('errors:', await p.evaluate('window.ERRORS.slice(0,10)'));
    const cols = +(args.cols || 3), cw = 600; const sp = await b.newPage({ viewport: { width: cols * (cw + 12) + 12, height: 300 } });
    await sp.setContent(`<body style="margin:0;background:#15171a;font:700 18px sans-serif;color:#ddd"><div style="padding:12px 12px 0">SILENT VISUAL PROOF — contact sheet (frame @${FPS}fps)</div><div style="display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:12px;padding:12px">${items.map(it => `<div><img src="data:image/png;base64,${it.img.toString('base64')}" style="width:${cw}px;display:block"><div style="padding-top:4px">f${it.f} · ${(it.f / FPS).toFixed(2)} s</div></div>`).join('')}</div></body>`);
    await sp.screenshot({ path: path.join(dir, 'contact_sheet.png'), fullPage: true }); await b.close(); console.log('stills', items.length, el());
  } else {
    const b0 = await chromium.launch(LAUNCH); const p0 = await open(b0); const total = await p0.evaluate('window.TOTAL_FRAMES'); FPS = await p0.evaluate('window.FPS'); await b0.close();
    const f0 = +(args.from || 0), f1 = Math.min(total, +(args.to || total));
    const NW = +(args.workers || Math.max(1, os.cpus().length - 1)); const parts = path.join(BUILD, `parts_${(args.out || "main").replace(/\.mp4$/, "")}_${f0}_${f1}`); if (args.fresh) fs.rmSync(parts, { recursive: true, force: true }); fs.mkdirSync(parts, { recursive: true });
    const CH = 48, chunks = []; for (let a = f0; a < f1; a += CH) chunks.push([a, Math.min(f1, a + CH)]);
    const todo = chunks.filter(([a]) => !fs.existsSync(path.join(parts, `c${String(a).padStart(6, '0')}.ok`))); let done = 0; const errs = new Set();
    console.log(`frames ${f0}-${f1} on ${NW} workers; ${chunks.length - todo.length}/${chunks.length} chunks already done`);
    const work = async () => { if (!todo.length) return; const br = await chromium.launch(LAUNCH); const page = await open(br);
      while (todo.length) { const [a, b] = todo.shift(); const nm = path.join(parts, `c${String(a).padStart(6, '0')}`);
        const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '10', '-pix_fmt', 'yuv420p', '-r', String(FPS), nm + '.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
        for (let f = a; f < b; f++) { const img = await shot(page, f); if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r)); if (++done % 96 === 0) console.log(`  ${done}/${f1 - f0}  ${el()}`); }
        ff.stdin.end(); await new Promise(r => ff.on('close', r)); fs.writeFileSync(nm + '.ok', ''); }
      (await page.evaluate('window.ERRORS')).forEach(e => errs.add(e)); FT.push(...await page.evaluate('window.FRAME_MS')); await br.close(); };
    await Promise.all([...Array(NW)].map(() => work()));
    fs.writeFileSync(path.join(parts, 'list.txt'), chunks.map(([a]) => `file '${path.join(parts, `c${String(a).padStart(6, '0')}.mp4`)}'`).join('\n'));
    const out = path.join(BUILD, args.out || (args.from || args.to ? 'preview.mp4' : 'proof_silent.mp4'));
    // final: ONE constant-frame-rate H.264 High encode over the concatenated chunks (uniform GOP = 2 s, 2 B-frames, no scene-cut GOP jitter)
    await new Promise((res, rej) => spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(parts, 'list.txt'), '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-fps_mode', 'cfr', '-g', String(FPS * 2), '-keyint_min', String(FPS), '-sc_threshold', '0', '-bf', '2', '-movflags', '+faststart', out], { stdio: 'inherit' }).on('close', c => (c ? rej(new Error('final encode')) : res())));
    fs.writeFileSync(out.replace(/\.mp4$/, '.frametimes.json'), JSON.stringify(FT.sort((a, b) => a[0] - b[0])));
    if (errs.size) { console.log('scene errors:', [...errs].slice(0, 20)); process.exitCode = 3; } console.log('done', out, el());
  }
} catch (e) { console.error('RENDER FAILED', e.message); process.exitCode = 1; } finally { server.close(); }
