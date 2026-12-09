// Fluxo do site: inicialização -> globo com menu -> painéis.
(function () {
  const D = window.SH;
  const $ = id => document.getElementById(id);
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // relógio do HUD
  const tick = () => { $('clock').textContent = new Date().toLocaleTimeString('pt-BR'); };
  tick(); setInterval(tick, 1000);

  // ---------- 1. Inicialização ----------
  let online = false;
  body.classList.add('booting');

  function setPct(v) {
    $('pct').textContent = Math.round(v);
    $('prog').style.strokeDasharray = `${v} 100`;
  }

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const stamp = t => '[' + ((performance.now() - t) / 1000).toFixed(2).padStart(6, '0') + ']';

  async function boot() {
    const log = $('log');
    const total = D.boot.length;
    const t = performance.now();
    window.BootFX.start(total * 700);
    for (let i = 0; i < total && !online; i++) {
      const [msg, label] = D.boot[i];
      $('bstage').textContent = label;
      const line = document.createElement('div');
      log.append(line);
      if (log.children.length > 7) log.firstElementChild.remove();
      const text = stamp(t) + ' ' + msg;
      for (let c = 1; c <= text.length && !online; c += 2) {
        line.textContent = text.slice(0, c + 1);
        await sleep(12);
      }
      if (i < total - 1) { const ok = document.createElement('span'); ok.className = 'ok'; ok.textContent = '  [ok]'; line.append(ok); }
      // progresso anda até o próximo marco
      const from = (i / total) * 100, to = ((i + 1) / total) * 100;
      for (let s = 1; s <= 8 && !online; s++) { setPct(from + (to - from) * s / 8); await sleep(24); }
      await sleep(140);
    }
    if (!online) {
      body.classList.add('access');
      await sleep(reduce ? 0 : 900);
    }
    goOnline();
  }

  function goOnline() {
    if (online) return;
    online = true;
    setPct(100);
    body.classList.remove('booting');
    body.classList.add('online');
    $('status').textContent = 'sistema online';
    globe.start();
    window.HUD.start(globe);
    setTimeout(() => { $('boot').hidden = true; window.BootFX.stop(); route(); }, reduce ? 0 : 900);
  }

  $('skip').addEventListener('click', goOnline);
  document.addEventListener('keydown', e => { if (!online && (e.key === 'Escape' || e.key === 'Enter')) goOnline(); });

  // ---------- 2. Globo + menu ----------
  const globe = window.Globe($('globe'));
  const menu = $('menu'), links = $('links');

  menu.innerHTML = D.menu.map((m, i) =>
    `<button class="node${m.main ? ' main' : ''}" data-id="${m.id}" style="--i:${i}"><b>${m.label}</b><span>${m.sub}</span></button>`
  ).join('');

  // posiciona as opções em volta do globo e desenha as linhas de ligação
  function layout() {
    if (innerWidth <= 640) { links.innerHTML = ''; menu.querySelectorAll('.node').forEach(n => { n.style.left = n.style.top = ''; }); return; }
    const [cx, cy] = globe.center, R = globe.radius;
    const W = innerWidth, H = innerHeight;
    // com os painéis laterais visíveis (>= 1200px), as opções ficam entre eles e o globo
    const rx = W >= 1200 ? Math.min(R * 2.35, (W / 2 - 320) / .95) : Math.min(R * 2.35, W / 2 - 110);
    const ry = Math.min(R * 1.6, H / 2 - 90);
    const nodes = [...menu.querySelectorAll('.node')];
    let svg = '';
    nodes.forEach((n, i) => {
      // começa no topo e distribui no sentido horário
      const a = -Math.PI / 2 + i * (Math.PI * 2 / nodes.length);
      const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      n.style.left = x + 'px'; n.style.top = y + 'px';
      const gx = cx + Math.cos(a) * R * 1.05, gy = cy + Math.sin(a) * R * 1.05;
      svg += `<line x1="${gx}" y1="${gy}" x2="${x}" y2="${y}"/><circle cx="${gx}" cy="${gy}" r="3"/>`;
    });
    links.setAttribute('viewBox', `0 0 ${W} ${H}`);
    links.innerHTML = svg;
  }
  globe.onResize = layout;
  layout();

  // detalhes do módulo no painel lateral
  const nodeOf = e => { const b = e.target.closest('.node'); return b && D.menu.find(m => m.id === b.dataset.id); };
  menu.addEventListener('mouseover', e => { const m = nodeOf(e); if (m) window.HUD.focus(m); });
  menu.addEventListener('focusin', e => { const m = nodeOf(e); if (m) window.HUD.focus(m); });
  menu.addEventListener('mouseleave', () => window.HUD.focus(null));

  menu.addEventListener('click', e => {
    const b = e.target.closest('.node');
    if (b) location.hash = b.dataset.id;
  });

  // ---------- 3. Painéis (via #portfolio, #servicos...) ----------
  function openPanel(id) {
    const m = D.menu.find(x => x.id === id);
    if (!m) return closePanel();
    body.classList.add('panel-open');
    $('panel').setAttribute('aria-hidden', 'false');
    $('status').textContent = 'módulo: ' + m.label.toLowerCase();
    if (id === 'portfolio') window.Panel.open(m.label, D.projects, true);
    else window.Panel.open(m.label, D.sections[id] || [], false);
    setTimeout(() => $('back').focus(), 50);
  }
  function closePanel() {
    window.Panel.close();
    body.classList.remove('panel-open');
    $('panel').setAttribute('aria-hidden', 'true');
    $('status').textContent = 'sistema online';
  }
  function route() {
    if (!online) return;
    const id = location.hash.slice(1);
    id ? openPanel(id) : closePanel();
  }
  $('back').addEventListener('click', () => { location.hash = ''; });
  document.addEventListener('keydown', e => { if (online && e.key === 'Escape' && body.classList.contains('panel-open')) $('back').click(); });
  addEventListener('hashchange', route);

  boot();
})();
