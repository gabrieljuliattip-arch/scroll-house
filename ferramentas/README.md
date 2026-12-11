# Ferramentas · prévias de site (chat Demos)

## Fazer a prévia de um lead (≈15 min)
1. Copie `leads/_exemplo.json` para `leads/<pasta>.json` (pasta = nome-do-negocio-bairro, minúsculas e hífens).
2. Preencha só o que é real: nome, nicho, bairro/cidade, endereço, WhatsApp, Instagram, horários, serviços e preços
   que o negócio publica. O que faltar, o kit completa com textos neutros do nicho (sem inventar preço, prêmio ou avaliação).
3. `node ferramentas/nova-demo.cjs ferramentas/leads/<pasta>.json` → cria `demos/<pasta>/index.html` e `og.jpg`.
4. Commit e push na `main`: sai em `https://scroll-house.pages.dev/demos/<pasta>/` em ~1 min.

Nichos: barbearia, beleza, oficina, estetica-automotiva, academia, otica, clinica, odonto, veterinaria, petshop,
autoescola, tatuagem, escola. Mapa da planilha → nicho em `demos/_kit/nichos.js` (NICHO_DA_PLANILHA).

Fotos: coloque os arquivos em `demos/<pasta>/` e liste em `"fotos": ["foto1.jpg", ...]` (a 1ª vira a capa).

## Modelos de nicho (vitrine)
`node ferramentas/nova-demo.cjs --modelos` refaz `demos/modelo-*` a partir de `modelos.json`.
Lista em `https://scroll-house.pages.dev/demos/`.

## Build (Cloudflare Pages)
Comando: `sh build.sh` → `dist/`. Tudo que está em `demos/` vai para `/demos/`.
