"""tiktok.py [N ...] [--video build/longform_video.mp4]: vertical TikTok parts (one per chapter) cut from the long-form.
Canvas 1080x1920: the 16:9 render sits in the middle over a blurred, darkened fill.
- "PART N" tag at the top for the whole part.
- Hook box on frame 1 (0-3 s).
- Yellow 1-3 word captions below the video, inside the safe zone.
- End card over a 1.6 s held last frame: "Part N+1" plus its title.
Audio is the chapter slice of the mix (own loudness pass), padded with silence under the end card.
Output: tiktok/Part_NN_<slug>.mp4. Uses the beat timings in audio/build/beats.json and the words in words_final.json."""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); B = os.path.join(ROOT, "audio", "build")
args = sys.argv[1:]; video = os.path.join(ROOT, "build", "longform_video.mp4")
if "--video" in args: i = args.index("--video"); video = args[i + 1]; del args[i:i + 2]
parts = json.load(open(os.path.join(ROOT, "tiktok_parts.json"))); want = {int(a) for a in args} or {p["part"] for p in parts}
beats = json.load(open(os.path.join(B, "beats.json")))["beats"]; words = json.load(open(os.path.join(B, "words_final.json")))
span = {}
for b in beats: s = span.setdefault(b["ch"], [b["start"], b["end"]]); s[1] = max(s[1], b["end"])
chs = sorted(span, key=lambda c: span[c][0]); END = 1.6; FG_Y = (1920 - 608) // 2
def t_ass(t): cs = int(round(t * 100)); h, cs = divmod(cs, 360000); m, cs = divmod(cs, 6000); s, cs = divmod(cs, 100); return f"{h}:{m:02}:{s:02}.{cs:02}"
def esc(s): return s.replace("{", "(").replace("}", ")").replace("\\", "/")
def slug(s): return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
def captions(t0, t1):
    ws = [dict(w) for w in words if w["s"] >= t0 - 0.05 and w["e"] <= t1 + 0.05]; out = []
    for w in ws:  # merge punctuation-led tokens (Whisper splits like "." "M")
        tok = w["w"].strip()
        if out and tok and not tok[0].isalnum():
            out[-1]["w"] += tok; out[-1]["e"] = w["e"]
        elif tok: out.append(dict(w, w=tok))
    chunks, cur = [], []
    for w in out:
        if cur and (len(cur) == 3 or len(" ".join(x["w"] for x in cur + [w])) > 16 or w["s"] - cur[-1]["e"] > 0.35 or cur[-1]["w"][-1] in ".,?!;:"): chunks.append(cur); cur = []
        cur.append(w)
    if cur: chunks.append(cur)
    ev = []
    for k, c in enumerate(chunks):
        s = c[0]["s"] - t0; e = (chunks[k + 1][0]["s"] - t0) if k + 1 < len(chunks) else c[-1]["e"] - t0 + 0.3
        e = min(e, c[-1]["e"] - t0 + 0.6)
        if s < 3.0: s = max(s, 3.0)  # the hook owns 0-3 s
        if e > s: ev.append((s, e, " ".join(x["w"] for x in c).upper()))
    return ev
def ass(p, nxt, dur, body_end):
    H = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Lilita One,104,&H0033D6FF,&H0033D6FF,&H00140A14,&H96000000,0,0,0,0,100,100,1,0,1,7,3,8,60,60,1390,1
Style: Hook,Lilita One,80,&H00FFFFFF,&H00FFFFFF,&H00140A14,&H00140A14,0,0,0,0,100,100,0,0,3,18,0,8,70,70,300,1
Style: Part,Lilita One,58,&H00140A14,&H00140A14,&H0033D6FF,&H0033D6FF,0,0,0,0,100,100,2,0,3,14,0,8,0,0,150,1
Style: EndBig,Lilita One,120,&H0033D6FF,&H0033D6FF,&H00140A14,&H00000000,0,0,0,0,100,100,2,0,1,8,0,5,60,60,0,1
Style: EndSmall,Lilita One,66,&H00FFFFFF,&H00FFFFFF,&H00140A14,&H00000000,0,0,0,0,100,100,0,0,1,6,0,5,80,80,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev = [f"Dialogue: 2,{t_ass(0)},{t_ass(dur)},Part,,0,0,0,,PART {p['part']}",
          f"Dialogue: 3,{t_ass(0)},{t_ass(3.0)},Hook,,0,0,0,,{{\\fad(0,200)}}{esc(p['hook'])}"]
    for s, e, txt in captions(p["t0"], p["t0"] + body_end):
        ev.append(f"Dialogue: 1,{t_ass(s)},{t_ass(min(e, body_end))},Cap,,0,0,0,,{{\\fad(40,0)}}{esc(txt)}")
    ce = body_end - 0.4  # end card: dim the whole frame, then the next-part text
    ev.append(f"Dialogue: 4,{t_ass(ce)},{t_ass(dur)},EndSmall,,0,0,0,,{{\\an7\\pos(0,0)\\p1\\1c&H140A14&\\1a&H40&\\bord0\\shad0\\fad(250,0)}}m 0 0 l 1080 0 l 1080 1920 l 0 1920{{\\p0}}")
    big, small = (f"PART {nxt['part']}", f"{esc(nxt['title'])}\\N\\NFollow for the next part") if nxt else ("THE END", "That's the whole story\\N(so far)")
    ev.append(f"Dialogue: 5,{t_ass(ce + 0.15)},{t_ass(dur)},EndBig,,0,0,0,,{{\\pos(540,820)\\fad(200,0)}}{big}")
    ev.append(f"Dialogue: 5,{t_ass(ce + 0.25)},{t_ass(dur)},EndSmall,,0,0,0,,{{\\pos(540,1060)\\fad(200,0)}}{small}")
    return H + "\n".join(ev) + "\n"
def run(a): r = subprocess.run(a, capture_output=True, text=True); assert r.returncode == 0, r.stderr[-2000:]; return r.stdout
os.makedirs(os.path.join(ROOT, "tiktok"), exist_ok=True); os.makedirs(os.path.join(ROOT, "build"), exist_ok=True)
for k, p in enumerate(parts):
    if p["part"] not in want: continue
    ch = p["ch"]; i = chs.index(ch); s0, s1 = span[ch]
    t0 = max(0.0, s0 - 0.15); t1 = min(s1 + 0.45, span[chs[i + 1]][0] - 0.1) if i + 1 < len(chs) else s1 + 0.6
    p = dict(p, t0=t0); body = round(t1 - t0, 3); dur = round(body + END, 3); nxt = parts[k + 1] if k + 1 < len(parts) else None
    tag = f"tt_P{p['part']:02}"; aw = os.path.join(ROOT, "build", tag + "_audio.wav"); af = os.path.join(ROOT, "build", tag + ".ass")
    run(["python3", os.path.join(ROOT, "audio", "mix.py"), "slice", str(t0), str(t1), aw])
    open(af, "w").write(ass(p, nxt, dur, body))
    out = os.path.join(ROOT, "tiktok", f"Part_{p['part']:02}_{slug(p['title'])}.mp4")
    g = (f"[0:v]split[a][b];[a]scale=-2:1920,crop=1080:1920,gblur=sigma=28,eq=brightness=-0.10:saturation=0.85[bg];"
         f"[b]scale=1080:608:flags=lanczos[fg];[bg][fg]overlay=0:{FG_Y},tpad=stop_mode=clone:stop_duration={END},"
         f"ass='{af}':fontsdir='{os.path.join(ROOT, 'fonts')}',format=yuv420p[v];[1:a]apad,atrim=0:{dur}[a2]")
    run(["ffmpeg", "-v", "error", "-y", "-ss", str(t0), "-t", str(body), "-i", video, "-i", aw, "-filter_complex", g,
         "-map", "[v]", "-map", "[a2]", "-t", str(dur), "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", "18",
         "-r", "30", "-fps_mode", "cfr", "-g", "60", "-keyint_min", "30", "-sc_threshold", "0", "-bf", "2",
         "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", out])
    print(out, dur, "s")
