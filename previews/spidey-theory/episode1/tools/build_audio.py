# Episode 1 audio, all 11 sections in one pass -> ONE continuous, mastered narration+music track, plus per-section slices
#   python3 episode1/tools/build_audio.py            (≈ 15–25 min on CPU; Whisper small.en)
# Per section (build/ep1/<sec>/):
#   1. Whisper on the raw ElevenLabs take; the gaps before words that follow a "[pause]" in the script are the intended beats.
#   2. Tighten: intended beats -> 0.65 s, every other gap > 0.45 s -> 0.36 s. Cuts only inside silence, snapped to zero crossings,
#      joined with 15 ms equal-power crossfades; >= 0.18 s of silence kept on each side of every word. No time-stretch, no pitch shift.
#   3. Whisper again on the tightened take; if "pause" was spoken aloud, that word is cut out (replaced by the 0.65 s beat).
#   4. section_tl.py -> tl.json (shot-list ids); section length = narration + 0.4 s tail, so chapter breaks land at ~0.65–0.7 s.
# Global (build/ep1/global/): the sections' narration back to back (offsets = section starts), one music bed + SFX (audio/music.py),
# ducked mix mastered to -14 LUFS / TP <= -1 dBTP (audio/mix.py), QA (audio/qa.py), Whisper of the final mix vs the script.
# Then mix.wav / music.wav / words.json are sliced back per section (exact sample ranges), so every render and TikTok part uses the master.
import json, os, re, sys, subprocess, pathlib, difflib, numpy as np, soundfile as sf
R = pathlib.Path(__file__).resolve().parents[2]; EP = R / "episode1"; BE = R / "build" / "ep1"; SR = 48000
SECS = [("coldopen", "00_cold_open"), *[(f"ch{i}", f"{i:02d}_ch{i}") for i in range(1, 11)]]
CH = {"coldopen": "COLD OPEN", **{f"ch{i}": f"CH{i}" for i in range(1, 11)}}
from faster_whisper import WhisperModel
M = WhisperModel("small.en", device="cpu", compute_type="int8")
def whisper(x):
    a = x if SR == 16000 else np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), x).astype(np.float32)
    segs, _ = M.transcribe(a, word_timestamps=True, beam_size=5, language="en")
    return [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "p": round(w.probability, 2)} for s in segs for w in s.words]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
def paras(ch):
    out, cur = [], None
    for ln in (EP / "src" / "ep1.txt").read_text().splitlines():
        if ln.startswith("## "): cur = ln[3:].split("|")[0].strip()
        elif ln.startswith("> ") and cur == ch: out.append(ln[2:].strip())
    return out
def script_tokens(ps):   # tokens + flag "follows a [pause]"
    toks = []
    for p in ps:
        flag = False
        for t in re.findall(r"\[pause\]|[A-Za-z0-9'’]+", p):
            if t == "[pause]": flag = True; continue
            toks.append((norm(t), flag)); flag = False
    return toks
def align(toks, W):
    hw = [norm(w["w"]) for w in W]; sm = difflib.SequenceMatcher(None, [t for t, _ in toks], hw, autojunk=False); m = {}
    for a, b, n in sm.get_matching_blocks():
        for k in range(n): m[a + k] = b + k
    return m
def zc(x, i, r=96):   # nearest zero crossing within ±2 ms
    lo, hi = max(1, i - r), min(len(x) - 1, i + r); s = np.where(np.sign(x[lo - 1:hi - 1]) != np.sign(x[lo:hi]))[0]
    return lo + s[np.argmin(np.abs(s + lo - i))] if len(s) else i
def tighten(x, intended):
    hop = int(0.01 * SR); fr = np.sqrt(np.convolve(x ** 2, np.ones(hop) / hop, "same")[::hop] + 1e-12); sil = 20 * np.log10(fr) < -48
    gaps, i = [], 0
    while i < len(sil):
        if sil[i]:
            j = i
            while j < len(sil) and sil[j]: j += 1
            gaps.append((i * 0.01, j * 0.01)); i = j
        else: i += 1
    keep, pos, rep = [], 0, []
    for a, b in gaps:
        d = b - a
        if a < 0.05 or b > len(x) / SR - 0.05: continue
        beat = any(a - 0.3 <= t <= b + 0.3 for t in intended); tgt = 0.65 if beat else 0.36
        if d <= tgt + 0.02 or (not beat and d < 0.45): continue
        A, Bb = zc(x, int((a + tgt / 2) * SR)), zc(x, int((b - tgt / 2) * SR)); keep.append((pos, A)); pos = Bb; rep.append({"at": round(a, 2), "was": round(d, 2), "now": tgt, "beat": beat})
    keep.append((pos, len(x))); X = int(0.015 * SR); th = np.linspace(0, np.pi / 2, X); y = x[keep[0][0]:keep[0][1]].copy()
    for s, e in keep[1:]:
        seg = x[s:e]; y = np.concatenate([y[:-X], y[-X:] * np.cos(th) + seg[:X] * np.sin(th), seg[X:]])
    idx = np.where(np.abs(y) > 0.003)[0]; y = y[max(0, idx[0] - int(0.08 * SR)):idx[-1] + int(0.12 * SR)]
    y = np.concatenate([np.zeros(int(0.15 * SR), np.float32), y]); n = int(0.004 * SR); y[int(0.15 * SR):int(0.15 * SR) + n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n)
    return y.astype(np.float32), rep
report = {}
for sec, fn in SECS:
    B = BE / sec; B.mkdir(parents=True, exist_ok=True)
    if (B / "tl.json").exists() and (B / "narr.wav").exists() and (B / "report.json").exists(): report[sec] = json.load(open(B / "report.json")); print(sec, "done already", flush=True); continue   # resumable
    raw = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(R / "audio" / "ep1" / f"{fn}.mp3"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()
    ps = paras(CH[sec]); toks = script_tokens(ps); W0 = whisper(raw); m = align(toks, W0)
    intended = [W0[m[i]]["s"] for i, (_, f) in enumerate(toks) if f and i in m]
    y, rep = tighten(raw, intended); W = whisper(y)
    spoken = [w for w in W if norm(w["w"]) in ("pause", "pauses")]
    for w in spoken:   # "[pause]" read aloud -> cut the word out, keep a 0.65 s beat
        a, b = int((w["s"] - 0.05) * SR), int((w["e"] + 0.05) * SR); y = np.concatenate([y[:a], np.zeros(int(0.65 * SR), np.float32), y[b:]])
    if spoken: W = whisper(y)
    sf.write(B / "narr.wav", y, SR, subtype="FLOAT"); json.dump(W, open(B / "words.json", "w"), indent=0); json.dump(rep, open(B / "tighten.json", "w"), indent=1)
    subprocess.run([sys.executable, str(EP / "tools" / "section_tl.py"), sec], env={**os.environ, "BUILD": str(B)}, check=True)
    report[sec] = {"raw_s": round(len(raw) / SR, 2), "tight_s": round(len(y) / SR, 2), "beats": sum(r["beat"] for r in rep), "gaps_tightened": len(rep), "pause_spoken": len(spoken), "intended_found": len(intended), "intended_in_script": sum(f for _, f in toks)}
    json.dump(report[sec], open(B / "report.json", "w")); print(sec, report[sec], flush=True)
# ---- global: one continuous track
G = BE / "global"; G.mkdir(parents=True, exist_ok=True); off = 0.0; narr = []; shots = []; words = []; secs = []
for sec, _ in SECS:
    B = BE / sec; tl = json.load(open(B / "tl.json")); y, _ = sf.read(B / "narr.wav"); n = int(round(tl["total"] * SR)); y = np.pad(y, (0, max(0, n - len(y))))[:n]; narr.append(y)
    secs.append({"sec": sec, "start": round(off, 4), "total": tl["total"]})
    for s in tl["shots"]: shots.append({**s, "start": round(s["start"] + off, 4), "end": round(s["end"] + off, 4)})
    for w in json.load(open(B / "words.json")): words.append({**w, "s": round(w["s"] + off, 3), "e": round(w["e"] + off, 3)})
    off += n / SR
sf.write(G / "narr.wav", np.concatenate(narr).astype(np.float32), SR, subtype="FLOAT"); json.dump(words, open(G / "words.json", "w"), indent=0)
json.dump({"total": round(off, 4), "fps": 24, "sections": secs, "shots": shots}, open(G / "tl.json", "w"), indent=0); json.dump([], open(G / "tighten.json", "w"))
env = {**os.environ, "BUILD": str(G)}
for s in ("music.py", "mix.py", "qa.py"):
    if s != "qa.py" and (G / "mix.wav").exists() and os.environ.get("REUSE_MIX"): continue   # resume: keep a finished mix
    subprocess.run([sys.executable, str(R / "audio" / s)], env=env, check=True, stdout=subprocess.DEVNULL)
mix, _ = sf.read(G / "mix.wav"); mus, msr = sf.read(G / "music.wav"); Wf = whisper(mix.mean(1).astype(np.float32) if mix.ndim > 1 else mix.astype(np.float32)); json.dump(Wf, open(G / "words_final.json", "w"), indent=0)
# script vs final mix: every script word heard? any "pause" spoken?
allt = [t for sec, _ in SECS for t in script_tokens(paras(CH[sec]))]; mm = align(allt, Wf)
missing = [allt[i][0] for i in range(len(allt)) if i not in mm]; spoken_final = [w for w in Wf if norm(w["w"]) in ("pause", "pauses")]
qa = json.load(open(G / "audio_qa.json"))
for sc in secs:   # exact slices back into each section folder (the renders and TikTok parts use these)
    B = BE / sc["sec"]; a, b = int(round(sc["start"] * SR)), int(round((sc["start"] + sc["total"]) * SR)); sf.write(B / "mix.wav", mix[a:b], SR, subtype="FLOAT")
    sf.write(B / "music.wav", mus[int(sc["start"] * msr):int((sc["start"] + sc["total"]) * msr)], msr, subtype="FLOAT")
    json.dump([{**w, "s": round(w["s"] - sc["start"], 3), "e": round(w["e"] - sc["start"], 3)} for w in Wf if sc["start"] <= w["s"] < sc["start"] + sc["total"]], open(B / "words_final.json", "w"), indent=0)
summary = {"sections": report, "total_s": round(off, 2), "ebur128": qa["ebur128"], "silence_over_0.8s_in_voice": [p for p in qa.get("voice_pauses_over_0.6s", []) if p[1] > 0.8],
           "voice_over_music_dB": qa["voice_over_music_dB_while_speaking"], "script_words": len(allt), "script_words_not_heard": len(missing), "not_heard_sample": missing[:40], "pause_spoken_in_final": len(spoken_final)}
json.dump(summary, open(G / "summary.json", "w"), indent=1); print(json.dumps(summary, indent=1))
