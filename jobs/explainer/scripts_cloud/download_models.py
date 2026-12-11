#!/usr/bin/env python3
"""Download the Sketchfab models listed in model_sources.json.

Needs a free Sketchfab account. Copy your API token from
https://sketchfab.com/settings/password and pass it in the environment:

    SKETCHFAB_TOKEN=xxxx python3 download_models.py --out ~/Models/gap_library

By default only the picks are fetched (one per gap item). Use --all for every
candidate. Files already present are skipped, so the script can be re-run.
Each model lands in <out>/<item>/<model name>/ with a CREDIT.txt holding the
licence and the credit line to paste under the video.

Models hosted elsewhere (BlenderKit) are listed at the end: get those through
the BlenderKit add-on inside Blender.

Standard library only. Keep the output folder outside the repository.
"""
import argparse
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

API = "https://api.sketchfab.com/v3/models/{uid}/download"
HERE = os.path.dirname(os.path.abspath(__file__))
EXT = {"glb": ".glb", "gltf": ".zip", "source": ".zip", "usdz": ".usdz"}


def slug(text):
    return re.sub(r"[^A-Za-z0-9]+", "_", text).strip("_")[:60] or "model"


def get_links(uid, token):
    req = urllib.request.Request(
        API.format(uid=uid), headers={"Authorization": "Token " + token}
    )
    for attempt in range(6):
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                return json.load(resp)
        except urllib.error.HTTPError as err:
            if err.code == 429:
                wait = int(err.headers.get("Retry-After") or 60)
                print(f"   rate limited, waiting {wait}s")
                time.sleep(min(wait, 900) + 1)
                continue
            if err.code == 401:
                sys.exit("Sketchfab refused the token (401). Check SKETCHFAB_TOKEN.")
            raise
    raise RuntimeError("still rate limited after 6 tries")


def fetch(url, dest):
    tmp = dest + ".part"
    with urllib.request.urlopen(url, timeout=120) as resp, open(tmp, "wb") as fh:
        while True:
            chunk = resp.read(1 << 20)
            if not chunk:
                break
            fh.write(chunk)
    os.replace(tmp, dest)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--out", required=True, help="folder to save into")
    ap.add_argument("--all", action="store_true", help="every candidate, not only picks")
    ap.add_argument(
        "--format",
        default="glb",
        choices=sorted(EXT),
        help="glb (default, one file, imports straight into Blender), "
        "gltf (zip), source (the author's original upload, zip) or usdz",
    )
    ap.add_argument("--manifest", default=os.path.join(HERE, "model_sources.json"))
    args = ap.parse_args()

    token = os.environ.get("SKETCHFAB_TOKEN", "").strip()
    if not token:
        sys.exit("Set SKETCHFAB_TOKEN to your Sketchfab API token first.")

    with open(args.manifest, encoding="utf-8") as fh:
        rows = [r for r in json.load(fh) if args.all or r["pick"]]
    out = os.path.expanduser(args.out)
    done, failed, manual = 0, [], []

    for i, row in enumerate(rows, 1):
        label = f'{row["item"]}: {row["name"]}'
        if row["site"] != "sketchfab":
            manual.append(row)
            continue
        folder = os.path.join(out, slug(row["item"]), slug(row["name"]) + "_" + row["uid"][:6])
        dest = os.path.join(folder, slug(row["name"]) + EXT[args.format])
        if os.path.exists(dest):
            print(f"[{i}/{len(rows)}] have  {label}")
            done += 1
            continue
        print(f"[{i}/{len(rows)}] get   {label}")
        try:
            links = get_links(row["uid"], token)
            link = links.get(args.format) or links.get("glb") or links.get("gltf")
            if not link:
                raise RuntimeError("no downloadable file offered")
            os.makedirs(folder, exist_ok=True)
            fetch(link["url"], dest)
            with open(os.path.join(folder, "CREDIT.txt"), "w", encoding="utf-8") as fh:
                fh.write(
                    f'{row["name"]}\n{row["url"]}\nLicence: {row["licence"]}\n'
                    f'Credit: {row["credit"] or "none required"}\n'
                )
            done += 1
        except Exception as err:  # keep going; report at the end
            print(f"   FAILED: {err}")
            failed.append(label)
        time.sleep(1)

    print(f"\n{done} downloaded or already present, {len(failed)} failed.")
    for label in failed:
        print("  failed:", label)
    if manual:
        print("\nNot on Sketchfab, download by hand:")
        for row in manual:
            print(f'  {row["item"]}: {row["name"]}  {row["url"]}')


if __name__ == "__main__":
    main()
