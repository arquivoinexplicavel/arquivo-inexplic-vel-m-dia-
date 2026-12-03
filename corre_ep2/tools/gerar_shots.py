#!/usr/bin/env python3
"""Gera motor3d/shots/corre_ep2.json — "O Corre do Polo", Ep. 2 "A Humilhação no Café" (102,40 s com 0,52 s de silêncio final, 3072 quadros a 30 fps).
O JSON manda em tudo (câmera, pose, face, adereços, sfx, hud). Este script só guarda as contas (tempos presos às palavras do áudio) num lugar só.
Uso (da raiz do repositório): python3 corre_ep2/tools/gerar_shots.py

Tempos medidos na narração (faster-whisper small, word_timestamps; corre_ep2/work/words.json):
  R$65 1,02 | três dias 2,54 | Seu Agenor 4,94 | humilhar 7,28 | No dia anterior 9,48 | metrô 12,24 | R$17 13,1 | faltavam R$535 14,9-16,1 | Então acordei 17,56
  aceitei qualquer bico 19,8 | Consegui 22,18 | servindo mesa 24,52 | Pagava R$60 26,42 | Não resolvia 28,46 | já me deixava 29,92 | O problema 32,44
  a porta do café abriu 34,96-35,72 | E quem entrou 36,50 | Ele sentou 39,38 | me viu de avental 40,94 | sorriso 42,12 | Chamou alto 45,08 | Olha só 47,56
  Traz um expresso 50,0 | que você não tem 51,92 | As mesas 54,56 | Meu sangue ferveu 56,76-57,9 | Eu apertei 58,32 | Se eu jogasse 61,96 | perdia a diária 63,98
  perdia o bico 65,1 | Respirei fundo 68,02 | coloquei a xícara 69,68 | Olhei 73,22 | o seu café está servido 75,82 | E o seu dinheiro 78,04 | sexta 79,92
  Ele riu 81,32 | jogou 82,62 | no chão 84,0 | Fica com o troco 86,14 | Eu não peguei 87,94 | só virei as costas 89,58 | terminei o turno 90,88 | R$125 92,34-93,58
  E uma ideia 94,32 | Porque na hora 97,04 | eu vi 99,16 | dentro de um carro preto 100,54-101,58 | fim da voz 101,88; card final 101,60-102,40
"""
import json
DUR = 102.40       # 101,88 s de voz + 0,52 s de silêncio no fim (a palavra "preto" termina em 101,58 s); 102,40 s = 3072 quadros exatos
FALA = json.load(open('corre_ep2/work/fala.json'))
shots = []

def cam(pos=None, orb=None, fov=55, roll=0):
    d = {'fov': fov, 'roll': roll}
    if pos is not None: d['pos'] = pos
    if orb is not None: d['orbita'] = {'az': orb[0], 'dist': orb[1], 'y': orb[2]}
    return d

def S(id, t0, t1, desc, c0, c1, la0, la1, pose, face=None, ease='inOut', exp=1.8, sfx=(), cena=None, hora=None, hud=True, plano='medio', **extra):
    s = {'id': id, 't0': t0, 't1': t1, 'descricao': desc, 'plano': plano, 'hud': hud}
    if cena: s['cena'] = cena
    if hora: s['timeOfDay'] = hora
    s['cameraStart'] = c0; s['cameraEnd'] = c1; s['lookAt'] = {'start': la0, 'end': la1}
    s['pose'] = pose
    if face: s['face'] = face
    s['ease'] = ease; s['easeExp'] = exp; s['sfx'] = list(sfx)
    s.update(extra); shots.append(s)

# ------------------------------------------------------------------ elenco / marcações no café (1 u = 1 m)
MESA = (0.3, 0.9)                     # mesa do meio (adereço props.corre.mesa), sob o pendente central
AG_SENTA = {'x': 0.3, 'z': 0.3, 'd': {'sit': 1, 'sitH': 140, 'armL': 14, 'bendL': 40, 'armR': 22, 'bendR': 60, 'handR': 'open'}}
POLO_X, POLO_Z = 1.0, 1.42            # Polo de pé ao lado da mesa (lado da porta), servindo
def polo_bandeja(**kw):
    p = {'tipo': 'livre', 'x': POLO_X, 'z': POLO_Z, 'd': {'gestoR': 'bandeja', 'gestoK': 1, 'armL': 10, 'bendL': 16}, 'lean': 3}
    p.update(kw); return p
FIG = [  # clientes sentados nas outras mesas (o café "mais cheio da rua")
    {'cast': 'gelo0', 'x': -1.87, 'z': 0.77, 'd': {'sit': 1, 'sitH': 140, 'face': 0.4, 'expr': 'neutral', 'armL': 30, 'bendL': 90, 'armR': 20, 'bendR': 60}},
    {'cast': 'gelo3', 'x': 1.56, 'z': -0.16, 'd': {'sit': 1, 'sitH': 140, 'face': -0.3, 'expr': 'neutral', 'armL': 20, 'bendL': 60, 'armR': 34, 'bendR': 100}},
    {'cast': 'gelo4', 'x': 2.38, 'z': 1.28, 'd': {'sit': 1, 'sitH': 140, 'face': -0.5, 'expr': 'neutral', 'armL': 22, 'bendL': 70, 'armR': 22, 'bendR': 70}},
    {'cast': 'gelo6', 'x': -3.26, 'z': 0.9, 'd': {'sit': 1, 'sitH': 140, 'face': 0.5, 'expr': 'neutral', 'armL': 26, 'bendL': 80, 'armR': 18, 'bendR': 50}},
]
def figs(expr='neutral', tremor=0.0):
    out = []
    for f in FIG:
        g = json.loads(json.dumps(f)); g['d']['expr'] = expr; g['tremor'] = tremor
        if expr == 'laugh': g['d'].update({'armR': 60, 'bendR': 120, 'handR': 'open'})
        out.append(g)
    return out
CAFE = dict(cena='cafe', hora='dia')
PC = lambda **c: {'corre': c}

# ================================================================== A. ABERTURA A FRIO no café (0,00–8,95): o gancho é a humilhação
S('s01_close_polo', 0.0, 1.10, 'GANCHO 0:00 — MACRO no rosto do Polo, sobrancelhas franzidas e dentes cerrados (angry do Rig 2), bandeja fora de quadro; PUSH-IN agressivo + câmera na mão',
  cam([1.75, 1.4, 2.85], fov=46, roll=-5), cam([1.45, 1.44, 2.45], fov=38, roll=3), [POLO_X, 1.42, POLO_Z], [POLO_X, 1.45, POLO_Z],
  polo_bandeja(macro=True), {'expr': 'angry', 'olhar': [-0.5, 0.0]}, ease='in', exp=1.6, sfx=['impacto', 'ambiente_cafe'], hud=False, plano='close',
  handheld={'amp': 0.012, 'fim': 0.02}, shake={'frames': 5, 'amp': 0.02, 'em': 0.0}, props=PC(mesa=True, bandeja={'treme': 0.6}), agenor=dict(AG_SENTA, expr='smug'), figurantes=figs(), **CAFE)
S('s02_cafe_cheio', 1.10, 3.95, 'PLONGÉE ALTA descendo (crane) na diagonal: café cheio, Seu Agenor sentado na mesa do meio, Polo de pé com a bandeja. PLACAR entra (easeOutBack) em "65" e pulsa em "três dias"',
  cam([-2.9, 2.85, 3.1], fov=60, roll=-3), cam([-1.6, 2.05, 2.75], fov=54, roll=2), [0.5, 0.7, 0.9], [0.6, 0.9, 0.95],
  polo_bandeja(), {'expr': 'worried', 'olhar': [-0.4, 0.1]}, sfx=['whoosh', 'ambiente_cafe', 'xicaras'], plano='aberto',
  props=PC(mesa=True, bandeja={}), agenor=dict(AG_SENTA, expr='smug'), figurantes=figs(), **CAFE)
S('s03_agenor_contra', 3.95, 5.75, 'CONTRA-PLONGÉE no Seu Agenor sentado, sorrisinho de canto (smug): câmera na altura do tampo subindo, push-in — "E o Seu Agenor..."',
  cam([1.25, 0.5, 0.7], fov=52, roll=4), cam([1.0, 0.68, 0.55], fov=44, roll=-2), [0.3, 1.05, 0.3], [0.3, 1.12, 0.3],
  polo_bandeja(), {'expr': 'worried'}, ease='out', exp=1.6, sfx=['whoosh', 'grave'], hud=False, plano='close',
  props=PC(mesa=True, bandeja={}), agenor=dict(AG_SENTA, expr='smug', olhar=[0.5, 0.0]), figurantes=figs(), **CAFE)
S('s04_whip_clientes', 5.75, 7.25, 'WHIP-PAN dos clientes para o Polo: "o café mais cheio da rua" — as mesas cheias passam num borrão e param no Polo de bandeja',
  cam([-0.4, 1.35, 2.9], fov=58, roll=-2), cam([-0.1, 1.3, 2.7], fov=56, roll=2), [-2.4, 1.0, 0.8], [POLO_X, 1.2, POLO_Z],
  polo_bandeja(), {'expr': 'worried', 'olhar': [-0.3, 0.1]}, sfx=['whip', 'ambiente_cafe'], plano='aberto',
  whip_pan={'em': 0.55, 'frames': 7, 'blur': True}, props=PC(mesa=True, bandeja={}), agenor=dict(AG_SENTA, expr='smug'), figurantes=figs(), **CAFE)
S('s05_ots_agenor', 7.25, 8.95, 'OVER-THE-SHOULDER por cima do ombro do Seu Agenor (de costas, sentado, desfocado no 1º plano): o Polo de frente, encurralado — "pra me humilhar na frente de todo mundo"',
  cam([-0.1, 1.5, -1.3], fov=50, roll=-3), cam([0.05, 1.47, -1.0], fov=44, roll=2), [POLO_X, 1.3, POLO_Z], [POLO_X, 1.35, POLO_Z],
  polo_bandeja(), {'expr': 'worried', 'olhar': [-0.4, 0.05]}, sfx=['whoosh', 'batida'],
  props=PC(mesa=True, bandeja={}), agenor=dict(AG_SENTA, costas=True), figurantes=figs(), **CAFE)

# ================================================================== B. FLASHBACK — rua ao entardecer (8,95–17,45): a madrugada vendendo café
RUA_E = dict(cena='rua', hora='entardecer')
S('s06_rua_madrugada', 8.95, 11.55, 'FLASHBACK (rua, entardecer) — DOLLY BAIXO lateral acompanhando o Polo cansado, copinho de café na mão: "No dia anterior, eu tinha virado a madrugada"',
  cam([-1.9, 0.5, 1.2], fov=56, roll=-2), cam([0.4, 0.58, 1.2], fov=56, roll=2), [-0.9, 0.9, -2.2], [1.0, 0.95, -2.2],
  {'tipo': 'correr', 'corre': False, 'vista': 'lado', 'x0': -1.0, 'x1': 1.1, 'z0': -2.2, 'z1': -2.2, 'passo': 1.2, 'inclina': 6}, {'expr': 'neutral'}, ease='lin', exp=1.0,
  sfx=['whoosh', 'passos', 'vento'], hud=False, plano='medio', **RUA_E)
S('s07_copo_macro', 11.55, 13.95, 'INSERT — MACRO no copinho de café fumegando na mão do Polo (vendendo café no metrô); push-in até o vapor',
  cam([1.6, 1.1, -0.85], fov=44, roll=4), cam([1.35, 1.02, -1.3], fov=36, roll=-2), [0.85, 0.92, -2.1], [0.85, 0.95, -2.1],
  {'tipo': 'livre', 'x': 0.4, 'z': -2.2, 'd': {'armL': 10, 'bendL': 16, 'armR': 60, 'bendR': 70, 'handR': 'fist'}, 'lean': 4}, {'expr': 'neutral'}, ease='in', exp=1.5,
  sfx=['whoosh', 'vapor'], hud=False, plano='insert', props={'copo': {'lado': 1, 'esc': 1.6}}, **RUA_E)
S('s08_plongee_faltam', 13.95, 15.45, 'PLONGÉE ALTA (guindaste subindo): o Polo para no meio da calçada, pequeno — "Mas ainda faltavam..."',
  cam([0.9, 2.2, -0.6], fov=56, roll=3), cam([1.4, 3.3, 0.1], fov=60, roll=-2), [0.4, 0.8, -2.2], [0.4, 0.6, -2.2],
  {'tipo': 'livre', 'x': 0.4, 'z': -2.2, 'd': {'armL': 12, 'bendL': 18, 'armR': 12, 'bendR': 18}, 'lean': 6}, {'expr': 'worried', 'olhar': [0, 0.5]}, ease='out', exp=1.6,
  sfx=['whoosh', 'grave'], hud=False, plano='aberto', **RUA_E)
S('s09_notas17', 15.45, 17.45, 'INSERT — MACRO nas notas de R$ 17 (10 + 5 + 2) na mão do Polo: "R$ 535 pro aluguel" — push-in com roll',
  cam([1.35, 1.12, -1.0], fov=44, roll=-4), cam([1.15, 1.05, -1.4], fov=36, roll=3), [0.78, 0.98, -2.1], [0.78, 0.98, -2.1],
  {'tipo': 'livre', 'x': 0.4, 'z': -2.2, 'd': {'armL': 10, 'bendL': 16, 'armR': 66, 'bendR': 100, 'handR': 'fist'}, 'lean': 6}, {'expr': 'sad', 'olhar': [0.2, 0.7]}, ease='in', exp=1.5,
  sfx=['whoosh', 'papel'], hud=False, plano='insert', props={'notas': {'total': 17, 'lado': 1, 'esc': 1.05, 'dy': 0.03, 'abre': 0.4, 'leque': 0.36}}, **RUA_E)

# ================================================================== C. MANHÃ — rua de dia (17,45–22,10): re-hook de luz (entardecer → dia)
RUA_D = dict(cena='rua', hora='dia')
S('s10_rua_corre', 17.45, 19.65, 'RE-HOOK DE LUZ (dia) — DOLLY BAIXO RECUANDO: o Polo vem correndo para a câmera, 5 da manhã ("Então, acordei às 5 da manhã")',
  cam([0.3, 0.35, 1.2], fov=60, roll=-3), cam([0.35, 0.5, 2.6], fov=56, roll=2), [0.3, 0.9, -2.0], [0.3, 1.0, 0.4],
  {'tipo': 'correr', 'corre': True, 'vista': 'frente', 'x0': 0.3, 'x1': 0.3, 'z0': -5.0, 'z1': -0.4, 'passo': 2.2, 'ease': 'out'}, {'expr': 'worried'}, ease='out', exp=1.5,
  sfx=['whoosh', 'passos_corrida', 'cidade_manha'], plano='medio', **RUA_D)
S('s11_rua_orbita', 19.65, 22.10, 'ÓRBITA de 30° em volta do Polo andando decidido de lado — "aceitei qualquer bico que apareceu"',
  cam(orb=(40, 3.0, 1.0), fov=54, roll=-2), cam(orb=(70, 2.6, 1.15), fov=50, roll=2), [0.0, 1.0, -2.2], [0.0, 1.05, -2.2],
  {'tipo': 'andar', 'x0': -0.9, 'x1': 0.8, 'z': -2.2, 'passo': 0.8, 'ease': 'inOut'}, {'expr': 'neutral'}, sfx=['whoosh', 'passos'], plano='medio',
  lookAt_segue=True, **RUA_D)
shots[-1]['lookAt']['segue'] = 'polo'; shots[-1]['lookAt']['start'] = [0, 1.0, 0]; shots[-1]['lookAt']['end'] = [0, 1.05, 0]; del shots[-1]['lookAt_segue']

# ================================================================== D. O BICO NO CAFÉ (22,10–32,40)
S('s12_xicaras_balcao', 22.10, 24.40, 'INSERT — MACRO PLONGÉE nas xícaras fumegando no balcão de mármore ("lavando xícara"); push-in descendo',
  cam([1.25, 1.8, -1.25], fov=44, roll=-3), cam([1.5, 1.5, -1.6], fov=38, roll=2), [1.75, 1.04, -2.6], [1.72, 1.05, -2.62],
  {'tipo': 'livre', 'x': 1.5, 'z': -1.7, 'vista': 'costas'}, {'expr': 'neutral'}, ease='in', exp=1.5, sfx=['whoosh', 'xicaras', 'agua'], hud=False, plano='insert',
  semPolo=True, props=PC(xicaras=[[1.55, 1.03, -2.55], [1.78, 1.03, -2.7], [1.98, 1.03, -2.5], [2.2, 1.03, -2.66]]), **CAFE)
S('s13_servindo', 24.40, 26.35, 'DOLLY LATERAL BAIXO: o Polo de avental de serviço levando a bandeja até a mesa do cliente ("servindo mesa no café da esquina")',
  cam([0.6, 0.75, 1.9], fov=56, roll=-2), cam([1.6, 0.85, 2.0], fov=54, roll=2), [2.0, 1.0, 0.3], [2.4, 1.05, 0.3],
  polo_bandeja(x=2.35, z=0.45, lean=6), {'expr': 'neutral', 'olhar': [-0.4, 0.2]}, sfx=['whoosh', 'xicaras', 'ambiente_cafe'], plano='medio',
  props=PC(bandeja={}), figurantes=figs(), **CAFE)
S('s14_diaria', 26.35, 28.35, 'INSERT — PLONGÉE nas notas da diária (R$ 50 + R$ 10 = R$ 60) pousadas no balcão; elas entram com pop e a câmera desce em espiral',
  cam([1.45, 1.85, -1.6], fov=42, roll=6), cam([1.7, 1.5, -1.9], fov=36, roll=-3), [1.8, 1.03, -2.62], [1.82, 1.03, -2.62],
  {'tipo': 'livre', 'x': 1.0, 'z': -1.4}, {'expr': 'neutral'}, ease='inOut', exp=1.6, sfx=['whoosh', 'papel', 'moedas'], hud=False, plano='insert', semPolo=True,
  props=PC(notasBalcao={'valores': [50, 10], 'x': 1.72, 'y': 1.031, 'z': -2.66, 'rot': 0.3, 't0': 0.15}), **CAFE)
S('s15_close_lateral', 28.35, 30.45, 'CLOSE LATERAL 3/4 no Polo de bandeja, contido ("Não resolvia tudo...") — push-in com leve órbita',
  cam([2.45, 1.45, 2.6], fov=44, roll=3), cam([2.1, 1.45, 2.35], fov=38, roll=-2), [POLO_X, 1.42, POLO_Z], [POLO_X, 1.44, POLO_Z],
  polo_bandeja(macro=True), {'expr': 'neutral', 'olhar': [-0.6, 0.15]}, sfx=['whoosh', 'ambiente_cafe'], hud=False, plano='close',
  props=PC(mesa=True, bandeja={}), figurantes=figs(), **CAFE)
S('s16_crane_perto', 30.45, 32.40, 'PLANO ABERTO — GUINDASTE SUBINDO sobre o salão: o Polo pequeno entre as mesas ("mas já me deixava mais perto")',
  cam([-0.2, 1.6, 3.1], fov=56, roll=-2), cam([-1.2, 2.85, 3.2], fov=64, roll=2), [0.8, 1.0, 0.8], [0.6, 0.6, 0.2],
  polo_bandeja(), {'expr': 'neutral'}, ease='out', exp=1.6, sfx=['whoosh', 'ambiente_cafe'], plano='aberto',
  props=PC(mesa=True, bandeja={}), figurantes=figs(), **CAFE)

# ================================================================== E. ENTRADA DO SEU AGENOR (32,40–39,30)
S('s17_espresso', 32.40, 34.85, 'INSERT — MACRO na xícara sob a máquina de espresso, vapor subindo ("O problema é que às 9 da manhã"): push-in lento-firme com roll',
  cam([-2.05, 1.3, -1.6], fov=44, roll=-4), cam([-2.25, 1.2, -1.95], fov=34, roll=3), [-2.35, 1.12, -2.42], [-2.35, 1.13, -2.42],
  {'tipo': 'livre', 'x': 1.0, 'z': -1.4}, {'expr': 'neutral'}, ease='in', exp=1.5, sfx=['whoosh', 'espresso'], hud=False, plano='insert', semPolo=True,
  props=PC(xicaras=[[-2.35, 1.03, -2.42]]), **CAFE)
S('s18_porta_abre', 34.85, 36.45, 'CORTE SECO — INSERT na PORTA DE VIDRO abrindo para dentro (câmera baixa, de dentro): a luz da rua entra e uma silhueta aparece no vão',
  cam([2.7, 0.45, 0.6], fov=58, roll=-4), cam([2.95, 0.55, 0.95], fov=52, roll=3), [4.0, 1.15, 2.45], [4.0, 1.25, 2.45],
  {'tipo': 'livre', 'x': -1.0, 'z': -1.4}, {'expr': 'neutral'}, ease='out', exp=1.6, sfx=['porta_abre', 'sino_porta', 'impacto'], hud=False, plano='insert', semPolo=True,
  shake={'frames': 4, 'amp': 0.012, 'em': 0.35}, props=PC(portaCafe={'de': 0.0, 'para': 1.0, 't0': 0.12, 'dur': 0.55}),
  agenor={'x': 4.9, 'z': 2.45, 'x1': 4.25, 'andaEm': 0.5, 'anda': 1.1, 'expr': 'smug', 'lean': -4, 'braco': 12, 'cotovelo': 18}, **CAFE)
S('s19_agenor_entra', 36.45, 39.30, 'CONTRA-PLONGÉE (câmera no chão olhando para cima): Seu Agenor entra com ar superior, peito estufado e sorrisinho; câmera sobe em diagonal',
  cam([3.0, 0.45, 0.1], fov=58, roll=-3), cam([2.55, 0.5, -0.1], fov=56, roll=1), [4.0, 0.95, 2.45], [3.1, 1.0, 2.2],
  {'tipo': 'livre', 'x': -1.0, 'z': -1.4}, {'expr': 'neutral'}, ease='out', exp=1.5, sfx=['passos_sapato', 'grave'], hud=False, plano='close', semPolo=True,
  props=PC(portaCafe=1.0),
  agenor={'x': 4.15, 'z': 2.45, 'x1': 3.1, 'z1': 2.2, 'anda': 2.2, 'expr': 'smug', 'lean': -5, 'braco': 12, 'cotovelo': 18, 'olhar': [-0.3, 0.1]}, figurantes=figs(), **CAFE)

# ================================================================== F. O SORRISO (39,30–47,45)
S('s20_senta', 39.30, 40.90, 'PLANO ABERTO PLONGÉE (crane descendo): Seu Agenor sentado na mesa do meio; o Polo com a bandeja ao fundo, perto do balcão',
  cam([2.9, 2.8, 3.1], fov=60, roll=3), cam([2.3, 2.2, 2.85], fov=56, roll=-2), [0.4, 0.8, 0.2], [0.5, 0.9, 0.1],
  polo_bandeja(x=-0.6, z=-1.6), {'expr': 'neutral'}, ease='inOut', exp=1.7, sfx=['whoosh', 'cadeira'], plano='aberto',
  props=PC(mesa=True, bandeja={}), agenor=dict(AG_SENTA, expr='smug'), figurantes=figs(), **CAFE)
S('s21_ots_avental', 40.90, 42.70, 'OVER-THE-SHOULDER por cima do ombro do Seu Agenor (de costas): o Polo de frente, pego de surpresa de bandeja na mão ("me viu de avental")',
  cam([-0.2, 1.5, 2.5], fov=46, roll=2), cam([-0.1, 1.48, 2.2], fov=43, roll=-1), [-0.2, 1.2, -1.6], [-0.3, 1.25, -1.6],
  polo_bandeja(x=-0.6, z=-1.6, eventos=[{'t': 0.25, 'tipo': 'susto', 'amp': 0.6}]), {'expr': 'worried', 'olhar': [0.5, 0.0]}, sfx=['whoosh', 'batida'], plano='medio',
  props=PC(mesa=True, bandeja={}), agenor=dict(AG_SENTA, costas=True), figurantes=figs(), **CAFE)
S('s22_sorriso_macro', 42.70, 44.95, 'MACRO no rosto do Seu Agenor: o sorriso de canto de quem adora ver os outros por baixo — push-in agressivo + roll',
  cam([0.8, 1.2, 1.95], fov=44, roll=-4), cam([0.5, 1.18, 1.4], fov=36, roll=3), [0.3, 1.12, 0.3], [0.3, 1.15, 0.3],
  polo_bandeja(x=-0.6, z=-1.6), {'expr': 'worried'}, ease='in', exp=1.6, sfx=['whoosh', 'risinho'], hud=False, plano='close',
  vinheta={'forca': 0.3, 'raio': 0.5, 'entra': 0.3}, props=PC(mesa=True), agenor=dict(AG_SENTA, expr='smug', olhar=[-0.5, 0.0], d=dict(AG_SENTA['d'], headTilt=-6)), **CAFE)
S('s23_chama_alto', 44.95, 47.45, 'ÓRBITA de 30° em volta do Seu Agenor, braço erguido chamando alto; as mesas em volta param e olham ("pro salão inteiro ouvir")',
  cam(orb=(-35, 2.6, 1.35), fov=56, roll=-3), cam(orb=(-5, 2.3, 1.25), fov=52, roll=2), [0.3, 1.0, 0.3], [0.3, 1.05, 0.3],
  polo_bandeja(x=-0.6, z=-1.6), {'expr': 'worried'}, sfx=['whoosh', 'voz_ecoa'], plano='medio',
  props=PC(mesa=True, bandeja={}), agenor=dict(AG_SENTA, expr='angry', rosna=True, d=dict(AG_SENTA['d'], armR=150, bendR=20, handR='open')), figurantes=figs(), **CAFE)

# ================================================================== G. A HUMILHAÇÃO (47,45–56,70)
S('s24_inquilino', 47.45, 49.90, 'CONTRA-PLONGÉE DIAGONAL com os DOIS em quadro: Seu Agenor aponta o Polo e fala ("Olha só, o inquilino virou garçom"); o Polo de bandeja, encolhido',
  cam([-0.95, 0.5, 2.75], fov=60, roll=-5), cam([-0.7, 0.62, 2.45], fov=54, roll=2), [0.6, 1.1, 0.85], [0.65, 1.15, 0.9],
  polo_bandeja(), {'expr': 'worried', 'olhar': [-0.6, 0.1]}, ease='out', exp=1.6, sfx=['whoosh', 'riso_salao'], plano='medio',
  props=PC(mesa=True, bandeja={}), agenor=dict(AG_SENTA, expr='smug', rosna=True, d=dict(AG_SENTA['d'], armR=96, bendR=4, handR='point')), figurantes=figs(), **CAFE)
S('s25_bandeja_macro', 49.90, 51.85, 'INSERT — MACRO na bandeja com a xícara cheia na mão do Polo ("vê se não derruba"): a xícara balança de leve; push-in',
  cam([1.55, 0.95, 2.3], fov=42, roll=4), cam([1.38, 0.88, 1.98], fov=34, roll=-2), [POLO_X + 0.15, 0.62, POLO_Z + 0.1], [POLO_X + 0.15, 0.62, POLO_Z + 0.1],
  polo_bandeja(), {'expr': 'worried'}, ease='in', exp=1.5, sfx=['whoosh', 'xicara_tilinta'], hud=False, plano='insert',
  props=PC(mesa=True, bandeja={'treme': 0.35}), agenor=dict(AG_SENTA, expr='smug'), **CAFE)
S('s26_whip_agenor', 51.85, 54.45, 'WHIP-PAN do Polo para o Seu Agenor rindo ("que você não tem dinheiro pra pagar a xícara"): os dois em quadro na diagonal',
  cam([-1.0, 1.25, 2.4], fov=56, roll=2), cam([-0.8, 1.2, 2.1], fov=52, roll=-3), [POLO_X, 1.3, POLO_Z], [0.3, 1.05, 0.3],
  polo_bandeja(), {'expr': 'worried'}, sfx=['whip', 'riso_salao'], plano='medio', whip_pan={'em': 0.7, 'frames': 7, 'blur': True},
  props=PC(mesa=True, bandeja={}), agenor=dict(AG_SENTA, expr='laugh', rosna=True), figurantes=figs(), **CAFE)
S('s27_mesas_riem', 54.45, 56.70, 'DOLLY LATERAL pelas mesas: os clientes rindo do Polo ("As mesas do lado começaram a rir"); o Polo ao fundo, sozinho com a bandeja',
  cam([-2.95, 1.15, 2.75], fov=56, roll=-2), cam([-1.2, 1.1, 2.6], fov=56, roll=2), [-2.4, 1.0, 0.8], [0.2, 1.0, 0.6],
  polo_bandeja(), {'expr': 'sad', 'olhar': [0, 0.3]}, ease='inOut', exp=1.6, sfx=['riso_salao', 'riso_salao'], plano='aberto',
  props=PC(mesa=True, bandeja={}), agenor=dict(AG_SENTA, expr='laugh', rosna=True), figurantes=figs('laugh', 0.6), **CAFE)

# ================================================================== H. MEU SANGUE FERVEU (56,70–67,90)
S('s28_sangue_ferveu', 56.70, 58.25, 'SILÊNCIO SECO (música corta 0,4 s) — ZOOM RÁPIDO no Polo + VINHETA FECHANDO: troca seca para o rosto de raiva novo (dentes cerrados, sobrancelhas franzidas), corpo comprime',
  cam([2.05, 1.38, 3.35], fov=54, roll=-3), cam([1.6, 1.4, 2.7], fov=38, roll=4), [POLO_X, 1.34, POLO_Z], [POLO_X, 1.34, POLO_Z],
  polo_bandeja(macro=True, eventos=[{'t': 0.15, 'tipo': 'raiva', 'expr': 'angry'}]), {'expr': 'worried'}, ease='in', exp=2.4, sfx=['silencio_seco', 'coracao', 'impacto_grave'], hud=False, plano='close',
  vinheta={'forca': 0.62, 'raio': 0.36, 'entra': 0.45}, shake={'frames': 6, 'amp': 0.018, 'roll': 1.2, 'em': 0.15}, props=PC(mesa=True, bandeja={'treme': 0.5, 'tremeEm': 0.2}),
  tint={'tinta': 'ambar', 'forca': 0.55}, **CAFE)
S('s29_mao_treme', 58.25, 60.95, 'INSERT — MACRO na mão do Polo apertando a bandeja: a bandeja e a xícara TREMEM (câmera na mão crescendo) — "minha mão tremeu"',
  cam([1.62, 0.78, 2.05], fov=40, roll=-4), cam([1.42, 0.72, 1.85], fov=32, roll=3), [POLO_X + 0.14, 0.6, POLO_Z + 0.08], [POLO_X + 0.14, 0.6, POLO_Z + 0.08],
  polo_bandeja(d={'gestoR': 'bandeja', 'gestoK': 1, 'gestoL': 'punho', 'armL': 10, 'bendL': 16}), {'expr': 'angry'}, ease='in', exp=1.4, sfx=['tremor', 'xicara_tilinta', 'coracao'], hud=False, plano='insert',
  handheld={'amp': 0.006, 'fim': 0.022}, props=PC(mesa=True, bandeja={'treme': 1.0}), **CAFE)
S('s30_jogasse', 60.95, 63.80, 'CONTRA-PLONGÉE no Polo com raiva, de baixo, a xícara na bandeja em primeiro plano: "Se eu jogasse aquele café na cara dele"',
  cam([1.75, 0.35, 2.55], fov=54, roll=5), cam([1.5, 0.45, 2.2], fov=46, roll=-3), [POLO_X, 1.35, POLO_Z], [POLO_X, 1.42, POLO_Z],
  polo_bandeja(eventos=[{'t': 0.1, 'tipo': 'raiva', 'expr': 'angry', 'amp': 0.7}]), {'expr': 'angry', 'olhar': [-0.6, 0.15]}, ease='out', exp=1.6, sfx=['whoosh', 'grave', 'coracao'], hud=False, plano='close',
  handheld={'amp': 0.008, 'fim': 0.014}, props=PC(mesa=True, bandeja={'treme': 0.4}), agenor=dict(AG_SENTA, expr='smug'), **CAFE)
S('s31_perdia_diaria', 63.80, 65.00, 'PLANO ABERTO — DIAGONAL MÉDIA-ALTA suave (máx. 18° para baixo, sem achatar o Polo): o Polo, a bandeja e o Seu Agenor em quadro; o placar volta e o SALDO pulsa ("eu perdia a diária")',
  cam([-1.6, 2.0, 3.2], fov=56, roll=3), cam([-1.2, 1.9, 2.9], fov=54, roll=-1), [0.65, 1.0, 0.85], [0.65, 1.0, 0.85],
  polo_bandeja(eventos=[{'t': 0.0, 'tipo': 'raiva', 'expr': 'angry', 'amp': 0.5}]), {'expr': 'angry'}, ease='out', exp=1.5, sfx=['whoosh', 'batida'], plano='aberto',
  props=PC(mesa=True, bandeja={'treme': 0.3}), agenor=dict(AG_SENTA, expr='smug'), figurantes=figs(), **CAFE)
S('s32_dormir_rua', 65.00, 67.90, 'ÓRBITA LATERAL (25°) em volta do Polo; o Seu Agenor desfocado no 1º plano. A raiva vira medo de perder tudo ("e ia dormir na rua")',
  cam(orb=(55, 2.3, 1.35), fov=50, roll=3), cam(orb=(28, 2.0, 1.4), fov=46, roll=-2), [POLO_X, 1.3, POLO_Z], [POLO_X, 1.35, POLO_Z],
  polo_bandeja(eventos=[{'t': 1.1, 'tipo': 'preocupado', 'expr': 'worried'}]), {'expr': 'angry', 'olhar': [-0.4, 0.2]}, sfx=['whoosh', 'vento_grave'], plano='medio',
  props=PC(mesa=True, bandeja={'treme': 0.2}), agenor=dict(AG_SENTA, expr='smug'), **CAFE)

# ================================================================== I. O CAFÉ ESTÁ SERVIDO (67,90–81,25)
S('s33_respira', 67.90, 69.60, 'MACRO no rosto do Polo: "Respirei fundo" — olhos fecham e abrem; push-in firme',
  cam([1.85, 1.42, 3.1], fov=44, roll=3), cam([1.6, 1.44, 2.8], fov=38, roll=-2), [POLO_X, 1.44, POLO_Z], [POLO_X, 1.45, POLO_Z],
  polo_bandeja(macro=True, kf={'blink': [[0, 0], [0.25, 0], [0.45, 1], [1.05, 1], [1.3, 0]]}), {'expr': 'neutral', 'olhar': [-0.3, 0.1]}, ease='in', exp=1.4, sfx=['respiracao', 'ambiente_cafe'], hud=False, plano='close',
  props=PC(mesa=True, bandeja={}), **CAFE)
S('s34_xicara_pousa', 69.60, 71.40, 'INSERT — DOLLY BAIXO na altura do tampo: a xícara desce da bandeja e POUSA na mesa do Seu Agenor sem derramar',
  cam([-0.35, 0.95, 1.8], fov=44, roll=-3), cam([-0.15, 0.9, 1.55], fov=38, roll=2), [0.46, 0.8, 1.08], [0.46, 0.8, 1.08],
  polo_bandeja(d={'gestoR': 'bandeja', 'gestoK': 1, 'armL': 40, 'bendL': 60}), {'expr': 'neutral'}, ease='inOut', exp=1.6, sfx=['whoosh', 'xicara_pousa'], hud=False, plano='insert',
  props=PC(mesa=True, bandeja={'xicara': False}, xicaraMesa={'de': [0.66, 1.02, 1.3], 't0': 0.25, 'dur': 1.0, 'treme': 0.6}), agenor=dict(AG_SENTA, expr='smug'), **CAFE)
S('s35_nem_uma_gota', 71.40, 73.10, 'INSERT — 3/4 BAIXO na altura do tampo: a xícara parada na mesa, o café fumegando, o salão ao fundo — "sem derrubar uma gota"; dolly lento',
  cam([1.55, 0.98, 0.2], fov=40, roll=-2), cam([1.35, 0.95, 0.35], fov=36, roll=2), [0.46, 0.92, 1.08], [0.46, 0.92, 1.08],
  polo_bandeja(), {'expr': 'neutral'}, ease='inOut', exp=1.6, sfx=['silencio', 'tic'], hud=False, plano='insert',
  props=PC(mesa=True, bandeja={'xicara': False}, xicaraMesa=True), agenor=dict(AG_SENTA, expr='smug'), **CAFE)
S('s36_ots_olho', 73.10, 75.75, 'OVER-THE-SHOULDER por cima do ombro do Seu Agenor (de costas): o Polo encara firme, sobrancelhas franzidas ("Olhei no fundo do olho dele")',
  cam([0.4, 1.5, -1.25], fov=44, roll=-3), cam([0.42, 1.48, -1.0], fov=38, roll=2), [POLO_X, 1.4, POLO_Z], [POLO_X, 1.43, POLO_Z],
  polo_bandeja(), {'expr': 'angry', 'olhar': [-0.5, 0.0]}, sfx=['whoosh', 'grave'], hud=False, plano='close',
  props=PC(mesa=True, bandeja={'xicara': False}, xicaraMesa=True), agenor=dict(AG_SENTA, costas=True), **CAFE)
S('s37_servido', 75.75, 77.95, 'CONTRA-PLONGÉE no Polo falando baixo e firme ("O seu café está servido, Seu Agenor") — câmera sobe da mesa, a xícara no 1º plano',
  cam([1.55, 0.62, 3.0], fov=50, roll=4), cam([1.45, 0.75, 2.7], fov=42, roll=-2), [POLO_X, 1.35, POLO_Z], [POLO_X, 1.42, POLO_Z],
  polo_bandeja(boca='voz', bocaMax=0.18, lean=8), {'expr': 'angry', 'olhar': [-0.6, 0.15]}, ease='out', exp=1.5, sfx=['whoosh'], hud=False, plano='close',
  props=PC(mesa=True, bandeja={'xicara': False}, xicaraMesa=True), **CAFE)
S('s38_dinheiro', 77.95, 79.45, 'DIAGONAL COM OS DOIS: o Polo se inclina por cima da mesa ("E o seu dinheiro vai estar...") — PUSH-IN agressivo; o placar pulsa no ALUGUEL',
  cam([-0.6, 1.2, 2.9], fov=58, roll=-3), cam([-0.35, 1.18, 2.4], fov=50, roll=2), [0.8, 1.15, 0.95], [0.8, 1.18, 0.95],
  polo_bandeja(boca='voz', bocaMax=0.2, lean=12), {'expr': 'angry', 'olhar': [-0.7, 0.2]}, ease='in', exp=1.6, sfx=['whoosh', 'batida'], plano='medio',
  props=PC(mesa=True, bandeja={'xicara': False}, xicaraMesa=True), agenor=dict(AG_SENTA, expr='neutral', olhar=[0.6, -0.1]), figurantes=figs(), **CAFE)
S('s39_ate_sexta', 79.45, 81.25, 'CLOSE no Seu Agenor sentado, o sorriso some por um instante ("na sua mão antes de sexta") — push-in lateral',
  cam([-0.55, 1.12, 1.75], fov=44, roll=3), cam([-0.3, 1.13, 1.4], fov=38, roll=-3), [0.3, 1.12, 0.3], [0.3, 1.13, 0.3],
  polo_bandeja(), {'expr': 'angry'}, ease='in', exp=1.5, sfx=['whoosh', 'tic'], hud=False, plano='close',
  props=PC(mesa=True, xicaraMesa=True), agenor=dict(AG_SENTA, expr='neutral', olhar=[0.7, -0.15]), **CAFE)

# ================================================================== J. A NOTA NO CHÃO (81,25–94,20)
S('s40_riu', 81.25, 82.55, 'CONTRA-PLONGÉE no Seu Agenor GARGALHANDO ("Ele riu"), câmera baixa girando',
  cam([-1.15, 0.5, 0.5], fov=54, roll=-6), cam([-0.85, 0.58, 0.4], fov=46, roll=4), [0.3, 1.1, 0.3], [0.3, 1.14, 0.3],
  polo_bandeja(), {'expr': 'angry'}, ease='out', exp=1.5, sfx=['gargalhada', 'whoosh'], hud=False, plano='close',
  shake={'frames': 4, 'amp': 0.01, 'em': 0.05}, semPolo=True, props=PC(mesa=True, xicaraMesa=True), agenor=dict(AG_SENTA, expr='laugh', rosna=True), **CAFE)
S('s41_joga_nota', 82.55, 84.25, 'DIAGONAL BAIXA com os dois: o Seu Agenor tira a nota amassada e JOGA no chão, aos pés do Polo ("jogou uma nota amassada de R$ 5")',
  cam([-0.8, 0.7, 2.6], fov=58, roll=3), cam([-0.4, 0.62, 2.3], fov=54, roll=-2), [0.6, 0.85, 0.9], [0.9, 0.5, 1.3],
  polo_bandeja(), {'expr': 'angry', 'olhar': [-0.3, 0.4]}, ease='inOut', exp=1.6, sfx=['whoosh', 'papel_amassa'], plano='medio',
  props=PC(mesa=True, xicaraMesa=True, nota={'de': 'agenor', 'para': [1.22, 1.68], 't0': 0.55, 'dur': 0.75, 'rot': 0.7}),
  agenor=dict(AG_SENTA, expr='smug', d=dict(AG_SENTA['d'], handR='fist'), kf={'armR': [[0, 22], [0.35, 70], [0.6, 120], [0.9, 40]], 'bendR': [[0, 60], [0.4, 90], [0.6, 10], [0.9, 40]]}), figurantes=figs(), **CAFE)
S('s42_nota_cai', 84.25, 86.05, 'INSERT — PLONGÉE DE CIMA PARA BAIXO: a nota de R$ 5 amassada cai e quica no piso xadrez, ao lado do tênis branco do Polo',
  cam([0.35, 0.5, 2.5], fov=50, roll=3), cam([0.55, 0.42, 2.35], fov=44, roll=-2), [1.2, 0.1, 1.6], [1.18, 0.05, 1.6],
  polo_bandeja(), {'expr': 'angry'}, ease='in', exp=1.5, sfx=['papel_cai', 'impacto_suave'], hud=False, plano='insert',
  props=PC(mesa=True, xicaraMesa=True, nota={'de': [1.12, 0.95, 1.55], 'para': [1.22, 1.68], 't0': 0.0, 'dur': 0.55, 'rot': 0.7}), **CAFE)
S('s43_fica_troco', 86.05, 87.85, 'MACRO no Seu Agenor debochando ("Fica com o troco"): push-in com roll, sorriso torto',
  cam([0.0, 1.15, 1.75], fov=42, roll=5), cam([0.15, 1.15, 1.4], fov=36, roll=-3), [0.3, 1.13, 0.3], [0.3, 1.15, 0.3],
  polo_bandeja(), {'expr': 'angry'}, ease='in', exp=1.5, sfx=['whoosh', 'risinho'], hud=False, plano='close',
  props=PC(mesa=True, xicaraMesa=True), agenor=dict(AG_SENTA, expr='smug', rosna=True, olhar=[0.6, 0.0]), **CAFE)
S('s44_nao_peguei', 87.85, 89.50, 'INSERT — DOLLY RENTE AO CHÃO: a nota amassada no 1º plano, nítida; o tênis do Polo parado atrás, sem se abaixar ("Eu não peguei a nota")',
  cam([2.0, 0.12, 2.15], fov=44, roll=-2), cam([1.75, 0.14, 2.3], fov=40, roll=2), [1.22, 0.05, 1.68], [1.1, 0.15, 1.5],
  polo_bandeja(), {'expr': 'angry'}, ease='inOut', exp=1.6, sfx=['grave', 'tic'], hud=False, plano='insert',
  props=PC(mesa=True, xicaraMesa=True, nota={'para': [1.22, 1.68], 'rot': 0.7}), **CAFE)
S('s45_vira_costas', 89.50, 91.70, 'O Polo VIRA AS COSTAS e sai andando até o fundo; a câmera fica baixa atrás da nota esquecida no chão e o Polo sai de quadro ("só virei as costas")',
  cam([1.8, 0.62, 2.75], fov=56, roll=2), cam([1.6, 0.72, 2.9], fov=58, roll=-2), [1.2, 0.3, 1.5], [0.6, 0.9, -1.2],
  {'tipo': 'correr', 'corre': False, 'vista': 'costas', 'x0': POLO_X, 'z0': POLO_Z, 'x1': 0.1, 'z1': -2.3, 'passo': 1.2, 'ease': 'inOut'}, {'expr': 'neutral'}, ease='inOut', exp=1.6,
  sfx=['passos', 'ambiente_cafe'], plano='aberto', props=PC(mesa=True, xicaraMesa=True, nota={'para': [1.22, 1.68], 'rot': 0.7}), agenor=dict(AG_SENTA, expr='neutral', olhar=[0.6, -0.1]), figurantes=figs(), **CAFE)
S('s46_sai_125', 91.70, 94.20, 'RUA (entardecer) — o Polo SAI DO CAFÉ vindo para a câmera com R$ 125 em leque na mão; dolly recuando. O PLACAR SOBE para R$ 125 | FALTAM R$ 475 (2 DIAS)',
  cam([0.35, 1.05, 0.9], fov=56, roll=-2), cam([0.4, 1.0, 2.1], fov=52, roll=2), [0.3, 1.0, -2.6], [0.3, 1.0, -0.5],
  {'tipo': 'correr', 'corre': False, 'vista': 'frente', 'x0': 0.3, 'x1': 0.3, 'z0': -3.8, 'z1': -1.3, 'passo': 1.25, 'ease': 'out'}, {'expr': 'neutral'}, ease='out', exp=1.5,
  sfx=['whoosh', 'passos', 'moedas', 'subida'], plano='medio', props=PC(leque={'valores': [100, 20, 5], 'esc': 1.0, 'dy': 0.02, 't0': 0.6, 'abre': 0.4, 'leque': 0.34}), **RUA_E)
S('s47_ideia', 94.20, 96.95, 'CONTRA-PLONGÉE no Polo, peito para cima, olhar firme para longe ("E uma ideia que ia virar esse jogo") — push-in, céu do fim de tarde atrás',
  cam([0.85, 0.55, 0.3], fov=52, roll=4), cam([0.7, 0.68, -0.05], fov=44, roll=-2), [0.3, 1.38, -1.3], [0.3, 1.43, -1.3],
  {'tipo': 'livre', 'x': 0.3, 'z': -1.3, 'd': {'armL': 10, 'bendL': 16, 'armR': 12, 'bendR': 18}, 'lean': 3}, {'expr': 'angry', 'olhar': [0.4, -0.25]}, ease='in', exp=1.5,
  sfx=['whoosh', 'grave_sobe'], plano='medio', **RUA_E)

# ================================================================== K. CLIFFHANGER NO BECO (96,95–101,08) + CARD FINAL
BECO = dict(cena='beco', hora='noite')
CARRO = {'x': 0.45, 'z': -12.6, 'rot': 0.0, 'farol': 1.0}
S('s48_poca', 96.95, 98.85, 'BECO (noite) — INSERT RENTE À POÇA: o tênis do Polo pisa a água e o reflexo dele treme; câmera no chão ("Porque na hora em que eu saí pro bico à noite")',
  cam([0.95, 0.12, 1.75], fov=50, roll=-3), cam([0.75, 0.14, 1.45], fov=44, roll=2), [0.2, 0.15, 0.4], [0.15, 0.3, -0.2],
  {'tipo': 'correr', 'corre': False, 'vista': 'costas', 'x0': 0.25, 'z0': 1.6, 'x1': 0.15, 'z1': -0.9, 'passo': 1.15}, {'expr': 'neutral'}, ease='lin', exp=1.0,
  sfx=['whoosh', 'passo_agua', 'chuva_fina'], hud=False, plano='insert', props=PC(carro=CARRO), **BECO)
S('s49_sombra', 98.85, 100.15, 'O Polo PARADO NA SOMBRA, de costas no 1º plano, entre os latões; lá no fundo, o vulto do Seu Agenor ao lado de um carro preto de faróis acesos — push-in lento por cima do ombro ("eu vi quem estava esperando...")',
  cam([0.3, 1.5, 0.4], fov=50, roll=-2), cam([0.25, 1.45, -0.3], fov=44, roll=2), [-0.2, 1.0, -10.8], [-0.25, 1.0, -11.0],
  {'tipo': 'livre', 'x': 0.72, 'z': -1.9, 'vista': 'costas', 'd': {'armL': 10, 'bendL': 16, 'armR': 10, 'bendR': 16}}, {'expr': 'neutral'}, ease='inOut', exp=1.6,
  sfx=['motor_ligado', 'chuva_fina', 'grave'], hud=False, plano='aberto', tint={'cor': '#4a4462', 'forca': 0.7},
  props=PC(carro=CARRO), agenor={'x': -0.75, 'z': -10.4, 'x1': -0.55, 'z1': -11.0, 'anda': 1.3, 'expr': 'neutral', 'lean': 0, 'braco': 12, 'cotovelo': 18, 'costas': True}, **BECO)
S('s50_carro_preto', 100.15, 101.60, 'PLANO MÉDIO-ABERTO — PUSH-IN suave no carro preto de faróis acesos com o Seu Agenor inteiro ao lado (silhueta, de costas); quem espera lá dentro, de chapéu ("dentro de um carro preto")',
  cam([0.45, 1.15, -4.3], fov=46, roll=2), cam([0.2, 1.18, -5.7], fov=44, roll=-2), [0.05, 1.0, -11.9], [0.05, 1.05, -11.9],
  {'tipo': 'livre', 'x': 0.95, 'z': -2.0, 'vista': 'costas'}, {'expr': 'neutral'}, ease='in', exp=1.8, sfx=['impacto_grave', 'motor_ligado'], hud=False, plano='insert', semPolo=True,
  shake={'frames': 5, 'amp': 0.012, 'em': 0.7}, props=PC(carro=CARRO), tint={'cor': '#4a4462', 'forca': 0.7},
  agenor={'x': -0.4, 'z': -11.2, 'expr': 'neutral', 'lean': 0, 'braco': 12, 'cotovelo': 18, 'costas': True}, **BECO)
S('s51_card_final', 101.60, DUR, 'CARD FINAL — corte seco para tela preta com texto branco centralizado: "EP. 02 — CONTINUA NO EP. 03" (desenhado pela camada 2D)',
  cam([0.9, 1.0, -7.4], fov=48), cam([0.88, 1.0, -7.45], fov=48), [0.25, 1.05, -12.3], [0.25, 1.05, -12.3],
  {'tipo': 'livre', 'x': 0.95, 'z': -2.0, 'vista': 'costas'}, {'expr': 'neutral'}, sfx=['corte_seco'], hud=False, plano='card', semPolo=True, card=True, **BECO)

# closes do Polo: o rosto fica no terço de cima, longe da legenda (y≈1490/1920): mira 0,18 m mais baixa
for s_ in shots:
    if s_['plano'] == 'close' and s_['id'] not in ('s03_agenor_contra', 's22_sorriso_macro', 's39_ate_sexta', 's40_riu', 's43_fica_troco'):   # Agenor sentado já fica no alto do quadro
        for k in ('start', 'end'): s_['lookAt'][k] = [s_['lookAt'][k][0], round(s_['lookAt'][k][1] - 0.18, 3), s_['lookAt'][k][2]]


# ================================================================== AJUSTE DE CÂMERA — revisão do usuário (03/12/2026): só câmeras, áudio/SFX/legendas/cenários intactos
import sys, math; sys.path.insert(0, 'corre_ep2/tools'); import camlib as CL
PITCH_MAX = 19.0                       # regra do usuário: NUNCA mais de 20° para baixo em shot com personagem (o Polo é um card 2D e achata)
def _s(id): return next(x for x in shots if x['id'] == id)
def _afasta(id, caixas, k=1.3, margem=0.92, fov_max=68):
    s_ = _s(id); cena = s_.get('cena', 'cafe')
    for ck, lk in (('cameraStart', 'start'), ('cameraEnd', 'end')):
        c = s_[ck]; la = s_['lookAt'][lk]
        pos, fov, ok = CL.afasta(c['pos'], la, c['fov'], caixas, cena, k, margem, fov_max)
        c['pos'] = pos; c['fov'] = fov
        if not ok: print('  aviso: enquadramento não coube', id, ck)
CAB_P, CAB_A = CL.cab_polo(POLO_X, POLO_Z), CL.cab_agenor_sentado()
# 1) closes de rosto: peito para cima, respiro acima do chapéu e as duas orelhas dentro (distância >= 1,3x e o que o enquadramento pedir)
for i_ in ('s01_close_polo', 's15_close_lateral', 's30_jogasse', 's33_respira', 's37_servido'): _afasta(i_, [CAB_P])
for i_ in ('s03_agenor_contra', 's22_sorriso_macro', 's39_ate_sexta', 's40_riu', 's43_fica_troco'): _afasta(i_, [CAB_A])
# 2) planos com 2 personagens: os dois rostos 100% dentro do quadro. No 9:16 os dois (a 1,3 m na diagonal) pedem ~3–4 m de altura de quadro e a parede do café
#    trava a câmera; por isso a câmera vai para o canto esquerdo-frente (varredura em corre_ep2/tools/camlib.py: sem figurante na frente, sem sobreposição)
def _arco(id, p0, f0, l0, ang, caixas, l1=None, dy=0.0):
    """Câmera começa em p0 e dá uma volta curta (ang graus) em torno do alvo, mantendo distância e FOV: movimento sem encostar na parede nem apertar o quadro."""
    s_ = _s(id); l1 = l1 or l0
    def rot(a_):
        r = math.radians(a_); dx, dz = p0[0] - l0[0], p0[2] - l0[2]
        return [round(l0[0] + dx * math.cos(r) - dz * math.sin(r), 3), round(p0[1] + dy, 3), round(l0[2] + dx * math.sin(r) + dz * math.cos(r), 3)]
    for a_ in (ang, -ang):
        p1 = rot(a_)
        if CL.dentro(s_.get('cena', 'cafe'), p1) and all(CL.cabe([p0[i] + (p1[i] - p0[i]) * k for i in range(3)], [l0[i] + (l1[i] - l0[i]) * k for i in range(3)], f0, caixas, 0.93) for k in (0, 0.5, 1)): break
    else: print('  aviso: enquadramento não coube (arco)', id); p1 = rot(ang)
    s_['cameraStart'].update(pos=p0, fov=f0); s_['cameraEnd'].update(pos=p1, fov=f0); s_['lookAt']['start'] = l0; s_['lookAt']['end'] = l1
_arco('s24_inquilino', [-2.8, 0.5, 3.0], 58, [0.65, 1.15, 0.86], 8, [CAB_P, CAB_A], dy=0.1)
_arco('s38_dinheiro', [-2.8, 1.0, 3.0], 58, [0.65, 1.15, 0.86], 8, [CAB_P, CAB_A])
_arco('s41_joga_nota', [-2.8, 0.7, 3.0], 58, [0.65, 1.1, 0.86], 8, [CAB_P, CAB_A], l1=[0.7, 1.0, 0.9], dy=0.05)
_arco('s31_perdia_diaria', [-3.0, 2.3, 3.2], 56, [0.65, 1.0, 0.85], 7, [CAB_P, CAB_A])
# s28 (silêncio seco): a câmera nascia fora do café (z 3,35); agora dentro do volume e com o rosto inteiro (zoom rápido mantido, só mais largo)
_s('s28_sangue_ferveu')['cameraStart'].update(pos=[1.95, 1.4, 3.28], fov=62); _s('s28_sangue_ferveu')['cameraEnd'].update(pos=[1.5, 1.4, 3.05], fov=56)
for ck_, lk_ in (('cameraStart', 'start'), ('cameraEnd', 'end')):      # abre o FOV só o necessário para o rosto/chapéu caber (zoom rápido mantido: o fim fica mais fechado que o início)
    c_ = _s('s28_sangue_ferveu')[ck_]
    while not CL.cabe(c_['pos'], _s('s28_sangue_ferveu')['lookAt'][lk_], c_['fov'], [CAB_P], 0.93) and c_['fov'] < 66: c_['fov'] += 1
# 3) inserts com o Polo (copo, notas, bandeja): ação + parte do torso/braço (altura de quadro mínima de ~1,1 m, distância >= 1,4x)
def _afasta_h(id, hmin=1.1, kmin=1.4):
    s_ = _s(id); cena = s_.get('cena', 'cafe')
    for ck, lk in (('cameraStart', 'start'), ('cameraEnd', 'end')):
        c = s_[ck]; la = s_['lookAt'][lk]; h = CL.altura_visivel(c['pos'], la, c['fov'])
        pos, fov, ok = CL.afasta(c['pos'], la, c['fov'], [], cena, max(kmin, hmin / h), 0.92, c['fov'])
        c['pos'] = pos
for i_ in ('s07_copo_macro', 's09_notas17', 's25_bandeja_macro', 's29_mao_treme'): _afasta_h(i_)
# 4) ângulo máximo para baixo (shots com personagem): baixa a altura da câmera mantendo a distância horizontal
for s_ in shots:
    if s_.get('card') or (s_.get('semPolo') and not s_.get('agenor') and not s_.get('figurantes')): continue
    for ck, lk in (('cameraStart', 'start'), ('cameraEnd', 'end')):
        c = s_[ck]
        if 'pos' not in c: continue
        la = s_['lookAt'][lk]; h = math.hypot(c['pos'][0] - la[0], c['pos'][2] - la[2])
        if CL.pitch(c['pos'], la) > PITCH_MAX: c['pos'][1] = round(max(0.12, la[1] + h * math.tan(math.radians(PITCH_MAX))), 3)

# verificação: cabeças dentro do quadro (início / meio / fim) nos shots ajustados
def _verifica():
    casos = {'s01_close_polo': [CAB_P], 's15_close_lateral': [CAB_P], 's28_sangue_ferveu': [CAB_P], 's30_jogasse': [CAB_P], 's33_respira': [CAB_P], 's37_servido': [CAB_P],
             's03_agenor_contra': [CAB_A], 's22_sorriso_macro': [CAB_A], 's39_ate_sexta': [CAB_A], 's40_riu': [CAB_A], 's43_fica_troco': [CAB_A],
             's24_inquilino': [CAB_P, CAB_A], 's38_dinheiro': [CAB_P, CAB_A], 's41_joga_nota': [CAB_P, CAB_A], 's31_perdia_diaria': [CAB_P, CAB_A]}
    for id_, cx in casos.items():
        s_ = _s(id_); a, b = s_['cameraStart'], s_['cameraEnd']; la0, la1 = s_['lookAt']['start'], s_['lookAt']['end']; ok = True
        for k in (0, 0.5, 1):
            L = lambda u, v: [u[i] + (v[i] - u[i]) * k for i in range(3)]
            if not CL.cabe(L(a['pos'], b['pos']), L(la0, la1), a['fov'] + (b['fov'] - a['fov']) * k, cx, 0.95): ok = False
        if not ok: print('  AVISO: cabeça cortada em', id_)
_verifica()

cfg = {'nome': 'O Corre do Polo — Ep. 2: A Humilhação no Café',
  'premissa': 'Polo quer voltar pra casa. Aqui "casa" é o barraco que ele está prestes a perder (3 dias, faltam R$ 535). AFASTA: a humilhação do Seu Agenor no café cheio (s01–s05, s20–s27) e a raiva que quase faz o Polo jogar a diária fora (s28–s32). APROXIMA: o bico de R$ 60 (s12–s16), o autocontrole de servir sem derrubar (s33–s39), não pegar a nota (s44–s45) e sair com R$ 125 (s46): faltam R$ 475 e 2 dias. GANCHO do Ep. 3: quem espera o Seu Agenor no carro preto (s49–s50).',
  'cena': 'cafe', 'timeOfDay': 'dia', 'fps': 30, 'duracao': DUR, 'unidades': 'metros; 1 u = 1 m; Polo mede 1,75 m',
  'cinema': {'fluidez': True, 'tinta': 'auto', 'ambiente': 'auto', 'visual': 'v3', 'articulacao': True},
  'propsCorre': True,
  'audio': 'corre_ep2/input/voiceover_original.wav (somente leitura) — 101,88 s de voz + 0,52 s de silêncio no fim = 102,40 s (input/voiceover_padded.wav); 3072 quadros a 30 fps', 'fala': FALA, 'shots': shots}
json.dump(cfg, open('motor3d/shots/corre_ep2.json', 'w'), ensure_ascii=False, indent=1)
for a, b in zip(shots, shots[1:]): assert abs(a['t1'] - b['t0']) < 1e-9, (a['id'], b['id'])
durs = [s['t1'] - s['t0'] for s in shots[:-1]]
ins = sum(1 for s in shots if s['plano'] == 'insert'); hud = sum(1 for s in shots if s['hud'])
print(len(shots), 'shots; maior', round(max(durs), 2), 's; menor', round(min(durs), 2), 's; média', round(sum(durs) / len(durs), 2), 's; inserts', ins, f'({100 * ins / len(shots):.0f}%)', '; com placar', hud)
for a, b in zip(shots, shots[1:]):
    if a['plano'] == b['plano'] == 'close': print('  aviso: 2 closes seguidos', a['id'], b['id'])
