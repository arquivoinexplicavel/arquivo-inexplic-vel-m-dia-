#!/usr/bin/env python3
"""guarda_verde.py + guarda_escuro.py + guarda_neutro (Ep. 2 do Corre) num passo só e em paralelo (4 processos) — mesma lógica dos dois, ~4x mais rápido nos 2015 quadros.
Uso: python3 corre_ep2/tools/guardas.py <pasta_entrada> <pasta_saida>"""
import sys, os, glob, numpy as np
from multiprocessing import Pool
from PIL import Image
MARGEM, LIM, LIFT = 26, 48, 9
ent, sai = sys.argv[1], sys.argv[2]
def um(f):
    a = np.asarray(Image.open(f).convert('RGB')).copy(); r, g, b = (a[..., i].astype(np.int16) for i in range(3))
    m = (r >= 150) & (r - g < MARGEM) & (g >= b); n1 = int(m.sum())                      # guarda_verde: realce quente quase branco vira âmbar
    if n1: a[..., 1][m] = np.clip(r[m] - MARGEM, 0, 255).astype(np.uint8)
    mx = a.max(-1); d = mx < LIM; n2 = int(d.sum())                                       # guarda_escuro: pretos quentes (R,B +LIFT, mais forte nos mais escuros)
    k = (LIM - mx[d].astype(np.int16)) / LIM
    for c in (0, 2): a[..., c][d] = np.clip(a[..., c][d].astype(np.int16) + (LIFT * (0.4 + 0.6 * k)).astype(np.int16), 0, 255).astype(np.uint8)
    r, g, b = (a[..., i].astype(np.int16) for i in range(3)); mx = a.max(-1).astype(np.int16); mn = a.min(-1).astype(np.int16)   # guarda_neutro: cinza-oliva quase neutro do AA (ex. 49,51,39) puxa G para R-1
    q = (g >= r) & (g > b) & (mx >= 25) & ((mx - mn) >= 0.15 * mx); n3 = int(q.sum())
    if n3: a[..., 1][q] = np.clip(r[q] - 1, 0, 255).astype(np.uint8)
    Image.fromarray(a).save(os.path.join(sai, os.path.basename(f)), compress_level=1); return n1, n2, n3
if __name__ == '__main__':
    os.makedirs(sai, exist_ok=True); fs = sorted(glob.glob(ent + '/f*.png'))
    with Pool(4) as p: res = p.map(um, fs, chunksize=8)
    print(f'guardas: {len(fs)} quadros | realces ajustados {sum(r[0] for r in res)} px | pretos elevados {sum(r[1] for r in res)} px | neutros-oliva {sum(r[2] for r in res)} px')
