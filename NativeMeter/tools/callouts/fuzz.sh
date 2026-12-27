#!/bin/bash
# Runs the made-up fights (synth.mjs) through cactbot and the plugin's engine and compares every callout.
cd "$(dirname "$0")"; mkdir -p .work/run; echo '{}' > .work/run/none.json; N=${1:-6}
node synth.mjs $N
one() {
  r=.work/run/synth$1
  timeout 280 node ref.js $r.ev .work/run/none.json $r.ref "Test Player" live > $r.ref.txt 2>&1
  timeout 280 .work/replay/replay $r.ev .work/run/none.json $r.out "Test Player" > $r.out.txt 2>&1
  diff <(cat $r.ref; echo) <(cat $r.out; echo) > $r.diff && s=same || s="DIFFERENT, $(grep -c '^[<>]' $r.diff) lines"
  echo "$1: $s | cactbot: $(tail -1 $r.ref.txt | cut -c1-90) | plugin: $(tail -1 $r.out.txt | grep -o '[0-9]* lines.*callouts')"
}
export -f one; seq 0 $((N-1)) | xargs -P $N -I{} bash -c 'one {}'
