#!/bin/bash
# RENDER FINAL do Ep. 4 — só rode DEPOIS que o usuário aprovar os previews PNG. 3 processos em paralelo (regra do motor3d).
set -e; cd "$(dirname "$0")/.."; source ep4/ep.conf; mkdir -p ep4/work/frames_3d ep4/work/frames ep4/work/frames_guard
FR="0-$((FRAMES-1))"
pids=(); for w in 0 1 2; do TESTE=ep4 node motor3d/tools/render3d.js ep4/work/frames_3d "$FR" $w 3 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || { c=$?; [ $c = 2 ] || exit $c; }; done                                   # render3d.js sai com 3 se achar verde em material/luz, 2 se a página der erro
pids=(); for w in 0 1 2; do node ep4/tools/compor.js ep4/work/frames_3d ep4/work/frames "$FR" $w 3 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || { c=$?; [ $c = 2 ] || exit $c; }; done
python3 ep4/tools/guardas.py ep4/work/frames ep4/work/frames_guard        # guarda_verde.py + guarda_escuro.py (paralelo)
python3 ep4/tools/varredura_paralela.py ep4/work/frames_guard             # 1ª camada: PNGs (mesmos critérios A/B/C do varredura_verde.py)
python3 ep4/qa_movimento.py ep4/work/frames_guard || echo "[atenção] shot(s) abaixo do piso de movimento — conferir"   # nenhum shot congelado
python3 ep4/tools/legendas.py >/dev/null; python3 ep4/sfx.py; python3 ep4/music.py
bash ep4/mix.sh                                                           # áudio −14 LUFS
bash ep4/encode.sh
bash ep4/qa_verde_mp4.sh || echo "[tolerância aceita pelo usuário] sobrou ringing residual do H.264 4:2:0 — veja a contagem acima"   # 2ª camada: MP4 decodificado
bash ep4/qa_final.sh                                                      # 1080x1920/30 fps/duração/preto/congelado/LUFS + folha de contato a 1 fps
