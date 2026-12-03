#!/bin/bash
# Codificação do Ep. 2 do Corre do Polo a partir dos PNGs guardados (work/frames_guard): TikTok 2 passadas a 3,2 Mbps, HQ CRF 16 e versão sem música.
# Mesmo filtro do motor3d (bt709, faixa limitada, croma cheio). Depois: bash corre_ep2/qa_verde_mp4.sh (guarda no MP4 decodificado).
set -e; cd "$(dirname "$0")"; source ep.conf; mkdir -p renders out
VF="scale=1080:1920:out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p"
COL="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
IN="-framerate 30 -i ../work/frames_guard/f%05d.png"
cd renders
ffmpeg -v error -y $IN -vf "$VF" -c:v libx264 -preset slow -tune animation -b:v 3200k -pass 1 -x264-params aq-mode=3:chroma-qp-offset=-12:psy-rd=0.4,0:no-dct-decimate=1 -pix_fmt yuv420p -r 30 -g 30 -keyint_min 30 -sc_threshold 0 -an -f null /dev/null
ffmpeg -v error -y $IN -vf "$VF" -c:v libx264 -preset slow -tune animation -b:v 3200k -pass 2 -x264-params aq-mode=3:chroma-qp-offset=-12:psy-rd=0.4,0:no-dct-decimate=1 -profile:v high -pix_fmt yuv420p -r 30 -fps_mode cfr -vsync cfr -g 30 -keyint_min 30 -sc_threshold 0 $COL tiktok_video.mp4
ffmpeg -v error -y $IN -vf "$VF" -c:v libx264 -preset slow -tune animation -crf 16 -x264-params aq-mode=3:chroma-qp-offset=-12:psy-rd=0.4,0:no-dct-decimate=1 -profile:v high -pix_fmt yuv420p -r 30 -fps_mode cfr -vsync cfr -g 30 -keyint_min 30 -sc_threshold 0 $COL hq_video.mp4
cd ..
ffmpeg -v error -y -i renders/tiktok_video.mp4 -i audio/mix_music.wav -map 0:v -map 1:a -c:v copy -af alimiter=limit=0.84:level=false -c:a aac -b:a 192k -ar 48000 -t $DUR -movflags +faststart out/${SLUG}_tiktok.mp4
ffmpeg -v error -y -i renders/tiktok_video.mp4 -i audio/mix_nomusic.wav -map 0:v -map 1:a -c:v copy -af alimiter=limit=0.84:level=false -c:a aac -b:a 192k -ar 48000 -t $DUR -movflags +faststart out/${SLUG}_tiktok_sem_musica.mp4
ffmpeg -v error -y -i renders/hq_video.mp4 -i audio/mix_music.wav -map 0:v -map 1:a -c:v copy -af alimiter=limit=0.84:level=false -c:a aac -b:a 320k -ar 48000 -t $DUR -movflags +faststart renders/${SLUG}_hq.mp4
echo "encode ok: out/${SLUG}_tiktok.mp4 (+ sem música) e renders/${SLUG}_hq.mp4"
