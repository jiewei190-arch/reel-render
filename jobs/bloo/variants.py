# variants.py — 5 original blocky-toy mascot designs (same soft-block body style, our own outfits), headless Blender.
#   blender -b -P variants.py -- <outdir>
# Body: cube head, boxy torso, block arms + legs, heavy bevels, vinyl material, flat 2D face decal (faces/neutral.png).
import bpy, sys, math, pathlib
from mathutils import Vector
H = pathlib.Path(__file__).resolve().parent
OUT = pathlib.Path(sys.argv[sys.argv.index("--") + 1]) if "--" in sys.argv else H / "out"; OUT.mkdir(parents=True, exist_ok=True)
D = bpy.data
for o in list(D.objects): D.objects.remove(o, do_unlink=True)
def lin(h): h = h.lstrip('#'); return [((int(h[i:i + 2], 16) / 255) / 12.92 if int(h[i:i + 2], 16) / 255 <= .04045 else ((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4) for i in (0, 2, 4)]
_M = {}
def vinyl(h, rough=.4):
    if (h, rough) in _M: return _M[(h, rough)]
    m = D.materials.new(h); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*lin(h), 1); b.inputs["Roughness"].default_value = rough
    if "Coat Weight" in b.inputs: b.inputs["Coat Weight"].default_value = .15; b.inputs["Coat Roughness"].default_value = .35
    _M[(h, rough)] = m; return m
def box(size, loc, col, bev=.1, parent=None, rot=(0, 0, 0), rough=.4):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(scale=True)
    md = o.modifiers.new("b", "BEVEL"); md.width = bev; md.segments = 8; md.limit_method = "ANGLE"
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(vinyl(col, rough)); o.parent = parent; return o
def cyl(r, depth, loc, col, rot=(0, 0, 0), parent=None, verts=32):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts); o = bpy.context.object
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(vinyl(col)); o.parent = parent; return o
def torus(R, r, loc, col, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot); o = bpy.context.object
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(vinyl(col)); o.parent = parent; return o
def sphere(r, loc, col, parent=None, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=32, ring_count=16); o = bpy.context.object; o.scale = scale
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(vinyl(col)); o.parent = parent; return o
def tube(pts, r, col, parent=None, taper=None):
    cu = D.curves.new("t", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new("BEZIER"); sp.bezier_points.add(len(pts) - 1)
    for i, (bp, p) in enumerate(zip(sp.bezier_points, pts)):
        bp.co = p; bp.handle_left_type = bp.handle_right_type = "AUTO"
        if taper: bp.radius = taper[i]
    o = D.objects.new("t", cu); bpy.context.scene.collection.objects.link(o); o.data.materials.append(vinyl(col)); o.parent = parent; return o
def face(parent, z):
    bpy.ops.mesh.primitive_plane_add(size=.98, location=(0, -.455, z), rotation=(math.pi / 2, 0, 0)); f = bpy.context.object; f.parent = parent
    m = D.materials.get("facemat")
    if not m:
        m = D.materials.new("facemat"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; im = nt.nodes.new("ShaderNodeTexImage"); im.extension = "CLIP"
        im.image = D.images.load(str(H / "faces" / "neutral.png")); uv = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); k = 1.5
        mp.inputs["Scale"].default_value = (1 / k, 1 / k, 1); mp.inputs["Location"].default_value = (.5 - .5 / k, .5 - .5 / k + .03, 0)
        nt.links.new(uv.outputs["UV"], mp.inputs["Vector"]); nt.links.new(mp.outputs["Vector"], im.inputs["Vector"]); nt.links.new(im.outputs["Color"], b.inputs["Base Color"]); nt.links.new(im.outputs["Alpha"], b.inputs["Alpha"])
    f.data.materials.append(m)

# body layout (metres): legs 0–1.0, torso 1.0–2.0, head 2.0–3.0; arms hang beside the torso
def figure(x, skin, top, top2, legs, shoes, sole, extra):
    bpy.ops.object.empty_add(location=(x, 0, 0)); R = bpy.context.object
    L = lambda p: (p[0], p[1], p[2])
    for lx in (-.26, .26):
        box((.5, .52, .82), (lx, 0, .53), legs, .1, R); box((.54, .66, .2), (lx, -.06, .1), shoes, .07, R); box((.55, .67, .05), (lx, -.06, .025), sole, .02, R)
    box((1.04, .56, 1.02), (0, 0, 1.5), top, .14, R)
    for ax in (-.79, .79):
        box((.5, .52, .66), (ax, 0, 1.66), top, .13, R); box((.47, .5, .4), (ax, 0, 1.15), skin, .13, R)   # sleeve + bare forearm/hand block
    box((.94, .9, .94), (0, 0, 2.49), skin, .17, R); face(R, 2.47)
    extra(R, top2)
    return R

def hoodie(R, c2):   # drawstrings + pocket + hood roll
    for x in (-.14, .14): cyl(.025, .3, (x, -.29, 1.78), "#F4F2EC", parent=R); sphere(.04, (x, -.3, 1.62), "#F4F2EC", R)
    box((.66, .05, .26), (0, -.28, 1.25), c2, .05, R); box((.86, .28, .3), (0, .3, 1.97), c2, .12, R)
def hair_tuft(R, col):
    for i, (x, z, s) in enumerate(((-.18, 3.0, .26), (.05, 3.04, .3), (.26, 2.99, .22))): box((s, s * 1.1, s * .9), (x, -.05 + i * .06, z), col, .09, R, rot=(0, .3 - i * .25, 0))
def cap_back(R, col):
    box((.98, .94, .26), (0, 0, 3.02), col, .12, R); box((.6, .45, .07), (0, .6, 2.95), col, .03, R)        # crown + backwards brim
    sphere(.06, (0, 0, 3.17), col, R)
def star(R, cx, cz, r, col, y):
    import bmesh
    me = D.meshes.new("star"); bm = bmesh.new(); vs = []
    for i in range(10):
        a = math.pi / 2 + i * math.pi / 5; rr = r if i % 2 == 0 else r * .42; vs.append(bm.verts.new((cx + math.cos(a) * rr, y, cz + math.sin(a) * rr)))
    bm.faces.new(vs); bm.to_mesh(me); o = D.objects.new("star", me); bpy.context.scene.collection.objects.link(o)
    s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = .02; o.data.materials.append(vinyl(col)); o.parent = R
def headphones(R, col):
    tube([(-.52, 0, 2.6), (-.4, 0, 3.08), (0, 0, 3.12), (.4, 0, 3.08), (.52, 0, 2.6)], .05, col, R)
    for x in (-.52, .52): cyl(.18, .14, (x, 0, 2.5), col, rot=(0, math.pi / 2, 0), parent=R); cyl(.14, .03, (x * 1.13, 0, 2.5), "#E8463A", rot=(0, math.pi / 2, 0), parent=R)
def glasses(R, col):
    for x in (-.2, .2): torus(.14, .022, (x, -.475, 2.56), col, rot=(math.pi / 2, 0, 0), parent=R)
    box((.14, .03, .03), (0, -.475, 2.58), col, .01, R)
def cowlick(R, col): tube([(0, 0, 2.95), (.05, -.04, 3.12), (.19, -.12, 3.17), (.24, -.2, 3.08)], .055, col, R, taper=[1.4, 1.1, .8, .3])
def jacket(R, c2):   # open jacket: white tee panel + collar
    box((.5, .04, .9), (0, -.29, 1.5), "#F4F2EC", .04, R); box((1.08, .6, .12), (0, 0, 1.98), c2, .06, R)
    for x in (-.34, .34): box((.2, .04, .14), (x, -.29, 1.3), c2, .03, R)

DESIGNS = [
    # skin, top, top2, legs, shoes, sole, extra
    ("#D9A27A", "#D83A3A", "#B22C2C", "#2E3E5C", "#F4F2EC", "#D83A3A", lambda R, c: (hoodie(R, c), hair_tuft(R, "#4A2E22"))),
    ("#7FD8B4", "#25252B", "#F4F2EC", "#8A8F99", "#E8463A", "#F4F2EC", lambda R, c: (star(R, 0, 1.62, .17, c, -.295), cap_back(R, "#F28C28"))),
    ("#F5B99A", "#8A5AD0", "#6E44B0", "#22222A", "#F2C230", "#22222A", lambda R, c: (box((1.12, .62, .2), (0, 0, 1.0), c, .1, R), cowlick(R, "#F5B99A"))),
    ("#9A6642", "#5E7A3E", "#4A6230", "#C9B48A", "#3A3A42", "#F4F2EC", lambda R, c: (jacket(R, c), headphones(R, "#2A2A30"))),
    ("#F2A7C4", "#4C7DC8", "#3A64A8", "#2A2A30", "#F4F2EC", "#4C7DC8", lambda R, c: (jacket(R, c), glasses(R, "#1E1E24"))),
]
for i, d in enumerate(DESIGNS): figure((i - 2) * 2.6, *d)

# light, floor (shadow catcher), camera, render
def area(loc, target, power, size, col="#FFFFFF"):
    L = D.lights.new("a", "AREA"); L.energy = power; L.size = size; L.color = lin(col); o = D.objects.new("a", L); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
area((-7, -7, 9), (0, 0, 1.6), 3600, 5, "#FFF4E6"); area((8, -5, 3), (0, 0, 1.5), 650, 6, "#E6F0FF"); area((0, 6, 7), (0, 0, 2), 1200, 6)
w = D.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (*lin("#8E939A"), 1); w.node_tree.nodes["Background"].inputs[1].default_value = .35
bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.is_shadow_catcher = True
cd = D.cameras.new("c"); cd.lens = 50; cam = D.objects.new("c", cd); bpy.context.scene.collection.objects.link(cam); cam.location = (0, -20.5, 3.2)
cam.rotation_euler = (Vector((0, 0, 1.55)) - cam.location).to_track_quat("-Z", "Y").to_euler(); bpy.context.scene.camera = cam
sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.render.resolution_x = 2400; sc.render.resolution_y = 1100; sc.render.film_transparent = True
pr = bpy.context.preferences.addons["cycles"].preferences
for dt in ("OPTIX", "CUDA"):
    try: pr.compute_device_type = dt; pr.get_devices(); break
    except Exception: pass
for dv in pr.devices: dv.use = dv.type != "CPU"
sc.cycles.device = "GPU"; sc.cycles.samples = 160; sc.cycles.use_denoising = True; sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"; sc.view_settings.exposure = -.1
sc.render.filepath = str(OUT / "variants5.png"); bpy.ops.render.render(write_still=True); print("wrote", sc.render.filepath)
