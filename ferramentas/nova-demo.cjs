#!/usr/bin/env node
/* Scroll-House · gera uma prévia de site em demos/<pasta>/
   Uso:
     node ferramentas/nova-demo.cjs ferramentas/leads/<pasta>.json   (uma demo de lead)
     node ferramentas/nova-demo.cjs --modelos                          (refaz as vitrines de nicho)
   O JSON tem os campos do LEAD (ver site/demos/_kit/kit.js) + "pasta".
   Gera index.html (com título e prévia pro WhatsApp) e og.jpg (imagem do link). */
const fs = require('fs');
const path = require('path');
const http = require('http');

const RAIZ = path.resolve(__dirname, '..');
const DEMOS = path.join(RAIZ, 'site', 'demos');
const SITE = 'https://scroll-house.pages.dev';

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
<script>window.LEAD = ${JSON.stringify(dados, null, 2)};</script>
<script src="../_kit/icones.js"></script>
<script src="../_kit/nichos.js"></script>
</head>
<body>
<noscript><p style="padding:40px;font:18px system-ui">${esc(lead.nome)}. Ative o JavaScript para ver o site.</p></noscript>
<script src="../_kit/kit.js"></script>
</body>
</html>
`;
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

async function fotografar(pastas) {
  const { chromium } = require('playwright');
  const srv = await servidor();
  const porta = srv.address().port;
  const nav = await chromium.launch();
  const pg = await nav.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const pasta of pastas) {
    await pg.goto(`http://127.0.0.1:${porta}/demos/${pasta}/`, { waitUntil: 'networkidle' });
    await pg.addStyleTag({ content: '.previa,.zap-flut{display:none!important}.r{opacity:1!important;transform:none!important;transition:none!important}*{animation-play-state:paused!important}.hero{min-height:630px!important;padding:90px 0 40px!important}' });
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(300);
    await pg.screenshot({ path: path.join(DEMOS, pasta, 'og.jpg'), type: 'jpeg', quality: 82 });
    console.log(`ok  ${SITE}/demos/${pasta}/`);
  }
  await nav.close(); srv.close();
}

async function main() {
  const arg = process.argv[2];
  if (!arg) { console.log('Uso: node ferramentas/nova-demo.cjs <lead.json> | --modelos'); process.exit(1); }
  const leads = arg === '--modelos'
    ? JSON.parse(fs.readFileSync(path.join(__dirname, 'modelos.json'), 'utf8'))
    : [JSON.parse(fs.readFileSync(arg, 'utf8'))];
  for (const lead of leads) {
    if (!lead.pasta || !/^[a-z0-9-]+$/.test(lead.pasta)) throw new Error('"pasta" precisa ser minúsculas e hífens: ' + lead.pasta);
    if (!lead.nome || !lead.nicho) throw new Error('Faltou nome ou nicho em ' + lead.pasta);
    fs.mkdirSync(path.join(DEMOS, lead.pasta), { recursive: true });
    fs.writeFileSync(path.join(DEMOS, lead.pasta, 'index.html'), html(lead));
  }
  await fotografar(leads.map(l => l.pasta));
}
main().catch(e => { console.error(e.message); process.exit(1); });
