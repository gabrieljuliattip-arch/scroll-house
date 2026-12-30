# Estética automotiva em 3D: para-lama pintado com gotas, roda de liga e pinça de freio, num estúdio escuro.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cena3d import *
import numpy as np
SAIDA, LX, AM = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); SO = sys.argv[4].split(',') if len(sys.argv) > 4 else None
FONTE = '/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf'
pintura = mat('pintura', (0, 0, 0), .36, metal=.82, coat=1, bevel=0, bump=[(2600, .05, .0002)]); pintura.node_tree.nodes['Principled BSDF'].inputs['Coat Roughness'].default_value = .015
pinca = mat('pinca', (0, 0, 0), .28, coat=.8)
liga = mat('liga', (.50, .51, .53), .22, metal=1, bevel=.0015); escuro = mat('escuro', (.05, .052, .056), .35, metal=.8)
pneu = mat('pneu', (.016, .016, .017), .55, spec=.45, bump=[(500, .15, .0008)], bevel=0); preto = mat('preto', (.004, .004, .004), .8, bevel=0)
disco = mat('disco', (.36, .365, .38), .28, metal=1, bevel=0); cromo = mat('cromo', (.72, .73, .75), .1, metal=1)

# ---------- lataria: superfície (x, s) em volta da caixa de roda; s sobe pela lateral e vira o capô ----------
RA, OMB, RO = .368, .47, .105            # raio da caixa de roda, altura do ombro, raio do ombro
def corpo(x, s):
    """ponto e recuo (y para dentro do carro)"""
    if s < OMB: y, z = .030 * ((s - .20) / .4) ** 2, s
    else:
        a = min((s - OMB) / RO, 1.42); y, z = RO * (1 - math.cos(a)) + .0137, OMB + RO * math.sin(a)
        r = s - OMB - 1.42 * RO
        if r > 0: y += r * math.sin(1.42) ; z += r * math.cos(1.42)
    y += .05 * max(0, -x - .10) ** 2 * 4 + .012 * x * x
    v = s - (.335 + .055 * x); y += -.010 * math.exp(-(v / .030) ** 2) * (1 if v < 0 else math.exp(-(v / .018))) + .010 * math.exp(-((v + .085) / .075) ** 2)      # vinco lateral
    d = math.hypot(x, s); y -= .013 * math.exp(-((d - RA) / .035) ** 2)                      # aba da caixa de roda
    for g in (x - (.395 + .06 * (s - .2) ** 2), ): y += .012 * math.exp(-(g / .0021) ** 2)     # vão da porta
    y_ = s - (OMB + RO * .95); z -= .011 * math.exp(-(y_ / .0021) ** 2); y += .004 * math.exp(-(y_ / .0021) ** 2)       # vão do capô
    return x, y, z
def superficie():
    # malha polar: borda limpa na caixa de roda; mais densa perto da aba
    A0, A1 = math.radians(-26), math.radians(206); NA, NR = 1500, 560; P = np.zeros((NR + 4, NA, 3))
    for j in range(NA):
        a = A0 + (A1 - A0) * j / (NA - 1); ca, sa = math.cos(a), math.sin(a)
        for i in range(NR):
            d = RA + .78 * (i / (NR - 1)) ** 1.15; x, s = d * ca, d * sa
            P[i + 4, j] = corpo(x, max(s, -.165)) if s >= -.165 else (x, corpo(x, -.165)[1] + (-.165 - s) * .9, -.165 + (s + .165) * .25)
        b = P[4, j]
        for i, (rr, dy) in enumerate(((.006, .060), (.004, .020), (.0015, .004), (0, .0012))): P[i, j] = (b[0] + rr * ca, b[1] + dy, b[2] + rr * sa)     # dobra para dentro
    n = NR + 4; idx = lambda i, j: i * NA + j
    me = D.meshes.new('lat'); f = [(idx(i, j), idx(i, j + 1), idx(i + 1, j + 1), idx(i + 1, j)) for i in range(n - 1) for j in range(NA - 1)]
    me.from_pydata([tuple(p) for p in P.reshape(-1, 3)], [], f); me.update(); return poe(D.objects.new('lat', me), pintura, 60)
superficie()

# ---------- roda ----------
W = vazio((0, .012, 0), (math.pi / 2, 0, 0))
torno(arco([(.244, -.016), (.250, -.006), (.262, .000), (.266, .0025), (.270, .000), (.288, .005), (.304, .003), (.318, -.008), (.327, -.026), (.3305, -.050), (.331, -.20), (.24, -.21)], .006), pneu, 256, pai=W)
for r, z in ((.2795, .0032), (.3115, -.0025)): torno([(r - .0012, z - .002), (r - .0008, z + .0012), (r + .0008, z + .0010), (r + .0012, z - .003)], pneu, 256, pai=W)
for r in range(90):      # sulcos da banda
    a = 2 * math.pi * r / 90; caixa((.3268 * math.cos(a), .3268 * math.sin(a), -.032), (.010, .0030, .030), preto, 0, (0, 0, a), W)
torno(arco([(.222, -.20), (.222, -.105), (.229, -.055), (.2325, -.018), (.2345, -.006), (.240, -.001), (.2465, -.002), (.2485, -.008), (.246, -.018)], .0025), liga, 256, pai=W)
f_ = D.fonts.load(FONTE)
def escreve(t_, meio, raio, tam):
    for k, c_ in enumerate(t_):
        a = meio - (k - (len(t_) - 1) / 2) * tam * .72 / raio; c = D.curves.new('t', 'FONT'); c.body = c_; c.font = f_; c.size = tam; c.extrude = .0008; c.align_x = c.align_y = 'CENTER'
        o = D.objects.new('t', c); S.collection.objects.link(o); c.materials.append(pneu); o.parent = W; o.location = (raio * math.cos(a), raio * math.sin(a), .0046); o.rotation_euler = (0, 0, a - math.pi / 2)
for m_ in (.5, 1.5): escreve('225/40 R19', math.pi * m_, .296, .017)
def raio_(a0, a1):
    v, f, n = [], [], 28; N = 22
    for i in range(N):
        t = i / (N - 1); r = .040 + (.232 - .040) * t; a = a0 + (a1 - a0) * t ** 1.25; lg = (.019 - .006 * math.sin(math.pi * min(1, t * 1.1))) * .72 + .004 * max(0, t - .85) / .15; topo = -.050 + .044 * t ** 2.1; fundo = topo - (.034 - .012 * t)
        for j in range(n):
            g = 2 * math.pi * j / n; u = math.copysign(abs(math.cos(g)) ** .5, math.cos(g)); w = math.copysign(abs(math.sin(g)) ** .5, math.sin(g))
            lat = lg * u * (1 if w > 0 else 1.25); z = (topo + fundo) / 2 + (topo - fundo) / 2 * w; v.append((r * math.cos(a) - lat * math.sin(a), r * math.sin(a) + lat * math.cos(a), z))
    for i in range(N - 1): f += [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for j in range(n)]
    f += [tuple(range(n)), tuple(range((N - 1) * n, N * n))]; poe(malha('raio', v, f), liga, 60, W)
for k in range(5):
    a = math.pi / 2 + .12 + 2 * math.pi * k / 5
    for s in (-1, 1): raio_(a + s * .20, a + s * .25)
    b = a + math.pi / 5; torno(arco([(0, -.052), (.0095, -.052), (.0095, -.044), (.007, -.040), (0, -.040)], .001), cromo, 6, (.052 * math.cos(b), .052 * math.sin(b), 0), pai=W)
torno(arco([(.020, -.09), (.074, -.09), (.072, -.058), (.062, -.050), (.040, -.047), (.034, -.041), (.030, -.036), (0, -.034)], .004), liga, 128, pai=W); torno(arco([(.026, -.036), (.026, -.032), (.022, -.030), (0, -.029)], .001), escuro, 96, pai=W)
torno([(.0, -.112), (.085, -.112), (.085, -.108), (.182, -.108), (.182, -.132), (0, -.132)], disco, 160, pai=W)
for k in range(48):
    a = 2 * math.pi * k / 48; r = (.112, .134, .156)[k % 3]; torno([(0, -.1074), (.0032, -.1074), (.0032, -.112)], preto, 16, (r * math.cos(a), r * math.sin(a), 0), pai=W)
v = [(r * math.cos(a), r * math.sin(a)) for r, r_ in ((.206, 1), (.118, -1)) for a in [math.radians(152 + 23 * r_ * (1 - 2 * k / 14)) for k in range(15)]]
chapa(v, .055, pinca, .008, (0, 0, -.108), pai=W, seg=5)
for g in (138, 166): a = math.radians(g); torno(arco([(0, -.078), (.013, -.078), (.013, -.076), (.009, -.0745), (0, -.0745)], .001), pinca, 48, (.160 * math.cos(a), .160 * math.sin(a), 0), pai=W)
torno([(.215, -.20), (0, -.20)], preto, 96, pai=W); torno([(.362, -.050), (.372, -.30), (0, -.30)], preto, 160, pai=W)

# ---------- gotas: calotas de água coladas na pintura ----------
agua = mat('agua', (1, 1, 1), .0, bevel=0); b = agua.node_tree.nodes['Principled BSDF']; b.inputs['Transmission Weight'].default_value = 1; b.inputs['IOR'].default_value = 1.333
rnd = random.Random(12); G = []; grade = {}
def cabe(x, s, r):
    k = (int(x / .03), int(s / .03))
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for X, S_, R_ in grade.get((k[0] + i, k[1] + j), ()):
                if math.hypot(X - x, S_ - s) < (R_ + r) * 1.16: return False
    grade.setdefault(k, []).append((x, s, r)); return True
t = 0
while len(G) < 5200 and t < 110000:
    t += 1; x, s = rnd.uniform(-.80, .74), rnd.uniform(-.15, 1.14); q = rnd.random(); r = rnd.uniform(.0070, .0115) if t < 1300 else rnd.uniform(.0038, .0066) if t < 14000 else rnd.uniform(.0014, .0030)
    if s > .56 and rnd.random() < .45 + .5 * (s - .56): continue      # capô mais limpo
    if math.hypot(x, s) < RA + .008 + r or abs(x - (.395 + .06 * (s - .2) ** 2)) < r + .004 or abs(s - OMB - RO * .95) < r + .004: continue
    if cabe(x, s, r): G.append((x, s, r))
ico = bmesh.new(); bmesh.ops.create_uvsphere(ico, u_segments=20, v_segments=12, radius=1); base = [q.co.copy() for q in ico.verts]; faces = [[q.index for q in f.verts] for f in ico.faces]; ico.free()
V, F = [], []
for x, s, r in G:
    p = Vector(corpo(x, s)); e = .002; dx = Vector(corpo(x + e, s)) - p; ds = Vector(corpo(x, s + e)) - p; n_ = ds.cross(dx).normalized(); n_ = -n_ if n_.y > 0 and s < OMB + .1 or n_.z < 0 and s > OMB + .1 else n_
    tx = dx.normalized(); ty = n_.cross(tx); k0 = len(V); al = 1 + rnd.uniform(0, .22) * (s < OMB); desce = -1 if ty.z > 0 else 1
    for q in base:
        h = q.z * .74 + .20; V.append(p + tx * q.x * r + ty * (q.y * r * al + desce * r * .12 * (1 - q.z)) + n_ * max(h, -.12) * r * .78)
    F += [[k0 + i for i in f] for f in faces]
me = D.meshes.new('gotas'); me.from_pydata(V, [], F); me.update(); og = poe(D.objects.new('gotas', me), agua, 180); og.visible_shadow = False       # sem sombra: a luz chega na pintura por baixo da água

# ---------- estúdio ----------
piso = mat('piso', (.018, .019, .021), .16, bump=[(9, .10, .004), (160, .12, .0006)], bevel=0, var=.07)
o = malha('piso', [(-9, -9, -.330), (9, -9, -.330), (9, 9, -.330), (-9, 9, -.330)], [(0, 1, 2, 3)]); poe(o, piso)
par = mat('parede', (.020, .021, .024), .9, bevel=0); poe(malha('par', [(-9, 3.2, -1), (9, 3.2, -1), (9, 3.2, 6), (-9, 3.2, 6)], [(0, 1, 2, 3)]), par)
luz((.1, -.9, 2.3), (0, .2, .5), (2.6, .28), 46); luz((.2, .9, 2.2), (0, .3, .5), (2.8, .22), 40, (.95, .98, 1))
luz((-2.3, -1.3, .9), (0, 0, .15), (.35, 1.5), 25, (1, .985, .96)); luz((2.2, -1.9, .75), (.1, 0, .1), (.16, 1.4), 16, (.93, .97, 1))
luz((0, 2.6, .6), (0, 3.2, .7), (3.2, .5), 10, (.85, .92, 1))
mundo(((0, .004), (.46, .012), (.5, .004), (.62, .03), (.8, .015), (1, .05)), .8)
LY = round(LX * 1.18); camera((.02, 0, .135), 21, 12, 3.6, 142, LX, LY, AM); S.render.film_transparent = False
for i, n in enumerate(('carro0', 'carro1')):
    if SO and n not in SO: continue
    cor(pintura, .8 * i); cor(pinca, .8 * i); rende(f'{SAIDA}/{n}.png')
