# bloo.py — Bloo (our original cube-kid mascot) in Blender, headless.
#   blender -b -P bloo.py -- <mode> <outdir>      mode = turn | faces | hero
# Kit: soft bevelled vinyl blocks, flat 2D face decal (swappable, faces/*.png), rubber-hose arms (bezier curve that follows a hand target),
# one strong key light from the upper left + weak fill + rim, grey studio backdrop (sheets) or a small apartment set (hero).
import bpy, sys, math, pathlib
from mathutils import Vector
H = pathlib.Path(__file__).resolve().parent
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else ["turn", str(H / "out")]
MODE, OUT = argv[0], pathlib.Path(argv[1]); OUT.mkdir(parents=True, exist_ok=True)
D = bpy.data
for o in list(D.objects): D.objects.remove(o, do_unlink=True)

def lin(h):
    h = h.lstrip('#'); return [((int(h[i:i + 2], 16) / 255) / 12.92 if int(h[i:i + 2], 16) / 255 <= .04045 else ((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4) for i in (0, 2, 4)]
_M = {}
def vinyl(h, rough=.42, coat=.15):
    if (h, rough) in _M: return _M[(h, rough)]
    m = D.materials.new("v_" + h); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*lin(h), 1); b.inputs["Roughness"].default_value = rough
    if "Coat Weight" in b.inputs: b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .35
    _M[(h, rough)] = m; return m
def bevel(o, w, seg=8):
    md = o.modifiers.new("bev", "BEVEL"); md.width = w; md.segments = seg; md.limit_method = "ANGLE"; md.harden_normals = False
    o.data.shade_smooth() if hasattr(o.data, "shade_smooth") else None
    for p in o.data.polygons: p.use_smooth = True
    return o
def box(name, size, loc, col, bev=.1, parent=None, rough=.42):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True); bevel(o, bev); o.data.materials.append(vinyl(col, rough))
    if parent: o.parent = parent
    return o
def cyl(name, r, depth, loc, col, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=24); o = bpy.context.object; o.name = name
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(vinyl(col)); o.parent = parent; return o
def sphere(name, r, loc, col, parent=None, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=32, ring_count=16); o = bpy.context.object; o.name = name; o.scale = scale
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(vinyl(col)); o.parent = parent; return o
def tube(name, pts, r, col, parent=None, taper=None):
    cu = D.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 6; cu.use_fill_caps = True; cu.resolution_u = 16
    sp = cu.splines.new("BEZIER"); sp.bezier_points.add(len(pts) - 1)
    for bp, p in zip(sp.bezier_points, pts): bp.co = p; bp.handle_left_type = bp.handle_right_type = "AUTO"
    if taper:
        for bp, t in zip(sp.bezier_points, taper): bp.radius = t
    o = D.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); o.data.materials.append(vinyl(col)); o.parent = parent; return o

# ---------------- Bloo ----------------
TEAL, ORANGE, ORANGE_D, GREY, WHITE, SOLE = "#3FBFC6", "#F2892E", "#D86F1C", "#5B6473", "#F3F1EA", "#E8742A"
class Bloo:
    def __init__(s, loc=(0, 0, 0)):
        bpy.ops.object.empty_add(location=loc); s.root = bpy.context.object; s.root.name = "bloo_root"; R = s.root
        for x in (-.21, .21):
            box("leg", (.3, .32, .44), (x, 0, .34), GREY, .09, R)
            box("shoe", (.34, .46, .15), (x, -.05, .075), WHITE, .06, R); box("sole", (.35, .47, .04), (x, -.05, .02), SOLE, .015, R)
        s.torso = box("hoodie", (1.0, .62, .8), (0, 0, .92), ORANGE, .17, R)
        box("pocket", (.62, .05, .22), (0, -.31, .74), ORANGE_D, .05, R)
        box("hood", (.8, .26, .28), (0, .3, 1.25), ORANGE_D, .11, R)
        box("collar", (.62, .5, .1), (0, -.02, 1.32), ORANGE_D, .05, R)
        for x in (-.12, .12):
            cyl("string", .022, .22, (x, -.325, 1.17), WHITE, parent=R); sphere("tip", .035, (x, -.33, 1.05), WHITE, R)
        s.head = box("head", (.92, .82, .86), (0, 0, 1.79), TEAL, .15, R)
        tube("cowlick", [(0, .02, 2.2), (.04, -.02, 2.33), (.16, -.1, 2.37), (.2, -.16, 2.3)], .045, TEAL, R, taper=[1.4, 1.1, .8, .35])
        # face decal plane (front, facing -Y)
        bpy.ops.mesh.primitive_plane_add(size=.86, location=(0, -.413, 1.79), rotation=(math.pi / 2, 0, 0)); s.face = bpy.context.object; s.face.name = "face"; s.face.parent = R
        s.fmat = D.materials.new("face"); s.fmat.use_nodes = True; nt = s.fmat.node_tree; b = nt.nodes["Principled BSDF"]
        s.img = nt.nodes.new("ShaderNodeTexImage"); s.img.interpolation = "Cubic"; s.img.extension = "CLIP"
        uv = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); k = 1.55   # zoom the face drawing to fill the head front
        mp.inputs["Scale"].default_value = (1 / k, 1 / k, 1); mp.inputs["Location"].default_value = (.5 - .5 / k, .5 - .5 / k + .02, 0)
        nt.links.new(uv.outputs["UV"], mp.inputs["Vector"]); nt.links.new(mp.outputs["Vector"], s.img.inputs["Vector"]); nt.links.new(s.img.outputs["Color"], b.inputs["Base Color"]); nt.links.new(s.img.outputs["Alpha"], b.inputs["Alpha"])
        b.inputs["Roughness"].default_value = .5; s.face.data.materials.append(s.fmat); s.set_face("neutral")
        s.arms = {}; s.hands = {}
        for side in (-1, 1): s.arm(side, (side * .66, -.06, .62))
    def set_face(s, name):
        s.img.image = D.images.load(str(H / "faces" / f"{name}.png"), check_existing=True)
    def arm(s, side, hand, bend=.12):
        """rubber-hose arm: shoulder -> hand, mid point pushed outward/down by `bend` (the whole arm follows the hand target)."""
        if side in s.arms: D.objects.remove(s.arms[side], do_unlink=True); D.objects.remove(s.hands[side], do_unlink=True)
        sh = Vector((side * .5, 0, 1.2)); hd = Vector(hand); mid = (sh + hd) / 2 + Vector((side * bend, 0, -bend * .5))
        s.arms[side] = tube("arm", [tuple(sh), tuple(mid), tuple(hd)], .105, ORANGE, s.root, taper=[1.15, 1, .95])
        cuff = hd + (hd - mid).normalized() * -.02
        s.hands[side] = sphere("hand", .13, tuple(hd + (hd - mid).normalized() * .06), TEAL, s.root, scale=(1, .9, 1))

# ---------------- light + world ----------------
def area(name, loc, target, power, size, col="#FFFFFF"):
    L = D.lights.new(name, "AREA"); L.energy = power; L.size = size; L.color = lin(col)
    o = D.objects.new(name, L); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o
def lights(key=1.0):
    area("key", (-2.6, -2.9, 3.8), (0, 0, 1.3), 900 * key, 2.2, "#FFF4E6")     # one strong key, upper left
    area("fill", (3.0, -2.2, 1.6), (0, 0, 1.2), 110, 3.0, "#E6F0FF")          # weak fill
    area("rim", (1.6, 2.6, 3.2), (0, 0, 1.6), 260, 1.5, "#FFFFFF")           # separation
def world(col="#8E939A", strength=.35):
    w = D.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (*lin(col), 1); bg.inputs[1].default_value = strength
def studio(col="#8C9097"):   # shadow-catcher floor; the render is transparent and gets composited over a flat grey (no horizon line)
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0)); f = bpy.context.object; f.is_shadow_catcher = True
    bpy.context.scene.render.film_transparent = True
def camera(loc, look, lens=50, ortho=None):
    cd = D.cameras.new("cam"); cd.lens = lens
    if ortho: cd.type = "ORTHO"; cd.ortho_scale = ortho
    o = D.objects.new("cam", cd); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); bpy.context.scene.camera = o; return o
def render_setup(w, h, samples=128):
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.resolution_percentage = 100
    pr = bpy.context.preferences.addons["cycles"].preferences
    for dt in ("OPTIX", "CUDA"):
        try: pr.compute_device_type = dt; pr.get_devices(); break
        except Exception: pass
    for d in pr.devices: d.use = d.type != "CPU"
    sc.cycles.device = "GPU"; sc.cycles.samples = samples; sc.cycles.use_denoising = True
    sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"; sc.view_settings.exposure = -.15
def shoot(path):
    bpy.context.scene.render.filepath = str(path); bpy.ops.render.render(write_still=True); print("wrote", path)

# ---------------- apartment set (hero) ----------------
def apartment():
    wall = "#A3A7AD"
    bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 1.7, 3), rotation=(math.pi / 2, 0, 0)); w = bpy.context.object; w.data.materials.append(vinyl(wall, .85, 0))
    bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, 0)); fl = bpy.context.object; fl.data.materials.append(vinyl("#8A6A4E", .6, 0))
    # window on the right: frame + bright sky plane + daylight through it
    wx, wz = 1.55, 1.95
    for (sx, sz, x, z) in ((1.3, .08, wx, wz + .75), (1.3, .08, wx, wz - .75), (.08, 1.58, wx - .65, wz), (.08, 1.58, wx + .65, wz), (1.3, .05, wx, wz), (.05, 1.58, wx, wz)):
        box("win", (sx, .1, sz), (x, 1.66, z), "#F2F2EE", .02)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(wx, 1.685, wz), rotation=(math.pi / 2, 0, 0)); sky = bpy.context.object; sky.scale = (1.25, 1.5, 1)
    m = D.materials.new("sky"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); e = nt.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (*lin("#CFE6FF"), 1); e.inputs[1].default_value = 3.0
    o = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(e.outputs[0], o.inputs[0]); sky.data.materials.append(m)
    area("window_light", (wx, 2.4, wz), (0, 0, 1.2), 220, 1.4, "#DDEBFF")
    # shelf with a plant and two books on the left
    box("shelf", (1.1, .3, .06), (-1.45, 1.55, 2.25), "#C9A27A", .02)
    cyl("pot", .13, .2, (-1.7, 1.55, 2.38), "#E7E2D8"); sphere("plant", .2, (-1.7, 1.55, 2.62), "#5E9A5A", scale=(1, 1, 1.2))
    for i, c in enumerate(("#3F6FB0", "#C84B4B")): box("book", (.07, .24, .3), (-1.3 + i * .09, 1.55, 2.43), c, .01)
    # wooden table across the bottom third (procedural grain)
    t = box("table", (3.6, 1.1, .12), (0, -.55, .94), "#9C6B43", .03, rough=.55)
    box("counter_front", (3.5, .9, .94), (0, -.6, .47), "#7A5638", .02, rough=.6)   # solid counter under the top: nothing visible below the table
    m = D.materials.new("wood"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; wv = nt.nodes.new("ShaderNodeTexWave"); wv.wave_type = "BANDS"; wv.bands_direction = "X"; wv.inputs["Scale"].default_value = 1.2; wv.inputs["Distortion"].default_value = 3.5; wv.inputs["Detail"].default_value = 4
    tc = nt.nodes.new("ShaderNodeTexCoord"); mpw = nt.nodes.new("ShaderNodeMapping"); mpw.inputs["Scale"].default_value = (.25, 3.0, 1); nt.links.new(tc.outputs["Object"], mpw.inputs["Vector"]); nt.links.new(mpw.outputs["Vector"], wv.inputs["Vector"])
    cr = nt.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].color = (*lin("#7A4E2E"), 1); cr.color_ramp.elements[1].color = (*lin("#B47D4E"), 1)
    nt.links.new(wv.outputs["Fac"], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .5
    t.data.materials.clear(); t.data.materials.append(m)
    # generic mug (no logo)
    cyl("mug", .11, .2, (1.0, -.45, 1.1), "#F3F1EA"); bpy.ops.mesh.primitive_torus_add(major_radius=.065, minor_radius=.018, location=(1.13, -.45, 1.1), rotation=(math.pi / 2, 0, 0)); h = bpy.context.object; h.data.materials.append(vinyl("#F3F1EA"))

# ---------------- modes ----------------
if MODE == "turn":
    world(); studio(); lights(); b = Bloo(); render_setup(900, 1400, 128)
    camera((0, -7.2, 1.35), (0, 0, 1.18), lens=60)
    for name, ang in (("front", 0), ("three_quarter", -35), ("side", -90), ("back", 180)):
        b.root.rotation_euler = (0, 0, math.radians(ang)); shoot(OUT / f"turn_{name}.png")
elif MODE == "faces":
    world(); studio(); lights(); b = Bloo(); render_setup(640, 640, 96)
    camera((-.35, -3.2, 1.95), (0, 0, 1.8), lens=75)
    for n in ("happy", "delighted", "unimpressed", "chewing", "shocked", "furious", "blank", "squint"):
        b.set_face(n); shoot(OUT / f"face_{n}.png")
elif MODE == "hero":
    world("#B8BCC2", .3); apartment(); lights(.85); b = Bloo((0, .1, -.12)); render_setup(1080, 1920, 160)
    b.arm(-1, (-.5, -.52, 1.25), bend=.1); b.arm(1, (.52, -.54, 1.25), bend=.1); b.set_face("happy")
    camera((0, -3.6, 1.62), (0, 0, 1.48), lens=42)
    shoot(OUT / "hero_table.png")
