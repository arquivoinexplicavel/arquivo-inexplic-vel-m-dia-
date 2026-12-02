#!/usr/bin/env python3
"""Monta uma folha com os quadros f*.jpg|png de uma pasta (rótulo = número do quadro e id do shot). Uso: python3 montar.py <pasta> <saida.png> [colunas=4]"""
import sys, glob, json, os
from PIL import Image, ImageDraw
pasta, saida = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
cfg = json.load(open('motor3d/shots/corre_ep2.json')); fs = sorted(glob.glob(pasta + '/f*.jpg') + glob.glob(pasta + '/f*.png'))
def shot(n):
    t = n / 30
    for s in cfg['shots']:
        if s['t0'] - 1e-9 <= t < s['t1']: return s['id']
    return '?'
ims = [(f, Image.open(f).convert('RGB')) for f in fs]
if not ims: sys.exit('sem quadros')
w, h = ims[0][1].size; rows = (len(ims) + cols - 1) // cols; sheet = Image.new('RGB', (cols * w, rows * h), (20, 20, 20))
for i, (f, im) in enumerate(ims):
    n = int(os.path.basename(f)[1:6]); sheet.paste(im, ((i % cols) * w, (i // cols) * h)); d = ImageDraw.Draw(sheet)
    d.rectangle([(i % cols) * w, (i // cols) * h, (i % cols) * w + w, (i // cols) * h + 16], fill=(0, 0, 0)); d.text(((i % cols) * w + 3, (i // cols) * h + 2), f'{n} {n/30:.2f}s {shot(n)}', fill=(255, 255, 255))
sheet.save(saida); print(saida, sheet.size)
