/* Raio: o que o painel "Personalizar" muda neste site (motor em site/demos/_kit/estudio.js).
   --bg, --base e --accent ficam com o main.js, porque também mudam a cada sabor. */
if (window.ESTUDIO_CENA) {
  const palavra = t => [...t].map(l => `<span>${l}</span>`).join('');
  const SABORES = ['Original', 'Maracujá', 'Açaí', 'Limão Zero'];
  ESTUDIO_CENA({
    id: 'raio', nome: 'Raio (lançamento de produto)', cores: { acc: '#5b3df5', bg: '#0b0720' }, fontes: { h: 'Anton', b: 'Inter' },
    vars: p => ({ '--ink': p.ink, '--muted': p.mut, '--line': p.line, '--sobre': p.sobre, '--mistura': p.modo === 'claro' ? 'normal' : 'difference' }),
    fonteVars: { h: ['--display'], b: ['--body'] },
    ajustar: ['.hero__word'],
    aplicarNome(n) {
      document.querySelector('.nav__logo').lastChild.data = n || 'RAIO';
      document.title = n || 'RAIO Energy — Energia sem enrolação';
      window.dispatchEvent(new CustomEvent('raio:marca', { detail: (n || 'RAIO').toUpperCase() }));
    },
    propostas: [
      { id: 'lancamento', nome: 'Lançamento', desc: 'O produto em 3D no meio de uma palavra só.', mini: 'premium' },
      { id: 'loja', nome: 'Venda direta', desc: 'Sabor, quantidade e compra já na abertura.', mini: 'agenda',
        textos: { '.hero__word': palavra('GELOU.') },
        extra: { tipo: 'escolha', titulo: 'Monte seu pedido', grupos: [{ rotulo: 'Sabor', opcoes: SABORES }, { rotulo: 'Quantidade', opcoes: ['1 lata', 'Pack com 6', 'Pack com 12'] }], cta: 'Comprar {0}, {1}', href: '#comprar',
          envia: ([s]) => window.dispatchEvent(new CustomEvent('raio:sabor', { detail: SABORES.indexOf(s) })) } },
      { id: 'foco', nome: 'Performance', desc: 'Fala com quem treina, estuda e joga.', mini: 'direto',
        textos: { '.hero__word': palavra('FOCO.'), '.hero__tag': 'Pro treino, pra prova, pra última partida.<br>160&nbsp;mg de cafeína. Zero açúcar.' } },
      { id: 'limpo', nome: 'Minimalista', desc: 'Só a lata, a palavra e muito espaço.', mini: 'premium',
        textos: { '.hero__word': palavra('PURO.'), '.hero__tag': 'Energético sem açúcar. Só isso.' } }
    ]
  });
  window.addEventListener('estudio:muda', () => { const h = document.querySelector('.hero__word'); h.setAttribute('aria-label', h.textContent.trim()); });
}
