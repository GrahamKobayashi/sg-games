#!/bin/bash
# 全条件の計測: ./matrix.sh <round>
cd /home/claude/haiiki
R=$1;S=${SECS:-9}
for th in ${THS:-dusk night fog}; do
for a in "index.html 1280 720 top_d" "fps.html 1280 720 fps_d" "index.html 390 844 top_m" "fps.html 844 390 fps_ml"; do set -- $a
 out=$(TH=$th node src/test/perf.mjs $1 $2 $3 ${R}_$4_$th "" ${MAP:-port} $S 2>&1|head -3); echo "$out"
 echo -e "$R\t$4\t$th\t$(echo "$out"|head -1|cut -d' ' -f2-)" >> logs/perf.tsv
done; done
