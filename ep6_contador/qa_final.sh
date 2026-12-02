#!/bin/bash
# Checagem técnica final do episódio O Contador de Palavras (skill /revisar-episodio, seção 4) + folha de contato a 1 fps.
cd "$(dirname "$0")"; source ep.conf; F=out/${SLUG}_tiktok.mp4
echo "== $F"; ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames,duration -of compact $F
echo "narração: $(ffprobe -v error -show_entries format=duration -of csv=p=0 input/voiceover_original.wav) s | vídeo: $(ffprobe -v error -show_entries format=duration -of csv=p=0 $F) s | quadros esperados: $FRAMES"
echo "quadros pretos: $(ffmpeg -hide_banner -i $F -vf blackdetect=d=0.1:pix_th=0.1 -an -f null - 2>&1 | grep -c black_start)"
echo "congelados: $(ffmpeg -hide_banner -i $F -vf freezedetect=n=0.001:d=1.0 -an -f null - 2>&1 | grep -oE 'freeze_start: [0-9.]+' | tr '\n' ' ')"
ffmpeg -hide_banner -i $F -af ebur128=peak=true -vn -f null - 2>&1 | grep -A14 Summary | grep -E "I:|Peak:"
ffmpeg -v error -y -i $F -vf "fps=1,scale=216:-1,tile=9x8" -frames:v 1 out/folha_contato_1fps.png && echo "folha de contato: ep6_contador/out/folha_contato_1fps.png"
