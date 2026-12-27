#!/bin/bash
# Rebuilds NativeMeter.Callouts/triggers and triggers.json from cactbot. usage: tools/callouts/build.sh [cactbot commit or branch]
set -e
cd "$(dirname "$0")"; W=.work; REF=${1:-main}; mkdir -p $W
[ -d $W/cactbot ] || git clone -q --filter=blob:none https://github.com/OverlayPlugin/cactbot.git $W/cactbot
git -C $W/cactbot fetch -q origin && git -C $W/cactbot checkout -q "$REF" && { git -C $W/cactbot symbolic-ref -q HEAD >/dev/null && git -C $W/cactbot pull -q || true; }
[ -d $W/node_modules/json5 ] || (cd $W && echo '{"private":true}' > package.json && npm i esbuild@0.28.2 json5@2.2.3 >/dev/null)
node build.mjs
