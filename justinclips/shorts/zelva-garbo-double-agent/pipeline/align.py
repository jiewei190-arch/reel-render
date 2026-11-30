import json, re
from pathlib import Path
from faster_whisper import WhisperModel
S=Path(__file__).parent
m=WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=1)
meta=json.loads((S/"audio/meta.json").read_text())
for sh in meta["shots"]:
    import subprocess, numpy as np
    raw=subprocess.run(["ffmpeg","-v","error","-i",str(S/f"audio/{sh['id']}.wav"),"-ar","16000","-ac","1","-f","f32le","-"],capture_output=True).stdout
    segs,_=m.transcribe(np.frombuffer(raw,np.float32), word_timestamps=True, language="en")
    heard=[(w.word.strip(),w.start,w.end) for s in segs for w in s.words]
    # captions use script words (correct spelling); timings from whisper, mapped proportionally if counts differ
    words=sh["text"].split()
    if len(heard)==len(words):
        tw=[(words[i],heard[i][1],heard[i][2]) for i in range(len(words))]
    else:
        t0,t1=(heard[0][1],heard[-1][2]) if heard else (0.05,sh["dur"]-0.15)
        L=sum(len(w) for w in words); acc=0; tw=[]
        for w in words:
            a=t0+(t1-t0)*acc/L; acc+=len(w); tw.append((w,a,t0+(t1-t0)*acc/L))
    sh["words"]=tw; sh["heard"]=" ".join(h[0] for h in heard)
    print(sh["id"], len(heard), len(words), sh["heard"])
(S/"audio/meta.json").write_text(json.dumps(meta,indent=1))
