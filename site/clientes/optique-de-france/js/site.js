/* ==========================================================
   Optique de France — comportamento do site (sem dependências)
   menu, topo, animações de entrada, mapa, agendamento → WhatsApp,
   medição de cliques (dataLayer do Google Tag Manager)
   ========================================================== */
(function () {
  var WA = '5511993483163';
  var root = document.documentElement;
  window.dataLayer = window.dataLayer || [];
  function track(evento, extra) {
    var o = { event: evento }; for (var k in extra || {}) o[k] = extra[k];
    window.dataLayer.push(o);
  }

  /* Topo fica sólido depois do início */
  var top = document.getElementById('top');
  function onScroll() { if (top) top.classList.toggle('solid', window.scrollY > 40 || document.body.classList.contains('menu-open')); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Menu do celular */
  var btn = document.querySelector('.menu-btn');
  if (btn) {
    var setMenu = function (open) {
      document.body.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      onScroll();
    };
    btn.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
    document.querySelectorAll('.drawer a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* Entrada suave das seções */
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add('in'); });

  /* Ano no rodapé */
  document.querySelectorAll('[data-year]').forEach(function (s) { s.textContent = new Date().getFullYear(); });

  /* Links de WhatsApp com mensagem pronta */
  document.querySelectorAll('a[data-wa]').forEach(function (a) {
    a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Olá! Vim pelo site da Optique de France e gostaria de atendimento.');
    a.target = '_blank'; a.rel = 'noopener';
  });

  /* Medição de cliques */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-track]');
    if (a) track('clique_' + a.getAttribute('data-track'), { destino: a.href || '' });
  });

  /* Brilhos do fundo da abertura (luzes da cidade fora de foco) */
  var bokeh = document.querySelector('.bokeh');
  if (bokeh) {
    var n = window.innerWidth < 700 ? 10 : 18, s = 3;
    var rnd = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (var i = 0; i < n; i++) {
      var d = 20 + rnd() * 90, el = document.createElement('i');
      el.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (rnd() * 100) + '%;top:' + (rnd() * 100) + '%;animation-delay:-' + (rnd() * 14) + 's;opacity:' + (0.15 + rnd() * 0.4);
      bokeh.appendChild(el);
    }
  }

  /* Mapa: carrega só quando a pessoa pede (ou quando chega perto, no computador) */
  var map = document.querySelector('[data-map]');
  if (map) {
    var loadMap = function () {
      if (map.querySelector('iframe')) return;
      var f = document.createElement('iframe');
      f.title = 'Mapa: Optique de France, Alameda Campinas, 1112';
      f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      f.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Optique de France, Alameda Campinas, 1112, Jardim Paulista, São Paulo') + '&output=embed';
      map.appendChild(f); track('mapa_aberto');
    };
    var mb = map.querySelector('[data-map-btn]'); if (mb) mb.addEventListener('click', loadMap);
    if ('IntersectionObserver' in window && window.matchMedia('(min-width: 960px)').matches) {
      var mio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { loadMap(); mio.disconnect(); } }, { rootMargin: '200px' });
      mio.observe(map);
    }
  }

  /* Agendamento → WhatsApp com mensagem pronta */
  var form = document.getElementById('form-agendar');
  if (form) {
    var dia = form.querySelector('#f-dia');
    var hoje = new Date(); hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset());
    if (dia) dia.min = hoje.toISOString().slice(0, 10);
    var tel = form.querySelector('#f-wa');
    tel.addEventListener('input', function () {
      var d = tel.value.replace(/\D/g, '').slice(0, 11), o = d;
      if (d.length > 2) o = '(' + d.slice(0, 2) + ') ' + d.slice(2);
      if (d.length > 7) o = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4);
      tel.value = o;
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = form.querySelector('.form-msg'), erro = '';
      var nome = form.nome.value.trim(), fone = tel.value.replace(/\D/g, ''), serv = form.servico.value, d = form.dia.value;
      var per = (form.querySelector('input[name=periodo]:checked') || {}).value || '';
      form.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });
      if (!nome) { erro = 'Digite seu nome.'; form.nome.setAttribute('aria-invalid', 'true'); }
      else if (fone.length < 10) { erro = 'Confira o número de WhatsApp com DDD.'; tel.setAttribute('aria-invalid', 'true'); }
      else if (!serv) { erro = 'Escolha o serviço.'; form.servico.setAttribute('aria-invalid', 'true'); }
      else if (!d) { erro = 'Escolha o dia.'; form.dia.setAttribute('aria-invalid', 'true'); }
      else if (!form.querySelector('#f-ok').checked) { erro = 'Marque a concordância para seguir.'; }
      msg.textContent = erro;
      if (erro) return;
      var p = d.split('-'), data = p[2] + '/' + p[1] + '/' + p[0];
      var texto = 'Olá! Gostaria de agendar pelo site da Optique de France.\n\n' +
        'Nome: ' + nome + '\nWhatsApp: ' + tel.value + '\nServiço: ' + serv + '\nDia: ' + data + ' (' + per + ')';
      track('agendamento_enviado', { servico: serv });
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    });
  }
})();
