/* Espelhado: o que o painel "Personalizar" muda neste site (motor em site/demos/_kit/estudio.js) */
if (window.ESTUDIO_CENA) ESTUDIO_CENA({
  id: 'espelhado', nome: 'Espelhado (estética automotiva)', cores: { acc: '#4cc3ff', bg: '#0a0b0e' }, fontes: { h: 'Big Shoulders Display', b: 'Instrument Sans' },
  vars: p => ({ '--bg': p.bg, '--bg-2': p.bg2, '--white': p.ink, '--muted': p.mut, '--line': p.line, '--ice': p.acc, '--sobre': p.sobre }),
  fonteVars: { h: ['--display'], b: ['--body', '--mono'] },
  ajustar: ['.hero__title'], extraEm: '.hero__text',
  aplicarNome(n) {
    document.querySelector('.nav__logo').firstChild.data = n || 'ESPELHADO';
    document.title = n || 'Espelhado — Estética Automotiva';
  },
  propostas: [
    { id: 'antes', nome: 'Antes e depois', desc: 'O serviço se vende sozinho: metade fosca, metade espelho.', mini: 'premium' },
    { id: 'agenda', nome: 'Agendamento', desc: 'O cliente monta o pedido de avaliação na abertura.', mini: 'agenda',
      textos: { '.hero__title': '<span>Quando a gente</span><span><em>cuida dele?</em></span>' },
      extra: { tipo: 'escolha', titulo: 'Peça sua avaliação', grupos: [{ rotulo: 'O que o carro precisa?', opcoes: ['Polimento técnico', 'Vitrificação 3 anos', 'Lavagem detalhada', 'Higienização interna'] }], cta: 'Pedir {0}', href: '#contato',
        envia: ([s]) => { document.getElementById('fService').value = s; } } },
    { id: 'vitrine', nome: 'Pacotes e preços', desc: 'Os serviços e valores aparecem primeiro.', mini: 'vitrine',
      textos: { '.hero__title': '<span>Escolhe o</span><span><em>nível de brilho.</em></span>' },
      extra: { tipo: 'lista', titulo: 'Pra carro de porte médio', itens: [['Lavagem detalhada', '3 horas', 'R$ 180'], ['Polimento técnico', '2 dias', 'R$ 890'], ['Vitrificação 3 anos', '3 dias', 'R$ 1.790']], cta: 'Ver todos os serviços', href: '#servicos' } },
    { id: 'premium', nome: 'Marca premium', desc: 'A peça grande no centro, quase sem texto.', mini: 'premium',
      textos: { '.hero__title': '<span>Pintura é</span><span><em>obra de arte.</em></span>', '.hero .lead': 'Um carro por vez, no tempo que ele precisa.' } }
  ]
});
