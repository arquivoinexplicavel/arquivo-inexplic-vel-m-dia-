#!/usr/bin/env python3
"""Mede se o `vies` do guarda_mp4 puxou demais para o magenta nas cenas claras do café: conta pixels com R>G+8 E B>G+8 (magenta dominante)
e o deslocamento médio do verde (G − (R+B)/2) em quadros amostrados (1 a cada N). Rode ANTES e DEPOIS do vies e compare.
Uso: python3 corre_ep2/tools/qa_magenta.py <pasta_decodificada> [N=60] [t0 t1]   (t0..t1 em s: só as cenas claras; padrão 22–91 s = café de dia)"""
import sys, glob, numpy as np
from PIL import Image
d = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 60
t0 = float(sys.argv[3]) if len(sys.argv) > 3 else 22.0; t1 = float(sys.argv[4]) if len(sys.argv) > 4 else 91.0
fs = sorted(glob.glob(d + '/f*.png')); tot = 0; desl = []; n = 0
for i, f in enumerate(fs):
    if i % N or not (t0 * 30 <= i <= t1 * 30): continue
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.int16); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    tot += int(((r > g + 8) & (b > g + 8)).sum()); desl.append(float((g - (r + b) / 2).mean())); n += 1
print(f'{n} quadros amostrados ({t0:.0f}-{t1:.0f} s): magenta dominante {tot} px; G-(R+B)/2 médio {np.mean(desl):+.3f}')
