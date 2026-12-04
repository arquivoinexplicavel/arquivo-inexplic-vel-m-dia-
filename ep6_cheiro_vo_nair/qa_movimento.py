#!/usr/bin/env python3
"""QA de movimento: diferença média absoluta entre quadros consecutivos, por shot (t0/t1 de motor3d/shots/cheiro_vo_nair.json).
Uso: python3 ep6_cheiro_vo_nair/qa_movimento.py <pasta_com_f*.png> [piso=0.5]. Reprova shot cuja média (fora do quadro do corte) fica abaixo do piso."""
import sys, json, glob, numpy as np
from PIL import Image
pasta = sys.argv[1]; piso = float(sys.argv[2]) if len(sys.argv) > 2 else 0.5
cfg = json.load(open('motor3d/shots/cheiro_vo_nair.json')); fps = cfg['fps']
fs = sorted(glob.glob(pasta + '/f*.png')); rd = lambda f: np.asarray(Image.open(f).convert('L').resize((135, 240))).astype(np.float32)
prev = rd(fs[0]); dif = [0.0]
for f in fs[1:]: cur = rd(f); dif.append(float(np.abs(cur - prev).mean())); prev = cur
dif = np.array(dif); ruim = []
print(f"{'shot':26s} {'t0':>6s} {'t1':>6s} {'dur':>5s} {'mov.médio':>9s} {'mín':>6s}")
for s in cfg['shots']:
    a, b = int(round(s['t0'] * fps)) + 1, min(len(dif), int(round(s['t1'] * fps)))       # pula o quadro do corte
    seg = dif[a:b]; m = float(seg.mean()) if len(seg) else 0.0; mn = float(seg.min()) if len(seg) else 0.0
    flag = '  <-- ESTÁTICO' if m < piso or (s['t1'] - s['t0']) > 4.0 else ''; print(f"{s['id']:26s} {s['t0']:6.2f} {s['t1']:6.2f} {s['t1']-s['t0']:5.2f} {m:9.2f} {mn:6.2f}{flag}")
    if flag: ruim.append(s['id'])
print('APROVADO: nenhum shot congelado e nenhum > 4 s' if not ruim else f'REPROVADO: {ruim}'); sys.exit(1 if ruim else 0)
