/* Scroll House · liga o Estúdio (estudio.js) nos sites 3D (barbearia, dikebras, energetico, estetica, vhstudio).
   Cada site descreve o que muda em personaliza.js:  ESTUDIO_CENA({ ... })
   vars(p)     paleta → variáveis do CSS daquele site
   fontes      { h, b } nomes originais;  fonteVars { h: [...], b: [...] } variáveis que recebem a fonte nova
   propostas   [{ id, nome, desc, mini, textos: { seletor: html }, extra }]  extra = cartão que entra na abertura
   extra       { tipo: 'escolha', titulo, grupos: [{ rotulo, opcoes }], cta, href, envia }  ou  { tipo: 'lista', titulo, itens: [[nome, detalhe, valor]], cta, href }
   A cena 3D escuta 'estudio:muda' (main.js de cada site). */
window.ESTUDIO_CENA = function (C) {
  const raiz = document.documentElement;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const css = document.createElement('style');
  css.textContent = `
    .hero__extra{display:none;position:relative;z-index:3;width:min(380px,100%);padding:22px;border-radius:var(--r,14px);background:color-mix(in srgb,var(--x-fundo) 90%,transparent);border:1px solid var(--x-linha);color:var(--x-texto);text-align:left;pointer-events:auto}
    html[data-extra] .hero__extra{display:block;animation:x-entra .5s cubic-bezier(.2,.8,.2,1) both}
    @keyframes x-entra{from{opacity:0;transform:translateY(18px)}}
    .hero__extra h2{font:600 20px/1.2 var(--x-h);margin:0 0 14px;letter-spacing:0;text-transform:var(--caixa,none)}
    .hero__extra .x-rot{font:500 13px/1 var(--x-b);color:var(--x-suave);margin:16px 0 8px}
    .hero__extra .x-ops{display:flex;flex-wrap:wrap;gap:7px}
    .hero__extra .x-op{padding:9px 13px;border:1px solid var(--x-linha);border-radius:var(--rb,9px);background:none;color:inherit;font:500 14px/1.2 var(--x-b);cursor:pointer;transition:background .2s,color .2s,border-color .2s}
    .hero__extra .x-op:hover{border-color:var(--x-cor)}
    .hero__extra .x-op[aria-pressed=true]{background:var(--x-cor);border-color:var(--x-cor);color:var(--x-sobre)}
    .hero__extra .x-cta{display:flex;align-items:center;justify-content:center;min-height:50px;margin-top:18px;padding:10px 16px;border-radius:var(--rb,10px);background:var(--x-cor);color:var(--x-sobre);font:600 15px/1.25 var(--x-b);text-align:center;text-decoration:none;transition:filter .2s}
    .hero__extra .x-cta:hover{filter:brightness(1.1)}
    .hero__extra ul{list-style:none;margin:0;padding:0}
    .hero__extra li{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:11px 0;border-top:1px solid var(--x-linha);font:500 16px/1.3 var(--x-b)}
    .hero__extra li small{display:block;color:var(--x-suave);font-size:13px;font-weight:400}
    .hero__extra li b{white-space:nowrap;color:var(--x-cor);font-weight:600;font-variant-numeric:tabular-nums}
    @media (prefers-reduced-motion:reduce){html[data-extra] .hero__extra{animation:none}}`;
  document.head.appendChild(css);

  const hero = document.querySelector('.hero');
  const caixa = document.createElement('div'); caixa.className = 'hero__extra';
  (document.querySelector(C.extraEm || '.hero')).appendChild(caixa);
  const original = {}, seletores = new Set();
  C.propostas.forEach(p => Object.keys(p.textos || {}).forEach(s => seletores.add(s)));
  seletores.forEach(s => { original[s] = [...document.querySelectorAll(s)].map(e => e.innerHTML); });

  function montaExtra(x) {
    if (!x) { delete raiz.dataset.extra; caixa.innerHTML = ''; return; }
    raiz.dataset.extra = x.tipo;
    if (x.tipo === 'lista') {
      caixa.innerHTML = `<h2>${esc(x.titulo)}</h2><ul>${x.itens.map(([n, d, v]) => `<li><span>${esc(n)}${d ? `<small>${esc(d)}</small>` : ''}</span><b>${esc(v)}</b></li>`).join('')}</ul><a class="x-cta" href="${esc(x.href)}">${esc(x.cta)}</a>`;
    } else {
      caixa.innerHTML = `<h2>${esc(x.titulo)}</h2>${x.grupos.map((g, i) => `<p class="x-rot">${esc(g.rotulo)}</p><div class="x-ops" role="group" aria-label="${esc(g.rotulo)}">${g.opcoes.map((o, j) => `<button type="button" class="x-op" data-g="${i}" aria-pressed="${j === 0}">${esc(o)}</button>`).join('')}</div>`).join('')}<a class="x-cta" href="${esc(x.href)}"></a>`;
      const cta = caixa.querySelector('.x-cta');
      const escolhas = () => x.grupos.map((g, i) => caixa.querySelector(`[data-g="${i}"][aria-pressed=true]`).textContent);
      const texto = () => { cta.textContent = x.cta.replace(/\{(\d)\}/g, (_, n) => escolhas()[+n]); };
      caixa.querySelectorAll('.x-op').forEach(b => b.addEventListener('click', () => {
        caixa.querySelectorAll(`[data-g="${b.dataset.g}"]`).forEach(o => o.setAttribute('aria-pressed', String(o === b)));
        texto(); if (x.envia) x.envia(escolhas());
      }));
      cta.addEventListener('click', () => { if (x.envia) x.envia(escolhas(), true); });
      texto();
    }
    const cta = caixa.querySelector('.x-cta'), alvo = cta.getAttribute('href');
    if (alvo[0] === '#') cta.addEventListener('click', e => {           // usa a rolagem suave do site, se tiver
      const irmao = [...document.querySelectorAll(`a[href="${alvo}"]`)].find(a => !caixa.contains(a));
      if (irmao) { e.preventDefault(); irmao.click(); }
    });
  }

  const usadas = new Set();
  const poe = m => Object.entries(m).forEach(([k, v]) => { usadas.add(k); raiz.style.setProperty(k, v); });
  window.ESTUDIO_SITE = {
    cena: true, id: C.id, nome: C.nome, modo: C.modo || 'escuro', cores: C.cores, fontes: C.fontes,
    nomeEditavel: !!C.aplicarNome, propostas: C.propostas, ajustar: C.ajustar,
    aplicarCores(p) {
      usadas.forEach(k => raiz.style.removeProperty(k)); usadas.clear();
      if (p) { poe(C.vars(p)); raiz.style.colorScheme = p.modo === 'claro' ? 'light' : 'dark'; } else raiz.style.removeProperty('color-scheme');
    },
    aplicarFonte(f) {
      const st = raiz.style, v = C.fonteVars;
      v.h.forEach(k => f ? st.setProperty(k, `"${f.h}", Georgia, serif`) : st.removeProperty(k));
      v.b.forEach(k => f ? st.setProperty(k, `"${f.b}", system-ui, sans-serif`) : st.removeProperty(k));
      if (f) { st.setProperty('--hw', f.w); st.setProperty('--ls', f.ls); } else { st.removeProperty('--hw'); st.removeProperty('--ls'); }
    },
    aplicarForma(r) {
      const st = raiz.style;
      if (r == null) { st.removeProperty('--r'); st.removeProperty('--rb'); return; }
      st.setProperty('--r', Math.min(r, 22) + 'px'); st.setProperty('--rb', r >= 26 ? '999px' : r + 'px');
    },
    aplicarProposta(id) {
      const p = C.propostas.find(x => x.id === id) || C.propostas[0], t = p.textos || {};
      seletores.forEach(s => document.querySelectorAll(s).forEach((e, i) => { const h = t[s] != null ? t[s] : original[s][i]; if (e.innerHTML !== h) e.innerHTML = h; }));
      if (p === C.propostas[0]) delete raiz.dataset.prop; else raiz.dataset.prop = p.id;
      montaExtra(p.extra);
      hero.classList.toggle('tem-extra', !!p.extra);
    },
    aplicarNome: C.aplicarNome
  };
};
