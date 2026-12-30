# Optique de France — site institucional (prévia)

Site estático, sem build. Abrir `index.html` num servidor local (`python3 -m http.server`).

- `js/abertura.js` abertura: o óculos gira da vista 3/4 (`img/oculos-34.webp`) para a frontal (`img/oculos-frente.webp`); o título fica fora de foco e só nítido dentro das lentes (`img/lentes-mascara.png`, desenhada sobre a foto frontal); ao rolar, entra todo em foco.
  Para usar o vídeo do giro: salvar em `video/oculos-giro.mp4` e descomentar a tag `<video>` na abertura do `index.html`. O último quadro do vídeo precisa ser a foto frontal, para a máscara das lentes encaixar.
- As imagens da coleção são renders 3D ilustrativos (o gerador está no histórico do git, em `js/oculos.js`).
- `js/site.js` menu, animações de entrada, mapa sob demanda, agendamento → WhatsApp e eventos no `dataLayer`
  (`clique_whatsapp`, `clique_loja`, `clique_como_chegar`, `clique_telefone`, `agendamento_enviado`, `mapa_aberto`).

## Antes do lançamento
- Trocar as molduras "Foto real" pelas fotos da loja e as imagens 3D da coleção pelas fotos de estúdio.
- Preencher tudo marcado com o selo "a confirmar" (horário, e-mail, história, equipe, exame de vista, marcas, CNPJ).
- Datas das avaliações: puxar do Google Meu Negócio.
- Remover `<meta name="robots" content="noindex">` de todas as páginas e o selo "Prévia · Scroll House".
- Colar o snippet do GTM atual no `<head>`; criar redirecionamentos 301 do WordPress no `.htaccess` da Hostinger.
