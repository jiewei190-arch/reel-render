"""SDXL base 1.0 + SDXL-Lightning 4-step UNet, CPU bf16. Usage: gen.py shots.json outdir [ids...] [--cands N]"""
import json, sys, time, os
from pathlib import Path
import torch
from diffusers import StableDiffusionXLPipeline, UNet2DConditionModel, EulerDiscreteScheduler
from safetensors.torch import load_file

torch.set_num_threads(os.cpu_count())
M = Path(sys.argv[0]).resolve().parent.parent / "models/sdxl"
args = sys.argv[1:]
cands = 2
if "--cands" in args:
    i = args.index("--cands"); cands = int(args[i + 1]); del args[i:i + 2]
spec = json.loads(Path(args[0]).read_text())
out = Path(args[1]); out.mkdir(parents=True, exist_ok=True)
only = set(args[2:])
W, H = spec.get("width", 832), spec.get("height", 1472)
dt = torch.bfloat16

unet = UNet2DConditionModel.from_config(UNet2DConditionModel.load_config(M / "unet"))
unet.load_state_dict(load_file(M / "lightning_4step_unet.safetensors"))
unet = unet.to(dt)
pipe = StableDiffusionXLPipeline.from_pretrained(M, unet=unet, torch_dtype=dt, variant="fp16", add_watermarker=False)
pipe.scheduler = EulerDiscreteScheduler.from_config(pipe.scheduler.config, timestep_spacing="trailing")
pipe.set_progress_bar_config(disable=True)
loras = spec.get("loras", [])
for i, (lf, wt) in enumerate(loras):
    pipe.load_lora_weights(str(M.parent / "lora"), weight_name=lf, adapter_name=f"l{i}")
if loras:
    pipe.set_adapters([f"l{i}" for i in range(len(loras))], [w for _, w in loras])

log = open(out / "gen_log.jsonl", "a")
for shot in spec["shots"]:
    if only and shot["id"] not in only:
        continue
    prompt = spec.get("pre","") + shot["prompt"] + ", " + spec["style"]
    for c in range(shot.get("cands", cands)):
        seed = shot.get("seed", 1000) + c * 7919
        f = out / f"{shot['id']}_c{c}.png"
        if f.exists():
            continue
        t = time.time()
        g = torch.Generator("cpu").manual_seed(seed)
        with torch.inference_mode():
            img = pipe(prompt=prompt, negative_prompt=None, num_inference_steps=4, guidance_scale=0,
                       width=W, height=H, generator=g).images[0]
        img.save(f)
        dtm = time.time() - t
        log.write(json.dumps({"id": shot["id"], "cand": c, "seed": seed, "sec": round(dtm, 1), "prompt": prompt}) + "\n"); log.flush()
        print(f"{f.name} {dtm:.1f}s", flush=True)
