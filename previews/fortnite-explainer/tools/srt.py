"""srt.py words_final.json out.srt: subtitle cues from the Whisper word timings of the final narration.
A cue holds at most 42 characters across 2 lines and lasts at most 6 s. It breaks after . ? ! or a gap of 0.6 s or more."""
import json, sys
words = json.load(open(sys.argv[1]))
def ts(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"
cues, cur = [], []
for i, w in enumerate(words):
    tok = w["w"].strip()
    if not tok: continue
    if cur and tok[0] in ".,!?;:'": cur[-1] = dict(cur[-1], w=cur[-1]["w"] + tok, e=w["e"]); continue
    if cur:
        text = " ".join(x["w"] for x in cur)
        if len(text) + 1 + len(tok) > (96 if tok[-1] in ".?!" else 84) or w["s"] - cur[-1]["e"] >= 0.6 or w["e"] - cur[0]["s"] > 6 or cur[-1]["w"][-1] in ".?!":
            cues.append(cur); cur = []
    cur.append(dict(w, w=tok))
if cur: cues.append(cur)
def two_lines(text):
    if len(text) <= 42: return text
    mid = len(text) // 2; cut = min((i for i, c in enumerate(text) if c == " "), key=lambda i: abs(i - mid))
    return text[:cut] + "\n" + text[cut + 1:]
with open(sys.argv[2], "w") as f:
    for n, c in enumerate(cues, 1):
        end = c[-1]["e"]
        if n < len(cues): end = min(end + 0.3, cues[n][0]["s"])
        f.write(f"{n}\n{ts(c[0]['s'])} --> {ts(end)}\n{two_lines(' '.join(x['w'] for x in c))}\n\n")
print(len(cues), "cues")
