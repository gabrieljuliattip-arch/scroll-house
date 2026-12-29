"""Peças comuns das aberturas em 3D (Blender/Cycles, pip install bpy).
Cada cena separa o que recebe a cor da marca: rende com essas peças em preto e em branco, e a diferença vira a máscara .tinta do site."""
import bpy, bmesh, math
from mathutils import Vector, Matrix
D = bpy.data
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

def mat(nome, cor, rug, metal=0, spec=.5, bump=(), bevel=.0008, coat=0, var=0, aniso=0, emite=0, sheen=0):
    m = D.materials.new(nome); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; i = b.inputs
    i['Base Color'].default_value = (*cor, 1); i['Roughness'].default_value = rug; i['Metallic'].default_value = metal; i['Specular IOR Level'].default_value = spec
    i['Coat Weight'].default_value = coat; i['Coat Roughness'].default_value = .06; i['Anisotropic'].default_value = aniso; i['Sheen Weight'].default_value = sheen
    if emite: i['Emission Color'].default_value = (*cor, 1); i['Emission Strength'].default_value = emite
    N = None; tc = nt.nodes.new('ShaderNodeTexCoord')
    if bevel: N = nt.nodes.new('ShaderNodeBevel'); N.inputs['Radius'].default_value = bevel; N.samples = 6
    for esc, forca, dist in bump:
        t = nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = esc; t.inputs['Detail'].default_value = 3; nt.links.new(tc.outputs['Object'], t.inputs['Vector'])
        u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = forca; u.inputs['Distance'].default_value = dist; nt.links.new(t.outputs[0], u.inputs['Height'])
        if N: nt.links.new(N.outputs['Normal'], u.inputs['Normal'])
        N = u
    if N: nt.links.new(N.outputs['Normal'], i['Normal'])
    if var:
        t = nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 14; t.inputs['Detail'].default_value = 6; nt.links.new(tc.outputs['Object'], t.inputs['Vector'])
        r = nt.nodes.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = rug - var; r.inputs['To Max'].default_value = rug + var; nt.links.new(t.outputs[0], r.inputs['Value']); nt.links.new(r.outputs[0], i['Roughness'])
    return m
def madeira(nome, claro, escuro, rug=.32, esc=(3, 34, 34), coat=.25):
    m = mat(nome, claro, rug, coat=coat); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = esc; nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    t = nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1.6; t.inputs['Detail'].default_value = 9; t.inputs['Distortion'].default_value = 1.1; nt.links.new(mp.outputs[0], t.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .34; r.color_ramp.elements[1].position = .66; r.color_ramp.elements[0].color = (*escuro, 1); r.color_ramp.elements[1].color = (*claro, 1)
    nt.links.new(t.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color']); return m
def cor(m, v): m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*(v if isinstance(v, tuple) else (v, v, v)), 1)

def malha(n, v, f, arruma=True):
    me = D.meshes.new(n); me.from_pydata(v, [], f); me.validate()
    if arruma: b = bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
    me.update(); return D.objects.new(n, me)
def poe(o, m, ang=35, pai=None):
    S.collection.objects.link(o)
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if o.type == 'MESH': o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.data.set_sharp_from_angle(angle=math.radians(ang))
    if pai: o.parent = pai
    return o
def vazio(p=(0, 0, 0), rot=(0, 0, 0), pai=None): o = D.objects.new('v', None); S.collection.objects.link(o); o.location = p; o.rotation_euler = rot; o.parent = pai; return o
def chanfro(o, r, seg=4, ang=30): b = o.modifiers.new('b', 'BEVEL'); b.width = r; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(ang); return o
def caixa(p, t, m, r=.003, rot=(0, 0, 0), pai=None):
    x, y, z = [k / 2 for k in t]
    o = poe(malha('cx', [(i * x, j * y, k * z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]), m, pai=pai)
    o.location = p; o.rotation_euler = rot
    if r: chanfro(o, r)
    return o
def arco(pts, r, q=6):
    s = [pts[0]]
    for a, b, c in zip(pts, pts[1:], pts[2:]):
        a, b, c = map(Vector, (a, b, c)); k = min(r, (a - b).length * .45, (c - b).length * .45)
        if k < 1e-7: s.append(tuple(b)); continue
        i, j = b + (a - b).normalized() * k, b + (c - b).normalized() * k
        s += [tuple(i.lerp(b, t).lerp(b.lerp(j, t), t)) for t in [e / q for e in range(q + 1)]]
    return s + [pts[-1]]
def torno(perfil, m, n=128, p=(0, 0, 0), rot=(0, 0, 0), ang=35, pai=None):
    """perfil [(raio, z)] girado em volta de z; raio 0 fecha a ponta"""
    v, f, L = [], [], []
    for r, z in perfil:
        if r < 1e-6: L.append((len(v), 1)); v.append((0, 0, z))
        else: L.append((len(v), n)); v += [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for i in range(n)]
    for (a, na), (b, nb) in zip(L, L[1:]):
        for i in range(n):
            q = [a + i % na, a + (i + 1) % na, b + (i + 1) % nb, b + i % nb]; q = list(dict.fromkeys(q))
            if len(q) > 2: f.append(tuple(q))
    o = poe(malha('to', v, f), m, ang, pai); o.location = p; o.rotation_euler = rot; return o
def chapa(contorno, esp, m, r=.0008, p=(0, 0, 0), rot=(0, 0, 0), pai=None, seg=3):
    """contorno 2D (x, y) com espessura em z"""
    n = len(contorno); v = [(x, y, z) for z in (-esp / 2, esp / 2) for x, y in contorno]
    o = poe(malha('ch', v, [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]), m, pai=pai)
    o.location = p; o.rotation_euler = rot
    if r: chanfro(o, r, seg)
    return o
def suave(pts, q=10, fecha=False):
    """Catmull-Rom pelos pontos"""
    P = [Vector(p) for p in pts]; n = len(P); s = []
    for i in range(n if fecha else n - 1):
        a, b, c, d = [P[k % n] if fecha else P[max(0, min(n - 1, k))] for k in (i - 1, i, i + 1, i + 2)]
        for t in (e / q for e in range(q)): s.append(tuple(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return s if fecha else s + [tuple(P[-1])]
def fio(pts, r, m, pai=None, fecha=False, raios=None):
    c = D.curves.new('f', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.use_fill_caps = True
    linhas = pts if isinstance(pts[0][0], (tuple, list, Vector)) else [pts]
    for k, l in enumerate(linhas):
        s = c.splines.new('POLY'); s.points.add(len(l) - 1); s.use_cyclic_u = fecha
        for i, q in enumerate(l): s.points[i].co = (*q, 1); s.points[i].radius = raios[i] if raios else 1
        s.use_smooth = True
    o = D.objects.new('f', c); S.collection.objects.link(o); c.materials.append(m); o.parent = pai; return o

def luz(p, alvo, tam, w, cor=(1, 1, 1)):
    l = D.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = tam; l.energy = w; l.color = cor
    o = D.objects.new('l', l); S.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(alvo) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return o
def mundo(faixas=((0, .02), (.44, .07), (.5, .006), (.55, .03), (.62, .22), (.70, .05), (.82, .20), (1, .31)), forca=.8):
    """céu de estúdio em faixas: é o que o cromado reflete"""
    w = D.worlds.new('w'); S.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground')
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); rp = nt.nodes.new('ShaderNodeValToRGB'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1
    nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], rp.inputs[0]); cr = rp.color_ramp
    for k, (p, v) in enumerate(faixas):
        e = cr.elements[0] if k == 0 else cr.elements[-1] if k == len(faixas) - 1 else cr.elements.new(p)
        e.position = p; e.color = (v, v, v * 1.04, 1)
    nt.links.new(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = forca
def chao(z=0): o = malha('chao', [(-9, -9, z), (9, -9, z), (9, 9, z), (-9, 9, z)], [(0, 1, 2, 3)]); S.collection.objects.link(o); o.is_shadow_catcher = True; return o
def camera(alvo, az, el, dist, lente, lx, ly, amostras):
    c = D.cameras.new('c'); c.lens = lente; c.sensor_width = 36; c.sensor_fit = 'HORIZONTAL'; o = D.objects.new('c', c); S.collection.objects.link(o); S.camera = o
    az, el, a = math.radians(az), math.radians(el), Vector(alvo); o.location = a + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * dist
    o.rotation_euler = (a - o.location).to_track_quat('-Z', 'Y').to_euler()
    R = S.render; R.engine = 'CYCLES'; R.resolution_x, R.resolution_y = lx, ly; R.film_transparent = True; f = R.image_settings; f.file_format = 'PNG'; f.color_mode = 'RGBA'; f.color_depth = '16'
    k = S.cycles; k.samples = amostras; k.use_denoising = True; k.denoiser = 'OPENIMAGEDENOISE'; k.max_bounces = 8; k.use_adaptive_sampling = True; k.adaptive_threshold = .015
    S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'; return o
def na_tela(p):
    """ponto 3D → fração da imagem (x, y de cima para baixo)"""
    from bpy_extras.object_utils import world_to_camera_view as w; bpy.context.view_layer.update(); q = w(S, S.camera, Vector(p)); return q.x, 1 - q.y
def rende(arq): S.render.filepath = arq; bpy.ops.render.render(write_still=True)
