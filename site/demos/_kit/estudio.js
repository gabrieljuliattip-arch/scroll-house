/* Scroll House · Estúdio: personalização ao vivo dos sites de exemplo
   Barra fixa + painel (cores, textos, proposta) + prévia em celular/tablet/computador, tudo na mesma página.
   Cada site registra um adaptador antes deste arquivo:

   window.ESTUDIO_SITE = {
     id, nome,                      // nome entra na mensagem do WhatsApp
     modo: 'escuro' | 'claro',      // fundo original
     cores: { acc, bg },            // cores originais (amostra + base das neutras)
     fontes: { h, b },              // nomes das fontes originais (só pro cartão "Original")
     nomeEditavel: true,            // mostra o campo "Nome do seu negócio"
     propostas: [{ id, nome, desc }],  // a primeira é a original
     ajustar: ['.titulo'],          // títulos que encolhem (--fit) se a fonte nova não couber
     aplicarCores(p), aplicarFonte(f), aplicarForma(raio), aplicarProposta(id), aplicarNome(txt)
   }                                // null/'original' = volta pro site como ele nasceu
   Eventos em window: 'estudio:muda' (detail = estado) e 'estudio:pausa' (detail = true/false, pra cenas 3D). */
(function () {
  const S = window.ESTUDIO_SITE;
  if (!S || window.SEM_ESTUDIO || window.ESTUDIO) return;
  const Q = new URLSearchParams(location.search);
  const QUADRO = Q.has('quadro') && window.parent !== window;   // esta página está dentro da moldura do celular
  const ZAP = '5511994200693';
  const raiz = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const estreito = matchMedia('(max-width: 760px)');

  /* ================= cor: OKLCH, contraste e paleta completa a partir de um tom ================= */
  const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
  const gam = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const lum = h => { const [r, g, b] = rgb(h).map(lin); return .2126 * r + .7152 * g + .0722 * b; };
  const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  function paraOklch(hex) {
    const [r, g, b] = rgb(hex).map(lin);
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    const A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
    return { l: .2104542553 * l + .793617785 * m - .0040720468 * s, c: Math.hypot(A, B), h: Math.atan2(B, A) };
  }
  function deOklch(L, C, H) {
    for (let c = C; ; c -= .008) {                       // reduz a saturação até caber na tela
      const a = Math.max(c, 0) * Math.cos(H), b = Math.max(c, 0) * Math.sin(H);
      const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
      const v = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
      if (c <= 0 || v.every(x => x > -.002 && x < 1.002)) return '#' + v.map(x => Math.round(gam(Math.min(1, Math.max(0, x))) * 255).toString(16).padStart(2, '0')).join('');
    }
  }
  /* clareia/escurece o tom até dar leitura (contraste mínimo) sobre o fundo */
  function legivel(hex, fundo, min) {
    const k = paraOklch(hex), passo = lum(fundo) < .2 ? .012 : -.012; let out = hex;
    for (let L = k.l; L > .1 && L < .98 && contraste(out, fundo) < min; L += passo) out = deOklch(L, k.c, k.h);
    return out;
  }
  function paleta(tom, modo, tom2, base) {
    const k = paraOklch(tom), cinza = k.c < .03, h = base != null ? base : k.h, n = cinza ? .15 : 1;
    const t = (L, C) => deOklch(L, C * n, h);
    const p = modo === 'claro'
      ? { bg: t(.985, .006), bg2: t(.957, .013), card: '#ffffff', line: t(.9, .016), ink: t(.23, .03), mut: t(.48, .028) }
      : { bg: t(.155, .014), bg2: t(.185, .017), card: t(.215, .02), line: t(.31, .024), ink: t(.955, .009), mut: t(.755, .02) };
    p.modo = modo;
    p.acc = legivel(tom, modo === 'claro' ? p.bg2 : p.card, 4.6);
    p.acc2 = legivel(tom2 || deOklch(Math.min(.8, k.l + .08), k.c * .9, k.h + .9), p.bg, 3);
    p.sobre = modo === 'claro' ? '#ffffff' : p.bg;       // texto em cima da cor principal
    p.tom = tom;                                         // a cor pura que a pessoa escolheu (cenas 3D)
    return p;
  }

  const CORES = [
    { id: 'original', nome: 'Original' },
    { id: 'azul', nome: 'Azul royal', acc: '#2563eb', acc2: '#38bdf8' },
    { id: 'esmeralda', nome: 'Esmeralda', acc: '#0f9f6e', acc2: '#a3d977' },
    { id: 'dourado', nome: 'Dourado', acc: '#c8963e', acc2: '#9a4a2c' },
    { id: 'vinho', nome: 'Vinho', acc: '#b3214a', acc2: '#e0a458' },
    { id: 'terracota', nome: 'Terracota', acc: '#d2572b', acc2: '#e9b872' },
    { id: 'violeta', nome: 'Violeta', acc: '#7c3aed', acc2: '#f472b6' },
    { id: 'rosa', nome: 'Rosa', acc: '#db3b83', acc2: '#fb9a5b' },
    { id: 'petroleo', nome: 'Petróleo', acc: '#0e7c86', acc2: '#e8b04b' },
    { id: 'grafite', nome: 'Grafite', acc: '#6b7280', acc2: '#9ca3af' }
  ];
  /* w: peso do título · esc: compensa fontes que parecem menores/maiores · up: caixa alta de fábrica */
  const FONTES = [
    { id: 'original', nome: 'Original' },
    { id: 'moderna', nome: 'Moderna', h: 'Sora', b: 'Inter', w: 600, esc: .92, ls: '-.03em', g: 'Sora:wght@600&family=Inter:wght@400;500;600' },
    { id: 'elegante', nome: 'Elegante', h: 'Cormorant Garamond', b: 'Jost', w: 600, esc: 1.12, ls: '-.02em', g: 'Cormorant+Garamond:ital,wght@0,600;1,600&family=Jost:wght@400;500;600' },
    { id: 'editorial', nome: 'Editorial', h: 'Instrument Serif', b: 'Instrument Sans', w: 400, esc: 1.12, ls: '-.02em', g: 'Instrument+Serif:ital@0;1&family=Instrument+Sans:wght@400;500;600' },
    { id: 'impacto', nome: 'Impacto', h: 'Anton', b: 'Inter', w: 400, esc: .98, ls: '0em', up: true, g: 'Anton&family=Inter:wght@400;500;600' },
    { id: 'amigavel', nome: 'Amigável', h: 'Baloo 2', b: 'Nunito', w: 700, esc: 1, ls: '-.02em', g: 'Baloo+2:wght@700&family=Nunito:wght@400;500;600' },
    { id: 'tecnica', nome: 'Técnica', h: 'Space Grotesk', b: 'IBM Plex Sans', w: 600, esc: .96, ls: '-.035em', g: 'Space+Grotesk:wght@600&family=IBM+Plex+Sans:wght@400;500;600' },
    { id: 'manuscrita', nome: 'Manuscrita', h: 'Permanent Marker', b: 'Barlow', w: 400, esc: .88, ls: '-.01em', g: 'Permanent+Marker&family=Barlow:wght@400;500;600' }
  ];
  const FORMAS = [{ id: 'original', nome: 'Original' }, { id: 'reto', nome: 'Reto', r: 0 }, { id: 'suave', nome: 'Suave', r: 10 }, { id: 'redondo', nome: 'Redondo', r: 26 }];
  const TAMANHOS = [{ id: 'm', nome: 'Normal', k: 1 }, { id: 'p', nome: 'Menor', k: .82 }, { id: 'g', nome: 'Maior', k: 1.16 }];
  const PROPS = S.propostas || [];
  const TELAS = { celular: [390, 844], tablet: [820, 1180], computador: [1280, 800] };

  /* ================= estado ================= */
  const PADRAO = { cor: 'original', modo: S.modo, fonte: 'original', tam: 'm', caixa: 'auto', forma: 'original', prop: PROPS[0] ? PROPS[0].id : 'original', nome: '' };
  const CAMPOS = ['cor', 'modo', 'fonte', 'tam', 'caixa', 'forma', 'prop'];
  const acha = (lista, id) => lista.find(x => x.id === id);
  const valido = {
    cor: v => acha(CORES, v) || /^#[0-9a-f]{6}$/.test(v), modo: v => v === 'claro' || v === 'escuro', fonte: v => acha(FONTES, v), tam: v => acha(TAMANHOS, v),
    caixa: v => v === 'auto' || v === 'alta' || v === 'normal', forma: v => acha(FORMAS, v), prop: v => acha(PROPS, v)
  };
  const limpaNome = t => String(t || '').replace(/[\u0000-\u001f<>]/g, '').slice(0, 32);
  function limpa(e) {
    const r = Object.assign({}, PADRAO);
    if (e) { CAMPOS.forEach(c => { if (typeof e[c] === 'string' && valido[c](e[c])) r[c] = e[c]; }); if (S.nomeEditavel) r.nome = limpaNome(e.nome); }
    return r;
  }
  const codigo = e => CAMPOS.map(c => e[c].replace('#', 'x')).join('-');
  function decodifica(v) {
    const p = String(v).split('-'), e = {};
    CAMPOS.forEach((c, i) => { if (p[i]) e[c] = c === 'cor' ? p[i].replace(/^x(?=[0-9a-f]{6}$)/, '#') : p[i]; });
    return e;
  }
  const mudou = e => CAMPOS.some(c => e[c] !== PADRAO[c]) || !!e.nome;
  const CHAVE = 'sh-estudio:' + S.id;
  let E = limpa(null);
  try {
    if (Q.get('v')) E = limpa(Object.assign(decodifica(Q.get('v')), { nome: Q.get('n') }));
    else if (!QUADRO) E = limpa(JSON.parse(sessionStorage.getItem(CHAVE)));
  } catch (_) { E = limpa(null); }
  const link = e => location.origin + location.pathname + (mudou(e) ? `?v=${encodeURIComponent(codigo(e))}${e.nome ? '&n=' + encodeURIComponent(e.nome) : ''}` : '');

  function coresDe(e) {
    if (e.cor === 'original' && e.modo === S.modo) return null;
    if (e.cor === 'original') return paleta(S.cores.acc, e.modo, null, paraOklch(S.cores.bg).c > .004 ? paraOklch(S.cores.bg).h : null);
    const c = acha(CORES, e.cor) || { acc: e.cor };
    return paleta(c.acc, e.modo, c.acc2);
  }

  /* ================= aplicar na página ================= */
  const pedidas = new Set();
  function pedeFonte(f) {
    if (!f.g || pedidas.has(f.id)) return;
    pedidas.add(f.id);
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${f.g}&display=swap`;
    l.dataset.estudio = f.id; document.head.appendChild(l);
  }
  /* espera o CSS e os arquivos da fonte, com limite, pra trocar sem piscar */
  function fontePronta(f) {
    if (!f.g) return Promise.resolve();
    pedeFonte(f);
    const l = document.head.querySelector(`link[data-estudio="${f.id}"]`);
    const css = l.sheet ? Promise.resolve() : new Promise(ok => { l.addEventListener('load', ok, { once: true }); l.addEventListener('error', ok, { once: true }); });
    const tudo = css.then(() => Promise.all([document.fonts.load(`${f.w} 40px "${f.h}"`), document.fonts.load(`400 16px "${f.b}"`)])).catch(() => {});
    return Promise.race([tudo, new Promise(ok => setTimeout(ok, 1800))]);
  }

  function ajusta() {
    (S.ajustar || []).forEach(s => document.querySelectorAll(s).forEach(el => {
      el.style.removeProperty('--fit');
      const cs = getComputedStyle(el), util = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const filhos = [...el.querySelectorAll('*')].filter(x => getComputedStyle(x).display === 'inline-block');
      const fila = cs.display === 'flex' && cs.flexDirection === 'row';
      /* offsetWidth ignora o transform das animações de rolagem; sem filhos, vale a palavra mais longa */
      const largura = fila ? [...el.children].reduce((t, x) => t + x.offsetWidth, 0) + (parseFloat(cs.columnGap) || 0) * (el.children.length - 1)
        : filhos.length ? Math.max(...filhos.map(x => x.offsetWidth)) : el.scrollWidth;
      if (util > 0 && largura > util + 1) el.style.setProperty('--fit', Math.max(.3, util / largura * .985).toFixed(3));
    }));
  }

  const HOOK = { cores: null, fonte: null, forma: null, prop: null, nome: null };
  /* só chama o adaptador do que mudou de verdade */
  function pinta(e) {
    const cor = coresDe(e), f = acha(FONTES, e.fonte), fo = acha(FORMAS, e.forma), tam = acha(TAMANHOS, e.tam);
    const up = e.caixa === 'alta' || (e.caixa === 'auto' && f.up);
    const novo = { cores: `${e.cor}|${e.modo}`, fonte: `${e.fonte}|${e.tam}|${e.caixa}`, forma: e.forma, prop: e.prop, nome: e.nome };
    const base = { cores: `original|${S.modo}`, fonte: 'original|m|auto', forma: 'original', prop: PADRAO.prop, nome: '' };
    const troca = k => { const de = HOOK[k] == null ? base[k] : HOOK[k]; HOOK[k] = novo[k]; return de !== novo[k]; };
    if (troca('prop') && S.aplicarProposta) S.aplicarProposta(e.prop);
    if (troca('nome') && S.aplicarNome) S.aplicarNome(e.nome || null);
    if (troca('cores')) {
      raiz.dataset.modo = e.modo;
      S.aplicarCores(cor);
      const mt = document.querySelector('meta[name=theme-color]');
      if (mt) { if (!mt.dataset.orig) mt.dataset.orig = mt.content; mt.content = cor ? cor.bg : mt.dataset.orig; }
    }
    if (troca('fonte')) {
      const st = raiz.style;
      st.setProperty('--tit', (tam.k * (f.esc || 1)).toFixed(3));
      if (e.caixa === 'auto' && !f.up) st.removeProperty('--caixa'); else st.setProperty('--caixa', up ? 'uppercase' : 'none');
      S.aplicarFonte(f.g ? f : null);
    }
    if (troca('forma') && S.aplicarForma) S.aplicarForma(fo.r == null ? null : fo.r);
    ajusta();
    window.dispatchEvent(new CustomEvent('estudio:muda', { detail: Object.assign({}, e, { cores: cor }) }));
  }

  let vez = 0;
  /* anima = 'circulo' (a cor se espalha a partir do clique) | 'suave' | false */
  async function aplica(novo, anima, ev) {
    const minha = ++vez;
    E = limpa(novo);
    if (!QUADRO) { try { sessionStorage.setItem(CHAVE, JSON.stringify(E)); } catch (_) {} }
    if (ui) ui.pintaPainel();
    const f = acha(FONTES, E.fonte);
    if (f.g) await fontePronta(f);
    if (minha !== vez) return;
    const faz = () => { pinta(E); if (ui) ui.repassa(E); };
    if (!anima || calmo || !document.startViewTransition || document.hidden) return faz();
    raiz.dataset.vt = anima;
    if (anima === 'circulo') {
      const x = ev && ev.clientX ? ev.clientX : innerWidth / 2, y = ev && ev.clientY ? ev.clientY : innerHeight / 2;
      raiz.style.setProperty('--vt-x', x + 'px'); raiz.style.setProperty('--vt-y', y + 'px');
    }
    const t = document.startViewTransition(faz);
    t.ready.catch(() => {});                            // clique rápido: a animação anterior é pulada, a troca acontece igual
    t.finished.catch(() => {}).then(() => { if (minha === vez) delete raiz.dataset.vt; });
  }

  /* ================= CSS que mora na página (fora do painel) ================= */
  const css = document.createElement('style');
  css.textContent = `
    html[data-vt="circulo"]::view-transition-old(root){animation:none;mix-blend-mode:normal}
    html[data-vt="circulo"]::view-transition-new(root){animation:sh-abre .62s cubic-bezier(.3,.7,.2,1) both;mix-blend-mode:normal}
    html[data-vt="suave"]::view-transition-old(root),html[data-vt="suave"]::view-transition-new(root){animation-duration:.34s}
    ::view-transition-group(sh-estudio){z-index:9;animation:none}
    ::view-transition-old(sh-estudio){display:none}
    ::view-transition-new(sh-estudio){animation:none}
    @keyframes sh-abre{from{clip-path:circle(0 at var(--vt-x) var(--vt-y))}to{clip-path:circle(150vmax at var(--vt-x) var(--vt-y))}}
    ${QUADRO ? 'html{scrollbar-width:none}html::-webkit-scrollbar{display:none}.selo{display:none!important}body.com-selo{padding-bottom:0!important}.com-selo .zap-flut{bottom:20px!important}'
      : `:root{--barra:54px}html.sh-aberto .zap-flut{opacity:0;pointer-events:none}
        html.sh-aberto body{padding-right:var(--dock,0px)}html.sh-aberto .nav{right:var(--dock,0px)}`}`;
  document.head.appendChild(css);

  /* ================= painel ================= */
  let ui = null;
  function montaPainel() {
    const antigo = document.querySelector('.selo'); if (antigo) antigo.remove();
    const casa = document.createElement('div');
    casa.id = 'sh-estudio';
    casa.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;view-transition-name:sh-estudio';
    const sh = casa.attachShadow({ mode: 'open' });
    const I = {
      pincel: '<path d="M12 22a10 10 0 1 1 10-10c0 2.5-1.8 3.5-3.6 3.5H16a2 2 0 0 0-1.4 3.4c.9 1 .2 3.1-2.6 3.1z"/><circle cx="7.5" cy="11.5" r=".9"/><circle cx="10.5" cy="7.2" r=".9"/><circle cx="15.5" cy="7.6" r=".9"/>',
      x: '<path d="M6 6l12 12M18 6 6 18"/>', volta: '<path d="M4 9h10a6 6 0 0 1 0 12H8M4 9l4-4M4 9l4 4"/>',
      dado: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="15" cy="9" r="1"/><circle cx="9" cy="15" r="1"/>',
      computador: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', tablet: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M11 18.5h2"/>', celular: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
      link: '<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', mais: '<path d="M12 5v14M5 12h14"/>'
    };
    const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
    const marca = '<svg class="mk" viewBox="30 20 780 925" aria-hidden="true"><clipPath id="shc"><rect width="320" height="960"/><rect x="520" width="320" height="960"/><rect width="840" height="380"/><rect y="700" width="840" height="260"/></clipPath><g fill="none" stroke="#fff" stroke-width="52" stroke-miterlimit="4" clip-path="url(#shc)"><path d="M370 625.7 62 450V262L420 52 602 158V88H707V219L778 260V522L657 452V340L420 202 178 342 370 453"/><path d="M470 471 778 650V726M62 729V548L178 615V768L420 908 657 770V700L470 591"/></g><rect x="356" y="362" width="128" height="376" rx="64" fill="none" stroke="#10B981" stroke-width="40"/></svg>';
    const telas = estreito.matches ? ['celular', 'computador'] : ['computador', 'tablet', 'celular'];
    const nomeTela = { computador: 'Computador', tablet: 'Tablet', celular: 'Celular' };
    const op = (campo, v, dentro, cls, rotulo) => `<button type="button" class="${cls}" data-c="${campo}" data-v="${v}" aria-pressed="false"${rotulo ? ` aria-label="${rotulo}"` : ''}>${dentro}</button>`;
    const seg = (campo, itens) => `<div class="seg">${itens.map(([v, n]) => op(campo, v, n, 'sg')).join('')}</div>`;

    sh.innerHTML = `<style>
      :host{all:initial}
      *{box-sizing:border-box;margin:0}
      .raiz{--f:#0f1216;--f2:#171b21;--l:#2a3038;--t:#f2f5f8;--m:#9ba6b3;--v:#10B981;color:var(--t);font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
      button,input{font:inherit;color:inherit}
      button{cursor:pointer;background:none;border:0;padding:0;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
      :focus-visible{outline:2px solid var(--v);outline-offset:2px}
      .i{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
      .mk{width:20px;height:24px;flex:none}
      [hidden]{display:none!important}

      .barra{position:absolute;inset:auto 0 0;height:54px;display:flex;align-items:center;gap:16px;padding:0 max(16px,env(safe-area-inset-right)) 0 max(16px,env(safe-area-inset-left));background:#0b0d10;border-top:1px solid #20262d;pointer-events:auto}
      .barra .eu{display:flex;align-items:center;gap:10px;height:44px;color:var(--m);font-size:13px;white-space:nowrap;text-decoration:none;-webkit-tap-highlight-color:transparent}
      .barra .eu b{color:var(--t);font-weight:600}
      .abrir{display:inline-flex;align-items:center;gap:9px;height:38px;padding:0 16px 0 13px;border-radius:10px;background:var(--v);color:#04130d;font-weight:650;margin-inline:auto;white-space:nowrap;transition:background .2s,transform .2s}
      .abrir:hover{background:#34d399}.abrir:active{transform:scale(.97)}
      .quero{color:var(--t);font-weight:600;font-size:13px;text-decoration:underline;text-decoration-color:rgba(16,185,129,.7);text-underline-offset:4px;white-space:nowrap}

      .dica{position:absolute;left:50%;bottom:66px;transform:translate(-50%,8px);opacity:0;padding:10px 14px;border-radius:12px;background:var(--t);color:#0b0d10;font-weight:550;pointer-events:none;transition:opacity .3s,transform .3s;white-space:nowrap}
      .dica::after{content:"";position:absolute;left:50%;bottom:-5px;width:12px;height:12px;margin-left:-6px;background:inherit;transform:rotate(45deg)}
      .dica.on{opacity:1;transform:translate(-50%,0)}

      .painel{position:absolute;right:16px;top:16px;bottom:70px;max-height:680px;margin:auto 0;width:344px;display:flex;flex-direction:column;border-radius:18px;background:var(--f);border:1px solid var(--l);box-shadow:0 24px 70px -20px rgba(0,0,0,.65);pointer-events:auto;overflow:hidden;
        transition:transform .38s cubic-bezier(.2,.8,.2,1),opacity .25s,visibility .38s}
      .painel.fora{transform:translateX(calc(100% + 24px));opacity:0;visibility:hidden}
      .topo{display:flex;align-items:center;gap:6px;padding:14px 12px 12px 18px}
      .topo h2{font-size:16px;font-weight:650;letter-spacing:-.01em;margin-right:auto}
      .ib{display:grid;place-items:center;width:36px;height:36px;border-radius:10px;color:var(--m);transition:background .2s,color .2s}
      .ib:hover{background:var(--f2);color:var(--t)}.ib:disabled{opacity:.3;pointer-events:none}
      .telas{display:flex;gap:4px;margin:0 16px;padding:4px;border-radius:12px;background:var(--f2)}
      .telas button{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;height:36px;border-radius:9px;color:var(--m);font-size:13px;font-weight:550;transition:background .2s,color .2s}
      .telas button[aria-pressed=true]{background:#2a313a;color:var(--t)}
      .abas{display:flex;gap:20px;padding:0 18px;margin-top:12px;border-bottom:1px solid var(--l)}
      .abas button{padding:10px 0 11px;color:var(--m);font-weight:600;border-bottom:2px solid transparent;margin-bottom:-1px}
      .abas button[aria-selected=true]{color:var(--t);border-color:var(--v)}
      .corpo{flex:1;overflow:hidden auto;overscroll-behavior:contain;padding:16px 18px;scrollbar-width:thin;scrollbar-color:var(--l) transparent}
      .aba{display:grid;grid-template-columns:minmax(0,1fr);gap:17px;align-content:start}
      .g>p{color:var(--m);font-size:13px;margin-bottom:9px}

      .cores{display:grid;grid-template-columns:repeat(4,1fr);gap:10px 8px}
      .cor{display:grid;justify-items:center;gap:6px;font-size:11.5px;color:var(--m);text-align:center;line-height:1.2}
      .cor i{position:relative;width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,var(--a) 50%,var(--b) 50%);box-shadow:0 0 0 2px var(--f),0 0 0 3px var(--l);transition:box-shadow .2s,transform .2s}
      .cor:hover i{transform:scale(1.06)}
      .cor[aria-pressed=true]{color:var(--t)}.cor[aria-pressed=true] i{box-shadow:0 0 0 2px var(--f),0 0 0 4px var(--v)}
      .sua{position:relative}.sua i{display:grid;place-items:center;background:conic-gradient(#f43f5e,#f59e0b,#84cc16,#06b6d4,#6366f1,#d946ef,#f43f5e)}
      .sua i svg{color:#fff;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))}
      .sua.tem i{background:var(--a)}.sua.tem svg{display:none}
      .sua input{position:absolute;inset:0;width:100%;height:42px;opacity:0;cursor:pointer}
      .sua:focus-within i{outline:2px solid var(--v);outline-offset:4px}

      .seg{display:flex;gap:4px;padding:4px;border-radius:12px;background:var(--f2)}
      .sg{flex:1;height:36px;border-radius:9px;color:var(--m);font-size:13px;font-weight:550;transition:background .2s,color .2s}
      .sg:hover{color:var(--t)}.sg[aria-pressed=true]{background:#2a313a;color:var(--t)}

      .fontes{display:grid;grid-template-columns:1fr 1fr;gap:8px}
      .fonte{display:grid;gap:3px;padding:11px 13px 10px;border-radius:12px;background:var(--f2);border:1px solid transparent;text-align:left;transition:border-color .2s,background .2s;overflow:hidden}
      .fonte b{font-weight:var(--w,600);font-size:25px;line-height:34px;height:34px;letter-spacing:-.01em;white-space:nowrap}
      .fonte small{color:var(--m);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .fonte:hover,.prop:hover{background:#1d222a}
      .fonte[aria-pressed=true],.prop[aria-pressed=true]{border-color:var(--v)}

      .props{display:grid;gap:8px}
      .prop{display:grid;grid-template-columns:76px 1fr;gap:14px;align-items:center;padding:11px;border-radius:13px;background:var(--f2);border:1px solid transparent;text-align:left;transition:border-color .2s,background .2s}
      .prop svg.mini{width:76px;height:54px;border-radius:7px;background:#0b0d10;display:block}
      .prop b{display:block;font-weight:600;margin-bottom:2px}.prop small{color:var(--m);font-size:12.5px;line-height:1.35;display:block}

      .nome{width:100%;height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--l);background:var(--f2);font-size:16px}
      .nome::placeholder{color:#7d8894}.nome:focus{outline:none;border-color:var(--v)}

      .pe{display:flex;gap:8px;padding:12px 16px 16px;border-top:1px solid var(--l)}
      .zapear{flex:1;display:flex;align-items:center;justify-content:center;height:46px;border-radius:12px;background:var(--v);color:#04130d;font-weight:650;text-decoration:none;transition:background .2s}
      .zapear:hover{background:#34d399}
      .pe .ib{width:46px;height:46px;border:1px solid var(--l);border-radius:12px;color:var(--t)}

      .previa{position:absolute;inset:0 0 54px;display:grid;place-items:center;background:rgba(8,10,13,.86);pointer-events:auto;animation:some .25s both}
      .previa.com{right:376px;inset-inline-end:0;padding-right:376px}
      @keyframes some{from{opacity:0}}
      .moldura{position:relative;flex:none;border-radius:calc(var(--rz)*1px);background:#050607;padding:calc(var(--bd)*1px);box-shadow:0 0 0 1.5px #3a424c,0 40px 90px -30px #000;transition:width .4s cubic-bezier(.2,.8,.2,1),height .4s cubic-bezier(.2,.8,.2,1)}
      .vidro{position:relative;width:100%;height:100%;overflow:hidden;border-radius:calc((var(--rz) - var(--bd))*1px);background:#0b0d10}
      .vidro iframe{position:absolute;left:0;top:0;border:0;transform-origin:0 0;opacity:0;transition:opacity .35s}
      .vidro.ok iframe{opacity:1}
      .espera{position:absolute;inset:0;display:grid;place-items:center;color:var(--m)}
      .vidro.ok .espera{display:none}
      .aviso{position:absolute;left:50%;bottom:66px;transform:translateX(-50%);padding:10px 16px;border-radius:11px;background:var(--t);color:#0b0d10;font-weight:600;animation:some .2s both;white-space:nowrap}

      @media (max-width:350px){.barra{gap:8px!important;padding-inline:10px!important}.abrir{font-size:12px;letter-spacing:-.01em;padding:0 5px!important;}.abrir svg{display:none}.quero{font-size:11.5px!important}}
      @media (max-width:760px){
        .barra{gap:0;padding-inline:0 14px}.barra .quero{margin-left:10px}.barra .eu{padding-inline:14px 10px}.barra .eu span{display:none}.barra .eu b{display:none}
        .abrir{margin:0;flex:1;justify-content:center;height:40px}
        .painel{inset:auto 0 0;width:auto;max-height:none;margin:0;border-radius:18px 18px 0 0;border-width:1px 0 0;padding-bottom:env(safe-area-inset-bottom)}
        .painel.fora{transform:translateY(105%);opacity:1}
        .topo{padding:8px 8px 0 16px;gap:0}.topo h2{display:none}
        .topo .abas{display:flex}.topo .ib{width:40px;height:44px}
        .abas{margin:0 auto 0 0;padding:0;border:0;gap:18px}.abas button{padding:12px 0}
        .corpo{padding:12px 16px 14px;max-height:212px}
        .aba{gap:14px}
        .g>p{margin-bottom:7px}
        .cores,.fontes,.props{display:flex;gap:10px;overflow-x:auto;margin-inline:-16px;padding:4px 16px;scrollbar-width:none;scroll-snap-type:x proximity}
        .cores::-webkit-scrollbar,.fontes::-webkit-scrollbar,.props::-webkit-scrollbar{display:none}
        .cor{flex:0 0 58px}.fonte{flex:0 0 132px}.prop{flex:0 0 250px;scroll-snap-align:center}
        .telas{order:3;margin:0 0 0 auto;flex:none}
        .pe{padding:10px 14px 12px;gap:6px}.pe .telas button{width:44px;height:36px;font-size:0;gap:0}
        .zapear{height:44px;font-size:14px}.pe .ib{width:44px;height:44px}
        .previa,.previa.com{padding:0;inset:0 0 var(--alto,300px)}
        .dica{bottom:64px}
      }
      @media (max-height:700px) and (min-width:761px){.topo{padding-top:8px;padding-bottom:6px}.corpo{padding-block:14px}.pe{padding-block:10px}}
      @media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
    </style>
    <div class="raiz">
      <div class="previa" hidden><div class="moldura"><div class="vidro"><div class="espera">Montando a tela…</div></div></div></div>
      <div class="barra" role="region" aria-label="Modelo demonstrativo da Scroll House">
        <a class="eu" href="/" aria-label="Scroll House, ir para a página inicial">${marca}<span><b>Modelo demonstrativo</b> · Scroll House</span></a>
        <button type="button" class="abrir" aria-expanded="false">${ic('pincel')}<span>Personalizar este site</span></button>
        <a class="quero" target="_blank" rel="noopener">Quero um assim</a>
      </div>
      <div class="dica" aria-hidden="true">Troque as cores e veja mudar na hora</div>
      <section class="painel fora" role="dialog" aria-label="Personalizar este site">
        <div class="topo"><h2>Personalizar</h2>
          <button type="button" class="ib sorte" title="Sortear uma combinação" aria-label="Sortear uma combinação">${ic('dado')}</button>
          <button type="button" class="ib zerar" title="Voltar ao original" aria-label="Voltar ao original">${ic('volta')}</button>
          <button type="button" class="ib fechar" title="Fechar" aria-label="Fechar">${ic('x')}</button></div>
        <div class="telas" role="group" aria-label="Ver em outra tela">${telas.map(t => `<button type="button" data-tela="${t}" aria-pressed="false" aria-label="Ver no ${nomeTela[t].toLowerCase()}">${ic(t)}${nomeTela[t]}</button>`).join('')}</div>
        <div class="abas" role="tablist">${[['cores', 'Cores'], ['textos', 'Textos'], PROPS.length > 1 && ['props', 'Proposta']].filter(Boolean).map(([id, n], i) => `<button type="button" role="tab" data-aba="${id}" id="t-${id}" aria-controls="a-${id}" aria-selected="${!i}">${n}</button>`).join('')}</div>
        <div class="corpo">
          <div class="aba" id="a-cores" role="tabpanel" aria-labelledby="t-cores">
            <div class="g"><p>Cor da marca</p><div class="cores">
              ${CORES.map(c => op('cor', c.id, `<i style="--a:${c.acc || S.cores.acc};--b:${c.id === 'original' ? S.cores.bg : c.acc2}"></i>${c.nome}`, 'cor')).join('')}
              <label class="cor sua"><i>${ic('mais')}</i>Sua cor<input type="color" value="#2563eb" aria-label="Escolher a sua cor"></label></div></div>
            <div class="g"><p>Fundo</p>${seg('modo', [['claro', 'Claro'], ['escuro', 'Escuro']])}</div>
            ${S.aplicarForma ? `<div class="g"><p>Cantos e botões</p>${seg('forma', FORMAS.map(f => [f.id, f.nome]))}</div>` : ''}
          </div>
          <div class="aba" id="a-textos" role="tabpanel" aria-labelledby="t-textos" hidden>
            ${S.nomeEditavel ? `<div class="g"><p><label for="nm">Nome do seu negócio</label></p><input class="nome" id="nm" maxlength="32" autocomplete="organization" enterkeyhint="done" placeholder="Escreva e veja no site"></div>` : ''}
            <div class="g"><p>Estilo da letra</p><div class="fontes">${FONTES.map(f => op('fonte', f.id, `<b style="font-family:'${f.h || (S.fontes && S.fontes.h) || 'inherit'}';--w:${f.w || 600}">${f.nome === 'Original' ? 'Atual' : f.nome}</b><small>${f.h || (S.fontes && S.fontes.h) || ''}</small>`, 'fonte')).join('')}</div></div>
            <div class="g"><p>Tamanho dos títulos</p>${seg('tam', [['p', 'Menor'], ['m', 'Normal'], ['g', 'Maior']])}</div>
            <div class="g"><p>Títulos em maiúsculas</p>${seg('caixa', [['auto', 'Automático'], ['alta', 'Sim'], ['normal', 'Não']])}</div>
          </div>
          ${PROPS.length > 1 ? `<div class="aba" id="a-props" role="tabpanel" aria-labelledby="t-props" hidden>
            <div class="g"><p>O que o site precisa fazer por você?</p><div class="props">${PROPS.map(p => op('prop', p.id, `${mini(p.mini || p.id)}<span><b>${p.nome}</b><small>${p.desc}</small></span>`, 'prop')).join('')}</div></div></div>` : ''}
        </div>
        <div class="pe"><a class="zapear" target="_blank" rel="noopener">Quero o meu assim</a>
          <button type="button" class="ib copiar" title="Copiar o link desta versão" aria-label="Copiar o link desta versão">${ic('link')}</button></div>
      </section>
    </div>`;

    /* miniatura de cada proposta: o desenho do layout, não um ícone */
    function mini(id) {
      const r = (x, y, w, h, c, rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx == null ? 1.5 : rx}" fill="${c}"/>`, t = '#cfd6de', s = '#47515d', v = '#10B981';
      const d = {
        agenda: r(7, 11, 26, 5, t) + r(7, 19, 22, 2.5, s) + r(7, 24, 18, 2.5, s) + r(7, 32, 17, 7, v, 3.5) + r(42, 9, 27, 36, '#1b2128', 3) + [0, 1, 2].map(i => [0, 1, 2].map(j => r(46 + i * 7, 15 + j * 8, 5, 5, i === 1 && j === 1 ? v : s)).join('')).join(''),
        vitrine: r(7, 8, 30, 4, t) + r(7, 15, 20, 2.5, s) + [0, 1, 2].map(i => r(7 + i * 21.500, 23, 19, 23, '#1b2128', 2.5) + r(10 + i * 21.500, 27, 6, 6, v, 3) + r(10 + i * 21.500, 37, 13, 2, t) + r(10 + i * 21.500, 41, 9, 2, s)).join(''),
        premium: r(16, 15, 44, 7, t) + r(24, 26, 28, 2, s) + r(29, 35, 18, 5, 'none') + `<rect x="29" y="35" width="18" height="6" fill="none" stroke="${v}"/>` + r(7, 7, 6, 1.500, s) + r(63, 7, 6, 1.500, s),
        direto: r(0, 0, 76, 33, v, 0) + r(8, 9, 32, 6, '#06281c') + r(8, 19, 22, 2.500, '#0b5f43') + r(8, 38, 60, 9, '#1b2128', 4.500) + r(11, 40.500, 4, 4, v, 2) + r(19, 41.500, 30, 2, s)
      };
      return `<svg class="mini" viewBox="0 0 76 54" aria-hidden="true">${d[id] || d.agenda}</svg>`;
    }

    document.body.appendChild(casa);
    const $ = s => sh.querySelector(s), $$ = s => [...sh.querySelectorAll(s)];
    const painel = $('.painel'), previa = $('.previa'), moldura = $('.moldura'), vidro = $('.vidro'), sua = $('.sua'), dica = $('.dica');
    let quadro = null, tela = null;

    /* no celular as telas vão pro rodapé e as abas pro topo: sobra espaço pra ver o site */
    function arruma() {
      const topo = $('.topo'), telasEl = $('.telas'), abas = $('.abas');
      if (estreito.matches) { topo.prepend(abas); $('.pe').append(telasEl); } else { topo.after(telasEl); telasEl.after(abas); }
      medeTela();
    }

    /* ---------- abrir e fechar ---------- */
    const aberto = () => !painel.classList.contains('fora');
    let volta = null;
    function abre(sim) {
      if (sim === aberto()) return;
      dica.classList.remove('on');
      painel.classList.toggle('fora', !sim);
      $('.abrir').setAttribute('aria-expanded', String(sim));
      const muda = () => {                                // em tela larga o site abre espaço pro painel em vez de ficar embaixo dele
        window.ESTUDIO_DOCK = sim && innerWidth >= 1100 ? 360 : 0;
        raiz.style.setProperty('--dock', window.ESTUDIO_DOCK + 'px');
        raiz.classList.toggle('sh-aberto', sim);
        dispatchEvent(new Event('resize')); ajusta();
      };
      if (innerWidth < 1100 || calmo || !document.startViewTransition) muda();
      else { raiz.dataset.vt = 'suave'; const t = document.startViewTransition(muda); t.ready.catch(() => {}); }
      if (sim) { volta = $('.abrir'); FONTES.forEach(pedeFonte); $('.abas [aria-selected=true]').focus({ preventScroll: true }); if (estreito.matches) mede(); }
      else { mostraTela(null); if (volta) volta.focus({ preventScroll: true }); }
    }
    const mede = () => casa.style.setProperty('--alto', painel.offsetHeight + 'px');

    /* ---------- prévia em outra tela ---------- */
    function medeTela() {
      if (!tela) return;
      const [w, h] = TELAS[tela], bd = tela === 'celular' ? 9 : tela === 'tablet' ? 12 : 5;
      const cel = estreito.matches, livreL = innerWidth - (cel ? 20 : 376 + 48), livreA = innerHeight - (cel ? painel.offsetHeight + 24 : 54 + 40);
      const k = Math.min(1, (livreL - bd * 2) / w, (livreA - bd * 2) / h);
      moldura.style.cssText = `--bd:${bd};--rz:${tela === 'celular' ? 46 * Math.max(k, .7) : tela === 'tablet' ? 24 : 10};width:${Math.round(w * k + bd * 2)}px;height:${Math.round(h * k + bd * 2)}px`;
      if (quadro) quadro.style.cssText = `width:${w}px;height:${h}px;transform:scale(${k})`;
    }
    function mostraTela(t) {
      const minhaTela = estreito.matches ? 'celular' : 'computador';
      tela = t && t !== minhaTela ? t : null;
      $$('[data-tela]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tela === (tela || minhaTela))));
      previa.hidden = !tela;
      previa.classList.toggle('com', !estreito.matches);
      window.dispatchEvent(new CustomEvent('estudio:pausa', { detail: !!tela }));
      if (!tela) { if (quadro) { quadro.remove(); quadro = null; vidro.classList.remove('ok'); } return; }
      if (!quadro) {
        quadro = document.createElement('iframe');
        quadro.title = 'Prévia do site em outra tela';
        const frac = scrollY / Math.max(1, raiz.scrollHeight - innerHeight);
        const q = new URLSearchParams({ quadro: '1', v: codigo(E) }); if (E.nome) q.set('n', E.nome);
        quadro.src = location.pathname + '?' + q;
        const este = quadro;
        quadro.addEventListener('load', () => {
          if (quadro !== este) return;
          vidro.classList.add('ok');
          repassa(E);                                     // o que mudou enquanto carregava
          const d = este.contentDocument;
          if (frac > .03 && !S.cena) requestAnimationFrame(() => este.contentWindow.scrollTo({ top: frac * (d.documentElement.scrollHeight - este.contentWindow.innerHeight), behavior: 'instant' }));
          d.addEventListener('keydown', e => { if (e.key === 'Escape') mostraTela(null); });
        });
        vidro.appendChild(quadro);
      }
      medeTela();
    }
    function repassa(e) {
      try { const w = quadro && quadro.contentWindow; if (w && w.ESTUDIO) w.ESTUDIO.recebe(e); } catch (_) {}
    }

    /* ---------- desenhar o estado no painel ---------- */
    function pintaPainel() {
      $$('[data-c]').forEach(b => b.setAttribute('aria-pressed', String(E[b.dataset.c] === b.dataset.v)));
      const propria = E.cor[0] === '#';
      sua.classList.toggle('tem', propria);
      sua.style.setProperty('--a', propria ? E.cor : '');
      sua.setAttribute('aria-pressed', String(propria));
      if (propria) $('.sua input').value = E.cor;
      const nm = $('.nome'); if (nm && nm !== sh.activeElement) nm.value = E.nome;
      $('.zerar').disabled = !mudou(E);
      const modelo = E.nome || S.nome;
      const partes = [];
      if (E.cor !== 'original') partes.push(`cor ${E.cor[0] === '#' ? E.cor : acha(CORES, E.cor).nome.toLowerCase()}`);
      if (E.modo !== S.modo) partes.push(`fundo ${E.modo}`);
      if (E.fonte !== 'original') partes.push(`letra ${acha(FONTES, E.fonte).nome.toLowerCase()}`);
      if (E.forma !== 'original') partes.push(`cantos: ${acha(FORMAS, E.forma).nome.toLowerCase()}`);
      if (PROPS.length > 1 && E.prop !== PADRAO.prop) partes.push(`proposta ${acha(PROPS, E.prop).nome.toLowerCase()}`);
      const msg = mudou(E)
        ? `Oi, Juliatti! Personalizei o modelo ${S.nome} e quero um assim pro meu negócio${E.nome ? ` (${E.nome})` : ''}.${partes.length ? `\nEscolhi: ${partes.join(', ')}.` : ''}\nVersão que montei: ${link(E)}`
        : `Oi, Juliatti! Vi o modelo de site ${modelo} e quero um assim pro meu negócio.`;
      const href = `https://wa.me/${ZAP}?text=${encodeURIComponent(msg)}`;
      $('.zapear').href = href; $('.quero').href = href;
    }

    /* ---------- eventos ---------- */
    $('.abrir').addEventListener('click', () => abre(!aberto()));
    $('.fechar').addEventListener('click', () => abre(false));
    $('.zerar').addEventListener('click', ev => aplica(null, 'circulo', ev));
    const um = l => l[Math.floor(Math.random() * l.length)];
    $('.sorte').addEventListener('click', ev => aplica(Object.assign({}, E, {
      cor: um(CORES.slice(1).filter(c => c.id !== E.cor)).id, modo: um(['claro', 'escuro']), fonte: um(FONTES.filter(f => f.id !== E.fonte)).id,
      forma: S.aplicarForma ? um(FORMAS).id : 'original', caixa: 'auto'
    }), 'circulo', ev));
    $$('[data-c]').forEach(b => b.addEventListener('click', ev => {
      const c = b.dataset.c;
      if (E[c] === b.dataset.v) return;
      aplica(Object.assign({}, E, { [c]: b.dataset.v }), c === 'cor' || c === 'modo' ? 'circulo' : 'suave', ev);
      if (c === 'prop') { if (!tela) scrollTo({ top: 0, behavior: 'instant' }); else if (quadro && quadro.contentWindow) quadro.contentWindow.scrollTo({ top: 0, behavior: 'instant' }); }
      if (estreito.matches) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calmo ? 'auto' : 'smooth' });
    }));
    let quadroCor = 0;
    $('.sua input').addEventListener('input', e => { const v = e.target.value.toLowerCase(); cancelAnimationFrame(quadroCor); quadroCor = requestAnimationFrame(() => aplica(Object.assign({}, E, { cor: v }), false)); });
    const nm = $('.nome');
    if (nm) {
      nm.addEventListener('input', () => aplica(Object.assign({}, E, { nome: limpaNome(nm.value).trim() }), false));
      nm.addEventListener('keydown', e => { if (e.key === 'Enter') nm.blur(); e.stopPropagation(); });
    }
    $$('[data-tela]').forEach(b => b.addEventListener('click', () => mostraTela(b.dataset.tela)));
    const abas = $$('[data-aba]');
    const abaVai = b => { abas.forEach(x => { x.setAttribute('aria-selected', String(x === b)); x.tabIndex = x === b ? 0 : -1; $('#a-' + x.dataset.aba).hidden = x !== b; }); $('.corpo').scrollTop = 0; mede(); medeTela(); };
    abas.forEach((b, i) => {
      b.addEventListener('click', () => abaVai(b));
      b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = abas[(i + d + abas.length) % abas.length]; abaVai(n); n.focus(); } });
    });
    $('.copiar').addEventListener('click', async () => {
      const u = link(E); let ok = true;
      try { await navigator.clipboard.writeText(u); } catch (_) {
        const t = document.createElement('textarea'); t.value = u; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select();
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; } t.remove();
      }
      const a = document.createElement('div'); a.className = 'aviso'; a.setAttribute('role', 'status'); a.textContent = ok ? 'Link copiado com as suas escolhas' : 'Não deu pra copiar o link';
      $$('.aviso').forEach(x => x.remove()); $('.raiz').appendChild(a); setTimeout(() => a.remove(), 2200);
    });
    previa.addEventListener('click', e => { if (e.target === previa) mostraTela(null); });
    addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (tela) mostraTela(null); else if (aberto()) abre(false); });
    let rt = 0;
    addEventListener('resize', () => {
      if (aberto() && raiz.classList.contains('sh-aberto')) { window.ESTUDIO_DOCK = innerWidth >= 1100 ? 360 : 0; raiz.style.setProperty('--dock', window.ESTUDIO_DOCK + 'px'); }
      cancelAnimationFrame(rt); rt = requestAnimationFrame(() => { mede(); medeTela(); });
    });
    estreito.addEventListener('change', () => { mostraTela(null); arruma(); });

    ui = { pintaPainel, repassa };
    arruma(); mostraTela(null); abaVai(abas[0]); pintaPainel();

    /* convite discreto, uma vez por visita */
    let visto = true; try { visto = sessionStorage.getItem('sh-dica'); sessionStorage.setItem('sh-dica', '1'); } catch (_) {}
    if (!visto) setTimeout(() => { if (!aberto()) { dica.classList.add('on'); setTimeout(() => dica.classList.remove('on'), 5200); } }, S.cena ? 5000 : 2600);
  }

  /* ================= partida ================= */
  window.ESTUDIO = { get estado() { return Object.assign({}, E, { cores: coresDe(E) }); }, recebe: e => aplica(e, false), aplica: (e, anima) => aplica(Object.assign({}, E, e), anima), paleta, paraOklch, deOklch, ajusta,
    escurece: h => { const k = paraOklch(h); return deOklch(k.l * .72, k.c, k.h); } };
  if (!QUADRO) montaPainel();
  if (mudou(E)) aplica(E, false); else ajusta();
  document.fonts.ready.then(ajusta);
  let ra = 0; addEventListener('resize', () => { cancelAnimationFrame(ra); ra = requestAnimationFrame(ajusta); });
})();
