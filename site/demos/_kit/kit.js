/* Scroll House · Kit de prévia rápida
   Monta a página inteira a partir de window.LEAD + o preset do nicho (nichos.js).
   Campos do LEAD (só nome, nicho e whatsapp são obrigatórios):
     nome, nicho, bairro, cidade, endereco, whatsapp ('5511999999999'), telefone,
     instagram ('@perfil'), horarios ([['Seg a Sex','9h às 19h'], ...]),
     chamada, sub, sobre, servicos ([{nome, desc, preco}]), fotos ([url]), logo (url),
     cores ({acc:'#...'}), avaliacoes ({nota, total, url}), cta, modelo (true = vitrine de nicho) */
(function () {
  const L = window.LEAD || {};
  const N = (window.NICHOS || {})[L.nicho] || window.NICHOS.barbearia;
  const I = window.ICONES;
  const D = Object.assign({}, N, L, {
    cores: Object.assign({}, N.cores, L.cores || {}),
    fontes: Object.assign({}, N.fontes, L.fontes || {}),
    form: Object.assign({}, N.form, L.form || {})
  });
  const SH_ZAP = '5511994200693';
  const W = D.widget && window.SH_WIDGETS && window.SH_WIDGETS[D.widget];
  const PRONTO = document.body.dataset.pronto === '1';  /* HTML já pré-renderizado pelo gerador: só liga o comportamento */

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ico = (n, cls) => `<svg class="ico ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;
  const zap = (num, txt) => `https://wa.me/${String(num || '').replace(/\D/g, '')}${txt ? '?text=' + encodeURIComponent(txt) : ''}`;
  const onde = [D.bairro, D.cidade].filter(Boolean).join(', ');
  const siglas = n => n.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter(w => w.length > 2 || /^\p{Lu}/u.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase() || n[0];
  const iniciais = siglas(D.nome);
  const msgPadrao = () => `Olá, ${D.nome}! Vi o site de vocês e queria mais informações.`;
  const temZap = !!String(D.whatsapp || '').replace(/\D/g, '');
  const linkZap = t => temZap ? zap(D.whatsapp, t || msgPadrao()) : '#contato';

  if (!PRONTO) {
  /* tema */
  const r = document.documentElement.style;
  const c = D.cores;
  r.setProperty('--bg', c.bg); r.setProperty('--bg2', c.bg2); r.setProperty('--card', c.card);
  r.setProperty('--ink', c.ink); r.setProperty('--mut', c.mut); r.setProperty('--acc', c.acc);
  r.setProperty('--acc2', c.acc2); r.setProperty('--line', c.line);
  r.setProperty('--h', `'${D.fontes.h}', Georgia, serif`);
  r.setProperty('--b', `'${D.fontes.b}', system-ui, sans-serif`);
  document.documentElement.dataset.tema = D.tema;
  const fam = [...new Set([D.fontes.h, D.fontes.b])].map((f, i) => 'family=' + f.replace(/ /g, '+') + (f === D.fontes.h && D.fontes.h !== D.fontes.b ? ':wght@500;600' : ':wght@400;500;600')).join('&');
  const lk = document.createElement('link'); lk.rel = 'stylesheet';
  lk.href = `https://fonts.googleapis.com/css2?${fam}&display=swap`; document.head.appendChild(lk);
  let mt = document.querySelector('meta[name=theme-color]');
  if (!mt) { mt = document.createElement('meta'); mt.name = 'theme-color'; document.head.appendChild(mt); }
  mt.content = c.bg;
  if (!document.title) document.title = `${D.nome}${onde ? ' | ' + onde : ''}`;

  /* blocos */
  const fotos = (D.fotos || []).filter(Boolean).map(f => typeof f === 'string' ? { src: f } : f);
  const img = (f, attrs) => `<img src="${esc(f.src)}"${f.srcset ? ` srcset="${esc(f.srcset)}" sizes="${attrs.sizes || '100vw'}"` : ''}${f.w ? ` width="${f.w}" height="${f.h}"` : ''} alt="${esc(attrs.alt || '')}" ${attrs.lazy ? 'loading="lazy" decoding="async"' : 'fetchpriority="high"'}>`;
  const marca = D.logo
    ? `<img class="logo-img" src="${esc(D.logo)}" alt="">`
    : `<span class="mono" aria-hidden="true">${esc(iniciais)}</span>`;

  const nav = `
  <header class="nav" id="topo">
    <div class="wrap nav-in">
      <a class="brand" href="#inicio">${marca}<span>${esc(D.nome)}</span></a>
      <nav aria-label="Seções"><a href="#servicos">Serviços</a><a href="#agendar">${esc(D.nav || 'Agendar')}</a><a href="#contato">Contato</a></nav>
      <a class="btn sm" href="${linkZap()}" target="_blank" rel="noopener">${window.ZAP}<span>WhatsApp</span></a>
    </div>
  </header>`;

  const chips = [
    onde && `<span class="chip">${ico('pino')}${esc(onde)}</span>`,
    D.horarios && D.horarios[0] && `<span class="chip">${ico('relogio')}${esc(D.horarios[0][0])}: ${esc(D.horarios[0][1])}</span>`,
    D.avaliacoes && D.avaliacoes.nota && `<span class="chip">${ico('estrela', 'fill')}${esc(D.avaliacoes.nota)} no Google${D.avaliacoes.total ? ` (${esc(D.avaliacoes.total)} avaliações)` : ''}</span>`
  ].filter(Boolean).join('');

  const arte = fotos[0]
    ? `<figure class="hero-foto">${img(fotos[0], { alt: D.nome, sizes: '(max-width:900px) 100vw, 45vw' })}</figure>`
    : `<div class="hero-arte" aria-hidden="true">
        <div class="orb"></div>
        <div class="anel a1"></div><div class="anel a2"></div><div class="anel a3"></div>
        ${ico(D.icone, 'grande')}
        <span class="sat s1">${ico(D.icone)}</span><span class="sat s2">${ico('check')}</span><span class="sat s3">${ico('relogio')}</span>
      </div>`;

  const hero = `
  <section class="hero" id="inicio">
    <div class="padrao" aria-hidden="true"></div>
    <div class="wrap hero-in">
      <div class="hero-txt">
        <p class="kicker">${esc(D.rotulo)}${onde ? ' · ' + esc(D.bairro || D.cidade) : ''}</p>
        <h1 class="r">${esc(D.nome)}</h1>
        <p class="chamada">${esc(D.chamada)}</p>
        <p class="sub">${esc(D.sub)}</p>
        <div class="acoes">
          <a class="btn" href="#agendar">${esc(D.cta)} ${ico('seta')}</a>
          <a class="btn ghost" href="${linkZap()}" target="_blank" rel="noopener">${window.ZAP}Chamar no WhatsApp</a>
        </div>
        ${chips ? `<div class="chips">${chips}</div>` : ''}
      </div>
      <div class="hero-vis r">${arte}</div>
    </div>
  </section>`;

  const servs = D.servicos || [];
  const faixa = `<div class="faixa" aria-hidden="true"><div class="faixa-in">${[...servs, ...servs].map(s => `<span>${esc(s.nome)}</span>${ico(D.icone)}`).join('')}</div></div>`;

  const difs = `
  <section class="sec difs">
    <div class="wrap grid3">
      ${(D.diferenciais || []).map((d, i) => `<article class="dif r"><span class="num">0${i + 1}</span><h3>${esc(d.t)}</h3><p>${esc(d.d)}</p></article>`).join('')}
    </div>
  </section>`;

  const servicos = `
  <section class="sec" id="servicos">
    <div class="wrap">
      <div class="cab r"><p class="kicker">Serviços</p><h2>O que a gente faz por você</h2></div>
      <div class="servs">
        ${servs.map((s, i) => `
        <article class="serv r" style="--d:${(i % 3) * 70}ms">
          <div class="serv-top">${ico(D.icone)}${s.preco ? `<span class="preco">${/^\d/.test(s.preco) ? 'R$ ' : ''}${esc(s.preco)}</span>` : ''}</div>
          <h3>${esc(s.nome)}</h3>
          ${s.desc || s.preco ? `<p>${esc(s.desc || '')}${s.preco ? `<span class="preco-cel"> · ${/^\d/.test(s.preco) ? 'R$ ' : ''}${esc(s.preco)}</span>` : ''}</p>` : ''}
          <a class="link" href="#agendar" data-servico="${esc(s.nome)}">${esc(D.nav || 'Agendar')} ${ico('seta')}</a>
        </article>`).join('')}
      </div>
    </div>
  </section>`;

  const galeria = fotos.length > 1 ? `
  <section class="sec" id="fotos">
    <div class="wrap">
      <div class="cab r"><p class="kicker">Por dentro</p><h2>Um pouco do nosso dia a dia</h2></div>
      <div class="gal">${fotos.slice(1, 7).map(f => `<figure class="r">${img(f, { lazy: true, sizes: '(max-width:600px) 50vw, 33vw' })}</figure>`).join('')}</div>
    </div>
  </section>` : '';

  const sobre = D.sobre ? `
  <section class="sec sobre">
    <div class="wrap estreito r"><p class="kicker">Quem somos</p><p class="sobre-txt">${esc(D.sobre)}</p></div>
  </section>` : '';

  const aval = D.avaliacoes && D.avaliacoes.nota ? `
  <section class="sec aval">
    <div class="wrap aval-in r">
      <div class="nota"><strong>${esc(D.avaliacoes.nota)}</strong><span class="estrelas">${ico('estrela', 'fill').repeat(5)}</span></div>
      <p>${D.avaliacoes.total ? `${esc(D.avaliacoes.total)} avaliações no Google` : 'Avaliação no Google'}${D.avaliacoes.url ? ` · <a href="${esc(D.avaliacoes.url)}" target="_blank" rel="noopener">ver avaliações</a>` : ''}</p>
    </div>
  </section>` : '';

  /* formulário: monta a mensagem e abre o WhatsApp do negócio */
  const campo = {
    servico: () => `<label>O que você precisa<select name="servico">${servs.map(s => `<option>${esc(s.nome)}</option>`).join('')}<option>Outro / tirar dúvida</option></select></label>`,
    nome: () => `<label>Seu nome<input name="nome" autocomplete="name" placeholder="Como podemos te chamar?" required></label>`,
    dia: () => `<label>Dia preferido<input name="dia" type="date"></label>`,
    periodo: () => `<label>Período<select name="periodo"><option>Manhã</option><option>Tarde</option><option>Noite</option><option>Qualquer horário</option></select></label>`,
    carro: () => `<label>Carro<input name="carro" placeholder="Modelo e ano"></label>`,
    pet: () => `<label>Nome e porte do pet<input name="pet" placeholder="Ex.: Thor, porte médio"></label>`,
    relato: () => `<label class="cheio">Conta pra gente<textarea name="relato" rows="3" placeholder="Escreve aqui em poucas palavras"></textarea></label>`
  };
  const form = W ? W.html(D, { esc, ico, zap, linkZap }) : `
  <section class="sec agendar" id="agendar">
    <div class="wrap ag-in">
      <div class="ag-txt r">
        <p class="kicker">${esc(D.cta)}</p>
        <h2>${esc(D.form.titulo)}</h2>
        <p>Preenche em 20 segundos e a mensagem já chega pronta no nosso WhatsApp. A gente responde e confirma com você.</p>
        <ul class="passos">
          <li>${ico('check')}Escolhe o serviço</li><li>${ico('check')}Manda pelo WhatsApp</li><li>${ico('check')}A gente confirma</li>
        </ul>
      </div>
      <form class="ag-form r" id="form">
        ${D.form.campos.map(k => campo[k] ? campo[k]() : '').join('')}
        <button class="btn cheio" type="submit">${window.ZAP}Enviar pelo WhatsApp</button>
      </form>
    </div>
  </section>`;

  const faq = `
  <section class="sec" id="duvidas">
    <div class="wrap estreito">
      <div class="cab r"><p class="kicker">Dúvidas</p><h2>Perguntas frequentes</h2></div>
      ${(D.faq || []).map(f => `<details class="faq r"><summary>${esc(f.p)}<span aria-hidden="true">+</span></summary><p>${esc(f.r)}</p></details>`).join('')}
    </div>
  </section>`;

  const horas = D.horarios && D.horarios.length
    ? `<dl class="horas">${D.horarios.map(h => `<div><dt>${esc(h[0])}</dt><dd>${esc(h[1])}</dd></div>`).join('')}</dl>`
    : `<p class="mut">Horários pelo WhatsApp.</p>`;
  const mapa = D.endereco
    ? `<iframe class="mapa" title="Mapa" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(D.endereco + (onde ? ', ' + onde : ''))}&output=embed"></iframe>`
    : '';
  const ig = D.instagram ? D.instagram.replace(/^@/, '') : '';
  const contato = `
  <section class="sec contato" id="contato">
    <div class="wrap ct-in${mapa ? '' : ' so-txt'}">
      <div class="ct-txt r">
        <p class="kicker">Contato</p>
        <h2>Vem pra cá</h2>
        ${D.endereco ? `<p class="end">${ico('pino')}<span>${esc(D.endereco)}${onde ? `<br><small>${esc(onde)}</small>` : ''}</span></p>` : onde ? `<p class="end">${ico('pino')}<span>${esc(onde)}</span></p>` : ''}
        ${horas}
        <div class="ct-links">
          ${temZap ? `<a href="${linkZap()}" target="_blank" rel="noopener">${window.ZAP}WhatsApp</a>` : ''}
          ${D.telefone ? `<a href="tel:${esc(String(D.telefone).replace(/\D/g, ''))}">${ico('fone')}${esc(D.telefone)}</a>` : ''}
          ${ig ? `<a href="https://instagram.com/${esc(ig)}" target="_blank" rel="noopener">${ico('insta')}@${esc(ig)}</a>` : ''}
          ${D.endereco ? `<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(D.endereco + (onde ? ', ' + onde : ''))}" target="_blank" rel="noopener">${ico('seta')}Como chegar</a>` : ''}
        </div>
      </div>
      ${mapa ? `<div class="r">${mapa}</div>` : ''}
    </div>
  </section>`;

  const rodape = `
  <footer class="rodape">
    <div class="wrap rod-in">
      <span class="brand">${marca}<span>${esc(D.nome)}</span></span>
      <small>© ${new Date().getFullYear()} ${esc(D.nome)}${onde ? ' · ' + esc(onde) : ''}</small>
      <small class="feito">Site por <a href="https://scroll-house.pages.dev" target="_blank" rel="noopener">Scroll House</a></small>
    </div>
  </footer>
  <a class="zap-flut" href="${linkZap()}" target="_blank" rel="noopener" aria-label="Chamar no WhatsApp">${window.ZAP}</a>`;

  const previa = L.previa === false ? '' : `
  <aside class="selo" role="note">
    <svg class="selo-mk" viewBox="30 20 780 925" aria-hidden="true"><clipPath id="selo-c"><rect width="320" height="960"/><rect x="520" width="320" height="960"/><rect width="840" height="380"/><rect y="700" width="840" height="260"/></clipPath><g fill="none" stroke="#fff" stroke-width="52" stroke-miterlimit="4" clip-path="url(#selo-c)"><path d="M370 625.7 62 450V262L420 52 602 158V88H707V219L778 260V522L657 452V340L420 202 178 342 370 453"/><path d="M470 471 778 650V726M62 729V548L178 615V768L420 908 657 770V700L470 591"/></g><rect x="356" y="362" width="128" height="376" rx="64" fill="none" stroke="#10B981" stroke-width="40"/></svg><p><b>Modelo demonstrativo</b> <span>— Scroll House</span></p>
    <a href="${zap(SH_ZAP, L.modelo ? `Oi, Juliatti! Vi o modelo de site de ${D.rotulo.toLowerCase()} e quero um assim pro meu negócio.` : `Oi, Juliatti! Vi o modelo de site da ${D.nome} e quero um assim pro meu negócio.`)}" target="_blank" rel="noopener">Quero um site assim para o meu negócio</a>
  </aside>`;

  document.body.innerHTML = nav + '<main>' + hero + faixa + difs + servicos + galeria + sobre + aval + form + faq + contato + '</main>' + rodape + previa;
  if (previa) document.body.classList.add('com-selo');
  } /* fim da montagem */

  window.KIT = { D, L, esc, ico, linkZap, iniciais: siglas };

  /* comportamento */
  const navEl = document.querySelector('.nav');
  const onScroll = () => navEl.classList.toggle('rolou', scrollY > 20);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.r').forEach(el => io.observe(el));

  if (W) document.querySelectorAll(`[data-w="${D.widget}"]`).forEach(el => { if (el.classList.contains('ag-box')) W.init(el, D, { esc, ico, zap, linkZap }); });
  if (W) document.querySelectorAll('[data-servico]').forEach(a => a.addEventListener('click', () => {
    const o = [...document.querySelectorAll('.opc[data-campo="serv"], .cfg-item')].find(x => x.textContent.trim().startsWith(a.dataset.servico));
    if (!o) return;
    if (o.matches('.cfg-item')) { const i = o.querySelector('input'); if (!i.checked) i.click(); } else o.click();
  }));
  const f = document.getElementById('form');
  if (f) {
  const hoje = new Date(); const di = f.querySelector('[name=dia]');
  if (di) di.min = hoje.toISOString().slice(0, 10);
  document.querySelectorAll('[data-servico]').forEach(a => a.addEventListener('click', () => {
    const s = f.querySelector('[name=servico]'); if (s) s.value = a.dataset.servico;
  }));
  f.addEventListener('submit', e => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(f));
    const dia = v.dia ? new Date(v.dia + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }) : '';
    const linhas = [
      `Olá, ${D.nome}! Vim pelo site.`,
      v.nome && `Meu nome é ${v.nome}.`,
      v.servico && `Quero: ${v.servico}.`,
      v.carro && `Carro: ${v.carro}.`,
      v.pet && `Pet: ${v.pet}.`,
      dia && `Dia: ${dia}${v.periodo ? ', ' + v.periodo.toLowerCase() : ''}.`,
      !dia && v.periodo && `Período: ${v.periodo.toLowerCase()}.`,
      v.relato && v.relato
    ].filter(Boolean).join('\n');
    if (temZap) window.open(zap(D.whatsapp, linhas), '_blank', 'noopener');
  });

  }
})();
