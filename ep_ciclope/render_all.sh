#!/bin/bash
# PÓS-RENDER 3D do ep. Ciclope (o render 3D roda à parte, em 3 processos): overlay → guardas → varredura PNG → movimento → áudio → encode → guarda no MP4 → QA final.
set -e; cd "$(dirname "$0")/.."; source ep_ciclope/ep.conf; mkdir -p ep_ciclope/work/frames ep_ciclope/work/frames_guard
FR="0-$((FRAMES-1))"
pids=(); for w in 0 1 2; do node ep_ciclope/tools/compor.js ep_ciclope/work/frames_3d ep_ciclope/work/frames "$FR" $w 3 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || { c=$?; [ $c = 2 ] || exit $c; }; done
python3 ep_ciclope/tools/guardas.py ep_ciclope/work/frames ep_ciclope/work/frames_guard
python3 ep_ciclope/tools/varredura_paralela.py ep_ciclope/work/frames_guard
python3 ep_ciclope/qa_movimento.py ep_ciclope/work/frames_guard || echo "[atenção] shot(s) abaixo do piso de movimento — conferir"
bash ep_ciclope/encode.sh
bash ep_ciclope/qa_verde_mp4.sh || echo "[atenção] sobrou pixel verde no MP4 — veja a contagem acima"
bash ep_ciclope/qa_final.sh
