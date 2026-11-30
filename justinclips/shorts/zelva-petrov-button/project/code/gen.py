"""SDXL base + SDXL-Lightning 4-step UNet, CPU bf16 (AMX). Usage: gen.py shots.json outdir [ids...]"""
import json, sys, time, torch, os
from diffusers import StableDiffusionXLPipeline, UNet2DConditionModel, EulerDiscreteScheduler
from safetensors.torch import load_file
S = "/tmp/claude-0/-home-user-reel-render/1c351688-5f1b-5ab6-a8d0-88baea79b591/scratchpad"
torch.set_num_threads(4)
dt = torch.bfloat16
unet = UNet2DConditionModel.from_config(f"{S}/models/sdxl/unet/config.json").to(dt)
unet.load_state_dict(load_file(f"{S}/models/sdxl_lightning_4step_unet.safetensors"))
pipe = StableDiffusionXLPipeline.from_pretrained(f"{S}/models/sdxl", unet=unet, torch_dtype=dt, variant="fp16")
pipe.scheduler = EulerDiscreteScheduler.from_config(pipe.scheduler.config, timestep_spacing="trailing")
pipe.vae.to(torch.float32)  # avoid bf16 VAE artifacts
pipe.set_progress_bar_config(disable=True)
spec = json.load(open(sys.argv[1])); out = sys.argv[2]; only = set(sys.argv[3:])
W, H = spec.get("width", 832), spec.get("height", 1472)
for shot in spec["shots"]:
    if only and shot["id"] not in only: continue
    for seed in shot.get("seeds", [1, 2]):
        fn = f"{out}/{shot['id']}_s{seed}.png"
        if os.path.exists(fn): continue
        prompt = shot["prompt"] + ((", " + spec["style"]) if spec["style"] else "")
        t = time.time()
        g = torch.Generator().manual_seed(seed)
        with torch.inference_mode():
            lat = pipe(prompt=prompt, negative_prompt=None, num_inference_steps=4, guidance_scale=0,
                       width=W, height=H, generator=g, output_type="latent").images
            lat = lat.to(torch.float32) / pipe.vae.config.scaling_factor
            img = pipe.vae.decode(lat).sample
        img = pipe.image_processor.postprocess(img, output_type="pil")[0]
        img.save(fn)
        print(f"{fn} {time.time()-t:.1f}s", flush=True)
