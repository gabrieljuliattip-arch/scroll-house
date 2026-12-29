/* Scroll House · liga o Estúdio (estudio.js) nas prévias feitas com o kit.
   Cores e fontes são variáveis no <html>; a proposta muda textos, ordem das seções e o layout (html[data-prop], kit.css). */
(function () {
  const K = window.KIT;
  if (!K || window.SEM_ESTUDIO) return;
  const { D, L, esc, ico, linkZap } = K;
  const raiz = document.documentElement, $ = s => document.querySelector(s);
  const VARS = ['bg', 'bg2', 'card', 'ink', 'mut', 'acc', 'acc2', 'line'];
  const orig = { tema: raiz.dataset.tema, h: raiz.style.getPropertyValue('--h'), b: raiz.style.getPropertyValue('--b') };
  VARS.forEach(v => { orig[v] = raiz.style.getPropertyValue('--' + v).trim(); });

  /* ---------- propostas ---------- */
  const T = (window.PROPOSTAS_TXT || {})[L.nicho] || {};
  const acao = D.nav || 'Agendar';
  const rot = { Agendar: ['Agendamento', 'Leva o cliente direto pra marcar horário.'], 'Orçamento': ['Orçamento', 'Leva o cliente direto pro pedido de orçamento.'], Receita: ['Receita', 'Leva o cliente a mandar a receita.'], 'Aula teste': ['Aula teste', 'Leva o aluno a marcar a primeira aula.'], 'Matrícula': ['Matrícula', 'Leva o aluno direto pra matrícula.'] }[acao] || [acao, 'Leva o cliente direto pro formulário.'];
  const propostas = [{ id: 'agenda', nome: rot[0], desc: rot[1] }];
  if (T.vitrine) propostas.push(
    { id: 'vitrine', nome: 'Vitrine', desc: 'Mostra os serviços logo na abertura.' },
    { id: 'premium', nome: 'Marca premium', desc: 'Pouco texto, muito respiro, ar de exclusivo.' },
    { id: 'direto', nome: 'Contato rápido', desc: 'O WhatsApp é a primeira coisa que aparece.' });

  const el = { chamada: $('.hero .chamada'), sub: $('.hero .sub'), b1: $('.hero .acoes .btn'), b2: $('.hero .acoes .btn.ghost') };
  const nasceu = { chamada: el.chamada.textContent, sub: el.sub.textContent, b1: el.b1.innerHTML, b1h: el.b1.getAttribute('href'), b2: el.b2.innerHTML, b2h: el.b2.getAttribute('href') };
  const main = $('main'), secoes = [...main.children], fim = $('#contato');
  const S = { hero: '.hero', faixa: '.faixa', difs: '.difs', servicos: '#servicos', fotos: '#fotos', sobre: '.sobre', aval: '.aval', transforma: '#antes-depois', agendar: '#agendar', duvidas: '#duvidas' };
  const ORDEM = {
    vitrine: ['hero', 'servicos', 'fotos', 'faixa', 'transforma', 'difs', 'aval', 'agendar', 'sobre', 'duvidas'],
    premium: ['hero', 'sobre', 'fotos', 'transforma', 'difs', 'servicos', 'aval', 'agendar', 'duvidas', 'faixa'],
    direto: ['hero', 'agendar', 'aval', 'servicos', 'transforma', 'difs', 'fotos', 'sobre', 'duvidas', 'faixa']
  };
  let lista = null;
  function fazLista() {
    if (lista) return;
    lista = document.createElement('div'); lista.className = 'hero-lista';
    lista.innerHTML = (D.servicos || []).slice(0, 4).map(s => `<a href="#servicos">${ico(D.icone)}<span><b>${esc(s.nome)}</b>${s.preco ? `<small>${/^\d/.test(s.preco) ? 'R$ ' : ''}${esc(s.preco)}</small>` : s.desc ? `<small>${esc(s.desc)}</small>` : ''}</span></a>`).join('');
    $('.hero-vis').appendChild(lista);
  }
  let prop = 'agenda';
  function botoes() {
    const zapDentro = nasceu.b2, zapHref = linkZap();
    const p = { agenda: [nasceu.b1, nasceu.b1h, zapDentro, zapHref], vitrine: [`Ver os serviços ${ico('seta')}`, '#servicos', zapDentro, zapHref], premium: [nasceu.b1, nasceu.b1h, zapDentro, zapHref], direto: [zapDentro, zapHref, nasceu.b1, nasceu.b1h] }[prop];
    [[el.b1, p[0], p[1]], [el.b2, p[2], p[3]]].forEach(([b, h, href]) => {
      b.innerHTML = h; b.setAttribute('href', href);
      if (href[0] === '#') { b.removeAttribute('target'); b.removeAttribute('rel'); } else { b.target = '_blank'; b.rel = 'noopener'; }
    });
  }
  function aplicarProposta(id) {
    prop = id;
    const t = T[id];
    el.chamada.textContent = t ? t[0] : nasceu.chamada;
    el.sub.textContent = t ? t[1] : nasceu.sub;
    if (id === 'vitrine') fazLista();
    botoes();
    const nova = ORDEM[id] ? ORDEM[id].map(k => $(S[k])).filter(Boolean) : secoes.filter(x => x !== fim);
    nova.forEach(s => main.insertBefore(s, fim));          // o contato (com o mapa) nunca sai do lugar: não recarrega
    if (id === 'agenda') delete raiz.dataset.prop; else raiz.dataset.prop = id;
    document.querySelectorAll('.r').forEach(x => { if (x.getBoundingClientRect().top < innerHeight) x.classList.add('in'); });
    dispatchEvent(new Event('scroll'));
  }

  /* ---------- nome do negócio (só nos modelos fictícios) ---------- */
  const nomeOrig = D.nome, tituloOrig = document.title, alvos = [];
  const ano = document.querySelector('.rodape small');
  function aplicarNome(nome) {
    const n = nome || nomeOrig, antes = D.nome;
    if (!alvos.length) document.querySelectorAll('.brand > span:last-child, .hero h1').forEach(x => alvos.push(x));
    alvos.forEach(x => { x.textContent = n; });
    document.querySelectorAll('.mono').forEach(m => { m.textContent = K.iniciais(n); });
    if (ano) ano.textContent = ano.textContent.replace(antes, () => n);
    document.title = tituloOrig.replace(nomeOrig, () => n);
    D.nome = n;                                            // mensagens montadas depois já saem com o nome novo
    const de = encodeURIComponent(antes), para = encodeURIComponent(n);
    document.querySelectorAll('a[href*="wa.me"]').forEach(a => { a.setAttribute('href', a.getAttribute('href').split(de).join(para)); });
    botoes();
  }

  window.ESTUDIO_SITE = {
    id: location.pathname.split('/').filter(Boolean).slice(-1)[0] || 'demo',
    nome: L.modelo ? `de ${D.rotulo.toLowerCase()}` : `da ${D.nome}`,
    modo: orig.tema === 'claro' ? 'claro' : 'escuro',
    cores: { acc: orig.acc, bg: orig.bg }, fontes: D.fontes,
    nomeEditavel: !!L.modelo, propostas, ajustar: ['.hero h1'],
    aplicarCores(p) {
      VARS.forEach(v => raiz.style.setProperty('--' + v, p ? p[v] : orig[v]));
      raiz.dataset.tema = p ? p.modo : orig.tema;
    },
    aplicarFonte(f) {
      const st = raiz.style;
      st.setProperty('--h', f ? `'${f.h}', Georgia, serif` : orig.h);
      st.setProperty('--b', f ? `'${f.b}', system-ui, sans-serif` : orig.b);
      if (f) { st.setProperty('--hw', f.w); st.setProperty('--ls', f.ls); } else { st.removeProperty('--hw'); st.removeProperty('--ls'); }
    },
    aplicarForma(r) {
      const st = raiz.style;
      if (r == null) { ['--r', '--rb', '--ri'].forEach(v => st.removeProperty(v)); return; }
      st.setProperty('--r', r + 'px'); st.setProperty('--rb', r >= 26 ? '999px' : Math.min(r, 10) + 'px'); st.setProperty('--ri', Math.min(r, 16) + 'px');
    },
    aplicarProposta, aplicarNome
  };
})();
