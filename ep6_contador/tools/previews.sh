#!/bin/bash
# Previews PNG 1080x1920 (3D + overlay + guardas) dos momentos-chave, para aprovação ANTES do render final.
# Uso: bash ep6_contador/tools/previews.sh [pasta_saida]
set -e; cd "$(dirname "$0")/../.."; E=ep6_contador; OUT=${1:-$E/previews}; W=$E/work/pv; mkdir -p $W/3d $W/comp $W/guard $OUT/alt
FR=${FR:-3,190,634,1185,1534,1690,40,828,1394,1264,1616,330}
pids=(); for w in 0 1 2; do TESTE=contador node motor3d/tools/render3d.js $W/3d "$FR" $w 3 > $W/r$w.log 2>&1 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || { c=$?; [ $c = 2 ] || { echo "render3d falhou ($c)"; tail -n 5 $W/r*.log; exit $c; }; }; done
pids=(); for w in 0 1 2; do node $E/tools/compor.js $W/3d $W/comp "$FR" $w 3 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || true; done
python3 $E/tools/guardas.py $W/comp $W/guard
python3 $E/tools/varredura_paralela.py $W/guard || true
cp_() { [ -f $W/guard/f$(printf %05d $1).png ] && cp $W/guard/f$(printf %05d $1).png "$2"; }
cp_ 3    $OUT/01_gancho_apartamento_f3.png
cp_ 190  $OUT/02_rua_dia_regra_f190.png
cp_ 634  $OUT/03_cafe_entardecer_f634.png
cp_ 1185 $OUT/04_trava_contador_3_f1185.png
cp_ 1534 $OUT/05_corrida_rua_noite_f1534.png
cp_ 1690 $OUT/06_encerramento_pergunta_f1690.png
cp_ 828  $OUT/alt/alt_celular_toca_f828.png
cp_ 1394 $OUT/alt/alt_to_indo_ai_contador_2_f1394.png
cp_ 1264 $OUT/alt/alt_respira_f1264.png
cp_ 1616 $OUT/alt/alt_final_calmo_f1616.png
cp_ 330  $OUT/alt/alt_regra_trava_f330.png
mkdir -p $W/capa3d; cp $W/guard/f00040.png $W/capa3d/base.png 2>/dev/null || true
ls -R $OUT | head -30
