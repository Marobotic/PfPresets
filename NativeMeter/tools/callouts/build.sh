#!/bin/bash
# Rebuilds NativeMeter.Callouts/dmu-engine.js from cactbot. usage: tools/callouts/build.sh [cactbot commit or branch]
set -e
cd "$(dirname "$0")"; W=.work; REF=${1:-main}
[ -d $W/cactbot ] || git clone -q --filter=blob:none https://github.com/OverlayPlugin/cactbot.git $W/cactbot
git -C $W/cactbot fetch -q origin && git -C $W/cactbot checkout -q "$REF" && { git -C $W/cactbot symbolic-ref -q HEAD >/dev/null && git -C $W/cactbot pull -q || true; }
[ -d $W/node_modules/esbuild ] || (cd $W && echo '{"private":true}' > package.json && npm i esbuild >/dev/null)
mkdir -p $W/engine && cp entry.ts $W/engine/
$W/node_modules/.bin/esbuild $W/engine/entry.ts --bundle --format=iife --target=es2020 --charset=ascii --minify-whitespace --minify-syntax --outfile=$W/body.js --log-level=error
OUT=../../NativeMeter.Callouts/dmu-engine.js
{ echo "/* Contains cactbot (https://github.com/OverlayPlugin/cactbot), Apache License 2.0. Built from commit $(git -C $W/cactbot rev-parse --short HEAD). */"; cat prelude.js $W/body.js; } > $OUT
ls -la $OUT
