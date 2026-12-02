#!/bin/bash
# 2ª camada de zero verde: MP4 decodificado (4:2:0), em MALHA FECHADA (guarda_mp4.py <dec> <fonte> 3 1 = Visual v3, escurece=1) até 0 px nos critérios A e B.
# Cada volta: decodifica o TikTok -> varre -> se sobrou pixel, dessatura a vizinhança nos quadros-fonte (work/frames_guard) -> re-encoda -> repete (máx. 6 voltas). Por fim varre o HQ.
# 5º argumento "vies" do guarda_mp4 só se algum cinza neutro emperrar (ver aviso na saída); nas cenas claras do café ele pode puxar magenta: confira.
cd "$(dirname "$0")/.."; E=corre_ep2; VIES=${1:-0}; MAXV=${MAXV:-6}
dec() { rm -rf $E/work/dec_$1; mkdir -p $E/work/dec_$1; ffmpeg -v error -y -i $E/renders/$1_video.mp4 -start_number 1 -compression_level 1 $E/work/dec_$1/f%05d.png; }
for i in $(seq 1 $MAXV); do
  dec tiktok; R=$(python3 $E/tools/varredura_paralela.py $E/work/dec_tiktok | head -1); echo "[volta $i] TikTok: $R"
  A=$(echo "$R" | grep -oE 'A\(dominância G\): [0-9]+' | grep -oE '[0-9]+$'); B=$(echo "$R" | grep -oE 'B\(matiz verde\): [0-9]+' | grep -oE '[0-9]+$')
  [ "$A" = 0 ] && [ "$B" = 0 ] && { echo "TikTok: 0 px nos critérios A e B"; break; }
  python3 motor3d/tools/guarda_mp4.py $E/work/dec_tiktok $E/work/frames_guard 3 1 $VIES || true
  bash $E/encode.sh >/dev/null
done
dec hq; echo "[hq] $(python3 $E/tools/varredura_paralela.py $E/work/dec_hq | head -1)"
