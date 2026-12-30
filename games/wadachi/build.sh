#!/bin/bash
# 轍: src/*.js を esbuild で1本にまとめ、a.html に埋め込んで単一 index.html を作る
cd "$(dirname "$0")"
OUT=${OUT:-index.html}
./node_modules/.bin/esbuild ${ENTRY:-src/main.js} --bundle --minify --format=iife --target=es2020 --charset=utf8 --legal-comments=none --outfile=/tmp/wd_${OUT//\//_}.js --log-level=warning || exit 1
{ cat src/a.html; cat /tmp/wd_${OUT//\//_}.js; echo '</script></body></html>'; } > "$OUT"
ls -l "$OUT" | awk '{print $5}'
