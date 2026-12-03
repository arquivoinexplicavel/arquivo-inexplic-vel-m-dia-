#!/usr/bin/env python3
"""Gera motor3d/shots/ciclope.json (shots sincronizados com a narração tratada).
Uso: python3 ep_ciclope/tools/gerar_shots.py
Tudo em metros (1 u = 1 m). Praça: o caminho corre ao longo de -Z (coreto em z=-17); a travessa fica em z=-8; bancos em x=±2.55.
Câmera sempre de trilho: `orbita` suave (az muda ≤ 8°, dist/y mudam pouco) ou `pos` linear; ease cúbico; shake 0; sem handheld/whip/roll.
Pitch: ≤ 18° para baixo e ≤ 18° para cima em todo shot com personagem (conferido por tools/qa_ciclope.js)."""
import json, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAIZ = os.path.dirname(R)
F = json.load(open(f'{R}/work/falas.json'))
DUR = float(open(f'{R}/work/duracao.txt').read()) if os.path.exists(f'{R}/work/duracao.txt') else 108.195

# ------------------------------------------------------------------ marcas do cenário (praça)
CI = (0.4, -7.0)       # Ciclope parado no meio da praça (cruzamento caminho × travessa)
PO = (-1.6, -3.2)      # Polo observando
CA = (-0.2, -4.4)      # Cara da Panela encarando o Ciclope
BANCO_X = -2.55        # banco (ry=π/2: de frente para o caminho): assento z de -3.85 a -2.15, altura do assento ≈ 0,5 m
SIT = 130              # sitH do person() para o assento de 0,5 m

def orb(az, d, y, fov=50):
    return {'orbita': {'az': az, 'dist': d, 'y': y}, 'fov': fov}

def pos(x, y, z, fov=50):
    return {'pos': [x, y, z], 'fov': fov}

def polo(x, z, expr='worried', vista='frente', d=None, kf=None, osc=None, lean=0, olhar=None, boca='voz', eventos=None, ox=None, oz=None):
    p = {'tipo': 'livre', 'x': x, 'z': z, 'vista': vista, 'boca': boca}
    if d: p['d'] = d
    if kf: p['kf'] = kf
    if osc: p['osc'] = osc
    if lean: p['lean'] = lean
    if eventos: p['eventos'] = eventos
    if ox is not None: p['ox'] = ox
    if oz is not None: p['oz'] = oz
    f = {'expr': expr}
    if olhar: f['olhar'] = olhar
    return {'pose': p, 'face': f}

def ator(id, x, z, expr='neutral', voz=None, vista='frente', d=None, dd=None, kf=None, osc=None, lean=0, olhar=None, boca='voz', eventos=None, ox=None, oz=None, tipo=None, extra=None):
    p = {'tipo': tipo or 'livre', 'vista': vista, 'boca': boca if voz else 'fechada'}
    if tipo in (None, 'livre'):
        p['x'], p['z'] = x, z
    if d: p['d'] = d
    if kf: p['kf'] = kf
    if osc: p['osc'] = osc
    if lean: p['lean'] = lean
    if eventos: p['eventos'] = eventos
    if ox is not None: p['ox'] = ox
    if oz is not None: p['oz'] = oz
    if extra: p.update(extra)
    f = {'expr': expr}
    if olhar: f['olhar'] = olhar
    a = {'id': id, 'x': x, 'z': z, 'pose': p, 'face': f, 'nome': id}
    if voz: a['voz'] = voz
    if dd: a['d'] = dd
    return a

SHOTS = []

def S(t0, t1, id, c0, c1, l0, l1=None, desc='', P=None, atores=None, cena=None, sfx=None, vinheta=None):
    s = {'id': id, 't0': t0, 't1': t1, 'descricao': desc}
    if cena: s['cena'] = cena
    s['cameraStart'], s['cameraEnd'] = c0, c1
    s['lookAt'] = {'start': list(l0), 'end': list(l1 or l0)}
    if P is None:
        s['semPolo'] = True
        s['pose'] = {'tipo': 'livre', 'x': 0, 'z': -3.1}
    else:
        s.update(P)
    if atores: s['atores'] = atores
    s['ease'] = 'inOut'; s['easeExp'] = 3
    s['shake'] = {'amp': 0, 'decaimento': 0.2}; s['limpa'] = True
    if sfx: s['sfx'] = sfx
    if vinheta: s['vinheta'] = vinheta
    SHOTS.append(s)

exec(open(f'{R}/tools/roteiro_shots.py').read())

# ------------------------------------------------------------------ fecha a lista: o último termina na duração; checa buracos/sobreposição
SHOTS.sort(key=lambda s: s['t0'])
SHOTS[-1]['t1'] = round(DUR, 3)
for a, b in zip(SHOTS, SHOTS[1:]):
    assert abs(a['t1'] - b['t0']) < 1e-6, f"buraco/sobreposição entre {a['id']} ({a['t1']}) e {b['id']} ({b['t0']})"
assert SHOTS[0]['t0'] == 0
out = {
    'nome': 'O Ciclope da Praça — "Cidade do Polo". Premissa: Polo quer voltar pra casa. Aqui o Polo se AFASTA de casa quando quase entra na briga (empurrado, encurralado entre o gigante e o cara) e se APROXIMA quando para, senta ao lado do cara e entende que o monstro era invenção — o primeiro passo pra casa é parar de brigar com o que não está no caminho.',
    'cena': 'praca', 'timeOfDay': 'entardecer', 'fps': 30, 'duracao': round(DUR, 3),
    'fala': F['P'], 'falas': {'P': F['P'], 'C': F['C'], 'Y': F['Y']},
    'cinema': {'fluidez': True, 'tinta': 'auto', 'ambiente': 'auto', 'visual': 'v3', 'articulacao': True},
    'estabilizarChao': True,
    'shots': SHOTS,
}
dest = f'{RAIZ}/motor3d/shots/ciclope.json'
json.dump(out, open(dest, 'w'), ensure_ascii=False, indent=1)
dur = [s['t1'] - s['t0'] for s in SHOTS]
print(f'{len(SHOTS)} shots, média {sum(dur)/len(dur):.2f}s, máx {max(dur):.2f}s -> {dest}')
