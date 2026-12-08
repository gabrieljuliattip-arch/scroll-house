// Painel que se "monta" em tempo real: moldura desenhada, wireframe, texto digitado.
window.Panel = (function () {
  const body = document.getElementById('pgrid');
  const title = document.getElementById('ptitle');
  const count = document.getElementById('pcount');
  let run = 0;   // muda a cada abertura; cancela montagens antigas
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));

  // desenhos de wireframe (viewBox 400x200). Cada traço se desenha sozinho.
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

  function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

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

  function build(item, withPreview) {
    const c = el('article', 'card');
    c.innerHTML = `<svg class="frame" aria-hidden="true"><rect x="0" y="0" width="100%" height="100%" pathLength="1"/></svg>
      <i class="corner c1"></i><i class="corner c2"></i><i class="corner c3"></i><i class="corner c4"></i>`;
    if (withPreview) {
      const pv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      pv.setAttribute('viewBox', '0 0 400 200'); pv.setAttribute('class', 'pv'); pv.setAttribute('aria-hidden', 'true');
      pv.innerHTML = shapes[item.shape] || shapes.site;
      pv.querySelectorAll(':not(.fill)').forEach(n => n.setAttribute('pathLength', '1'));
      const box = el('div', 'pvbox');
      box.append(pv);
      if (item.img) {                       // print real aparece por cima do wireframe
        const im = el('img', 'shot');
        im.src = item.img; im.alt = 'Tela do projeto ' + item.name; im.loading = 'lazy';
        box.append(im, el('i', 'scan'));
        box.classList.add('has-img');
      }
      c.append(box);
    }
    const tag = el('div', 'tag'), h = el('h3'), p = el('p'), ul = el('ul', 'list');
    c.append(tag, h, p, ul);
    // texto completo para leitores de tela desde o início
    c.setAttribute('aria-label', `${item.name}. ${item.kind}. ${item.text}`);
    return { c, tag, h, p, ul };
  }

  async function assemble(parts, item, id) {
    parts.c.classList.add('on');
    await wait(450);
    await type(parts.tag, item.kind, id, 18);
    await type(parts.h, item.name, id, 38);
    await type(parts.p, item.text, id, 9);
    for (const li of item.list || []) {
      if (id !== run) return;
      const n = el('li'); parts.ul.append(n);
      await type(n, li, id, 14);
    }
  }

  function open(name, items, withPreview) {
    const id = ++run;
    title.textContent = name;
    count.textContent = '';
    body.innerHTML = '';
    const all = items.map(it => build(it, withPreview));
    all.forEach(a => body.append(a.c));
    let done = 0;
    const total = items.length;
    count.textContent = `montando 0/${total}`;
    // cada card começa um pouco depois do anterior
    all.forEach((a, i) => setTimeout(() => {
      if (id !== run) return;
      assemble(a, items[i], id).then(() => {
        if (id !== run) return;
        done++;
        count.textContent = done === total ? `${total} módulos online` : `montando ${done}/${total}`;
      });
    }, reduce ? 0 : 250 + i * 380));
  }

  function close() { run++; }

  return { open, close };
})();
