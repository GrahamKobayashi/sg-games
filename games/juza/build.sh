#!/bin/bash
# 銃座: src/*.js を esbuild で1本にまとめ、a.html に埋め込んで単一 index.html を作る
cd "$(dirname "$0")"
OUT=${OUT:-index.html}
./node_modules/.bin/esbuild src/main.js --bundle --minify --format=iife --target=es2020 --legal-comments=none --outfile=/tmp/jz_bundle.js --log-level=warning || exit 1
{ cat src/a.html; cat /tmp/jz_bundle.js; echo '</script></body></html>'; } > "$OUT"
ls -l "$OUT" | awk '{print $5}'
