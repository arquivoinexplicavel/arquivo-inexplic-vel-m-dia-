#!/bin/bash
# Zero verde no MP4 decodificado (4:2:0): decodifica TikTok e HQ e varre (critérios A e B). SEM loop de correção: no episódio O Contador de Palavras (e já no Ep. 4)
# o guarda_mp4.py em malha fechada PIORA o resultado (TikTok: 1843 → 2051 → 2463 → 2909 px no critério A), porque o H.264 gera ringing novo em outro ponto.
# O melhor estado é o 1º encode, só com guarda_verde + guarda_escuro nos PNGs. O que sobrar é ringing residual do 4:2:0 (tolerância aceita pelo usuário): só é reportado.
cd "$(dirname "$0")/.."
for v in tiktok hq; do mkdir -p ep6_contador/work/dec_$v; ffmpeg -v error -y -i ep6_contador/renders/${v}_video.mp4 -start_number 1 ep6_contador/work/dec_$v/f%05d.png; echo "[$v] $(python3 ep6_contador/tools/varredura_paralela.py ep6_contador/work/dec_$v | head -1)"; done
