# Optique de France — site institucional (prévia)

Site estático, sem build. Abrir `index.html` num servidor local (`python3 -m http.server`).

- `js/abertura.js` abertura com óculos 3D: o título fica fora de foco e só fica nítido através da lente.
  Só liga em aparelho capaz (WebGL, 4+ núcleos, sem "reduzir movimento", sem economia de dados); senão fica a imagem `img/oculos-abertura.webp` e o texto nítido.
- `js/oculos.js` modelo 3D dos óculos feito em código (formatos e acabamentos). As imagens da coleção foram renderizadas dele.
- `js/site.js` menu, animações de entrada, mapa sob demanda, agendamento → WhatsApp e eventos no `dataLayer`
  (`clique_whatsapp`, `clique_loja`, `clique_como_chegar`, `clique_telefone`, `agendamento_enviado`, `mapa_aberto`).
- `vendor/` Three.js 0.160 local (sem CDN).

## Antes do lançamento
- Trocar as molduras "Foto real" pelas fotos da loja e as imagens 3D da coleção pelas fotos de estúdio.
- Preencher tudo marcado com o selo "a confirmar" (horário, e-mail, história, equipe, exame de vista, marcas, CNPJ).
- Datas das avaliações: puxar do Google Meu Negócio.
- Remover `<meta name="robots" content="noindex">` de todas as páginas e o selo "Prévia · Scroll House".
- Colar o snippet do GTM atual no `<head>`; criar redirecionamentos 301 do WordPress no `.htaccess` da Hostinger.
