import json,sys
from faster_whisper import WhisperModel
m=WhisperModel("small.en",device="cpu",compute_type="int8",cpu_threads=2)
import soundfile as sf, numpy as np
a,sr=sf.read(sys.argv[1]); a=np.interp(np.arange(0,len(a),sr/16000),np.arange(len(a)),a).astype(np.float32)
segs,_=m.transcribe(a,word_timestamps=True,beam_size=5,language="en")
w=[{"w":x.word.strip(),"s":round(x.start,3),"e":round(x.end,3)} for sg in segs for x in sg.words]
json.dump(w,open(sys.argv[2],"w"),indent=0); print(len(w)); print(" ".join(x["w"] for x in w))
