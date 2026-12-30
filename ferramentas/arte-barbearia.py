# Barbearia em 3D: poste (as listras giram no site), pincel, navalha e tesoura sobre o balcão.
# Dois postes: 'claro' = cromado com cúpula; 'escuro' = preto com globo aceso. O site troca junto com o fundo escolhido no painel.
import sys, os, json, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cena3d import *
SAIDA, LX, AM, ESTILO = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; SO = sys.argv[5].split(',') if len(sys.argv) > 5 else None; NOITE = ESTILO == 'escuro'

cromo = mat('cromo', (.72, .73, .75), .10, metal=1)
aco = mat('aco', (.46, .47, .49), .17, metal=1, bump=[(240, .04, .0003)])
satin = mat('satin', (.50, .51, .53), .24, metal=1, bump=[(180, .05, .0003)])
borr = mat('borr', (.012, .012, .013), .5)
laca = mat('laca', (.006, .006, .007), .12, spec=.6, coat=1) if NOITE else cromo
friso = cromo
resina = mat('resina', (0, 0, 0), .2, coat=1)         # cabo do pincel e da navalha
branco = mat('branco', (.86, .85, .82), .45, bevel=0, emite=.42 if NOITE else .16)
preto = mat('preto', (.012, .012, .013), .35, coat=.4)
nogueira = madeira('nogueira', (.115, .052, .024), (.028, .012, .006))
pelo = mat('pelo', (.50, .40, .29), .6, bevel=0, sheen=.3); pelo_e = mat('pelo_e', (.05, .035, .025), .6, bevel=0)

# ---------- balcão ----------
B = .042
caixa((0, .0, B / 2), (.56, .31, B), nogueira, .007)

# ---------- poste ----------
# R = tubo das listras, RV = tubo de vidro em volta
R, RV, Z0, Z1 = .0515, .0615, B + .168, B + .412; PX, PY = -.02, .045; P = vazio((PX, PY, 0))

base = [(0, B), (.104, B), (.104, B + .010), (.099, B + .016), (.080, B + .021), (.052, B + .030), (.040, B + .044), (.037, B + .062), (.040, B + .074), (.054, B + .088), (.068, B + .104),
        (.0735, B + .119), (.0775, B + .124), (.0775, B + .150), (.0720, B + .153), (.0720, Z0 + .001), (.0670, Z0 + .004), (.0630, Z0 + .004), (.0630, Z0 - .004), (0, Z0 - .004)]
torno(arco(base, .004), laca, 224, pai=P)
topo = [(0, Z1 + .004), (.0630, Z1 + .004), (.0630, Z1 - .004), (.0670, Z1 - .004), (.0720, Z1 - .001), (.0720, Z1 + .014), (.0775, Z1 + .018), (.0775, Z1 + .042), (.0725, Z1 + .046), (.066, Z1 + .053)]
if NOITE:
    ZG = Z1 + .073; topo += [(.050, Z1 + .056), (.034, Z1 + .060), (.034, ZG), (.030, ZG + .002), (0, ZG + .002)]
    leite = mat('leite', (1, .985, .955), .3, emite=.80, coat=.5); RG = .060; torno([(RG * math.sin(math.pi * k / 60), ZG + .052 - RG * math.cos(math.pi * k / 60)) for k in range(61)], leite, 160, pai=P)
    torno(arco([(.034, ZG - .006), (.0375, ZG - .006), (.0375, ZG + .001), (.034, ZG + .001)], .001), friso, 128, pai=P)
else:
    topo += [(.0615, Z1 + .056)] + [(.0615 * math.cos(math.pi / 2 * k / 24), Z1 + .066 + .066 * math.sin(math.pi / 2 * k / 24)) for k in range(25)]
torno(arco(topo[:-25], .004) + topo[-25:] if not NOITE else arco(topo, .004), laca, 224, pai=P)
for z in (B + .138, Z1 + .030):       # friso com rebites
    torno(arco([(.0765, z - .0035), (.0790, z - .0035), (.0790, z + .0035), (.0765, z + .0035)], .001), friso, 192, pai=P)
miolo = torno([(0, Z0 - .002), (R, Z0 - .002), (R, Z1 + .002), (0, Z1 + .002)], branco, 192, pai=P)
vidro_m = mat('vidro', (1, 1, 1), .02, spec=.5, bevel=0); nt = vidro_m.node_tree; n = nt.nodes
tr, gl, fr, mx = n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeBsdfGlossy'), n.new('ShaderNodeFresnel'), n.new('ShaderNodeMixShader')
gl.inputs['Roughness'].default_value = .03; fr.inputs['IOR'].default_value = 1.52
nt.links.new(fr.outputs[0], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(gl.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], n['Material Output'].inputs['Surface'])
vidro = torno([(RV, Z0), (RV, Z1)], vidro_m, 192, pai=P)

# ---------- pincel ----------
G = vazio((.185, .0, B)); G.scale = [1.55] * 3
cabo = [(0, 0), (.0165, 0), (.0185, .002), (.0185, .007), (.0145, .013), (.0105, .021), (.0105, .026), (.0155, .036), (.0172, .044), (.0150, .053), (.0128, .058), (0, .058)]
torno(arco(cabo, .003), resina, 128, pai=G)
torno(arco([(.0128, .056), (.0146, .056), (.0146, .0585), (.0136, .060), (.0136, .066), (.0144, .0675), (.0144, .070), (.012, .070)], .0008), cromo, 128, pai=G)
rnd = random.Random(4); claros, escuros = [], []
for i in range(5200):
    a = rnd.random() * 2 * math.pi; q = math.sqrt(rnd.random()); ab = q ** 1.15
    comp = .050 + .0085 * math.sqrt(max(0, 1 - ab * ab)) + rnd.uniform(-.0012, .0008)
    l = []
    for t in (0, .25, .5, .75, 1):
        r = .0118 * q + (.0105 * ab) * math.sin(t * math.pi * .56) + rnd.uniform(-.0002, .0002) * t
        l.append((r * math.cos(a), r * math.sin(a), .068 + comp * t))
    claros.append(l)
    escuros.append([tuple(Vector(l[2]).lerp(Vector(l[3]), .1)), l[3]])
def pelos(ls, r, m):
    o = fio(ls, r, m, G); o.data.bevel_resolution = 0; o.data.use_fill_caps = False; return o
pelos(claros, .00026, pelo); pelos(escuros, .00031, pelo_e)

# ---------- navalha, em V invertido ----------
N = vazio((-.165, -.075, B), (0, 0, math.radians(-14))); N.scale = [1.36] * 3
piv = Vector((.0, 0, .098)); a1, a2 = math.radians(-128), math.radians(-52)
lam = vazio(piv, (math.pi / 2, 0, 0), N)
L2 = vazio((0, 0, 0), (0, 0, a2), lam); C2 = vazio((0, 0, 0), (0, 0, a1), lam)
# lâmina: seção côncava (fio fino embaixo, dorso grosso)
sec = [(-.0085, .0002), (-.0045, .0004), (0, .0009), (.0045, .0018), (.0075, .0028), (.0092, .0028), (.0100, .0018)]
v, f = [], []; est = [(.034, .55), (.038, .92), (.043, 1), (.075, 1), (.108, 1), (.1125, .96), (.1145, .80)]; m_ = len(sec)
for x, k in est: v += [(x, .010 - (.010 - y) * k, z) for y, z in sec] + [(x, .010 - (.010 - y) * k, -z) for y, z in reversed(sec)]
q = 2 * m_
for i in range(len(est) - 1): f += [(i * q + j, i * q + (j + 1) % q, (i + 1) * q + (j + 1) % q, (i + 1) * q + j) for j in range(q)]
f += [tuple(range(q)), tuple(range((len(est) - 1) * q, len(est) * q))]; poe(malha('lam', v, f), satin, 40, L2)
esp = suave([(-.030, .0125), (-.018, .0085), (-.004, .0048), (.012, .0040), (.030, .0062), (.036, .0098)], 8) + suave([(.036, .001), (.030, -.0012), (.012, -.0030), (-.004, -.0036), (-.018, .0010), (-.030, .0092)], 8)
chapa(esp, .0042, satin, .0011, pai=L2)
cab = suave([(-.010, .001), (-.008, .0068), (.002, .0080), (.040, .0092), (.085, .0088), (.118, .0060), (.1265, -.001), (.120, -.0078), (.085, -.0070), (.040, -.0050), (.002, -.0068), (-.008, -.0055)], 8, True)
furo = lambda x, y, k: suave([(x - .013 * k, y - .0035), (x - .004 * k, y + .0012), (x + .006 * k, y + .0032), (x + .013 * k, y + .0022), (x + .008 * k, y - .0012), (x - .002 * k, y - .0036)], 6, True)
for z in (-.0042, .0042):
    h = chapa(cab, .0022, satin, 0, (0, 0, z), pai=C2)
    for fx, k in ((.076, .85), (.099, 1)):
        c = chapa(furo(fx, .0012, k), .02, None, 0, (0, 0, z), pai=C2); c.hide_render = True; b = h.modifiers.new('f', 'BOOLEAN'); b.object = c; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'
    chanfro(h, .0006, 3)
for x in (0, .058, .118):
    for s in (-1, 1): torno(arco([(0, 0), (.0026, 0), (.0026, .0006), (.0014, .0012), (0, .0013)], .0004), aco, 40, (x, .0006, s * .0054), (0 if s > 0 else math.pi, 0, 0), pai=C2)

# ---------- tesoura, deitada na frente ----------
T = vazio((.108, -.098, B + .0065), (0, 0, math.radians(14))); T.scale = [1.4] * 3
def metade(s):
    g = vazio((0, 0, s * .0017), (0, 0, s * math.radians(13)), T)
    lm = suave([(-.010, .0052), (.004, .0070), (.024, .0066), (.058, .0046), (.088, .0004)], 8) + [(.088, -.0003), (.040, -.0022), (.006, -.0040), (-.010, -.0046)]
    chapa([(x, y * s) for x, y in lm], .0030, satin, .0008, pai=g)
    hs = suave([(-.004, 0), (-.018, -.0010 * s), (-.030, -.0062 * s), (-.046, -.0070 * s), (-.062, -.0085 * s)], 8)
    fio([(*p, 0) for p in hs], .0033, satin, g, raios=[1.35 - .45 * k / (len(hs) - 1) for k in range(len(hs))])
    c = Vector((-.076, -.0185 * s)); an = lambda rx, ry: [(c.x + rx * math.cos(t), c.y + ry * math.sin(t), 0) for t in [2 * math.pi * k / 72 for k in range(72)]]
    fio(an(.0165, .0145), .0029, satin, g, True); fio(an(.0134, .0114), .0022, borr, g, True)
    if s > 0: q = suave([(-.089, c.y - .008), (-.098, c.y - .014), (-.110, c.y - .015)], 6); fio([(*p, 0) for p in q], .0024, satin, g, raios=[1.1 - .4 * k / (len(q) - 1) for k in range(len(q))])
metade(1); metade(-1)
torno(arco([(0, .003), (.0058, .003), (.0058, .0046), (.0046, .0056), (.0036, .0056), (.0032, .0050), (0, .0050)], .0005), cromo, 64, pai=T)

# ---------- luz, câmera e passes ----------
luz((-1.0, -.95, 1.15), (0, 0, .25), (.45, .35), 9, (1, .97, .93)); luz((1.2, -.3, .75), (.05, 0, .25), (.14, 1.0), 9, (.93, .97, 1))
luz((-1.05, .6, .75), (0, 0, .25), (.16, 1.0), 12); luz((.6, 1.0, 1.0), (0, 0, .25), (.8, .16), 11, (.95, .98, 1)); luz((0, -.15, 1.5), (0, 0, .2), (1.1, .14), 7); luz((.1, -1.5, .45), (0, 0, .2), (.9, .10), 1.6)
mundo(); ch = chao()
LY = round(LX * 1.04)
camera((0, 0, .296), -20, 13, 2.52, 118, LX, LY, AM)
def janela(x0=0, x1=1, y0=0, y1=1):
    """rende só um pedaço do quadro (y de cima para baixo)"""
    R_ = S.render; R_.use_border = (x0, x1, y0, y1) != (0, 1, 0, 1); R_.border_min_x, R_.border_max_x, R_.border_min_y, R_.border_max_y = x0, x1, 1 - y1, 1 - y0
def quer(n): return not SO or n in SO
vidro.hide_render = True
if quer('base0'): cor(resina, 0); rende(f'{SAIDA}/base0.png')
if quer('base1'): cor(resina, .8); janela(.62, .92, .45, .95); rende(f'{SAIDA}/base1.png'); janela()
cor(resina, 0); ch.hide_render = True
if quer('forma'): S.cycles.samples = 8; rende(f'{SAIDA}/forma.png'); S.cycles.samples = AM
if quer('vidro'):
    vidro.hide_render = False; cor(branco, 0); branco.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0; S.cycles.samples = AM // 2
    janela(.32, .60, .15, .72); rende(f'{SAIDA}/vidro.png'); janela(); vidro.hide_render = True
for alvo, nome in ((miolo, 'cilindro'), (vidro, 'tubo')):       # recortes: só o tubo das listras e só o vidro
    if not quer(nome): continue
    S.cycles.samples = 16; vidro.hide_render = nome == 'cilindro'
    if nome == 'tubo': vidro.data.materials[0] = preto
    for o in S.objects:
        if o.type in ('MESH', 'CURVE'): o.is_holdout = o is not alvo and not (alvo is vidro and o is miolo)
    rende(f'{SAIDA}/{nome}.png')
AZ = math.radians(-20); e, d = na_tela((PX - R * math.cos(AZ), PY - R * math.sin(AZ), Z0)), na_tela((PX + R * math.cos(AZ), PY + R * math.sin(AZ), Z0)); t = na_tela((PX, PY, Z1)); b = na_tela((PX, PY, Z0)); fr_ = na_tela((PX + R * math.sin(AZ), PY - R * math.cos(AZ), (Z0 + Z1) / 2)); mei = na_tela((PX, PY, (Z0 + Z1) / 2))
json.dump({'x0': e[0], 'x1': d[0], 'topo': t[1], 'base': b[1], 'curva': fr_[1] - mei[1], 'aspecto': LX / LY}, open(f'{SAIDA}/medidas.json', 'w')); print(open(f'{SAIDA}/medidas.json').read())
