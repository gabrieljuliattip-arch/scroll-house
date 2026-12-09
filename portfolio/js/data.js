// Conteúdo do site. Edite aqui textos, projetos e seções sem mexer no resto do código.
window.SH = {
  // Linhas do log de inicialização: [texto, rótulo curto no centro]
  boot: [
    ['SCROLL-HOUSE OS v1.0 :: kernel holográfico', 'kernel'],
    ['Verificando integridade dos módulos...', 'integridade'],
    ['Carregando banco de projetos (7 registros)', 'projetos'],
    ['Compilando sistemas sob medida', 'compilando'],
    ['Sincronizando interface de agendamento', 'sincronia'],
    ['Estabelecendo canal seguro (TLS 1.3)', 'segurança'],
    ['Renderizando núcleo holográfico', 'renderização'],
    ['Calibrando órbitas e partículas', 'calibragem'],
    ['Sistema online. Bem-vindo.', 'online']
  ],

  // Módulos que aparecem no painel de diagnóstico
  modules: ['Núcleo holográfico', 'Renderizador 3D', 'Banco de projetos', 'Módulo de portfólio',
    'Módulo de serviços', 'Agenda inteligente', 'Interface de contato', 'Criptografia', 'Motor de layout'],

  // Opções em volta do globo. "id" é usado na URL (#portfolio etc.).
  menu: [
    { id: 'portfolio', label: 'Portfólio',     sub: 'Projetos entregues', main: true, info: '7 projetos entre sistemas de gestão e sites. Os cards se montam ao vivo.' },
    { id: 'servicos',  label: 'Serviços',      sub: 'O que eu faço', info: 'Site profissional, site com agendamento e sistema sob medida.' },
    { id: 'como',      label: 'Como trabalho', sub: 'Do papo à entrega', info: 'Conversa, proposta, desenvolvimento e suporte em 4 etapas.' },
    { id: 'sobre',     label: 'Sobre',         sub: 'Quem está por trás', info: 'Atendimento direto com quem desenvolve o seu sistema.' },
    { id: 'contato',   label: 'Contato',       sub: 'Pedir orçamento', info: 'Conte o que precisa e receba a resposta pelo WhatsApp.' }
  ],

  // Projetos do portfólio. "kind": sistema | cliente | demo
  // "shape" escolhe o desenho do wireframe: dash (sistema) | site
  projects: [
    { name: 'Scuba Flow', kind: 'Sistema', shape: 'dash', img: 'img/scubaflow.jpg',
      text: 'Gestão completa para escolas de mergulho: alunos, turmas, viagens, metas e financeiro.',
      list: ['Painel com metas do mês', 'Turmas e viagens', 'Venda rápida'] },
    { name: 'Lentix', kind: 'Sistema', shape: 'dash', img: 'img/lentix.jpg',
      text: 'Sistema para óticas com clientes, agenda, vendas, estoque e painel de faturamento.',
      list: ['Painel de vendas', 'Estoque e financeiro', 'Aniversariantes e WhatsApp'] },
    { name: 'Werec', kind: 'Cliente ativo', shape: 'site',
      text: 'Site mantido no ar todo mês, com atualizações e suporte.',
      list: ['Hospedagem', 'Manutenção mensal'] },
    { name: 'Dikebras', kind: 'Barbearia', shape: 'site', img: 'img/dikebras.jpg',
      text: 'Site para barbearia com bar e sinuca: agendamento, plano mensal e cardápio.',
      list: ['Agendamento online', 'Plano de assinatura', 'Área do cliente'] },
    { name: 'Navalha', kind: 'Barbearia', shape: 'site', img: 'img/navalha.jpg',
      text: 'Site elegante para barbearia com serviços, equipe e horários.',
      list: ['Serviços e preços', 'Equipe', 'Agendar horário'] },
    { name: 'Espelhado', kind: 'Estética automotiva', shape: 'site', img: 'img/espelhado.jpg',
      text: 'Site de polimento e vitrificação com antes e depois e avaliação agendada.',
      list: ['Antes e depois', 'Agendar avaliação'] },
    { name: 'Raio', kind: 'Site de produto', shape: 'site', img: 'img/raio.jpg',
      text: 'Página de lançamento de energético com lata em 3D e sabores.',
      list: ['Produto em 3D', 'Sabores e compra'] }
  ],

  // Seções que ainda serão desenvolvidas nas próximas partes.
  sections: {
    servicos: [
      { name: 'Site profissional', kind: 'Para ser encontrado', text: 'Site rápido, bonito no celular, com botão direto para o seu WhatsApp.', list: ['Aparece no Google', 'Mapa e horários'] },
      { name: 'Site com agendamento', kind: 'Mais procurado', text: 'Seu cliente marca horário sozinho e recebe lembrete automático.', list: ['Painel da agenda', 'Lembretes'] },
      { name: 'Sistema sob medida', kind: 'Para organizar a empresa', text: 'Clientes, vendas, estoque e financeiro do jeito que o seu negócio funciona.', list: ['Funções do seu ramo', 'Relatórios'] }
    ],
    como: [
      { name: '1. Conversa', kind: 'Etapa', text: 'Entendo como funciona o seu negócio e o que hoje dá mais trabalho.' },
      { name: '2. Proposta', kind: 'Etapa', text: 'Você recebe o que será feito, prazo e valor, sem surpresas.' },
      { name: '3. Desenvolvimento', kind: 'Etapa', text: 'Mostro o andamento e você pede ajustes de cores e funções.' },
      { name: '4. Entrega e suporte', kind: 'Etapa', text: 'Coloco no ar, ensino a usar e mantenho tudo funcionando.' }
    ],
    sobre: [
      { name: 'Scroll-House', kind: 'Módulo em construção', text: 'Aqui vai a sua apresentação: quem você é, sua história e por que criou a Scroll-House.' }
    ],
    contato: [
      { name: 'WhatsApp', kind: 'Módulo em construção', text: 'Aqui vai o formulário de orçamento que abre a conversa no seu WhatsApp.' }
    ]
  }
};
