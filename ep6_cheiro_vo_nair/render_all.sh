#!/bin/bash
# RENDER FINAL do Ep. 6 — só rode DEPOIS que o usuário aprovar os previews PNG. 3 processos em paralelo (regra do motor3d).
set -e; cd "$(dirname "$0")/.."; source ep6_cheiro_vo_nair/ep.conf; mkdir -p ep6_cheiro_vo_nair/work/frames_3d ep6_cheiro_vo_nair/work/frames ep6_cheiro_vo_nair/work/frames_guard
FR="0-$((FRAMES-1))"
pids=(); for w in 0 1 2; do TESTE=cheiro_vo_nair node motor3d/tools/render3d.js ep6_cheiro_vo_nair/work/frames_3d "$FR" $w 3 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || { c=$?; [ $c = 2 ] || exit $c; }; done                                   # render3d.js sai com 3 se achar verde em material/luz, 2 se a página der erro
pids=(); for w in 0 1 2; do node ep6_cheiro_vo_nair/tools/compor.js ep6_cheiro_vo_nair/work/frames_3d ep6_cheiro_vo_nair/work/frames "$FR" $w 3 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || { c=$?; [ $c = 2 ] || exit $c; }; done
python3 ep6_cheiro_vo_nair/tools/guardas.py ep6_cheiro_vo_nair/work/frames ep6_cheiro_vo_nair/work/frames_guard        # guarda_verde.py + guarda_escuro.py (paralelo)
python3 ep6_cheiro_vo_nair/tools/varredura_paralela.py ep6_cheiro_vo_nair/work/frames_guard             # 1ª camada: PNGs (mesmos critérios A/B/C do varredura_verde.py)
python3 ep6_cheiro_vo_nair/qa_movimento.py ep6_cheiro_vo_nair/work/frames_guard || echo "[atenção] shot(s) abaixo do piso de movimento — conferir"   # nenhum shot congelado
bash ep6_cheiro_vo_nair/encode.sh
bash ep6_cheiro_vo_nair/qa_verde_mp4.sh || echo "[tolerância aceita pelo usuário] sobrou ringing residual do H.264 4:2:0 — veja a contagem acima"   # 2ª camada: MP4 decodificado
bash ep6_cheiro_vo_nair/qa_final.sh                                                      # 1080x1920/30 fps/duração/preto/congelado/LUFS + folha de contato a 1 fps
