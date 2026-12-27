#!/bin/bash
# Runs logs through cactbot on Node (ref.js), which gets the events events.js finds in them, and through the plugin (replay),
# which gets the log's lines and nothing else, and compares every callout.
# usage: tools/callouts/check.sh <settings.json or -> <log>...     needs build.sh, "node ref.js build" and a built replay
cd "$(dirname "$0")"; mkdir -p .work/run
SET=$1; shift; [ "$SET" = - ] && { echo '{}' > .work/run/none.json; SET=.work/run/none.json; }
one() {
  n=$(basename "$2" .log); r=.work/run/$n
  node events.js "$2" $r.ev > $r.txt && me=$(cat $r.ev.me)
  ref() { timeout 300 node --max-old-space-size=3000 ref.js $r.ev "$1" $r.$2 "$me" $3 > $r.$2.txt 2>&1 || echo "FAILED: $(tail -1 $r.$2.txt)" > $r.$2; }
  against() { diff <(cat $r.$1; echo) <(cat $r.out; echo) > $r.$1.diff && echo same || echo "DIFFERENT, $(grep -c '^<' $r.$1.diff) only cactbot, $(grep -c '^>' $r.$1.diff) only plugin"; }
  ref "$1" ref &
  timeout 300 .work/replay/replay log "$2" "$1" $r.out > $r.out.txt 2>&1; wait
  same=$(against ref)
  # Only fights that look up combatants can differ by how the lookup is answered.
  grep -q ' 0 combatant lookups' $r.ref.txt || { ref "$1" live live; same="$same; lookups as in the game: $(against live)"; }
  echo "$n: $same | cactbot: $(tail -1 $r.ref.txt) | plugin: $(tail -1 $r.out.txt)"
  rm -f $r.ev
}
export -f one; printf '%s\0' "$@" | xargs -0 -P 5 -I{} bash -c 'one "$0" "$1"' "$SET" {}
