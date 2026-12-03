#!/bin/bash
# Malha anti-verde com vies=4, com medição de magenta (cenas claras do café, 22–91 s) antes e depois.
cd /home/user/arquivo-inexplic-vel-m-dia-; E=corre_ep2
amostra() { rm -rf $E/work/dec_mag_$2; mkdir -p $E/work/dec_mag_$2; ffmpeg -v error -y -i $E/renders/$1_video.mp4 -vf "select='not(mod(n,30))'" -vsync 0 -start_number 1 $E/work/dec_mag_$2/f%05d.png; }
python3 $E/tools/guardas.py $E/work/frames $E/work/frames_guard
bash $E/encode.sh > /dev/null
amostra tiktok antes
echo "[magenta ANTES] todo: $(python3 $E/tools/qa_magenta.py $E/work/dec_mag_antes 1 0 100000)"; echo "[magenta ANTES] café claro 22-91 s: $(python3 $E/tools/qa_magenta.py $E/work/dec_mag_antes 1 0.7333 3.0333)"
MAXV=${MAXV:-6} EMPERRA=0 bash $E/qa_verde_mp4.sh 4
amostra tiktok depois
echo "[magenta DEPOIS] todo: $(python3 $E/tools/qa_magenta.py $E/work/dec_mag_depois 1 0 100000)"; echo "[magenta DEPOIS] café claro 22-91 s: $(python3 $E/tools/qa_magenta.py $E/work/dec_mag_depois 1 0.7333 3.0333)"
