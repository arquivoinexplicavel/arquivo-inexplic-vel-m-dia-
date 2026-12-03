#!/bin/bash
# Malha fechada de verde no MP4 (Visual v3): estatísticas da 1ª passada CONGELADAS (a alocação de bits fica estável entre voltas; religar a 1ª passada a cada volta espalhava
# ruído de croma do x264 em lugares novos e a malha oscilava), 2ª passada do TikTok a 3,2 Mbps, HQ em CRF 16. Cada vídeo converge sozinho; guarda_mp4.py <dec> <fonte> 3 1 (vies=0).
# Fecha com o mux do áudio (mix_music / mix_nomusic). Sai com 0 se os dois vídeos chegaram a 0 px (critérios A e B) sem edição na última rodada; 2 se não.
cd "$(dirname "$0")/.."; source ep_ciclope/ep.conf; G=motor3d/tools/guarda_mp4.py; mkdir -p ep_ciclope/renders ep_ciclope/out
VF="scale=1080:1920:out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p"; COL="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
IN="-framerate 30 -i ep_ciclope/work/frames_guard/f%05d.png"; R=ep_ciclope/renders
enc() { if [ $1 = tiktok ]; then ffmpeg -v error -y $IN -vf "$VF" -c:v libx264 -preset slow -tune animation -b:v 3200k -pass 2 -passlogfile $R/p -x264-params aq-mode=3 -profile:v high -pix_fmt yuv420p -r 30 -fps_mode cfr $COL $R/tiktok_video.mp4
        else ffmpeg -v error -y $IN -vf "$VF" -c:v libx264 -preset slow -tune animation -crf 16 -x264-params aq-mode=3 -profile:v high -pix_fmt yuv420p -r 30 -fps_mode cfr $COL $R/hq_video.mp4; fi; }
converge() { local v=$1 i; for i in 1 2 3 4 5 6 7 8; do
    enc $v; mkdir -p ep_ciclope/work/dec_$v; ffmpeg -v error -y -i $R/${v}_video.mp4 -start_number 1 ep_ciclope/work/dec_$v/f%05d.png
    echo "[$v] rodada $RODADA volta $i: $(python3 ep_ciclope/tools/varredura_paralela.py ep_ciclope/work/dec_$v | head -1)"
    python3 ep_ciclope/tools/varredura_paralela.py ep_ciclope/work/dec_$v >/dev/null && return 0
    python3 $G ep_ciclope/work/dec_$v ep_ciclope/work/frames_guard 3 1 0 | tail -1; EDITED=1
  done; return 2; }
# 1ª passada UMA vez (se o log congelado já existe, reaproveita). HQ=1 também converge o HQ (CRF 16: oscila e pode divergir; por padrão só o TikTok, que é o entregável)
[ -f $R/p-0.log ] || ffmpeg -v error -y $IN -vf "$VF" -c:v libx264 -preset slow -tune animation -b:v 3200k -pass 1 -passlogfile $R/p -x264-params aq-mode=3 -pix_fmt yuv420p -r 30 -an -f null /dev/null
OK=2
for RODADA in 1 2 3; do EDITED=0; converge tiktok; a=$?; if [ "${HQ:-0}" = 1 ]; then converge hq; b=$?; else b=0; fi; echo "rodada $RODADA: tiktok=$a hq=$b editado=$EDITED"; [ $a = 0 ] && [ $b = 0 ] && [ $EDITED = 0 ] && { OK=0; break; }; done
ffmpeg -v error -y -i $R/tiktok_video.mp4 -i ep_ciclope/audio/mix_music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -t $DUR -movflags +faststart ep_ciclope/out/${SLUG}_tiktok.mp4
ffmpeg -v error -y -i $R/tiktok_video.mp4 -i ep_ciclope/audio/mix_nomusic.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -t $DUR -movflags +faststart ep_ciclope/out/${SLUG}_tiktok_sem_musica.mp4
[ "${HQ:-0}" = 1 ] && ffmpeg -v error -y -i $R/hq_video.mp4 -i ep_ciclope/audio/mix_music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -t $DUR -movflags +faststart $R/${SLUG}_hq.mp4
echo "FIM_MALHA $OK"; exit $OK
