# london-beer-flood: render status

**Output:** `out/london-beer-flood.mp4`, 1080x1920, 30 fps, H.264 CRF 20 + AAC 192k (48 kHz stereo), 23.5 MB.
**Duration:** 34.30 s (VO 33.23 s + 1.07 s tail). 13 contiguous shots, retimed to `timeline/words.json`.
**Alignment:** faster-whisper `small`, 86/89 script words matched (97 %).

## Loudness (ffmpeg ebur128, peak=true, on the final mp4)
- Integrated: **-14.0 LUFS**
- True peak: **-2.0 dBTP**
- LRA: 4.3 LU
- Mix: VO on top. The music is ducked under the VO by `audio/mix.py`'s voice-envelope sidechain (-9 dB while the narrator speaks). SFX sit about 8 dB under the voice. The master is `build/mix_raw.wav`, then 4x-oversampled `volume=+12.4dB` and `alimiter` (limit 0.76), measured as above. `mix.py`'s single-pass loudnorm only reached -15.1 LUFS, so this re-master replaced it.

## Music
`audio/music_bed.wav`, built by `audio/make_bed.py` from kit beds with 0.6 s crossfades: `toon3d:curious` (0–7.4 s) → `toon3d:tense` (7.4–24.45 s) → `toon3d:sad` (24.45–30.5 s, aftermath + inquest) → `toon3d:curious` (30.5 s–end, the tax-refund punchline).

## New kit code (reusable)
- `kits/toon3d/liquid.js` (new FX): `beerWave` (a curling extruded wave with an irregular crest, cream foam churn and spray, crest facing +Z), `beerPool` (a flood surface you can raise, with flowing streaks and floating foam), `torrent` (a parabolic gushing stream that grows with `setFlow`), `splash` (a looping droplet fountain). `LQ.BEER` colours; pass `color`/`foam` for water or mud.
- `kits/toon3d/london.js` (Georgian London pack; it registers into `SETS`):
  - Sets: `georgianStreet` (a narrow St Giles street between soot-brick terraces, a sunken basement area with railings and steps, laundry lines, a lamp, a cart, a closing house and a plain spire; `dusk`/`lit` variant), `brewery` (the vat hall: 4 giant vats, a catwalk, posts and beams, high windows with light shafts, barrels, a ladder), `breweryYard` (the brick brewery front, big doors, a generic horseshoe sign, a cart and barrels, and a burstable wall panel), `woodRoom` (`court`: coroner's bench and jury box; `office`: desk, ledger, strongbox and shelves).
  - Props: `terrace` (a textured Georgian house front with sash windows, door and fanlight, parapet, chimney pots and an optional basement), `vat` (staves on pivots with `setBurst(k, age)`, iron hoops), `brickPanel` (`setBulge`/`burst` with ballistic bricks), `horseshoeSign`, `lantern`, `laundryLine`, `railing`, `topHat`, `bowler`, `wearHat(bean, hat)`, `coinPouch`, `coin`, `ledger`, `ladder`, `catwalk`, textures `LTEX.brick/flag/panel/boards`.

## Deviations from script.md
- 13 shots instead of 12. The inquest is split in two: s11 (VERDICT card + a "CASE CLOSED" stamp) and s12 ("Nobody was blamed": the jury shrugs).
- s02 (the sniff + `question`) plays on "Of beer." instead of a silent beat. The VO has no pause long enough there, so the hook's punchline lands on the reaction.
- s01: the hook title "A TSUNAMI / OF BEER" is drawn big at the top from frame 1 (the 1-3 word VO captions run underneath at 70 % height).
- Courtroom: a new wood-panelled `woodRoom('court')` set replaces a re-dressed `romanHouse`, which still read as Roman. The office (s12 in the script) uses `woodRoom('office')`.
- s06 counter shows `1,000,000+` (value + suffix) and not the literal `prefix: '1,000,000+'`.
- s10: the 8 DEAD card plays over the dusk aftermath. The lanterns are warm glows on the neighbours. No bodies are shown anywhere.
- s13: "TAX REFUNDED" carries the line "by Parliament" (true: Parliament refunded the excise duty). The end card is a small "THE LONDON BEER FLOOD · 1814" tag.
- The sign reads only "BREWERY" with a generic horseshoe. No real brewery name or logo appears anywhere.

## Known limitations (for a human eye)
- s04: at the burst the main gush passes in front of the worker's face for a few frames, and the flash briefly washes the frame white (intended).
- s09: the basement "area" reads as beer pouring down past the railings. The basement window itself is mostly hidden by the rising beer.
- Molly's bun hairstyle reads a little like a brown cap in the close-up.

## Description
On 17 October 1814, a 22-foot vat of porter burst at a London brewery and sent a wave of beer through the streets of St Giles. The verdict: an act of God.
Sources: Wikipedia; Historic UK; Zythophile; Londonist.
Voice is synthetic.

## Rebuild
```
cd whatif/aitrends-2d-studio && export CHROMIUM_PATH=/opt/pw-browsers/chromium
python3 projects/london-beer-flood/audio/make_bed.py
node render.mjs --project projects/london-beer-flood --workers 4 --crf 20        # ~5 min on 4 vCPU
python3 audio/mix.py --project projects/london-beer-flood                         # writes build/mix_raw.wav
# master: aresample=192000,volume=12.4dB,alimiter=limit=0.76:attack=1:release=60:level=disabled,aresample=48000 -> mux with -c:v copy
```
