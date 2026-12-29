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

  /* ---------- barbearia: o poste girando ---------- */
  const poste = () => svg(320, 560, `
    <defs><clipPath id="ar-vidro"><rect x="78" y="108" width="164" height="344"/></clipPath>
      <linearGradient id="ar-cil"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".28" stop-color="#fff" stop-opacity=".38"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient></defs>
    <g clip-path="url(#ar-vidro)"><rect x="78" y="108" width="164" height="344" fill="#f6f1e8"/>
      <g class="sobe">${vezes(6, i => `<path class="f1" d="M78 ${40 + i * 120}l164-96v40l-164 96z"/><path class="f2" d="M78 ${100 + i * 120}l164-96v40l-164 96z"/>`)}</g>
      <rect x="78" y="108" width="164" height="344" fill="url(#ar-cil)"/></g>
    ${[['M62 88h196v24H62z', 'M78 62q0-10 10-10h144q10 0 10 10v26H78z', 'M112 52q4-34 48-34t48 34z'], ['M62 448h196v24H62z', 'M78 472h164v26q0 10-10 10H88q-10 0-10-10z', 'M112 508q4 34 48 34t48-34z']].map(p => p.map(d => `<path class="metal" d="${d}"/><path d="${d}" fill="url(#ar-cil)" opacity=".8"/>`).join('')).join('')}`);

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

  /* ---------- oficina: o quadro de ferramentas ---------- */
  const quadro = () => {
    const chave = (x, y, h, k, cls) => { const w = 15 * k, r = 27 * k, b = y + h;
      return `<g class="${cls}" style="transform-origin:${x}px ${y}px"><path fill-rule="evenodd" d="M${n1(x - w / 2)} ${n1(y + r * .86)}
        A${n1(r)} ${n1(r)} 0 0 1 ${n1(x - r * .62)} ${n1(y - r * .78)}L${n1(x - r * .42)} ${n1(y + r * .06)}L${n1(x)} ${n1(y + r * .3)}L${n1(x + r * .42)} ${n1(y + r * .06)}L${n1(x + r * .62)} ${n1(y - r * .78)}
        A${n1(r)} ${n1(r)} 0 0 1 ${n1(x + w / 2)} ${n1(y + r * .86)}L${n1(x + w / 2)} ${n1(b - r * .7)}A${n1(r * .84)} ${n1(r * .84)} 0 1 1 ${n1(x - w / 2)} ${n1(b - r * .7)}Z
        M${n1(x)} ${n1(b - r * .46)}l${n1(r * .4)} ${n1(r * .23)}v${n1(r * .46)}l${n1(-r * .4)} ${n1(r * .23)}l${n1(-r * .4)} ${n1(-r * .23)}v${n1(-r * .46)}z"/></g>`; };
    const pecas = [[70, 96, 340, 1.35], [158, 96, 296, 1.18], [238, 96, 252, 1.02], [310, 96, 210, .88], [372, 96, 172, .76]];
    return svg(440, 520, `<path class="fc borda" d="M16 1h408a15 15 0 0 1 15 15v488a15 15 0 0 1-15 15H16a15 15 0 0 1-15-15V16A15 15 0 0 1 16 1z"/>
      ${vezes(12, l => vezes(11, c => `<circle class="furo" cx="${30 + c * 38}" cy="${30 + l * 42}" r="2.6"/>`))}
      ${pecas.map(([x, y, h, k], i) => i === 2 ? chave(x, y, h, k, 'vaga') : chave(x + 5, y + 8, h, k, 'fs') + chave(x, y, h, k, 'metal chave c' + i)).join('')}
      <path class="f1" d="M214 392h196v84H214z"/><g class="sobre-acc"><path d="M232 412h84v8h-84zM232 430h144v6H232zM232 444h120v6H232z"/></g>`);
  };

  /* ---------- estética automotiva: água na pintura vitrificada ---------- */
  const gotas = () => {
    const r = sorte(29), g = [];
    for (let i = 0; i < 900 && g.length < 92; i++) { const t = r() < .16 ? 13 + r() * 12 : 3 + r() * 7, x = r() * 440, y = r() * 520; if (g.every(o => Math.hypot(o[0] - x, o[1] - y) > o[2] + t + 3)) g.push([x, y, t]); }
    const gota = ([x, y, t], c) => `<g class="${c || ''}"><ellipse cx="${n1(x)}" cy="${n1(y + t * .35)}" rx="${n1(t * .98)}" ry="${n1(t * 1.08)}" fill="#000" opacity=".28"/><ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(t)}" ry="${n1(t * 1.08)}" fill="url(#ar-gota)"/><ellipse cx="${n1(x - t * .3)}" cy="${n1(y - t * .42)}" rx="${n1(t * .26)}" ry="${n1(t * .17)}" fill="#fff" opacity=".95"/></g>`;
    return svg(440, 520, `<defs><clipPath id="ar-capo"><rect width="440" height="520" rx="26"/></clipPath>
        <linearGradient id="ar-pint" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" class="p1"/><stop offset=".45" class="p2"/><stop offset="1" class="p3"/></linearGradient>
        <linearGradient id="ar-gota" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".6" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".72"/></linearGradient>
        <linearGradient id="ar-luz"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      <g clip-path="url(#ar-capo)"><rect width="440" height="520" fill="url(#ar-pint)"/>
        <path d="M-10 330C120 250 300 210 460 220V-10H-10z" fill="#fff" opacity=".09"/><path d="M-10 332C120 252 300 212 460 222" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.5"/>
        <rect class="reflexo" x="-240" y="-40" width="170" height="620" fill="url(#ar-luz)"/>
        ${g.map(o => gota(o)).join('')}${[[86, 0, 11], [212, 0, 14], [351, 0, 10]].map((o, i) => gota(o, 'escorre e' + i)).join('')}</g>`);
  };

  /* ---------- academia: barra no suporte ---------- */
  const barra = () => {
    const anilhas = (x, s) => [[0, 210, 34, 'f1'], [38, 176, 30, 'escura'], [72, 132, 24, 'f1']].map(([d, h, w, c]) => `<rect class="${c}" x="${s > 0 ? x + d : x - d - w}" y="${190 - h / 2}" width="${w}" height="${h}" rx="7"/><rect x="${s > 0 ? x + d + 5 : x - d - w + 5}" y="${190 - h / 2 + 10}" width="4" height="${h - 20}" rx="2" fill="#fff" opacity=".26"/>`).join('');
    return svg(480, 500, `${[118, 338].map(x => `<rect class="aco" x="${x}" y="70" width="24" height="396" rx="4"/>${vezes(11, i => `<circle class="oco" cx="${x + 12}" cy="${96 + i * 32}" r="4.5"/>`)}<path class="aco2" d="M${x - 8} 212h40v16h-40z"/>`).join('')}
      <path class="aco" d="M118 70h244v20H118zM70 462h340v16H70z"/>
      <g class="barra-sobe"><rect class="barra-f" x="6" y="184" width="468" height="12" rx="6"/>${anilhas(98, -1)}${anilhas(382, 1)}</g>
      <path class="aco2" d="M96 408h288v12H96z"/>${[[142, 30], [208, 34], [280, 38]].map(([x, t]) => { const y = 408 - t * .86, hex = k => `M${x - t * k} ${n1(y)}l${n1(t * k / 2)} ${n1(-t * .86 * k)}h${n1(t * k)}l${n1(t * k / 2)} ${n1(t * .86 * k)}l${n1(-t * k / 2)} ${n1(t * .86 * k)}h${n1(-t * k)}z`; return `<path class="escura" d="${hex(1)}"/><path class="hexa" d="${hex(.62)}"/>`; }).join('')}`);
  };

  /* ---------- ótica: a tabela só fica nítida atrás da lente ---------- */
  const tabela = () => {
    const linhas = [['V E R', 118, 140], ['B E M', 88, 246], ['D E', 66, 328], ['N O V O', 44, 392], ['D O\u00a0\u00a0\u00a0S E U\u00a0\u00a0\u00a0J E I T O', 24, 436]];
    const texto = linhas.map(([t, s, y]) => `<text x="220" y="${y}" font-size="${s}">${t}</text>`).join('') + '<path d="M60 462h320" class="marca"/>';
    const lente = 'M0 26Q0 0 28 0h96q28 0 28 26v40q0 48-60 48H64Q0 114 0 66z';
    return svg(440, 520, `<defs><filter id="ar-borra" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
        <clipPath id="ar-lentes"><path class="mv" d="${lente}M192 26Q192 0 220 0h96q28 0 28 26v40q0 48-64 48h-28q-60 0-60-48z"/></clipPath></defs>
      <rect class="papel borda" x="1" y="1" width="438" height="518" rx="18"/><g class="letras" filter="url(#ar-borra)" opacity=".75">${texto}</g>
      <g clip-path="url(#ar-lentes)"><rect class="papel" width="440" height="520"/><g class="letras">${texto}</g></g>
      <g class="mv armacao"><path d="${lente}M192 26Q192 0 220 0h96q28 0 28 26v40q0 48-64 48h-28q-60 0-60-48z"/><path d="M152 34q20-16 40 0M0 22l-18-6M344 22l18-6"/><path d="M22 34l22-18M214 34l22-18" class="brilho"/></g>`);
  };
  function ligaTabela(el) {
    const m = el.querySelectorAll('.mv'); let x = 48, y = 175, ax = null, ay = null, ate = 0;
    const poe = () => m.forEach(e => e.setAttribute('transform', `translate(${n1(x)} ${n1(y)})`));
    poe(); if (calmo()) return;
    mouse(el, (px, py) => { if (px > -.15 && px < 1.15 && py > -.1 && py < 1.1) { ax = Math.min(84, Math.max(12, px * 440 - 172)); ay = Math.min(385, Math.max(20, py * 520 - 57)); ate = performance.now() / 1000 + 2.5; } });
    roda(el, t => { const livre = t > ate; x += ((livre ? 48 + Math.sin(t * .7) * 26 : ax) - x) * .07; y += ((livre ? 215 - Math.cos(t * .45) * 165 : ay) - y) * .07; poe(); });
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

  /* ---------- tatuagem: folha de desenhos sendo riscada ---------- */
  const flash = () => {
    const t = d => `<path pathLength="1" d="${d}"/>`;
    const adaga = ['M100 14l9 9-9 9-9-9zM94 32h12v44H94zM94 42h12M94 52h12M94 62h12', 'M62 78q38-10 76 0v12q-38-10-76 0zM62 84q-12-2-12 8M138 84q12-2 12 8', 'M86 88l14 146 14-146M100 92v122', 'M100 128q38 0 40 26t-40 24q-36 4-34 24t34 16'];
    const lua = ['M128 44a62 62 0 1 0 22 92 50 50 0 1 1-22-92z', 'M146 62v26M133 75h26M168 104v14M161 111h14M120 82v10M115 87h10', 'M72 66q-12 20-8 44M84 60q-16 26-10 58M60 82q-4 12-2 22', 'M100 172v44M76 166l-14 34M124 166l14 34M100 224l5 7-5 7-5-7z'];
    const ramo = ['M100 236C96 170 108 100 100 22', ...[[212, 1], [184, -1], [156, 1], [128, -1], [100, 1], [72, -1]].map(([y, s]) => `M101 ${y}q${14 * s}-38 ${50 * s}-42q${-4 * s} 36 ${-50 * s} 42q${20 * s}-18 ${38 * s}-34`), 'M100 22q-14-10 0-20q14 10 0 20z'];
    const olhoT = ['M24 124q76-72 152 0q-76 72-152 0z', 'M100 92a32 32 0 1 0 .1 0zM100 110a14 14 0 1 0 .1 0z', 'M100 74V34M66 82L48 48M134 82l18-34M40 96L18 74M160 96l22-22', 'M100 170v30M78 166l-8 22M122 166l8 22M100 208q-10 14 0 20q10-6 0-20z'];
    const q = [[adaga, 0, 0], [lua, 208, 0], [olhoT, 0, 262], [ramo, 208, 262]];
    return svg(440, 550, `<rect class="papel borda" x="1" y="1" width="438" height="548" rx="6"/><path class="risco" d="M220 26v498M26 275h388"/>
      ${q.map(([d, x, y], i) => `<g class="desenho" style="--i:${i}" transform="translate(${x + 14} ${y + 16})">${d.map(t).join('')}</g>`).join('')}`);
  };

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
    barbearia: { cls: 'poste', html: poste }, beleza: { cls: 'mechas', html: mechas }, oficina: { cls: 'quadro', html: quadro },
    'estetica-automotiva': { cls: 'gotas', html: gotas }, academia: { cls: 'barra-a', html: barra }, otica: { cls: 'tabela', html: tabela, liga: ligaTabela },
    clinica: { cls: 'pulso', html: pulso }, odonto: { cls: 'sorriso', html: sorriso }, veterinaria: { cls: 'bichos', html: bichos, liga: ligaBichos },
    petshop: { cls: 'bichos banho', html: banho, liga: ligaBichos }, autoescola: { cls: 'percurso', html: percurso }, tatuagem: { cls: 'flash', html: flash }, escola: { cls: 'teclado', html: teclado, liga: ligaTeclado }
  };
})();
