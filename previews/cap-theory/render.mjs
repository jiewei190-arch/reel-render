// render.mjs — deterministic frame renderer: headless Chromium draws frame f via window.renderFrame(f), screenshots are piped to ffmpeg.
// Approach adapted from whatif/aitrends-2d-studio/render.mjs (origin/iawaken/toon3d-fx). Parallel workers each render a contiguous chunk.
//   node render.mjs                       -> build/video_silent.mp4
//   node render.mjs --from 40 --to 50     -> build/preview.mp4
//   node render.mjs --stills 3,12.5,40    -> build/stills/*.png + build/stills/sheet.png
//   node render.mjs --thumb               -> thumbnail.png (1280x720)
// PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers (pre-installed; never `playwright install`).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.dirname(fileURLToPath(import.meta.url)), HERE = ROOT, BUILD = path.join(HERE, 'build'); fs.mkdirSync(BUILD, { recursive: true });
const args = {}; { const a = process.argv.slice(2); for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) { const k = a[i].slice(2); args[k] = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true; } }
const TYPES = { '.mjs': 'text/javascript', '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(res); }).listen(0);
const PORT = server.address().port; const VQ = (args.vertical ? 'vertical=1&' : '') + (args.build ? `build=${args.build}&` : '') + (args.shots ? `shots=${args.shots}&` : '');   // --build <dir> --shots <module>: one Episode section   // --vertical: 9:16 TikTok/Shorts cut
const LAUNCH = { args: ['--disable-dev-shm-usage', '--force-color-profile=srgb', ...(process.env.SWIFTSHADER ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11', '--enable-gpu']), '--ignore-gpu-blocklist'] };
async function open(browser, qs = '') { const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } }); page.on('pageerror', e => console.log('[pageerror]', e.message)); await page.goto(`http://localhost:${PORT}/player.html?${qs}`); await page.waitForFunction('window.READY===true||!!window.BOOT_ERROR', null, { timeout: 60000 }); const be = await page.evaluate('window.BOOT_ERROR'); if (be) throw new Error(be); const [w, h] = await page.evaluate('window.OUT'); await page.setViewportSize({ width: w, height: h }); return page; }
const shot = (page, f, type = 'jpeg') => page.evaluate(i => window.renderFrame(i), f).then(() => page.screenshot({ type, ...(type === 'jpeg' ? { quality: 95 } : {}) }));
const t0 = Date.now(); const el = () => ((Date.now() - t0) / 1000).toFixed(1) + 's';
try {
  if (args.thumb) { const b = await chromium.launch(LAUNCH); const p = await open(b, 'thumb=1&t=' + (args.t || 2)); const img = await shot(p, 0, 'png'); fs.writeFileSync(path.join(HERE, 'thumbnail.png'), img); console.log('thumbnail.png', el()); await b.close(); }
  else if (args.stills) {
    const b = await chromium.launch(LAUNCH); const p = await open(b, VQ + (args.scale ? 'scale=' + args.scale : '')); const dir = path.join(BUILD, 'stills'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const ts = String(args.stills).split(',').map(Number); const items = [];
    const FMT = args.format === 'png' ? 'png' : 'jpeg'; for (const t of ts) { const img = await shot(p, Math.round(t * 24), FMT); fs.writeFileSync(path.join(dir, `t${t.toFixed(2)}.${FMT === 'png' ? 'png' : 'jpg'}`), img); items.push({ t, img }); }
    console.log('errors:', await p.evaluate('window.ERRORS.slice(0,10)'));
    const cols = +(args.cols || 4), cw = 470; const sp = await b.newPage({ viewport: { width: cols * (cw + 10) + 10, height: 300 } });
    await sp.setContent(`<body style="margin:0;background:#111;font:600 16px sans-serif;color:#ddd"><div style="display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:10px;padding:10px">${items.map(it => `<div><img src="data:image/${args.format === 'png' ? 'png' : 'jpeg'};base64,${it.img.toString('base64')}" style="width:${cw}px;display:block"><div>${it.t.toFixed(1)} s</div></div>`).join('')}</div></body>`);
    await sp.screenshot({ path: path.join(dir, 'sheet.png'), fullPage: true }); await b.close(); console.log('stills', items.length, el());
  } else {
    const b0 = await chromium.launch(LAUNCH); const p0 = await open(b0, VQ); const total = await p0.evaluate('window.TOTAL_FRAMES'); await b0.close();
    const f0 = Math.round((+args.from || 0) * 24), f1 = args.to ? Math.min(total, Math.round(+args.to * 24)) : total;
    // RESUMABLE: frames go into 48-frame chunk files (c<start>.mp4 + c<start>.ok when complete) under <out dir>/parts_<mode>;
    // a restart (same command) skips finished chunks. Workers pull chunks from a shared queue. --fresh clears old chunks.
    const NW = +(args.workers || Math.max(1, os.cpus().length - 1)); const OUTD = args.build ? path.resolve(HERE, args.build) : BUILD;
    const parts = path.join(OUTD, `parts_${args.vertical ? 'v' : 'h'}_${f0}_${f1}`); if (args.fresh) fs.rmSync(parts, { recursive: true, force: true }); fs.mkdirSync(parts, { recursive: true });
    const CH = 48, chunks = []; for (let a = f0; a < f1; a += CH) chunks.push([a, Math.min(f1, a + CH)]);
    const todo = chunks.filter(([a]) => !fs.existsSync(path.join(parts, `c${String(a).padStart(6, '0')}.ok`)));
    let done = (chunks.length - todo.length) * CH; const errs = new Set(); console.log(`frames ${f0}-${f1} on ${NW} workers; ${chunks.length - todo.length}/${chunks.length} chunks already done`);
    const work = async () => { if (!todo.length) return; const br = await chromium.launch(LAUNCH); const page = await open(br, VQ);
      while (todo.length) { const [a, b] = todo.shift(); const nm = path.join(parts, `c${String(a).padStart(6, '0')}`);
        const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '24', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '24', nm + '.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
        for (let f = a; f < b; f++) { const img = await shot(page, f); if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r)); if (++done % 96 === 0) console.log(`  ${done}/${f1 - f0}  ${el()}`); }
        ff.stdin.end(); await new Promise(r => ff.on('close', r));
        if (await page.evaluate('!!window.CTX_LOST || (window.renderer && window.renderer.getContext().isContextLost())')) { console.error(`WEBGL CONTEXT LOST in chunk ${a}: not marked done; re-run this command (fewer workers / one render at a time)`); fs.rmSync(nm + '.mp4', { force: true }); process.exitCode = 2; break; }
        fs.writeFileSync(nm + '.ok', ''); }
      (await page.evaluate('window.ERRORS')).forEach(e => errs.add(e)); await br.close(); };
    await Promise.all([...Array(NW)].map(() => work()));
    fs.writeFileSync(path.join(parts, 'list.txt'), chunks.map(([a]) => `file '${path.join(parts, `c${String(a).padStart(6, '0')}.mp4`)}'`).join('\n'));
    const out = path.join(args.build ? path.resolve(HERE, args.build) : BUILD, args.vertical ? (args.from || args.to ? 'vertical_preview.mp4' : 'vertical_silent.mp4') : (args.from || args.to ? 'preview.mp4' : 'video_silent.mp4'));
    await new Promise((res, rej) => spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(parts, 'list.txt'), '-c', 'copy', out], { stdio: 'inherit' }).on('close', c => (c ? rej(new Error('concat')) : res())));
    if (errs.size) console.log('scene errors:', [...errs].slice(0, 20)); console.log('done', out, el());
  }
} catch (e) { console.error('RENDER FAILED', e.message); process.exitCode = 1; } finally { server.close(); }
