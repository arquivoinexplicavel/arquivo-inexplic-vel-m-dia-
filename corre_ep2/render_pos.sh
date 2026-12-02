#!/bin/bash
# Etapa 2 do render final do Ep. 2 de "O Corre do Polo" (depois de bash corre_ep2/render_3d.sh): 2D (placar, legendas, card) -> guardas -> varredura nos PNGs -> movimento -> som -> encode.
# Depois: bash corre_ep2/qa_verde_mp4.sh (malha fechada no MP4 decodificado) e bash corre_ep2/qa_final.sh.
set -e; cd "$(dirname "$0")/.."; source corre_ep2/ep.conf; E=corre_ep2; FR="0-$((FRAMES-1))"
mkdir -p $E/work/frames $E/work/frames_guard
[ "$(ls $E/work/frames_3d/f*.png 2>/dev/null | wc -l)" = "$FRAMES" ] || { echo "faltam quadros 3D: rode bash $E/render_3d.sh"; exit 1; }
python3 $E/tools/legendas.py >/dev/null
pids=(); for w in 0 1 2 3; do node $E/tools/compor.js $E/work/frames_3d $E/work/frames "$FR" $w 4 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || { c=$?; [ $c = 2 ] || exit $c; }; done
python3 $E/tools/guardas.py $E/work/frames $E/work/frames_guard
python3 $E/tools/varredura_paralela.py $E/work/frames_guard                       # 1ª camada: PNGs (A/B/C)
python3 $E/qa_movimento.py $E/work/frames_guard || echo "[atenção] shot(s) abaixo do piso de movimento — conferir"
python3 $E/sfx.py && python3 $E/music.py && bash $E/mix.sh                       # áudio −14 LUFS
bash $E/encode.sh
echo "pós-render ok"
