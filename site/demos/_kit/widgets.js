/* Scroll-House · recursos interativos por nicho
   Cada recurso tem html(D, h) (vai pré-renderizado no HTML) e init(raiz, D, h) (comportamento).
   h = { esc, ico, zap, linkZap }. Nada aqui grava dados: tudo termina numa mensagem pronta no WhatsApp do negócio. */
window.SH_WIDGETS = (function () {
  const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const hash = s => { let x = 2166136261; for (const c of s) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return (x >>> 0) / 4294967295; };
  const txtTopo = (D, h, kicker, titulo, texto, passos) => `
      <div class="ag-txt">
        <p class="kicker">${h.esc(kicker)}</p>
        <h2>${h.esc(titulo)}</h2>
        <p>${h.esc(texto)}</p>
        <ul class="passos">${passos.map(p => `<li>${h.ico('check')}${h.esc(p)}</li>`).join('')}</ul>
      </div>`;
  const chip = (campo, valor, rotulo, extra, on) =>
    `<button type="button" class="opc${on ? ' on' : ''}" data-campo="${campo}" data-v="${valor}" aria-pressed="${on ? 'true' : 'false'}">${rotulo}${extra ? `<small>${extra}</small>` : ''}</button>`;
  const ligaOpcoes = (raiz, campo, cb) => raiz.querySelectorAll(`.opc[data-campo="${campo}"]`).forEach(b => b.addEventListener('click', () => {
    raiz.querySelectorAll(`.opc[data-campo="${campo}"]`).forEach(o => { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', o === b); });
    cb(b.dataset.v, b);
  }));

  /* ---------- 1. pré-agendamento por profissional e horário ---------- */
  const agenda = {
    html(D, h) {
      const equipe = (D.equipe && D.equipe.length) ? ['Tanto faz', ...D.equipe] : ['Primeiro disponível'];
      const servs = D.servicos || [];
      return `
  <section class="sec agendar" id="agendar">
    <div class="wrap ag-in">
      ${txtTopo(D, h, D.cta, D.form.titulo, 'Escolhe quem vai te atender, o serviço e o horário. A confirmação chega pelo nosso WhatsApp.', ['Profissional e serviço', 'Dia e horário livre', 'Confirma no WhatsApp'])}
      <div class="ag-box" data-w="agenda">
        <p class="ag-passo"><span>1</span>Com quem</p>
        <div class="opcs">${equipe.map((p, i) => chip('prof', h.esc(p), h.esc(p), '', i === 0)).join('')}</div>
        <p class="ag-passo"><span>2</span>Serviço</p>
        <div class="opcs">${servs.map((s, i) => chip('serv', i, h.esc(s.nome), `${s.dur || (i % 3 === 2 ? 60 : 30)} min${s.preco ? ' · R$ ' + h.esc(s.preco) : ''}`, i === 0)).join('')}</div>
        <p class="ag-passo"><span>3</span>Dia e horário</p>
        <div class="dias" role="group" aria-label="Dia"></div>
        <div class="slots" role="group" aria-label="Horário"><p class="mut">Escolha o dia pra ver os horários.</p></div>
        <div class="resumo">
          <p class="resumo-txt">Escolha um horário</p>
          <input class="campo" name="nome" autocomplete="given-name" placeholder="Seu nome">
          <a class="btn cheio" data-zap href="${h.linkZap()}" target="_blank" rel="noopener">${window.ZAP}Confirmar pelo WhatsApp</a>
        </div>
        <p class="nota-demo">Agenda de demonstração: o horário é confirmado pelo WhatsApp.</p>
      </div>
    </div>
  </section>`;
    },
    init(raiz, D, h) {
      const servs = D.servicos || [];
      const fechado = D.fechado || [0];
      const [ini, fim] = D.agendaHoras || [9, 19];
      const st = { prof: raiz.querySelector('.opc[data-campo="prof"]').dataset.v, serv: 0, dia: null, hora: null };
      const elDias = raiz.querySelector('.dias'), elSlots = raiz.querySelector('.slots');
      const elRes = raiz.querySelector('.resumo-txt'), elZap = raiz.querySelector('[data-zap]'), elNome = raiz.querySelector('[name=nome]');
      const dur = () => (servs[st.serv] && servs[st.serv].dur) || (st.serv % 3 === 2 ? 60 : 30);
      const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
      const dias = [];
      for (let i = 0; dias.length < 7 && i < 14; i++) { const d = new Date(hoje); d.setDate(d.getDate() + i); if (!fechado.includes(d.getDay())) dias.push(d); }
      elDias.innerHTML = dias.map((d, i) => `<button type="button" class="dia" data-i="${i}"><small>${i === 0 && d.getTime() === hoje.getTime() ? 'hoje' : DIAS[d.getDay()]}</small><b>${d.getDate()}</b></button>`).join('');
      const fmt = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      const slots = () => {
        if (st.dia == null) return;
        const d = dias[st.dia], agora = new Date(), lista = [];
        for (let m = ini * 60; m + dur() <= fim * 60; m += 30) {
          const passou = d.getTime() === hoje.getTime() && m <= agora.getHours() * 60 + agora.getMinutes() + 30;
          const ocupado = passou || hash(d.toDateString() + st.prof + m) < .34;
          lista.push(`<button type="button" class="slot${st.hora === m ? ' on' : ''}" data-m="${m}"${ocupado ? ' disabled' : ''}>${fmt(m)}</button>`);
        }
        elSlots.innerHTML = lista.join('') || '<p class="mut">Sem horários nesse dia.</p>';
        elSlots.querySelectorAll('.slot:not([disabled])').forEach(b => b.addEventListener('click', () => { st.hora = +b.dataset.m; slots(); resumo(); }));
      };
      const resumo = () => {
        const s = servs[st.serv] ? servs[st.serv].nome : 'Horário';
        const d = st.dia != null ? dias[st.dia] : null;
        const quando = d && st.hora != null ? `${DIAS[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1} às ${fmt(st.hora)}` : '';
        elRes.innerHTML = quando ? `<b>${h.esc(s)}</b> com ${h.esc(st.prof.toLowerCase() === 'tanto faz' || st.prof === 'Primeiro disponível' ? 'quem estiver livre' : st.prof)}<br>${quando}` : 'Escolha um horário';
        raiz.classList.toggle('pronto', !!quando);
        const msg = [`Olá, ${D.nome}! Vim pelo site e quero agendar.`, elNome.value && `Nome: ${elNome.value}`, `Serviço: ${s}`,
          st.prof && !/tanto faz|primeiro/i.test(st.prof) && `Profissional: ${st.prof}`, quando && `Horário: ${quando}`].filter(Boolean).join('\n');
        elZap.href = h.linkZap(msg);
      };
      ligaOpcoes(raiz, 'prof', v => { st.prof = v; st.hora = null; slots(); resumo(); });
      ligaOpcoes(raiz, 'serv', v => { st.serv = +v; st.hora = null; slots(); resumo(); });
      elDias.querySelectorAll('.dia').forEach(b => b.addEventListener('click', () => {
        elDias.querySelectorAll('.dia').forEach(x => x.classList.toggle('on', x === b)); st.dia = +b.dataset.i; st.hora = null; slots(); resumo();
      }));
      elNome.addEventListener('input', resumo);
      elDias.querySelector('.dia').click();
    }
  };

  /* ---------- 2. configurador de serviços + antes/depois no scroll ---------- */
  const carro = (id) => `
    <svg class="carro" viewBox="0 0 600 230" role="img" aria-label="Pintura antes e depois do polimento">
      <defs>
        <clipPath id="cc${id}"><path d="M34 166c0-20 14-36 52-44l92-12c26-28 66-48 128-50h70c44 2 82 22 110 50l52 8c24 4 40 18 40 40v14c0 6-4 10-10 10H44c-6 0-10-4-10-10z"/></clipPath>
        <linearGradient id="lp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc9ff"/><stop offset=".38" stop-color="#2563eb"/><stop offset=".62" stop-color="#0b1f4d"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient>
        <linearGradient id="lr${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <filter id="ft${id}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .52  0 0 0 0 .56  0 0 0 .55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
      </defs>
      <g clip-path="url(#cc${id})">
        <rect width="600" height="230" fill="#3d4452"/>
        <rect width="600" height="230" fill="#000" filter="url(#ft${id})"/>
        <g fill="none" stroke="#8b93a3" stroke-opacity=".35" stroke-width="1">
          <circle cx="250" cy="120" r="40"/><circle cx="250" cy="120" r="58"/><circle cx="400" cy="140" r="30"/><circle cx="400" cy="140" r="46"/><circle cx="150" cy="150" r="22"/><path d="M90 140l60-14M300 90l90 6M430 120l70 10"/>
        </g>
        <g class="polido">
          <rect width="600" height="230" fill="url(#lp${id})"/>
          <path d="M0 112h600v6H0z" fill="#dbeafe" opacity=".55"/>
          <rect class="reflexo" x="-160" y="0" width="140" height="230" fill="url(#lr${id})" transform="skewX(-18)"/>
        </g>
      </g>
      <path d="M196 110c24-22 60-38 110-40h66c38 2 70 18 96 40z" fill="#0b1220" opacity=".88"/>
      <path d="M322 70v40" stroke="#3d4452" stroke-width="5"/>
      <g fill="#0b0d12"><circle cx="150" cy="176" r="38"/><circle cx="468" cy="176" r="38"/></g>
      <g fill="none" stroke="#a7b0bf" stroke-width="5"><circle cx="150" cy="176" r="21"/><circle cx="468" cy="176" r="21"/></g>
    </svg>`;
  const configurador = {
    html(D, h) {
      const servs = D.servicos || [];
      return `
  <section class="transforma" id="antes-depois" data-w="transforma">
    <div class="tr-fixo">
      <div class="wrap tr-in">
        <div class="tr-txt">
          <p class="kicker">Antes e depois</p>
          <h2>Role a página e veja a pintura voltar a brilhar</h2>
          <p class="mut">Do fosco cheio de marca de lavagem ao espelhado. Arraste a linha pra comparar.</p>
          <div class="tr-medidor"><span>Fosco</span><i><b></b></i><span>Espelhado</span></div>
        </div>
        <div class="tr-vis" style="--p:50%">
          <div class="tr-camadas">${carro('a')}<div class="tr-depois">${carro('b')}</div></div>
          <div class="tr-linha" role="slider" tabindex="0" aria-label="Comparar antes e depois" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><span>‹ ›</span></div>
          <span class="tr-tag a">Antes</span><span class="tr-tag d">Depois</span>
        </div>
      </div>
    </div>
  </section>
  <section class="sec agendar" id="agendar">
    <div class="wrap ag-in">
      ${txtTopo(D, h, 'Monte seu serviço', 'Escolha o que seu carro precisa', 'Marque os serviços, veja o tempo estimado e mande tudo pronto pelo WhatsApp. O valor final depende do estado da pintura.', ['Porte do carro', 'Serviços', 'Confirma no WhatsApp'])}
      <div class="ag-box" data-w="configurador">
        <p class="ag-passo"><span>1</span>Porte do carro</p>
        <div class="opcs">${['Hatch', 'Sedã', 'SUV / picape'].map((p, i) => chip('porte', p, p, '', i === 0)).join('')}</div>
        <p class="ag-passo"><span>2</span>Serviços</p>
        <div class="cfg-lista">${servs.map((s, i) => `
          <label class="cfg-item"><input type="checkbox" value="${i}"${i === 0 ? ' checked' : ''}><span class="cfg-box">${h.ico('check')}</span>
            <span class="cfg-txt"><b>${h.esc(s.nome)}</b><small>${h.esc(s.desc || '')}</small></span>
            <span class="cfg-tempo">${s.tempo || ['2h', '3h', '6h', '1 dia', '1h', '1h'][i % 6]}${s.preco ? `<br>R$ ${h.esc(s.preco)}` : ''}</span></label>`).join('')}
        </div>
        <div class="resumo">
          <p class="resumo-txt"></p>
          <input class="campo" name="carro" placeholder="Modelo do carro (ex.: Onix 2020)">
          <a class="btn cheio" data-zap href="${h.linkZap()}" target="_blank" rel="noopener">${window.ZAP}Pedir orçamento no WhatsApp</a>
        </div>
      </div>
    </div>
  </section>`;
    },
    init(raiz, D, h) {
      /* antes/depois: o scroll leva a linha do fosco ao espelhado; depois de arrastar, quem manda é o dedo */
      const tr = document.querySelector('[data-w="transforma"]');
      if (tr) {
        const vis = tr.querySelector('.tr-vis'), lin = tr.querySelector('.tr-linha'), bar = tr.querySelector('.tr-medidor b');
        let manual = false, raf = 0;
        const pos = p => { p = Math.max(0, Math.min(100, p)); vis.style.setProperty('--p', p + '%'); bar.style.width = p + '%'; lin.setAttribute('aria-valuenow', Math.round(p)); };
        const rola = () => { raf = 0; if (manual) return; const r = tr.getBoundingClientRect(); const t = (-r.top) / Math.max(1, r.height - innerHeight); pos(8 + Math.max(0, Math.min(1, t)) * 92); };
        addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(rola); }, { passive: true }); rola();
        const arrasta = e => { const r = vis.getBoundingClientRect(); pos((e.clientX - r.left) / r.width * 100); };
        vis.addEventListener('pointerdown', e => { manual = true; vis.setPointerCapture(e.pointerId); arrasta(e); vis.addEventListener('pointermove', arrasta); });
        vis.addEventListener('pointerup', () => vis.removeEventListener('pointermove', arrasta));
        lin.addEventListener('keydown', e => { if (/Arrow(Left|Right)/.test(e.key)) { manual = true; const p = parseFloat(vis.style.getPropertyValue('--p')) || 50; pos(p + (e.key === 'ArrowRight' ? 5 : -5)); } });
      }
      const servs = D.servicos || [];
      const st = { porte: 'Hatch' };
      const res = raiz.querySelector('.resumo-txt'), zapEl = raiz.querySelector('[data-zap]'), carroEl = raiz.querySelector('[name=carro]');
      const horas = t => /dia/.test(t) ? 8 : parseFloat(t) || 1;
      const atualiza = () => {
        const sel = [...raiz.querySelectorAll('.cfg-item input:checked')].map(i => servs[+i.value]).filter(Boolean);
        const tot = sel.reduce((a, s, k) => a + horas(s.tempo || ['2h', '3h', '6h', '1 dia', '1h', '1h'][servs.indexOf(s) % 6]), 0);
        res.innerHTML = sel.length ? `<b>${sel.length} serviço${sel.length > 1 ? 's' : ''}</b> · ${h.esc(st.porte)} · tempo estimado ${tot >= 8 ? Math.ceil(tot / 8) + ' dia' + (tot > 8 ? 's' : '') : '~' + tot + 'h'}` : 'Marque pelo menos um serviço';
        raiz.classList.toggle('pronto', sel.length > 0);
        zapEl.href = h.linkZap([`Olá, ${D.nome}! Vim pelo site e quero um orçamento.`, `Carro: ${carroEl.value || st.porte}${carroEl.value ? ' (' + st.porte + ')' : ''}`, `Serviços: ${sel.map(s => s.nome).join(', ')}`].join('\n'));
      };
      ligaOpcoes(raiz, 'porte', v => { st.porte = v; atualiza(); });
      raiz.querySelectorAll('.cfg-item input').forEach(i => i.addEventListener('change', atualiza));
      carroEl.addEventListener('input', atualiza);
      atualiza();
    }
  };

  /* ---------- 3. triagem "qual é o seu objetivo?" ---------- */
  const triagem = {
    html(D, h) {
      const T = D.triagem;
      return `
  <section class="sec agendar" id="agendar">
    <div class="wrap ag-in">
      ${txtTopo(D, h, D.cta, T.titulo, T.sub || 'Responde 3 perguntas rápidas e a gente já te indica o atendimento certo e o melhor horário.', ['Seu objetivo', 'Quando você precisa', 'Indicação e WhatsApp'])}
      <div class="ag-box tri" data-w="triagem">
        <div class="tri-prog"><i style="--n:1"></i></div>
        <div class="tri-passo on" data-p="1">
          <p class="ag-passo"><span>1</span>${h.esc(T.pergunta || 'Qual é o seu objetivo?')}</p>
          <div class="tri-opcs">${T.opcoes.map((o, i) => `<button type="button" class="tri-op" data-campo="obj" data-v="${i}">${h.ico(o.ico || D.icone)}<b>${h.esc(o.t)}</b>${o.d ? `<small>${h.esc(o.d)}</small>` : ''}</button>`).join('')}</div>
        </div>
        <div class="tri-passo" data-p="2">
          <p class="ag-passo"><span>2</span>Pra quando?</p>
          <div class="tri-opcs col">${['O quanto antes', 'Nos próximos dias', 'Só quero tirar dúvidas'].map(q => `<button type="button" class="tri-op" data-campo="quando" data-v="${q}"><b>${q}</b></button>`).join('')}</div>
        </div>
        <div class="tri-passo" data-p="3">
          <p class="ag-passo"><span>3</span>Melhor período</p>
          <div class="tri-opcs col">${['Manhã', 'Tarde', 'Noite', 'Tanto faz'].map(q => `<button type="button" class="tri-op" data-campo="periodo" data-v="${q}"><b>${q}</b></button>`).join('')}</div>
        </div>
        <div class="tri-passo" data-p="4">
          <p class="kicker">Indicado pra você</p>
          <h3 class="tri-res">—</h3>
          <p class="mut tri-res-d"></p>
          <div class="resumo">
            ${T.extra === 'carro' ? '<input class="campo" name="extra" placeholder="Modelo e ano do carro">' : T.extra === 'pet' ? '<input class="campo" name="extra" placeholder="Nome e espécie do pet">' : ''}
            <input class="campo" name="nome" autocomplete="given-name" placeholder="Seu nome">
            <a class="btn cheio" data-zap href="${h.linkZap()}" target="_blank" rel="noopener">${window.ZAP}Falar no WhatsApp</a>
          </div>
          <button type="button" class="tri-volta">Refazer</button>
        </div>
      </div>
    </div>
  </section>`;
    },
    init(raiz, D, h) {
      const T = D.triagem, st = {};
      const prog = raiz.querySelector('.tri-prog i');
      const vai = n => { raiz.querySelectorAll('.tri-passo').forEach(p => p.classList.toggle('on', +p.dataset.p === n)); prog.style.setProperty('--n', n); };
      const zapEl = raiz.querySelector('[data-zap]'), nome = raiz.querySelector('[name=nome]'), extra = raiz.querySelector('[name=extra]');
      const msg = () => {
        const o = T.opcoes[st.obj] || {};
        zapEl.href = h.linkZap([`Olá, ${D.nome}! Vim pelo site.`, nome.value && `Nome: ${nome.value}`, o.t && `Objetivo: ${o.t}`, extra && extra.value && `${T.extra === 'carro' ? 'Carro' : 'Pet'}: ${extra.value}`,
          st.quando && `Quando: ${st.quando.toLowerCase()}`, st.periodo && `Período: ${st.periodo.toLowerCase()}`, o.s && `Indicação do site: ${o.s}`].filter(Boolean).join('\n'));
      };
      raiz.querySelectorAll('.tri-op').forEach(b => b.addEventListener('click', () => {
        st[b.dataset.campo] = b.dataset.v;
        const prox = { obj: 2, quando: 3, periodo: 4 }[b.dataset.campo];
        if (prox === 4) { const o = T.opcoes[st.obj]; raiz.querySelector('.tri-res').textContent = o.s; raiz.querySelector('.tri-res-d').textContent = o.r || ''; }
        msg(); vai(prox);
      }));
      [nome, extra].forEach(i => i && i.addEventListener('input', msg));
      raiz.querySelector('.tri-volta').addEventListener('click', () => vai(1));
    }
  };

  return { agenda, configurador, triagem };
})();
