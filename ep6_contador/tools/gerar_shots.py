#!/usr/bin/env python3
"""Gera motor3d/shots/contador.json (roteiro em shots do episódio "O Contador de Palavras").
O JSON manda em tudo (câmera, pose, face, adereços, sfx). Este script só mantém as contas (tempos presos à narração) num lugar só.
Uso (da raiz do repositório): python3 ep6_contador/tools/gerar_shots.py

Tempos medidos na narração (work/words.json, 57,42 s):
  gancho 0,0-4,9 | "três" 1,72 | "irmão me ligou chorando" 3,76-4,9 | REGRA 5,2-14,7 ("cem" 6,84) | desperdício 14,86-24,0 ("quarenta" 15,18, "trinta" 18,0, "vinte e sete" 20,16)
  apartamento 24,34 | "celular tocou" 26,74 | irmão 27,83-29,9 | "ninguém se importava" 31,3-32,9 | "tentei explicar" 34,0 | "conselho" 36,2 | "contador piscou em vermelho" 37,8-39,2 | "três" 39,7
  "respirei fundo" 40,9 | "olhei pro número" 42,5 | "usei tudo" 43,9 | "Tô indo aí" 46,32-47,3 | "contador zerou" 48,52 | "saí correndo" 50,36 | pergunta final 52,56-57,4
"""
import json
DUR = 57.42
FALA = json.load(open('ep6_contador/work/fala.json'))
shots = []
AJUSTE = {'s01_gancho_travado': (1.35, -0.15), 's02_gancho_irmao': (1.2, -0.14), 's13_atende': (1.55, -0.12), 's14_ninguem': (1.2, -0.05), 's15_explicar': (1.3, -0.14), 's16_conselho': (1.25, -0.10),
  's17_trava': (1.3, -0.23), 's18_respirar': (1.9, -0.19), 's19_usei_tudo': (1.25, -0.07), 's20_to_indo_ai': (1.6, -0.10), 's23_final_calmo': (1.2, -0.05), 's24_final_pergunta': (1.3, -0.16)}

def cam(pos=None, orb=None, fov=55, roll=0):
    d = {'fov': fov, 'roll': roll}
    if pos is not None: d['pos'] = pos
    if orb is not None: d['orbita'] = {'az': orb[0], 'dist': orb[1], 'y': orb[2]}
    return d

def S(id, t0, t1, desc, c0, c1, la0, la1, pose, face=None, ease='out', exp=1.8, shake=(0.05, 0.12), sfx=(), cena=None, hora=None, segue=False, af=1.0, dy=0.0, **extra):
    s = {'id': id, 't0': t0, 't1': t1, 'descricao': desc}
    if id in AJUSTE: af, dy = AJUSTE[id]
    # enquadramento p/ HUD: af = fator de distância da câmera ao alvo (>1 afasta: o rosto cabe entre o contador e a legenda); dy = sobe/desce câmera e alvo (m)
    if af != 1.0 or dy:
        def ajusta(c, la):
            c = dict(c)
            if 'pos' in c: c['pos'] = [la[0] + (c['pos'][0] - la[0]) * af, la[1] + (c['pos'][1] - la[1]) * af + dy, la[2] + (c['pos'][2] - la[2]) * af]
            else: c['orbita'] = {'az': c['orbita']['az'], 'dist': c['orbita']['dist'] * af, 'y': la[1] + (c['orbita']['y'] - la[1]) * af + dy}
            return c
        c0, c1 = ajusta(c0, la0), ajusta(c1, la1)
        if not segue: la0, la1 = [la0[0], la0[1] + dy, la0[2]], [la1[0], la1[1] + dy, la1[2]]
    if cena: s['cena'] = cena
    if hora: s['timeOfDay'] = hora
    s['cameraStart'] = c0; s['cameraEnd'] = c1
    s['lookAt'] = {'start': la0, 'end': la1}
    if segue: s['lookAt']['segue'] = 'polo'
    s['pose'] = pose
    if face: s['face'] = face
    s['ease'] = ease; s['easeExp'] = exp; s['shake'] = shake if isinstance(shake, (dict, list)) else {'amp': shake[0], 'decaimento': shake[1]}; s['sfx'] = list(sfx)
    s.update(extra); shots.append(s)

MAO_CEL = {'celular': {'smartphone': True, 'modo': 'mao', 'lado': 1, 't0': -0.3, 'dx': -0.06, 'dy': -0.05}}          # celular preso à mão direita, já assentado no frame 0
APT, RUA, MER, CAF = 'apartamento', 'rua', 'mercado', 'cafe'

# ================================================================== 1. GANCHO — apartamento (noite) 0,0–5,0
S('s01_gancho_travado', 0.0, 2.5, 'GANCHO 0:00 — CLOSE na altura dos olhos: Polo TRAVADO, o celular aceso no peito/queixo brilhando no rosto; contador PALAVRAS: 3 piscando em vermelho no topo; push-in firme + handheld sutil + vinheta leve',
  cam([0.95, 1.42, 1.95], fov=52, roll=-3), cam([0.42, 1.44, 1.42], fov=42, roll=1.5), [0.2, 1.52, 0.2], [0.2, 1.5, 0.2],
  {'tipo': 'livre', 'x': 0.2, 'z': 0.2, 'd': {'armR': 96, 'bendR': 122, 'handR': 'fist', 'armL': 12, 'bendL': 18}, 'osc': {'armR': [2, 0.9, 0]}, 'lean': 4, 'boca': 'voz', 'bocaMax': 0.2},
  {'expr': 'surprised', 'olhar': [0.1, -0.35]}, ease='inOut', exp=1.8, shake=(0.04, 0.12), sfx=['ambiente_noite', 'celular_vibra_leve', 'batida'],
  props=MAO_CEL, handheld={'amp': 0.006, 'fim': 0.012}, vinheta=0.28)
S('s02_gancho_irmao', 2.5, 5.0, 'CONTRA-PLONGÉE diagonal: Polo recua com o celular ("meu irmão me ligou chorando"); a luz do abajur recorta o rosto; handheld cresce',
  cam([-0.95, 0.62, 1.75], fov=58, roll=3), cam([-0.15, 0.78, 1.25], fov=48, roll=-2), [0.2, 1.45, 0.2], [0.2, 1.5, 0.2],
  {'tipo': 'livre', 'x': 0.2, 'z': 0.2, 'd': {'armR': 118, 'bendR': 140, 'handR': 'fist', 'armL': 14, 'bendL': 20}, 'kf': {'armR': [[0, 96], [0.8, 124]]}, 'lean': 8, 'boca': 'voz', 'bocaMax': 0.3},
  {'expr': 'worried', 'olhar': [0.3, -0.2]}, ease='inOut', exp=1.7, shake=(0.05, 0.12), sfx=['whoosh', 'impacto_grave', 'ambiente_noite'],
  props={'celular': {'smartphone': True, 'modo': 'mao', 'lado': 1, 'preso': True, 't0': -0.3, 'dx': -0.06, 'dy': -0.05}}, handheld={'amp': 0.006, 'fim': 0.016}, vinheta=0.3)

# ================================================================== 2. A REGRA — rua (dia) 5,0–14,8
S('s03_regra_saida', 5.0, 7.4, 'A REGRA — PLONGÉE LEVE, plano médio: Polo sai de casa andando para a câmera sob sol quente; a sombra dele se projeta no asfalto; contador sobe de 3 para PALAVRAS: 100',
  cam([-1.2, 2.0, 0.9], fov=54, roll=-2), cam([-0.2, 1.75, 0.5], fov=50, roll=1), [0.5, 1.15, -3.2], [0.7, 1.3, -2.5],
  {'tipo': 'correr', 'corre': False, 'vista': 'frente', 'x0': 0.2, 'z0': -4.2, 'x1': 0.75, 'z1': -2.5, 'passo': 1.25, 'inclina': 3, 'ease': 'out'}, {'expr': 'happy'},
  ease='inOut', exp=1.8, shake=(0.06, 0.12), sfx=['whoosh', 'porta_abre', 'passos', 'ambiente_rua_dia', 'contador_sobe'], cena=RUA, hora='dia', vinheta=0.0)
S('s04_regra_gastar', 7.4, 9.9, 'DOLLY BAIXO lateral: Polo gesticula ("se você gastar tudo com bobagem"), palma aberta jogando palavras fora',
  cam([-3.2, 0.5, 0.2], fov=58, roll=2), cam([-1.0, 0.55, 0.0], fov=52, roll=-2), [0.8, 1.15, -3.0], [0.8, 1.2, -3.0],
  {'tipo': 'livre', 'x': 0.8, 'z': -3.0, 'd': {'armL': 12, 'bendL': 18, 'handR': 'open', 'bendR': 90}, 'kf': {'armR': [[0, 20], [0.5, 80], [1.1, 40], [1.7, 90], [2.5, 60]]}, 'osc': {'tilt': [2, 0.7, 0]}, 'lean': 6, 'boca': 'voz'},
  {'expr': 'smug', 'olhar': [-0.4, 0.05]}, ease='inOut', exp=1.8, sfx=['whoosh', 'ambiente_rua_dia', 'passos'], cena=RUA, hora='dia')
S('s05_regra_trava', 9.9, 12.4, 'PUSH-IN firme: "sua boca simplesmente trava até a meia-noite" — Polo leva a mão à boca (travada), olhos arregalados',
  cam([1.9, 1.35, -0.1], fov=50, roll=-3), cam([1.25, 1.38, -1.15], fov=40, roll=2), [0.8, 1.45, -3.0], [0.8, 1.52, -3.0],
  {'tipo': 'livre', 'x': 0.8, 'z': -3.0, 'd': {'armL': 12, 'bendL': 18, 'handR': 'open'}, 'kf': {'armR': [[0, 16], [0.5, 90]], 'bendR': [[0, 18], [0.5, 112]]}, 'lean': 4, 'boca': 'voz', 'bocaMax': 0.15},
  {'expr': 'worried', 'olhar': [-0.4, -0.1], 'maoBoca': True}, ease='in', exp=1.6, shake=(0.05, 0.12), sfx=['whoosh', 'lacre', 'ambiente_rua_dia'], cena=RUA, hora='dia')
S('s06_regra_desperdicio', 12.4, 14.8, 'PULL-BACK subindo (guindaste): "e eu desperdicei o meu dia inteiro" — o Polo fica pequeno e cabisbaixo, a sombra comprida no asfalto',
  cam([-0.4, 1.0, -0.3], fov=48, roll=-3), cam([1.9, 3.1, 1.9], fov=62, roll=2), [0.8, 1.2, -3.0], [0.8, 0.9, -3.0],
  {'tipo': 'livre', 'x': 0.8, 'z': -3.0, 'd': {'armL': 10, 'bendL': 16, 'armR': 10, 'bendR': 16}, 'lean': 8, 'boca': 'voz', 'bocaMax': 0.2},
  {'expr': 'sad', 'olhar': [0, 0.55]}, ease='out', exp=1.6, sfx=['whoosh', 'vento', 'ambiente_rua_dia'], cena=RUA, hora='dia')

# ================================================================== 3. O DESPERDÍCIO — cortes de 2–3 s
S('s07_transito', 14.8, 17.7, 'TRÂNSITO — whip_pan da rua para o Polo discutindo irritado (punho no ar); contador cai 100 → 60; órbita de ~25°',
  cam([-2.2, 1.2, -0.5], fov=60, roll=-3), cam([-0.6, 1.3, -1.1], fov=50, roll=2), [-7.0, 1.3, -2.6], [0.8, 1.35, -3.0],
  {'tipo': 'livre', 'x': 0.8, 'z': -3.0, 'd': {'armL': 100, 'bendL': 20, 'handL': 'fist', 'armR': 60, 'bendR': 40, 'handR': 'point'}, 'kf': {'armL': [[0, 40], [0.6, 110], [1.1, 70], [1.6, 118], [2.2, 90]]}, 'osc': {'tilt': [3, 1.6, 0]}, 'lean': 8, 'boca': 'voz', 'bocaMax': 0.55},
  {'expr': 'angry', 'olhar': [-0.6, 0.05]}, ease='inOut', exp=1.8, shake=(0.05, 0.12), sfx=['whoosh', 'buzina', 'carros', 'contador_desce'], cena=RUA, hora='dia',
  whip_pan={'em': 0.35, 'frames': 6, 'roll': 4, 'blur': 1.0})
S('s08_mercado', 17.7, 20.0, 'MERCADO — whip_pan da etiqueta de preço para o Polo reclamando no corredor (mão aberta, sobrancelhas caídas); contador cai 60 → 30',
  cam([-1.6, 1.15, 3.1], fov=60, roll=3), cam([-0.6, 1.2, 2.2], fov=52, roll=-2), [-2.4, 1.2, -1.5], [0.2, 1.3, 0.3],
  {'tipo': 'livre', 'x': 0.2, 'z': 0.3, 'd': {'armR': 70, 'bendR': 70, 'handR': 'open', 'armL': 16, 'bendL': 22}, 'kf': {'armR': [[0, 30], [0.5, 90], [1.1, 55], [1.7, 100]]}, 'osc': {'tilt': [2, 1.2, 0]}, 'lean': 6, 'boca': 'voz', 'bocaMax': 0.5},
  {'expr': 'angry', 'olhar': [-0.3, 0.1]}, ease='inOut', exp=1.8, shake=(0.04, 0.12), sfx=['whoosh', 'ambiente_mercado', 'caixa_registradora', 'contador_desce'], cena=MER, hora='dia',
  whip_pan={'em': 0.3, 'frames': 6, 'roll': -3, 'blur': 1.0})
S('s09_cafe_fofoca', 20.0, 22.1, 'CAFÉ (entardecer) — Polo fofocando na mesa: mão na boca cochichando, olhar de lado; vapor subindo das xícaras; órbita lenta; contador cai 30 → 3',
  cam(orb=(-62, 3.0, 1.15), fov=56, roll=-2), cam(orb=(-34, 2.6, 1.2), fov=50, roll=2), [1.5, 1.1, -0.2], [1.5, 1.15, -0.2],
  {'tipo': 'livre', 'x': 1.5, 'z': -0.2, 'd': {'armL': 100, 'bendL': 130, 'handL': 'open', 'armR': 14, 'bendR': 20}, 'kf': {'armL': [[0, 40], [0.5, 100], [1.2, 70], [2.0, 108]]}, 'lean': 8, 'boca': 'voz', 'bocaMax': 0.55},
  {'expr': 'smug', 'olhar': [0.6, 0.0]}, ease='inOut', exp=1.8, shake=(0.05, 0.12), sfx=['whoosh', 'ambiente_cafe', 'xicara', 'contador_desce'], cena=CAF, hora='entardecer')
S('s10_cafe_nome', 22.1, 24.3, 'CAFÉ — push-in firme: "gente que nem lembra do meu nome" — o sorriso some, o Polo percebe o que fez; vapor passando na frente do fundo',
  cam([-0.4, 1.3, 2.3], fov=52, roll=-2), cam([0.7, 1.35, 1.2], fov=40, roll=2), [1.5, 1.35, -0.2], [1.5, 1.4, -0.2],
  {'tipo': 'livre', 'x': 1.5, 'z': -0.2, 'd': {'armL': 10, 'bendL': 16, 'armR': 10, 'bendR': 16}, 'lean': 5, 'boca': 'voz', 'bocaMax': 0.25},
  {'expr': 'sad', 'olhar': [-0.2, 0.1]}, ease='in', exp=1.7, shake=(0.05, 0.12), sfx=['whoosh', 'ambiente_cafe', 'impacto_grave'], cena=CAF, hora='entardecer')

# ================================================================== 4. A LIGAÇÃO E A TRAVA — apartamento (noite) 24,3–40,9
S('s11_chegada', 24.3, 26.5, 'À NOITE no apartamento — dolly baixo lateral: Polo chega cansado e entra na sala; só a luz do abajur e a lua pela janela',
  cam([-2.4, 0.55, 2.7], fov=60, roll=-2), cam([-0.4, 0.65, 2.3], fov=54, roll=2), [0.0, 1.0, 0.0], [0.3, 1.0, 0.0],
  {'tipo': 'correr', 'corre': False, 'vista': 'lado', 'x0': -1.9, 'z0': 0.3, 'x1': 0.5, 'z1': 0.2, 'passo': 1.2, 'inclina': 5, 'sentido': 1, 'ease': 'inOut'}, {'expr': 'neutral'},
  ease='inOut', exp=1.8, shake=(0.05, 0.12), sfx=['whoosh', 'porta_fecha', 'passos', 'ambiente_noite'], cena=APT, hora='noite', vinheta=0.2, segue=True)
S('s12_celular_toca', 26.5, 28.5, 'O CELULAR TOCA — macro baixo na mesinha: o celular vibra ao lado do abajur (shake curto de 4 quadros no toque); o Polo, desfocado ao fundo, se vira',
  cam([2.1, 1.05, 0.5], fov=48, roll=-3), cam([1.7, 0.95, 0.1], fov=44, roll=2), [-0.2, 0.95, -2.3], [-0.1, 1.05, -2.3],
  {'tipo': 'livre', 'x': -0.45, 'z': -2.0, 'd': {'armL': 10, 'bendL': 16, 'armR': 10, 'bendR': 16}, 'lean': 4}, {'expr': 'worried', 'olhar': [0.9, 0.0]},
  ease='in', exp=1.6, shake={'frames': 4, 'amp': 0.03, 'roll': 1.2, 'em': 0.22}, sfx=['celular_toca', 'celular_vibra', 'impacto', 'ambiente_noite'], cena=APT, hora='noite',
  props={'celular': {'smartphone': True, 'modo': 'mesa', 'x': 0.12, 'y': 0.575, 'z': -2.58, 'rot': 0.6}})
S('s13_atende', 28.5, 30.9, 'Polo ATENDE preocupado — plano médio na altura dos olhos, celular na orelha, sobrancelhas tortas; push-in',
  cam([1.1, 1.38, 2.0], fov=52, roll=-2), cam([0.55, 1.42, 1.4], fov=42, roll=2), [0.2, 1.45, 0.2], [0.2, 1.5, 0.2],
  {'tipo': 'livre', 'x': 0.2, 'z': 0.2, 'd': {'armR': 150, 'bendR': 150, 'handR': 'fist', 'armL': 14, 'bendL': 20}, 'lean': 5, 'boca': 'voz', 'bocaMax': 0.2},
  {'expr': 'worried', 'olhar': [0.2, -0.1]}, ease='inOut', exp=1.8, shake=(0.04, 0.12), sfx=['whoosh', 'celular_atende', 'ambiente_noite'], cena=APT, hora='noite',
  props={'celular': {'smartphone': True, 'modo': 'mao', 'lado': 1, 't0': 0.0, 'dx': 0.04, 'dy': 0.03}}, handheld={'amp': 0.005, 'fim': 0.012}, vinheta=0.25)
S('s14_ninguem', 30.9, 33.4, 'CONTRA-PLONGÉE com órbita: "ninguém se importava com ele" — Polo cabisbaixo, a mão do celular treme; handheld crescendo',
  cam(orb=(34, 2.3, 0.72), fov=60, roll=3), cam(orb=(8, 1.7, 0.95), fov=50, roll=-2), [0.2, 1.4, 0.2], [0.2, 1.45, 0.2],
  {'tipo': 'livre', 'x': 0.2, 'z': 0.2, 'd': {'armR': 148, 'bendR': 150, 'handR': 'fist', 'armL': 10, 'bendL': 16}, 'osc': {'armR': [2, 4.0, 0]}, 'lean': 9, 'boca': 'voz', 'bocaMax': 0.15},
  {'expr': 'sad', 'olhar': [0.2, 0.5]}, ease='inOut', exp=1.8, shake=(0.04, 0.12), sfx=['whoosh', 'ambiente_noite', 'coracao'], cena=APT, hora='noite',
  props={'celular': {'smartphone': True, 'modo': 'mao', 'lado': 1, 't0': -0.3, 'dx': 0.04, 'dy': 0.03}}, handheld={'amp': 0.008, 'fim': 0.02}, vinheta=0.3)
S('s15_explicar', 33.4, 35.6, 'TENTA EXPLICAR — push-in lateral: Polo abre a mão livre, gesticula procurando as palavras; contador pulsa em vermelho (3)',
  cam([-1.5, 1.35, 2.2], fov=54, roll=-2), cam([-0.4, 1.4, 1.45], fov=44, roll=2), [0.2, 1.45, 0.2], [0.2, 1.5, 0.2],
  {'tipo': 'livre', 'x': 0.2, 'z': 0.2, 'd': {'armR': 148, 'bendR': 150, 'handR': 'fist', 'handL': 'open', 'bendL': 70}, 'kf': {'armL': [[0, 30], [0.5, 80], [1.0, 50], [1.6, 86]]}, 'lean': 6, 'boca': 'voz', 'bocaMax': 0.35},
  {'expr': 'worried', 'olhar': [-0.3, 0.05]}, ease='inOut', exp=1.8, shake=(0.04, 0.12), sfx=['whoosh', 'ambiente_noite'], cena=APT, hora='noite',
  props={'celular': {'smartphone': True, 'modo': 'mao', 'lado': 1, 't0': -0.3, 'dx': 0.04, 'dy': 0.03}}, vinheta=0.3)
S('s16_conselho', 35.6, 37.8, 'TENTA DAR UM CONSELHO — dedo em riste que murcha; câmera baixa fazendo push-in diagonal',
  cam([0.9, 0.7, 2.1], fov=58, roll=3), cam([0.5, 0.95, 1.4], fov=46, roll=-2), [0.2, 1.4, 0.2], [0.2, 1.45, 0.2],
  {'tipo': 'livre', 'x': 0.2, 'z': 0.2, 'd': {'armR': 148, 'bendR': 150, 'handR': 'fist', 'handL': 'point', 'bendL': 40}, 'kf': {'armL': [[0, 20], [0.5, 110], [1.1, 112], [1.7, 40]]}, 'lean': 4, 'boca': 'voz', 'bocaMax': 0.3},
  {'expr': 'worried', 'olhar': [0, 0.0]}, ease='inOut', exp=1.8, shake=(0.04, 0.12), sfx=['whoosh', 'ambiente_noite', 'batida'], cena=APT, hora='noite',
  props={'celular': {'smartphone': True, 'modo': 'mao', 'lado': 1, 't0': -0.3, 'dx': 0.04, 'dy': 0.03}}, vinheta=0.3)
S('s17_trava', 37.8, 40.9, 'A TRAVA — MACRO no rosto, zoom LENTO e vinheta fechando: o contador pisca em vermelho (3); corte seco de som ~0,4 s (39,3–39,7) antes do "três"; boca tenta abrir e não sai',
  cam([0.45, 1.46, 2.0], fov=60, roll=0), cam([0.25, 1.44, 1.6], fov=51, roll=0),   # cartão plano: abrir o fov = afastar sem sair do cômodo
   [0.2, 1.48, 0.2], [0.2, 1.64, 0.2],
  {'macro': True, 'tipo': 'reacao', 'x': 0.2, 'z': 0.2}, {'expr': 'surprised', 'suor': True},
  ease='in', exp=1.4, shake=(0.02, 0.1), sfx=['contador_pisca', 'corte_seco_som:39.3:0.4', 'impacto_grave', 'ambiente_noite'], cena=APT, hora='noite',
  vinheta={'forca': 0.62, 'raio': 0.22, 'entra': 0.4}, handheld={'amp': 0.003, 'fim': 0.006})

# ================================================================== 5. PAYOFF E CORRIDA
S('s18_respirar', 40.9, 43.2, 'RESPIRA FUNDO — close firme na altura dos olhos: peito sobe, o olhar sobe até o contador (3) no topo; push-in lento',
  cam([0.7, 1.45, 1.7], fov=44, roll=-2), cam([0.35, 1.5, 1.3], fov=38, roll=1.5), [0.2, 1.52, 0.2], [0.2, 1.55, 0.2],
  {'tipo': 'livre', 'x': 0.2, 'z': 0.2, 'd': {'armR': 10, 'bendR': 16, 'armL': 10, 'bendL': 16}, 'kf': {'armR': [[0, 8], [1.0, 18], [2.2, 8]], 'armL': [[0, 8], [1.0, 18], [2.2, 8]]}, 'lean': -2, 'boca': 'voz', 'bocaMax': 0.2},
  {'expr': 'neutral', 'olhar': [0.0, 0.7]}, ease='inOut', exp=1.8, shake=(0.03, 0.12), sfx=['respiracao', 'ambiente_noite', 'whoosh'], cena=APT, hora='noite', vinheta=0.3)
S('s19_usei_tudo', 43.2, 46.0, 'DECIDE — câmera baixa em contra-plongée, push-in firme: o olhar volta para a câmera, queixo firme ("usei tudo que eu ainda tinha")',
  cam([-0.9, 0.7, 1.9], fov=56, roll=3), cam([0.0, 0.95, 1.25], fov=44, roll=-1.5), [0.2, 1.45, 0.2], [0.2, 1.5, 0.2],
  {'tipo': 'livre', 'x': 0.2, 'z': 0.2, 'd': {'armR': 10, 'bendR': 16, 'armL': 10, 'bendL': 16, 'handL': 'fist', 'handR': 'fist'}, 'kf': {'armL': [[0, 10], [1.2, 40]], 'bendL': [[0, 16], [1.2, 60]]}, 'lean': 3, 'boca': 'voz', 'bocaMax': 0.2},
  {'expr': 'angry', 'olhar': [0, -0.05]}, ease='in', exp=1.7, shake=(0.04, 0.12), sfx=['whoosh', 'ambiente_noite', 'subida_tensa'], cena=APT, hora='noite', vinheta=0.3)
S('s20_to_indo_ai', 46.0, 47.85, 'TÔ INDO AÍ — CLOSE FIRME de frente, olho no olho: três palavras, o contador cai 3 → 2 → 1 → 0 a cada palavra (tick); push-in curto',
  cam([0.6, 1.48, 1.9], fov=38, roll=-1), cam([0.25, 1.48, 1.5], fov=33, roll=0), [0.2, 1.5, 0.2], [0.2, 1.5, 0.2],
  {'tipo': 'livre', 'x': 0.2, 'z': 0.2, 'd': {'armR': 10, 'bendR': 16, 'armL': 10, 'bendL': 16}, 'lean': 2, 'boca': 'voz', 'bocaMax': 0.45},
  {'expr': 'angry', 'olhar': [0, -0.02]}, ease='in', exp=1.5, shake=(0.03, 0.1), sfx=['contador_tick', 'contador_tick', 'contador_tick', 'impacto'], cena=APT, hora='noite', vinheta=0.3)
S('s21_rua_ritmo', 47.85, 49.5, 'CORTE para a RUA (noite, luz fria): Polo pega o ritmo — arranca de lado, câmera baixa à frente; "o contador zerou" (apaga aos 48,52 com som seco)',
  cam([-6.4, 0.8, 1.4], fov=58, roll=-2), cam([-4.9, 0.85, 1.2], fov=50, roll=2), [0.3, 1.15, 0.0], [0.5, 1.15, 0.0],
  {'tipo': 'correr', 'corre': False, 'vista': 'lado', 'x0': -5.2, 'z0': -1.0, 'x1': -2.7, 'z1': -1.0, 'passo': 1.5, 'sentido': 1, 'inclina': 8, 'ease': 'inOut'}, {'expr': 'neutral'},
  ease='inOut', exp=1.8, shake=(0.06, 0.12), sfx=['whoosh', 'contador_apaga', 'ambiente_rua_noite', 'passos'], cena=RUA, hora='noite', vinheta=0.2, segue=True)
S('s22_corrida', 49.5, 52.5, 'SAI CORRENDO — dolly lateral na altura do Polo, corre de lado a toda; luz fria do poste e reflexo no asfalto; "saí correndo pra rua"',
  cam([-3.4, 1.0, 1.6], fov=56, roll=-2), cam([5.6, 1.05, 1.5], fov=52, roll=2), [0.5, 0.95, 0.0], [0.5, 0.95, 0.0],
  {'tipo': 'correr', 'corre': True, 'vista': 'lado', 'x0': -2.7, 'z0': -1.0, 'x1': 6.3, 'z1': -1.0, 'passo': 2.0, 'sentido': 1, 'inclina': 12, 'ease': 'lin'}, {'expr': 'neutral'},
  ease='lin', exp=1.0, segue=True, shake=(0.04, 0.1), sfx=['whoosh', 'passos_correndo', 'vento', 'ambiente_rua_noite'], cena=RUA, hora='noite', handheld={'amp': 0.006, 'fim': 0.012})

# ================================================================== 6. ENCERRAMENTO — rua (noite)
S('s23_final_calmo', 52.5, 55.0, 'ENCERRAMENTO — close calmo e firme, do peito para cima, centralizado; a pergunta fica no topo, acima do chapéu: "PRA QUEM VOCÊ MANDARIA?"',
  cam([0.85, 1.28, -0.2], fov=38, roll=-1), cam([0.85, 1.27, -0.5], fov=35, roll=0.6), [0.8, 1.62, -3.0], [0.8, 1.62, -3.0],
  {'tipo': 'calmo', 'x': 0.8, 'z': -3.0, 'boca': 'voz'}, {'expr': 'neutral'},
  ease='out', exp=1.5, shake=(0.02, 0.1), sfx=['whoosh', 'ambiente_rua_noite', 'respiracao'], cena=RUA, hora='noite', vinheta=0.2)
S('s24_final_pergunta', 55.0, DUR, 'Último plano: push-in muito lento no mesmo enquadramento; Polo calmo olhando para a câmera (a pergunta segue no topo)',
  cam([0.85, 1.27, -0.5], fov=35, roll=0.6), cam([0.82, 1.28, -0.9], fov=32, roll=-0.4), [0.8, 1.62, -3.0], [0.8, 1.7, -3.0],
  {'tipo': 'calmo', 'x': 0.8, 'z': -3.0, 'boca': 'voz'}, {'expr': 'neutral'},
  ease='inOut', exp=1.6, shake=(0.01, 0.1), sfx=['ambiente_rua_noite', 'whoosh_loop'], cena=RUA, hora='noite', vinheta=0.2)

cfg = {'nome': 'O Contador de Palavras',
  'premissa': 'Polo quer voltar pra casa. Aqui "casa" é o vínculo com o irmão (a família). AFASTA: gastar as 100 palavras do dia com desconhecidos (s03–s10) e a trava no 3 (s17). APROXIMA: usar as últimas 3 palavras no irmão — "Tô indo aí" (s20) — e correr até ele (s21–s22).',
  'cena': 'apartamento', 'timeOfDay': 'noite', 'fps': 30, 'duracao': DUR, 'unidades': 'metros; 1 u = 1 m; Polo mede 1,75 m',
  'audio': 'ep6_contador/input/voiceover_original.wav (somente leitura) — 57,42 s, 24 kHz mono; 1723 quadros a 30 fps', 'fala': FALA,
  'cinema': {'fluidez': True, 'tinta': 'auto', 'ambiente': 'auto', 'visual': 'v3'},
  'shots': shots}
json.dump(cfg, open('motor3d/shots/contador.json', 'w'), ensure_ascii=False, indent=1)
print(len(shots), 'shots;', 'maior plano', round(max(s['t1'] - s['t0'] for s in shots), 2), 's; fim', shots[-1]['t1'])
LIM = {'apartamento': ([-3.3, 3.3], [0.08, 2.65], [-2.7, 3.4]), 'rua': ([-30, 30], [0.1, 12], [-4.6, 14]), 'mercado': ([-5.5, 5.5], [0.08, 3.6], [-7, 5.4]), 'cafe': ([-3.7, 3.7], [0.08, 3.0], [-2.9, 3.3])}   # = meta.limites de motor3d/cenas/*.js
import math
fora = []
for sh in shots:
    cn = sh.get('cena', cfg['cena']); L = LIM[cn]
    for k in ('cameraStart', 'cameraEnd'):
        c = sh[k]
        if 'pos' in c: p_ = c['pos']
        else:
            la = sh['lookAt']['start' if k == 'cameraStart' else 'end']; az = math.radians(c['orbita']['az']); p_ = [la[0] + c['orbita']['dist'] * math.sin(az), c['orbita']['y'], la[2] + c['orbita']['dist'] * math.cos(az)]
        for v, (a_, b_), nome in zip(p_, L, 'xyz'):
            if v < a_ or v > b_: fora.append(f"{sh['id']} {k} {nome}={v:.2f} fora de [{a_}, {b_}] ({cn})")
print('câmera fora de meta.limites:', fora if fora else 'nenhuma')
for a, b in zip(shots, shots[1:]): assert abs(a['t1'] - b['t0']) < 1e-9, (a['id'], b['id'])
