# Ferramentas · prévias de site (chat Demos)

## Fazer a prévia de um lead (≈15 min)
1. Copie `leads/_exemplo.json` para `leads/<pasta>.json` (pasta = nome-do-negocio-bairro, minúsculas e hífens).
2. Preencha só o que é real: nome, nicho, bairro/cidade, endereço, WhatsApp, Instagram, horários, serviços e preços
   que o negócio publica. O que faltar, o kit completa com textos neutros do nicho (sem inventar preço, prêmio ou avaliação).
3. `node ferramentas/nova-demo.cjs ferramentas/leads/<pasta>.json` → cria `site/demos/<pasta>/index.html` e `og.jpg`.
4. Commit e push na `main`: sai em `https://scroll-house.pages.dev/demos/<pasta>/` em ~1 min.

Nichos: barbearia, beleza, oficina, estetica-automotiva, academia, otica, clinica, odonto, veterinaria, petshop,
autoescola, tatuagem, escola. Mapa da planilha → nicho em `site/demos/_kit/nichos.js` (NICHO_DA_PLANILHA).

Fotos: coloque os arquivos (jpg/png) em `site/demos/<pasta>/` e liste em `"fotos": ["foto1.jpg", ...]` (a 1ª vira a capa). O gerador converte pra webp 600/1200 px com srcset.

## Modelos de nicho (vitrine)
`node ferramentas/nova-demo.cjs --modelos` refaz `site/demos/modelo-*` a partir de `modelos.json`.
Lista em `https://scroll-house.pages.dev/demos/`.

## Onde fica
Tudo em `site/demos/`. O build do Cloudflare Pages copia `site/` para a raiz, então `site/demos/<pasta>` sai em `/demos/<pasta>/`
sem mexer na configuração do Cloudflare. (Não use os nomes barbearia, dikebras, energetico, estetica, vhstudio: são as demos antigas.)

## Como a página é montada
- O gerador abre a página no Chromium, deixa o kit montar e grava o HTML pronto (abre sem JavaScript, rápido no 4G, prévia certa no WhatsApp).
  No navegador, o kit só liga o comportamento (`body data-pronto="1"`). Mudou o kit? Rode o gerador de novo em todas as demos.
- Recursos interativos (`_kit/widgets.js`, campo `widget` do nicho): `agenda` (barbearia, beleza, pet shop; use `"equipe": [...]` e `"fechado": [0,1]`),
  `configurador` com antes/depois no scroll (estética automotiva), `triagem` (clínica, odonto, oficina, veterinária). Os outros nichos usam o formulário simples.
- Selo fixo "Modelo demonstrativo — Scroll House" em todas (desliga com `"previa": false`).
