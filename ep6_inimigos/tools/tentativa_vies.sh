#!/bin/bash
# Tentativa: restaura frames_guard do backup (1º encode), aplica guarda_mp4 com escurece=1 e vies=4 sobre o decodificado do 1º encode, reencoda e varre.
set -e; cd "$(dirname "$0")/../.."
cp -rf ep6_inimigos/work/frames_guard_bak/. ep6_inimigos/work/frames_guard/
python3 motor3d/tools/guarda_mp4.py ep6_inimigos/work/dec/tk1 ep6_inimigos/work/frames_guard 3 1 4 | tail -n 1
(cd ep6_inimigos && bash encode.sh | tail -n 1)
mkdir -p ep6_inimigos/work/dec/tk3
ffmpeg -v error -y -i ep6_inimigos/renders/tiktok_video.mp4 -start_number 0 ep6_inimigos/work/dec/tk3/f%05d.png
python3 ep6_inimigos/tools/varredura_paralela.py ep6_inimigos/work/dec/tk3 | head -n 2
