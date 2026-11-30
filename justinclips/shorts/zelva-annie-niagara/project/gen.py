"""SDXL base + SDXL-Lightning 4-step UNet on CPU (bf16/AMX). Usage: gen.py shots.json outdir [ids...]"""
import json, sys, time, os
from pathlib import Path
import torch
from diffusers import StableDiffusionXLPipeline, UNet2DConditionModel, EulerDiscreteScheduler
from safetensors.torch import load_file

S = Path(__file__).parent
torch.set_num_threads(os.cpu_count())
DT = torch.bfloat16
shots = json.loads(Path(sys.argv[1]).read_text())
out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
only = set(sys.argv[3:])
W, H = int(os.environ.get("W", 768)), int(os.environ.get("H", 1344))
NC = int(os.environ.get("NC", 2))
CFG = float(os.environ.get("CFG", 2.0)); STEPS = int(os.environ.get("STEPS", 4))
NEG = os.environ.get("NEG", "photorealistic, 3d render, anime, painterly, realistic skin texture, pastel pink, young woman, smooth skin, white dress, pink dress, blue dress, teal dress, yellow dress, colorful clothing, vest, hat, glasses, spectacles, gore, blood, text, letters, watermark, blurry")

unet = UNet2DConditionModel.from_config(UNet2DConditionModel.load_config(S / "models/sdxl/unet"))
unet.load_state_dict(load_file(S / "models/sdxl_lightning_4step_unet.safetensors"))
unet = unet.to(DT)
pipe = StableDiffusionXLPipeline.from_pretrained(S / "models/sdxl", unet=unet, torch_dtype=DT, variant="fp16")
pipe.scheduler = EulerDiscreteScheduler.from_config(pipe.scheduler.config, timestep_spacing="trailing")
pipe.vae.to(torch.float32)  # SDXL VAE overflows in reduced precision
pipe.vae.config.force_upcast = True
pipe.set_progress_bar_config(disable=True)

style, chars = shots["style"], shots["characters"]

@torch.no_grad()
def encode(text):
    """Long-prompt encoding: 75-token chunks per CLIP encoder, concatenated along the sequence."""
    outs, pooled = [], None
    ids_all = [tok(text, add_special_tokens=False).input_ids for tok in (pipe.tokenizer, pipe.tokenizer_2)]
    nchunks = max(1, max((len(i) + 74) // 75 for i in ids_all))
    for (tok, te), ids in zip(((pipe.tokenizer, pipe.text_encoder), (pipe.tokenizer_2, pipe.text_encoder_2)), ids_all):
        hs = []
        for c in range(nchunks):
            ch = ids[c * 75:(c + 1) * 75]
            pad = tok.pad_token_id if tok.pad_token_id is not None else tok.eos_token_id
            x = [tok.bos_token_id] + ch + [tok.eos_token_id] + [pad] * (75 - len(ch))
            o = te(torch.tensor([x]), output_hidden_states=True)
            hs.append(o.hidden_states[-2])
            if te is pipe.text_encoder_2 and pooled is None:
                pooled = o[0]
        outs.append(torch.cat(hs, 1))
    return torch.cat(outs, -1).to(DT), pooled.to(DT)
log = out / "timings.jsonl"
for shot in shots["shots"]:
    if only and shot["id"] not in only:
        continue
    prompt = shot["prompt"]
    for k, v in chars.items():
        prompt = prompt.replace("{" + k + "}", v)
    prompt = f"{prompt}. {style}"
    for c in range(shot.get("n", NC)):
        seed = shot.get("seed", 1000) + c * 77
        f = out / f"{shot['id']}_{c}.png"
        if f.exists():
            continue
        t = time.time()
        pe, pp = encode(prompt)
        ne, npl = encode(NEG)
        n_ = max(pe.shape[1], ne.shape[1])
        padf = lambda e: torch.cat([e, e[:, -77:].repeat(1, (n_ - e.shape[1]) // 77, 1)], 1) if e.shape[1] < n_ else e
        pe, ne = padf(pe), padf(ne)
        lat = pipe(prompt_embeds=pe, pooled_prompt_embeds=pp, negative_prompt_embeds=ne, negative_pooled_prompt_embeds=npl, num_inference_steps=STEPS, guidance_scale=CFG, width=W, height=H, output_type="latent",
                   generator=torch.Generator().manual_seed(seed)).images
        with torch.no_grad():
            x = pipe.vae.decode(lat.float() / pipe.vae.config.scaling_factor).sample
        img = pipe.image_processor.postprocess(x, output_type="pil")[0]
        img.save(f)
        dt = time.time() - t
        with log.open("a") as fh:
            fh.write(json.dumps({"id": shot["id"], "c": c, "seed": seed, "sec": round(dt, 1), "w": W, "h": H, "prompt": prompt}) + "\n")
        print(f"{f.name} {dt:.1f}s", flush=True)
