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
  # parada antecipada: a malha edita os quadros-fonte de forma cumulativa; se na volta 3 ainda não caiu abaixo de 70% da volta 1, ela está emperrada (cinza neutro) -> pare e decida o vies
  T=$((A+B)); [ "$i" = 1 ] && T1=$T
  if [ "$i" -ge 3 ] && [ "${EMPERRA:-1}" = 1 ] && [ $((T*10)) -gt $((T1*7)) ]; then echo "[EMPERROU] volta $i: $T px (volta 1: $T1). Rode: python3 corre_ep2/tools/guardas.py corre_ep2/work/frames corre_ep2/work/frames_guard && bash corre_ep2/qa_verde_mp4.sh 4"; exit 3; fi
  python3 motor3d/tools/guarda_mp4.py $E/work/dec_tiktok $E/work/frames_guard 3 1 $VIES || true
  bash $E/encode.sh >/dev/null
done
dec hq; echo "[hq] $(python3 $E/tools/varredura_paralela.py $E/work/dec_hq | head -1)"
