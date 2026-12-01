#!/bin/bash
# Folha de contato dos shots (quadro do meio de cada shot, ou o quadro dado em $2 por shot: "ini" | "meio" | "fim"). Uso: bash ep5_agenor_ep1/tools/folha_shots.sh <pasta_saida> [meio|ini|fim] [largura=360] [ids_regex]
set -e; cd "$(dirname "$0")/../.."; OUT=${1:-/tmp/folha}; QUE=${2:-meio}; W=${3:-360}; RE=${4:-.}
mkdir -p $OUT; rm -f $OUT/f*.jpg
FR=$(python3 - <<PY
import json,re
c=json.load(open('motor3d/shots/serie_ep1.json')); fs=[]
for s in c['shots']:
    if not re.search('$RE', s['id']): continue
    a,b=round(s['t0']*30),round(s['t1']*30)-1; fs.append({'ini':a+2,'fim':b,'meio':(a+b)//2}['$QUE'])
print(','.join(map(str,fs)))
PY
)
pids=(); for w in 0 1 2; do TESTE=serie_ep1 W=$W FMT=jpg node motor3d/tools/render3d.js $OUT "$FR" $w 3 > $OUT/log$w.txt 2>&1 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || true; done
cat $OUT/log*.txt | grep -E "PAGE|VERDE|Error|rror" | head -5 || true
ls $OUT | grep -c "^f" | xargs echo "quadros:"
