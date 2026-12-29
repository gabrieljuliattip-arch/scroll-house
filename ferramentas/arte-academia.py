# Academia em 3D: suporte, barra olímpica, anilhas emborrachadas e halteres sextavados (Blender/Cycles).
import bpy, math, sys, random
from mathutils import Vector, Matrix
a = sys.argv[1:]; SAIDA = a[0]; LADO = int(a[1]); AMOSTRAS = int(a[2]); FONTE = a[3]; SO = a[4].split(',') if len(a) > 4 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; D = bpy.data
CAM = {}
def col(n):
    c = D.collections.new(n); S.collection.children.link(c); CAM[n] = c; return c
RACK, BARRA, LABIO = col('rack'), col('barra'), col('labio')

# ---------- materiais ----------
def mat(nome, cor, rug, metal=0, spec=.5, bump=None, bevel=.0012, aniso=0, coat=0):
    m = D.materials.new(nome); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*cor, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    b.inputs['Specular IOR Level'].default_value = spec; b.inputs['Coat Weight'].default_value = coat
    N = None
    if bevel:
        N = nt.nodes.new('ShaderNodeBevel'); N.inputs['Radius'].default_value = bevel; N.samples = 6
    tc = nt.nodes.new('ShaderNodeTexCoord')
    for esc, forca, dist in (bump or []):
        t = nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = esc; t.inputs['Detail'].default_value = 3
        nt.links.new(tc.outputs['Object'], t.inputs['Vector'])
        u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = forca; u.inputs['Distance'].default_value = dist
        nt.links.new(t.outputs['Factor'] if 'Factor' in t.outputs else t.outputs[0], u.inputs['Height'])
        if N: nt.links.new(N.outputs['Normal'], u.inputs['Normal'])
        N = u
    if N: nt.links.new(N.outputs['Normal'], b.inputs['Normal'])
    if metal < .5 and bump:   # variação de brilho: tira a cara de plástico
        t = nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 9; t.inputs['Detail'].default_value = 6
        nt.links.new(tc.outputs['Object'], t.inputs['Vector'])
        r = nt.nodes.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = rug - .1; r.inputs['To Max'].default_value = rug + .1
        nt.links.new(t.outputs[0], r.inputs['Value']); nt.links.new(r.outputs[0], b.inputs['Roughness'])
    return m
BORR = [(420, .35, .0012), (70, .12, .002)]
borracha = mat('borracha', (.011, .0115, .0125), .52, spec=.42, bump=BORR)
marca = mat('marca', (0, 0, 0), .5, spec=.4, bump=BORR)          # recebe a cor escolhida no painel
fosco = mat('fosco', (.024, .025, .028), .58, metal=.3, spec=.32, bump=[(620, .3, .0008)], bevel=.0025)
cromo = mat('cromo', (.72, .73, .755), .13, metal=1)
cromo_h = mat('cromo_h', (.62, .63, .65), .12, metal=1, bump=[(16, .05, .004)])
acetinado = mat('acetinado', (.55, .56, .58), .28, metal=1)
letra = mat('letra', (.62, .63, .65), .55, bevel=0)
letra_esc = mat('letra_esc', (.012, .012, .013), .55, bevel=0)
plast = mat('plast', (.03, .03, .032), .4, bump=[(300, .1, .001)])
# recartilhado
recart = mat('recart', (.60, .61, .63), .26, metal=1, bevel=0)
nt = recart.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sp.inputs[0])
def M(op, x, y=None):
    n = nt.nodes.new('ShaderNodeMath'); n.operation = op
    for i, v in enumerate((x, y)):
        if v is None: continue
        if isinstance(v, (int, float)): n.inputs[i].default_value = v
        else: nt.links.new(v, n.inputs[i])
    return n.outputs[0]
ang = M('MULTIPLY', M('ARCTAN2', sp.outputs['Y'], sp.outputs['X']), 26); ax = M('MULTIPLY', sp.outputs['Z'], 26 / .0145)
h = M('MULTIPLY', M('ABSOLUTE', M('SINE', M('MULTIPLY', M('ADD', ang, ax), .5))), M('ABSOLUTE', M('SINE', M('MULTIPLY', M('SUBTRACT', ang, ax), .5))))
u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .8; u.inputs['Distance'].default_value = .0012
nt.links.new(h, u.inputs['Height']); nt.links.new(u.outputs[0], nt.nodes['Principled BSDF'].inputs['Normal'])

# ---------- formas ----------
def poe(o, c, m, ang=35):
    c.objects.link(o)
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if o.type == 'MESH':
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.data.set_sharp_from_angle(angle=math.radians(ang))
    return o
def malha(n, v, f): me = D.meshes.new(n); me.from_pydata(v, [], f); me.validate(); me.update(); return D.objects.new(n, me)
def caixa(c, p, t, m, r=.006, rot=None):
    x, y, z = [k / 2 for k in t]
    o = malha('cx', [(i * x, j * y, k * z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    poe(o, c, m); o.location = p
    if rot: o.rotation_euler = rot
    if r: b = o.modifiers.new('b', 'BEVEL'); b.width = r; b.segments = 4
    return o
def torno(c, perfil, m, n=128, eixo='X', p=(0, 0, 0), ang=35, tampa=True):
    """perfil = [(raio, altura)] girado em volta do eixo"""
    v, f = [], []
    for r, z in perfil: v += [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for i in range(n)]
    for k in range(len(perfil) - 1): f += [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for i in range(n)]
    if tampa: f += [tuple(reversed(range(n))), tuple((len(perfil) - 1) * n + i for i in range(n))]
    o = malha('to', v, f); poe(o, c, m, ang); o.location = p
    o.rotation_euler = {'X': (0, math.pi / 2, 0), 'Y': (math.pi / 2, 0, 0), 'Z': (0, 0, 0)}[eixo]; return o
def arco(pts, r, q=6):
    """arredonda os cantos do perfil"""
    s = [pts[0]]
    for a_, b_, c_ in zip(pts, pts[1:], pts[2:]):
        a_, b_, c_ = map(Vector, (a_, b_, c_)); k = min(r, (a_ - b_).length * .45, (c_ - b_).length * .45)
        i, j = b_ + (a_ - b_).normalized() * k, b_ + (c_ - b_).normalized() * k
        s += [tuple(i.lerp(b_, t).lerp(b_.lerp(j, t), t)) for t in [e / q for e in range(q + 1)]]
    return s + [pts[-1]]
fonte = D.fonts.load(FONTE)
def texto(c, s, tam, m, alt=.0016):
    t = D.curves.new('t', 'FONT'); t.body = s; t.font = fonte; t.size = tam; t.extrude = alt; t.bevel_depth = .0004; t.align_x = 'CENTER'; t.align_y = 'CENTER'
    o = D.objects.new('t', t); t.materials.append(m); c.objects.link(o); return o
def na_face(o, pai_x, lado, raio, teta):
    """cola a letra na face de fora da anilha, em pé no ângulo teta"""
    # eixos locais: x = tangente, y = radial, z = para fora
    rad = Vector((0, -math.sin(teta) * lado * -1, math.cos(teta))); fora = Vector((lado, 0, 0)); tan = rad.cross(fora)
    R = Matrix((tan, rad, fora)).transposed().to_4x4(); o.matrix_world = Matrix.Translation(Vector((pai_x, 0, 0)) + rad * raio) @ R

# ---------- barra (origem no eixo dela; sobe junto) ----------
BY, BZ = -.094, 1.06; barra = D.objects.new('eixo', None); BARRA.objects.link(barra)
MEIO = .60
def na_barra(o): o.parent = barra; return o
na_barra(torno(BARRA, [(.0165, -MEIO), (.0165, MEIO)], cromo, 64))
for x0, x1 in ((-.52, -.17), (.17, .52), (-.06, .06)):
    na_barra(torno(BARRA, [(.0165, x0), (.0171, x0 + .002), (.0171, x1 - .002), (.0165, x1)], recart, 64))
def curva(texto_, x, s, raio, tam, centro, m, pai):
    larg = [LARG.get(c, .66) for c in texto_]; tot = sum(larg); pos = -tot / 2
    for ch, l in zip(texto_, larg):
        if ch != ' ':
            o = texto(BARRA, ch, tam, m, .0009); na_face(o, x, s, raio, centro - s * 0 + (pos + l / 2) * tam / raio); na_barra(o)
        pos += l
LARG = {'I': .32, 'Í': .32, 'M': .90, 'O': .78, 'L': .58, 'P': .66, 'C': .74, 'A': .74, '1': .46, ' ': .28, 'G': .76, 'K': .70}
def anilha(x, lado, R, T, m, kg, mletra):
    t = T / 2; hub = .040; D1, D2 = R * .50, R * .885
    p = [(.031, -t + .001), (hub, -t + .001), (hub + .003, -t + .0025), (D1 - .003, -t + .0025), (D1, -t + .0095), (D1 + .003, -t + .0095), (D1 + .005, -t + .0065),
         (D2 - .006, -t + .0065), (D2 - .004, -t + .0115), (D2 + .001, -t + .0115), (D2 + .004, -t), (R - .009, -t), (R, -t + .009)]
    p = p + [(q, -z) for q, z in reversed(p)]
    na_barra(torno(BARRA, arco(p, .0035), m, 224, p=(x, 0, 0), ang=60, tampa=False))
    for s in (-1, 1):
        o = na_barra(torno(BARRA, arco([(.0256, -.01), (.0256, .0035), (.0285, .0055), (.036, .0055), (.0395, .003), (.0395, -.003)], .0012, 4), acetinado, 128, p=(x + s * (t - .001), 0, 0), tampa=False))
        if s < 0: o.rotation_euler = (0, -math.pi / 2, 0)
        raio = (D1 + D2) / 2; tam = (D2 - D1) * .52; fx = x + s * (t - .0065)
        curva('OLÍMPICA', fx, s, raio, tam, 0, mletra, None); curva('OLÍMPICA', fx, s, raio, tam, math.pi, mletra, None)
        for c_ in (1, -1): curva(kg + ' KG', fx, s, raio, tam * .78, c_ * math.pi / 2, mletra, None)
for s in (-1, 1):
    # batente, luva da barra e ponta
    na_barra(torno(BARRA, arco([(.015, 0), (.034, 0), (.034, .012), (.030, .016), (.030, .034), (.0252, .036), (.0252, .040)], .003), cromo, 96, p=(s * (MEIO - .002), 0, 0)))
    if s < 0: BARRA.objects[-1].rotation_euler = (0, -math.pi / 2, 0)
    L = .335; pr = arco([(.0252, 0), (.0252, L - .004), (.0225, L), (.013, L), (.012, L - .004), (.004, L - .004)], .0015, 4)
    o = na_barra(torno(BARRA, pr, cromo, 96, p=(s * (MEIO + .03), 0, 0)))
    if s < 0: o.rotation_euler = (0, -math.pi / 2, 0)
    x = MEIO + .036
    for R, T, m, kg, ml in ((.225, .066, marca, '20', letra_esc), (.190, .056, borracha, '15', letra), (.145, .044, marca, '10', letra_esc)):
        anilha(s * (x + T / 2), s, R, T, m, kg, ml); x += T + .0015
    # presilha
    na_barra(torno(BARRA, arco([(.0255, -.015), (.040, -.015), (.044, -.011), (.044, .011), (.040, .015), (.0255, .015)], .003), plast, 96, p=(s * (x + .017), 0, 0), tampa=False))
    na_barra(torno(BARRA, [(.0255, -.0165), (.031, -.0165), (.031, .0165), (.0255, .0165)], acetinado, 96, p=(s * (x + .017), 0, 0), tampa=False))
    na_barra(caixa(BARRA, (s * (x + .017), -.012, .049), (.018, .052, .012), plast, .004, (.25, 0, 0)))
barra.location = (0, BY, BZ)

# ---------- suporte ----------
XU, LT, ALT = .47, .07, 1.52
def tubo(p, t, furos=()):
    """tubo oco com furos passantes"""
    o = caixa(RACK, p, t, fosco, .009)
    corte = D.collections.new('corte')
    ax = max(range(3), key=lambda i: t[i]); d = [k - .008 for k in t]; d[ax] = t[ax] - .03
    if furos:
        vs, fs = [], []
        for eixo, z, r in furos:
            n = 40; b = len(vs)
            for s in (-.1, .1): vs += [((r * math.cos(2 * math.pi * i / n), s, z + r * math.sin(2 * math.pi * i / n)) if eixo == 'y' else (s, r * math.cos(2 * math.pi * i / n), z + r * math.sin(2 * math.pi * i / n))) for i in range(n)]
            fs += [(b + i, b + (i + 1) % n, b + n + (i + 1) % n, b + n + i) for i in range(n)] + [tuple(reversed(range(b, b + n))), tuple(range(b + n, b + 2 * n))]
        dentro = malha('dentro', [(i * d[0] / 2, j * d[1] / 2, k * d[2] / 2) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
        fur = malha('furos', vs, fs)
        for q in (dentro, fur):
            S.collection.objects.link(q); q.location = p; q.hide_render = True
            for me in [q.data]: 
                import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
            k = o.modifiers.new('c', 'BOOLEAN'); k.object = q; k.operation = 'DIFFERENCE'; k.solver = 'EXACT'
    return o
def parafuso(c, p, eixo, r=.0125, s=1):
    q = torno(c, arco([(r * 1.45, 0), (r * 1.45, .0022), (r * 1.05, .0024)], .0006, 2), acetinado, 48, eixo, p)
    n = 6; v = [(r * math.cos(math.pi / 3 * i), r * math.sin(math.pi / 3 * i), z) for z in (.0022, .011) for i in range(6)]
    h_ = malha('hx', v, [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)] + [tuple(range(6, 12))]); poe(h_, c, acetinado); h_.location = p
    rot = {('Y', 1): (math.pi / 2, 0, 0), ('Y', -1): (-math.pi / 2, 0, 0), ('X', 1): (0, math.pi / 2, 0), ('X', -1): (0, -math.pi / 2, 0)}[(eixo, s)]
    h_.rotation_euler = q.rotation_euler = rot
for s in (-1, 1):
    x = s * XU
    furos = [('y', -ALT / 2 + .24 + i * .1, .0125) for i in range(13)] + [('x', -ALT / 2 + .24 + i * .1, .0125) for i in range(13)]
    tubo((x, 0, .07 + ALT / 2), (LT, LT, ALT), furos)
    tubo((x, 0, .035), (LT, 1.0, LT))                                            # pé
    for y in (-.5, .5): caixa(RACK, (x, y, .035), (LT + .006, .02, LT + .004), plast, .006)   # ponteira de borracha
    for y in (-.42, .42): caixa(RACK, (x, y, .003), (LT + .02, .09, .008), plast, .003)
    # chapas de reforço no pé
    for dx in (-1, 1):
        v = [(0, y, z) for y, z in ((-.15, .0), (.15, 0), (.15, .035), (.045, .17), (-.045, .17), (-.15, .035))]
        g = malha('ch', v + [(.006, y, z) for _, y, z in v], [tuple(range(6)), tuple(reversed(range(6, 12)))] + [(i, 6 + i, 6 + (i + 1) % 6, (i + 1) % 6) for i in range(6)])
        poe(g, RACK, fosco); g.location = (x + dx * (LT / 2 + .003) - .003, 0, .02)
        for y, z in ((-.11, .035), (.11, .035), (0, .15)): parafuso(RACK, (x + dx * (LT / 2 + .006), y, z + .0), 'X', s=dx)
    # gancho: chapa abraçando o tubo, apoio com forro e lábio
    z = BZ - .0168
    caixa(RACK, (x, -LT / 2 - .005, z + .01), (LT + .016, .010, .17), fosco, .003)
    for dx in (-1, 1): caixa(RACK, (x + dx * (LT / 2 + .005), -.012, z + .01), (.008, .058, .17), fosco, .003)
    caixa(RACK, (x, BY + .006, z - .018), (.056, .088, .022), fosco, .004)
    caixa(RACK, (x, BY + .004, z - .004), (.052, .066, .008), plast, .003)
    caixa(LABIO, (x, BY - .036, z + .008), (.056, .013, .074), fosco, .005)
    caixa(LABIO, (x, BY - .0275, z + .012), (.052, .006, .060), plast, .002)
    parafuso(RACK, (x, -LT / 2 - .010, z + .066), 'Y')
    # braço de segurança curto
    tubo((x, -.17, .62), (.05, .30, .05)); caixa(RACK, (x, -.17, .648), (.046, .29, .007), plast, .002)
    caixa(RACK, (x, -.325, .635), (.05, .010, .085), fosco, .003); caixa(RACK, (x, -LT / 2 - .004, .62), (LT + .012, .008, .13), fosco, .003)
    for dz in (-.047, .047): parafuso(RACK, (x, -LT / 2 - .008, .62 + dz), 'Y', .009)
tubo((0, 0, .07 + ALT - LT / 2), (2 * XU - LT, LT, LT)); tubo((0, .42, .035), (2 * XU - LT, LT, LT))
for s in (-1, 1):   # chapas dos cantos de cima
    caixa(RACK, (s * (XU - .06), -LT / 2 - .003, .07 + ALT - .05), (.17, .006, .095), fosco, .002)
    for dx in (0, .1): parafuso(RACK, (s * (XU - dx - .005), -LT / 2 - .006, .07 + ALT - LT / 2), 'Y')
# prateleira dos halteres
ZP = .33
for y, dz in ((-.105, 0), (.105, .03)):
    caixa(RACK, (0, y, ZP + dz - .0225), (2 * XU - LT + .001, .045, .045), fosco, .006)
    caixa(RACK, (0, y, ZP + dz + .0015), (2 * XU - LT - .02, .036, .005), plast, .002)
for s in (-1, 1): caixa(RACK, (s * (XU - LT / 2 - .004), 0, ZP - .015), (.008, .27, .10), fosco, .003)
inc = math.atan2(.03, .21)

# ---------- halteres cromados (cabeça redonda, torneada) ----------
def halter(x, t, kg):
    g = D.objects.new('h', None); RACK.objects.link(g); R = t / 2; C = t * .50; i0 = .060
    for s in (-1, 1):
        rot = (-math.pi / 2, 0, 0) if s > 0 else (math.pi / 2, 0, 0)
        # dois discos com um sulco no meio, degraus na face, como peça de torno
        pf = [(.016, 0), (R * .50, 0), (R * .56, .004), (R * .90, .004), (R * .985, .011), (R, .016), (R, C * .46), (R * .955, C * .485), (R * .955, C * .515), (R, C * .54),
              (R, C - .014), (R * .97, C - .006), (R * .86, C), (R * .80, C), (R * .78, C - .003), (R * .72, C - .003), (R * .70, C), (R * .60, C), (R * .57, C - .006), (R * .30, C - .006)]
        o = torno(RACK, arco(pf, .0025, 5), cromo_h, 160, 'Y', (0, s * i0, 0), 40); o.rotation_euler = rot; o.parent = g
        o = torno(RACK, arco([(R * .555, C - .007), (R * .555, C - .002), (R * .53, C + .0005), (.001, C + .0005)], .002, 5), marca, 128, 'Y', (0, s * i0, 0), 40); o.rotation_euler = rot; o.parent = g
        if s < 0:
            o = texto(RACK, kg, R * .62, letra_esc, .0009); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (0, -(i0 + C + .0008), 0); o.parent = g
        o = torno(RACK, arco([(.0165, -.012), (.0165, -.010), (.024, -.008), (.026, 0)], .002), cromo_h, 64, 'Y', (0, s * i0, 0), tampa=False); o.rotation_euler = rot; o.parent = g
    torno(RACK, arco([(.0150, -.055), (.0168, -.03), (.0178, 0), (.0168, .03), (.0150, .055)], .02), recart, 64, 'Y').parent = g
    g.rotation_euler = (inc, 0, 0); g.location = (x, 0, ZP + .019 + R / math.cos(inc))
x = -.40
for t, kg in ((.128, '6'), (.146, '8'), (.164, '10'), (.182, '12')):
    halter(x + t / 2, t, kg); x += t + .055

# ---------- luz de estúdio ----------
def luz(p, alvo, tam, w, cor=(1, 1, 1)):
    l = D.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = tam; l.energy = w; l.color = cor
    o = D.objects.new('l', l); S.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(alvo) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False
luz((-2.5, -2.0, 2.9), (0, 0, .9), (1.1, .8), 46, (1, .98, .95))       # principal, alta, à esquerda
luz((3.0, -.5, 1.6), (.2, 0, .8), (.35, 2.2), 44, (.92, .96, 1))        # recorte à direita
luz((-2.6, 1.5, 1.7), (0, 0, .9), (.4, 2.2), 62)                       # contraluz à esquerda
luz((1.4, 2.4, 2.4), (0, 0, .9), (1.8, .4), 60, (.95, .98, 1))
luz((0, -.4, 3.3), (0, 0, .9), (2.6, .3), 34)
luz((.2, -3.6, .9), (0, 0, .7), (2.2, .25), 5)
w = D.worlds.new('w'); S.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background'] if 'Background' in nt.nodes else nt.nodes.new('ShaderNodeBackground')
tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); rp = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'], sp.inputs[0])
mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1; nt.links.new(sp.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], rp.inputs[0])
cr = rp.color_ramp; cr.elements[0].color = (.02, .02, .022, 1); cr.elements[1].color = (.30, .31, .33, 1)
for pos, v in ((.44, .07), (.5, .006), (.55, .03), (.62, .22), (.70, .05), (.82, .20)): e = cr.elements.new(pos); e.color = (v, v, v * 1.04, 1)
nt.links.new(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .8
ch = malha('chao', [(-6, -6, 0), (6, -6, 0), (6, 6, 0), (-6, 6, 0)], [(0, 1, 2, 3)]); S.collection.objects.link(ch); ch.is_shadow_catcher = True

# ---------- câmera e saída ----------
c = D.cameras.new('c'); c.lens = 85; c.sensor_width = 36; o = D.objects.new('c', c); S.collection.objects.link(o); S.camera = o
az, el, d = math.radians(-27), math.radians(9), 5.1; alvo = Vector((0, -.03, .82))
o.location = alvo + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * d
o.rotation_euler = (alvo - o.location).to_track_quat('-Z', 'Y').to_euler()
R = S.render; R.engine = 'CYCLES'; R.resolution_x = R.resolution_y = LADO; R.film_transparent = True; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA'; R.image_settings.color_depth = '16'
S.cycles.samples = AMOSTRAS; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.max_bounces = 7; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .015
S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'; S.cycles.film_exposure = 1.0
def faz(nome, quais, branco, sobe=0, chao=False):
    if SO and nome not in SO: return
    v = .8 if branco else 0
    marca.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (v, v, v, 1)
    barra.location.z = BZ + sobe; ch.hide_render = not chao
    for n, k in CAM.items():
        for q in k.objects: q.visible_camera = n in quais
    R.filepath = f'{SAIDA}/{nome}.png'; bpy.ops.render.render(write_still=True)
for b in (0, 1):
    faz(f'rack{b}', ('rack', 'labio'), b, chao=True); faz(f'barra{b}', ('barra',), b)
faz('labio0', ('labio',), 0); faz('forma', ('rack', 'labio'), 0)
if SO and 'tudo' in SO: SO = None; faz('tudo', ('rack', 'barra', 'labio'), 1, chao=True)
