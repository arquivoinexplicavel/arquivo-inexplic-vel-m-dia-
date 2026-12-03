#!/usr/bin/env python3
"""Roda a zona livre e grava work/ocultar.json: atores que ficariam só PARCIALMENTE no quadro (rosto/cabelo cortado) saem do shot.
Isenções: o Polo e o ator principal dos shots marcados (OTS: o Surtado de costas em 1º plano é corte proposital).
Uso: python3 ep6_inimigos/tools/autocortar.py  (depois rode gerar_shots.py de novo)"""
import subprocess, re, json, os
os.environ['TESTE'] = 'ep6/ep6'
out = subprocess.run(['node', 'motor3d/tools/zona_livre.js', '0.4'], capture_output=True, text=True).stdout
oc = {k: set(v) for k, v in (json.load(open('ep6_inimigos/work/ocultar.json')) if os.path.exists('ep6_inimigos/work/ocultar.json') else {}).items()}; shot = None; EXEMPT = {('s22', 'surtado_r'), ('s24', 'surtado_r')}
for ln in out.splitlines():
    if re.fullmatch(r's\d\d', ln.strip()): shot = ln.strip(); continue
    for m in re.finditer(r'CORTADO (\w+):', ln):
        q = m.group(1)
        if (shot, q) in EXEMPT or q == 'polo': continue
        oc.setdefault(shot, set()).add(q)
json.dump({k: sorted(v) for k, v in oc.items()}, open('ep6_inimigos/work/ocultar.json', 'w'), indent=1)
print(json.dumps({k: sorted(v) for k, v in oc.items()}))
