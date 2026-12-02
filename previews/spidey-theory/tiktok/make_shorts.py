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
PARTS = {"coldopen": [(1, 0)], "ch1": [(2, 0)], "ch2": [(3, 0)], "ch3": [(4, 0), (5, 11)], "ch4": [(6, 0)], "ch5": [(7, 0)], "ch6": [(8, 0)], "ch7": [(9, 0)], "ch8": [(10, 0)], "ch9": [(11, 0), (12, 11)], "ch10": [(13, 0)]}
SHORTS = [  # id, slug, section, para a, para b (exclusive), hook (2 lines, <= 8 words), title (<= 60), description
 (1, "the-question", "coldopen", 0, 8, ["Did Ned really forget", "EVERYTHING?"], "Did Ned Leeds Really Forget Spider-Man?", "Peter is alone and Ned has no idea why: the question behind the whole MCU fan theory."),
 (2, "lego-death-star", "ch2", 3, 10, ["This LEGO set never", "stood a chance"], "How Ned Found Out Peter Was Spider-Man", "One ceiling, one LEGO Death Star, and the moment Ned learned the secret."),
 (3, "guy-in-the-chair", "ch3", 1, 8, ["How Ned became", "the guy in the chair"], "How Ned Became the Guy in the Chair", "Hacking the suit, unlocking Karen, and the job Ned gave himself."),
 (4, "mit-rejection", "ch5", 6, 13, ["Ned got rejected", "from MIT. Why?"], "Why Ned Got Rejected From MIT", "Ned never wore the suit, but being Peter's friend still cost him."),
 (5, "portals-in-socks", "ch6", 5, 11, ["Ned did MAGIC.", "In socks."], "Ned Did Real Magic (In Socks)", "The sling ring, the living room, and Ned's first portals."),
 (6, "comics-ned", "ch6", 9, 13, ["In the comics,", "Ned was a VILLAIN?"], "Comics Ned Leeds Was a Villain?", "Why fans think MCU Ned's portals are going somewhere, a fan theory."),
 (7, "everyone-forgets", "ch7", 8, 15, ["His best friend", "didn't know him"], "Peter's Best Friend Didn't Recognize Him", "Two weeks after the spell, Peter walks into the shop and makes a choice."),
 (8, "maynard", "ch8", 2, 7, ["Peter's disguise?", "A different NAME."], "Peter's Disguise Is Just a Different Name", "The Spidey Tracker, MIT, and a neighbor called Maynard."),
 (9, "handshake", "ch8", 7, 15, ["This handshake", "changes EVERYTHING"], "The Handshake That Changes Everything", "Brand New Day's biggest Ned moment, and why the facts disagree."),
 (10, "clues-for", "ch9", 3, 11, ["3 clues Ned", "still remembers"], "3 Clues Ned Still Remembers Peter", "The fan-theory case FOR Ned remembering: tracker, sling ring, something's missing."),
 (11, "clues-against", "ch9", 11, 21, ["Does Ned remember?", "The verdict"], "Does Ned Remember? The Verdict", "The case AGAINST, and the difference between remembering a friend and a feeling."),
 (12, "the-job", "ch10", 4, 13, ["The spell couldn't", "erase THIS"], "The One Thing the Spell Couldn't Erase", "Why Ned is still the guy in the chair, even without Peter."),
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
md = ["# Episode 1: standalone YouTube Shorts", "",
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
        fc = f"[1:v]format=rgba,fade=out:st=2.3:d=0.25:alpha=1[h];[0:v][h]overlay=0:0:eof_action=pass,format=yuv420p[v];[0:a]afade=in:st=0:d=0.01,afade=out:st={D - 0.15:.3f}:d=0.15[a]"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{s0:.3f}", "-t", f"{D:.3f}", "-i", str(src), "-loop", "1", "-t", "2.6", "-i", str(png), "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
                        "-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-crf", "23", "-r", "24", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(out)], check=True)
        png.unlink(); print(f"short {sid}: {out.name} {dur(out):.1f}s from part{part:02d} {s0:.2f}-{s1:.2f}")
    md.append(row)
(EP / "shorts" / "SHORTS.md").write_text("\n".join(md) + "\n")
