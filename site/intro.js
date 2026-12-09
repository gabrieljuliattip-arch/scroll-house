// Abertura holográfica rápida: desenha o próprio site em wireframe e se transforma nele.
// O wireframe é lido da página: todo elemento com data-wf vira um contorno (data-wf="t" vira linhas de texto).
// Aparece uma vez por visita (sessão). Para desligar, apague as linhas de intro no index.html.
(function () {
  const root = document.documentElement;
  if (!root.classList.contains('intro')) return;

  const W = innerWidth, H = innerHeight, mobile = W < 700;
  const shapes = [];
  document.querySelectorAll('[data-wf]').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > H || r.width < 4) return;
    if (el.dataset.wf === 't') {
      const cs = getComputedStyle(el);
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
      const n = Math.max(1, Math.round(r.height / lh));
      for (let i = 0; i < n; i++) {
        const y = r.top + lh * (i + .62);
        const w = i === n - 1 && n > 1 ? r.width * .55 : r.width * (.86 + ((i * 37) % 13) / 100);
        shapes.push(`<line x1="${r.left}" y1="${y}" x2="${r.left + Math.min(w, r.width)}" y2="${y}"/>`);
      }
    } else if (el.tagName === 'FIGURE') {
      const cx = r.left + r.width / 2, rad = r.width * .5;
      shapes.push(`<circle cx="${cx}" cy="${r.top + rad * 1.05}" r="${rad}"/>`);
      shapes.push(`<rect x="${r.left + r.width * .22}" y="${r.top + r.height * .08}" width="${r.width * .56}" height="${r.height * .88}" rx="40" class="f"/>`);
    } else if (el.tagName === 'HEADER') {
      shapes.push(`<line x1="0" y1="${r.bottom}" x2="${W}" y2="${r.bottom}"/>`);
    } else {
      const rad = Math.min(r.height / 2, 999);
      shapes.push(`<rect x="${r.left}" y="${r.top}" width="${r.width}" height="${r.height}" rx="${rad}" class="f"/>`);
    }
  });
  const svg = shapes.map((s, i) => s.replace(/^<(\w+)/, `<$1 pathLength="1" style="--d:${i}"`)).join('');

  const lines = ['carregando layout', 'carregando portfólio (6 projetos)', 'conectando WhatsApp', 'site pronto'];
  const box = document.createElement('div');
  box.id = 'intro';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `
    <svg class="iw" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${svg}</svg>
    <div class="ihud">
      <div class="itop"><span>SCROLL-HOUSE <em>// montando</em></span><span><b id="ipct">0</b>%</span></div>
      <i class="ibar"><b id="ibar"></b></i>
      <pre class="ilog" id="ilog"></pre>
    </div>
    <button class="iskip" type="button">Pular</button>
    <i class="iscan"></i>`;
  document.body.prepend(box);
  root.classList.add('intro-ready');

  const timers = [];
  let ended = false;
  function finish() {
    if (ended) return; ended = true;
    timers.forEach(clearTimeout);
    box.classList.add('out');
    root.classList.remove('intro', 'intro-ready');
    setTimeout(() => box.remove(), 800);
  }
  box.querySelector('.iskip').addEventListener('click', finish);
  addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Enter') finish(); }, { once: true });

  // porcentagem
  const t0 = performance.now(), DUR = 1900;
  (function tick(t) {
    if (ended) return;
    const k = Math.min(1, (t - t0) / DUR);
    document.getElementById('ipct').textContent = Math.round(k * 100);
    document.getElementById('ibar').style.width = k * 100 + '%';
    if (k < 1) requestAnimationFrame(tick);
  })(t0);

  // log
  const log = document.getElementById('ilog');
  lines.forEach((txt, i) => timers.push(setTimeout(() => {
    const ln = `[${(i * .5).toFixed(2)}] ${txt}${i < lines.length - 1 ? '  [ok]' : ''}\n`;
    log.textContent = mobile ? ln : log.textContent + ln;
  }, i * 480)));

  requestAnimationFrame(() => box.classList.add('go'));
  timers.push(setTimeout(finish, 2100));
  try { sessionStorage.setItem('sh-intro', '1'); } catch (e) {}
})();
