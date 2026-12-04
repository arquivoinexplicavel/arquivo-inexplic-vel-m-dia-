#!/bin/bash
# Zero verde no MP4 decodificado (4:2:0). Decodifica TikTok e HQ, varre (critérios A e B); se sobrar pixel, roda motor3d/tools/guarda_mp4.py
# (dessatura a vizinhança no quadro-fonte) e re-encoda. Máx. 3 voltas de correção; o usuário aceitou a tolerância de ringing residual do H.264:
# o que sobrar é só reportado no fim (contagem por vídeo). Sai com 0 sempre que terminar; 2 se ainda sobrou pixel.
cd "$(dirname "$0")/.."; V=motor3d/tools; sobrou=0
varre() { for v in tiktok hq; do mkdir -p ep6_cheiro_vo_nair/work/dec_$v; ffmpeg -v error -y -i ep6_cheiro_vo_nair/renders/${v}_video.mp4 -start_number 1 ep6_cheiro_vo_nair/work/dec_$v/f%05d.png; echo "[$v] $1: $(python3 ep6_cheiro_vo_nair/tools/varredura_paralela.py ep6_cheiro_vo_nair/work/dec_$v | head -1)"; python3 ep6_cheiro_vo_nair/tools/varredura_paralela.py ep6_cheiro_vo_nair/work/dec_$v >/dev/null || RUIM="$RUIM $v"; done; }
for volta in 1 2 3; do
  RUIM=""; varre "volta $volta"
  [ -z "$RUIM" ] && { echo "MP4: 0 px verde (A e B) nos dois vídeos"; exit 0; }
  for v in $RUIM; do python3 $V/guarda_mp4.py ep6_cheiro_vo_nair/work/dec_$v ep6_cheiro_vo_nair/work/frames_guard 3 1 || true; done
  bash ep6_cheiro_vo_nair/encode.sh > /dev/null
done
RUIM=""; varre "final (após a última correção)"
[ -z "$RUIM" ] && { echo "MP4: 0 px verde (A e B)"; exit 0; }
echo "RESIDUAL aceito (tolerância do usuário): vídeos com pixel verde de ringing:$RUIM"; exit 2
