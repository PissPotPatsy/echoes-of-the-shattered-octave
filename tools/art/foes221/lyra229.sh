#!/usr/bin/env bash
# Phase 229: Lyra again, after one of her paintings in src/ has been changed (see the head of lyra229.py). One command:
#   PREVIEW_URL=http://127.0.0.1:<port> tools/art/foes221/lyra229.sh [folder for pictures to look at]
# the cuts and the pieces, the table in js/figs229b.js, her sprites in js/assets.js, and the four still poses, made from the moving figure.
set -e; cd "$(dirname "$0")/../../.."
python3 tools/art/foes221/lyra229.py "$@"
node tools/art/foes221/bake.js still lyra,lyra_coat
PLAYWRIGHT_MODULE=${PLAYWRIGHT_MODULE:-/opt/npm-tools/node_modules/playwright} tools/dev/one-browser.sh timeout 300 node tools/art/foes221/bake.js poses lyra,lyra_coat
