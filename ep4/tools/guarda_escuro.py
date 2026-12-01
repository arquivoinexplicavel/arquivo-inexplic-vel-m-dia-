#!/usr/bin/env python3
"""Guarda de pretos (pré-encode): o ringing do H.264/4:2:0 nas bordas escuras (contorno do Polo, traço preto das legendas) deixa pixels quase pretos com G > R (ex.: (0,10,0))
— verde para o chroma key. Em pixels com max(R,G,B) < LIM sobe R e B em +LIFT: o preto vira (8,G,8) e um erro de croma de ~10 não chega a G > R+8.
Efeito visual: nenhum (8/255 em pretos). Uso: python3 guarda_escuro.py <pasta_entrada> <pasta_saida>  (pode ser a mesma pasta)"""
import sys, os, glob, numpy as np
from PIL import Image
LIM, LIFT = 48, 9
ent, sai = sys.argv[1], sys.argv[2]; os.makedirs(sai, exist_ok=True); n = 0
for f in sorted(glob.glob(ent + '/f*.png')):
    a = np.asarray(Image.open(f).convert('RGB')).copy(); m = a.max(-1) < LIM
    k = (LIM - a.max(-1)[m].astype(np.int16)) / LIM + 0.0                       # mais forte nos pretos mais profundos
    for c in (0, 2): a[..., c][m] = np.clip(a[..., c][m].astype(np.int16) + (LIFT * (0.4 + 0.6 * k)).astype(np.int16), 0, 255).astype(np.uint8)
    n += int(m.sum()); Image.fromarray(a).save(os.path.join(sai, os.path.basename(f)), compress_level=1)
print(f'guarda_escuro: {n} px escuros elevados (R,B +{LIFT})')
