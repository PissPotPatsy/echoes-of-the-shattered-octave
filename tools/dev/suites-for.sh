#!/usr/bin/env bash
# The test suites a change can reach (any phase).
#   tools/dev/suites-for.sh [BASE]        # files changed since BASE (default origin/main), plus the work tree
#   tools/dev/suites-for.sh -f a.js b.js  # these files
# Prints suite names (no .test.js), one per line, for /tmp/run149.sh or tools/dev/runsuites.sh.
# A suite is reached when it names a changed module's global (LIVED160), its file name (lived160.js),
# or a map id the change defines or edits. order158 is always included (the story-order rule), and
# so are creatures, folk20 and body21 when a change adds a foe, an item or gear.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
if [ "${1:-}" = "-f" ]; then shift; FILES="$*"; else
  BASE="${1:-origin/main}"
  FILES="$( (git diff --name-only "$BASE"...HEAD; git diff --name-only; git ls-files --others --exclude-standard) | sort -u)"
fi
declare -A HIT
add() { [ -f "test/$1.test.js" ] && HIT[$1]=1 || true; }
add order158
for f in $FILES; do
  case "$f" in
    test/*.test.js) n="${f#test/}"; add "${n%.test.js}";;
    js/*.js)
      [ -f "$f" ] || continue
      base="$(basename "$f")"
      # its globals: window.X = / const X = (function / var X =
      globs="$(grep -oE '^(window\.|const |var |let )?[A-Z][A-Z0-9_]{3,} ?= ' "$f" | sed -E 's/^(window\.|const |var |let )//; s/ ?= $//' | sort -u | head -8 || true)"
      pat="${base%.js}\\b"; for g in $globs; do pat="$pat|\\b$g\\b"; done
      for t in $(grep -lE "$pat" test/*.test.js 2>/dev/null); do n="${t#test/}"; add "${n%.test.js}"; done
      # map ids it names in ROOMS-style tables or loadMap calls
      for id in $(grep -oE "(^|[ {,])['\"]?(p[0-9]+[a-z]?_[a-z0-9_]+|lib_[a-z_]+)['\"]?:" "$f" | grep -oE "(p[0-9]+[a-z]?_[a-z0-9_]+|lib_[a-z_]+)" | sort -u | head -40); do
        for t in $(grep -l "'$id'" test/*.test.js 2>/dev/null | head -6); do n="${t#test/}"; add "${n%.test.js}"; done
      done
      if grep -qE 'ENEMY_TYPES|ICONS\.PIX|GEARLOOK21' "$f"; then add creatures; add folk20; add body21; fi;;
    index.html) add desktop;;
    locales/*|tools/i18n/*) add access;;
  esac
done
printf '%s\n' "${!HIT[@]}" | sort
