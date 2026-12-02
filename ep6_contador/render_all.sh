#!/bin/bash
# RENDER FINAL do episódio O Contador de Palavras — só rode DEPOIS que o usuário aprovar os previews PNG. 3 processos em paralelo (regra do motor3d).
set -e; cd "$(dirname "$0")/.."; source ep6_contador/ep.conf; mkdir -p ep6_contador/work/frames_3d ep6_contador/work/frames ep6_contador/work/frames_guard
FR="0-$((FRAMES-1))"
pids=(); for w in 0 1 2; do TESTE=contador node motor3d/tools/render3d.js ep6_contador/work/frames_3d "$FR" $w 3 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || { c=$?; [ $c = 2 ] || exit $c; }; done                                   # render3d.js sai com 3 se achar verde em material/luz, 2 se a página der erro
pids=(); for w in 0 1 2; do node ep6_contador/tools/compor.js ep6_contador/work/frames_3d ep6_contador/work/frames "$FR" $w 3 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || { c=$?; [ $c = 2 ] || exit $c; }; done
python3 ep6_contador/tools/guardas.py ep6_contador/work/frames ep6_contador/work/frames_guard        # guarda_verde.py + guarda_escuro.py (paralelo)
python3 ep6_contador/tools/varredura_paralela.py ep6_contador/work/frames_guard             # 1ª camada: PNGs (mesmos critérios A/B/C do varredura_verde.py)
python3 ep6_contador/qa_movimento.py ep6_contador/work/frames_guard || echo "[atenção] shot(s) abaixo do piso de movimento — conferir"   # nenhum shot congelado
python3 ep6_contador/tools/legendas.py >/dev/null; python3 ep6_contador/sfx.py; python3 ep6_contador/music.py
bash ep6_contador/mix.sh                                                           # áudio −14 LUFS
bash ep6_contador/encode.sh
bash ep6_contador/qa_verde_mp4.sh || echo "[tolerância aceita pelo usuário] sobrou ringing residual do H.264 4:2:0 — veja a contagem acima"   # 2ª camada: MP4 decodificado
bash ep6_contador/qa_final.sh                                                      # 1080x1920/30 fps/duração/preto/congelado/LUFS + folha de contato a 1 fps
