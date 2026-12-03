#!/usr/bin/env python3
"""Relatório de câmera do Ep. 2: ângulo vertical (PARA BAIXO), distância e altura visível no alvo, início e fim de cada shot.
Regras da revisão do usuário: ≤ 20° para baixo em shot com personagem; closes sem cortar chapéu/orelhas (altura visível ≥ ~1,5 m no Polo);
câmera dentro de meta.limites. Uso: python3 corre_ep2/tools/qa_camera.py [json]"""
import json, sys
sys.path.insert(0, 'corre_ep2/tools')
from camlib import *
d = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'motor3d/shots/corre_ep2.json'))
ruins = 0
print(f"{'shot':22} {'t0':>6} {'pitch0':>7} {'pitch1':>7} {'dist0':>6} {'dist1':>6} {'H0':>5} {'H1':>5}  obs")
for s in d['shots']:
    if s.get('card'): continue
    a, b, la = s['cameraStart'], s['cameraEnd'], s['lookAt']
    if 'pos' not in a: print(f"{s['id']:22} {s['t0']:6.2f}  (órbita)"); continue
    pe = []
    for c, l in ((a, la['start']), (b, la['end'])):
        pe.append((pitch(c['pos'], l), dist(c['pos'], l), altura_visivel(c['pos'], l, c['fov'])))
    char = (not s.get('semPolo')) or s.get('agenor') or s.get('figurantes')
    obs = []
    if char and max(pe[0][0], pe[1][0]) > 20.05: obs.append('PITCH>20'); ruins += 1
    for c in (a, b):
        if not dentro(s.get('cena', 'cafe'), c['pos']): obs.append('FORA-LIMITES')
    print(f"{s['id']:22} {s['t0']:6.2f} {pe[0][0]:7.1f} {pe[1][0]:7.1f} {pe[0][1]:6.2f} {pe[1][1]:6.2f} {pe[0][2]:5.2f} {pe[1][2]:5.2f}  {' '.join(obs)}")
print('shots com personagem acima de 20° para baixo:', ruins)
