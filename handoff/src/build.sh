#!/bin/sh
# Rebuild the prototype from source. Run from the repository root after `npm ci --prefix tools/baker`.
set -e
NM=$PWD/tools/baker/node_modules
export NODE_PATH=$NM
$NM/.bin/esbuild handoff/src/kitchen/kitchen.js --bundle --minify --define:LIGHT=false --outfile=handoff/site/kitchen3d.js

# Only needed if the model changes (also needs: playwright, sharp, @gltf-transform/core, /extensions, /functions, meshoptimizer):
if [ "$1" = "model" ]; then
  W=$(mktemp -d)
  cp handoff/src/bake/* "$W"/ && cp handoff/model/baker-new-rigged.glb "$W"/new.glb && ln -s "$NM" "$W"/node_modules
  (cd "$W" && "$NM"/.bin/esbuild bake.js --bundle --outfile=v.bundle.js && node bake.cjs && node pack.mjs 52000 baker.glb)
  cp "$W"/baker.glb handoff/model/baker-web.glb
  node -e "const f=require('fs');f.writeFileSync('handoff/site/assets/baker/baker-model.json',JSON.stringify([f.readFileSync('handoff/model/baker-web.glb').toString('base64')]))"
fi
