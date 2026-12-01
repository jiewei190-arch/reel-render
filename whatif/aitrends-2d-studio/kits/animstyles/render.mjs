// kits/animstyles/render.mjs — render one animation style of the banana-peel mini-scene (headless Chromium -> ffmpeg).
//   node kits/artstyles/render.mjs --style 1-stained-glass --still 1.45 --out previews/styles/1-stained-glass.png
//   node kits/artstyles/render.mjs --style 1-stained-glass --video --out previews/styles/1-stained-glass.mp4 [--dur 3.5] [--scale 0.5]
// Linux cloud: PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers (pre-installed Chromium; never `playwright install`). Uses SwiftShader.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = {}; { const a = process.argv.slice(2); for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) { const k = a[i].slice(2); args[k] = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true; } }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.gltf': 'model/gltf+json', '.png': 'image/png', '.bin': 'application/octet-stream' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
}).listen(0);
const PORT = server.address().port, scale = +(args.scale || 1), W = Math.round(1080 * scale), H = Math.round(1920 * scale);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
try {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on('pageerror', e => console.log('[pageerror]', e.message)); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text().slice(0, 400)); });
  await page.goto(`http://localhost:${PORT}/kits/animstyles/harness.html?style=${args.style}`);
  await page.waitForFunction('window.READY === true || !!window.BOOT_ERROR', null, { timeout: 180000 });
  const err = await page.evaluate('window.BOOT_ERROR'); if (err) throw new Error(err);
  const fps = await page.evaluate('window.FPS');
  const out = path.resolve(args.out); fs.mkdirSync(path.dirname(out), { recursive: true });
  const grab = (type) => page.screenshot({ type, ...(type === 'jpeg' ? { quality: 95 } : {}), clip: { x: 0, y: 0, width: W, height: H } });
  if (args.stills) {           // contact strip of several times (layout check)
    const ts = String(args.stills).split(','), tmp = out.replace(/\.png$/, '');
    for (const [i, t] of ts.entries()) { await page.evaluate(t => window.renderFrame(t), +t); fs.writeFileSync(`${tmp}_${i}.png`, await grab('png')); }
    await new Promise(r => spawn('ffmpeg', ['-y', '-v', 'error', ...ts.flatMap((_, i) => ['-i', `${tmp}_${i}.png`]), '-filter_complex', `hstack=inputs=${ts.length}`, out]).on('close', r));
    ts.forEach((_, i) => fs.rmSync(`${tmp}_${i}.png`)); console.log('strip ->', out);
  } else if (args.still !== undefined) {
    const ms = await page.evaluate(t => window.renderFrame(t), +args.still); fs.writeFileSync(out, await grab('png'));
    console.log(`${args.style}: still ${args.still}s -> ${out}  (${ms.toFixed(0)} ms/frame)`);
  } else {
    const dur = +(args.dur || 5.6), N = Math.round(dur * 24);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '24', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    let tot = 0, last = null, last_img = null; const t0 = Date.now();
    for (let f = 0; f < N; f++) {
      const step = 24 / fps, fq = Math.floor(f / step) * step;            // 12 fps styles hold each drawing for 2 frames
      if (fq !== last) { tot += await page.evaluate(t => window.renderFrame(t), fq / 24); last = fq; ff.stdin.write(last_img = await grab('jpeg')); }
      else ff.stdin.write(last_img);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    if (args.audio) {   // mux the style's mixed soundtrack
      const tmp = out.replace(/\.mp4$/, '.silent.mp4'); fs.renameSync(out, tmp);
      await new Promise(r => spawn('ffmpeg', ['-y', '-v', 'error', '-i', tmp, '-i', path.resolve(args.audio), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' }).on('close', r));
      fs.rmSync(tmp);
    }
    const drawn = Math.ceil(N / (24 / fps));
    console.log(`${args.style}: ${N} frames -> ${out}  (${(tot / drawn).toFixed(0)} ms GPU/frame, ${((Date.now() - t0) / N).toFixed(0)} ms wall/frame)`);
  }
} catch (e) { console.error('RENDER FAILED:', e.message); process.exitCode = 1; }
finally { await browser.close(); server.close(); }
