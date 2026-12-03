#!/usr/bin/env python3
"""Folha de contato dos shots do ciclope.json.
Uso: python3 ep_ciclope/tools/folha.py <saida.png> [largura=270] [ini=0] [fim=999] [pontos=0.15,0.85]
Para cada shot (índice ini..fim) renderiza os quadros em t0 + ponto*(t1-t0) e monta uma grade com o id e o tempo."""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); RAIZ = os.path.dirname(R)
out = sys.argv[1]; W = int(sys.argv[2]) if len(sys.argv) > 2 else 270
ini = int(sys.argv[3]) if len(sys.argv) > 3 else 0; fim = int(sys.argv[4]) if len(sys.argv) > 4 else 999
pts = [float(x) for x in (sys.argv[5] if len(sys.argv) > 5 else '0.15,0.85').split(',')]
teste = os.environ.get('TESTE', 'ciclope')
cfg = json.load(open(f'{RAIZ}/motor3d/shots/{teste}.json')); shots = cfg['shots'][ini:fim + 1]
quadros = []
for s in shots:
    for p in pts:
        t = s['t0'] + p * min(s['t1'] - s['t0'], float(os.environ.get('CAP', 99)))
        quadros.append((s['id'], t, int(round(t * cfg['fps']))))
tmp = os.path.join(os.path.dirname(out) or '.', '_folha_tmp'); os.makedirs(tmp, exist_ok=True)
fr = sorted(set(q[2] for q in quadros)); spec = ','.join(map(str, fr))
env = dict(os.environ, W=str(W), TESTE=teste)
ps = [subprocess.Popen(['node', f'{RAIZ}/motor3d/tools/render3d.js', tmp, spec, str(i), '3'], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True, cwd=RAIZ) for i in range(3)]
for p in ps:
    e = p.communicate()[1]
    if p.returncode: print('ERRO render:', e[-1500:]); sys.exit(1)
H = int(W * 16 / 9); cols = max(len(pts) * 3, 1) if len(pts) <= 2 else len(pts) * 2
lin = (len(quadros) + cols - 1) // cols; fonte = ImageFont.load_default(size=max(11, W // 24))
folha = Image.new('RGB', (cols * W, lin * (H + 18)), (24, 24, 24)); d = ImageDraw.Draw(folha)
for i, (id, t, f) in enumerate(quadros):
    im = Image.open(f'{tmp}/f{f:05d}.png').convert('RGB'); x, y = (i % cols) * W, (i // cols) * (H + 18)
    folha.paste(im, (x, y + 18)); d.text((x + 3, y + 2), f'{id} {t:.2f}s', fill=(255, 255, 255), font=fonte)
folha.save(out); print(out, folha.size, len(quadros), 'quadros')
