// Abertura holográfica rápida: monta o site em wireframe e se transforma nele.
// Aparece uma vez por visita (sessão). Para desligar, apague as linhas de intro no index.html.
(function () {
  const root = document.documentElement;
  if (!root.classList.contains('intro')) return;

  const mobile = innerWidth < 700;
  // formas do wireframe: [tipo, ...coordenadas]
  const desk = { vb: '0 0 1440 900', s: [
    ['l', 0, 74, 1440, 74], ['r', 122, 20, 165, 30], ['l', 727, 34, 788, 34], ['l', 807, 34, 866, 34], ['l', 884, 34, 988, 34], ['l', 1006, 34, 1052, 34], ['l', 1070, 34, 1126, 34], ['r', 1146, 12, 172, 46, 1],
    ['r', 215, 218, 460, 288], ['r', 229, 231, 433, 266], ['p', 'M188 510h470l-22 24H210z'], ['l', 229, 263, 662, 263], ['r', 240, 280, 70, 220],
    ['r', 337, 292, 57, 32, 1], ['r', 401, 332, 57, 70], ['r', 466, 292, 57, 32], ['r', 530, 370, 57, 32], ['r', 466, 448, 57, 32],
    ['r', 645, 355, 115, 225], ['r', 674, 438, 70, 32, 1],
    ['l', 217, 190, 366, 190], ['l', 618, 186, 676, 186], ['l', 139, 326, 139, 380], ['l', 690, 597, 781, 597],
    ['r', 857, 168, 400, 52, 1], ['r', 857, 230, 440, 52, 1], ['r', 857, 292, 458, 52, 1],
    ['l', 857, 377, 1306, 377], ['l', 857, 404, 1328, 404], ['l', 857, 431, 1314, 431], ['l', 857, 458, 1272, 458],
    ['l', 879, 505, 1204, 505], ['l', 879, 538, 1197, 538], ['l', 879, 572, 1257, 572],
    ['r', 857, 608, 171, 46, 1], ['r', 1040, 608, 140, 46],
    ['l', 0, 740, 1440, 740], ['r', 100, 826, 1036, 44, 1]
  ] };
  const mob = { vb: '0 0 390 844', s: [
    ['r', 20, 14, 165, 30], ['r', 20, 62, 170, 46, 1], ['l', 0, 122, 390, 122],
    ['r', 20, 168, 270, 40, 1], ['r', 20, 228, 290, 40, 1], ['r', 20, 288, 300, 40, 1],
    ['l', 20, 330, 366, 330], ['l', 20, 357, 370, 357], ['l', 20, 384, 360, 384], ['l', 20, 411, 362, 411], ['l', 20, 438, 176, 438],
    ['l', 42, 499, 362, 499], ['l', 42, 533, 360, 533], ['l', 42, 567, 316, 567],
    ['r', 20, 628, 170, 46, 1], ['r', 204, 628, 138, 46]
  ] };
  const L = mobile ? mob : desk;

  const shapes = L.s.map((f, i) => {
    const d = `style="--d:${i}"`, fill = f[5] ? ' class="f"' : '';
    if (f[0] === 'l') return `<line x1="${f[1]}" y1="${f[2]}" x2="${f[3]}" y2="${f[4]}" pathLength="1" ${d}/>`;
    if (f[0] === 'r') return `<rect x="${f[1]}" y="${f[2]}" width="${f[3]}" height="${f[4]}" rx="4" pathLength="1" ${d}${fill}/>`;
    return `<path d="${f[1]}" pathLength="1" ${d}/>`;
  }).join('');

  const lines = ['compilando site comercial', 'carregando portfólio (7 projetos)', 'conectando canal de WhatsApp', 'site pronto'];
  const box = document.createElement('div');
  box.id = 'intro';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `
    <svg class="iw" viewBox="${L.vb}" preserveAspectRatio="xMidYMid meet">${shapes}</svg>
    <div class="ihud">
      <div class="itop"><span>SCROLL-HOUSE <em>// montando sistema</em></span><span><b id="ipct">0</b>%</span></div>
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
    setTimeout(() => { box.remove(); root.classList.remove('intro', 'intro-ready'); }, 800);
  }
  box.querySelector('.iskip').addEventListener('click', finish);
  addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Enter') finish(); }, { once: true });

  // porcentagem
  const t0 = performance.now(), DUR = 2200;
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
    const ln = `[${(i * .55).toFixed(2)}] ${txt}${i < lines.length - 1 ? '  [ok]' : ''}\n`;
    log.textContent = mobile ? ln : log.textContent + ln;
  }, i * 550)));

  requestAnimationFrame(() => box.classList.add('go'));
  timers.push(setTimeout(finish, 2400));
  try { sessionStorage.setItem('sh-intro', '1'); } catch (e) {}
})();
