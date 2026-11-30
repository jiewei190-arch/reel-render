import json, sys, numpy as np, soundfile as sf, torch
from kokoro import KPipeline
torch.set_num_threads(1)
spec = json.load(open(sys.argv[1])); out = sys.argv[2]; voice = sys.argv[3]; speed = float(sys.argv[4])
import os; os.makedirs(out, exist_ok=True)
p = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M", device="cpu")
for s in spec["shots"]:
    t = s["narration"].replace("1925", "nineteen twenty-five")
    ch = [np.asarray(a, dtype=np.float32).reshape(-1) for _, _, a in p(t, voice=voice, speed=speed) if a is not None]
    a = np.concatenate(ch); sf.write(f"{out}/{s['id']}.wav", a, 24000)
    print(s["id"], round(len(a)/24000, 2), flush=True)
