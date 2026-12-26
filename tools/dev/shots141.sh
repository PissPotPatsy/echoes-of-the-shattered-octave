#!/bin/bash
# tools/dev/shots141.sh [name ...]   Phase 141's pictures into screenshots/p141/141-*.jpg, through the browser lock.
# Each scene is taken in a page of its own, so one scene's staging never leaks into the next.
# Names: gate sight clerk board oakhaven (default: all). Serve the game first at $PORT (default 4232).
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; PORT="${PORT:-4232}"; cd "$ROOT" || exit 1
NAMES="$*"; [ -z "$NAMES" ] && NAMES="gate sight clerk board oakhaven"
for n in $NAMES; do
  PREVIEW_URL=http://127.0.0.1:$PORT PLAYWRIGHT_MODULE=${PLAYWRIGHT_MODULE:-/opt/npm-tools/node_modules/playwright} \
    timeout 1200 tools/dev/browser.sh node tools/dev/shots141.js "$ROOT/screenshots/p141" "$n" || echo "scene $n failed"
done
