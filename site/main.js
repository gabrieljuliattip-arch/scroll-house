// Scroll-House: site comercial
(function () {
  // ===== WhatsApp =====
  const WA = '5511994200693';
  const waLink = msg => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;

  // ===== Projetos (edite aqui) =====
  // live: link "Ver ao vivo". Sem live, o botão vira "Pedir uma demonstração" no WhatsApp.
  const PROJECTS = [
    { name: 'Scuba Flow', short: 'Organiza alunos, turmas, viagens e financeiro da escola num lugar só.', niche: 'Escola de mergulho', type: 'Sistema de gestão', img: 'img/scubaflow.jpg', video: 'scubaflow', url: 'app.scubaflow',
      problem: 'Alunos, turmas, viagens e pagamentos espalhados entre caderno, planilha e conversa de WhatsApp.',
      solution: 'Um sistema só para a escola inteira: painel com metas do mês, turmas, viagens, venda rápida e financeiro.',
      chips: ['Painel de metas', 'Turmas e viagens', 'Financeiro'] },
    { name: 'Lentix', short: 'Clientes, vendas, estoque e faturamento da ótica num painel só.', niche: 'Ótica', type: 'Sistema de gestão', img: 'img/lentix.jpg', video: 'lentix', url: 'app.lentix',
      problem: 'Receitas, vendas e estoque em lugares diferentes, e nenhuma visão clara do faturamento.',
      solution: 'Clientes, agenda, vendas, estoque e faturamento num painel só, com lista de aniversariantes pronta pro WhatsApp.',
      chips: ['Painel de vendas', 'Estoque', 'Aniversariantes'] },
    { name: 'Dikebras', short: 'Agendamento online, plano mensal e área do cliente pra barbearia com bar e sinuca.', niche: 'Barbearia, bar e sinuca', type: 'Site com agendamento', img: 'img/dikebras.jpg', video: 'dikebras', url: 'dikebras', live: '/demos/dikebras/',
      problem: 'Horário marcado por telefone e plano mensal controlado no papel.',
      solution: 'Site com agendamento online, plano de assinatura, cardápio do bar e área do cliente.',
      chips: ['Agendamento online', 'Assinatura mensal', 'Área do cliente'] },
    { name: 'Navalha', short: 'Site elegante com serviços, equipe e agendamento sempre à mão.', niche: 'Barbearia', type: 'Site institucional', img: 'img/navalha.jpg', video: 'navalha', url: 'navalha', live: '/demos/barbearia/',
      problem: 'Uma barbearia caprichada que, na internet, parecia igual a todas as outras.',
      solution: 'Site elegante com serviços e preços, equipe e um botão de agendar sempre à mão.',
      chips: ['Serviços e preços', 'Equipe', 'Agendar horário'] },
    { name: 'Espelhado', short: 'Antes e depois interativo e avaliação agendada pra estética automotiva.', niche: 'Estética automotiva', type: 'Site institucional', img: 'img/espelhado.jpg', video: 'espelhado', url: 'espelhado', live: '/demos/estetica/',
      problem: 'Um serviço que precisa ser visto pra ser vendido.',
      solution: 'Site com antes e depois interativo, pacotes de polimento e vitrificação e avaliação agendada.',
      chips: ['Antes e depois', 'Pacotes', 'Agendar avaliação'] },
    { name: 'Raio', short: 'Página de lançamento com a lata em 3D, sabores e compra.', niche: 'Lançamento de produto', type: 'Landing page', img: 'img/raio.jpg', video: 'raio', url: 'raio', live: '/demos/energetico/',
      problem: 'Lançar um energético novo e chamar atenção logo de cara.',
      solution: 'Página de lançamento com a lata em 3D, sabores e chamada para compra.',
      chips: ['Produto em 3D', 'Sabores', 'Compra'] }
  ];

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const box = document.getElementById('projs');
  // Prévia de layouts: ?v=atual | vitrine | grade
  const V = (new URLSearchParams(location.search).get('v') || 'atual').replace(/[^a-z]/g, '');
  box.classList.add('v-' + V);
  const action = p => p.live
    ? `<a class="btn sm" href="${p.live}" target="_blank" rel="noopener">Ver ao vivo <span aria-hidden="true">↗</span></a>`
    : `<a class="btn sm ghost" data-wa="Oi, Juliatti! Vi o ${esc(p.name)} no site e queria ver uma demonstração." href="#contato">Pedir uma demonstração</a>`;
  // Vídeo do projeto rodando (toca só quando aparece na tela). Sem vídeo, usa o print.
  const img = p => p.video
    ? `<video class="pvid" muted loop playsinline preload="none" poster="video/${p.video}.jpg" aria-label="Vídeo do projeto ${esc(p.name)} em uso"><source src="video/${p.video}.mp4" type="video/mp4"></video>`
    : `<img src="${p.img}" alt="Tela do projeto ${esc(p.name)}" loading="lazy" width="1200" height="545">`;
  box.innerHTML = PROJECTS.map((p, i) => {
    const n = String(i + 1).padStart(2, '0');
    if (V === 'vitrine') return `<article class="pv rv">
      <header class="pv-head">
        <div><p class="pn"><span>${n}</span>${esc(p.niche)} · ${esc(p.type)}</p><h3>${esc(p.name)}</h3></div>
        <div class="pv-side"><p>${esc(p.short)}</p>${action(p)}</div>
      </header>
      <div class="pv-img">${img(p)}</div>
    </article>`;
    if (V === 'grade') return `<article class="pg rv">
      <div class="pg-img">${img(p)}</div>
      <div class="pg-info">
        <p class="pn"><span>${n}</span>${esc(p.niche)}</p>
        <h3>${esc(p.name)}</h3>
        <p class="pg-txt">${esc(p.short)}</p>
        ${action(p)}
      </div>
    </article>`;
    return `<article class="proj rv">
      <div class="shot">
        <div class="bar"><i></i><i></i><i></i><span>${esc(p.url)}</span></div>
        ${img(p)}
      </div>
      <div class="info">
        <p class="pn"><span>${n}</span>${esc(p.niche)}</p>
        <h3>${esc(p.name)}</h3>
        <p class="ptype">${esc(p.type)}</p>
        <dl>
          <dt>O desafio</dt><dd>${esc(p.problem)}</dd>
          <dt>O que eu fiz</dt><dd>${esc(p.solution)}</dd>
        </dl>
        <ul class="chips">${p.chips.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
        ${action(p)}
      </div>
    </article>`;
  }).join('');

  // vídeos: tocam quando aparecem, pausam quando saem da tela
  const vids = box.querySelectorAll('video');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const vo = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause();
    }), { threshold: .35 });
    vids.forEach(v => vo.observe(v));
  }

  // links de WhatsApp (depois de montar os projetos)
  document.querySelectorAll('[data-wa]').forEach(a => {
    a.href = waLink(a.dataset.wa);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  // ===== Aparecer ao rolar =====
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: .12 });
    items.forEach(el => io.observe(el));
  }

  // ===== Menu, botão flutuante e linha dos passos =====
  const nav = document.querySelector('.nav');
  const fl = document.querySelector('.wa-float');
  const steps = document.getElementById('steps');
  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 20);
    fl.classList.toggle('show', y > innerHeight * .7);
    const r = steps.getBoundingClientRect();
    const k = Math.min(1, Math.max(0, (innerHeight * .8 - r.top) / (r.height + innerHeight * .3)));
    steps.style.setProperty('--k', k.toFixed(3));
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // ===== Brilho que segue o mouse nos projetos =====
  if (!reduce && matchMedia('(hover: hover)').matches) {
    box.addEventListener('pointermove', e => {
      const card = e.target.closest('.proj');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }
})();
