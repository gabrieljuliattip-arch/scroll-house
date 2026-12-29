"""Renders do Blender → camadas webp do site. Uso: arte-camadas.py <renders> <site/demos/_kit/nicho> <nicho>
Cada camada sai em 1100 px e em 640 px (-p, para o celular)."""
from PIL import Image; import numpy as np, sys, os, glob
E, S, N = sys.argv[1:4]; os.makedirs(S, exist_ok=True)
L = lambda n: np.asarray(Image.open(f'{E}/{n}.png').convert('RGBA')).astype(np.float32) / 255
def salva(a, n, q, corte=None, w=1100):
    im = Image.fromarray((a.clip(0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
    if corte: im = im.crop(corte)
    for s, t in (('', w), ('-p', 640)):
        i = im.resize((t, round(im.height * t / im.width)), Image.LANCZOS); f = f'{S}/{n}{s}.webp'; i.save(f, quality=q, alpha_quality=88, method=6); print(n + s, i.size, os.path.getsize(f) // 1024, 'KB')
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
