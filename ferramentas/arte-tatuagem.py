# Tatuagem em 3D: mesa do tatuador vista de cima (manta de couro, papel, tintas) e a máquina de bobina em camada solta (no site ela risca o desenho).
# Uso: arte-tatuagem.py <saida> <largura> <amostras> [mesa0,mesa1,maquina0,maquina1]   (pip install bpy shapely)
import sys, os, math, json, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cena3d import *
from shapely.geometry import Point, LineString, box
from shapely.ops import unary_union
SAIDA, LX, AM = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); SO = sys.argv[4].split(',') if len(sys.argv) > 4 else None
cromo = mat('cromo', (.72, .73, .75), .13, metal=1, bevel=0, bump=[(40, .05, .001)]); aco = mat('aco', (.46, .47, .49), .32, metal=1, bevel=0); latao = mat('latao', (.78, .52, .20), .22, metal=1, bevel=0)
quadro_ = mat('quadro', (.055, .057, .062), .30, metal=.85, coat=.5, bevel=0); preto = mat('preto', (.012, .012, .013), .35, bevel=0)
couro = mat('couro', (.0055, .005, .0055), .62, spec=.28, bevel=0, bump=[(420, .55, .0006), (1500, .25, .0003)], var=.06); papel = mat('papel', (.80, .74, .62), .85, spec=.2, bevel=0, bump=[(700, .12, .0003), (30, .10, .0008)])
linha = mat('linha', (0, 0, 0), .55, bevel=0); fita = mat('fita', (0, 0, 0), .6, bevel=0, bump=[(500, .15, .0003)]); bobina = mat('bobina', (0, 0, 0), .34, coat=.3, bevel=0); tinta_ = mat('tinta', (0, 0, 0), .06, coat=1, bevel=0); rotulo = mat('rotulo', (0, 0, 0), .45, bevel=0)
negra = mat('negra', (.004, .004, .005), .05, coat=1, bevel=0); copo = mat('copo', (.78, .79, .80), .30, coat=.4, bevel=0); frasco = mat('frasco', (.016, .016, .018), .22, coat=.6, bevel=0); branco = mat('branco', (.78, .78, .76), .5, bevel=0)
MARCA = (linha, fita, bobina, tinta_, rotulo); GM = []

def recorta(g, esp, ch, m, p=(0, 0, 0), rot=(0, 0, 0), pai=None):
    c = D.curves.new('r', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.bevel_depth = ch; c.bevel_resolution = 4; c.extrude = max(0, esp / 2 - ch); c.offset = -ch
    for q in (g.geoms if hasattr(g, 'geoms') else [g]):
        for anel in [q.exterior, *q.interiors]:
            pts = list(anel.coords)[:-1]; s = c.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = True
            for i, (x, y) in enumerate(pts): s.points[i].co = (x, y, 0, 1)
    o = D.objects.new('r', c); S.collection.objects.link(o); c.materials.append(m); o.location = p; o.rotation_euler = rot; o.parent = pai; return o

# ---------- manta de couro com costura na cor da marca ----------
W, H = .250, .300
m_ = box(-W / 2 + .014, -H / 2 + .014, W / 2 - .014, H / 2 - .014).buffer(.014, 24); recorta(m_, .004, .0016, couro, (0, 0, -.002))
anel = m_.buffer(-.0062).exterior; n = int(anel.length / .0052)
fio([[(*anel.interpolate((k + a) / n, normalized=True).coords[0], .0001 + .0005 * math.sin(math.pi * a / .62)) for a in (0, .15, .31, .47, .62)] for k in range(n)], .00052, linha)

# ---------- papel (grade com um canto levantado) e fitas ----------
PW, PH, PX, PY, PR = .160, .226, -.030, .006, math.radians(2.2); NX, NY = 60, 84; v = []
for j in range(NY + 1):
    for i in range(NX + 1):
        x, y = (i / NX - .5) * PW, (j / NY - .5) * PH; d = max(0, (x / PW + .5) + (.5 - y / PH) - 1.80) / .20; v.append((x - .0016 * d * d, y + .0016 * d * d, .0004 + .009 * d * d))
pp = poe(malha('papel', v, [(j * (NX + 1) + i, j * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i) for j in range(NY) for i in range(NX)]), papel); q = pp.modifiers.new('s', 'SOLIDIFY'); q.thickness = .0005; pp.location = (PX, PY, 0); pp.rotation_euler = (0, 0, PR)
P = Matrix.Translation((PX, PY, 0)) @ Matrix.Rotation(PR, 4, 'Z'); no_papel = lambda u, w: P @ Vector(((u - .5) * PW, (.5 - w) * PH, .0006))
def fita_(u, w, a, l=.040):
    random.seed(u); z = [random.uniform(-.0009, .0009) for _ in range(18)]; c = [(-l / 2 + z[i], -.007 + i * .014 / 8) for i in range(9)][::-1] + [(l / 2 + z[9 + i], -.007 + i * .014 / 8) for i in range(9)]
    q = no_papel(u, w); chapa(c, .0003, fita, 0, (q.x, q.y, .0011), (0, 0, math.radians(a)))
fita_(.04, .03, 42); fita_(.96, .03, -40)

# ---------- frascos de tinta ----------
def frasco_(x, y, m, r=.0155, h=.052):
    torno(arco([(0, 0), (r, 0), (r, h), (r * .42, h + .008), (r * .42, h + .012), (0, h + .012)], .004), frasco, 96, (x, y, 0)); torno([(r * 1.012, .010), (r * 1.012, h - .008)], m, 96, (x, y, 0))
    torno(arco([(r * .50, h + .010), (r * .52, h + .018), (r * .30, h + .022), (r * .13, h + .042), (0, h + .043)], .002), m, 64, (x, y, 0))
    c = [(r * .53 * math.cos(math.pi * k / 12), r * .53 * math.sin(math.pi * k / 12)) for k in range(24)]; fio([[(a, b, h + .0105), (a, b, h + .0175)] for a, b in c], .0005, m, pai=vazio((x, y, 0)))
frasco_(.086, .098, rotulo); frasco_(.092, .056, frasco, .0140, .040)

# ---------- bandeja de aço com batoques ----------
TX, TY = .088, -.062; b = box(-.017, -.052, .017, .052).buffer(.008, 24)
recorta(b, .0012, .0004, aco, (TX, TY, .0010)); recorta(b.difference(b.buffer(-.0014)), .0070, .0006, cromo, (TX, TY, .0035)); recorta(b.buffer(.0022).difference(b.buffer(-.0010)), .0012, .0005, cromo, (TX, TY, .0072))
def batoque(x, y, r, m):
    h = r * 1.35; torno(arco([(r * .80, 0), (r, h), (r * 1.16, h), (r * 1.16, h + .0008), (r * .93, h + .0008), (r * .86, h * .5)], .0004), copo, 64, (TX + x, TY + y, .0016)); torno([(r * .925, h * .84), (r * .84, h * .795), (0, h * .79)], m, 64, (TX + x, TY + y, .0016))
batoque(-.008, .040, .0082, negra); batoque(.0095, .024, .0082, tinta_); batoque(-.0085, .008, .0066, tinta_); batoque(.009, -.006, .0066, negra); batoque(-.007, -.022, .0082, tinta_)
for i, (x, y, a) in enumerate(((.010, -.036, 80), (.0045, -.038, 84))):      # agulhas prontas na bandeja
    o = vazio((TX + x, TY + y, .003), (0, 0, math.radians(a))); fio([(-.017, 0, 0), (.019, 0, 0)], .0006, cromo, o); torno([(.0013, 0), (.0013, .006), (0, .006)], aco, 24, (-.019, 0, 0), (0, math.pi / 2, 0), pai=o)

# ---------- máquina: ponta da agulha na origem, eixo +z, bobinas para +x ----------
mm = .00110; mq = vazio(); K = lambda *a: tuple(k * mm for k in a)
def T(perf, m, x=0, y=0, z=0, r=0, n=96, rot=(0, 0, 0)): o = torno([K(*q) for q in (arco(perf, r) if r else perf)], m, n, K(x, y, z), rot, pai=mq); GM.append(o); return o
def B(p, t, m, r=.6, rot=(0, 0, 0)): o = caixa(K(*p), K(*t), m, r * mm, rot, mq); GM.append(o); return o
def F(pts, r, m): o = fio([K(*q) for q in pts], r * mm, m, mq); GM.append(o); return o
def R(g, esp, ch, m, y=0):
    from shapely.affinity import scale; o = recorta(scale(g, mm, mm, origin=(0, 0)), esp * mm, ch * mm, m, K(0, y, 0), (math.pi / 2, 0, 0), mq); GM.append(o); return o
T([(0, 0), (.35, 3), (.45, 6), (.45, 30), (0, 30)], cromo, n=16)
T([(0, 5.5), (1.2, 5.5), (1.7, 6.5), (3.6, 19), (4.4, 21), (4.4, 25), (0, 25)], cromo, r=.6)
# empunhadura recartilhada
N, Z = 150, 108; v = []
for j in range(Z + 1):
    z = 24 + 42 * j / Z
    for i in range(N):
        a = 2 * math.pi * i / N; e = min(1, max(0, (z - 28) / 2)) * min(1, max(0, (62 - z) / 2)) * (0 if 43.6 < z < 46.4 else 1); s = abs(math.sin(12.5 * a + z * 1.05)) * abs(math.sin(12.5 * a - z * 1.05)) if e else 0
        r = 9.6 - 1.1 * max(0, 1 - (z - 24) / 3) ** 2 - 1.1 * max(0, 1 - (66 - z) / 3) ** 2 - (.9 if 43.6 < z < 46.4 else 0) + .75 * e * s; v.append(K(r * math.cos(a), r * math.sin(a), z))
f = [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(Z) for i in range(N)] + [tuple(range(N)), tuple(range(Z * N, Z * N + N))]
GM.append(poe(malha('emp', v, f), aco, 60, mq)); T([(4.2, 64), (4.2, 104), (3, 104), (3, 100)], cromo)
T([(2.2, 0), (2.2, 9), (0, 9)], latao, 0, -9, 60, .4, 6, (math.pi / 2, 0, 0))
# chassi: base, morsa do tubo, coluna de trás e arco até o parafuso de contato
base = box(-7, 84, 64, 92).buffer(1).buffer(-1); arco_ = LineString(suave([(58, 87), (64, 104), (65, 126), (60, 146), (46, 158), (28, 160), (13, 155)], 16)).buffer(5.2, 24); cunha = unary_union([Point(56, 94).buffer(8), Point(62, 142).buffer(7.5)])
ch = unary_union([base, arco_, cunha]).buffer(5, 24).buffer(-5, 24); ch = ch.difference(unary_union([Point(64.4, 116).buffer(2.4), Point(64.6, 126).buffer(2), Point(63, 135).buffer(1.6), Point(40, 159.5).buffer(1.9)]))
R(ch, 11, 1.8, quadro_); R(box(-7.5, 83, 66, 93).buffer(1), 19, 1.6, quadro_)
T([(9, -5.6), (9, 5.6), (0, 5.6)], quadro_, 0, 0, 88, .0, 64); T(arco([(4.6, 5.4), (7, 5.4), (7, 6.8), (4.6, 6.8)], .4), cromo, 0, 0, 88)
F([(-8, 0, 88), (-17, 0, 88)], 1.6, latao); T([(0, 0), (5, 0), (5.4, 1), (5.4, 4), (5, 5), (0, 5)], latao, -21, 0, 88, .5, 20, (0, math.pi / 2, 0))
for x in (21, 46):          # bobinas enroladas na cor da marca
    T([(0, 92.5), (12.6, 92.5), (12.6, 95), (0, 95)], cromo, x, r=.5); T([(0, 125), (12.6, 125), (12.6, 127.4), (4.6, 127.4), (4.6, 129), (0, 129)], cromo, x, r=.5)
    p = []; [p.extend(((11.0, 95.2 + k * .74), (11.42, 95.2 + k * .74 + .19), (11.5, 95.2 + k * .74 + .37), (11.42, 95.2 + k * .74 + .55))) for k in range(40)]; T(p + [(11, 125)], bobina, x, n=128)
    T([(11.9, 108.6), (12.0, 108.9), (12.0, 111.6), (11.9, 111.9)], cromo, x)
F(suave([(33, -9, 94), (33.5, -13, 100), (34, -13.5, 110), (33, -13, 119), (33.5, -8, 125)], 10), .9, preto)
# martelo, molas e barra da agulha
B((26, 0, 133), (47, 10, 5.4), cromo, .8); B((52, 0, 136.6), (22, 9, .7), aco, .2); B((60, 0, 138), (8, 12, 3), cromo, .7)
for x in (33, 40, 60): T([(3.4, 0), (3.4, 2), (2.6, 2.8), (0, 2.8)], latao, x, 0, 135.8 if x < 50 else 139.4, .3, 32)
F(suave([(34, 0, 136.8), (26, 0, 137.8), (19, 0, 141.2), (12, 0, 144.4)], 8), 0.01, aco); B((22.5, 0, 140.4), (24, 7, .7), aco, .2, (0, math.radians(20), 0))
F([(3.5, 0, 133), (-.6, 0, 133)], 1.8, cromo); F([(3 * math.cos(2 * math.pi * k / 24) - 1, -4.4, 133 + 3 * math.sin(2 * math.pi * k / 24)) for k in range(25)], .7, cromo); F(suave([(-1, -4.4, 130), (-.4, -2.4, 122), (0, 0, 112), (0, 0, 100)], 8), .7, cromo)
for z, k in ((106, 1), (108.6, 1.04)): F([(5.6 * k * math.cos(2 * math.pi * i / 40) + 1.5, 6 * math.sin(2 * math.pi * i / 40), z + 1.6 * math.cos(2 * math.pi * i / 40)) for i in range(41)], 1.0, preto)
# parafuso de contato
T([(6.6, -6.4), (6.6, 6.4), (0, 6.4)], latao, 13, 0, 154, .0, 48); T([(0, -12), (1, -11), (2, -9), (2, 13), (0, 13)], cromo, 13, 0, 154, n=32); T([(0, 13), (5.2, 13), (5.8, 14), (5.8, 19), (5.2, 20), (0, 20)], latao, 13, 0, 154, .5, 22)
F([(13, -6, 154), (13, -14, 154)], 1.4, cromo); T([(0, 0), (4, 0), (4, 4), (0, 4)], latao, 13, -12, 154, .5, 18, (math.pi / 2, 0, 0))
T([(0, 0), (4.2, 0), (4.2, 15), (0, 15)], bobina, 50, -8.4, 87.6, 1, 48, (0, -math.pi / 2, 0)); F([(66, 0, 90), (74, 0, 90)], 2.6, latao); F([(68, 0, 146), (74, 0, 147)], 2.2, latao)

# ---------- câmera, luz e pose ----------
LY = round(LX * 1.04); EL = 64; camera((.001, -.0045, .010), 0, EL, 2.6, 334, LX, LY, AM); bpy.context.view_layer.update()
Q = S.camera.matrix_world.to_3x3(); r, u, f = Q.col[0].normalized(), Q.col[1].normalized(), Q.col[2].normalized(); t, i = math.radians(40), math.radians(33)
a = ((r * math.sin(t) + u * math.cos(t)) * math.cos(i) + f * math.sin(i)).normalized(); g = math.radians(14); y = -(f - a * f.dot(a)).normalized(); y = Matrix.Rotation(g, 3, a) @ y; x = y.cross(a)
ponta = no_papel(.42, .62); mq.matrix_world = Matrix.Translation(ponta) @ Matrix((x, y, a)).transposed().to_4x4()
luz((-.55, .45, .85), (0, 0, 0), (.55, .55), 7.5); luz((.75, .10, .55), (.02, 0, .03), (.16, .9), 3.0, (.93, .97, 1)); luz((-.1, -.9, .55), (0, 0, .04), (1.1, .10), 2.4); luz((.05, .9, .45), (0, .05, .03), (1.0, .10), 4)
mundo(((0, .02), (.40, .30), (.47, .05), (.53, .10), (.60, .50), (.68, .05), (.78, .40), (.88, .06), (1, .42)), .70)
so = Vector(na_tela(ponta)); json.dump({'cantos': [[round(k, 5) for k in na_tela(no_papel(*c))] for c in ((0, 0), (1, 0), (1, 1), (0, 1))], 'ponta': [round(k, 5) for k in so]}, open(f'{SAIDA}/medidas.json', 'w'))
resto = [o for o in S.objects if o.type in ('MESH', 'CURVE', 'FONT') and o not in GM]; ch_ = chao(.0006)
for n in ('mesa0', 'mesa1', 'maquina0', 'maquina1'):
    if SO and n not in SO: continue
    for m in MARCA: cor(m, .8 if n[-1] == '1' else 0)
    maq = n.startswith('maq')
    for o in GM: o.hide_render = not maq
    for o in resto: o.hide_render = maq
    ch_.hide_render = not maq
    rende(f'{SAIDA}/{n}.png')
