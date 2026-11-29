#!/bin/bash
# Zero verde no MP4 decodificado (4:2:0), em malha fechada: decodifica os dois vídeos, varre (critérios A e B), e se sobrar pixel
# roda motor3d/tools/guarda_mp4.py (dessatura a vizinhança no quadro-fonte), re-encoda e repete até 0 px. Máx. 6 voltas.
set -e; cd "$(dirname "$0")/.."; V=motor3d/tools
for volta in 1 2 3 4 5 6; do
  ruim=0
  for v in tiktok hq; do
    mkdir -p ep4/work/dec_$v; ffmpeg -v error -y -i ep4/renders/${v}_video.mp4 -start_number 1 ep4/work/dec_$v/f%05d.png
    if python3 $V/varredura_verde.py ep4/work/dec_$v; then echo "[$v] volta $volta: 0 px verde"; else ruim=1; python3 $V/guarda_mp4.py ep4/work/dec_$v ep4/work/frames_guard || true; fi
  done
  [ $ruim = 0 ] && { echo "MP4: 0 px verde (A e B) nos dois vídeos"; bash ep4/encode.sh >/dev/null 2>&1 || true; exit 0; }
  bash ep4/encode.sh
done
echo "ainda há pixels verdes após 6 voltas"; exit 2
