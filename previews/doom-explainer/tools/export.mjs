// export.mjs — writes editable SVG sources: one full-frame SVG per proof still + each background module (frame 0, no actors).
// node tools/export.mjs 60,170,290,400,540,705
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { renderProof } from '../engine/proof.js'; import { SETS } from '../engine/sets.js'; import { compose, svgDoc } from '../engine/stage.js'; import { resetUid } from '../engine/core.js';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const frames = (process.argv[2] || '60,170,290,400,540,705').split(',').map(Number);
const sd = path.join(ROOT, 'proof/stills'); fs.mkdirSync(sd, { recursive: true });
for (const f of frames) fs.writeFileSync(path.join(sd, `f${String(f).padStart(3, '0')}.svg`), svgDoc(renderProof(f), 1920, 1080, '../../fonts/nunito-latin-900-normal.woff2'));
const bd = path.join(ROOT, 'assets/backgrounds'); fs.mkdirSync(bd, { recursive: true });
for (const [n, fn] of Object.entries(SETS)) { resetUid(); fs.writeFileSync(path.join(bd, n + '.svg'), svgDoc(compose({ set: fn(0) }))); }
console.log('svg stills', frames.length, 'backgrounds', Object.keys(SETS).length);
