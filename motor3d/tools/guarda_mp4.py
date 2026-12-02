#!/usr/bin/env python3
"""Guarda anti-verde em malha fechada, para quando o MP4 decodificado ainda tem pixels verdes
(ringing do H.264 em bordas escuras/claras, que nenhuma regra na origem prevê).
Uso: python3 guarda_mp4.py <pasta_decodificada f00001..> <pasta_fonte f00000..> [raio=3] [escurece=0] [vies=0]
  vies=N: também baixa N níveis do canal G na vizinhança (puxa o pixel para o magenta, imperceptível). Resolve o resíduo que a dessaturação não alcança: cinza NEUTRO
  na fonte que o x264 tinge de verde por ruído de croma em quadros de movimento rápido (ex.: fim de whip/pan). Use 3 a 5 só se a malha emperrar.
  escurece=1 (Visual v3): quando o pixel ruim é ESCURO (v < 0,2: ruído de croma do x264 em quase-preto, que o critério B pega por estar logo acima de v=0,10), além de dessaturar baixa 20 %% o brilho da vizinhança, o que tira o pixel do critério e converge a malha.
Para cada pixel que reprova (A: G>R+8 e G>B+8; B: matiz 70-170, s>=.15, v>=.10) no MP4 decodificado,
dessatura (mistura 70 % com a luma) a vizinhança (2*raio+1)² do MESMO pixel no quadro-fonte. Depois: re-encode e re-varre.
Retorna o número de pixels ruins encontrados (0 = pode parar)."""
import sys, os, glob, numpy as np
from PIL import Image
dec, fonte = sys.argv[1], sys.argv[2]; R = int(sys.argv[3]) if len(sys.argv) > 3 else 3; ESC = len(sys.argv) > 4 and sys.argv[4] == '1'; VIES = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
total = 0
for f in sorted(glob.glob(dec + '/f*.png')):
    n = int(os.path.basename(f)[1:6]) - 1                       # decodificado começa em 1, fonte em 0
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.int16); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = a.max(-1); mn = a.min(-1); d = np.maximum(mx - mn, 1).astype(np.float32)
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = (mx - mn) / np.maximum(mx, 1); v = mx / 255
    ruim = ((g > r + 8) & (g > b + 8)) | ((h >= 70) & (h <= 170) & (s >= 0.15) & (v >= 0.10) & (mx != mn))
    if not ruim.any(): continue
    ys, xs = np.nonzero(ruim); total += len(ys)
    sp = os.path.join(fonte, 'f%05d.png' % n); src = np.asarray(Image.open(sp).convert('RGB')).copy().astype(np.float32)
    mvies = np.zeros(src.shape[:2], bool)
    for y, x in zip(ys, xs):
        y0, y1, x0, x1 = max(0, y - R), min(src.shape[0], y + R + 1), max(0, x - R), min(src.shape[1], x + R + 1)
        blk = src[y0:y1, x0:x1]; luma = (blk * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True)
        src[y0:y1, x0:x1] = (blk * 0.3 + luma * 0.7) * (0.8 if (ESC and v[y, x] < 0.2) else 1.0)
        mvies[y0:y1, x0:x1] = True
    if VIES: src[mvies, 1] -= VIES   # uma vez por pixel, mesmo com vizinhanças sobrepostas
    Image.fromarray(np.clip(src, 0, 255).astype(np.uint8)).save(sp, compress_level=1)
print(f'guarda_mp4: {total} px reprovados no MP4 decodificado; vizinhanças dessaturadas nos quadros-fonte')
sys.exit(0 if total == 0 else 2)
