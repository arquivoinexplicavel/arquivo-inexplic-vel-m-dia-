#!/bin/bash
# Zero verde no MP4 decodificado (4:2:0, Visual v3). Decodifica TikTok e HQ, varre (critérios A e B) e, se sobrar pixel, roda
#   python3 motor3d/tools/guarda_mp4.py <decodificado> <frames_guard> 3 1 [vies]   (raio 3, escurece=1 do v3)
# nos quadros-fonte e re-encoda. Voltas 1–3 com vies=0 (como pedido pelo usuário); só se a malha emperrar sobe o vies (3, depois 5).
# Sai com 0 se zerou; 2 se ainda sobrou pixel (reportado, nunca escondido).
cd "$(dirname "$0")/.."; V=motor3d/tools
varre() { RUIM=""; for v in tiktok hq; do mkdir -p ep_ciclope/work/dec_$v; ffmpeg -v error -y -i ep_ciclope/renders/${v}_video.mp4 -start_number 1 ep_ciclope/work/dec_$v/f%05d.png; echo "[$v] $1: $(python3 ep_ciclope/tools/varredura_paralela.py ep_ciclope/work/dec_$v | head -1)"; python3 ep_ciclope/tools/varredura_paralela.py ep_ciclope/work/dec_$v >/dev/null || RUIM="$RUIM $v"; done; }
VIES=(0 0 0 3 3 5)
for volta in 1 2 3 4 5 6; do
  varre "volta $volta"
  [ -z "$RUIM" ] && { echo "MP4: 0 px verde (A e B) nos dois vídeos (volta $volta, vies até ${VIES[$((volta-1))]})"; exit 0; }
  for v in $RUIM; do python3 $V/guarda_mp4.py ep_ciclope/work/dec_$v ep_ciclope/work/frames_guard 3 1 ${VIES[$((volta-1))]} || true; done
  bash ep_ciclope/encode.sh > /dev/null
done
varre "final (após a última correção)"
[ -z "$RUIM" ] && { echo "MP4: 0 px verde (A e B)"; exit 0; }
echo "AINDA COM VERDE no MP4:$RUIM"; exit 2
