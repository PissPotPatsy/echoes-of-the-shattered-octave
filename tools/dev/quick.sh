#!/usr/bin/env bash
# An early look at the browser suites with no browser and no lock (Phase 230):   BASE=/path/to/another/tree tools/dev/quick.sh dirge225 nineteen226
# Each suite runs in node on tools/dev/fakepage.js, on this tree. One that is red, or does not end, runs on BASE too (its own copy of the suite), and
# what is printed is only what is red here and not there. OUT keeps every output (default /tmp/quick), LIMIT is seconds a suite (default 300).
# It cannot judge pictures, WebGL, sound, layout, real keys or timing: see the head of tools/dev/fakepage.js. A suite takes one to five minutes.
# "as there": the same lines are red on both. "not judged": it did not get through, or got less far, with no line to show for it. For the last word: the browser (tools/dev/one-browser.sh, or the suites on GitHub).
[ $# -eq 0 ] && { echo "usage: BASE=<tree> tools/dev/quick.sh <suite>..." >&2; exit 2; }
HERE=$(cd "$(dirname "$0")/../.." && pwd); OUT=${OUT:-/tmp/quick}; LIMIT=${LIMIT:-300}; mkdir -p "$OUT/here" "$OUT/base"; bad=0
one() { ( cd "$1" && FAKE_ROOT="$1" PREVIEW_URL=http://x PLAYWRIGHT_MODULE="$HERE/tools/dev/fakepage.js" timeout "$LIMIT" node "test/$2.test.js" ) > "$3" 2>&1; }
red() { grep -aE '^\s*(FAIL|not ok)' "$1" | sed -E 's/[0-9]+(\.[0-9]+)?/#/g' | cut -c1-90 | sort -u; }
for s in "$@"; do s=${s%.test.js}; s=${s##*/}
  [ -f "$HERE/test/$s.test.js" ] || { echo "$s: no such suite"; bad=1; continue; }
  one "$HERE" "$s" "$OUT/here/$s.txt"; h=$?; n=$(grep -acE '^\s*PASS' "$OUT/here/$s.txt")
  if [ $h -eq 0 ] && [ -z "$(red "$OUT/here/$s.txt")" ]; then echo "$s: green ($n)"; continue; fi
  if [ -z "$BASE" ] || [ ! -f "$BASE/test/$s.test.js" ]; then echo "$s: red here (exit $h, $n passed), and nothing to compare with"; red "$OUT/here/$s.txt" | sed 's/^/    /'; bad=1; continue; fi
  one "$BASE" "$s" "$OUT/base/$s.txt"; b=$?; m=$(grep -acE '^\s*PASS' "$OUT/base/$s.txt")
  new=$(comm -23 <(red "$OUT/here/$s.txt") <(red "$OUT/base/$s.txt"))
  if [ $h -ne 0 ] && [ $b -eq 0 ]; then echo "$s: STOPS HERE and not there (exit $h, $n passed; there $m)"; echo "$new" | sed 's/^/    /'; bad=1
  elif [ -n "$new" ]; then echo "$s: RED HERE and not there"; echo "$new" | sed 's/^/    /'; bad=1
  elif [ $h -ge 124 ] || [ $b -ge 124 ] || [ "$n" -lt "$m" ]; then echo "$s: not judged (exit $h, $n passed; there exit $b, $m)"
  else echo "$s: as there ($n passed, there $m)"; fi
done; exit $bad
