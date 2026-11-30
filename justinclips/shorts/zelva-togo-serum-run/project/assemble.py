import json, numpy as np, soundfile as sf, sys
S=sys.argv[1]; d=json.load(open("shots.json")); sr=24000
parts=[]; tl=[]; t=0.0
for s in d["shots"]:
    a,_=sf.read(f"{S}/voice/{s['id']}.wav")
    e=np.abs(a)>0.01; i=np.argmax(e); j=len(a)-np.argmax(e[::-1])
    a=a[max(0,i-int(.05*sr)):min(len(a),j+int(.08*sr))]
    gap=0.30 if s["id"] in ("s01","s02","s20","s23") else 0.14
    seg=np.concatenate([a,np.zeros(int(gap*sr))])
    tl.append({"id":s["id"],"start":round(t,3),"dur":round(len(seg)/sr,3)}); t+=len(seg)/sr; parts.append(seg)
tail=np.zeros(int(1.2*sr)); parts.append(tail); tl[-1]["dur"]+=1.2; t+=1.2
sf.write(f"{S}/narration.wav",np.concatenate(parts).astype(np.float32),sr)
json.dump(tl,open(f"{S}/timeline.json","w"),indent=1); print("total",round(t,2))
