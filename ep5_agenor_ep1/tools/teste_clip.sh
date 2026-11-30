#!/bin/bash
# Teste de um TRECHO do episódio nos 2 critérios de verde (PNG + MP4 4:2:0 em malha fechada), antes do render final.
# Uso: bash ep5_agenor_ep1/tools/teste_clip.sh <quadro_ini> <quadro_fim> [bitrate=3200k]
set -e; cd "$(dirname "$0")/../.."; A=$1; B=$2; BR=${3:-3200k}; D=ep5_agenor_ep1/work/clip_${A}_${B}; mkdir -p $D/r3d $D/comp $D/seq $D/dec
pids=(); for w in 0 1 2; do TESTE=serie_ep1 node motor3d/tools/render3d.js $D/r3d "$A-$B" $w 3 > $D/r$w.log 2>&1 & pids+=($!); done; for p in "${pids[@]}"; do wait $p || { c=$?; [ $c = 2 ] || exit $c; }; done
pids=(); for w in 0 1 2; do node ep5_agenor_ep1/tools/compor.js $D/r3d $D/comp "$A-$B" $w 3 & pids+=($!); done; for p in "${pids[@]}"; do wait $p || { c=$?; [ $c = 2 ] || exit $c; }; done
python3 - <<PY
import glob, os, numpy as np
from PIL import Image
MARGEM=26; fs=sorted(glob.glob('$D/comp/f*.png'))
for i,f in enumerate(fs):                                   # guarda_verde (pré-encode) já renomeando para 0..n-1
    a=np.asarray(Image.open(f).convert('RGB')).copy(); r,g,b=(a[...,k].astype(np.int16) for k in range(3)); m=(r>=150)&(r-g<MARGEM)&(g>=b)
    a[...,1][m]=np.clip(r[m]-MARGEM,0,255).astype(np.uint8); Image.fromarray(a).save('$D/seq/f%05d.png'%i,compress_level=1)
PY
python3 ep5_agenor_ep1/tools/guarda_escuro.py $D/seq $D/seq
echo "PNG: $(python3 motor3d/tools/varredura_verde.py $D/seq | tail -1)"
VF="scale=1080:1920:out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p"
for volta in 1 2 3 4 5 6; do
  ffmpeg -v error -y -framerate 30 -i $D/seq/f%05d.png -vf "$VF" -c:v libx264 -preset slow -tune animation -b:v $BR -x264-params aq-mode=3 -profile:v high -pix_fmt yuv420p $D/t.mp4
  ffmpeg -v error -y -i $D/t.mp4 -start_number 1 $D/dec/f%05d.png
  R=$(python3 motor3d/tools/varredura_verde.py $D/dec | head -1); echo "MP4 volta $volta: $R"
  python3 motor3d/tools/varredura_verde.py $D/dec >/dev/null && { echo "CONVERGIU em $volta volta(s)"; exit 0; }
  python3 motor3d/tools/guarda_mp4.py $D/dec $D/seq | tail -1
done; exit 2
