"""build.py — narration assembly for the Fortnite explainer (ONE continuous track).
1. decode each chapter MP3 (48 kHz mono float)
2. detect silences (20 ms RMS < -45 dBFS); every pause is tightened to 0.35 s (intended beats >= 0.75 s raw -> 0.65 s)
   cuts happen only inside silence, at zero crossings, with a 15 ms equal-power crossfade; no time-stretch, no pitch change
3. chapters are joined with a 0.65 s break; 0.15 s lead-in
4. raw Whisper word times are mapped through the exact cut map -> build/words_final.json
5. every script beat is aligned to the words (difflib over normalised tokens) -> build/beats.json
6. spoken "[pause]" check: any Whisper token "pause" not present in the script text is reported (and cut if found)
python3 audio/build.py"""
import json, os, re, subprocess, difflib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(HERE, "build"); ROOT = os.path.dirname(HERE)
SR = 48000; FR = int(0.02 * SR); THR = 10 ** (-45 / 20); NORMAL, LONG, LONG_RAW, CHGAP, LEAD, XF = 0.35, 0.65, 0.75, 0.65, 0.15, 0.015

def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()
def silences(x, min_len=0.42):
    n = len(x) // FR; rms = np.sqrt(np.mean(x[: n * FR].reshape(n, FR) ** 2, axis=1)); quiet = rms < THR; out = []; i = 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]: j += 1
            if (j - i) * 0.02 >= min_len: out.append((i * FR, j * FR))
            i = j
        else: i += 1
    return out
def zc(x, i, w=480):
    a, b = max(1, i - w), min(len(x) - 1, i + w); seg = x[a:b]; s = np.where(np.signbit(seg[:-1]) != np.signbit(seg[1:]))[0]
    return a + int(s[np.argmin(np.abs(s + a - i))]) if len(s) else i
def tighten(x, words):
    """returns (y, cutmap) where cutmap = list of (raw_t, removed_before_t) for mapping times"""
    sil = silences(x); keep = []; pos = 0; removed = 0.0; cmap = [(0.0, 0.0)]; nlong = 0
    for a, b in sil:
        if a == 0 or b >= len(x) - FR: continue   # leading/trailing silence handled below
        dur = (b - a) / SR; tgt = LONG if dur >= LONG_RAW else NORMAL
        if dur >= LONG_RAW: nlong += 1
        if dur <= tgt + 0.02: continue
        c0 = zc(x, a + int(tgt / 2 * SR)); c1 = zc(x, b - int(tgt / 2 * SR))
        if c1 <= c0: continue
        keep.append((pos, c0)); removed += (c1 - c0) / SR; cmap.append((c1 / SR, removed)); pos = c1
    keep.append((pos, len(x)))
    # trim leading/trailing silence to 0.05 s
    first = next((s for s in words), None); last = words[-1] if words else None
    y = []; xf = int(XF * SR); t = np.linspace(0, np.pi / 2, xf)
    for k, (a, b) in enumerate(keep):
        seg = x[a:b].copy()
        if k and len(y): prev = y[-1]; n = min(xf, len(prev), len(seg)); prev[-n:] = prev[-n:] * np.cos(t[:n]) + seg[:n] * np.sin(t[:n]); seg = seg[n:]
        y.append(seg)
    y = np.concatenate(y); return y, cmap, nlong
def maptime(t, cmap):
    r = 0.0
    for raw_t, rem in cmap:
        if t >= raw_t: r = rem
    return t - r
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower().replace("’", "'"))
def script_beats():
    beats, ch = [], None
    for ln in open(os.path.join(ROOT, "script.md"), encoding="utf-8"):
        m = re.match(r"## \[(CH\d+)\]", ln)
        if m: ch = m.group(1)
        if ln.startswith("## Shorts"): break
        m = re.match(r"\*\*(B\d+\.\d+)\*\* (.+)", ln)
        if m: beats.append({"beat": m.group(1), "ch": ch, "text": m.group(2).strip()})
    return beats

def main():
    beats = script_beats(); chapters = sorted({b["ch"] for b in beats})
    out, words_final, t0, report = [np.zeros(int(LEAD * SR), np.float32)], [], LEAD, []
    for ci, ch in enumerate(chapters):
        n = ch[2:]; src = os.path.join(HERE, "src", f"{n}_ch{n}.mp3"); x = decode(src); words = json.load(open(os.path.join(B, f"raw_words_{n}.json")))
        script_text = " ".join(b["text"] for b in beats if b["ch"] == ch); spoken_pause = [w for w in words if norm(w["w"]) in ("pause", "pauses") and "pause" not in norm(script_text.replace("[pause]", ""))]
        # trim lead/trail silence around speech
        s0 = max(0, int((words[0]["s"] - 0.05) * SR)); s1 = min(len(x), int((words[-1]["e"] + 0.12) * SR)); x = x[s0:s1]; words = [{**w, "s": w["s"] - s0 / SR, "e": w["e"] - s0 / SR} for w in words]
        if spoken_pause:   # cut any spoken "[pause]" word out
            for w in spoken_pause: a, b = int(w["s"] * SR), int(w["e"] * SR); x[a:b] = 0
            words = [w for w in words if w not in spoken_pause]
        y, cmap, nlong = tighten(x, words)
        for w in words: words_final.append({**w, "s": round(maptime(w["s"], cmap) + t0, 3), "e": round(maptime(w["e"], cmap) + t0, 3), "ch": ch})
        report.append({"ch": ch, "raw_s": round(len(x) / SR, 2), "tight_s": round(len(y) / SR, 2), "intended_long_pauses": nlong, "spoken_pause_tokens": len(spoken_pause)})
        out.append(y); t0 += len(y) / SR
        if ci < len(chapters) - 1: out.append(np.zeros(int(CHGAP * SR), np.float32)); t0 += CHGAP
    out.append(np.zeros(int(0.3 * SR), np.float32)); narr = np.concatenate(out)
    open(os.path.join(B, "narr.f32"), "wb").write(narr.astype(np.float32).tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", os.path.join(B, "narr.f32"), "-c:a", "pcm_s24le", os.path.join(B, "narr.wav")], check=True); os.remove(os.path.join(B, "narr.f32"))
    json.dump(words_final, open(os.path.join(B, "words_final.json"), "w"))
    # beat alignment
    st = []; owner = []
    for b in beats:
        for tok in b["text"].replace("[pause]", " ").split():
            if norm(tok): st.append(norm(tok)); owner.append(b["beat"])
    wt = [norm(w["w"]) for w in words_final]
    sm = difflib.SequenceMatcher(None, st, wt, autojunk=False); idx = [None] * len(st)
    for a, b2, size in sm.get_matching_blocks():
        for k in range(size): idx[a + k] = b2 + k
    matched = sum(1 for i in idx if i is not None)
    for b in beats:
        ii = [idx[k] for k in range(len(st)) if owner[k] == b["beat"] and idx[k] is not None]
        b["start"] = words_final[min(ii)]["s"] if ii else None; b["end"] = words_final[max(ii)]["e"] if ii else None
    for i, b in enumerate(beats):   # fill any unmatched beat by interpolation
        if b["start"] is None:
            p = next((beats[j]["end"] for j in range(i - 1, -1, -1) if beats[j]["end"] is not None), 0); q = next((beats[j]["start"] for j in range(i + 1, len(beats)) if beats[j]["start"] is not None), p + 2); b["start"], b["end"] = p + 0.05, q - 0.05
    json.dump({"total": round(len(narr) / SR, 3), "beats": beats}, open(os.path.join(B, "beats.json"), "w"), indent=1)
    json.dump({"chapters": report, "script_tokens": len(st), "matched_tokens": matched, "total_s": round(len(narr) / SR, 2)}, open(os.path.join(B, "build_report.json"), "w"), indent=1)
    print(json.dumps(report, indent=0)); print("matched", matched, "/", len(st), "total", round(len(narr) / SR, 2), "s")
if __name__ == "__main__": main()
