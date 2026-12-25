"""Models and renders the laptop with Blender Cycles. Units are centimetres.
Run: python laptop.py OUT_DIR [--scale 1.0] [--samples 256]
Writes laptop.png (black screen, transparent, with shadow) and mask.png (display only).
At scale 1 the frame is 4000x2500 and the display is exactly 2880x1800 at x=560, y=209,
so the 2x Figma exports land on it pixel for pixel."""
import bpy, math, sys, os, argparse
from mathutils import Vector
ap = argparse.ArgumentParser()
ap.add_argument('out'); ap.add_argument('--scale', type=float, default=1); ap.add_argument('--samples', type=int, default=256)
ap.add_argument('--crop', default='')   # x0,y0,x1,y1 as 0-1 fractions from top left
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)

# ---------- dimensions ----------
W = 31.34; DEPTH = 22.15; BACK = .75; R = 1.15       # body
BASE_T = 1.12; FEET = .13; FLOOR = -BASE_T - FEET     # deck top is z=0
GAP = .30; RIM = .12; BEZEL = .55; DW, DH = 30.0, 18.75
LID_T = .46; LID_H = DH + 2*(RIM+BEZEL)
DISP_Z = GAP + RIM + BEZEL                            # display bottom
CAM_D = 186; CAM_Z = 10; FRAME_W = 4000/96
FRAME_TOP = DISP_Z + DH + 209/96
CENTRE_Z = FRAME_TOP - 2500/96/2

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; C = S.collection

# ---------- geometry helpers ----------
def rr(w, h, r, n=24):
    r = max(r, 1e-4); pts = []
    for cx, cy, s in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(n+1):
            t = math.radians(s + 90*i/n); pts.append((cx+r*math.cos(t), cy+r*math.sin(t)))
    return pts
def slab(name, w, h, r, t, bt=.05, bb=None, mat=None, n=24, seg=6):
    """Rounded slab, z from 0 to t, with rounded top (bt) and bottom (bb) edges."""
    bb = bt if bb is None else bb; prof = []
    for i in range(seg+1):
        q = math.pi/2*i/seg; prof.append((bb*(1-math.sin(q)), bb*(1-math.cos(q))))
    for i in range(seg+1):
        q = math.pi/2*i/seg; prof.append((bt*(1-math.cos(q)), t-bt*(1-math.sin(q))))
    V = []; F = []
    for ins, z in prof: V += [(x, y, z) for x, y in rr(w-2*ins, h-2*ins, r-ins, n)]
    m = 4*(n+1)
    for k in range(len(prof)-1):
        for i in range(m): j = (i+1) % m; F.append((k*m+i, k*m+j, (k+1)*m+j, (k+1)*m+i))
    F.append(tuple(reversed(range(m)))); F.append(tuple(range((len(prof)-1)*m, len(prof)*m)))
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.validate(); me.shade_smooth()
    o = bpy.data.objects.new(name, me); C.objects.link(o)
    if mat: me.materials.append(mat)
    return o
def smooth(o, bevel=0):
    if bevel:
        b = o.modifiers.new('bevel', 'BEVEL'); b.width = bevel; b.segments = 4; b.limit_method = 'ANGLE'
        b.angle_limit = math.radians(50); b.use_clamp_overlap = True
    w = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); w.keep_sharp = False; w.weight = 100
def cut(o, tool):
    b = o.modifiers.new('cut', 'BOOLEAN'); b.object = tool; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'
    tool.hide_render = True
def upright(o): o.rotation_euler = (math.pi/2, 0, 0)     # slab z -> world -y

# ---------- materials ----------
def mat(name, col, metal, rough, bump=0, scale=900, spec=.5, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec
    b.inputs['Coat Weight'].default_value = coat
    if bump:   # bead blasted aluminium: very fine grain in height and roughness
        tc = nt.nodes.new('ShaderNodeTexCoord'); no = nt.nodes.new('ShaderNodeTexNoise'); bu = nt.nodes.new('ShaderNodeBump')
        no.inputs['Scale'].default_value = scale; no.inputs['Detail'].default_value = 3
        bu.inputs['Strength'].default_value = bump; bu.inputs['Distance'].default_value = .004
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = rough-.05; mr.inputs['To Max'].default_value = rough+.05
        L = nt.links.new; L(tc.outputs['Object'], no.inputs['Vector']); L(no.outputs['Fac'], bu.inputs['Height'])
        L(bu.outputs['Normal'], b.inputs['Normal']); L(no.outputs['Fac'], mr.inputs['Value']); L(mr.outputs['Result'], b.inputs['Roughness'])
    return m
ALU = mat('graphite aluminium', (.088, .091, .098), 1, .29, .22, 28)
ALU_D = mat('hinge', (.05, .051, .055), 1, .42)
GLASS = mat('bezel glass', (.0012, .0012, .0014), 0, .16, spec=.10)
KEY = mat('key', (.004, .004, .0045), 0, .6, spec=.12)
WELL = mat('key well', (.006, .006, .007), 0, .7, spec=.1)
RUB = mat('rubber', (.012, .012, .012), 0, .8)
BLACK = mat('display off', (0, 0, 0), 0, 1, spec=0)

# ---------- base ----------
cy = BACK - DEPTH/2
base = slab('base', W, DEPTH, R, BASE_T, .10, .40, ALU, 32, 8); base.location = (0, cy, -BASE_T)
front = BACK - DEPTH
g = slab('groove', 5.6, 1.1, .5, 1, .02, .16, None, 16); g.location = (0, front - .12, -.24); cut(base, g)
kw, kh, ky = 27.7, 10.7, -7.4
w = slab('well', kw, kh, .35, 1, .01, .02, None, 8); w.location = (0, ky, -.13); cut(base, w)
tp = slab('padcut', 13.4, 7.5, .5, 1, .01, .01, None, 8); tp.location = (0, -17.05, -.05); cut(base, tp)
smooth(base, .022)
f = slab('well floor', kw-.05, kh-.05, .33, .02, .003, mat=WELL); f.location = (0, ky, -.145)
p = slab('trackpad', 13.34, 7.44, .48, .04, .012, mat=ALU); p.location = (0, -17.05, -.052); smooth(p)
rows = [[1.45]+[1]*12+[1.05], [1]*13+[1.5], [1.5]+[1]*13, [1.75]+[1]*11+[1.75], [2.25]+[1]*10+[2.25], [1, 1, 1, 1.25, 5, 1.25, 1, 1, 1, 1]]
ph = (kh-.3)/6; gapk = .16
for r_i, row in enumerate(rows):
    u = (kw-.3)/sum(row); x = -(kw-.3)/2; y = ky + kh/2 - .15 - ph*(r_i+.5)
    for k in row:
        o = slab('key', u*k-gapk, ph-gapk, .16, .13, .03, mat=KEY, n=5, seg=3); o.location = (x+u*k/2, y, -.125); x += u*k
for sx in (-1, 1):
    for y in (BACK-1.6, front+1.9):
        o = slab('foot', 2.6, .75, .37, FEET+.06, .05, mat=RUB, n=12); o.location = (sx*(W/2-2.6), y, FLOOR)

# ---------- hinge ----------
hz = .08; me = bpy.data.meshes
def cyl(x0, x1, r, m):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=x1-x0, vertices=96, location=((x0+x1)/2, .30, hz), rotation=(0, math.pi/2, 0))
    o = bpy.context.object; o.data.materials.append(m); o.data.shade_smooth(); smooth(o, .03)
cyl(-13.2, 13.2, .22, ALU_D); cyl(-12.4, 12.4, .27, ALU_D)
for s in (-1, 1): cyl(*sorted((s*12.46, s*13.3)), .29, ALU)

# ---------- lid ----------
zc = GAP + LID_H/2
lid = slab('lid', W, LID_H, R, LID_T, .055, .16, ALU, 32); upright(lid); lid.location = (0, LID_T, zc)
fr = slab('glass cut', W-2*RIM, LID_H-2*RIM, R-RIM, 1, .01, .01, None, 32); upright(fr); fr.location = (0, .05, zc); cut(lid, fr); smooth(lid, .012)
gl = slab('glass', W-2*RIM-.02, LID_H-2*RIM-.02, R-RIM-.01, .06, .018, .005, GLASS, 32); upright(gl); gl.location = (0, .05, zc); smooth(gl)
dsp = slab('display', DW, DH, .36, .002, .0002, mat=BLACK, n=32, seg=1); upright(dsp); dsp.location = (0, -.0105, DISP_Z+DH/2)

# ---------- floor, light, camera ----------
bpy.ops.mesh.primitive_plane_add(size=900, location=(0, 0, FLOOR)); fl = bpy.context.object
fl.data.materials.append(mat('floor', (.9, .89, .87), 0, .9, spec=.1)); fl.is_shadow_catcher = True
def area(name, loc, target, sx, sy, power, col=(1, 1, 1), shadow=True):
    l = bpy.data.lights.new(name, 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = power; l.color = col
    l.use_shadow = shadow      # only the overhead softbox draws the floor shadow, so it stays one soft shape
    o = bpy.data.objects.new(name, l); C.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False
area('top softbox', (0, -12, 90), (0, -10, 0), 170, 110, 230000)
area('left strip', (-90, -60, 26), (0, -12, 6), 14, 90, 34000, (1, .985, .96), False)
area('right strip', (90, -50, 24), (0, -12, 6), 10, 80, 20000, (.96, .98, 1), False)
area('front upper', (-22, -120, 58), (0, -20, 0), 46, 12, 15000, shadow=False)
# studio: bright ceiling, dark band at eye level (gives the metal its gradient)
wd = bpy.data.worlds.new('w'); S.world = wd; wd.use_nodes = True; nt = wd.node_tree
tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); ra = nt.nodes.new('ShaderNodeValToRGB')
mr.inputs['From Min'].default_value = -1; nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs['Z'], mr.inputs['Value'])
nt.links.new(mr.outputs[0], ra.inputs[0]); nt.links.new(ra.outputs[0], nt.nodes['Background'].inputs[0]); e = ra.color_ramp.elements
e[0].position = .5; e[0].color = (.035, .035, .038, 1); e[1].position = .8; e[1].color = (.62, .62, .64, 1)
nt.nodes['Background'].inputs[1].default_value = .75
cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); C.objects.link(co); S.camera = co
co.location = (0, -CAM_D, CAM_Z); co.rotation_euler = (math.pi/2, 0, 0)
cam.sensor_width = 36; cam.lens = 36*CAM_D/FRAME_W; cam.shift_y = (CENTRE_Z-CAM_Z)/FRAME_W; cam.clip_end = 2000

for ob in (lid, gl, dsp): ob.visible_diffuse = False; ob.visible_shadow = False   # only the base draws the floor shadow
# ---------- render ----------
r = S.render; r.engine = 'CYCLES'; r.resolution_x = 4000; r.resolution_y = 2500; r.resolution_percentage = round(a.scale*100)
r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '16'
if a.crop:
    x0, y0, x1, y1 = map(float, a.crop.split(',')); r.use_border = True; r.use_crop_to_border = True
    r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0, x1, 1-y1, 1-y0
cy_ = S.cycles; cy_.device = 'CPU'; cy_.samples = a.samples; cy_.use_adaptive_sampling = True; cy_.adaptive_threshold = .015
cy_.use_denoising = True; cy_.denoiser = 'OPENIMAGEDENOISE'; cy_.max_bounces = 8; cy_.caustics_reflective = False
S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'
if not a.crop: bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.path.join(a.out, 'laptop.blend')), compress=True)
r.filepath = os.path.join(a.out, 'laptop.png'); bpy.ops.render.render(write_still=True)

# display mask: white emission on the display, everything else held out
if not a.crop:
    em = bpy.data.materials.new('mask'); em.use_nodes = True; nt = em.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0])
    dsp.data.materials[0] = em; fl.hide_render = True
    for ob in S.objects:
        if ob.type == 'MESH' and ob is not dsp: ob.is_holdout = True
        if ob.type == 'LIGHT': ob.hide_render = True
    cy_.samples = 64; cy_.use_adaptive_sampling = False; cy_.use_denoising = False
    r.filepath = os.path.join(a.out, 'mask.png'); bpy.ops.render.render(write_still=True)
