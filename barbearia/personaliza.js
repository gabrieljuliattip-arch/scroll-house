/* Navalha: o que o painel "Personalizar" muda neste site (motor em site/demos/_kit/estudio.js) */
if (window.ESTUDIO_CENA) ESTUDIO_CENA({
  id: 'navalha', nome: 'Navalha (barbearia)', cores: { acc: '#c9a35c', bg: '#100d0b' }, fontes: { h: 'Fraunces', b: 'Archivo' },
  vars: p => ({ '--bg': p.bg, '--bg-2': p.bg2, '--bone': p.ink, '--muted': p.mut, '--line': p.line, '--brass': p.acc, '--red': p.acc2, '--sobre': p.sobre }),
  fonteVars: { h: ['--display'], b: ['--body', '--label'] },
  ajustar: ['.hero__title'],
  aplicarNome(n) {
    document.querySelector('.nav__logo').firstChild.data = n || 'Navalha';
    document.querySelector('.nav__logo span').hidden = !!n;
    document.title = n || 'Navalha Barbearia — Corte na régua em Pinheiros';
  },
  propostas: [
    { id: 'marca', nome: 'Impacto', desc: 'Uma frase gigante que ninguém esquece.', mini: 'premium' },
    { id: 'agenda', nome: 'Agendamento', desc: 'O cliente escolhe o horário já na abertura.', mini: 'agenda',
      textos: { '.hero__line--a > span': 'Bora', '.hero__line--b > em': 'cortar?' },
      extra: { tipo: 'escolha', titulo: 'Reserve sua cadeira', grupos: [{ rotulo: 'O que vai ser?', opcoes: ['Corte', 'Barba', 'Corte + barba'] }, { rotulo: 'Que horas fica bom?', opcoes: ['10:00', '11:30', '14:00', '16:30', '19:00'] }], cta: 'Agendar {0} às {1}', href: '#agendar' } },
    { id: 'vitrine', nome: 'Tabela de preços', desc: 'Serviço, tempo e valor sem precisar procurar.', mini: 'vitrine',
      textos: { '.hero__line--a > span': 'Preço', '.hero__line--b > em': 'na mesa.' },
      extra: { tipo: 'lista', titulo: 'Os mais pedidos', itens: [['Corte + barba', '70 min', 'R$ 95'], ['Corte', '40 min', 'R$ 60'], ['Barba com toalha quente', '30 min', 'R$ 45']], cta: 'Ver a tabela completa', href: '#servicos' } },
    { id: 'premium', nome: 'Marca premium', desc: 'Centrado, silencioso, com ar de exclusivo.', mini: 'premium',
      textos: { '.hero__line--a > span': 'O ritual', '.hero__line--b > em': 'do corte.', '.hero__tag': 'Barbearia em Pinheiros, São Paulo.<br>Atendimento com hora marcada.' } }
  ]
});
