#!/usr/bin/env python3
"""Varredura de verde (chroma key) nos quadros do motor 3D.
Uso: python3 motor3d/tools/varredura_verde.py <pasta_com_f*.png> [limite_pixels=0]
Critérios (qualquer pixel que cair em um deles conta como verde):
  A) dominância clara de G:  G > R+8  e  G > B+8
  B) matiz verde (HSV h 70°–170°, s >= 0.15, v >= 0.10)
  C) mais rígido, só informativo: G > R e G > B (por 1 nível)  -> reportado, não reprova
Sai com código 1 se A ou B > limite em qualquer quadro.
"""
import sys, glob, numpy as np
from PIL import Image
pasta = sys.argv[1]; lim = int(sys.argv[2]) if len(sys.argv) > 2 else 0
fs = sorted(glob.glob(pasta + '/f*.png')) or sorted(glob.glob(pasta + '/f*.jpg'))
if not fs: sys.exit('nenhum quadro em ' + pasta)
tot = dict(A=0, B=0, C=0); ruim = []
for f in fs:
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.int16); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    A = (g > r + 8) & (g > b + 8)
    mx = a.max(-1); mn = a.min(-1); d = (mx - mn).astype(np.float32); d[d == 0] = 1
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = (mx - mn) / np.maximum(mx, 1); v = mx / 255
    B = (h >= 70) & (h <= 170) & (s >= 0.15) & (v >= 0.10) & (mx != mn)
    C = (g > r) & (g > b)
    n = (int(A.sum()), int(B.sum()), int(C.sum()))
    tot['A'] += n[0]; tot['B'] += n[1]; tot['C'] += n[2]
    if n[0] > lim or n[1] > lim: ruim.append((f.split('/')[-1], n))
print(f'{len(fs)} quadros | A(dominância G): {tot["A"]} px | B(matiz verde): {tot["B"]} px | C(G>R,G>B por 1 nível, informativo): {tot["C"]} px')
if ruim: print('REPROVADO em', len(ruim), 'quadros, ex.:', ruim[:5]); sys.exit(1)
print('APROVADO: 0 pixel verde em todos os quadros.')
