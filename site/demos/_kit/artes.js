/* Scroll House · a ilustração da abertura de cada nicho (aparece quando o negócio não mandou foto).
   ARTES[nicho] = { cls, html(), liga(el) }   liga = o que mexe com o mouse ou com o toque (opcional).
   Tudo é desenhado com as variáveis da página (--acc, --acc2, --ink, --card...), então acompanha a cor escolhida no painel.
   Classes de preenchimento em kit.css: .f1 cor da marca · .f2 segunda cor · .fi tinta · .fc cartão · .fl linha · .fs sombra suave */
(function () {
  const svg = (w, h, dentro, extra) => `<svg viewBox="0 0 ${w} ${h}" ${extra || ''}>${dentro}</svg>`;
  const vezes = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const n1 = v => Math.round(v * 10) / 10;
  /* sorteio fixo: a página gravada pelo gerador sai sempre igual */
  const sorte = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* quadro a quadro só enquanto a arte está na tela */
  function roda(el, passo) {
    let vivo = false, id = 0;
    const q = t => { passo(t / 1000); if (vivo) id = requestAnimationFrame(q); };
    new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v === vivo) return; vivo = v; cancelAnimationFrame(id); if (v) id = requestAnimationFrame(q); }).observe(el);
  }
  const mouse = (el, f) => addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); if (r.width) f((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, e); }, { passive: true });

  /* ---------- cenas 3D prontas em camadas (ferramentas/arte-*.py) ----------
     cam = uma camada, menor no celular · .tinta = máscara das partes pintadas, que recebe a cor da marca e muda na hora com o painel */
  const cam = (nicho, n, w, h) => `<picture><source media="(max-width:900px)" srcset="../_kit/${nicho}/${n}-p.webp"><img src="../_kit/${nicho}/${n}.webp" width="${w}" height="${h}" alt="" decoding="async"></picture>`;

  /* ---------- barbearia: o poste girando; preto com globo aceso no fundo escuro, cromado no claro ---------- */
  const poste = () => {
    /* listras em hélice vistas de frente: x = R·sen(a), y sobe com a volta; subir a imagem é o mesmo que girar o poste */
    const M = { e: 430, d: 574, topo: 340, base: 678, curva: 16 }, T = 168, xc = (M.e + M.d) / 2, R = (M.d - M.e) / 2 + 1, H = 190;
    const lado = (y, vai) => vezes(13, i => { const a = (vai ? i : 12 - i) / 12 * Math.PI - Math.PI / 2; return `L${n1(xc + R * Math.sin(a))} ${n1(y - H * a / Math.PI + M.curva * Math.cos(a))}`; }).slice(1);
    const faixa = (c, y, e) => `<path class="${c}" d="M${lado(y, 1)}L${lado(y + e, 0)}z"/>`;
    return `<div class="gin cena-b"><i class="halo"></i><i class="foto cb-base"></i><i class="tinta t-cena"></i><div class="giro">${svg(1100, 1144, `<g class="sobe">${vezes(6, i => faixa('f1', M.topo - 130 + i * T, 46) + faixa('f2', M.topo - 130 + T / 2 + i * T, 46))}</g>`)}</div><i class="foto cb-ref"></i></div>`;
  };

  /* ---------- salão: mechas de cabelo ---------- */
  const mechas = () => {
    const r = sorte(11);
    return svg(420, 540, `<defs><clipPath id="ar-arco"><path d="M0 210a210 210 0 0 1 420 0v330H0z"/></clipPath>
        <linearGradient id="ar-seda" x1="0" y1="0" x2=".12" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".2" stop-color="#fff" stop-opacity=".34"/><stop offset=".38" stop-color="#000" stop-opacity=".2"/><stop offset=".62" stop-color="#fff" stop-opacity=".4"/><stop offset=".82" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>
      <g clip-path="url(#ar-arco)"><path class="fundo" d="M0 0h420v540H0z"/>
      ${vezes(116, i => { const x = -110 + i * 5.3, o = (r() - .5) * 7, m = Math.round(50 + 44 * Math.sin(i * .17) + (r() - .5) * 34);
        return `<path class="fio" style="--m:${Math.max(0, Math.min(100, m))}%;--d:${n1(-i * .035)}s" stroke-width="${n1(2 + r() * 4.6)}" d="M${n1(x + 40)} -20C${n1(x + 130 + o)} 100 ${n1(x - 50 + o)} 190 ${n1(x + 40 + o)} 300S${n1(x + 20 - o)} 450 ${n1(x + 90 + o * 2)} 570"/>`; })}
      <path fill="url(#ar-seda)" class="seda" d="M0 0h420v540H0z"/></g>`);
  };

  /* ---------- oficina: painel de ferramentas; as chaves balançam no pino quando o mouse passa e o manômetro responde ---------- */
  const PINOS = [20.05, 35.96, 50.12, 62.18, 72.58], CORTES = [11, 29.5, 44.5, 57, 68.3, 80];      /* em % da largura: centro de cada pino e divisas entre as chaves */
  const quadro = () => `<div class="gin cena-f">${cam('oficina', 'painel', 1100, 1298)}<i class="tinta t-ofi"></i>
      ${PINOS.map((x, i) => { const e = CORTES[i], l = CORTES[i + 1] - e; return `<i class="chave" style="left:${e}%;width:${n1(l)}%;background-size:${n1(1e4 / l)}% 156.25%;background-position:${n1(e / (100 - l) * 100)}% 33.33%;transform-origin:${n1((x - e) / l * 100)}% 6.1%"></i>`; }).join('')}<i class="ponteiro"></i></div>`;
  function ligaQuadro(el) {
    const g = el.querySelector('.gin'), ch = [...g.querySelectorAll('.chave')], pt = g.querySelector('.ponteiro'), P = ch.map((_, i) => ({ a: 0, v: 0, w: 5.2 + i * .75 }));
    let ux = null, ut = 0, t0 = 0, prox = 1.5, bar = 2.3, alvo = 2.3;
    if (calmo()) return;
    const bate = (i, f) => { P[i].v += Math.max(-60, Math.min(60, f)); };
    mouse(g, (px, py) => { const t = performance.now(); if (ux !== null && t - ut < 120 && py > .1 && py < .75) PINOS.forEach((x, i) => { if ((ux * 100 - x) * (px * 100 - x) <= 0 && ux !== px) bate(i, (ux - px) / Math.max(8, t - ut) * 9000); }); ux = px; ut = t; });
    g.addEventListener('pointerdown', e => { const r = g.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height; if (y > .56 && x > 60) { alvo = 6.8; return; } const i = CORTES.findIndex((c, k) => x >= c && x < CORTES[k + 1]); if (i >= 0) bate(i, 55); });
    roda(g, t => { const d = Math.min(.034, t - t0 || .016); t0 = t;
      if (t > prox) { bate(Math.random() * 5 | 0, Math.random() < .5 ? 14 : -14); prox = t + 2.2 + Math.random() * 2; }
      P.forEach((p, i) => { p.v += (-p.w * p.w * p.a - 1.1 * p.v) * d; p.a = Math.max(-9, Math.min(9, p.a + p.v * d)); ch[i].style.transform = `rotate(${p.a.toFixed(2)}deg)`; });
      alvo += (2.3 - alvo) * d * .9; bar += (alvo + Math.sin(t * 2.1) * .12 - bar) * d * 7; pt.style.transform = `rotate(${(-135 + bar * 33.75).toFixed(1)}deg)`; });
  }

  /* ---------- estética automotiva: água na pintura vitrificada ---------- */
  const gotas = () => `<div class="gin cena-e">${cam('estetica', 'carro', 1100, 1240)}<i class="tinta t-car"></i><i class="luz-e"></i><i class="gota-e"></i><i class="gota-e g2"></i><i class="gota-e g3"></i></div>`;
  function ligaGotas(el) {
    const g = el.querySelector('.gin'); let x = -30, ax = 0, ate = 0;      /* a faixa de luz acompanha o mouse; sozinha, passeia pela lataria */
    if (calmo()) return;
    mouse(g, (px, py) => { if (px > -.15 && px < 1.15 && py > -.1 && py < 1.1) { ax = px * 100; ate = performance.now() / 1000 + 2.5; } });
    roda(g, t => { x += ((t > ate ? 50 - Math.cos(t * .55) * 90 : ax) - x) * .06; g.style.setProperty('--x', x.toFixed(2)); });
  }

  /* ---------- academia: a barra sobe no suporte ---------- */
  const barra = () => { const c = n => cam('academia', n, 1100, 1116);
    return `<div class="gin">${c('suporte')}<i class="tinta t-sup"></i><div class="barra-sobe">${c('barra')}<i class="tinta t-bar"></i></div>${c('gancho')}</div>`; };

  /* ---------- ótica: a tabela só fica nítida atrás da lente; os óculos seguem o mouse ---------- */
  const tabela = () => {
    const linhas = [['V E R', 118, 140], ['B E M', 88, 246], ['D E', 66, 328], ['N O V O', 44, 392], ['D O\u00a0\u00a0\u00a0S E U\u00a0\u00a0\u00a0J E I T O', 24, 436]];
    const letras = svg(440, 519, linhas.map(([t, s, y]) => `<text x="220" y="${y}" font-size="${s}">${t}</text>`).join('') + '<path d="M60 462h320" class="marca"/>');
    return `<div class="gin cena-o">${cam('otica', 'mesa', 1100, 1232)}<div class="quadro-l borrado">${letras}</div>
      <div class="oculos"><i class="o-sombra"></i><div class="o-lente"><div class="volta"><div class="quadro-l papel-l">${letras}</div></div></div>${cam('otica', 'oculos', 640, 333)}<i class="tinta t-ocu"></i></div></div>`;
  };
  function ligaTabela(el) {
    const g = el.querySelector('.gin'); let x = 23, y = 24, ax = 0, ay = 0, ate = 0;      /* em % da largura da cena */
    if (calmo()) return;
    mouse(g, (px, py) => { if (px > -.15 && px < 1.15 && py > -.1 && py < 1.1) { ax = Math.min(38, Math.max(13, px * 100 - 24.4)); ay = Math.min(54, Math.max(5, py * 112 - 14.5)); ate = performance.now() / 1000 + 2.5; } });
    roda(g, t => { const livre = t > ate; x += ((livre ? 25.6 + Math.sin(t * .7) * 5 : ax) - x) * .07; y += ((livre ? 30 - Math.cos(t * .45) * 22 : ay) - y) * .07; g.style.setProperty('--x', x.toFixed(2)); g.style.setProperty('--y', y.toFixed(2)); });
  }

  /* ---------- clínica: o pulso atravessando a cruz ---------- */
  const pulso = () => { const cruz = 'M170 60h140a24 24 0 0 1 24 24v116h116a24 24 0 0 1 24 24v120a24 24 0 0 1-24 24H334v116a24 24 0 0 1-24 24H170a24 24 0 0 1-24-24V368H30a24 24 0 0 1-24-24V224a24 24 0 0 1 24-24h116V84a24 24 0 0 1 24-24z', o = 'M-20 290h118l18-34 22 34h42l20-104 34 190 28-132 18 46h38l22-28 20 28h140';
    return svg(480, 570, `<defs><clipPath id="ar-cruz"><path d="${cruz}"/></clipPath></defs><path class="cruz2" transform="translate(16 18)" d="${cruz}"/><path class="f1" d="${cruz}"/><path class="onda fora" d="${o}"/><g clip-path="url(#ar-cruz)"><path class="onda leve" d="${o}"/><path class="onda dentro" pathLength="100" d="${o}"/></g>`); };

  /* ---------- odonto: o sorriso clareando ---------- */
  const sorriso = () => {
    const boca = 'M26 62Q130 96 240 96T454 62Q408 268 240 268T26 62z';
    const dentes = [[14, 62], [76, 56], [132, 52], [184, 56], [240, 56], [296, 52], [348, 56], [404, 62]].map(([x, w], i) => { const h = [70, 112, 134, 150][Math.min(i, 7 - i)], y = 56;
      return `<path d="M${x} ${y}h${w}v${h - 22}q0 22-${w / 2} 22t-${w / 2}-22z"/>`; }).join('');
    const faisca = [[398, 26, 24], [444, 6, 12], [70, 24, 14]].map(([x, y, t], i) => `<path class="faisca k${i}" style="transform-origin:${x}px ${y}px" d="M${x} ${y - t}q${n1(t * .16)} ${n1(t * .84)} ${t} ${t}q${n1(-t * .84)} ${n1(t * .16)} ${-t} ${t}q${n1(-t * .16)} ${n1(-t * .84)} ${-t} ${-t}q${n1(t * .84)} ${n1(-t * .16)} ${t} ${-t}z"/>`).join('');
    return svg(480, 300, `<defs><clipPath id="ar-boca"><path d="${boca}"/></clipPath><clipPath id="ar-claro"><path class="limpa" d="M-640 -20h620l60 340h-620z"/></clipPath>
        <linearGradient id="ar-esm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>
      <path class="labio" d="${boca}"/><g clip-path="url(#ar-boca)"><path class="dentro-boca" d="M0 0h480v300H0z"/><path class="lingua" d="M120 290q120-70 240 0z"/><g class="dente">${dentes}</g><g class="dente claro" clip-path="url(#ar-claro)">${dentes}</g><path fill="url(#ar-esm)" d="M0 60h480v160H0z"/></g>${faisca}`);
  };

  /* ---------- bichos: piscam e olham pro mouse ---------- */
  const olho = (x, y, r) => `<g class="olho" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="#1b1512"/><circle class="pupila" cx="${x + r * .25}" cy="${y - r * .35}" r="${n1(r * .34)}" fill="#fff"/></g>`;
  const cachorro = (x, y) => `<g transform="translate(${x} ${y})" class="bicho"><path class="pelo" d="M30 250V120C30 48 70 12 120 12s90 36 90 108v130z"/><path class="pelo-e" d="M52 40C18 22-14 52-12 104c1 36 16 62 34 60 20-2 26-40 34-76zM188 40c34-18 66 12 64 64-1 36-16 62-34 60-20-2-26-40-34-76z"/>
    <path class="pelo-c" d="M120 14c14 24 16 52 14 74 34 6 50 32 50 58 0 30-28 48-64 48s-64-18-64-48c0-26 16-52 50-58-2-22 0-50 14-74z"/>${olho(82, 92, 11)}${olho(158, 92, 11)}<path d="M98 118q22-12 44 0q-2 22-22 24q-20-2-22-24z" fill="#1b1512"/><path class="lingua" d="M106 158h28v16a14 14 0 0 1-28 0z"/><path class="traco" d="M120 142v14M120 156q-14 14-28 2M120 156q14 14 28 2"/></g>`;
  const gato = (x, y) => `<g transform="translate(${x} ${y})" class="bicho b2"><path class="gato" d="M14 220V96C14 82 16 30 22 6c1-6 6-7 10-3l38 34q22-6 44 0l38-34c4-4 9-3 10 3 6 24 8 76 8 90v124z"/><path class="gato-o" d="M32 24l24 22q-14 6-22 20zM152 24l-24 22q14 6 22 20zM92 38l-7 26h14zM70 42l-3 18h8zM114 42l3 18h-8z"/>${olho(60, 96, 10)}${olho(124, 96, 10)}<path class="lingua" d="M84 116h16l-8 9z"/><path class="traco" d="M92 125q-8 12-18 4M92 125q8 12 18 4M44 116l-34-6M44 124l-34 5M140 116l34-6M140 124l34 5"/></g>`;
  const bichos = () => svg(480, 400, `<path class="f1 suave" d="M40 400V170A170 170 0 0 1 210 0h60a170 170 0 0 1 170 170v230z"/>${gato(262, 116)}${cachorro(34, 66)}<path class="fc borda" d="M4 300h472a3 3 0 0 1 3 3v94H1v-94a3 3 0 0 1 3-3z"/><path class="f1" d="M222 326h36v16h16v28h-16v16h-36v-16h-16v-28h16z"/>
    <g class="pelo pata"><rect x="70" y="282" width="48" height="36" rx="18"/><rect x="186" y="282" width="48" height="36" rx="18"/></g><g class="gato pata"><rect x="300" y="286" width="40" height="30" rx="15"/><rect x="374" y="286" width="40" height="30" rx="15"/></g>`);
  const banho = () => { const r = sorte(7), bolha = (x, y, t, c, e) => `<g class="${c}" ${e || ''}><circle cx="${x}" cy="${y}" r="${t}" class="bolha"/><path d="M${n1(x - t * .55)} ${n1(y - t * .2)}a${n1(t * .6)} ${n1(t * .6)} 0 0 1 ${n1(t * .45)} ${n1(-t * .42)}" class="bolha-b"/></g>`;
    return svg(480, 460, `${cachorro(120, 60)}<g class="espuma">${[[196, 74, 24], [232, 56, 30], [270, 66, 26], [300, 84, 17]].map(([x, y, t]) => `<circle cx="${x}" cy="${y}" r="${t}"/>`).join('')}</g>
      <path class="f1" d="M34 282h412c0 92-28 140-96 140H130c-68 0-96-48-96-140z"/><path d="M58 306c6 58 24 92 66 94" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="9" stroke-linecap="round"/><path class="f2" d="M116 418h40l-10 30h-30zM324 418h40v30h-30z"/>
      <g class="espuma">${vezes(15, i => `<circle cx="${36 + i * 29}" cy="${n1(272 + (r() - .5) * 22)}" r="${n1(19 + r() * 13)}"/>`)}</g><rect class="f1" x="16" y="284" width="448" height="22" rx="11"/>
      ${[[60, 180, 17], [420, 150, 22], [398, 236, 11], [92, 92, 11], [438, 60, 12]].map(([x, y, t], i) => bolha(x, y, t, 'voa', `style="--d:${-i * 1.3}s"`)).join('')}`); };
  function ligaBichos(el) {
    if (calmo()) return; const p = [...el.querySelectorAll('.pupila')];
    mouse(el, (x, y) => { const a = Math.atan2(y - .4, x - .5), k = Math.min(1, Math.hypot(x - .5, y - .4)) * 5; p.forEach(o => { o.style.transform = `translate(${n1(Math.cos(a) * k - 1.5)}px,${n1(Math.sin(a) * k + 1.5)}px)`; }); });
  }

  /* ---------- autoescola: o carro no percurso ---------- */
  const CAMINHO = 'M110 590C110 470 90 420 200 380S370 330 350 230S130 210 130 110S250 20 260-90';
  const percurso = () => svg(440, 520, `<defs><clipPath id="ar-mapa"><rect width="440" height="520" rx="26"/></clipPath></defs><g clip-path="url(#ar-mapa)"><rect class="terreno" width="440" height="520"/>
      ${[[40, 60, 26], [330, 80, 34], [400, 130, 22], [230, 300, 28], [50, 330, 34], [300, 460, 30], [380, 410, 22], [250, 150, 18]].map(([x, y, t]) => `<g><circle class="copa-s" cx="${x + 5}" cy="${y + 7}" r="${t}"/><circle class="copa" cx="${x}" cy="${y}" r="${t}"/><circle class="copa2" cx="${x - t * .2}" cy="${y - t * .2}" r="${n1(t * .58)}"/></g>`).join('')}
      <path class="via v1" d="${CAMINHO}"/><path class="via v2" d="${CAMINHO}"/><path class="via v3" d="${CAMINHO}"/>
      <g class="carrinho" style="offset-path:path('${CAMINHO}')"><rect x="-33" y="-15" width="68" height="36" rx="11" fill="#000" opacity=".28"/><rect class="f1" x="-34" y="-18" width="68" height="36" rx="11"/><path d="M8-14q10 14 0 28l-9-3v-22zM-24-12q-4 12 0 24l8-3v-18z" fill="#101820"/><rect x="-13" y="-8" width="11" height="16" rx="2" fill="#fff"/><path d="M31-14v7M31 7v7" stroke="#ffe9a8" stroke-width="4" stroke-linecap="round"/></g>
      ${[[58, 226], [372, 312]].map(([x, y], i) => i ? `<path d="M${x} ${y}v52" class="haste"/><path class="f2" d="M${x} ${y - 32}l32 32-32 32-32-32z"/><path d="M${x - 6} ${y + 14}v-18q0-8 8-8h6m-6-7 8 7-8 7" fill="none" stroke="#101820" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M${x} ${y}v58" class="haste"/><path fill="#d92d2d" stroke="#fff" stroke-width="3" d="M${x - 13} ${y - 32}h26l19 19v26l-19 19h-26l-19-19v-26z"/><text x="${x}" y="${y + 6}" fill="#fff" font-size="17" font-weight="700" text-anchor="middle" font-family="Inter,sans-serif">PARE</text>`).join('')}</g>`);

  /* ---------- tatuagem: a máquina cobre o decalque com tinta; com o mouse, o visitante pega a máquina e desenha ---------- */
  /* papel de 160 × 226 (mm). Traço = [classe, d]: '' contorno · 'fino' · 'cor' cor da marca · 'pt' pontilhismo. O preenchimento branco esconde o que está atrás (o papel multiplica) */
  const TATUS = () => {
    const f = n1, P = p => `${f(p[0])} ${f(p[1])}`;
    const curva = (p, fecha) => { const n = p.length, g = k => fecha ? p[(k + n) % n] : p[Math.max(0, Math.min(n - 1, k))]; let s = 'M' + P(p[0]);
      for (let i = 0; i < (fecha ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); s += `C${P([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${P([c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6])} ${P(c)}`; } return s + (fecha ? 'z' : ''); };
    const reta = (...p) => 'M' + p.map(P).join('L'), bola = (x, y, r) => `M${f(x + r)} ${f(y)}a${r} ${r} 0 1 1 0-.1z`;
    const pontos = l => l.map(p => `M${P(p)}h0`).join('');
    const gira = (x, y, a, k = 1) => ([u, v]) => [x + k * (u * Math.cos(a) - v * Math.sin(a)), y + k * (u * Math.sin(a) + v * Math.cos(a))];

    const folha = (x, y, a, k) => { const g = gira(x, y, a, k), r = sorte(7 + Math.round(x)), t = [['', curva([[0, 0], [8, -7], [19, -9], [30, -5], [40, 1], [29, 7], [17, 9], [7, 6]].map(g), 1)], ['fino', curva([[0, 0], [14, -.6], [27, .6], [36, 1]].map(g))]];
      t.push(['fino', [8, 14, 20, 26].map(u => reta(g([u, -.4]), g([u + 5, -5.6 + u * .06])) + reta(g([u, -.2]), g([u + 5, 5.4 - u * .06]))).join('')]); t.push(['pt', pontos(vezesL(34, () => { const u = 3 + r() ** 1.5 * 28; return g([u, r() * 5 * (1 - u / 44)]); }))]); return t; };
    const vezesL = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
    const rosa = (cx, cy, k) => { const r = sorte(23), t = [];
      [[33, 6, .1, 1], [24.5, 5, .55, 1], [17, 5, .1, 1.05], [10.5, 4, .5, 1.1]].forEach(([R, n, o, w], q) => {
        const pt = [];
        for (let i = 0; i < n; i++) { const a = o + i / n * Math.PI * 2, l = Math.PI / n * 1.22 * w, z = R * (.95 + r() * .1), g = (e, m) => [cx + k * m * z * Math.cos(a + e * l), cy + k * m * z * Math.sin(a + e * l)];
          t.push([q === 1 || q === 3 ? 'cor cheia' : '', curva([g(-.55, .35), g(-.98, .72), g(-.72, .97), g(-.25, 1.02), g(.06, .96), g(.4, 1.03), g(.82, .95), g(1, .7), g(.55, .35)], 1)]);
          t.push(['fino', curva([g(-.8, .78), g(-.52, .89), g(-.1, .9), g(.1, .87), g(.42, .91), g(.7, .85), g(.84, .72)])]);
          for (let j = 0; j < 26 - q * 5; j++) pt.push(g((r() - .5) * 1.5, .62 + (r() ** 1.8) * .26)); }
        t.push(['pt', pontos(pt)]); });
      t.push(['', curva(vezesL(17, i => { const a = i * .72, m = 5.6 * k * (1 - i / 18); return [cx + m * Math.cos(a), cy + m * Math.sin(a)]; }))]); return t; };

    /* rosa e adaga */
    const X = 80, m = l => l.concat(l.slice().reverse().map(([x, y]) => [-x, y])).map(([x, y]) => [X + x, y]);
    const adaga = [['', reta(...m([[7, 128], [6.4, 176], [0, 202]])) + 'z'], ['fino', reta([X, 130], [X, 194])], ['pt', pontos((r => vezesL(90, () => [X + 1 + r() ** 1.4 * 4.4, 130 + r() * 52]))(sorte(5)))],
      ['', curva(m([[4.6, 34], [5.6, 44], [4.6, 54], [4.8, 63]]), 1)], ['cor', [38, 43, 48, 53, 58].map(y => reta([X - 5, y + 2.4], [X + 5, y - 1.4])).join('')], ['cor cheia', bola(X, 28, 5.4)], ['fino', bola(X, 28, 2.6)],
      ['', curva([[-27, 62], [-22, 66], [-10, 64.6], [0, 65.4], [10, 64.6], [22, 66], [27, 62], [26, 70], [13, 72], [0, 73.4], [-13, 72], [-26, 70]].map(([x, y]) => [X + x, y]), 1)], ['fino', bola(X, 69, 2)], ['', bola(X - 28.6, 63.4, 2.9)], ['', bola(X + 28.6, 63.4, 2.9)]];
    const d1 = [...adaga, ...folha(62, 126, 2.62, 1.02), ...folha(98, 126, .5, 1.02), ...folha(58, 92, 3.55, .86), ...folha(102, 92, -.42, .86), ...rosa(X, 106, .98)];

    /* mariposa */
    const lado = (l, s) => l.map(([x, y]) => [X + s * x, y + 14]), dois = (c, l, z) => [1, -1].map(s => [c, curva(lado(l, s), z)]), r2 = sorte(41);
    const d2 = [...dois('', [[6, 96], [20, 100], [40, 102], [50, 112], [52, 126], [45, 139], [39, 156], [33, 146], [25, 134], [14, 122], [7, 110]], 1), ...dois('fino', [[44, 110], [46, 124], [38, 138], [28, 128], [18, 116]]),
      ...[1, -1].map(s => ['pt', pontos(vezesL(110, () => { const u = r2(), v = r2() ** 1.6; return lado([[8 + u * 30 * (1 - v * .3), 101 + u * 8 + v * 24 * u]], s)[0]; }))]), ...[1, -1].map(s => ['cor cheia', bola(X + s * 34, 131, 5)]),
      ...dois('', [[5, 82], [18, 66], [38, 52], [58, 46], [66, 49], [62, 62], [59, 78], [52, 93], [40, 101], [22, 102], [6, 97]], 1), ...dois('fino', [[59, 52], [55, 66], [51, 80], [44, 91], [30, 96]]), ...dois('fino', [[52, 53], [48, 66], [44, 78], [36, 88], [24, 92]]),
      ...[1, -1].map(s => ['fino', [[40, 56], [47, 68], [43, 82], [30, 91]].map(p => curva(lado([[6, 88], [20, 82 + (p[1] - 82) * .3], p], s))).join('')]),
      ...[1, -1].flatMap(s => [['pt', pontos(vezesL(150, () => { const u = r2() ** 1.5, v = r2(); return lado([[7 + u * 38, 86 - u * 22 + v * (8 + u * 22)]], s)[0]; }))], ['cor cheia', bola(X + s * 35, 86, 7.4)], ['', bola(X + s * 35, 86, 3.6)], ['pt', pontos(vezesL(26, i => { const a = i / 26 * 6.283; return [X + s * 35 + 9.8 * Math.cos(a), 86 + 9.8 * Math.sin(a)]; }))]]),
      ['', curva([[0, 72], [5, 75], [6, 83], [7.4, 92], [6.6, 102], [7, 114], [4.6, 128], [0, 138], [-4.6, 128], [-7, 114], [-6.6, 102], [-7.4, 92], [-6, 83], [-5, 75]].map(([x, y]) => [X + x, y + 14]), 1)],
      ['cor', [103, 109, 115, 121, 127].map(y => curva(lado([[-6.2 + (y - 103) * .09, y], [0, y + 2.6], [6.2 - (y - 103) * .09, y]], 1))).join('')], ['fino', vezesL(11, i => reta([X - 6 + i * 1.2, 104 + Math.abs(i - 5) * -.5], [X - 7 + i * 1.4, 110 - Math.abs(i - 5) * .8])).join('')],
      ...dois('', [[2, 73], [8, 62], [18, 53], [29, 50]]), ...[1, -1].map(s => ['fino', vezesL(9, i => { const u = i / 8, x = 6 + u * 21, y = 65 - u * 15 + u * u * 1.5; return curva(lado([[x, y], [x + 2.4, y - 4.6 + u]], s)) + curva(lado([[x, y], [x + 4, y + 2.6]], s)); }).join('')]),
      ['', 'M85.8 32.4a11 11 0 1 0 0 18.8 12.6 12.6 0 0 1 0-18.8z'], ['pt', pontos(vezesL(40, () => { const a = 1.9 + r2() * 2.5, q = 8 + r2() * 2.4; return [80 + q * Math.cos(a), 41.8 + q * Math.sin(a)]; }))],
      ['fino', reta([X, 160], [X, 178]) + reta([X - 9, 164], [X - 9, 172]) + reta([X + 9, 164], [X + 9, 172])], ['cor cheia', `M${X} 180l5 8-5 9-5-9z`], ['', bola(X - 9, 175, 1.8)], ['', bola(X + 9, 175, 1.8)]];

    /* serpente */
    const eixo = [[40, 186], [56, 197], [84, 199], [108, 188], [110, 169], [90, 158], [64, 150], [48, 134], [56, 114], [82, 106], [106, 94], [108, 72], [90, 60], [74, 60]], C = [];
    for (let i = 0; i < eixo.length - 1; i++) for (let j = 0; j < 14; j++) { const g = k => eixo[Math.max(0, Math.min(eixo.length - 1, k))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], u = j / 14; C.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3))); }
    const N = C.length, larg = i => { const u = i / (N - 1); return Math.min(1, u * 3.2) ** .8 * 9.4 * (u > .82 ? 1 - (u - .82) * 1.9 : 1) + .2; };
    const no = (i, e) => { const a = C[Math.max(0, Math.floor(i) - 1)], b = C[Math.min(N - 1, Math.floor(i) + 1)], c = C[Math.min(N - 1, Math.floor(i))], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = larg(i) * e; return [c[0] - (b[1] - a[1]) / l * w, c[1] + (b[0] - a[0]) / l * w]; };
    const passo = vezesL(Math.floor(N / 7) + 1, i => Math.min(N - 1, i * 7)), corpo = curva([...passo.map(i => no(i, 1)), ...passo.slice().reverse().map(i => no(i, -1))], 1), r3 = sorte(77), cab = gira(75, 60, Math.PI - .1, .92);
    const flor = (x, y, k, a) => [...vezesL(5, i => ['', curva([[2, 0], [7, -4.6], [12, -3.4], [12.6, 0], [12, 3.4], [7, 4.6]].map(gira(x, y, a + i * 1.2566, k)), 1)]), ['fino', vezesL(5, i => { const g = gira(x, y, a + i * 1.2566, k); return reta(g([3, 0]), g([8, 0])); }).join('')], ['cor cheia', bola(x, y, f(2.9 * k))]];
    const d3 = [...folha(124, 132, -1.0, .62), ...folha(121, 138, .55, .56), ...flor(118, 136, 1.12, .3), ...folha(33, 100, 3.5, .56), ...folha(36, 92, -2.0, .6), ...flor(37, 104, 1.15, 0), ...flor(56, 173, .74, .5),
      ['', corpo], ['fino', curva(passo.slice(2).map(i => no(i, .42)))], ['fino', vezesL(56, i => { const k = 12 + i * 3; return k < N - 4 ? curva([no(k, .42), no(k + .9, .74), no(k, .97)]) : ''; }).join('')],
      ['cor cheia', vezesL(19, i => { const k = 24 + i * 8; return k < N - 12 ? reta(no(k - 3, -.3), no(k, -.86), no(k + 3, -.3), no(k, .24)) + 'z' : ''; }).join('')], ['pt', pontos(vezesL(330, () => no(8 + r3() * (N - 12), -.96 + r3() ** 2 * .6)))],
      ['', curva([[-3, -6.4], [5, -9.6], [14, -9], [23, -5], [28, -.6], [27, 3], [20, 6.6], [11, 8.8], [3, 8.4], [-3, 6.4]].map(cab), 1)], ['fino', curva([[27.4, 1.6], [20, 2.4], [12, 4.8], [6, 4.4]].map(cab))], ['cor cheia', curva([[11, -4.6], [15, -5.4], [18.4, -3], [15, -1.8]].map(cab), 1)], ['fino', reta(...[[14.6, -5], [15.2, -2]].map(cab)) + reta(...[[24.4, -2.2], [25.2, -1.6]].map(cab))],
      ['pt', pontos(vezesL(46, () => cab([-1 + r3() * 13, -8 + r3() ** 1.6 * 7])))], ['cor', curva([[28, 1], [34, 2.6], [38, .4], [43, 2]].map(cab)) + curva([[38, .4], [42, -3.4]].map(cab))],
      ['fino', [[126, 60], [30, 150], [132, 104], [56, 38], [104, 40]].map(([x, y]) => reta([x, y - 3.4], [x, y + 3.4]) + reta([x - 3.4, y], [x + 3.4, y])).join('')]];
    return [d1, d2, d3];
  };
  const MESA = [3.9049, -0.1348, 0.1296, 3.5056, 102.0003, 173.4018], PONTA = [382.3, 648.4];      /* papel (mm) → cena de 1100 × 1144, e onde a agulha está no render (medidas.json) */
  const trilha = d => d.map(([c, p]) => `<path class="${c}" d="${p}"/>`).join('');
  const flash = () => `<div class="gin cena-t">${cam('tatuagem', 'mesa', 1100, 1144)}<i class="tinta t-mes"></i>
      ${svg(1100, 1144, `<g transform="matrix(${MESA})"><g class="tatu">${trilha(TATUS()[0])}</g><path class="livre"/><text class="dica" x="80" y="219"><tspan class="d-mouse">segure o clique e desenhe</tspan><tspan class="d-dedo">toque para trocar o desenho</tspan></text></g>`)}
      <div class="maq">${cam('tatuagem', 'maquina', 1100, 1144)}<i class="tinta t-maq"></i></div></div>`;
  function ligaFlash(el) {
    const g = el.querySelector('.gin'), tatu = g.querySelector('.tatu'), livre = g.querySelector('.livre'), maq = g.querySelector('.maq'), T = TATUS(), [a, b, c, d, e, f] = MESA, det = a * d - b * c, FIM = [152, 176];
    const poe = (x, y, alto) => { maq.style.transform = `translate3d(${((a * x + c * y + e - PONTA[0]) / 11).toFixed(3)}%,${((b * x + d * y + f - PONTA[1]) / 11.44 - alto).toFixed(3)}%,0)`; };
    poe(...FIM, 0); if (calmo()) return;
    const decalque = tatu.cloneNode(); decalque.setAttribute('class', 'decalque'); tatu.after(decalque);
    let n = 0, L = [], i = 0, s = 0, fase = 'risca', t0 = 0, ate = 0, x = FIM[0], y = FIM[1], de = null, m = null, preso = false, risco = '', np = 0, tu = 0;
    /* comeca: quanto do desenho já vem pronto */
    function comeca(k, pronto) {
      n = k; tatu.innerHTML = decalque.innerHTML = trilha(T[k]); tatu.style.opacity = decalque.style.opacity = ''; livre.setAttribute('d', risco = ''); np = 0;
      L = [...tatu.children].map(p => { const pt = p.classList.contains('pt'), q = pt ? p.getAttribute('d').slice(1, -2).split('h0M').map(v => v.split(' ').map(Number)) : 0, l = pt ? 34 : p.getTotalLength(); return { p, pt: q, l }; });
      i = Math.floor(L.length * pronto); s = 0; L.forEach((o, j) => { (j >= i ? o.p : decalque.children[j]).style.visibility = 'hidden'; }); fase = 'pula'; de = null;
    }
    const onde = () => { const o = L[i]; if (!o.pt) { const p = o.p.getPointAtLength(Math.min(s, o.l)); return [p.x, p.y]; } const q = o.pt[Math.min(o.pt.length - 1, Math.floor(s / o.l * 14) * Math.floor(o.pt.length / 14))]; return q; };
    const mostra = o => { const r = Math.min(1, s / o.l); o.p.style.visibility = ''; if (o.pt) o.p.setAttribute('d', o.pt.slice(0, Math.max(1, Math.ceil(r * o.pt.length))).map(p => `M${p[0]} ${p[1]}h0`).join('')); else { o.p.style.strokeDasharray = r < 1 ? `${s} ${o.l + 9}` : ''; o.p.classList.toggle('indo', r < 1); } };
    const noPapel = ev => { const r = g.getBoundingClientRect(), X = (ev.clientX - r.left) / r.width * 1100 - e, Y = (ev.clientY - r.top) / r.height * 1144 - f; return [(d * X - c * Y) / det, (a * Y - b * X) / det]; };
    const dentro = p => p[0] > 1 && p[0] < 159 && p[1] > 1 && p[1] < 225;
    addEventListener('pointermove', ev => { if (ev.pointerType !== 'mouse') return; const p = noPapel(ev);
      if (dentro(p)) { m = p; ate = performance.now() + (preso ? 6e4 : 900); if (preso && np < 5000) { np++; livre.setAttribute('d', risco += 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1)); } } else if (!preso) ate = 0; }, { passive: true });
    g.addEventListener('pointerdown', ev => { const p = noPapel(ev); if (!dentro(p)) return;
      if (ev.pointerType === 'mouse') { if (ev.button) return; ev.preventDefault(); preso = true; m = p; ate = performance.now() + 6e4; livre.setAttribute('d', risco += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}h0`); } });
    addEventListener('pointerup', () => { if (preso) { preso = false; ate = performance.now() + 2500; } });
    g.addEventListener('click', ev => { if (ev.pointerType !== 'mouse' && fase !== 'some' && dentro(noPapel(ev))) { fase = 'some'; t0 = performance.now() / 1000; } });
    comeca(0, .62);
    roda(g, t => { const dt = Math.min(.034, t - tu || .016); tu = t; let alto = 0, treme = 0;
      if (performance.now() < ate && m) { const k = preso ? 1 : 1 - Math.exp(-dt * 16); x += (m[0] - x) * k; y += (m[1] - y) * k; alto = preso ? 0 : 1; treme = preso ? 1 : 0; de = null; if (fase === 'risca') fase = 'pula'; }
      else if (fase === 'pula') { if (!de) { const q = onde(); de = [x, y, q[0], q[1], t, .14 + Math.hypot(q[0] - x, q[1] - y) / 420]; } const u = Math.min(1, (t - de[4]) / de[5]), k = u * u * (3 - 2 * u); x = de[0] + (de[2] - de[0]) * k; y = de[1] + (de[3] - de[1]) * k; alto = Math.sin(u * Math.PI) * 1.2; if (u >= 1) { fase = 'risca'; de = null; } }
      else if (fase === 'risca') { const o = L[i]; s += dt * (o.pt ? 48 : 118); mostra(o); [x, y] = onde(); treme = 1; if (s >= o.l) { s = 0; decalque.children[i].style.visibility = 'hidden'; if (++i >= L.length) { fase = 'volta'; t0 = t; decalque.style.opacity = 0; } else fase = 'pula'; } }
      else if (fase === 'volta') { const k = 1 - Math.exp(-dt * 4); x += (FIM[0] - x) * k; y += (FIM[1] - y) * k; if (t - t0 > 5.5) { fase = 'some'; t0 = t; } }
      else if (fase === 'some') { const k = 1 - Math.exp(-dt * 6); x += (FIM[0] - x) * k; y += (FIM[1] - y) * k; tatu.style.opacity = decalque.style.opacity = 0; if (t - t0 > .7) comeca((n + 1) % T.length, 0); }
      poe(x + (treme ? Math.sin(t * 190) * .22 : 0), y, alto); });
  }

  /* ---------- escola: teclado que toca ---------- */
  const NOTAS = [262, 294, 330, 349, 392, 440, 494], PRETAS = [277, 311, 0, 370, 415, 466];
  const teclado = () => svg(480, 440, `<g class="ondas">${vezes(31, i => `<rect x="${n1(8 + i * 15.2)}" y="20" width="7" height="92" rx="3.5" style="--h:${n1(.16 + Math.abs(Math.sin(i * .55) * Math.cos(i * .21)) * .84)};--d:${n1(-i * .17)}s"/>`)}</g>
      <path class="corpo" d="M12 136h456a12 12 0 0 1 12 12v280a12 12 0 0 1-12 12H12a12 12 0 0 1-12-12V148a12 12 0 0 1 12-12z"/><path class="f1" d="M14 160h452v7H14z"/>
      ${vezes(7, i => `<g class="tecla" data-n="${NOTAS[i]}"><path class="branca" d="M${14 + i * 64.6} 167h62.4v243a10 10 0 0 1-10 10h-42.400a10 10 0 0 1-10-10z"/></g>`)}
      ${PRETAS.map((n, i) => n ? `<g class="tecla" data-n="${n}"><path class="preta" d="M${n1(58.500 + i * 64.6)} 167h38v146a7 7 0 0 1-7 7h-24a7 7 0 0 1-7-7z"/><path d="M${n1(64.500 + i * 64.6)} 171h5v128h-5z" fill="#fff" opacity=".16"/></g>` : '').join('')}`);
  function ligaTeclado(el) {
    const t = [...el.querySelectorAll('.tecla')]; let som = null, toque = 0;
    const aperta = g => { g.classList.add('on'); setTimeout(() => g.classList.remove('on'), 260); };
    const toca = f => { som = som || new (window.AudioContext || window.webkitAudioContext)(); if (som.state === 'suspended') som.resume(); const a = som.currentTime;
      [[1, .22], [2, .07], [3, .03]].forEach(([k, v]) => { const o = som.createOscillator(), g = som.createGain(); o.type = 'triangle'; o.frequency.value = f * k; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .008); g.gain.exponentialRampToValueAtTime(.0001, a + 1.3 / k); o.connect(g).connect(som.destination); o.start(a); o.stop(a + 1.4); }); };
    el.addEventListener('pointerdown', e => { const g = e.target.closest('.tecla'); if (!g) return; toque = Date.now(); aperta(g); try { toca(+g.dataset.n); } catch (_) {} });
    if (calmo()) return; const M = [0, 2, 4, 2, 5, 4, 1, 3]; let i = 0;
    setInterval(() => { if (document.hidden || Date.now() - toque < 4000 || !el.offsetParent) return; aperta(t[M[i++ % M.length]]); }, 620);
  }

  window.ARTES = {
    barbearia: { cls: 'poste', html: poste }, beleza: { cls: 'mechas', html: mechas }, oficina: { cls: 'quadro', html: quadro, liga: ligaQuadro },
    'estetica-automotiva': { cls: 'gotas', html: gotas, liga: ligaGotas }, academia: { cls: 'barra-a', html: barra }, otica: { cls: 'tabela', html: tabela, liga: ligaTabela },
    clinica: { cls: 'pulso', html: pulso }, odonto: { cls: 'sorriso', html: sorriso }, veterinaria: { cls: 'bichos', html: bichos, liga: ligaBichos },
    petshop: { cls: 'bichos banho', html: banho, liga: ligaBichos }, autoescola: { cls: 'percurso', html: percurso }, tatuagem: { cls: 'flash', html: flash, liga: ligaFlash }, escola: { cls: 'teclado', html: teclado, liga: ligaTeclado }
  };
})();
