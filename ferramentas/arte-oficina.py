# Oficina em 3D: painel perfurado, chaves combinadas cromadas (camada solta, balançam no site), chaves de fenda e soquetes.
# Uso: arte-oficina.py <saida> <largura> <amostras> [painel0,painel1,chaves]   (pip install bpy shapely)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cena3d import *
import json
from shapely.geometry import Point, Polygon, LineString, box
from shapely.ops import unary_union
SAIDA, LX, AM = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); SO = sys.argv[4].split(',') if len(sys.argv) > 4 else None
FONTE = '/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf'
cromo = mat('cromo', (.70, .71, .73), .14, metal=1, bevel=0, bump=[(14, .10, .0022)]); acet = mat('acet', (.50, .51, .53), .34, metal=1, bevel=0)
chapa_ = mat('painel', (.040, .043, .049), .42, metal=.35, bevel=0, bump=[(1500, .10, .0003)], var=.05); fundo = mat('fundo', (.006, .006, .007), .9, bevel=0)
tinta_ = mat('tinta', (0, 0, 0), .32, coat=.6, bump=[(900, .05, .0003)]); cabo = mat('cabo', (0, 0, 0), .22, coat=.8, bevel=0); borr = mat('borr', (.018, .018, .02), .6, bevel=0); acoesc = mat('acoesc', (.10, .10, .11), .3, metal=1)
GR = []                    # tudo que é chave combinada (camada solta)

def recorta(g, esp, chanf, m, p=(0, 0, 0), rot=(math.pi / 2, 0, 0), res=4):
    """polígono do shapely (com furos) → peça de chapa com quina arredondada; esp = espessura total"""
    c = D.curves.new('r', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.bevel_depth = chanf; c.bevel_resolution = res; c.extrude = max(0, esp / 2 - chanf); c.offset = -chanf
    for q in (g.geoms if hasattr(g, 'geoms') else [g]):
        for anel in [q.exterior, *q.interiors]:
            pts = list(anel.coords)[:-1]; s = c.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = True
            for i, (x, y) in enumerate(pts): s.points[i].co = (x, y, 0, 1)
    o = D.objects.new('r', c); S.collection.objects.link(o); c.materials.append(m); o.location = p; o.rotation_euler = rot; return o
macio = lambda g, r: g.buffer(r, 24).buffer(-2 * r, 24).buffer(r, 24)

# ---------- painel ----------
W, H = .44, .52
pl = box(-W / 2 + .014, -H / 2 + .014, W / 2 - .014, H / 2 - .014).buffer(.014, 24); furos = unary_union([Point(-W / 2 + .030 + c * .038, H / 2 - .030 - l * .038).buffer(.0036, 16) for l in range(13) for c in range(11)])
recorta(pl.difference(furos), .003, .0006, chapa_); recorta(pl.buffer(-.004), .001, .0002, fundo, (0, .010, 0))
recorta(pl.difference(pl.buffer(-.0032)), .020, .0010, chapa_, (0, .0085, 0))
for x in (-1, 1):
    for z in (-1, 1): torno(arco([(0, .0042), (.0050, .0042), (.0066, .0016), (.0066, 0)], .001), acet, 48, (x * (W / 2 - .011), 0, z * (H / 2 - .011)), (math.pi / 2, 0, 0))

# ---------- chaves combinadas: anel no pino, boca para baixo ----------
PECAS = [(-.150, .345, 1.32, '22'), (-.072, .300, 1.16, '19'), (-.002, .258, 1.01, '17'), (.058, .218, .88, '14'), (.110, .182, .76, '12')]; TOPO = .196
def pino(x, z, r=.0034, l=.030):
    fio([(x, .004, z), (x, -l + .004, z), (x, -l, z + .004), (x, -l, z + .010)], r, acet); torno(arco([(0, .0030), (.0075, .0030), (.0085, 0)], .001), acet, 32, (x, -.0015, z), (math.pi / 2, 0, 0))
def chave(x, h, k, num):
    R, w = .0205 * k, .0074 * k; anel = Point(0, 0).buffer(R, 48); estr = Polygon([((.0112 + (.0011 if i % 2 else 0)) * k * math.cos(math.pi * i / 12), (.0112 + (.0011 if i % 2 else 0)) * k * math.sin(math.pi * i / 12)) for i in range(24)])
    yb = -(h - R * 2.2); a = math.radians(15); ux, uy = math.sin(a), -math.cos(a)          # direção da boca, 15° torta como a de verdade
    g = .0108 * k; cab = Point(0, yb).buffer(.0268 * k, 48); vx, vy = -uy, ux
    boca = Polygon([(s * g * vx + t * ux, yb + s * g * vy + t * uy) for s, t in ((-1, .05 * k), (1, .05 * k), (1, -.004 * k), (.55, -.0098 * k), (-.55, -.0098 * k), (-1, -.004 * k))])
    corte = LineString([(-.06 * vx + .0215 * k * ux, yb - .06 * vy + .0215 * k * uy), (.06 * vx + .0215 * k * ux, yb + .06 * vy + .0215 * k * uy)]).buffer(.0001); alem = Polygon([(s * .06 * vx + t * ux, yb + s * .06 * vy + t * uy) for s, t in ((-1, .0215 * k), (1, .0215 * k), (1, .08), (-1, .08))])
    cab = macio(cab.difference(boca).difference(alem), .0012 * k)
    if hasattr(cab, 'geoms'): cab = max(cab.geoms, key=lambda q: q.area)
    haste = Polygon([(-w * .92, -R * .55), (w * .92, -R * .55), (w * 1.12, yb + .016 * k), (-w * 1.12, yb + .016 * k)])
    silh = unary_union([anel, haste, cab]).buffer(.010 * k, 24).buffer(-.010 * k, 24).difference(boca.buffer(.0006)).difference(estr.buffer(.0008))      # concordância entre haste e cabeças
    haste = silh.intersection(box(-1, yb + .012 * k, 1, -R * .72)); dentro = haste.intersection(box(-1, yb + .036 * k, 1, -R * 1.75)).buffer(-.0028 * k, 12); dentro = macio(dentro, .002 * k)
    y = -.0165; pai = vazio((x, y, TOPO - .0100 * k + .0034))
    P = [recorta(anel.difference(estr), .0125 * k, .0022 * k, cromo), recorta(cab, .0100 * k, .0018 * k, cromo), recorta(haste.difference(dentro), .0074 * k, .0021 * k, cromo), recorta(dentro.buffer(.001), .0046 * k, .0002, acet)]
    c = D.curves.new('t', 'FONT'); c.body = num; c.font = D.fonts.load(FONTE); c.size = .0125 * k; c.extrude = .0009 * k; c.align_x = c.align_y = 'CENTER'; t = D.objects.new('t', c); S.collection.objects.link(t); c.materials.append(cromo); t.location = (0, -.0024 * k, -.35 * h); t.rotation_euler = (math.pi / 2, 0, 0); P.append(t)
    for o in P: o.parent = pai
    GR.extend(P)
for x, h, k, n in PECAS: pino(x, TOPO); chave(x, h, k, n)

# ---------- chaves de fenda num suporte ----------
def fenda(x, k=1, ph=False):
    p = vazio((x, -.026, .135)); n = 6; v, f = [], []; perf = arco([(.0035, .060), (.0095, .058), (.0128, .044), (.0108, .026), (.0125, .004), (.0135, -.020), (.0098, -.032), (.0070, -.036)], .006); N = 72
    for r, z in perf:
        for i in range(N): a = 2 * math.pi * i / N; e = max(0, min(1, (z + .030) / .012)) * max(0, min(1, (.052 - z) / .010)); q = r * k * (1 - .13 * e * max(0, math.cos(n * a)) ** 3); v.append((q * math.cos(a), q * math.sin(a), z * k))
    f = [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(len(perf) - 1) for i in range(N)] + [tuple(range(N))]; poe(malha('cabo', v, f), cabo, 50, p)
    torno(arco([(.0072, -.0355), (.0086, -.0355), (.0086, -.041), (.0050, -.043), (0, -.043)], .001), borr, 48, pai=p); torno([(.0032 * k, -.040), (.0032 * k, -.150 * k), (.0012, -.158 * k), (0, -.158 * k)], cromo, 32, pai=p); torno([(.0036 * k, -.130 * k), (.0036 * k, -.150 * k), (.0014, -.1595 * k), (0, -.1595 * k)], acoesc, 32, pai=p)
recorta(box(.148, -.0265, .206, .0265).buffer(-.004).buffer(.004, 12).difference(Point(.164, .003).buffer(.0088, 24)).difference(Point(.191, .003).buffer(.0088, 24)), .0040, .0009, tinta_, (0, -.026, .094), (0, 0, 0))
fenda(.164, .96); fenda(.191, .84)

# ---------- prateleira pintada com soquetes ----------
Z = -.196; caixa((0, -.032, Z), (.372, .064, .004), tinta_, .0012); caixa((0, -.063, Z + .004), (.372, .003, .012), tinta_, .0012); caixa((0, -.002, Z + .014), (.372, .003, .032), tinta_, .0012)
for x in (-.186, .186): caixa((x, -.032, Z + .006), (.003, .064, .016), tinta_, .0012)
def soquete(x, r, h):
    b = [(r * .74, 0), (r * .80, .001), (r * .80, h * .34), (r, h * .46), (r, h), (r * .80, h)]; torno(arco(b, .0012), cromo, 72, (x, -.032, Z + .002)); torno([(r * .80, h), (r * .72, h - .0015), (r * .72, h * .55), (0, h * .55)], acoesc, 6, (x, -.032, Z + .002), ang=20)
    torno([(r * 1.004, h * .70), (r * 1.012, h * .72), (r * 1.012, h * .78), (r * 1.004, h * .80)], acoesc, 72, (x, -.032, Z + .002))
x = -.166
for i in range(8): r = .0170 - i * .00115; soquete(x, r, .044 - i * .0022); x += 2 * r + .0052
# catraca deitada na ponta da prateleira
q = vazio((.085, -.034, Z + .0125), (0, 0, math.radians(5)))
torno(arco([(0, .010), (.012, .010), (.0165, .006), (.0165, -.008), (0, -.008)], .003), cromo, 72, (0, 0, .002), pai=q); torno(arco([(0, .0145), (.0055, .0145), (.0062, .012), (.0062, .010)], .001), acoesc, 48, (0, 0, .001), pai=q)
torno(arco([(0, .010), (.0062, .012), (.0048, .030), (.0048, .044), (0, .044)], .002), cromo, 48, rot=(0, math.pi / 2, 0), pai=q); torno(arco([(0, .040), (.0072, .040), (.0088, .052), (.0080, .070), (.0092, .086), (.0060, .094), (0, .095)], .003), cabo, 48, rot=(0, math.pi / 2, 0), pai=q)

# ---------- manômetro pendurado (o ponteiro é do site) ----------
GX, GZ, GY = .128, -.092, -.020; branco = mat('branco', (.80, .80, .78), .5, bevel=0); pretot = mat('pretot', (.012, .012, .014), .5, bevel=0); g_ = vazio((GX, GY, GZ), (math.pi / 2, 0, 0))
torno(arco([(0, -.012), (.0440, -.012), (.0480, -.008), (.0480, .006), (.0455, .010), (.0420, .010)], .002), borr, 160, pai=g_); torno(arco([(.0445, .009), (.0440, .0125), (.0415, .0132), (.0395, .0110), (.0390, .0060)], .001), cromo, 160, pai=g_); torno([(.0392, .0062), (0, .0062)], branco, 128, pai=g_)
for k in range(41):
    a = math.radians(225 - 270 * k / 40); g = k % 5 == 0; r = .0345 if g else .0358; caixa((r * math.cos(a), r * math.sin(a), .0064), (.0056 if g else .0030, .0011 if g else .0006, .0002), pretot, 0, (0, 0, a), g_)
for k in range(5):
    a = math.radians(225 - 270 * k / 4); c = D.curves.new('t', 'FONT'); c.body = str(k * 2); c.font = D.fonts.load(FONTE); c.size = .0085; c.align_x = c.align_y = 'CENTER'; t = D.objects.new('t', c); S.collection.objects.link(t); c.materials.append(pretot); t.parent = g_; t.location = (.0262 * math.cos(a), .0262 * math.sin(a), .0065)
torno(arco([(0, 0), (.0070, 0), (.0070, .010), (.0050, .012), (.0050, .020), (0, .020)], .001), cromo, 6, (GX, GY, GZ - .066)); fio(suave([(GX, GY, GZ - .060), (GX - .004, GY - .001, GZ - .075), (GX - .030, GY + .001, GZ - .083), (GX - .062, GY, GZ - .070), (GX - .078, GY, GZ - .040), (GX - .070, GY, GZ - .012)], 12), .0040, borr); torno(arco([(0, 0), (.0056, 0), (.0056, .016), (.0036, .018), (.0036, .026), (0, .026)], .001), cromo, 32, (GX - .070, GY, GZ - .014))
fio([(GX + .0085 * math.cos(2 * math.pi * k / 40), GY, GZ + .0545 + .0085 * math.sin(2 * math.pi * k / 40)) for k in range(40)], .0016, acet, fecha=True); pino(GX, GZ + .0595, .003, .030)

# ---------- estúdio ----------
luz((-.75, -.85, .75), (0, 0, .02), (1.0, 1.1), 9); luz((.95, -.75, .15), (0, 0, 0), (.22, 1.0), 6, (.93, .97, 1)); luz((.24, -1.5, .06), (.2, 0, .07), (1.3, .10), 1.1); luz((.24, -1.5, -.31), (.2, 0, -.28), (1.3, .13), 1.0); luz((0, -.45, .95), (0, 0, .1), (1.0, .14), 7)
mundo(((0, .03), (.34, .42), (.41, .10), (.455, .14), (.485, .04), (.53, .07), (.60, .40), (.68, .05), (.80, .30), (.90, .06), (1, .30)), .75)
LY = round(LX * 1.18); camera((0, 0, 0), -9, 5, 3.0, 218, LX, LY, AM)
json.dump({'pinos': [[round(v, 4) for v in na_tela((x, -.0165, TOPO + .0034))] for x, *_ in PECAS], 'eixo': [round(v, 4) for v in na_tela((GX, GY - .008, GZ))]}, open(f'{SAIDA}/medidas.json', 'w'))
resto = [o for o in S.objects if o.type in ('MESH', 'CURVE', 'FONT') and o not in GR]
for n in ('painel0', 'painel1', 'chaves'):
    if SO and n not in SO: continue
    v = 0 if n != 'painel1' else .8; cor(tinta_, v); cor(cabo, v)
    for o in GR: o.hide_render = n != 'chaves'
    for o in resto: o.visible_camera = n != 'chaves'
    rende(f'{SAIDA}/{n}.png')
