/* Scroll-House · Kit de prévia rápida
   Um preset por nicho: cores, fontes, ícone, textos e formulário.
   O lead (window.LEAD) sobrescreve qualquer campo. Nada aqui inventa fato do negócio:
   preço, horário, anos de casa e avaliações só aparecem se vierem do lead. */
window.NICHOS = {

  barbearia: {
    rotulo: 'Barbearia', tema: 'escuro', icone: 'tesoura',
    widget: 'agenda',
    cores: { bg: '#0d0b09', bg2: '#15120e', card: '#1b1712', ink: '#f4ede3', mut: '#b3a796', acc: '#c8963e', acc2: '#8a2f22', line: '#2c251c' },
    fontes: { h: 'Fraunces', b: 'Inter' },
    chamada: 'Corte na régua, barba alinhada e hora marcada pra você não esperar.',
    sub: 'Atendimento sem pressa, do jeito que você gosta. Escolhe o horário e já chega na sua vez.',
    cta: 'Agendar horário',
    diferenciais: [
      { t: 'Hora marcada de verdade', d: 'Agenda pelo celular e chega na sua vez, sem fila.' },
      { t: 'Ambiente de respeito', d: 'Lugar pra relaxar, conversar e sair no estilo.' },
      { t: 'Do clássico ao degradê', d: 'Corte social, fade, navalhado ou o que estiver na foto.' }
    ],
    servicos: [
      { nome: 'Corte masculino', desc: 'Tesoura e máquina, finalizado com navalha.' },
      { nome: 'Barba', desc: 'Toalha quente, desenho e hidratação.' },
      { nome: 'Corte + barba', desc: 'O combo completo pra sair renovado.' },
      { nome: 'Pezinho e sobrancelha', desc: 'Acabamento rápido entre um corte e outro.' },
      { nome: 'Degradê / fade', desc: 'Transição limpa, do zero ao comprimento.' },
      { nome: 'Pigmentação', desc: 'Preenche falhas na barba e no cabelo.' }
    ],
    form: { titulo: 'Marque seu horário', campos: ['servico', 'nome', 'dia', 'periodo'] },
    faq: [
      { p: 'Preciso agendar?', r: 'É o melhor jeito de garantir o horário. Chama no WhatsApp e a gente encaixa.' },
      { p: 'Atende criança?', r: 'Pergunta pra gente no WhatsApp que a gente te explica como funciona.' },
      { p: 'Quais formas de pagamento?', r: 'Confirma com a gente no WhatsApp na hora de agendar.' }
    ]
  },

  beleza: {
    rotulo: 'Salão e estética', tema: 'claro', icone: 'flor',
    widget: 'agenda',
    cores: { bg: '#fbf7f4', bg2: '#f3ebe5', card: '#ffffff', ink: '#2a1f1c', mut: '#7a6a64', acc: '#b4646e', acc2: '#d9a88f', line: '#eadfd8' },
    fontes: { h: 'Cormorant Garamond', b: 'Inter' },
    chamada: 'Seu momento de cuidado, com hora marcada e sem correria.',
    sub: 'Cabelo, unhas, sobrancelha e pele com quem entende e capricha em cada detalhe.',
    cta: 'Agendar horário',
    diferenciais: [
      { t: 'Atendimento com carinho', d: 'Cada cliente é única. A gente escuta antes de começar.' },
      { t: 'Produtos de qualidade', d: 'Resultado bonito que dura mais.' },
      { t: 'Agenda pelo WhatsApp', d: 'Escolhe o dia e a gente confirma rapidinho.' }
    ],
    servicos: [
      { nome: 'Corte e escova', desc: 'Corte pensado pro seu rosto e finalização.' },
      { nome: 'Coloração e mechas', desc: 'Da raiz às luzes, com cuidado pro fio.' },
      { nome: 'Manicure e pedicure', desc: 'Unhas tratadas, esmaltação ou gel.' },
      { nome: 'Design de sobrancelha', desc: 'Desenho que valoriza o olhar.' },
      { nome: 'Tratamentos capilares', desc: 'Hidratação, nutrição e reconstrução.' },
      { nome: 'Limpeza de pele', desc: 'Pele renovada e preparada pra maquiagem.' }
    ],
    form: { titulo: 'Agende seu horário', campos: ['servico', 'nome', 'dia', 'periodo'] },
    faq: [
      { p: 'Preciso agendar?', r: 'Sim, assim a gente reserva o tempo certo pra você. É só chamar no WhatsApp.' },
      { p: 'Fazem noiva e festa?', r: 'Conta pra gente o evento no WhatsApp que a gente monta o pacote.' },
      { p: 'Quais formas de pagamento?', r: 'Confirma com a gente no WhatsApp na hora de agendar.' }
    ]
  },

  oficina: {
    rotulo: 'Oficina mecânica', tema: 'escuro', icone: 'chave', nav: 'Orçamento',
    widget: 'triagem',
    triagem: { titulo: 'O que o carro está fazendo?', pergunta: 'O que está acontecendo?', extra: 'carro', sub: 'Responde 3 perguntas e a gente já sabe por onde começar. Você chega com o diagnóstico encaminhado.', opcoes: [
      { t: 'Barulho estranho', d: 'Batida, rangido ou chiado', s: 'Diagnóstico de suspensão e freios', r: 'Barulho quase sempre é suspensão ou freio. A gente testa e te mostra antes de trocar qualquer coisa.' },
      { t: 'Luz acesa no painel', d: 'Injeção, óleo ou bateria', s: 'Scanner e injeção eletrônica', r: 'O scanner lê o código do erro e a gente explica o que significa.' },
      { t: 'Freio diferente', d: 'Pedal mole, chiado ou trepidação', s: 'Freios', r: 'Freio não espera: pastilhas, discos e fluido revisados no mesmo dia, se der.' },
      { t: 'Revisão ou óleo', d: 'Está na hora da manutenção', s: 'Revisão e troca de óleo', r: 'Óleo, filtros e checagem geral, com a lista do que vimos.' },
      { t: 'Ar não gela', d: 'Ou está com cheiro ruim', s: 'Ar-condicionado', r: 'Higienização, carga de gás ou reparo, depois do teste de vazamento.' } ] },
    cores: { bg: '#0b0d10', bg2: '#11151a', card: '#161b21', ink: '#eef2f6', mut: '#99a4b1', acc: '#f2a516', acc2: '#e2531b', line: '#232b34' },
    fontes: { h: 'Archivo', b: 'Inter' },
    chamada: 'Seu carro na mão de quem explica antes de mexer.',
    sub: 'Diagnóstico honesto, orçamento sem surpresa e o carro de volta no prazo combinado.',
    cta: 'Pedir orçamento',
    diferenciais: [
      { t: 'Orçamento antes do serviço', d: 'Você aprova cada item. Nada é feito sem você saber.' },
      { t: 'Mostramos a peça trocada', d: 'Transparência do começo ao fim.' },
      { t: 'Atualização pelo WhatsApp', d: 'Foto e status do carro sem precisar ligar.' }
    ],
    servicos: [
      { nome: 'Revisão e troca de óleo', desc: 'Óleo, filtros e checagem geral.' },
      { nome: 'Freios', desc: 'Pastilhas, discos, fluido e regulagem.' },
      { nome: 'Suspensão', desc: 'Amortecedores, buchas e barulhos.' },
      { nome: 'Injeção eletrônica', desc: 'Scanner, limpeza de bicos e diagnóstico.' },
      { nome: 'Motor e embreagem', desc: 'Do vazamento à retífica.' },
      { nome: 'Ar-condicionado', desc: 'Higienização, carga de gás e reparo.' }
    ],
    form: { titulo: 'Peça seu orçamento', campos: ['servico', 'nome', 'carro', 'relato'] },
    faq: [
      { p: 'O orçamento tem custo?', r: 'Fala com a gente no WhatsApp contando o problema que a gente te orienta.' },
      { p: 'Preciso agendar?', r: 'Agendando, o seu carro entra na hora certa e sai mais rápido.' },
      { p: 'Tem garantia?', r: 'Confirma com a gente a garantia de cada serviço na hora do orçamento.' }
    ]
  },

  'estetica-automotiva': {
    rotulo: 'Estética automotiva', tema: 'escuro', icone: 'gota',
    widget: 'configurador',
    cores: { bg: '#07090c', bg2: '#0d1117', card: '#121821', ink: '#eef4fb', mut: '#93a2b5', acc: '#38bdf8', acc2: '#6366f1', line: '#1d2633' },
    fontes: { h: 'Sora', b: 'Inter' },
    chamada: 'Carro limpo por fora, cheiroso por dentro e brilhando de longe.',
    sub: 'Lavagem detalhada, polimento e proteção da pintura com produto de verdade e tempo de capricho.',
    cta: 'Agendar lavagem',
    diferenciais: [
      { t: 'Cuidado de detalhe', d: 'Roda, caixa de roda, portas e painel. Nada esquecido.' },
      { t: 'Produtos que não agridem', d: 'Proteção pra pintura e pro interior.' },
      { t: 'Hora marcada', d: 'Deixa o carro e busca pronto no horário combinado.' }
    ],
    servicos: [
      { nome: 'Lavagem completa', desc: 'Externa detalhada e aspiração interna.' },
      { nome: 'Higienização interna', desc: 'Bancos, carpete e teto limpos de verdade.' },
      { nome: 'Polimento', desc: 'Remove riscos leves e devolve o brilho.' },
      { nome: 'Vitrificação', desc: 'Proteção que deixa a água escorrer.' },
      { nome: 'Cristalização de vidros', desc: 'Mais visibilidade na chuva.' },
      { nome: 'Limpeza de motor', desc: 'Motor limpo e protegido.' }
    ],
    form: { titulo: 'Agende seu horário', campos: ['servico', 'nome', 'carro', 'dia'] },
    faq: [
      { p: 'Quanto tempo demora?', r: 'Depende do serviço. Na hora de agendar a gente já te passa o horário de retirada.' },
      { p: 'Busca e leva o carro?', r: 'Pergunta pra gente no WhatsApp se atende a sua região.' },
      { p: 'Quanto custa?', r: 'O valor muda com o porte do carro. Manda o modelo no WhatsApp.' }
    ]
  },

  academia: {
    rotulo: 'Academia e studio', tema: 'escuro', icone: 'halter', nav: 'Aula teste',
    cores: { bg: '#0a0a0b', bg2: '#121214', card: '#18181b', ink: '#f6f6f4', mut: '#a1a1a6', acc: '#c6f432', acc2: '#22d3ee', line: '#26262b' },
    fontes: { h: 'Archivo', b: 'Inter' },
    chamada: 'Treino com acompanhamento de perto, pra você não desistir em março.',
    sub: 'Musculação, funcional e aulas com professor de olho na sua evolução.',
    cta: 'Agendar aula experimental',
    diferenciais: [
      { t: 'Professor por perto', d: 'Ajuste de carga e postura em todo treino.' },
      { t: 'Treino do seu jeito', d: 'Ficha montada pro seu objetivo e rotina.' },
      { t: 'Clima de comunidade', d: 'Aqui todo mundo se conhece pelo nome.' }
    ],
    servicos: [
      { nome: 'Musculação', desc: 'Ficha individual e acompanhamento.' },
      { nome: 'Treino funcional', desc: 'Aulas em grupo, intensas e divertidas.' },
      { nome: 'Personal trainer', desc: 'Atenção total pro seu objetivo.' },
      { nome: 'Avaliação física', desc: 'Ponto de partida pra medir a evolução.' },
      { nome: 'Aulas coletivas', desc: 'Ritmos, pilates, spinning e mais.' },
      { nome: 'Planos flexíveis', desc: 'Mensal, trimestral ou anual.' }
    ],
    form: { titulo: 'Agende sua aula experimental', campos: ['servico', 'nome', 'dia', 'periodo'] },
    faq: [
      { p: 'Posso fazer uma aula teste?', r: 'Chama no WhatsApp e agenda sua aula experimental.' },
      { p: 'Quais os horários?', r: 'Confirma os horários de cada modalidade com a gente no WhatsApp.' },
      { p: 'Quais os planos?', r: 'Manda uma mensagem que a gente te passa os planos e valores atuais.' }
    ]
  },

  otica: {
    rotulo: 'Ótica', tema: 'claro', icone: 'oculos', nav: 'Receita',
    cores: { bg: '#f7f8fa', bg2: '#eceff4', card: '#ffffff', ink: '#14202e', mut: '#5d6b7c', acc: '#1f5eff', acc2: '#0ea5a4', line: '#dde3ea' },
    fontes: { h: 'Sora', b: 'Inter' },
    chamada: 'Enxergar bem e se ver bem no espelho. Os dois ao mesmo tempo.',
    sub: 'Armações pra todo estilo, lentes certas pra sua receita e ajuste feito com calma.',
    cta: 'Falar com a ótica',
    diferenciais: [
      { t: 'Ajuda na escolha', d: 'A gente indica a armação que combina com seu rosto.' },
      { t: 'Lente certa pra receita', d: 'Multifocal, antirreflexo, filtro de luz azul.' },
      { t: 'Ajuste e manutenção', d: 'Óculos torto ou frouxo? Passa aqui.' }
    ],
    servicos: [
      { nome: 'Óculos de grau', desc: 'Armação e lentes sob medida pra sua receita.' },
      { nome: 'Óculos de sol', desc: 'Proteção UV com estilo, com ou sem grau.' },
      { nome: 'Lentes multifocais', desc: 'Perto e longe numa lente só.' },
      { nome: 'Lentes de contato', desc: 'Diárias, mensais e coloridas.' },
      { nome: 'Ajustes e consertos', desc: 'Plaquetas, parafusos e alinhamento.' },
      { nome: 'Óculos infantil', desc: 'Armações resistentes pra criança.' }
    ],
    form: { titulo: 'Manda sua receita', campos: ['servico', 'nome', 'relato'] },
    faq: [
      { p: 'Posso mandar a receita pelo WhatsApp?', r: 'Pode sim. Manda a foto que a gente já te passa as opções.' },
      { p: 'Parcela?', r: 'Confirma as condições de pagamento com a gente no WhatsApp.' },
      { p: 'Quanto tempo fica pronto?', r: 'Depende da lente. A gente te passa o prazo na hora do pedido.' }
    ]
  },

  clinica: {
    rotulo: 'Clínica e consultório', tema: 'claro', icone: 'cruz',
    widget: 'triagem',
    triagem: { titulo: 'Qual é o seu objetivo?', opcoes: [
      { t: 'Sinto algo novo', d: 'Dor, mal-estar ou um sintoma diferente', s: 'Consulta', r: 'Uma avaliação completa pra entender o que está acontecendo e já sair com um plano.' },
      { t: 'Acompanhar um tratamento', d: 'Já faço e quero continuar', s: 'Retorno', r: 'Revisamos a evolução e ajustamos o que precisar.' },
      { t: 'Prevenção', d: 'Quero ver se está tudo bem', s: 'Check-up', r: 'Exames e consulta pra cuidar antes de precisar.' },
      { t: 'Mostrar exames', d: 'Tenho resultados em mãos', s: 'Consulta com análise de exames', r: 'Traga os resultados que a gente explica cada número.' } ] },
    cores: { bg: '#f6faf9', bg2: '#e8f2ef', card: '#ffffff', ink: '#0f2a26', mut: '#567069', acc: '#0f8b7a', acc2: '#5bb5a2', line: '#d6e6e1' },
    fontes: { h: 'Fraunces', b: 'Inter' },
    chamada: 'Atendimento que escuta, explica e acompanha você de verdade.',
    sub: 'Consultas com hora marcada, ambiente acolhedor e retorno sem burocracia.',
    cta: 'Agendar consulta',
    diferenciais: [
      { t: 'Tempo pra você', d: 'Consulta sem pressa, com espaço pras suas dúvidas.' },
      { t: 'Agendamento simples', d: 'Marca pelo WhatsApp e recebe a confirmação.' },
      { t: 'Acompanhamento', d: 'Retorno e orientações depois da consulta.' }
    ],
    servicos: [
      { nome: 'Consulta', desc: 'Avaliação completa e plano de cuidado.' },
      { nome: 'Retorno', desc: 'Acompanhamento da evolução.' },
      { nome: 'Exames', desc: 'Solicitação e análise de resultados.' },
      { nome: 'Check-up', desc: 'Prevenção pra cuidar antes de precisar.' }
    ],
    form: { titulo: 'Agende sua consulta', campos: ['servico', 'nome', 'dia', 'periodo'] },
    faq: [
      { p: 'Atende convênio?', r: 'Pergunta pra gente no WhatsApp quais convênios são aceitos.' },
      { p: 'Como agendo?', r: 'Pelo botão do WhatsApp. A gente confirma o horário com você.' },
      { p: 'Preciso levar algo?', r: 'Documento com foto e exames anteriores, se tiver.' }
    ]
  },

  odonto: {
    rotulo: 'Clínica odontológica', tema: 'claro', icone: 'dente',
    widget: 'triagem',
    triagem: { titulo: 'O que você quer pro seu sorriso?', opcoes: [
      { t: 'Dor ou sensibilidade', d: 'Incomoda pra comer ou beber', s: 'Avaliação', r: 'O dentista encontra a causa e já indica o tratamento, sem enrolação.', ico: 'dente' },
      { t: 'Dentes mais brancos', d: 'Clarear com segurança', s: 'Clareamento', r: 'Primeiro uma avaliação rápida, depois o clareamento indicado pro seu caso.', ico: 'flor' },
      { t: 'Alinhar os dentes', d: 'Aparelho ou alinhador', s: 'Ortodontia', r: 'Avaliamos a mordida e mostramos as opções de aparelho.', ico: 'check' },
      { t: 'Repor um dente', d: 'Perdi ou vou perder um dente', s: 'Implantes e próteses', r: 'Uma avaliação define se é implante, prótese ou outra solução.', ico: 'dente' },
      { t: 'Limpeza e check-up', d: 'Faz tempo que não vou', s: 'Avaliação e limpeza', r: 'Limpeza, check-up e orientação pra manter tudo em dia.', ico: 'relogio' } ] },
    cores: { bg: '#f7fafd', bg2: '#e9f1fa', card: '#ffffff', ink: '#0e2238', mut: '#566a80', acc: '#2b7de9', acc2: '#38c6d9', line: '#d8e4f0' },
    fontes: { h: 'Sora', b: 'Inter' },
    chamada: 'Sorriso cuidado sem medo de sentar na cadeira.',
    sub: 'Do check-up ao clareamento, com explicação clara de cada passo e plano que cabe no bolso.',
    cta: 'Agendar avaliação',
    diferenciais: [
      { t: 'Atendimento tranquilo', d: 'A gente explica tudo antes de começar.' },
      { t: 'Plano de tratamento claro', d: 'Você sabe o que vai ser feito e quanto custa.' },
      { t: 'Hora marcada', d: 'Sem sala de espera lotada.' }
    ],
    servicos: [
      { nome: 'Avaliação e limpeza', desc: 'Check-up, limpeza e orientação.' },
      { nome: 'Clareamento', desc: 'Sorriso mais branco com segurança.' },
      { nome: 'Restauração', desc: 'Cáries tratadas com resina na cor do dente.' },
      { nome: 'Canal', desc: 'Tratamento pra salvar o dente.' },
      { nome: 'Implantes e próteses', desc: 'Pra voltar a mastigar e sorrir.' },
      { nome: 'Ortodontia', desc: 'Aparelho fixo ou alinhadores.' }
    ],
    form: { titulo: 'Agende sua avaliação', campos: ['servico', 'nome', 'dia', 'periodo'] },
    faq: [
      { p: 'Atende convênio?', r: 'Pergunta pra gente no WhatsApp quais convênios são aceitos.' },
      { p: 'Parcela o tratamento?', r: 'Confirma as condições com a gente na avaliação.' },
      { p: 'Atende urgência?', r: 'Chama no WhatsApp contando o que está sentindo.' }
    ]
  },

  veterinaria: {
    rotulo: 'Clínica veterinária', tema: 'claro', icone: 'pata',
    widget: 'triagem',
    triagem: { titulo: 'Como podemos ajudar seu pet?', pergunta: 'O que seu pet precisa?', extra: 'pet', opcoes: [
      { t: 'Está diferente', d: 'Não come, vomita, está quieto', s: 'Consulta clínica', r: 'Se for urgente, chame agora no WhatsApp. O veterinário avalia e orienta o próximo passo.' },
      { t: 'Vacina', d: 'Primeira dose ou reforço', s: 'Vacinas', r: 'Traga a carteirinha, se tiver, que a gente confere o que está faltando.' },
      { t: 'Filhote novo', d: 'Primeira consulta', s: 'Consulta + plano de vacinas', r: 'Check-up, vermífugo e o calendário de vacinas do filhote.' },
      { t: 'Castração', d: 'Cirurgia programada', s: 'Castração', r: 'Começa com avaliação e exames, depois a gente marca a cirurgia.' },
      { t: 'Exames', d: 'Sangue, ultrassom e outros', s: 'Exames', r: 'Pode trazer o pedido do seu veterinário ou fazer a consulta aqui.' } ] },
    cores: { bg: '#f8faf6', bg2: '#ecf2e6', card: '#ffffff', ink: '#1a2a17', mut: '#5f705a', acc: '#3f8f3a', acc2: '#e8a33d', line: '#dbe5d4' },
    fontes: { h: 'Fraunces', b: 'Inter' },
    chamada: 'Quem cuida do seu bicho como se fosse da família.',
    sub: 'Consultas, vacinas e exames com veterinário que explica e acompanha cada passo.',
    cta: 'Agendar consulta',
    diferenciais: [
      { t: 'Atendimento com calma', d: 'Pet tranquilo, tutor bem informado.' },
      { t: 'Vacina em dia', d: 'A gente avisa quando chegar a hora do reforço.' },
      { t: 'Retorno pelo WhatsApp', d: 'Dúvida depois da consulta? É só chamar.' }
    ],
    servicos: [
      { nome: 'Consulta clínica', desc: 'Avaliação completa do seu pet.' },
      { nome: 'Vacinas', desc: 'V8, V10, antirrábica, gripe e mais.' },
      { nome: 'Exames', desc: 'Sangue, ultrassom e outros.' },
      { nome: 'Castração', desc: 'Com avaliação e pós-operatório.' },
      { nome: 'Vermifugação', desc: 'Proteção contra parasitas.' },
      { nome: 'Microchip', desc: 'Identificação pra nunca se perder.' }
    ],
    form: { titulo: 'Agende a consulta', campos: ['servico', 'nome', 'pet', 'dia'] },
    faq: [
      { p: 'Atende emergência?', r: 'Chama no WhatsApp agora contando o que está acontecendo.' },
      { p: 'Atende gato e cachorro?', r: 'Pergunta pra gente quais espécies são atendidas.' },
      { p: 'Preciso levar a carteirinha?', r: 'Sim, se tiver. Ajuda a ver o histórico de vacinas.' }
    ]
  },

  petshop: {
    rotulo: 'Pet shop', tema: 'claro', icone: 'pata',
    widget: 'agenda',
    cores: { bg: '#fffaf3', bg2: '#fdefdc', card: '#ffffff', ink: '#2b1d0e', mut: '#7a6650', acc: '#e8742c', acc2: '#3aa6a0', line: '#f1e2cc' },
    fontes: { h: 'Baloo 2', b: 'Inter' },
    chamada: 'Banho caprichado, tosa bonita e pet voltando cheiroso pra casa.',
    sub: 'Banho e tosa com hora marcada, ração e acessórios, e um time que ama bicho.',
    cta: 'Agendar banho',
    diferenciais: [
      { t: 'Hora marcada', d: 'Sem esperar o dia todo pelo seu pet.' },
      { t: 'Cuidado com carinho', d: 'Produtos próprios pra pele e pelagem.' },
      { t: 'Aviso quando fica pronto', d: 'Mensagem no WhatsApp com foto.' }
    ],
    servicos: [
      { nome: 'Banho', desc: 'Shampoo certo pra pelagem, secagem e perfume.' },
      { nome: 'Banho e tosa', desc: 'Tosa higiênica, na máquina ou na tesoura.' },
      { nome: 'Hidratação', desc: 'Pelo macio e brilhante.' },
      { nome: 'Corte de unhas', desc: 'Rápido e sem estresse.' },
      { nome: 'Ração e petiscos', desc: 'As marcas que o seu pet gosta.' },
      { nome: 'Acessórios', desc: 'Coleira, cama, brinquedo e roupinha.' }
    ],
    form: { titulo: 'Agende o banho', campos: ['servico', 'nome', 'pet', 'dia'] },
    faq: [
      { p: 'Buscam o pet em casa?', r: 'Pergunta pra gente no WhatsApp se tem leva e traz na sua região.' },
      { p: 'Quanto tempo demora?', r: 'Depende do porte e do serviço. A gente avisa quando ficar pronto.' },
      { p: 'Quanto custa?', r: 'Varia com o porte e a pelagem. Manda uma foto do pet no WhatsApp.' }
    ]
  },

  autoescola: {
    rotulo: 'Autoescola', tema: 'claro', icone: 'volante', nav: 'Matrícula',
    cores: { bg: '#f8f9fb', bg2: '#eef1f6', card: '#ffffff', ink: '#111827', mut: '#5b6474', acc: '#e11d48', acc2: '#f59e0b', line: '#e0e4eb' },
    fontes: { h: 'Archivo', b: 'Inter' },
    chamada: 'Sua CNH com instrutor paciente e aula que tira o medo do volante.',
    sub: 'Primeira habilitação, adição de categoria e aulas pra quem já tem carta e quer perder o medo.',
    cta: 'Quero me matricular',
    diferenciais: [
      { t: 'Instrutor paciente', d: 'Aula no seu ritmo, sem grito e sem pressão.' },
      { t: 'Horário flexível', d: 'Aulas encaixadas na sua rotina.' },
      { t: 'Acompanhamento até a prova', d: 'A gente te prepara pro exame do Detran.' }
    ],
    servicos: [
      { nome: 'Primeira habilitação (A/B)', desc: 'Moto, carro ou os dois.' },
      { nome: 'Adição de categoria', desc: 'Já tem carro e quer moto, ou o contrário.' },
      { nome: 'Aulas para habilitados', desc: 'Pra quem tem CNH e perdeu a prática.' },
      { nome: 'Mudança de categoria', desc: 'C, D e E pra quem trabalha dirigindo.' },
      { nome: 'Reciclagem', desc: 'Curso pra regularizar a CNH suspensa.' },
      { nome: 'Renovação', desc: 'A gente orienta todo o processo.' }
    ],
    form: { titulo: 'Fale com a gente', campos: ['servico', 'nome', 'periodo'] },
    faq: [
      { p: 'Quanto tempo leva pra tirar a CNH?', r: 'Depende da agenda do Detran e das suas aulas. A gente te explica no WhatsApp.' },
      { p: 'Parcela?', r: 'Confirma as condições de pagamento com a gente no WhatsApp.' },
      { p: 'Tem aula no fim de semana?', r: 'Pergunta pra gente os horários disponíveis.' }
    ]
  },

  tatuagem: {
    rotulo: 'Estúdio de tatuagem', tema: 'escuro', icone: 'agulha', nav: 'Orçamento',
    cores: { bg: '#0a0a0a', bg2: '#121111', card: '#171615', ink: '#f2efe9', mut: '#a39e95', acc: '#e23d3d', acc2: '#e9c46a', line: '#272523' },
    fontes: { h: 'Fraunces', b: 'Inter' },
    chamada: 'Arte na pele, feita com calma, do rascunho à cicatrização.',
    sub: 'Projetos autorais e releituras, com material descartável e orientação de cuidado depois da sessão.',
    cta: 'Pedir orçamento',
    diferenciais: [
      { t: 'Desenho exclusivo', d: 'A sua ideia vira um projeto só seu.' },
      { t: 'Biossegurança', d: 'Material descartável e estúdio esterilizado.' },
      { t: 'Acompanhamento', d: 'Dúvida na cicatrização? A gente responde.' }
    ],
    servicos: [
      { nome: 'Tatuagem autoral', desc: 'Projeto criado do zero pra você.' },
      { nome: 'Fine line', desc: 'Traço fino e delicado.' },
      { nome: 'Blackwork', desc: 'Preto sólido e contraste forte.' },
      { nome: 'Realismo', desc: 'Retratos e cenas cheias de detalhe.' },
      { nome: 'Cobertura', desc: 'Uma nova arte por cima da antiga.' },
      { nome: 'Piercing', desc: 'Aplicação com joia de titânio.' }
    ],
    form: { titulo: 'Conta sua ideia', campos: ['servico', 'nome', 'relato'] },
    faq: [
      { p: 'Como funciona o orçamento?', r: 'Manda a ideia, o tamanho e o local do corpo no WhatsApp.' },
      { p: 'Precisa de sinal?', r: 'A gente te explica como reservar a data no WhatsApp.' },
      { p: 'Como cuido depois?', r: 'Você sai do estúdio com todas as orientações.' }
    ]
  },

  escola: {
    rotulo: 'Escola de música e dança', tema: 'claro', icone: 'nota',
    cores: { bg: '#fbf9ff', bg2: '#f0ebfb', card: '#ffffff', ink: '#1d1630', mut: '#665c80', acc: '#7c3aed', acc2: '#f472b6', line: '#e5dcf6' },
    fontes: { h: 'Fraunces', b: 'Inter' },
    chamada: 'Aprender por prazer, no seu ritmo, desde a primeira aula.',
    sub: 'Aulas pra crianças e adultos, do zero ao palco, com professores que acompanham sua evolução.',
    cta: 'Agendar aula experimental',
    diferenciais: [
      { t: 'Aula experimental', d: 'Conhece a escola antes de decidir.' },
      { t: 'Turmas pequenas', d: 'Atenção pra cada aluno.' },
      { t: 'Apresentações', d: 'Momentos pra mostrar o que aprendeu.' }
    ],
    servicos: [
      { nome: 'Violão e guitarra', desc: 'Do primeiro acorde ao solo.' },
      { nome: 'Teclado e piano', desc: 'Leitura, técnica e repertório.' },
      { nome: 'Canto', desc: 'Respiração, afinação e confiança.' },
      { nome: 'Bateria', desc: 'Ritmo e coordenação.' },
      { nome: 'Dança', desc: 'Ballet, jazz, danças urbanas e mais.' },
      { nome: 'Musicalização infantil', desc: 'Primeiro contato com a música.' }
    ],
    form: { titulo: 'Agende sua aula experimental', campos: ['servico', 'nome', 'dia', 'periodo'] },
    faq: [
      { p: 'Precisa ter instrumento?', r: 'Pra começar não. A gente te orienta na hora de comprar.' },
      { p: 'A partir de que idade?', r: 'Pergunta pra gente as turmas disponíveis pra cada idade.' },
      { p: 'Quanto custa?', r: 'Manda uma mensagem que a gente te passa os planos atuais.' }
    ]
  }
};

/* Nicho da planilha de leads → preset */
window.NICHO_DA_PLANILHA = {
  'Barbearia / Salão': 'barbearia',
  'Estética / Beleza': 'beleza',
  'Oficina / Serviço automotivo': 'oficina',
  'Estética automotiva / Lava-rápido': 'estetica-automotiva',
  'Academia / Studio': 'academia',
  'Fisioterapia / Pilates': 'clinica',
  'Ótica': 'otica',
  'Clínica / Consultório': 'clinica',
  'Clínica odontológica': 'odonto',
  'Clínica veterinária': 'veterinaria',
  'Pet shop': 'petshop',
  'Autoescola': 'autoescola',
  'Estúdio de tatuagem': 'tatuagem',
  'Escola de música/dança': 'escola'
};
