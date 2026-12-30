/* VH Studio Auto: o que o painel "Personalizar" muda neste site (motor em site/demos/_kit/estudio.js) */
if (window.ESTUDIO_CENA) ESTUDIO_CENA({
  id: 'vhstudio', nome: 'da VH Studio Auto', cores: { acc: '#e3262f', bg: '#0a0b0e' }, fontes: { h: 'Big Shoulders Display', b: 'Instrument Sans' },
  vars: p => ({ '--bg': p.bg, '--bg-2': p.bg2, '--white': p.ink, '--muted': p.mut, '--line': p.line, '--ice': p.acc, '--sobre': p.sobre }),
  fonteVars: { h: ['--display'], b: ['--body', '--mono'] },
  ajustar: ['.hero__title'], extraEm: '.hero__text',
  propostas: [
    { id: 'brilho', nome: 'Antes e depois', desc: 'O serviço se vende sozinho: metade fosca, metade espelho.', mini: 'premium' },
    { id: 'agenda', nome: 'Agendamento', desc: 'O cliente escolhe porte e serviço na abertura.', mini: 'agenda',
      textos: { '.hero__title': '<span>Bora deixar</span><span><em>brilhando?</em></span>' },
      extra: { tipo: 'escolha', titulo: 'Monte seu agendamento', grupos: [{ rotulo: 'Tipo de carro', opcoes: ['Hatch/Sedan', 'SUV grande/Caminhonete'] }, { rotulo: 'Serviço', opcoes: ['Lavagem Start', 'Lavagem Plus', 'Lavagem Premium', 'Higienização', 'Polimento', 'Vitrificação'] }], cta: 'Agendar {1}', href: '#contato',
        envia: ([porte, s]) => [['fPorte', porte], ['fService', s]].forEach(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('change')); }) } },
    { id: 'vitrine', nome: 'Planos e preços', desc: 'Start, Plus e Premium logo de cara.', mini: 'vitrine',
      textos: { '.hero__title': '<span>Três níveis</span><span><em>de cuidado.</em></span>' },
      extra: { tipo: 'lista', titulo: 'Hatch e sedan', itens: [['Start', 'Externa completa e interna essencial', 'R$ 50'], ['Plus', 'Tudo da Start com cera', 'R$ 60'], ['Premium', 'Descontaminação e ceramic em pasta', 'R$ 75']], cta: 'Comparar os planos', href: '#planos' } },
    { id: 'premium', nome: 'Marca premium', desc: 'A peça grande no centro, quase sem texto.', mini: 'premium',
      textos: { '.hero__title': '<span>Brilho</span><span><em>sem exagero.</em></span>', '.hero .lead': 'Lavagem, higienização, polimento e vitrificação na Vila Formosa.' } }
  ]
});
