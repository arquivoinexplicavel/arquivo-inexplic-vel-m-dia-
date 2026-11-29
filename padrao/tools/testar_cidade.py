#!/usr/bin/env python3
"""Testes automatizados da Cidade do Polo (rode da raiz do repositório):  python3 padrao/tools/testar_cidade.py [--base <pasta com renders v1>]
 1. 0 pixel verde (matiz 75–165°) em TODOS os locais × horários (e nas variantes sentado);
 2. determinismo: o mesmo ctx/camX gera o mesmo SVG;
 3. paralaxe a ±500 px sem buracos (fundo magenta não pode aparecer);
 4. compatibilidade com CIDADE.layers() + layerT: o adaptador do motor é idêntico ao render direto;
 5. (opcional) --base: os renders de locais já aprovados não mudaram um pixel."""
import glob, json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image

def run(*a): subprocess.run(a, check=True, stdout=subprocess.DEVNULL)
tmp = tempfile.mkdtemp(prefix='cidade_')
base = sys.argv[sys.argv.index('--base') + 1] if '--base' in sys.argv else None
ok = True
def rel(c, msg):
    global ok
    ok = ok and c
    print(('PASSOU  ' if c else 'FALHOU  ') + msg)

# renders: matriz + variantes sentado
mat, sen = os.path.join(tmp, 'matriz'), os.path.join(tmp, 'sentado')
run('node', 'padrao/tools/export_cidade.js', '--todos', mat)
run('node', 'padrao/tools/export_cidade.js', '--saida', sen)       # previews padrão (inclui os sentados)
run('node', 'padrao/tools/teste_cidade_browser.js', os.path.join(tmp, 'par'))

def verde(f):
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx = a.max(-1); d = mx - a.min(-1) + 1e-9
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60; s = d / (mx + 1e-9)
    return int(((h >= 75) & (h <= 165) & (s > 0.18) & (mx > 0.15)).sum())
fs = sorted(glob.glob(mat + '/*.png')) + sorted(glob.glob(sen + '/*.png'))
tot = {os.path.basename(f): verde(f) for f in fs}
rel(sum(tot.values()) == 0, f'zero pixel verde em {len(fs)} renders (piores: {sorted(tot.items(), key=lambda kv: -kv[1])[:2]})')

dj = json.load(open(os.path.join(tmp, 'par', 'determinismo.json')))
ruins = [k for k, v in dj['det'].items() if not v]
rel(not ruins and not dj['errs'], f'determinismo: {len(dj["det"])} combinações idênticas em chamadas repetidas' + (f' — FALHAS {ruins}' if ruins else '') + (f' ERROS {dj["errs"][:2]}' if dj['errs'] else ''))

buracos, difs = [], []
for f in sorted(glob.glob(os.path.join(tmp, 'par', 'par_*_direto.png'))):
    d = np.asarray(Image.open(f).convert('RGB')).astype(int); a = np.asarray(Image.open(f.replace('_direto', '_adapt')).convert('RGB')).astype(int)
    m = int(((d[..., 0] > 240) & (d[..., 1] < 20) & (d[..., 2] > 240)).sum()); dif = int(np.abs(a - d).max())
    if m: buracos.append((os.path.basename(f), m))
    if dif: difs.append((os.path.basename(f), dif))
n = len(glob.glob(os.path.join(tmp, 'par', 'par_*_direto.png')))
rel(not buracos, f'paralaxe a ±500 px sem buracos em {n} combinações' + (f' — BURACOS {buracos[:3]}' if buracos else ''))
rel(not difs, f'CIDADE.layers()+layerT idêntico ao render direto em {n} combinações' + (f' — DIFERENÇAS {difs[:3]}' if difs else ''))

if base:
    bad = []
    for f in sorted(glob.glob(base + '/*.png')):
        o = os.path.join(mat, os.path.basename(f))
        if os.path.exists(o) and np.abs(np.asarray(Image.open(f).convert('RGB')).astype(int) - np.asarray(Image.open(o).convert('RGB')).astype(int)).max() > 0: bad.append(os.path.basename(f))
    rel(not bad, f'regressão: renders-base inalterados ({len(glob.glob(base + "/*.png"))} comparados)' + (f' — ALTERADOS {bad}' if bad else ''))
print('\nTUDO OK' if ok else '\nHÁ FALHAS'); sys.exit(0 if ok else 1)
