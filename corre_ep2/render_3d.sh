#!/bin/bash
# Etapa 1 do render final do Ep. 2 de "O Corre do Polo": 3D (Visual v3) em 3 processos. RETOMÁVEL: só renderiza os quadros que ainda não existem (pode rodar de novo se um processo cair).
# Uso: bash corre_ep2/render_3d.sh        (depois: bash corre_ep2/render_pos.sh)
cd "$(dirname "$0")/.."; source corre_ep2/ep.conf; OUT=corre_ep2/work/frames_3d; mkdir -p $OUT
FALTA=$(python3 - <<PY
import os
print(','.join(str(f) for f in range($FRAMES) if not (os.path.exists('$OUT/f%05d.png' % f) and os.path.getsize('$OUT/f%05d.png' % f) > 20000)))
PY
)
[ -z "$FALTA" ] && { echo "3D: todos os $FRAMES quadros já existem"; exit 0; }
echo "3D: $(echo $FALTA | tr ',' '\n' | wc -l) quadros a renderizar ($(date +%T))"
pids=(); for w in 0 1 2; do TESTE=corre_ep2 node motor3d/tools/render3d.js $OUT "$FALTA" $w 3 > corre_ep2/work/r3d_$w.log 2>&1 & pids+=($!); done
rc=0; for p in "${pids[@]}"; do wait $p || { c=$?; echo "worker saiu com $c"; [ $c = 2 ] || rc=$c; }; done
echo "3D: fim ($(date +%T)) código $rc"; exit $rc
