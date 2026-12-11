#!/bin/sh
# Build do Cloudflare Pages (projeto scroll-house). Saída: dist/
#   /            site comercial (site/)
#   /vitrine     HUD do portfólio (portfolio/)
#   /demos/<x>   demos antigas (pastas na raiz) + prévias e modelos de nicho (demos/)
set -e
rm -rf dist
mkdir -p dist/vitrine dist/demos
cp -r site/. dist/
cp -r portfolio/. dist/vitrine/
for d in barbearia dikebras energetico estetica vhstudio; do cp -r "$d" "dist/demos/$d"; done
cp -r demos/. dist/demos/
# (as prévias já têm <meta name=robots content=noindex>)
