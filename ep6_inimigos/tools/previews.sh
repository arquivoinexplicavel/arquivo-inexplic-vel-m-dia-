#!/bin/bash
# Previews PNG 1080x1920 (3D + overlay + guardas + varredura de verde) dos momentos-chave, para aprovação ANTES do render final.
# Uso: bash ep6_inimigos/tools/previews.sh [pasta_saida]     (FR="a,b,c" troca os quadros)
set -e; cd "$(dirname "$0")/../.."; E=ep6_inimigos; OUT=${1:-$E/previews}; W=$E/work/pv; mkdir -p $W/3d $W/comp $W/guard $OUT
FR=${FR:-0,492,795,915,1308,1629,1950,2200}
pids=(); for w in 0 1 2; do TESTE=ep6/ep6 W=1080 FMT=png node motor3d/tools/render3d.js $W/3d "$FR" $w 3 > $W/r$w.log 2>&1 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || { c=$?; [ $c = 2 ] || { echo "render3d falhou ($c)"; tail -5 $W/r*.log; exit $c; }; }; done
pids=(); for w in 0 1 2; do node $E/tools/compor.js $W/3d $W/comp "$FR" $w 3 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || true; done
python3 $E/tools/guardas.py $W/comp $W/guard
python3 $E/tools/varredura_paralela.py $W/guard || true
n=1; for f in $(echo $FR | tr ',' ' '); do N=$(printf %05d $f); [ -f $W/guard/f$N.png ] && cp $W/guard/f$N.png $OUT/$(printf %02d $n)_f$f.png; n=$((n+1)); done
ls $OUT
