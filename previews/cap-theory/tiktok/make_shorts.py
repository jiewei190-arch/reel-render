# Episode 1 standalone YouTube Shorts (9:16), cut from the rendered TikTok parts (same mastered narration, same shots,
# captions already baked in) — no new audio, no re-render. Each Short = whole script paragraphs [a, b) of one section
# (start 40 ms before the first word, end in the pause after the last sentence), never including the part's end card; a new hook card (Lilita, our tag style)
# covers the top third for the first 2.5 s from frame 1 (it also hides the part's own hook/Part tag when the excerpt starts
# at the part's start). 30 ms audio fade-in / 150 ms fade-out so the loop back to frame 1 is click-free.
#   python3 tiktok/make_shorts.py [ids...]      parts read from episode1/tiktok/partNN.mp4
import json, subprocess, sys, pathlib
from PIL import Image, ImageDraw, ImageFont
R = pathlib.Path(__file__).resolve().parents[1]; EP = R / "episode1"; OUT = EP / "shorts"; OUT.mkdir(parents=True, exist_ok=True)
FONT = str(R / "fonts" / "LilitaOne-Regular.ttf"); G = json.load(open(R / "build" / "ep1" / "global" / "tl.json")); OFF = {s["sec"]: s["start"] for s in G["sections"]}
PARTS = {"coldopen": [(1, 0)], "ch1": [(2, 0)], "ch2": [(3, 0)], "ch3": [(4, 0)], "ch4": [(5, 0)], "ch5": [(6, 0)], "ch6": [(7, 0)], "ch7": [(8, 0)], "ch8": [(9, 0)], "ch9": [(10, 0)], "ch10": [(11, 0)]}
SHORTS = [  # id, slug, section, para a, para b (exclusive), hook (2 lines), title (<= 60, no hashtags), description (+ "Voice is synthetic.")
 (1, "three-theories", "ch8", 1, 7, ["Where has Steve", "been? 3 THEORIES"], "Steve Rogers Will Return: 3 Theories", "Doomsday opens December 18. Three fan theories (not facts) about where Steve has been since Endgame."),
 (2, "old-steve", "coldopen", 0, 8, ["Where is old", "Steve Rogers?"], "Where Is Old Steve Rogers?", "Steve got his happy ending in 2019. So which Steve is coming back? A fan-theory explainer."),
 (3, "will-return", "ch7", 1, 8, ["4 words that", "broke the internet"], "Steve Rogers Will Return: What the Teaser Showed", "The Doomsday teaser, the cast list and what the Russos said, from Marvel's own material and reports."),
 (4, "two-answers", "ch4", 2, 9, ["Marvel gave TWO", "different answers"], "Endgame's Writers and Directors Disagree About Steve", "Same movie, two official answers about where old Steve lived. Both on the record."),
 (5, "tva-delete", "ch5", 1, 7, ["Did the TVA", "DELETE Steve?"], "Did the TVA Delete Steve Rogers' Timeline?", "Loki's branch police and what its director said about Steve's branch: probably, not definitely."),
 (6, "ending-no-sense", "ch3", 6, 14, ["Steve's ending", "makes NO sense"], "Steve's Endgame Ending Makes No Sense", "He was supposed to come back five seconds later. He didn't. So how did old Steve get back?"),
 (7, "lose-the-shield", "ch9", 1, 6, ["Does Sam lose", "the shield?"], "If Steve Comes Back, Does Sam Lose the Shield?", "It has happened in the comics. What the movies have set up for Sam, and why a swap is unlikely."),
 (8, "darkest-day", "ch6", 1, 6, ["The shield's", "darkest day"], "The Day Captain America's Shield Was Disgraced", "Sam gave it up, the government gave it to John Walker, and it went wrong in public."),
 (9, "sam-earns-it", "ch6", 6, 11, ["How Sam became", "Captain America"], "How Sam Wilson Became Captain America", "Isaiah Bradley, Bucky's push and the new suit: the road from Falcon to Captain America."),
 (10, "skinny-kid", "ch1", 1, 9, ["Before the shield,", "he was THIS kid"], "Before Captain America, He Was a Skinny Kid", "Rejected again and again, picked for the serum, and the round shield's first day."),
 (11, "seventy-years", "ch2", 1, 6, ["He woke up", "70 years late"], "Captain America Woke Up 70 Years Late", "Out of the ice and into a world that moved on without him."),
 (12, "the-bench", "ch9", 8, 14, ["Which Steve", "is coming home?"], "Which Steve Rogers Is Coming Home?", "Back to the bench by the lake, and the question Doomsday has to answer on December 18."),
]
def hook_png(lines, path, cover=False):   # cover: big card hiding the part's own hook (excerpt starts in its first 2.8 s)
    W, H = 1080, 1920; im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); size = 112
    while True:
        f = ImageFont.truetype(FONT, size); w = max(d.textlength(l, font=f) for l in lines)
        if w <= 880 or size <= 64: break
        size -= 4
    pw, ph = w + 110, len(lines) * size * 1.18 + 90; x0, y0 = min(70, (W - pw) / 2 - 20), 46   # covers the part's Part tag
    if cover: x0, pw, ph = -40, W + 80, 580   # full width: no sliver of the Part tag
    ty = y0 + (ph - 34 - len(lines) * size * 1.18) / 2
    d.rounded_rectangle([x0 + 6, y0 + 12, x0 + pw + 6, y0 + ph + 12], 46, fill=(30, 12, 6, 110))
    d.rounded_rectangle([x0, y0, x0 + pw, y0 + ph], 46, fill=(251, 240, 216, 255)); d.rounded_rectangle([x0, y0 + ph - 34, x0 + pw, y0 + ph], 30, fill=(232, 214, 176, 255))
    d.ellipse([x0 + 30, y0 + 30, x0 + 56, y0 + 56], fill=(200, 50, 46, 255))
    for i, l in enumerate(lines):
        tw = d.textlength(l, font=f); d.text((x0 + (pw - tw) / 2, ty + i * size * 1.18), l, font=f, fill=(58, 26, 18, 255) if i == 0 else (210, 42, 54, 255))
    im.save(path)
def dur(f): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)], capture_output=True, text=True).stdout)
md = ["# Where Is Old Steve Rogers? Standalone YouTube Shorts", "",
      "- **Format:** 9:16, 1080×1920, cut from the rendered TikTok parts. Same mastered narration and shots; no new audio, no re-render.",
      "- **On screen:** the hook is on frame 1, and the yellow word captions sit in the safe zone.",
      "- **Structure:** no chapter titles and no Part tag. Each Short ends on a line that loops back to frame 1, with no end card.",
      "- **Source times:** section-local and long-form times in seconds. Each Short starts 40 ms before its first word and ends in the pause after its last sentence.", "",
      "| # | File | Title | Description | Source (section) | Source (long-form) | Duration |", "|---|---|---|---|---|---|---|"]
want = set(int(x) for x in sys.argv[1:]) or {s[0] for s in SHORTS}
for sid, slug, sec, a, b, hook, title, desc in SHORTS:
    tl = json.load(open(R / "build" / "ep1" / sec / "tl.json")); P = tl["paras"]
    t0 = P[a]["start"]; t1 = P[b]["start"] if b < len(P) else tl["total"]
    Wd = json.load(open(R / "build" / "ep1" / sec / "words.json")); fw = min((w["s"] for w in Wd if w["s"] >= t0 - 0.02), default=t0)
    t0 = max(t0, fw - 0.04)   # start right on the first word: the previous sentence's caption has cleared, the hook line is spoken at once
    part, pa = max((p for p in PARTS[sec] if p[1] <= a), key=lambda p: p[1]); poff = P[pa]["start"] if pa else 0.0
    pnext = [p for p in PARTS[sec] if p[1] > pa]; pend = (P[pnext[0][1]]["start"] if pnext else tl["total"] - 0.6)   # where that part's end card begins
    t1 = min(t1, pend - 0.04); s0, s1 = t0 - poff, t1 - poff
    src = EP / "tiktok" / f"part{part:02d}.mp4"; out = OUT / f"short{sid:02d}_{slug}.mp4"
    row = f"| {sid} | `shorts/{out.name}` | {title} | {desc} Voice is synthetic. | {sec} {t0:.2f}–{t1:.2f} s | {OFF[sec] + t0:.2f}–{OFF[sec] + t1:.2f} s | {t1 - t0:.1f} s |"
    if sid in want:
        if not src.exists(): print(f"short {sid}: waiting for {src.name}"); md.append(row); continue
        png = OUT / f".hook{sid:02d}.png"; hook_png(hook, png, cover=s0 < 2.8); D = s1 - s0
        card = [x for x in tl["shots"] if x["id"].endswith("-001")]; cend = card[0]["end"] - poff + 1 / 24 if card and sec != "coldopen" and a > 0 else 0
        hold = max(0.0, cend - s0)   # no chapter card in a Short: hold the first frame after the card while the voice starts on its first word
        # held still = a frame 0.08 s after the card, once the caption has moved past the chapter title words
        vin = (f"[0:v]trim=start={hold:.4f},setpts=PTS-STARTPTS[m];[2:v]trim=end_frame=1,loop=loop={round(hold * 24) - 1}:size=1,setpts=N/24/TB,fps=24[st];[st][m]concat=n=2:v=1:a=0[b];") if hold > 0 else "[0:v]null[b];"
        fc = vin + f"[1:v]format=rgba,fade=out:st=2.3:d=0.25:alpha=1[h];[b][h]overlay=0:0:eof_action=pass,format=yuv420p[v];[0:a]afade=in:st=0:d=0.01,afade=out:st={D - 0.15:.3f}:d=0.15[a]"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{s0:.3f}", "-t", f"{D:.3f}", "-i", str(src), "-loop", "1", "-t", "2.6", "-i", str(png), *(["-ss", f"{cend + 0.08:.3f}", "-t", "0.2", "-i", str(src)] if hold > 0 else []), "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
                        "-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-crf", "23", "-r", "24", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(out)], check=True)
        png.unlink(); print(f"short {sid}: {out.name} {dur(out):.1f}s from part{part:02d} {s0:.2f}-{s1:.2f} hold {hold:.2f}s")
    md.append(row)
(EP / "shorts" / "SHORTS.md").write_text("\n".join(md) + "\n")
