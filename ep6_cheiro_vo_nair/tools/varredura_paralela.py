#!/usr/bin/env python3
"""Mesma varredura de motor3d/tools/varredura_verde.py (critérios A, B e C idênticos), em 4 processos. Sai com 1 se A ou B > limite em algum quadro.
Uso: python3 ep6_cheiro_vo_nair/tools/varredura_paralela.py <pasta_com_f*.png> [limite_pixels=0]"""
import sys, glob, numpy as np
from multiprocessing import Pool
from PIL import Image
def um(f):
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.int16); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    A = (g > r + 8) & (g > b + 8); mx = a.max(-1); mn = a.min(-1); d = (mx - mn).astype(np.float32); d[d == 0] = 1
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60; s = (mx - mn) / np.maximum(mx, 1); v = mx / 255
    B = (h >= 70) & (h <= 170) & (s >= 0.15) & (v >= 0.10) & (mx != mn); C = (g > r) & (g > b)
    return f.split('/')[-1], int(A.sum()), int(B.sum()), int(C.sum())
if __name__ == '__main__':
    pasta = sys.argv[1]; lim = int(sys.argv[2]) if len(sys.argv) > 2 else 0
    fs = sorted(glob.glob(pasta + '/f*.png'))
    if not fs: sys.exit('nenhum quadro em ' + pasta)
    with Pool(4) as p: res = p.map(um, fs, chunksize=8)
    ruim = [(n, (a, b, c)) for n, a, b, c in res if a > lim or b > lim]
    print(f'{len(fs)} quadros | A(dominância G): {sum(r[1] for r in res)} px | B(matiz verde): {sum(r[2] for r in res)} px | C(informativo): {sum(r[3] for r in res)} px')
    if ruim: print('REPROVADO em', len(ruim), 'quadros, ex.:', ruim[:5]); sys.exit(1)
    print('APROVADO: 0 pixel verde em todos os quadros.')
