// Scroll House: site comercial
(function () {
  // ===== WhatsApp =====
  const WA = '5511994200693';
  const EMAIL = 'gabrieljuliattip@gmail.com'; // e-mail de contato; vazio, a opção de e-mail não aparece
  const ROOT = new URL('.', document.currentScript.src).href; // pasta do site, para funcionar também em /projetos/
  const waLink = msg => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;

  // ===== Projetos (edite aqui; aparecem em projetos/index.html) =====
  // live: link "Ver ao vivo". Sem live, o botão vira "Pedir uma demonstração" no WhatsApp.
  const PROJECTS = [
    { name: 'Scuba Flow', niche: 'Escola de mergulho', type: 'Sistema de gestão', img: 'img/scubaflow.jpg', url: 'app.scubaflow',
      problem: 'Alunos, turmas, viagens e pagamentos espalhados entre caderno, planilha e conversa de WhatsApp.',
      solution: 'Um sistema só para a escola inteira: painel com metas do mês, turmas, viagens, venda rápida e financeiro.',
      chips: ['Painel de metas', 'Turmas e viagens', 'Financeiro'] },
    { name: 'Lentix', niche: 'Ótica', type: 'Sistema de gestão', img: 'img/lentix.jpg', url: 'app.lentix',
      problem: 'Receitas, vendas e estoque em lugares diferentes, e nenhuma visão clara do faturamento.',
      solution: 'Clientes, agenda, vendas, estoque e faturamento num painel só, com lista de aniversariantes pronta pro WhatsApp.',
      chips: ['Painel de vendas', 'Estoque', 'Aniversariantes'] },
    { name: 'Dikebras', niche: 'Barbearia, bar e sinuca', type: 'Site com agendamento', img: 'img/dikebras.jpg', url: 'dikebras', live: '/demos/dikebras/',
      problem: 'Horário marcado por telefone e plano mensal controlado no papel.',
      solution: 'Site com agendamento online, plano de assinatura, cardápio do bar e área do cliente.',
      chips: ['Agendamento online', 'Assinatura mensal', 'Área do cliente'] },
    { name: 'Navalha', niche: 'Barbearia', type: 'Site institucional', img: 'img/navalha.jpg', url: 'navalha', live: '/demos/barbearia/',
      problem: 'Uma barbearia caprichada que, na internet, parecia igual a todas as outras.',
      solution: 'Site elegante com serviços e preços, equipe e um botão de agendar sempre à mão.',
      chips: ['Serviços e preços', 'Equipe', 'Agendar horário'] },
    { name: 'Espelhado', niche: 'Estética automotiva', type: 'Site institucional', img: 'img/espelhado.jpg', url: 'espelhado', live: '/demos/estetica/',
      problem: 'Um serviço que precisa ser visto pra ser vendido.',
      solution: 'Site com antes e depois interativo, pacotes de polimento e vitrificação e avaliação agendada.',
      chips: ['Antes e depois', 'Pacotes', 'Agendar avaliação'] },
    { name: 'Raio', niche: 'Lançamento de produto', type: 'Landing page', img: 'img/raio.jpg', url: 'raio', live: '/demos/energetico/',
      problem: 'Lançar um energético novo e chamar atenção logo de cara.',
      solution: 'Página de lançamento com a lata em 3D, sabores e chamada para compra.',
      chips: ['Produto em 3D', 'Sabores', 'Compra'] }
  ];

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const box = document.getElementById('projs');
  if (box) box.innerHTML = PROJECTS.map((p, i) => {
    const n = String(i + 1).padStart(2, '0');
    const act = p.live
      ? `<a class="btn sm" href="${p.live}" target="_blank" rel="noopener">Ver ao vivo <span aria-hidden="true">↗</span></a>`
      : `<a class="btn sm ghost" data-wa="Oi, Juliatti! Vi o ${esc(p.name)} no site e queria ver uma demonstração." href="#contato">Pedir uma demonstração</a>`;
    return `<article class="proj rv">
      <div class="shot">
        <div class="bar"><i></i><i></i><i></i><span>${esc(p.url)}</span></div>
        <img src="${ROOT}${p.img}" alt="Tela do projeto ${esc(p.name)}" loading="lazy" width="1200" height="630">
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
        ${act}
      </div>
    </article>`;
  }).join('');

  // links de WhatsApp (depois de montar os projetos)
  document.querySelectorAll('[data-wa]').forEach(a => {
    a.href = waLink(a.dataset.wa);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  // e-mail de contato
  if (EMAIL) {
    document.querySelectorAll('[data-mail]').forEach(a => {
      a.href = `mailto:${EMAIL}?subject=${encodeURIComponent(a.dataset.mail)}`;
      a.hidden = false;
    });
    document.querySelectorAll('[data-mail-txt]').forEach(el => { el.textContent = EMAIL; });
    // para quem não tem programa de e-mail no computador
    document.querySelectorAll('[data-mail-copia]').forEach(b => {
      if (!navigator.clipboard) return;
      const txt = b.textContent;
      b.hidden = false;
      b.addEventListener('click', () => navigator.clipboard.writeText(EMAIL).then(() => {
        b.textContent = 'E-mail copiado';
        setTimeout(() => { b.textContent = txt; }, 2000);
      }, () => { b.textContent = EMAIL; }));
    });
  }

  // ===== Aparecer ao rolar =====
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -4% 0px', threshold: .02 });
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
    if (!steps) return;
    const r = steps.getBoundingClientRect();
    const k = Math.min(1, Math.max(0, (innerHeight * .8 - r.top) / (r.height + innerHeight * .3)));
    steps.style.setProperty('--k', k.toFixed(3));
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // ===== Menu no celular =====
  const mb = document.querySelector('.menu-b');
  const setMenu = open => { nav.classList.toggle('open', open); mb.setAttribute('aria-expanded', open); };
  mb.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.getElementById('menu').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', e => { if (!nav.contains(e.target)) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); mb.focus(); } });

  // ===== Brilho que segue o mouse nos projetos =====
  if (box && !reduce && matchMedia('(hover: hover)').matches) {
    box.addEventListener('pointermove', e => {
      const card = e.target.closest('.proj');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }
})();
