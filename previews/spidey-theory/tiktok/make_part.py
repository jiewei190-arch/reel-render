# One Episode 1 TikTok/Shorts part (9:16) from a section build: <BUILD>/vertical.json + <BUILD>/vertical_mix.wav
#   BUILD=build/ep1/ch3 python3 tiktok/make_part.py --part 4 --from-para 0 --to-para 12 --hook "How Ned became" "the guy in the chair 🎧"
# Range = whole script paragraphs [from, to) of the section (cuts sit in the pause before a paragraph, -0.12 s before its first word),
# + a 1.0 s end card ("Part N+1 → follow so you don't miss it"; the last part: "Full video on YouTube") over the music bed fading out.
import argparse, json, os, pathlib, numpy as np, soundfile as sf
ap = argparse.ArgumentParser(); ap.add_argument("--part", type=int, required=True); ap.add_argument("--of", type=int, default=13)
ap.add_argument("--from-para", type=int, default=0); ap.add_argument("--to-para", type=int, default=None); ap.add_argument("--hook", nargs="+", required=True)
a = ap.parse_args(); B = pathlib.Path(os.environ["BUILD"]); TL = json.load(open(B / "tl.json")); P = TL["paras"]
x, SR = sf.read(B / "mix.wav"); mu, msr = sf.read(B / "music.wav"); W = json.load(open(B / "words.json"))
t0 = P[a.from_para]["start"] if a.from_para > 0 else 0.0
t1 = P[a.to_para]["start"] if a.to_para is not None and a.to_para < len(P) else TL["total"] - 0.6
END = 1.0; VT_ = float(os.environ.get('VOICE_TAIL', '0'))   # voice runs this far past t1 (under the end card's fade-in) so the last word is never clipped
seg = x[int(t0 * SR):int((t1 + VT_) * SR)].copy(); n = int(0.012 * SR); seg[:n] *= np.linspace(0, 1, n)[:, None] if seg.ndim > 1 else np.linspace(0, 1, n)
# end card: the music bed (same level as under the voice's pauses: weight 0.17 in mix.py) continuing from t1, faded out; equal-power join
BG = float(os.environ.get('BED_GAIN', '0'))   # music level in the master mix (mix.py weight 0.17 x master gain); 0 = old level-matching
bed = mu[int((t1 + VT_) * msr):int((t1 + END + 0.1) * msr)] * 0.17 * (BG or 1.0)
if msr != SR: import scipy.signal as ss; bed = ss.resample(bed, int(len(bed) * SR / msr))
if bed.ndim == 1 and seg.ndim > 1: bed = np.repeat(bed[:, None], seg.shape[1], 1)
bed = bed[:int((END - VT_) * SR)]; bed *= np.linspace(1, 0, len(bed))[:, None] if bed.ndim > 1 else np.linspace(1, 0, len(bed))
if not BG: g = np.sqrt(np.mean(seg[-int(0.3 * SR):] ** 2) + 1e-12) / (np.sqrt(np.mean(bed[:int(0.3 * SR)] ** 2)) + 1e-12); bed *= min(1.5, max(0.5, g))
X = int(0.06 * SR); th = np.linspace(0, np.pi / 2, X); th = th[:, None] if seg.ndim > 1 else th
out = np.concatenate([seg[:-X], seg[-X:] * np.cos(th) + bed[:X] * np.sin(th), bed[X:]]); sf.write(B / "vertical_mix.wav", out.astype(np.float32), SR, subtype="FLOAT")
dur = (t1 - t0) + END; nxt = ["Part %d →" % (a.part + 1), "follow so you", "don't miss it"] if a.part < a.of else ["Full video", "on YouTube ▶"]
words = [{"w": w["w"].strip(), "s": round(w["s"] - t0, 3), "e": round(w["e"] - t0, 3)} for w in W if t0 - 0.02 <= w["s"] and w["e"] <= t1 + 0.02]
json.dump({"fps": 24, "total": round(dur, 4), "hook": a.hook, "part": f"Part {a.part}", "endcard": nxt, "endcard_dur": END,
           "segments": [{"v": 0.0, "src": t0, "dur": round(t1 - t0, 4)}, {"v": round(t1 - t0, 4), "src": t1, "dur": END, "hold": True, "holdAt": round(t1 - 0.05, 3)}], "words": words},
          open(B / "vertical.json", "w"), indent=1)
print(f"part {a.part}: {t0:.2f}-{t1:.2f}s + {END}s end card = {dur:.1f}s, {len(words)} words")
