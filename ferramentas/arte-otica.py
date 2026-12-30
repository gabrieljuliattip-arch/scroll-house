# Ótica em 3D: tabela de leitura iluminada, armação de acetato na mesa e a armação da marca, que passeia na frente das letras.
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cena3d import *
SAIDA, LX, AM = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); SO = sys.argv[4].split(',') if len(sys.argv) > 4 else None
quer = lambda n: not SO or n in SO
acetato = mat('acetato', (0, 0, 0), .16, spec=.5, coat=1, bevel=0)      # recebe a cor da marca
tarta = mat('tarta', (.05, .02, .008), .14, coat=1, bevel=0); nt = tarta.node_tree; n = nt.nodes
tc = n.new('ShaderNodeTexCoord'); t1 = n.new('ShaderNodeTexNoise'); t1.inputs['Scale'].default_value = 75; t1.inputs['Detail'].default_value = 2.5; t1.inputs['Distortion'].default_value = 1.4
rp = n.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].position, e[0].color = .40, (.012, .005, .003, 1); e[1].position, e[1].color = .66, (.42, .17, .035, 1); x_ = rp.color_ramp.elements.new(.52); x_.color = (.09, .032, .010, 1)
nt.links.new(tc.outputs['Object'], t1.inputs['Vector']); nt.links.new(t1.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], n['Principled BSDF'].inputs['Base Color'])
metal = mat('metal', (.66, .67, .69), .14, metal=1, bevel=0); alum = mat('alum', (.50, .51, .53), .30, metal=1, bump=[(260, .04, .0002)], bevel=.0006)
nogueira = madeira('nogueira', (.30, .155, .075), (.12, .055, .024), rug=.38, coat=.15)
painel = mat('painel', (.90, .915, .93), .35, bevel=0, emite=.36)
lente = mat('lente', (1, 1, 1), .02, bevel=0); nt = lente.node_tree; n = nt.nodes
tr, gl, fr, mx = n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeBsdfGlossy'), n.new('ShaderNodeFresnel'), n.new('ShaderNodeMixShader'); gl.inputs['Roughness'].default_value = .02; gl.inputs['Color'].default_value = (.86, .92, 1, 1); fr.inputs['IOR'].default_value = 1.6
nt.links.new(fr.outputs[0], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(gl.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], n['Material Output'].inputs['Surface'])

K = .001; CURVA = .155       # medidas em mm; raio da curva da frente
fora = [(6, 11.4), (13, 15.6), (24, 20.8), (40, 23.4), (55, 23.2), (65.5, 21.6), (70.6, 18.2), (71, 13.4), (67.6, 8.6), (65.6, 1), (62.4, -10), (55, -20.2), (44.5, -26), (32.5, -26), (21.5, -20.8), (14.2, -12), (10.8, -3.4), (6, 2.0)]
pot = lambda v, e: math.copysign(abs(v) ** e, v)
dentro = [(38 + 23.8 * pot(math.cos(t), .84) + (1.4 * math.sin(t) if math.sin(t) > 0 else 0), (19.4 if math.sin(t) > 0 else 22.0) * pot(math.sin(t), .90) - .2) for t in [2 * math.pi * k / 40 for k in range(40)]]
def dobra(x, y): return x, (x * x) / (2 * CURVA), y      # (x, prof, altura)
def oculos(m, pai):
    cont = suave(fora + [(-x, y) for x, y in reversed(fora)], 10, True)
    c = D.curves.new('frente', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = .95 * K; c.bevel_depth = 1.25 * K; c.bevel_resolution = 4
    for l in (cont, suave(dentro, 4, True), [(-x, y) for x, y in reversed(suave(dentro, 4, True))]):
        s = c.splines.new('POLY'); s.points.add(len(l) - 1); s.use_cyclic_u = True
        for q, (x, y) in zip(s.points, l): q.co = (x * K, y * K, 0, 1)
    o = D.objects.new('frente', c); S.collection.objects.link(o)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .36 * K
    a = o.modifiers.new('s', 'SMOOTH'); a.factor = .5; a.iterations = 14
    bpy.context.view_layer.update(); me = D.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); D.objects.remove(o)
    for v in me.vertices:
        x, y, z = v.co; k = max(0, 1 - (x / (9 * K)) ** 2) * .9 * K      # ponte um pouco mais para a frente
        v.co = (x, x * x / (2 * CURVA) - z - k, y)
    f = poe(D.objects.new('frente', me), m, 180, pai)
    for s in (-1, 1):
        # lente
        L = suave(dentro, 4, True); cx, cy = 38, -1; an = [0, .5, .8, 1.02]; vs, fs = [dobra(s * cx * K, cy * K)], []
        for k in an[1:]: vs += [dobra(s * (cx + (x - cx) * k) * K, (cy + (y - cy) * k) * K) for x, y in L]
        n_ = len(L); vs = [(x, y - .7 * K * (1 - (math.hypot(x / K - s * cx, z / K - cy) / 26) ** 2), z) for x, y, z in vs]
        fs += [(0, 1 + i, 1 + (i + 1) % n_) for i in range(n_)]
        for a_ in range(2): fs += [(1 + a_ * n_ + i, 1 + (a_ + 1) * n_ + i, 1 + (a_ + 1) * n_ + (i + 1) % n_, 1 + a_ * n_ + (i + 1) % n_) for i in range(n_)]
        q = poe(malha('lente', vs, fs), lente, 180, pai); q['lente'] = 1; q.visible_shadow = False
        # haste: seção arredondada que afina e desce atrás da orelha
        x0 = 69.2; y0 = x0 * x0 / (2 * CURVA / K); eixo = suave([(x0, y0 + .5, 16), (x0 + 1.2, y0 + 12, 16), (x0 + 1.5, y0 + 50, 15.6), (x0, y0 + 88, 14.6), (x0 - 2, y0 + 108, 10), (x0 - 4.5, y0 + 128, -4), (x0 - 6, y0 + 137, -14)], 10); m_ = 28; vs, fs = [], []
        for i, (x, y, z) in enumerate(eixo):
            t = i / (len(eixo) - 1); h = (6.6 - 2.6 * min(1, t * 1.6) + 1.9 * max(0, t - .6) / .4) / 2 * (1 if t < .97 else .72); w = 3.7 / 2 * (1 if t < .97 else .7)
            a_, b_ = Vector(eixo[max(0, i - 1)]), Vector(eixo[min(len(eixo) - 1, i + 1)]); d = (b_ - a_).normalized(); up = d.cross(Vector((1, 0, 0))).normalized() * -1
            if up.z < 0: up = -up
            for j in range(m_):
                g = 2 * math.pi * j / m_; ca, sa = math.cos(g), math.sin(g); p = Vector((x, y, z)) + Vector((1, 0, 0)) * w * math.copysign(abs(ca) ** .55, ca) + up * h * math.copysign(abs(sa) ** .55, sa); vs.append((s * p.x * K, p.y * K, p.z * K))
        for i in range(len(eixo) - 1): fs += [(i * m_ + j, i * m_ + (j + 1) % m_, (i + 1) * m_ + (j + 1) % m_, (i + 1) * m_ + j) for j in range(m_)]
        fs += [tuple(range(m_)), tuple(range((len(eixo) - 1) * m_, len(eixo) * m_))]; poe(malha('haste', vs, fs), m, 50, pai)
        # dois pinos de metal na frente
        for z in (18.6, 14.8):
            x = 66.2; torno(arco([(0, 0), (.95 * K, 0), (.95 * K, .35 * K), (.6 * K, .6 * K), (0, .65 * K)], .15 * K), metal, 32, (s * x * K, x * x / (2 * CURVA / K) * K - 1.95 * K, z * K), (math.pi / 2, 0, 0), pai=pai)
        # plaqueta do nariz
        torno([(1.9 * K * math.sin(math.pi * i / 16), 5.4 * K * -math.cos(math.pi * i / 16)) for i in range(17)], m, 32, (s * 12.0 * K, 2.6 * K, -5.4 * K), (0, math.radians(-s * 22), 0), 180, pai)

# ---------- tabela iluminada ----------
B = .018; PW, PH, PZ = .200, .236, .078
caixa((0, 0, B / 2), (.300, .150, B), nogueira, .004)
def moldura():
    a, e_, p = .0065, .020, .030; pts = lambda k, r: [((PW / 2 + k - r) * sx + r * math.cos(t) * 1, (PH / 2 + k - r) * sz + r * math.sin(t)) for sx, sz, t0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for t in [math.radians(t0 + q * 9) for q in range(11)]]
    perf = [(0, 0), (0, -.0025), (.0010, -.0040), (a - .001, -.0040), (a, -.003), (a, e_), (0, e_)]; v, f = [], []; N = 44
    for k, y in perf: v += [(x, y + .030, z + PZ + PH / 2) for x, z in pts(k, .010 + k)]
    for i in range(len(perf) - 1): f += [(i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j) for j in range(N)]
    poe(malha('moldura', v, f), alum, 25)
    poe(malha('painel', [(x, .0305, z + PZ + PH / 2) for x, z in pts(.0005, .0105)], [tuple(range(N))]), painel); poe(malha('fundo', [(x, .0485, z + PZ + PH / 2) for x, z in pts(a, .0165)], [tuple(range(N))]), alum)
moldura()
for s in (-1, 1): torno(arco([(.0036, B), (.0062, B), (.0062, B + .003), (.0036, B + .0045), (.0036, PZ - .004)], .0008), alum, 48, (s * .062, .040, 0))
mesa = vazio((-.030, -.032, B + .0277), (math.radians(4.5), 0, math.radians(-16))); oculos(tarta, mesa)
MARCA = vazio((0, -.6, 5), (math.radians(-3), 0, 0)); oculos(acetato, MARCA)      # longe da mesa: tem câmera própria

# ---------- luz e câmera ----------
def estudio(o, k=1):
    x, y, z = o
    for p, t, w, c in (((-.55, -.6, .75), (.30, .20), 2.1, (1, .985, .96)), ((.75, -.2, .45), (.08, .6), 1.9, (.95, .98, 1)), ((-.65, .35, .5), (.10, .6), 2.2, (1, 1, 1)), ((.35, .6, .65), (.5, .10), 2.0, (.96, .98, 1)), ((0, -.15, .95), (.8, .10), 1.7, (1, 1, 1)), ((.05, -.95, .22), (.6, .05), .4, (1, 1, 1))):
        luz((x + p[0], y + p[1], z + p[2]), (x, y, z + .1), t, w * k, c)
estudio((0, 0, 0)); estudio((0, -.6, 4.9)); luz((.0, -1.9, 4.92), (0, -.6, 5), (2.4, .30), .75); luz((-.62, -1.7, 4.93), (0, -.6, 5), (.16, .30), 1.0); mundo(); ch = chao()
def cam_reta(x, y, z, larg, lx, ly, alto):
    """câmera na horizontal com deslocamento: a tabela continua um retângulo perfeito; alto = quanto acima do centro ela olha"""
    camera((x, y, z), 0, 0, 1.55, 36 * 1.55 / larg, lx, ly, AM); c = S.camera; c.location.z = z + alto; c.data.shift_y = -alto / larg
LY = round(LX * 1.12); larg = .336
cam_reta(0, .03, .158, larg, LX, LY, .24)
objs = [o for o in S.objects if o.type == 'MESH']; lentes = [o for o in objs if o.get('lente')]
do = lambda pai: [o for o in objs if o.parent is pai]
if quer('mesa'): rende(f'{SAIDA}/mesa.png')
if quer('forma'): ch.hide_render = True; S.cycles.samples = 8; rende(f'{SAIDA}/forma.png'); S.cycles.samples = AM; ch.hide_render = False
q = [na_tela((s * PW / 2, .0305, z)) for s, z in ((-1, PZ + PH), (1, PZ))]
OX, OY = round(LX * .74), round(LX * .74 * .52)
cam_reta(0, -.6, 5.012, .164, OX, OY, .30)
if quer('oculos0'): cor(acetato, 0); rende(f'{SAIDA}/oculos0.png'); 
if quer('oculos1'): cor(acetato, .8); rende(f'{SAIDA}/oculos1.png')
for o in objs: o.is_holdout = not o.get('lente')
for o in lentes: o.data.materials[0] = metal
if quer('lente'): S.cycles.samples = 16; rende(f'{SAIDA}/lente.png')
json.dump({'painel': [*q[0], *q[1]], 'oculos': .164 / larg}, open(f'{SAIDA}/medidas.json', 'w')); print(open(f'{SAIDA}/medidas.json').read())
