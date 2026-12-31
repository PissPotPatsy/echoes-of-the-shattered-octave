#!/usr/bin/env bash
# One shard of test/ on a GitHub runner (.github/workflows/suites.yml): SHARD of SHARDS, two suites at a time, a red one tried twice.
# A suite that is red the first time and green the second is told as a warning. Exit 1 if any stayed red.
set -u
cd "$(dirname "$0")/../.."; O="${RUNNER_TEMP:-/tmp}/suites"; mkdir -p "$O"
python3 -m http.server 4500 --bind 127.0.0.1 > /dev/null 2>&1 &
export PREVIEW_URL=http://127.0.0.1:4500 O
if [ -s .github/suites-only.txt ]; then grep -v '^#' .github/suites-only.txt; else ls test/*.test.js | sed 's#test/##; s#\.test\.js$##'; fi | grep . | sort -u | awk -v s="$SHARD" -v n="$SHARDS" 'NR % n == s' > "$O/list"
one() {
  local t=$1 k rc s=$(date +%s)
  for k in 1 2; do timeout 1500 node "test/$t.test.js" > "$O/$t.$k.txt" 2>&1; rc=$?; [ $rc = 0 ] && break; done
  echo "$t rc=$rc try=$k $(( $(date +%s) - s ))s" | tee -a "$O/sum"
}
export -f one
xargs -P 3 -I{} bash -c 'one "$@"' _ {} < "$O/list"
echo "::group::result"; sort "$O/sum"; echo "::endgroup::"
say() { sed 's/\x1b\[[0-9;]*m//g' "$1" | grep -E "FAIL|not ok|✗|Error|error|timeout" | head -4 | cut -c1-260 | tr '\n' '~' | sed 's/%/%25/g; s/~/%0A/g'; }
while read -r t rc k _; do
  [ "$rc" = rc=0 ] || echo "::error title=$t::$rc $(say "$O/$t.2.txt")"
  [ "$rc" = rc=0 ] && [ "$k" = try=2 ] && echo "::warning title=$t::green the second time $(say "$O/$t.1.txt")"
done < <(sort "$O/sum")
echo "::notice title=shard $SHARD::$(sort "$O/sum" | awk '{print $1" "$2" "$4}' | tr '\n' ';' | cut -c1-3000)"
! grep -qv "rc=0" "$O/sum"
