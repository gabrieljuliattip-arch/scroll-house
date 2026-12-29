/* Dikebras: o que o painel "Personalizar" muda neste site (motor em site/demos/_kit/estudio.js) */
if (window.ESTUDIO_CENA) {
  const vars = p => ({ '--bg': p.bg, '--coal': p.bg2, '--white': p.ink, '--muted': p.mut, '--line': p.line, '--red': p.acc, '--red-deep': window.ESTUDIO ? window.ESTUDIO.escurece(p.acc) : p.acc, '--sobre': p.sobre });
  ESTUDIO_CENA({
    id: 'dikebras', nome: 'da Dikebras', cores: { acc: '#e02b2b', bg: '#0e0d0c' }, fontes: { h: 'Archivo Black', b: 'Barlow' },
    vars,
    fonteVars: { h: ['--display', '--marker'], b: ['--body', '--cond'] },
    ajustar: ['.hero__title'],
    propostas: [
      { id: 'casa', nome: 'Clima da casa', desc: 'Barbearia, bar e sinuca com a cara do bairro.', mini: 'premium' },
      { id: 'agenda', nome: 'Agendamento', desc: 'O cliente já sai da abertura marcando.', mini: 'agenda',
        textos: { '.tape--hero': 'Marca o teu horário' },
        extra: { tipo: 'escolha', titulo: 'O que vai ser hoje?', grupos: [{ rotulo: 'Serviço', opcoes: ['Corte', 'Barba', 'Corte e barba', 'Sobrancelha'] }], cta: 'Escolher horário pra {0}', href: 'agendar.html' } },
      { id: 'vitrine', nome: 'Plano mensal', desc: 'A assinatura vira a estrela do site.', mini: 'vitrine',
        textos: { '.tape--hero': 'Cabelo na régua o mês inteiro' },
        extra: { tipo: 'lista', titulo: 'Assine e use como quiser', itens: [['4 serviços', '', 'R$ 120'], ['6 serviços', '', 'R$ 165'], ['8 serviços', '', 'R$ 210'], ['Ilimitado', '', 'R$ 325']], cta: 'Ver o plano mensal', href: '#mensal' } },
      { id: 'sobria', nome: 'Sóbria', desc: 'Sem fita e sem pincel: limpa e direta.', mini: 'direto',
        textos: { '.tape--hero': 'Corte, barba, bar e sinuca' } }
    ]
  });
  // as páginas da agenda (agendar, conta, painel) abrem já com as cores escolhidas (js/tema.js)
  window.addEventListener('estudio:muda', e => {
    if (window.parent !== window) return;
    try {
      const c = e.detail.cores;
      if (!c) return sessionStorage.removeItem('sh-tema:dikebras');
      const v = vars(c);
      sessionStorage.setItem('sh-tema:dikebras', JSON.stringify(Object.assign(v, { '--card': c.card, '--card-2': c.bg2 })));
    } catch (_) { /* sem armazenamento: a agenda fica com as cores da casa */ }
  });
}
