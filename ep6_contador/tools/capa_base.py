#!/usr/bin/env python3
"""Gera motor3d/shots/previews/contador_capa.json: variante do s01 só para o quadro-base da capa (Polo menor, SEM celular, braços baixos, olhos arregalados).
Uso (raiz do repo): python3 ep6_contador/tools/capa_base.py && TESTE=previews/contador_capa node motor3d/tools/render3d.js ep6_contador/work/capa3d 40 && node ep6_contador/tools/capa.js ep6_contador/work/capa3d/f00040.png"""
import json
c = json.load(open('motor3d/shots/contador.json')); sh = c['shots'][0]
f, dy = 1.25, -0.10
for k, l in (('cameraStart', 'start'), ('cameraEnd', 'end')):
    la = sh['lookAt'][l]; p = sh[k]['pos']; sh[k]['pos'] = [la[0] + (p[0] - la[0]) * f, la[1] + (p[1] - la[1]) * f + dy, la[2] + (p[2] - la[2]) * f]
    sh['lookAt'][l] = [la[0], la[1] + dy, la[2]]
sh.pop('props', None); sh.pop('handheld', None)
sh['pose']['d'] = {'armR': 12, 'bendR': 18, 'armL': 12, 'bendL': 18}; sh['pose'].pop('osc', None); sh['pose']['lean'] = 2
c['shots'] = [sh]; c['duracao'] = 2.5; c['nome'] = 'Capa de O Contador de Palavras (s01 com o Polo menor, sem celular, só para o quadro-base da capa)'
json.dump(c, open('motor3d/shots/previews/contador_capa.json', 'w'), ensure_ascii=False, indent=1); print('ok')
