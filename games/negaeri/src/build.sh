#!/bin/sh
cd "$(dirname "$0")"
OUT=${OUT:-../index.html}
{ cat a.html; cat b.js c.js d.js e.js; echo '</script></body></html>'; } > "$OUT"
