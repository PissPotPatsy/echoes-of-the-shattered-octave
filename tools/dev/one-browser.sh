#!/usr/bin/env bash
# Run ONE browser job at a time on this machine (2 cores, ~8 GB, no graphics chip: a second browser gets one killed for memory).
# Usage: tools/dev/one-browser.sh <command...>     e.g. tools/dev/one-browser.sh node test/foo.test.js
# It holds both of tools/dev/browser.sh's slots, so nothing started through browser.sh runs beside it.
# Do not put tools/dev/browser.sh inside it (that deadlocked on 12 Dec 2026); a leading browser.sh is dropped here.
[ "$(basename "${1:-}")" = "browser.sh" ] && shift
exec 8>/tmp/octave-browser-1.lock
flock 8
exec 9>/tmp/octave-browser-2.lock
flock 9
exec "$@"
