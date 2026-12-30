#!/usr/bin/env node
/* Scroll House · gera uma prévia de site em demos/<pasta>/
   Uso:
     node ferramentas/nova-demo.cjs ferramentas/leads/<pasta>.json   (uma demo de lead)
     node ferramentas/nova-demo.cjs --modelos                          (refaz as vitrines de nicho)
     node ferramentas/nova-demo.cjs --tudo --sem-og                    (mudou o kit: refaz o HTML de todas)
   O JSON tem os campos do LEAD (ver site/demos/_kit/kit.js) + "pasta".
   Gera index.html (com título e prévia pro WhatsApp) e og.jpg (imagem do link). */
const fs = require('fs');
const path = require('path');
const http = require('http');

const RAIZ = path.resolve(__dirname, '..');
const DEMOS = path.join(RAIZ, 'site', 'demos');
const SITE = 'https://scroll-house.pages.dev';
const SEM_OG = process.argv.includes('--sem-og');   // mudou só o kit: refaz o HTML e mantém a imagem do link

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function carregarNichos() {
  const ctx = { window: {} };
  new Function('window', fs.readFileSync(path.join(DEMOS, '_kit/nichos.js'), 'utf8'))(ctx.window);
  return ctx.window.NICHOS;
}

function html(lead) {
  const N = carregarNichos()[lead.nicho];
  if (!N) throw new Error(`Nicho "${lead.nicho}" não existe. Use: ${Object.keys(carregarNichos()).join(', ')}`);
  const onde = [lead.bairro, lead.cidade].filter(Boolean).join(', ');
  const titulo = `${lead.nome}${onde ? ' | ' + onde : ''}`;
  const desc = lead.chamada || N.chamada;
  const dados = Object.assign({}, lead); delete dados.pasta;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(lead.nome)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/demos/${lead.pasta}/og.jpg">
<meta property="og:type" content="website">
<meta name="theme-color" content="${esc((lead.cores && lead.cores.bg) || N.cores.bg)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="../_kit/kit.css">
<script>document.documentElement.classList.add('js');window.LEAD = ${JSON.stringify(dados)};</script>
<script src="../_kit/icones.js" defer></script>
<script src="../_kit/nichos.js" defer></script>
<script src="../_kit/widgets.js" defer></script>
<script src="../_kit/artes.js" defer></script>
<script src="../_kit/kit.js" defer></script>
<script src="../_kit/propostas.js" defer></script>
<script src="../_kit/estudio-kit.js" defer></script>
<script src="../_kit/estudio.js" defer></script>
</head>
<body>
</body>
</html>
`;
}

/* Foto local (jpg/png na pasta da demo) → webp em 600 e 1200 px de largura, com srcset e tamanho fixo */
function otimizarFoto(pasta, f) {
  if (typeof f !== 'string' || /^https?:/.test(f) || !/\.(jpe?g|png)$/i.test(f)) return f;
  const dir = path.join(DEMOS, pasta), base = f.replace(/\.\w+$/, '');
  const out = require('child_process').execFileSync('python3', ['-c', `
import sys
from PIL import Image, ImageOps
d, f, b = sys.argv[1:4]
im = ImageOps.exif_transpose(Image.open(f"{d}/{f}")).convert('RGB')
for w in (600, 1200):
    r = im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    r.save(f"{d}/{b}-{w}.webp", 'WEBP', quality=78, method=4)
w = min(1200, im.width); print(w, round(im.height * w / im.width))`, dir, f, base]).toString().trim().split(' ');
  return { src: `${base}-1200.webp`, srcset: `${base}-600.webp 600w, ${base}-1200.webp 1200w`, w: +out[0], h: +out[1] };
}

function servidor() {
  const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
  const s = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(DEMOS, p.replace(/^\/demos\//, '/'));
    if (!f.startsWith(DEMOS) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': tipos[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok(s)));
}

/* Abre a página, deixa o kit montar e grava o HTML pronto: o conteúdo aparece mesmo sem JavaScript
   e o kit, no navegador, só liga o comportamento (body data-pronto="1"). */
async function preRenderizar(pg, porta, pasta) {
  await pg.emulateMedia({ reducedMotion: 'reduce' });      // grava a página parada: sem isso o quadro da animação vai junto e o HTML sai diferente a cada vez
  await pg.goto(`http://127.0.0.1:${porta}/demos/${pasta}/`, { waitUntil: 'networkidle' });
  const html = await pg.evaluate(() => {
    document.querySelectorAll('.in').forEach(e => e.classList.remove('in'));
    document.querySelectorAll('.rolou').forEach(e => e.classList.remove('rolou'));
    document.querySelectorAll('.on,.pronto').forEach(e => { if (!e.matches('.opc,.tri-passo')) e.classList.remove('on', 'pronto'); });
    document.querySelectorAll('.dias,.slots').forEach(e => { e.innerHTML = e.matches('.slots') ? '<p class="mut">Escolha o dia pra ver os horários.</p>' : ''; });
    document.body.dataset.pronto = '1';
    return '<!doctype html>\n' + document.documentElement.outerHTML;
  });
  fs.writeFileSync(path.join(DEMOS, pasta, 'index.html'), html.replace(/<html([^>]*) class="js"/, '<html$1'));
}

async function fotografar(pastas) {
  const { chromium } = require('playwright');
  const srv = await servidor();
  const porta = srv.address().port;
  const nav = await chromium.launch();
  const pg = await nav.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await pg.addInitScript(() => { window.SEM_ESTUDIO = true; });   // a página é gravada sem o painel; ele se monta no navegador
  for (const pasta of pastas) await preRenderizar(pg, porta, pasta);
  for (const pasta of SEM_OG ? [] : pastas) {
    await pg.goto(`http://127.0.0.1:${porta}/demos/${pasta}/`, { waitUntil: 'networkidle' });
    await pg.addStyleTag({ content: '.selo,.zap-flut{display:none!important}.r{opacity:1!important;transform:none!important;transition:none!important}*{animation:none!important}.hero{min-height:630px!important;padding:90px 0 40px!important}' });
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(300);
    await pg.screenshot({ path: path.join(DEMOS, pasta, 'og.jpg'), type: 'jpeg', quality: 82 });
    console.log(`ok  ${SITE}/demos/${pasta}/`);
  }
  await nav.close(); srv.close();
}

async function main() {
  const arg = process.argv.slice(2).find(a => a !== '--sem-og');
  if (!arg) { console.log('Uso: node ferramentas/nova-demo.cjs <lead.json> | --modelos | --tudo [--sem-og]'); process.exit(1); }
  const ler = f => JSON.parse(fs.readFileSync(f, 'utf8'));
  const modelos = () => ler(path.join(__dirname, 'modelos.json'));
  /* --tudo: só refaz demos que já existem no site (o _exemplo.json fica de fora) */
  const dosLeads = () => fs.readdirSync(path.join(__dirname, 'leads')).filter(f => /^[^_].*\.json$/.test(f)).map(f => ler(path.join(__dirname, 'leads', f)));
  const leads = arg === '--modelos' ? modelos() : arg === '--tudo' ? [...modelos(), ...dosLeads()] : [ler(arg)];
  for (const lead of leads) {
    if (!lead.pasta || !/^[a-z0-9-]+$/.test(lead.pasta)) throw new Error('"pasta" precisa ser minúsculas e hífens: ' + lead.pasta);
    if (!lead.nome || !lead.nicho) throw new Error('Faltou nome ou nicho em ' + lead.pasta);
    fs.mkdirSync(path.join(DEMOS, lead.pasta), { recursive: true });
    lead.fotos = (lead.fotos || []).map(f => otimizarFoto(lead.pasta, f));
    fs.writeFileSync(path.join(DEMOS, lead.pasta, 'index.html'), html(lead));
  }
  await fotografar(leads.map(l => l.pasta));
}
main().catch(e => { console.error(e.message); process.exit(1); });
