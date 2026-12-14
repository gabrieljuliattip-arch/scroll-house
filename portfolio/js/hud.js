// Painéis de dados da tela inicial (em volta do globo).
window.HUD = (function () {
  const $ = id => document.getElementById(id);
  let running = false, t0 = 0, globe = null, timers = [];

  function sizeCanvas(c) {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return [ctx, w, h];
  }

  // telemetria: três linhas que correm da direita para a esquerda
  const series = [[], [], []];
  function wave(t) {
    const c = $('hwave'); if (!c.clientWidth) return;
    const [ctx, w, h] = sizeCanvas(c);
    const n = Math.floor(w / 3);
    series.forEach((s, k) => {
      const v = .5 + Math.sin(t * (.0011 + k * .0004) + k * 2) * .25 + (Math.random() - .5) * (.08 + k * .04);
      s.push(v); while (s.length > n) s.shift();
    });
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(79,216,255,.12)'; ctx.lineWidth = 1;
    for (let y = h / 4; y < h; y += h / 4) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ['#4fd8ff', 'rgba(255,179,71,.85)', 'rgba(160,235,255,.45)'].forEach((col, k) => {
      const s = series[k]; ctx.strokeStyle = col; ctx.lineWidth = k === 0 ? 1.6 : 1.1; ctx.beginPath();
      s.forEach((v, i) => { const x = w - (s.length - i) * 3, y = h - v * h; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke();
    });
  }

  // radar com alvos
  const blips = Array.from({ length: 7 }, (_, i) => ({ a: i * 2.4 + .3, r: .25 + ((i * 41) % 65) / 100 }));
  function radar(t) {
    const c = $('hradar'); if (!c.clientWidth) return;
    const [ctx, w, h] = sizeCanvas(c);
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 4, a = t * .002;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(79,216,255,.28)'; ctx.lineWidth = 1;
    [1, .66, .33].forEach(k => { ctx.beginPath(); ctx.arc(cx, cy, r * k, 0, Math.PI * 2); ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
    if (ctx.createConicGradient) {
      const g = ctx.createConicGradient(a - .9, cx, cy);
      g.addColorStop(0, 'rgba(79,216,255,0)'); g.addColorStop(.14, 'rgba(79,216,255,.4)'); g.addColorStop(.145, 'rgba(79,216,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
    blips.forEach(b => {
      const d = (((a - b.a) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      ctx.fillStyle = `rgba(255,179,71,${Math.max(.15, 1 - d / 3)})`;
      ctx.beginPath(); ctx.arc(cx + Math.cos(b.a) * b.r * r, cy + Math.sin(b.a) * b.r * r, 2.4, 0, Math.PI * 2); ctx.fill();
    });
  }

  function loop(t) {
    if (!running) return;
    if (document.body.classList.contains('panel-open')) { requestAnimationFrame(loop); return; }
    const el = (performance.now() - t0) / 1000;
    const hh = String(Math.floor(el / 3600)).padStart(2, '0'), mm = String(Math.floor(el / 60) % 60).padStart(2, '0'), ss = String(Math.floor(el) % 60).padStart(2, '0');
    $('hup').textContent = `${hh}:${mm}:${ss}`;
    if (globe) {
      $('hrot').textContent = ((globe.rotation * 180 / Math.PI) % 360).toFixed(1) + '°';
    }
    wave(t); radar(t);
    requestAnimationFrame(loop);
  }

  function stream() {
    const pre = $('hstream'), lines = [];
    const words = ['SYNC', 'RENDER', 'FETCH', 'CACHE', 'AUTH', 'PING', 'BUILD', 'DEPLOY'];
    const hx = n => Array.from({ length: n }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase()).join(' ');
    timers.push(setInterval(() => {
      if (document.body.classList.contains('panel-open')) return;
      const w = words[Math.floor(Math.random() * words.length)];
      lines.push(`${w.padEnd(6)} ${hx(5)}`);
      if (lines.length > 7) lines.shift();
      pre.textContent = lines.join('\n');
    }, 160));
    timers.push(setInterval(() => {
      $('hlat').textContent = (8 + Math.random() * 9).toFixed(0) + ' ms';
    }, 900));
  }

  // mostra detalhes do módulo em foco (mouse ou teclado em uma opção do menu)
  function focus(m) {
    const box = $('hfocus');
    if (!m) { box.classList.remove('on'); $('hfname').textContent = 'Nenhum'; $('hfinfo').textContent = 'Passe o mouse em um módulo para ver os detalhes.'; return; }
    box.classList.add('on');
    $('hfname').textContent = m.label;
    $('hfinfo').textContent = m.info || m.sub;
  }

  return {
    start(g) {
      if (running) return;
      running = true; t0 = performance.now(); globe = g;
      $('hmods').textContent = `${window.SH.menu.length}/${window.SH.menu.length}`;
      $('hproj').textContent = window.SH.projects.length;
      $('hpts').textContent = g.points;
      $('hedges').textContent = g.edges;
      focus(null); stream();
      requestAnimationFrame(loop);
    },
    focus
  };
})();
