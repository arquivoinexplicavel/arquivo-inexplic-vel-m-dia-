#!/usr/bin/env python3
"""guarda_verde.py + guarda_escuro.py num passo só e em paralelo (4 processos) — mesma lógica dos dois, ~4x mais rápido nos 2015 quadros.
Uso: python3 ep6_cheiro_vo_nair/tools/guardas.py <pasta_entrada> <pasta_saida>"""
import sys, os, glob, numpy as np
from multiprocessing import Pool
from PIL import Image
MARGEM, LIM, LIFT = 26, 48, 9
ent, sai = sys.argv[1], sys.argv[2]
def um(f):
    a = np.asarray(Image.open(f).convert('RGB')).copy(); r, g, b = (a[..., i].astype(np.int16) for i in range(3))
    m = (r >= 150) & (r - g < MARGEM) & (g >= b); n1 = int(m.sum())                      # guarda_verde: realce quente quase branco vira âmbar
    if n1: a[..., 1][m] = np.clip(r[m] - MARGEM, 0, 255).astype(np.uint8)
    r, g, b = (a[..., i].astype(np.int16) for i in range(3)); mxrb = np.maximum(r, b); m3 = (g > mxrb) & (g - mxrb <= 30)       # tom cinza-esverdeado = brilho âmbar (HUD) sobre céu azul: g sobe acima de R e B por mistura
    n1 += int(m3.sum()); a[..., 1][m3] = np.clip(mxrb[m3] - 2, 0, 255).astype(np.uint8)
    mx = a.max(-1); d = mx < LIM; n2 = int(d.sum())                                       # guarda_escuro: pretos quentes (R,B +LIFT, mais forte nos mais escuros)
    k = (LIM - mx[d].astype(np.int16)) / LIM
    for c in (0, 2): a[..., c][d] = np.clip(a[..., c][d].astype(np.int16) + (LIFT * (0.4 + 0.6 * k)).astype(np.int16), 0, 255).astype(np.uint8)
    Image.fromarray(a).save(os.path.join(sai, os.path.basename(f)), compress_level=1); return n1, n2
if __name__ == '__main__':
    os.makedirs(sai, exist_ok=True); fs = sorted(glob.glob(ent + '/f*.png'))
    with Pool(4) as p: res = p.map(um, fs, chunksize=8)
    print(f'guardas: {len(fs)} quadros | realces ajustados {sum(r[0] for r in res)} px | pretos elevados {sum(r[1] for r in res)} px')
