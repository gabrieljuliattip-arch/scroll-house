# Scroll-House — site holográfico

Site de apresentação da Scroll-House com interface de holograma.

## Como abrir
Abra `index.html` no navegador (duplo clique) ou, no Antigravity, use uma extensão como Live Server.

## Estrutura
- `index.html` — esqueleto da página
- `css/style.css` — visual (cores no topo, em `:root`)
- `js/data.js` — **todo o conteúdo**: falas da inicialização, opções do menu, projetos e textos das seções
- `js/globe.js` — globo em wireframe girando (canvas)
- `js/panel.js` — painel que se monta em tempo real (moldura, wireframe, texto digitado)
- `js/app.js` — fluxo: inicialização → globo com menu → painéis (rotas `#portfolio`, `#servicos`...)

## Partes
1. ✅ Inicialização, globo com menu e portfólio montando em tempo real
2. ⏳ Serviços, Como trabalho, Sobre e Contato (hoje com conteúdo provisório)
3. ⏳ Prints reais dos projetos, WhatsApp e domínio
