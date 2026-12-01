#!/bin/bash
# Previews PNG 1080x1920 (3D + overlay + guardas) dos momentos-chave, para aprovação ANTES do render final.
# Uso: bash ep5_agenor_ep1/tools/previews.sh [pasta_saida]
set -e; cd "$(dirname "$0")/../.."; E=ep5_agenor_ep1; OUT=${1:-$E/previews}; W=$E/work/pv; mkdir -p $W/3d $W/comp $W/guard $OUT/alt
FR=${FR:-3,309,680,760,1000,1240,1666,2020,556,1440,1500,1740}
pids=(); for w in 0 1 2; do TESTE=serie_ep1 node motor3d/tools/render3d.js $W/3d "$FR" $w 3 > $W/r$w.log 2>&1 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || { c=$?; [ $c = 2 ] || { echo "render3d falhou ($c)"; tail -5 $W/r*.log; exit $c; }; }; done
pids=(); for w in 0 1 2; do node $E/tools/compor.js $W/3d $W/comp "$FR" $w 3 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || true; done
python3 $E/tools/guardas.py $W/comp $W/guard
python3 $E/tools/varredura_paralela.py $W/guard || true
n=1; for f in 3 309 680 760 1000 1240 1666 2020; do [ -f $W/guard/f$(printf %05d $f).png ] && cp $W/guard/f$(printf %05d $f).png $OUT/$(printf %02d $n)_f$f.png; n=$((n+1)); done
for f in 556 1440 1500 1740; do [ -f $W/guard/f$(printf %05d $f).png ] && cp $W/guard/f$(printf %05d $f).png $OUT/alt/alt_f$f.png; done
ls $OUT
