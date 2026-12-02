# Builds episode1/script.md (narration only, chapter timings) and episode1/shotlist.md from episode1/src/ep1.txt.
# Source format:
#   ## CH | Title | open loop (the chapter's last-line hook, for the editor)
#   > narration (one paragraph; [pause] = intended 0.65 s beat)
#   = set | characters | action / pose | camera | label        (one or more pictures for the paragraph above)
# Timing estimate: 185 wpm + 0.65 s per [pause]. A paragraph's time is split across its pictures in proportion to the
# words each covers (evenly by default); any picture longer than 2.8 s is split into extra cut-ins so every shot is 2.0-2.8 s.
import re, pathlib, math, os, json
# env MEASURED=<json {"CH3:5": seconds}> replaces the 185-wpm estimate for those paragraphs (real narration timings);
# env ROWS_OUT=<path> dumps the shot rows as JSON; env NO_DOCS=1 skips rewriting script.md / shotlist.md (used by section_tl.py)
MEAS = json.load(open(os.environ['MEASURED'])) if os.environ.get('MEASURED') else {}
HERE = pathlib.Path(__file__).resolve().parent.parent
WPM, PAUSE, MAXS, MINS, TGT = 185, 0.65, 2.8, 2.0, 2.4
src = (HERE / "src" / "ep1.txt").read_text().splitlines()
chapters = []
for ln in src:
    if ln.startswith("## "): t = [x.strip() for x in ln[3:].split("|")]; chapters.append({"id": t[0], "title": t[1], "loop": t[2] if len(t) > 2 else "", "paras": []})
    elif ln.startswith("> "): chapters[-1]["paras"].append({"text": ln[2:].strip(), "pics": []})
    elif ln.startswith("= "): chapters[-1]["paras"][-1]["pics"].append([x.strip() for x in ln[2:].split("|")])
words = lambda s: len(re.findall(r"[A-Za-z0-9'’]+", s.replace("[pause]", "")))
dur = lambda s: words(s) / WPM * 60 + s.count("[pause]") * PAUSE
CUTIN = ["tighter: push-in on the speaker", "reaction cut-in: listener's face", "insert: hands / prop close-up", "reverse angle"]
t = 0.0; rows = []; n = 0; tot_words = 0
for ch in chapters:
    ch["start"] = t; k = 0
    for pi, p in enumerate(ch["paras"]):
        d = MEAS.get(f"{ch['id']}:{pi}", dur(p["text"])); tot_words += words(p["text"]); pics = p["pics"] or [["(same set)", "", "hold", "", ""]]
        share = d / len(pics)
        for pi, pic in enumerate(pics):
            m = max(1, math.ceil(share / MAXS - 1e-6)) if share > MAXS else 1
            for j in range(m):
                k += 1; n += 1; sd = share / m
                s, c, a, cam, lab = (pic + [""] * 5)[:5]
                if j > 0: a, cam, lab = f"(cont.) {a}", CUTIN[(n + j) % len(CUTIN)], ""
                rows.append({"ch": ch["id"], "id": "", "t": t, "d": sd, "set": s, "cast": c, "act": a, "cam": cam, "lab": lab,
                             "vo": p["text"] if (pi == 0 and j == 0) else ""})
                t += sd
    ch["end"] = t
    # Normalise the chapter to N = round(T / 2.4) shots: merge the shortest adjacent pair (the dropped picture stays as a "+ beat" note)
    # or split the longest (a cut-in), then clamp every duration to 2.0-2.8 s, redistributing the time (cuts drift < ~1 s from the
    # word-proportional estimate; final timing comes from Whisper anyway).
    seg = [r for r in rows if r["ch"] == ch["id"]]; rest = [r for r in rows if r["ch"] != ch["id"]]; T = sum(r["d"] for r in seg)
    N = max(1, round(T / TGT)); N = min(max(N, math.ceil(T / MAXS)), int(T // MINS))
    base = lambda s_: s_.split(" (")[0]
    def cost(A, B):   # prefer merging short neighbours on the same set; avoid dropping labelled or first-of-paragraph pictures
        drop = B if A["d"] >= B["d"] else A
        return A["d"] + B["d"] + (0 if base(A["set"]) == base(B["set"]) else 1.2) + (2.0 if drop["lab"] else 0) + (0.8 if drop["vo"] else 0)
    while len(seg) > N:
        i = min(range(len(seg) - 1), key=lambda q: cost(seg[q], seg[q + 1])); A, B = seg[i], seg[i + 1]; keep, drop = (A, B) if A["d"] >= B["d"] else (B, A)
        m = dict(keep); m["t"] = A["t"]; m["d"] = A["d"] + B["d"]; m["vo"] = " ".join(x for x in (A["vo"], B["vo"]) if x); m["lab"] = keep["lab"] or drop["lab"]
        if drop["act"] and not drop["act"].startswith("(cont.)"): m["act"] = f"{A['act']} → {B['act']}" if drop["set"] == keep["set"] else f"{keep['act']} (+ beat: {drop['set']}: {drop['act']})"
        seg[i:i + 2] = [m]
    while len(seg) < N:
        i = max(range(len(seg)), key=lambda q: seg[q]["d"]); r = seg[i]; x = dict(r)
        x.update(act=f"(cont.) {r['act'].split(' (+ beat')[0]}", cam=CUTIN[i % len(CUTIN)], lab="", vo=""); r["d"] /= 2; x["d"] = r["d"]; seg[i + 1:i + 1] = [x]
    d = [r["d"] for r in seg]
    for _ in range(50):
        d = [min(MAXS, max(MINS, v)) for v in d]; s = sum(d); free = [k for k, v in enumerate(d) if MINS < v < MAXS] or list(range(len(d)))
        adj = (T - s) / len(free)
        if abs(T - s) < 1e-6: break
        for k in free: d[k] += adj
    tt = seg[0]["t"]
    for r, v in zip(seg, d): r["t"] = tt; r["d"] = v; tt += v
    for q, r in enumerate(seg): r["id"] = f"{ch['id'].lower().replace(' ', '')}-{q + 1:03d}"
    rows[:] = rest + seg
if os.environ.get('ROWS_OUT'): json.dump({'chapters': [{k: v for k, v in c.items() if k != 'paras'} for c in chapters], 'rows': rows}, open(os.environ['ROWS_OUT'], 'w'), indent=0)
if os.environ.get('NO_DOCS'): raise SystemExit(0)
mmss = lambda x: f"{int(x // 60)}:{x % 60:04.1f}"
# ---- script.md
S = ["# Episode 1: Where Is Old Steve Rogers? (narration script)", "",
     f"**{tot_words} words** of narration. At {WPM} wpm with {PAUSE} s intended beats that is about **{mmss(t)}** ({t / 60:.1f} min).",
     "",
     "**Format.** 16:9, Rover-Explains-style engine, in the pilot's own style and with its character assets:",
     "- open on the end state;",
     "- ONE question at ~0:25;",
     "- back to the beginning;",
     "- 10 chapters, each ending on an open loop.",
     "",
     "**Running gag:** the bench and the dance (the promise from chapter 1 pays off in the last line).",
     "",
     "**Rules:**",
     "- Fan theory is labelled on screen and in narration.",
     "- Every fact is in `sources.md`.",
     "- No film dialogue beyond a few words. The only quotes are the teaser text \"Steve Rogers will return\" and two short creator quotes, each sourced.",
     "",
     "**For ElevenLabs:**",
     "- Read the `>` paragraphs in order.",
     "- `[pause]` is an intended beat of ~0.6–0.7 s.",
     "- The \"Chapter N.\" lines ARE read (they sit over the chapter cards); the `##` headings are not.",
     "- Times are estimates and get re-timed from Whisper word timings.",
     ""]
for ch in chapters:
    S += [f"## {ch['id']}: {ch['title']}  ({mmss(ch['start'])}–{mmss(ch['end'])})", ""]
    for p in ch["paras"]: S += [f"> {p['text']}", ""]
    if ch["loop"]: S += [f"*Open loop:* {ch['loop']}", ""]
(HERE / "script.md").write_text("\n".join(S))
# ---- shotlist.md
L = ["# Episode 1: shot list", "",
     f"**{len(rows)} shots, {mmss(t)} total.** Average {t / len(rows):.2f} s; min {min(r['d'] for r in rows):.2f} s; max {max(r['d'] for r in rows):.2f} s. All timings are estimates; the final cut is timed to Whisper word timings.",
     "",
     "How to read it:",
     "- Each shot is listed with its set, characters, action/pose, camera and label (lowercase tag).",
     "- **VO** shows the narration starting on that shot.",
     "- `(cont.)` rows are auto cut-ins that keep every shot ≤ 2.8 s.",
     "- The new sets, props and characters are listed in `assets.md`; existing pilot assets are reused wherever possible.",
     "- Render split: one chapter per cloud session. Chapter boundaries are hard cuts on a chapter card, so they render independently.",
     ""]
L += ["| Chapter | Title | Time | Shots |", "|---|---|---|---|"]
for ch in chapters: L.append(f"| {ch['id']} | {ch['title']} | {mmss(ch['start'])}–{mmss(ch['end'])} | {sum(1 for r in rows if r['ch'] == ch['id'])} |")
L.append("")
for ch in chapters:
    L += [f"## {ch['id']}: {ch['title']}", "", "| # | Time | Dur | Set | Characters | Action / pose | Camera | Label | VO starts |", "|---|---|---|---|---|---|---|---|---|"]
    for r in rows:
        if r["ch"] != ch["id"]: continue
        vo = r["vo"].replace("|", "/"); vo = (vo[:70] + "…") if len(vo) > 72 else vo
        L.append(f"| {r['id']} | {mmss(r['t'])} | {r['d']:.1f} | {r['set']} | {r['cast']} | {r['act']} | {r['cam']} | {('**' + r['lab'] + '**') if r['lab'] else ''} | {vo} |")
    L.append("")
(HERE / "shotlist.md").write_text("\n".join(L))
print(f"{tot_words} words, {mmss(t)}, {len(rows)} shots, avg {t / len(rows):.2f}s, min {min(r['d'] for r in rows):.2f} max {max(r['d'] for r in rows):.2f}")
for ch in chapters: print(ch["id"], mmss(ch["start"]), sum(1 for r in rows if r['ch'] == ch['id']))
