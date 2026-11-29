#!/usr/bin/env python3
"""Guarda anti-verde (pré-encode). Uso: python3 guarda_verde.py <pasta_entrada> <pasta_saida>
Realces quentes quase brancos com R≈G (amarelo-limão) viram "verde" depois da subamostragem de croma 4:2:0 do H.264
(ex.: PNG (255,249,149) -> MP4 (238,247,142)). Em pixels claros (R>=150) com R-G < MARGEM e G>=B, baixa o G até R-MARGEM:
o realce vira âmbar (R>G) e sobrevive ao codec. Não toca em nada com R-G >= MARGEM (hoodie do Polo, luz quente normal)."""
import sys, os, glob, numpy as np
from PIL import Image
MARGEM = 26
ent, sai = sys.argv[1], sys.argv[2]; os.makedirs(sai, exist_ok=True)
tot = 0; quadros = 0
for f in sorted(glob.glob(ent + '/f*.png')):
    a = np.asarray(Image.open(f).convert('RGB')).copy(); r, g, b = (a[..., i].astype(np.int16) for i in range(3))
    m = (r >= 150) & (r - g < MARGEM) & (g >= b)
    n = int(m.sum())
    if n: a[..., 1][m] = np.clip(r[m] - MARGEM, 0, 255).astype(np.uint8); tot += n; quadros += 1
    Image.fromarray(a).save(os.path.join(sai, os.path.basename(f)), compress_level=1)
print(f'guarda_verde: {tot} px ajustados em {quadros} quadros (margem R-G >= {MARGEM})')
