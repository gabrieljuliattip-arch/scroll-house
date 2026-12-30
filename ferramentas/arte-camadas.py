"""Renders do Blender → camadas webp do site. Uso: arte-camadas.py <renders> <site/demos/_kit/nicho> <nicho>
Cada camada sai em 1100 px e em 640 px (-p, para o celular)."""
from PIL import Image; import numpy as np, sys, os, glob
E, S, N = sys.argv[1:4]; os.makedirs(S, exist_ok=True)
L = lambda n: np.asarray(Image.open(f'{E}/{n}.png').convert('RGBA')).astype(np.float32) / 255
def salva(a, n, q, corte=None, w=1100, qa=88):
    im = Image.fromarray((a.clip(0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
    if corte: im = im.crop(corte)
    for s, t in (('', w), ('-p', 640)):
        i = im.resize((t, round(im.height * t / im.width)), Image.LANCZOS); f = f'{S}/{n}{s}.webp'; i.save(f, quality=q, alpha_quality=qa, method=6); print(n + s, i.size, os.path.getsize(f) // 1024, 'KB')
def sombra(a, forma, x0=0, x1=1, y1=1, some=.10, topo=0, forca=.85):
    """a sombra do chão some antes da beirada"""
    h, w = forma.shape; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); yy /= h; xx /= w
    f = np.minimum.reduce([(xx - x0) / some, (x1 - xx) / some, (y1 - yy) / (some * .6), (yy - topo) / .15]).clip(0, 1); f = f * f * (3 - 2 * f)
    a = a.copy(); a[..., 3] = np.maximum(forma, a[..., 3] * f * forca); return a
def tinta(k, w, forma=None, ganho=1.15):
    """quanto de cor da marca entra em cada ponto"""
    m = (w[..., :3] - k[..., :3]).mean(-1) * (w[..., 3] if forma is None else np.minimum(w[..., 3], forma)) * ganho; m[m < .015] = 0
    o = np.zeros_like(k); o[..., 3] = m; return o
if __name__ == '__main__' and N == 'academia':
    f = L('forma')[..., 3]; n = f.shape[0]; x0, x1 = int(n * .055), int(n * .90); h = round((x1 - x0) * 1116 / 1100); y1 = int(n * .985); c = (x0, y1 - h, x1, y1)
    so = lambda a: sombra(a, f, x0 / n, x1 / n, y1 / n, topo=.70); r0, r1 = L('rack0'), L('rack1')
    salva(so(r0), 'suporte', 82, c); salva(L('barra0'), 'barra', 84, c); salva(L('labio0'), 'gancho', 82, c)
    salva(tinta(r0, r1, f, 1.25), 'suporte-cor', 60, c); salva(tinta(L('barra0'), L('barra1'), None, 1.25), 'barra-cor', 60, c)
if __name__ == '__main__' and N == 'barbearia':       # renders em <E>escuro/ e <E>claro/
    for e in ('escuro', 'claro'):
        k, w, f, v, c, t = [L(f'{e}/{n}') for n in ('base0', 'base1', 'forma', 'vidro', 'cilindro', 'tubo')]; f, c, t = f[..., 3], c[..., 3], t[..., 3]
        k0 = k.copy()
        if e == 'escuro':       # volume no globo, que satura no render
            h, l = f.shape; yy, xx = np.mgrid[0:h, 0:l]; d = np.hypot(xx - .455 * l, yy - .1365 * h) / (.0805 * l); s = np.where((d < 1.03) & (yy < .213 * h), .17 * d.clip(0, 1) ** 3, 0)[..., None]; k0[..., :3] *= 1 - s * np.array([.55, 1, 1.9])
        salva(sombra(k0, f, topo=.62), f'{e}', 82)
        r = np.zeros_like(v); r[..., :3] = 1; r[..., 3] = (v[..., :3].mean(-1) - (k[..., :3].mean(-1) * k[..., 3]) * (1 - c)).clip(0, 1) * t * 1.1; r[..., 3][r[..., 3] < .02] = 0; salva(r, f'{e}-reflexo', 60)
        if e == 'claro': salva(tinta(k, w, f), 'cor', 60); m = np.zeros_like(v); m[..., 3] = c; salva(m, 'vidro', 60)
if __name__ == '__main__' and N == 'otica':
    from PIL import ImageFilter
    borra = lambda a, r: np.asarray(Image.fromarray((a.clip(0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
    k, f = L('mesa'), L('forma')[..., 3]; salva(sombra(k, f, topo=.74, forca=.55), 'mesa', 82)
    k, w, l = L('oculos0'), L('oculos1'), L('lente')[..., 3]; t = k.shape[1]
    liso = lambda a: a * (1 - l) + borra(a * l, 3) / np.maximum(borra(l, 3), .05) * l       # tira o granulado do reflexo na lente
    c = tinta(k, w, None, 1.3); c[..., 3] *= 1 - l; arm = k[..., 3] * (1 - l); k = k.copy(); al = liso(k[..., 3]); prem = np.stack([liso(k[..., i] * k[..., 3]) for i in range(3)], -1)
    k[..., :3] = np.where(al[..., None] > .004, prem / np.maximum(al[..., None], .004), 0); k[..., 3] = al
    m = np.zeros_like(k); m[..., 3] = l; s = np.zeros_like(k); dy = int(t * .030); d = np.zeros_like(arm); d[dy:] = arm[:-dy]; yy = (np.arange(len(d)) / len(d))[:, None]; s[..., 3] = borra(d, t * .014) * .42 * ((1 - yy) / .10).clip(0, 1)
    def par(a, n, q):
        im = Image.fromarray((a.clip(0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
        for z, g in (('', 640), ('-p', 340)): i = im.resize((g, round(im.height * g / im.width)), Image.LANCZOS); i.save(f'{S}/{n}{z}.webp', quality=q, alpha_quality=88, method=6); print(n + z, i.size, os.path.getsize(f'{S}/{n}{z}.webp') // 1024, 'KB')
    par(k, 'oculos', 84); par(c, 'cor', 60); par(m, 'lente', 60); par(s, 'sombra', 50)
if __name__ == '__main__' and N == 'estetica':
    k, w = L('carro0'), L('carro1'); c = (0, 0, k.shape[1], round(k.shape[1] * 1240 / 1100)); salva(k, 'carro', 80, c); salva(tinta(k, w, None, 1.15), 'cor', 50, c, 900, 80)
if __name__ == '__main__' and N == 'oficina':
    k, w = L('painel0'), L('painel1'); salva(k, 'painel', 80); salva(tinta(k, w, None, 1.15), 'cor', 50, None, 900, 80); 
    from PIL import ImageFilter
    c = L('chaves'); t = c.shape[1]; dx, dy = round(t * .007), round(t * .012); s = np.zeros_like(c[..., 3]); s[dy:, dx:] = c[:-dy, :-dx, 3]      # sombra das chaves já no arquivo: filtro ao vivo pesa no celular
    s = np.asarray(Image.fromarray((s.clip(0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(t * .006))) / 255 * .6; a = c[..., 3]; f = a + s * (1 - a); c = c.copy(); c[..., :3] *= (a / np.maximum(f, .001))[..., None]; c[..., 3] = f; salva(c, 'chaves', 84)
if __name__ == '__main__' and N == 'tatuagem':
    k, w = L('mesa0'), L('mesa1'); salva(k, 'mesa', 80); salva(tinta(k, w, None, 1.15), 'mesa-cor', 50, None, 900, 80)
    k, w = L('maquina0'), L('maquina1'); h, l = k.shape[:2]; yy, xx = np.mgrid[0:h, 0:l].astype(np.float32); f = np.minimum.reduce([xx / l, 1 - xx / l, 1 - yy / h, yy / h]) / .16; f = f.clip(0, 1); f = f * f * (3 - 2 * f)
    so = (k[..., :3].max(-1) < .02) & (k[..., 3] < .97); k = k.copy(); a = k[..., 3]; k[..., 3] = np.where(so, (a * f - .012).clip(0, 1), a); salva(k, 'maquina', 82); salva(tinta(k, w, None, 1.15), 'maquina-cor', 50, None, 900, 80)      # a sombra some antes da beirada da camada
