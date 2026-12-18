#!/bin/sh
cd /home/claude/haiiki/src
{ cat a.html; echo "const DEFVIEW='${VIEW:-top}';"; cat maps.js maps2.js b.js c.js d.js e.js f.js g.js h.js; printf '</script>\n</body>\n</html>\n'; } > ../${OUT:-index.html}
wc -c ../${OUT:-index.html}
