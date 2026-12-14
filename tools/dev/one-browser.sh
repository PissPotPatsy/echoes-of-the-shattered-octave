#!/usr/bin/env bash
# Run ONE browser job at a time on this machine (2 cores, ~8 GB, no graphics chip: a second browser gets one killed for memory).
# Usage: tools/dev/one-browser.sh <command...>     e.g. tools/dev/one-browser.sh node test/foo.test.js
# It holds both of tools/dev/browser.sh's slots, so nothing started through browser.sh runs beside it.
# tools/dev/browser.sh inside it once deadlocked (12 Dec 2026): a leading browser.sh is dropped here, and any deeper one sees
# OCTAVE_ONE_BROWSER and takes no lock.
[ $# -eq 0 ] && { echo "usage: tools/dev/one-browser.sh <command...>" >&2; exit 2; }
[ "$(basename "$1")" = "browser.sh" ] && shift
export OCTAVE_ONE_BROWSER=1   # tools/dev/browser.sh, met anywhere below this (runsuites.sh calls it), runs straight through
exec 8>/tmp/octave-browser-1.lock
flock 8
exec 9>/tmp/octave-browser-2.lock
flock 9
exec "$@"
