#!/bin/sh
# Builds out/Vistazo.zip with the layout Decky's installer expects (one top-level folder).
set -e
cd "$(dirname "$0")"
if command -v pnpm >/dev/null; then pnpm run build >/dev/null; else npx -y pnpm@9.15.9 run build >/dev/null; fi
rm -rf out && mkdir -p "out/Vistazo +HLTB/dist"
cp plugin.json package.json main.py README.md LICENSE "out/Vistazo +HLTB/"
cp dist/index.js "out/Vistazo +HLTB/dist"/
cp -r theme "out/Vistazo +HLTB/"
(cd out && zip -qr "Vistazo-HLTB.zip" "Vistazo +HLTB")
sha256sum out/Vistazo-HLTB.zip
