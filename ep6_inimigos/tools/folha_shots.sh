#!/bin/bash
# Folha de contato: 1 quadro (meio ou fração) por shot. Uso: bash ep6_inimigos/tools/folha_shots.sh [largura=360] [fracao=0.5] [pasta=ep6_inimigos/work/folha]
set -e; cd "$(dirname "$0")/../.."; W=${1:-360}; F=${2:-0.5}; D=${3:-ep6_inimigos/work/folha}; mkdir -p $D
FR=$(python3 -c "
import json; j=json.load(open('motor3d/shots/ep6/ep6.json')); print(','.join(str(int((s['t0']+($F)*(s['t1']-s['t0']))*30)+1) for s in j['shots']))")
pids=(); for w in 0 1 2; do TESTE=ep6/ep6 W=$W FMT=png node motor3d/tools/render3d.js $D "$FR" $w 3 > $D/r$w.log 2>&1 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || true; done
python3 - "$FR" $D <<'PY'
import sys, json
from PIL import Image, ImageDraw
fr=[int(x) for x in sys.argv[1].split(',')]; D=sys.argv[2]; J=json.load(open('motor3d/shots/ep6/ep6.json'))['shots']
ims=[]
for f,s in zip(fr,J):
    try: im=Image.open(f'{D}/f{f:05d}.png').convert('RGB')
    except Exception: im=Image.new('RGB',(300,533),(60,0,0))
    d=ImageDraw.Draw(im); d.rectangle((0,0,im.width,22),fill=(0,0,0)); d.text((4,4),f"{s['id']} {s['t0']:.2f}-{s['t1']:.2f}",fill=(255,255,255)); ims.append(im)
w,h=ims[0].size; cols=7
for k in range(0,len(ims),14):
    part=ims[k:k+14]; rows=(len(part)+cols-1)//cols; S=Image.new('RGB',(w*cols,h*rows))
    for i,im in enumerate(part): S.paste(im,((i%cols)*w,(i//cols)*h))
    S.save(f'{D}/folha_{k//14+1}.png')
print('ok')
PY
