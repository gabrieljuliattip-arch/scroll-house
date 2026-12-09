// Páginas internas (Portfólio, Serviços, Como trabalho, Sobre, Contato).
// Tudo se "monta" em tempo real: moldura desenhada, wireframe, texto digitado.
window.Panel = (function () {
  const $ = id => document.getElementById(id);
  const D = () => window.SH;
  let run = 0;                     // muda a cada abertura; cancela montagens antigas
  let t0 = 0, total = 0, done = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const code = (p, i) => p + '-' + String(i + 1).padStart(2, '0');

  // ---------- progresso no cabeçalho ----------
  function progress(n) {
    total = n; done = 0; tickProgress(0);
  }
  function tickProgress(add) {
    done += add;
    const pct = total ? Math.round(done / total * 100) : 100;
    $('pbar').style.width = pct + '%';
    $('pcount').textContent = done >= total ? `${total} ${total === 1 ? 'módulo online' : 'módulos online'}` : `montando ${done}/${total}`;
    logLine(add && done <= total ? `módulo ${done}/${total} montado` : null);
  }
  function timer(id) {
    if (id !== run) return;
    $('ptimer').textContent = 'T+' + ((performance.now() - t0) / 1000).toFixed(2).padStart(5, '0');
    requestAnimationFrame(() => timer(id));
  }
  function logLine(txt) {
    const lg = $('plog'); if (!lg || !txt) return;
    const line = el('div', null, '');
    line.textContent = '[' + ((performance.now() - t0) / 1000).toFixed(2) + '] ' + txt;
    lg.append(line); while (lg.children.length > 8) lg.firstElementChild.remove();
  }

  // ---------- digitação ----------
  async function type(node, text, id, speed) {
    node.classList.add('caret');
    if (reduce) { node.textContent = text; node.classList.remove('caret'); return; }
    for (let i = 1; i <= text.length; i++) {
      if (id !== run) return;
      node.textContent = text.slice(0, i);
      await wait(speed);
    }
    node.classList.remove('caret');
  }

  // ---------- card que se monta ----------
  const shapes = {
    dash: `<rect x="4" y="4" width="392" height="192" rx="6" style="--d:0"/>
      <path d="M4 34H396" style="--d:1"/><path d="M80 34V196" style="--d:2"/>
      <path d="M16 54H66M16 74H60M16 94H66M16 114H54" style="--d:3"/>
      <rect x="96" y="50" width="88" height="46" rx="4" style="--d:4"/><rect x="198" y="50" width="88" height="46" rx="4" style="--d:5"/><rect x="300" y="50" width="84" height="46" rx="4" style="--d:6"/>
      <path d="M96 176 L140 150 L184 160 L230 124 L276 138 L322 110 L384 120" style="--d:7"/>
      <rect class="fill" x="96" y="50" width="88" height="46" rx="4"/>`,
    site: `<rect x="4" y="4" width="392" height="192" rx="6" style="--d:0"/>
      <path d="M4 28H396" style="--d:1"/><circle cx="18" cy="16" r="4" style="--d:1"/><circle cx="32" cy="16" r="4" style="--d:1"/>
      <path d="M24 60H200M24 80H170" style="--d:2"/><rect x="24" y="100" width="90" height="26" rx="4" style="--d:3"/>
      <rect x="230" y="48" width="146" height="90" rx="4" style="--d:4"/><path d="M230 138 L280 96 L318 124 L340 108 L376 138" style="--d:5"/>
      <rect x="24" y="150" width="104" height="34" rx="3" style="--d:6"/><rect x="148" y="150" width="104" height="34" rx="3" style="--d:6"/><rect x="272" y="150" width="104" height="34" rx="3" style="--d:7"/>
      <rect class="fill" x="24" y="100" width="90" height="26" rx="4"/>`
  };

  function card(item, opts = {}) {
    const c = el('article', 'card' + (opts.cls ? ' ' + opts.cls : ''));
    c.innerHTML = `<svg class="frame" aria-hidden="true"><rect x="0" y="0" width="100%" height="100%" pathLength="1"/></svg>
      <i class="corner c1"></i><i class="corner c2"></i><i class="corner c3"></i><i class="corner c4"></i>
      ${opts.code ? `<div class="cid"><span>${esc(opts.code)}</span><em>offline</em></div>` : ''}`;
    if (opts.preview) {
      const box = el('div', 'pvbox');
      const pv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      pv.setAttribute('viewBox', '0 0 400 200'); pv.setAttribute('class', 'pv'); pv.setAttribute('aria-hidden', 'true');
      pv.innerHTML = shapes[item.shape] || shapes.site;
      pv.querySelectorAll(':not(.fill)').forEach(n => n.setAttribute('pathLength', '1'));
      box.append(pv);
      if (item.img) {
        const im = el('img', 'shot'); im.src = item.img; im.alt = 'Tela do projeto ' + item.name; im.loading = 'lazy';
        box.append(im, el('i', 'scan')); box.classList.add('has-img');
      }
      c.append(box);
    }
    const parts = { c, tag: el('div', 'tag'), h: el('h3'), p: el('p'), ul: el('ul', 'list'), item };
    c.append(parts.tag, parts.h, parts.p, parts.ul);
    c.setAttribute('aria-label', `${item.name}. ${item.kind || ''}. ${item.text || ''}`);
    return parts;
  }

  async function assemble(parts, id) {
    const { c, item } = parts;
    c.classList.add('on');
    await wait(450);
    if (item.kind) await type(parts.tag, item.kind, id, 18);
    await type(parts.h, item.name, id, 38);
    if (item.text) await type(parts.p, item.text, id, 9);
    for (const li of item.list || []) {
      if (id !== run) return;
      const n = el('li'); parts.ul.append(n);
      await type(n, li, id, 14);
    }
    if (id !== run) return;
    const st = c.querySelector('.cid em'); if (st) { st.textContent = 'online'; c.classList.add('live'); }
    tickProgress(1);
  }

  // monta uma lista de cards em sequência
  function grid(container, items, id, opts = {}) {
    const g = el('div', 'pgrid' + (opts.cls ? ' ' + opts.cls : ''));
    container.append(g);
    const all = items.map((it, i) => card(it, { preview: opts.preview, code: opts.prefix && code(opts.prefix, i), cls: opts.cardCls }));
    all.forEach(a => g.append(a.c));
    all.forEach((a, i) => setTimeout(() => { if (id === run) assemble(a, id); }, reduce ? 0 : 250 + i * 380));
    return all;
  }

  // ---------- barra lateral ----------
  function side(html) { $('pside').innerHTML = html + `<h4>Log de montagem</h4><pre id="plog"></pre>`; }
  const stat = (k, v) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`;

  // ---------- seções ----------
  const sections = {
    portfolio(id) {
      const P = D().projects;
      const sys = P.filter(p => p.kind === 'Sistema').length;
      side(`<h4>Resumo</h4><dl class="hst">${stat('Projetos', P.length)}${stat('Sistemas', sys)}${stat('Sites', P.length - sys)}</dl>
        <h4>Filtro</h4><div class="chips" id="pfilter"><button class="on" data-f="all">Todos</button><button data-f="sys">Sistemas</button><button data-f="site">Sites</button></div>
        <h4>Índice</h4><ol class="pidx">${P.map((p, i) => `<li><button data-i="${i}"><span>${code('PRJ', i)}</span>${esc(p.name)}</button></li>`).join('')}</ol>`);
      progress(P.length);
      const cards = grid($('pmain'), P, id, { preview: true, prefix: 'PRJ' });
      $('pfilter').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        $('pfilter').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
        cards.forEach(({ c, item }) => {
          const isSys = item.kind === 'Sistema';
          c.hidden = b.dataset.f === 'sys' ? !isSys : b.dataset.f === 'site' ? isSys : false;
        });
        logLine('filtro: ' + b.textContent.toLowerCase());
      });
      $('pside').querySelector('.pidx').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        const c = cards[+b.dataset.i].c; c.hidden = false;
        c.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash');
      });
    },

    servicos(id) {
      const S = D().services, M = D().matrix;
      side(`<h4>Formatos</h4><dl class="hst">${stat('Pacotes', S.length)}${stat('Recursos comparados', M.rows.length)}${stat('Personalização', 'Total')}</dl>
        <h4>Não sabe qual escolher?</h4><p class="ptxt">Me conte como funciona o seu negócio e eu indico o formato certo.</p>
        <a class="ghost pbtn" href="#contato">Falar comigo</a>`);
      progress(S.length + 1);
      grid($('pmain'), S, id, { prefix: 'SRV' });
      // tabela comparativa montando linha a linha
      const wrap = el('div', 'mx card');
      wrap.innerHTML = `<svg class="frame" aria-hidden="true"><rect x="0" y="0" width="100%" height="100%" pathLength="1"/></svg>
        <div class="tag">Comparativo</div><h3>O que cada formato inclui</h3>
        <div class="scroll"><table><thead><tr><th>Recurso</th>${M.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody></tbody></table></div>`;
      $('pmain').append(wrap);
      setTimeout(async () => {
        if (id !== run) return;
        wrap.classList.add('on');
        const tb = wrap.querySelector('tbody');
        for (const r of M.rows) {
          if (id !== run) return;
          const tr = el('tr', 'row-in', `<td>${esc(r[0])}</td>` + r.slice(1).map(v => `<td class="${v ? 'yes' : 'no'}">${v ? '●' : '–'}</td>`).join(''));
          tb.append(tr);
          await wait(110);
        }
        tickProgress(1);
      }, reduce ? 0 : 1500);
    },

    como(id) {
      const S = D().steps;
      side(`<h4>Fluxo do projeto</h4><dl class="hst">${stat('Etapas', S.length)}${stat('Prévias', 'Contínuas')}${stat('Suporte', 'Pós-entrega')}</dl>
        <h4>Etapa em destaque</h4><div class="hfocus on" id="pstep"><b>—</b><span></span></div>`);
      progress(S.length);
      const flow = el('div', 'flow');
      flow.innerHTML = `<svg class="fline" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 10"><line x1="0" y1="5" x2="100" y2="5" pathLength="1"/></svg>
        <i class="pulse"></i>` + S.map((s, i) => `<div class="fn" style="--i:${i}"><span>${String(i + 1).padStart(2, '0')}</span><b>${esc(s.name)}</b></div>`).join('');
      $('pmain').append(flow);
      requestAnimationFrame(() => flow.classList.add('on'));
      const cards = grid($('pmain'), S.map((s, i) => ({ ...s, kind: 'Etapa ' + (i + 1) })), id, { prefix: 'ETP', cls: 'g4' });
      // destaca uma etapa por vez, em ciclo
      let k = 0;
      const nodes = [...flow.querySelectorAll('.fn')];
      const step = () => {
        if (id !== run) return;
        nodes.forEach((n, i) => n.classList.toggle('act', i === k));
        cards.forEach((c, i) => c.c.classList.toggle('act', i === k));
        const f = $('pstep'); if (f) { f.querySelector('b').textContent = S[k].name; f.querySelector('span').textContent = S[k].text; }
        k = (k + 1) % S.length;
        setTimeout(step, 2600);
      };
      setTimeout(step, reduce ? 0 : 900);
    },

    sobre(id) {
      const A = D().about;
      side(`<h4>Tecnologias</h4><ul class="plist">${A.stack.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
        <h4>Identificação</h4><dl class="hst">${stat('Código', 'SH-001')}${stat('Status', 'Ativo')}${stat('Projetos', D().projects.length)}</dl>`);
      progress(2);
      const dos = el('div', 'dossie card on');
      dos.innerHTML = `<svg class="frame" aria-hidden="true"><rect x="0" y="0" width="100%" height="100%" pathLength="1"/></svg>
        <i class="corner c1"></i><i class="corner c2"></i><i class="corner c3"></i><i class="corner c4"></i>
        <div class="tag">Dossiê</div><h3>Scroll-House</h3>
        <div class="dgrid"><div class="dpic" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54"/><circle cx="60" cy="60" r="40"/><path d="M30 60h60M60 30v60"/><rect x="42" y="42" width="36" height="36" rx="4"/></svg><i class="scan"></i></div>
        <dl class="dfields"></dl></div><p class="dbio"></p>`;
      $('pmain').append(dos);
      (async () => {
        await wait(500);
        const dl = dos.querySelector('.dfields');
        for (const [k, v] of A.fields) {
          if (id !== run) return;
          const dt = el('dt'), dd = el('dd'); dt.textContent = k; dl.append(dt, dd);
          await type(dd, v, id, 16);
        }
        tickProgress(1);
        await type(dos.querySelector('.dbio'), A.bio, id, 7);
        if (id === run) tickProgress(1);
      })();
    },

    contato(id) {
      const C = D().contact;
      side(`<h4>Canal</h4><dl class="hst">${stat('Meio', 'WhatsApp')}${stat('Atendimento', 'Pessoal')}${stat('Status', C.whatsapp ? 'Disponível' : 'A configurar')}</dl>
        <h4>Como funciona</h4><p class="ptxt">Preencha os campos e a mensagem já sai pronta no seu WhatsApp. É só apertar enviar.</p>`);
      progress(1);
      const f = el('form', 'tx card on');
      f.noValidate = true;
      f.innerHTML = `<svg class="frame" aria-hidden="true"><rect x="0" y="0" width="100%" height="100%" pathLength="1"/></svg>
        <i class="corner c1"></i><i class="corner c2"></i><i class="corner c3"></i><i class="corner c4"></i>
        <div class="tag">Canal de transmissão</div><h3>Pedir orçamento</h3>
        <div class="row2"><label>Seu nome<input id="fnome" autocomplete="name" required></label><label>Empresa<input id="femp" autocomplete="organization"></label></div>
        <div class="row2"><label>Ramo do negócio<select id="framo">${C.ramos.map(r => `<option>${esc(r)}</option>`).join('')}</select></label>
        <label>O que você procura<select id="fint">${C.interesses.map(r => `<option>${esc(r)}</option>`).join('')}</select></label></div>
        <label>Mensagem<textarea id="fmsg" placeholder="Ex.: hoje marco os horários pelo WhatsApp e perco muito tempo..."></textarea></label>
        <button class="ghost pbtn" type="submit">Transmitir pelo WhatsApp</button>
        <div class="txbar" aria-hidden="true"><b></b></div><div id="fout" role="status"></div>`;
      $('pmain').append(f);
      f.querySelectorAll('label').forEach((l, i) => { l.style.setProperty('--i', i); });
      setTimeout(() => { if (id === run) tickProgress(1); }, reduce ? 0 : 1200);
      f.addEventListener('submit', async e => {
        e.preventDefault();
        const v = k => f.querySelector('#' + k).value.trim(), out = f.querySelector('#fout');
        if (!v('fnome')) { f.querySelector('#fnome').focus(); out.textContent = 'Escreva seu nome para continuar.'; return; }
        const bar = f.querySelector('.txbar b');
        out.textContent = 'Transmitindo...';
        bar.style.transition = 'none'; bar.style.width = '0'; void bar.offsetWidth;
        bar.style.transition = 'width 1.1s ease-out'; bar.style.width = '100%';
        logLine('transmissão iniciada');
        await wait(1150);
        if (!C.whatsapp) { out.textContent = 'O número do WhatsApp ainda não foi configurado no site.'; return; }
        const txt = `Olá! Sou ${v('fnome')}${v('femp') ? ' da ' + v('femp') : ''} (${v('framo')}). Tenho interesse em: ${v('fint')}. ${v('fmsg')}`;
        out.textContent = 'Mensagem pronta. ';
        const a = el('a'); a.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(txt); a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Abrir conversa no WhatsApp';
        out.append(a); logLine('mensagem pronta');
      });
    }
  };

  function open(m, idx) {
    const id = ++run;
    t0 = performance.now();
    $('ptitle').textContent = m.label;
    $('pcode').textContent = `${code('MOD', idx)} // núcleo › ${m.label.toLowerCase()}`;
    $('pmain').innerHTML = ''; $('pside').innerHTML = '';
    $('panel').dataset.sec = m.id;
    (sections[m.id] || (() => {}))(id);
    logLine('módulo ' + m.label.toLowerCase() + ' carregado');
    timer(id);
  }
  function close() { run++; }

  return { open, close };
})();
