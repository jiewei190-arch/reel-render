# faces.py — Bloo's flat 2D face sheet (our own design): thick black cartoon lines + white eye fills on a transparent 1024² decal.
# Drawn at 4x and downsampled for smooth lines. Writes jobs/bloo/faces/<name>.png and faces_sheet.png.
import math, pathlib
from PIL import Image, ImageDraw
H = pathlib.Path(__file__).resolve().parent; OUT = H / "faces"; OUT.mkdir(exist_ok=True)
S = 4; W = 1024 * S; LW = 26 * S; BLK = (18, 16, 22, 255); WHT = (250, 250, 246, 255); PINK = (238, 110, 120, 255); TONG = (232, 92, 104, 255)
EX, EY = 300 * S, 450 * S          # eye centres: x = 512 ± EX/... (left eye at 512-150, right at 512+150)
LX, RX = (512 - 150) * S, (512 + 150) * S

def new(): return Image.new("RGBA", (W, W), (0, 0, 0, 0))
def ell(d, cx, cy, rx, ry, fill=None, w=LW): d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=fill, outline=BLK, width=w)
def arc(d, cx, cy, rx, ry, a0, a1, w=LW): d.arc([cx - rx, cy - ry, cx + rx, cy + ry], a0, a1, fill=BLK, width=w)
def line(d, pts, w=LW):
    d.line(pts, fill=BLK, width=w, joint="curve")
    for p in (pts[0], pts[-1]): d.ellipse([p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2], fill=BLK)
def dot(d, cx, cy, r): d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=BLK)
def curve(p0, p1, p2, n=30): return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in [i / n for i in range(n + 1)]]
def brow(d, cx, y, ang, length=110 * S, w=LW):   # ang>0 = inner end down (angry)
    side = -1 if cx < 512 * S else 1; dx = length / 2; dy = math.tan(math.radians(ang)) * dx
    line(d, [(cx - dx, y - side * dy), (cx + dx, y + side * dy)], w)
def round_eyes(d, r=95 * S, ry=None, pup=34 * S, look=(0, 0), hi=True):
    ry = ry or r
    for cx in (LX, RX):
        ell(d, cx, EY, r, ry, fill=WHT, w=int(LW * .65))
        px, py = cx + look[0] * S, EY + look[1] * S; dot(d, px, py, pup)
        if hi: d.ellipse([px - pup * .45 + 8 * S, py - pup * .55, px - pup * .45 + 8 * S + pup * .5, py - pup * .55 + pup * .5], fill=WHT)
def lid_eyes(d, r=80 * S, lid=0.5, pup=30 * S, im=None):   # half-lidded: lower part of a white eye under a flat lid line
    for cx in (LX, RX):
        top = EY - r + 2 * r * lid
        m = Image.new("L", (W, W), 0); md = ImageDraw.Draw(m); md.ellipse([cx - r, EY - r, cx + r, EY + r], fill=255); md.rectangle([0, 0, W, top], fill=0)
        layer = Image.new("RGBA", (W, W), (0, 0, 0, 0)); ld = ImageDraw.Draw(layer); ld.ellipse([cx - r, EY - r, cx + r, EY + r], fill=WHT, outline=BLK, width=LW); dot(ld, cx, top + (EY + r - top) * .45, pup)
        im.paste(layer, (0, 0), Image.composite(layer.split()[3], Image.new("L", (W, W), 0), m))
        line(d, [(cx - r - 10 * S, top), (cx + r + 10 * S, top)])
def arc_eyes(d, up=True, rx=80 * S, ry=55 * S):     # ^ ^ (happy) or u u
    for cx in (LX, RX): arc(d, cx, EY + (25 * S if up else -10 * S), rx, ry, 200 if up else 20, 340 if up else 160)
def line_eyes(d, y=EY, rx=75 * S, tilt=0):
    for cx in (LX, RX):
        s = -1 if cx < 512 * S else 1; line(d, [(cx - rx, y - s * tilt * S), (cx + rx, y + s * tilt * S)])
MY = 700 * S
def face(name):
    im = new(); d = ImageDraw.Draw(im); c = 512 * S
    if name == "neutral":
        round_eyes(d, r=74 * S, ry=86 * S, pup=30 * S); line(d, curve((c - 90 * S, MY), (c, MY + 35 * S), (c + 90 * S, MY)))
    elif name == "blink":
        line_eyes(d, y=EY + 15 * S); line(d, curve((c - 90 * S, MY), (c, MY + 35 * S), (c + 90 * S, MY)))
    elif name == "happy":
        arc_eyes(d, up=True); line(d, curve((c - 150 * S, MY - 30 * S), (c, MY + 110 * S), (c + 150 * S, MY - 30 * S)))
    elif name == "delighted":
        arc_eyes(d, up=True, rx=90 * S, ry=65 * S)
        poly = curve((c - 190 * S, MY - 60 * S), (c, MY + 230 * S), (c + 190 * S, MY - 60 * S)); d.polygon(poly, fill=BLK)
        tongue = curve((c - 90 * S, MY + 70 * S), (c, MY + 160 * S), (c + 90 * S, MY + 70 * S)); d.polygon(tongue, fill=TONG)
        for cx in (LX - 40 * S, RX + 40 * S): d.ellipse([cx - 55 * S, EY + 110 * S, cx + 55 * S, EY + 150 * S], fill=PINK)
    elif name == "unimpressed":
        lid_eyes(d, lid=0.45, im=im); line(d, [(c - 100 * S, MY + 20 * S), (c + 100 * S, MY + 20 * S)])
    elif name == "chewing":
        line_eyes(d, y=EY + 10 * S, rx=70 * S, tilt=10)
        line(d, [(c - 110 * S, MY + 20 * S), (c - 55 * S, MY - 15 * S), (c, MY + 20 * S), (c + 55 * S, MY - 15 * S), (c + 110 * S, MY + 20 * S)])
        for cx, a0, a1 in ((c - 215 * S, 110, 250), (c + 215 * S, -70, 70)): arc(d, cx, MY - 20 * S, 55 * S, 70 * S, a0, a1, w=int(LW * .8))
    elif name == "shocked":
        round_eyes(d, r=115 * S, pup=24 * S, hi=False); ell(d, c, MY + 50 * S, 55 * S, 75 * S, fill=BLK)
        for cx in (LX, RX): brow(d, cx, EY - 175 * S, 12)
    elif name == "furious":
        round_eyes(d, r=78 * S, ry=62 * S, pup=26 * S, hi=False)
        for cx in (LX, RX): brow(d, cx, EY - 95 * S, -26, length=150 * S, w=int(LW * 1.3))
        d.rounded_rectangle([c - 160 * S, MY - 20 * S, c + 160 * S, MY + 100 * S], radius=34 * S, fill=WHT, outline=BLK, width=LW)
        for x in (-80, 0, 80): d.line([(c + x * S, MY - 10 * S), (c + x * S, MY + 90 * S)], fill=BLK, width=int(LW * .4))
        d.line([(c - 150 * S, MY + 40 * S), (c + 150 * S, MY + 40 * S)], fill=BLK, width=int(LW * .4))
    elif name == "blank":
        for cx in (LX, RX): dot(d, cx, EY + 20 * S, 26 * S)
    elif name == "squint":
        for cx in (LX, RX):
            s = -1 if cx < c else 1; line(d, [(cx - s * 80 * S, EY - 25 * S), (cx + s * 40 * S, EY + 10 * S), (cx - s * 80 * S, EY + 45 * S)])
        line(d, curve((c - 80 * S, MY + 30 * S), (c, MY + 5 * S), (c + 80 * S, MY + 30 * S)))
    return im.resize((1024, 1024), Image.LANCZOS)
NAMES = ["neutral", "blink", "happy", "delighted", "unimpressed", "chewing", "shocked", "furious", "blank", "squint"]
if __name__ == "__main__":
    tiles = []
    for n in NAMES:
        im = face(n); im.save(OUT / f"{n}.png"); tiles.append(im)
    sh = Image.new("RGBA", (5 * 300, 2 * 330), (69, 196, 201, 255)); d = ImageDraw.Draw(sh)
    for i, (n, im) in enumerate(zip(NAMES, tiles)):
        x, y = (i % 5) * 300, (i // 5) * 330; sh.alpha_composite(im.resize((300, 300)), (x, y)); d.text((x + 10, y + 305), n, fill=(20, 20, 20, 255))
    sh.save(H / "faces_sheet.png"); print("ok", len(NAMES))
