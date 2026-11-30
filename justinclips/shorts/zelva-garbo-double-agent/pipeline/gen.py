"""SDXL base + SDXL-Lightning 4-step UNet on CPU (bf16/AMX). Usage: gen.py shots.json outdir [ids...]"""
import json, sys, time, os
from pathlib import Path
import torch
from diffusers import StableDiffusionXLPipeline, UNet2DConditionModel, EulerDiscreteScheduler
from safetensors.torch import load_file

S = Path(__file__).parent
torch.set_num_threads(os.cpu_count())
dt = torch.bfloat16
unet = UNet2DConditionModel.from_config(UNet2DConditionModel.load_config(S / "models/sdxl/unet"))
unet.load_state_dict(load_file(S / "models/lightning/sdxl_lightning_4step_unet.safetensors"))
unet = unet.to(dt)
pipe = StableDiffusionXLPipeline.from_pretrained(S / "models/sdxl", unet=unet, torch_dtype=dt, variant="fp16")
pipe.scheduler = EulerDiscreteScheduler.from_config(pipe.scheduler.config, timestep_spacing="trailing")
pipe.set_progress_bar_config(disable=True)
if os.environ.get("LORA"):
    pipe.load_lora_weights(os.environ["LORA"], adapter_name="style")
    pipe.set_adapters(["style"], [float(os.environ.get("LORA_W", "0.7"))])
    pipe.fuse_lora(); print("LoRA fused", os.environ["LORA"])

spec = json.loads(Path(sys.argv[1]).read_text())
out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
only = set(sys.argv[3:])
W, H = spec.get("width", 832), spec.get("height", 1472)
log = open(out / "timing.log", "a")
for shot in spec["shots"]:
    if only and shot["id"] not in only:
        continue
    for k in range(shot.get("n", spec.get("n", 1))):
        seed = shot.get("seed", 1000) + k * 7919
        p = out / f"{shot['id']}_{k}.png"
        if p.exists():
            continue
        prompt = shot["prompt"] + ", " + spec["style"]
        t = time.time()
        img = pipe(prompt=prompt, num_inference_steps=4, guidance_scale=0, width=W, height=H,
                   generator=torch.Generator().manual_seed(seed)).images[0]
        img.save(p)
        msg = f"{p.name} seed={seed} {time.time()-t:.1f}s"
        print(msg, flush=True); log.write(msg + "\n"); log.flush()
