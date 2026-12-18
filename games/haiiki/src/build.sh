#!/bin/sh
cd /home/claude/haiiki/src
{ cat a.html; cat maps.js b.js c.js d.js e.js f.js g.js h.js; printf '</script>\n</body>\n</html>\n'; } > ../index.html
wc -c ../index.html
