#!/bin/bash
# gh.sh <sha> : how GitHub's shards stand, and each red suite
R=repos/PissPotPatsy/echoes-of-the-shattered-octave
gh api "$R/commits/$1/check-runs?per_page=100" --jq '.check_runs[]|[.id,.name,.status,.conclusion]|@tsv' > /tmp/gh.$$
cut -f3,4 /tmp/gh.$$ | sort | uniq -c
awk -F'\t' '$3=="completed"{print $1}' /tmp/gh.$$ | while read i; do gh api "$R/check-runs/$i/annotations" --jq '.[]|select(.title!=null and .title!="" and .annotation_level!="notice")|[.annotation_level,.title,(.message|gsub("\n";" ~ "))]|@tsv' | cut -c1-520; done | sort -u
