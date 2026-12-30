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
- Abertura sem foto: cada nicho tem a sua ilustração em `_kit/artes.js` (poste, mechas, quadro de ferramentas, piano que toca...), que acompanha a cor escolhida. Com `"fotos"`, entra a foto do negócio.
- Cenas 3D (academia, barbearia, ótica, estética automotiva, oficina e tatuagem): renderizadas no Blender em camadas (`_kit/<nicho>/*.webp`, com `-p` para o celular); as máscaras `cor` recebem a cor da marca ao vivo. Pra mudar forma ou material: `pip install bpy pillow numpy` e
     python ferramentas/arte-academia.py R 1400 110 <fonte.otf> barra0,barra1,labio0,rack0,rack1,forma     (uns 10 min)
     python ferramentas/arte-barbearia.py R/escuro 1180 80 escuro   e   R/claro 1180 80 claro              (uns 5 min cada)
     python ferramentas/arte-otica.py R 1180 90 mesa,forma   e   R 1180 110 oculos0,oculos1,lente          (uns 5 min)
     python ferramentas/arte-estetica.py R 1100 90          (uns 7 min; a pasta no kit é `estetica`)
     python ferramentas/arte-oficina.py R 1100 100         (uns 5 min; precisa também de `pip install shapely`)
     python ferramentas/arte-tatuagem.py R 1100 90        (uns 9 min; também usa shapely). Os três desenhos são código, em `TATUS` no artes.js; se mudar câmera ou papel, recalcule `MESA` e `PONTA` pelo R/medidas.json
     python ferramentas/arte-camadas.py R site/demos/_kit/<nicho> <nicho>
  `cena3d.py` tem as peças comuns (materiais, torno, luz, câmera). A barbearia tem dois postes: preto com globo aceso no fundo escuro e cromado no claro; as listras são SVG e giram no site.
- Recursos interativos (`_kit/widgets.js`, campo `widget` do nicho): `agenda` (barbearia, beleza, pet shop; use `"equipe": [...]` e `"fechado": [0,1]`),
  `configurador` com antes/depois no scroll (estética automotiva), `triagem` (clínica, odonto, oficina, veterinária). Os outros nichos usam o formulário simples.
- Selo fixo "Modelo demonstrativo — Scroll House" em todas (desliga com `"previa": false`).

## Painel "Personalizar este site" (todas as demos)
O cliente troca cor, fundo, cantos, letra, proposta e tela (computador, tablet, celular) e a página muda na hora, sem recarregar.
As escolhas ficam no link (`?v=...`, botão de copiar) e na mensagem do WhatsApp do botão "Quero o meu assim".

- `site/demos/_kit/estudio.js`: o motor (paletas, fontes, painel, prévia do celular, link). Lê `window.ESTUDIO_SITE`.
- `site/demos/_kit/estudio-kit.js` + `propostas.js`: ligam o painel nas prévias e modelos; as 3 propostas extras de cada nicho são textos em `propostas.js`.
- `site/demos/_kit/estudio-cena.js` + `<site 3D>/personaliza.js`: ligam o painel em barbearia, dikebras, energetico, estetica e vhstudio.
- Cor nova: uma linha em `CORES`; fonte nova: uma linha em `FONTES` (as duas em `estudio.js`). O contraste do texto é calculado sozinho.
- O nome só é editável nos modelos fictícios; prévia de lead real mantém o nome do negócio.
- Mudou o HTML gerado pelo kit? `node ferramentas/nova-demo.cjs --tudo --sem-og` refaz todas as páginas sem mexer nas imagens de compartilhamento.
- Os sites 3D pedem o painel em `../_kit/`, que só existe no endereço publicado (`/demos/<site>/`). Abertos sozinhos no Live Server, funcionam sem o painel.
