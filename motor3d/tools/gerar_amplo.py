#!/usr/bin/env python3
"""Gera shots/previews/_amplo_<cena>.json: 16 vistas fixas (8 direções x 2 inclinações) a 1,5 m de altura no palco da cena, FOV 80.
Serve para a varredura de verde cobrir ângulos que o preview não mostra (janelas, céu, fachadas, tetos). Uso: gerar_amplo.py <cena>"""
import json, math, re, sys, os
cena = sys.argv[1]; raiz = os.path.join(os.path.dirname(__file__), '..')
src = open(os.path.join(raiz, 'cenas', cena + '.js')).read()
m = re.search(r"palco:\s*\{\s*x:\s*(-?[\d.]+),\s*z:\s*(-?[\d.]+)\s*\}", src); px, pz = float(m.group(1)), float(m.group(2))
shots = []
for i in range(16):
    a = math.radians((i % 8) * 45); y = 1.2 if i < 8 else 3.2
    la = [round(px + 6 * math.sin(a), 3), y, round(pz - 6 * math.cos(a), 3)]
    shots.append({"id": f"amplo_{i}", "t0": round(i / 3, 4), "t1": round((i + 1) / 3, 4), "cameraStart": {"pos": [px, 1.5, pz], "fov": 80, "roll": 0}, "cameraEnd": {"pos": [px, 1.5, pz], "fov": 80, "roll": 0},
                  "lookAt": {"start": la, "end": la}, "ease": "lin", "shake": {"amp": 0, "decaimento": 0.2}, "pose": {"tipo": "heroi"}, "face": {"expr": "happy"}})
json.dump({"nome": "varredura ampla " + cena, "cena": cena, "timeOfDay": "dia", "fps": 30, "duracao": 16 / 3, "shots": shots}, open(os.path.join(raiz, 'shots', 'previews', f'_amplo_{cena}.json'), 'w'), indent=1)
