#!/usr/bin/env python3
"""Gera motor3d/shots/serie_ep1.json (roteiro em shots do Ep. 1 da série "O Aluguel do Seu Agenor").
O JSON manda em tudo (câmera, pose, face, adereços, sfx). Este script só existe para manter as contas (tempos presos à narração) num lugar só.
Uso (da raiz do repositório): python3 ep5_agenor_ep1/tools/gerar_shots.py
Tempos medidos na narração (work/legendas.json / fala.json):
  aviso 0,06-3,0 | 4 dias 3,6-4,3 | seiscentos 5,5-6,2 | ou vou pra rua 7,6-8,3 | Seu Agenor 9,0-10,3 | cadeado 12,9-14,2 | carteira 16,2-17,1 | 17 reais 17,7-19,0
  geladeira 19,5-21,0 | só água e resto de café 21,4-23,1 | mercado 24,2 | 17 reais de novo 26,2-27,4 | à noite (ponte) 31,8 | quase desisti 34,2-35,3 | sumir 36,3-36,9
  metrô 37,9 | fila gigante 41,4 | frio 43,3 | padaria aberta 44,9-46,8 | gastei 17 reais 47,96-49,8 | pó/açúcar/copinho 49,8-53,4 | vendi tudo 54,7-55,5 | voltei pro barraco 55,9
  sessenta e cinco 56,8-57,9 | faltam 535 59,4-61,1 | só três dias 61,9-63,1 | pergunta 63,9-69,8
"""
import json, os
DUR = 70.03
FALA = json.load(open('ep5_agenor_ep1/work/fala.json'))
shots = []

def cam(pos=None, orb=None, fov=55, roll=0):
    d = {'fov': fov, 'roll': roll}
    if pos is not None: d['pos'] = pos
    if orb is not None: d['orbita'] = {'az': orb[0], 'dist': orb[1], 'y': orb[2]}
    return d

def S(id, t0, t1, desc, c0, c1, la0, la1, pose, face=None, ease='out', exp=1.8, shake=(0.05, 0.12), sfx=(), cena=None, hora=None, segue=False, **extra):
    s = {'id': id, 't0': t0, 't1': t1, 'descricao': desc}
    if cena: s['cena'] = cena
    if hora: s['timeOfDay'] = hora
    s['cameraStart'] = c0; s['cameraEnd'] = c1
    s['lookAt'] = {'start': la0, 'end': la1}
    if segue: s['lookAt']['segue'] = 'polo'
    s['pose'] = pose
    if face: s['face'] = face
    s['ease'] = ease; s['easeExp'] = exp; s['shake'] = {'amp': shake[0], 'decaimento': shake[1]}; s['sfx'] = list(sfx)
    s.update(extra); shots.append(s)

# ================================================================== 1. QUARTO (dia) — o aviso, o Seu Agenor
S('s01_macro_aviso', 0.0, 2.4, 'GANCHO 0:00 — ALTURA DOS OLHOS, macro fechado: push-in no rosto do Polo de olhos arregalados (sem piscar) e gota de suor; ao fundo, na porta, o papel VERMELHO "AVISO DE DESPEJO"',
  cam([0.95, 1.22, 2.0], fov=56, roll=-4), cam([-0.1, 1.24, 1.55], fov=44, roll=3), [-1.0, 1.25, 1.6], [-0.95, 1.28, 1.3],
  {'macro': True, 'tipo': 'reacao', 'x': -0.95, 'z': 1.3}, {'expr': 'surprised', 'suor': True}, ease='in', exp=1.6, shake=(0.06, 0.12), sfx=['impacto', 'ambiente'],
  props={'aviso': True, 'porta': 0, 'corredor': False})
S('s02_aviso_orbita', 2.4, 4.6, 'Polo APONTA a porta com o aviso (palavra "QUATRO" aos 3,6 s); câmera na ALTURA DOS OLHOS orbita 35° em volta dele e o papel vermelho entra no quadro',
  cam(orb=(68, 2.9, 1.22), fov=58, roll=-3), cam(orb=(96, 2.4, 1.26), fov=52, roll=2), [-0.95, 1.2, 1.5], [-0.95, 1.25, 1.55],
  {'tipo': 'livre', 'x': -0.9, 'z': 1.15, 'd': {'armL': 100, 'bendL': 8, 'handL': 'point', 'armR': 14, 'bendR': 20, 'tilt': 2}, 'kf': {'armL': [[0, 30], [0.35, 100], [3, 104]]}, 'boca': 'voz', 'lean': 6},
  {'expr': 'worried', 'olhar': [0.6, -0.05]}, ease='inOut', exp=2.0, sfx=['whoosh', 'ambiente'], props={'aviso': True, 'porta': 0})
S('s03_seiscentos', 4.6, 7.5, 'PLONGÉE (câmera alta olhando para baixo): Polo encolhido leva as mãos à cabeça ("seiscentos reais"); o quarto parece maior que ele',
  cam([0.9, 2.42, 1.9], fov=62, roll=3), cam([0.35, 2.15, 1.3], fov=54, roll=-2), [-0.55, 0.9, 0.85], [-0.55, 0.85, 0.85],
  {'tipo': 'livre', 'x': -0.55, 'z': 0.85, 'd': {'armL': 18, 'bendL': 20, 'armR': 18, 'bendR': 20, 'handL': 'open', 'handR': 'open'},
   'kf': {'armL': [[0, 18], [0.9, 150]], 'bendL': [[0, 20], [0.9, 128]], 'armR': [[0, 18], [0.9, 150]], 'bendR': [[0, 20], [0.9, 128]]}, 'boca': 'voz', 'lean': 10},
  {'expr': 'worried', 'olhar': [0, 0.5]}, ease='inOut', exp=1.8, sfx=['whoosh', 'batida'], props={'aviso': True, 'porta': 0})
S('s04_pra_rua', 7.5, 9.1, 'PULL-BACK subindo (guindaste): "ou vou pra rua" — o Polo fica pequeno, cabisbaixo, no meio do quarto',
  cam([-0.1, 1.3, 1.05], fov=52, roll=-3), cam([2.05, 2.5, 2.75], fov=66, roll=2), [-0.5, 1.05, 0.8], [-0.4, 0.8, 0.6],
  {'tipo': 'livre', 'x': -0.5, 'z': 0.8, 'd': {'armL': 12, 'bendL': 18, 'armR': 12, 'bendR': 18}, 'boca': 'voz', 'lean': 8}, {'expr': 'sad', 'olhar': [0, 0.55]}, ease='out', exp=1.6, sfx=['whoosh', 'vento'], props={'aviso': True, 'porta': 0})
S('s05_agenor_porta', 9.1, 11.6, 'SEU AGENOR — CONTRA-PLONGÉE CURTO (só aqui, de baixo para cima, para dar peso): a porta se abre e ele aparece carrancudo balançando o cadeado novo',
  cam([-0.55, 0.4, 2.3], fov=62, roll=-4), cam([-1.2, 0.55, 2.2], fov=52, roll=2), [-3.0, 0.82, 1.55], [-3.0, 1.12, 1.6], {'tipo': 'livre', 'x': 0.8, 'z': 0.5},
  ease='out', exp=1.5, shake=(0.08, 0.14), sfx=['whoosh', 'porta_abre', 'impacto', 'cadeado'], semPolo=True,
  agenor={'x': -3.0, 'z': 1.85, 'expr': 'angry', 'rosna': True, 'balanco': 1.0, 'aparece': 0.0, 'braco': 32, 'cotovelo': 128}, props={'aviso': True, 'porta': {'de': 0.1, 'para': 0.78, 'ease': 'rapido'}, 'corredor': True, 'cadeado': {'balanco': 1.0}})
S('s06_cadeado', 11.6, 14.0, 'MACRO BAIXO no cadeado novo e no molho de chaves balançando na mão dele; a câmera sobe até o rosto carrancudo ("às seis da manhã, já balançando um cadeado novo")',
  cam([-1.7, 0.42, 2.1], fov=46, roll=3), cam([-1.5, 0.95, 2.2], fov=50, roll=-3), [-3.0, 0.38, 1.5], [-3.0, 1.2, 1.75], {'tipo': 'livre', 'x': 0.8, 'z': 0.5},
  ease='inOut', exp=1.8, shake=(0.04, 0.12), sfx=['cadeado', 'cadeado', 'ambiente'], semPolo=True,
  agenor={'x': -3.0, 'z': 1.85, 'expr': 'angry', 'rosna': True, 'balanco': 1.15, 'balancoHz': 1.7, 'braco': 32, 'cotovelo': 128}, props={'aviso': True, 'porta': 0.78, 'corredor': True, 'cadeado': {'balanco': 1.2, 'esc': 2.2}})
S('s07_polo_reage', 14.0, 16.2, 'ALTURA DOS OLHOS + push-in: Polo de frente, a porta ainda aberta atrás dele e o corredor vazio; olhar de quem acabou de levar a notícia',
  cam([0.95, 1.2, 2.4], fov=58, roll=2), cam([0.05, 1.2, 1.85], fov=50, roll=-2), [-1.2, 1.2, 1.5], [-1.2, 1.22, 1.45],
  {'tipo': 'livre', 'x': -1.0, 'z': 1.1, 'd': {'armL': 10, 'bendL': 16, 'armR': 10, 'bendR': 16}, 'lean': 5}, {'expr': 'sad', 'olhar': [0.3, 0.1]}, ease='inOut', exp=1.6, sfx=['batida', 'ambiente'],
  props={'aviso': True, 'porta': 0.78, 'corredor': True})

# ================================================================== 2. COZINHA (dia) — carteira e geladeira
S('s08_carteira', 16.2, 17.7, 'COZINHA — ALTURA DOS OLHOS + push-in suave: Polo olha a carteira aberta na mão ("eu olhei a carteira")',
  cam([-1.75, 1.2, 2.9], fov=56, roll=-2), cam([-1.05, 1.18, 2.05], fov=50, roll=1), [-0.6, 1.1, 0.35], [-0.45, 1.05, 0.35],
  {'tipo': 'livre', 'x': -0.6, 'z': 0.35, 'd': {'armL': 10, 'bendL': 16, 'armR': 66, 'bendR': 100, 'handR': 'fist'}, 'kf': {'armR': [[0, 12], [0.5, 66]], 'bendR': [[0, 18], [0.5, 100]]}, 'lean': 8, 'boca': 'voz'},
  {'expr': 'sad', 'olhar': [0.2, 0.7]}, ease='inOut', exp=1.7, sfx=['whoosh', 'carteira', 'ambiente'], hora='dia', cena='cozinha',
  props={'notas': {'total': 17, 'lado': 1, 'carteira': True, 'esc': 1.0, 'dy': 0.03, 'abre': 0.5, 'leque': 0.36}})
S('s09_17_reais', 17.7, 19.4, 'MACRO na carteira: R$ 10 + R$ 5 + R$ 2 = R$ 17 (o saldo do topo pulsa em âmbar na fala "dezessete reais")',
  cam([-0.55, 1.1, 1.75], fov=46, roll=3), cam([-0.2, 1.0, 1.35], fov=42, roll=-1), [-0.2, 1.02, 0.4], [-0.15, 1.0, 0.4],
  {'tipo': 'livre', 'x': -0.6, 'z': 0.35, 'd': {'armL': 10, 'bendL': 16, 'armR': 66, 'bendR': 100, 'handR': 'fist'}, 'lean': 8, 'boca': 'voz'},
  {'expr': 'sad', 'olhar': [0.2, 0.7]}, ease='in', exp=1.5, sfx=['whoosh', 'moedas'], hora='dia', cena='cozinha',
  props={'notas': {'total': 17, 'lado': 1, 'carteira': True, 'esc': 1.15, 'dy': 0.03, 'abre': 0.01, 'leque': 0.36, 'glow': 1}})
S('s10_geladeira_abre', 19.4, 21.3, 'ALTURA DOS OLHOS + push-in: Polo abre a geladeira ("abri a geladeira da cozinha") e a luz fria do interior vaza para o piso',
  cam([-1.1, 1.45, 1.1], fov=58, roll=-3), cam([-0.2, 1.4, -0.6], fov=50, roll=2), [2.0, 0.95, -2.3], [2.0, 0.9, -2.5],
  {'tipo': 'livre', 'x': 2.25, 'z': -1.55, 'd': {'armL': 40, 'bendL': 24, 'armR': 14, 'bendR': 20}, 'lean': 6, 'boca': 'voz'}, {'expr': 'neutral', 'olhar': [-0.6, 0.1]}, ease='inOut', exp=1.8, sfx=['whoosh', 'geladeira', 'zumbido'], hora='dia', cena='cozinha',
  props={'geladeira': {'de': 0.0, 'para': 1.0}})
S('s11_geladeira_vazia', 21.3, 24.0, 'DENTRO da geladeira: prateleiras quase vazias — só a garrafa de água e o bule com um resto de café ("só água e um resto de café"); Polo de lado, murcho',
  cam([2.15, 1.0, -0.75], fov=56, roll=2), cam([2.15, 0.9, -1.4], fov=48, roll=-2), [2.15, 0.78, -2.7], [2.15, 0.74, -2.75],
  {'tipo': 'livre', 'x': 1.1, 'z': -1.3, 'd': {'armL': 10, 'bendL': 16, 'armR': 10, 'bendR': 16}, 'lean': 5, 'boca': 'voz'}, {'expr': 'sad', 'olhar': [0.8, 0.1]}, ease='out', exp=1.5, sfx=['zumbido', 'batida'], hora='dia', cena='cozinha',
  props={'geladeira': 1.0})

# ================================================================== 3. MERCADO (entardecer) — PLONGÉE
S('s12_mercado_plongee', 24.0, 26.4, 'MERCADO — PLONGÉE LEVE (câmera alta olhando para baixo): Polo pequeno no corredor entre as prateleiras cheias — sensação de aperto',
  cam([1.7, 3.25, 4.9], fov=60, roll=-3), cam([0.9, 2.95, 3.5], fov=54, roll=2), [0.0, 0.55, 0.3], [0.0, 0.7, -0.4],
  {'tipo': 'correr', 'corre': False, 'vista': 'costas', 'x0': 0.15, 'z0': 2.2, 'x1': 0.05, 'z1': -0.7, 'passo': 1.25}, {'expr': 'neutral'}, ease='inOut', exp=1.7, sfx=['whoosh', 'passos', 'ambiente_mercado'], cena='mercado', hora='entardecer')
S('s13_mercado_conta', 26.4, 28.8, 'PLONGÉE do lado: Polo olha as prateleiras e tenta fazer a conta ("com dezessete reais eu não comprava...") — mão no queixo',
  cam([-2.9, 3.1, 2.4], fov=62, roll=3), cam([-1.9, 2.55, 1.3], fov=54, roll=-2), [0.0, 0.7, -0.8], [0.0, 0.95, -0.8],
  {'tipo': 'livre', 'x': 0.0, 'z': -0.8, 'd': {'armL': 12, 'bendL': 18, 'armR': 12, 'bendR': 18}, 'kf': {'armR': [[0, 12], [0.7, 118]], 'bendR': [[0, 18], [0.7, 140]]}, 'boca': 'voz', 'lean': 7},
  {'expr': 'worried', 'olhar': [-0.5, -0.6]}, ease='inOut', exp=1.8, sfx=['whoosh', 'ambiente_mercado'], cena='mercado', hora='entardecer')
S('s14_mercado_janta', 28.8, 31.8, 'ALTURA DOS OLHOS recuando: Polo vem andando derrotado em direção à câmera ("nem a janta de dois dias") e a câmera recua com ele',
  cam([0.3, 1.3, 3.9], fov=56, roll=-2), cam([0.45, 1.25, 5.0], fov=60, roll=2), [0.1, 1.05, -1.0], [0.1, 1.05, 0.3],
  {'tipo': 'correr', 'corre': False, 'vista': 'frente', 'x0': 0.1, 'z0': -3.2, 'x1': 0.15, 'z1': 0.9, 'passo': 1.3, 'inclina': 5, 'boca': 'voz'}, {'expr': 'sad'}, ease='out', exp=1.4, sfx=['whoosh', 'passos', 'ambiente_mercado'], cena='mercado', hora='entardecer')

# ================================================================== 4. PONTE (noite) — dolly lateral na altura do peito
S('s15_ponte_dolly', 31.8, 34.2, 'PONTE À NOITE — DOLLY LATERAL na altura do peito/olhos: acompanha o Polo andando cabisbaixo; o reflexo dele na poça, o guarda-corpo e a cidade iluminada atrás ("à noite, voltando a pé pela ponte")',
  cam([-1.95, 1.1, 2.7], fov=56, roll=-1), cam([-1.95, 1.1, -0.9], fov=56, roll=1), [0.5, 1.0, 2.3], [0.5, 1.0, -1.2],
  {'tipo': 'correr', 'corre': False, 'vista': 'lado', 'x0': 0.5, 'z0': 2.5, 'x1': 0.5, 'z1': -1.0, 'passo': 1.3, 'sentido': -1, 'inclina': 9}, {'expr': 'neutral'}, ease='lin', exp=1.0, shake=(0.03, 0.1), sfx=['whoosh', 'passos', 'vento', 'carros'], cena='ponte', hora='noite')
S('s16_ponte_desistir', 34.2, 36.2, 'Dolly lateral continua: o Polo desacelera, cabeça mais baixa, e a câmera abre em diagonal sobre a cidade ("eu quase desisti")',
  cam([-1.95, 1.0, -0.7], fov=56, roll=1), cam([-1.6, 0.9, -2.2], fov=50, roll=-2), [0.5, 1.0, -1.2], [0.5, 0.95, -2.6],
  {'tipo': 'correr', 'corre': False, 'vista': 'lado', 'x0': 0.5, 'z0': -1.0, 'x1': 0.5, 'z1': -2.4, 'passo': 1.3, 'sentido': -1, 'inclina': 13, 'ease': 'out'}, {'expr': 'neutral'}, ease='inOut', exp=1.8, shake=(0.03, 0.1), sfx=['passos', 'vento', 'carros'], cena='ponte', hora='noite')
S('s17_ponte_sumir', 36.2, 37.9, 'PLONGÉE ALTA por cima do ombro: o Polo parado no guarda-corpo olhando o rio lá embaixo ("a vontade era sumir") — o plano mais baixo em energia da série',
  cam([0.9, 2.4, -0.5], fov=58, roll=2), cam([1.5, 3.0, -1.2], fov=52, roll=-1), [2.45, 0.5, -2.6], [2.5, -0.2, -2.7],
  {'tipo': 'livre', 'x': 2.2, 'z': -2.4, 'vista': 'costas', 'd': {'armL': 30, 'bendL': 90, 'armR': 30, 'bendR': 90, 'handL': 'fist', 'handR': 'fist'}, 'lean': 6}, {'expr': 'sad'}, ease='out', exp=1.5, sfx=['vento', 'batida'], cena='ponte', hora='noite')
S('s18_metro_chega', 37.9, 40.2, 'METRÔ 5H (noite) — DOLLY LATERAL na plataforma acompanhando o Polo que passa na frente da estação ("às cinco da manhã")',
  cam([-3.5, 1.15, 3.4], fov=56, roll=-1), cam([-3.5, 1.15, -2.2], fov=56, roll=1), [-0.6, 1.05, 3.2], [-0.6, 1.05, -2.4],
  {'tipo': 'correr', 'corre': False, 'vista': 'lado', 'x0': -0.6, 'z0': 3.3, 'x1': -0.6, 'z1': -2.5, 'passo': 1.35, 'sentido': -1, 'inclina': 5}, {'expr': 'neutral'}, ease='lin', exp=1.0, shake=(0.04, 0.1), sfx=['whoosh', 'passos', 'trem_ao_longe'], cena='metro', hora='noite')
S('s19_metro_fila', 40.2, 42.4, 'DOLLY RENTE à fila gigante: silhuetas encolhidas de frio, braços cruzados, tremendo ("uma fila gigante")',
  cam([-1.0, 1.1, 0.0], fov=64, roll=-2), cam([-1.0, 1.0, -6.4], fov=64, roll=2), [1.4, 1.1, -2.0], [1.4, 1.1, -8.4], {'tipo': 'livre', 'x': 0.0, 'z': 0.0}, ease='lin', exp=1.0, shake=(0.04, 0.1), sfx=['whoosh', 'tremor', 'trem_ao_longe'], cena='metro', hora='noite', semPolo=True,
  fila={'x': 1.45, 'z0': -1.2, 'z1': -15.0, 'n': 14, 'seed': 7, 'vista': 'lado', 'face': -1, 'tremor': 1.0})
S('s20_metro_frio', 42.4, 44.9, 'Close de lado na fila: gente morrendo de frio esperando o primeiro trem ("e nenhuma padaria aberta" vem logo depois)',
  cam([0.2, 0.95, -4.8], fov=54, roll=2), cam([0.0, 1.05, -8.2], fov=50, roll=-2), [1.45, 1.15, -5.5], [1.45, 1.2, -9.0], {'tipo': 'livre', 'x': 0.0, 'z': 0.0}, ease='inOut', exp=1.6, shake=(0.04, 0.1), sfx=['tremor', 'trem_ao_longe', 'vento'], cena='metro', hora='noite', semPolo=True,
  fila={'x': 1.45, 'z0': -1.2, 'z1': -15.0, 'n': 14, 'seed': 7, 'vista': 'lado', 'face': -1, 'tremor': 1.4})
S('s21_metro_estalo', 44.9, 47.9, 'CLOSE NO POLO — O ESTALO: macro fechado, olhar determinado (sobrancelhas para baixo) com a fila atrás dele; nenhuma padaria aberta',
  cam([-0.4, 1.2, -0.2], fov=50, roll=3), cam([-0.4, 1.23, -0.95], fov=40, roll=-2), [-0.4, 1.22, -2.0], [-0.4, 1.25, -2.0],
  {'macro': True, 'tipo': 'livre', 'x': -0.4, 'z': -2.0, 'd': {'armL': 10, 'bendL': 16, 'armR': 10, 'bendR': 16}, 'boca': 'voz', 'bocaMax': 0.25}, {'expr': 'angry', 'olhar': [0, -0.1]}, ease='in', exp=1.6, shake=(0.05, 0.12), sfx=['whoosh', 'impacto', 'coracao'], cena='metro', hora='noite',
  fila={'x': 1.45, 'z0': -1.2, 'z1': -15.0, 'n': 14, 'seed': 7, 'vista': 'lado', 'face': -1, 'tremor': 1.0})

# ================================================================== 7. VIRADA DO CAFÉ — cozinha → metrô (dia)
S('s22_cozinha_compra', 47.9, 50.0, 'COZINHA (noite) — saldo cai para R$ 0: os três pacotes na mesa (pó de café, açúcar, copinhos); dolly baixo',
  cam([-1.5, 0.75, 3.3], fov=58, roll=-3), cam([-0.6, 0.95, 2.9], fov=52, roll=2), [0.3, 0.95, 0.3], [0.4, 0.95, 0.2],
  {'tipo': 'livre', 'x': -0.1, 'z': 0.95, 'd': {'armL': 40, 'bendL': 30, 'armR': 50, 'bendR': 26}, 'lean': 8, 'boca': 'voz'}, {'expr': 'neutral', 'olhar': [0.6, 0.3]}, ease='out', exp=1.6, sfx=['whoosh', 'sacola', 'moedas'], cena='cozinha', hora='noite',
  props={'cafe': True})
S('s23_cozinha_cafe', 50.0, 52.0, 'PLONGÉE na mesa: o Polo prepara o café — o bule ao lado do pó e do açúcar ("pó de café, açúcar")',
  cam([0.2, 2.2, 2.2], fov=56, roll=-3), cam([0.35, 1.95, 1.8], fov=50, roll=2), [0.5, 0.85, 0.45], [0.55, 0.85, 0.4],
  {'tipo': 'livre', 'x': 0.0, 'z': 0.95, 'd': {'armL': 40, 'bendL': 30, 'armR': 70, 'bendR': 50}, 'kf': {'armR': [[0, 50], [1.0, 82], [2.0, 62]]}, 'lean': 10, 'boca': 'voz'}, {'expr': 'happy', 'olhar': [0.6, 0.4]}, ease='inOut', exp=1.8, sfx=['whoosh', 'cafe_coando', 'colher'], cena='cozinha', hora='noite',
  props={'cafe': True})
S('s24_cozinha_copinhos', 52.0, 53.4, 'MACRO nos copinhos descartáveis empilhados ("e copinho descartável"); a luz do pendente aquece o quadro',
  cam([0.0, 1.05, 1.0], fov=44, roll=3), cam([0.35, 1.0, 0.6], fov=40, roll=-2), [0.74, 0.86, -0.08], [0.72, 0.86, -0.1],
  {'tipo': 'livre', 'x': -0.2, 'z': 1.2, 'd': {'armL': 40, 'bendL': 30, 'armR': 20, 'bendR': 24}, 'boca': 'voz'}, {'expr': 'happy'}, ease='in', exp=1.5, sfx=['whoosh', 'plastico'], cena='cozinha', hora='noite',
  props={'cafe': True})
S('s25_metro_vende', 53.4, 55.7, 'METRÔ (dia) — o Polo entrega copinhos de café quente na mesinha da estação; o saldo sobe em âmbar/dourado ("em duas horas, eu vendi tudo")',
  cam([-1.4, 1.15, -0.4], fov=58, roll=-2), cam([-0.9, 1.12, -1.0], fov=52, roll=2), [0.9, 1.0, -3.2], [0.9, 1.05, -3.2],
  {'tipo': 'livre', 'x': 0.9, 'z': -3.45, 'd': {'armL': 40, 'bendL': 30, 'armR': 72, 'bendR': 40, 'handR': 'open'}, 'kf': {'armR': [[0, 60], [0.6, 88], [1.4, 66], [2.2, 90]]}, 'boca': 'voz'}, {'expr': 'happy', 'olhar': [-0.6, 0.1]}, ease='inOut', exp=1.7, sfx=['whoosh', 'moedas', 'moedas', 'ambiente_metro'], cena='metro', hora='dia',
  props={'mesaVenda': {'x': 0.9, 'z': -3.0}, 'copo': {'lado': 1, 'dy': 0.0, 'esc': 1.5}},
  figurantes=[{'cast': 'gelo2', 'x': 1.75, 'z': -2.35, 'tremor': 0.2, 'd': {'back': True, 'face': 0, 'armL': 20, 'bendL': 20, 'armR': 80, 'bendR': 30, 'handR': 'open', 'expr': 'happy'}}],
  fila={'x': 2.15, 'z0': -4.2, 'z1': -12.0, 'n': 7, 'seed': 11, 'vista': 'lado', 'face': 1, 'tremor': 0.2})
S('s26_volta_barraco', 55.7, 58.0, 'QUARTO (dia) — "voltei pro barraco": o Polo entra pela porta (ainda aberta) e a câmera, na altura do peito, vai junto; R$ 65 no bolso',
  cam([0.3, 1.3, 3.0], fov=62, roll=-3), cam([0.5, 1.25, 2.85], fov=56, roll=2), [-1.9, 1.1, 1.5], [-1.1, 1.1, 1.1],
  {'tipo': 'correr', 'corre': False, 'vista': 'lado', 'x0': -2.35, 'z0': 2.05, 'x1': -0.3, 'z1': 1.3, 'passo': 1.3, 'sentido': 1, 'inclina': 3}, {'expr': 'neutral'}, ease='out', exp=1.6, sfx=['whoosh', 'passos', 'porta_abre'], cena='quarto', hora='dia',
  props={'aviso': True, 'porta': 0.9, 'corredor': True})
S('s27_sessenta_e_cinco', 58.0, 60.5, 'ALTURA DOS OLHOS, cintura para cima: Polo mostra os R$ 65 (50 + 10 + 5); o saldo sobe em dourado e o aluguel vira FALTAM R$ 535 (3 DIAS)',
  cam([0.75, 1.15, 2.3], fov=52, roll=-2), cam([0.55, 1.1, 1.75], fov=46, roll=1), [0.4, 1.08, -0.2], [0.4, 1.08, -0.2],
  {'tipo': 'livre', 'x': 0.15, 'z': -0.2, 'd': {'armL': 10, 'bendL': 16, 'armR': 66, 'bendR': 100, 'handR': 'fist'}, 'kf': {'armR': [[0, 12], [0.5, 66]], 'bendR': [[0, 18], [0.5, 100]]}, 'lean': 6, 'boca': 'voz'},
  {'expr': 'happy', 'olhar': [0.15, 0.4]}, ease='inOut', exp=1.8, sfx=['whoosh', 'moedas', 'subida'], cena='quarto', hora='dia',
  props={'aviso': False, 'porta': 0, 'notas': {'total': 65, 'lado': 1, 'esc': 1.0, 'dy': 0.03, 'abre': 0.5, 'leque': 0.36}})
S('s28_so_tres_dias', 60.5, 63.2, 'Câmera encosta na porta: o aviso vermelho continua lá, e o Polo, de lado, encara o papel ("ainda faltam 535... e só três dias")',
  cam([0.6, 1.3, 0.7], fov=56, roll=-3), cam([-0.1, 1.3, 0.9], fov=48, roll=2), [-2.3, 1.38, 1.8], [-2.3, 1.38, 1.8],
  {'tipo': 'livre', 'x': -1.0, 'z': 0.75, 'vista': 'lado', 'd': {'face': -1, 'armL': 10, 'bendL': 16, 'armR': 10, 'bendR': 16, 'tilt': 3}, 'boca': 'voz'}, {'expr': 'neutral'}, ease='inOut', exp=1.8, sfx=['whoosh', 'batida', 'ambiente'], cena='quarto', hora='dia',
  props={'aviso': True, 'porta': 0, 'corredor': False})
S('s29_final_1', 63.2, 66.4, 'ENCERRAMENTO — ALTURA DOS OLHOS, cintura para cima: Polo calmo e firme segurando os R$ 65; a pergunta fica no topo, longe do chapéu',
  cam([0.6, 1.2, 1.5], fov=46, roll=-1), cam([0.55, 1.2, 1.2], fov=42, roll=1), [0.8, 1.42, -1.5], [0.8, 1.42, -1.5],
  {'tipo': 'livre', 'x': 0.5, 'z': -1.5, 'd': {'armL': 10, 'bendL': 16, 'armR': 60, 'bendR': 100, 'handR': 'fist'}, 'lean': 3, 'boca': 'voz', 'bocaMax': 0.3}, {'expr': 'neutral', 'olhar': [0, -0.02]}, ease='out', exp=1.4, shake=(0.02, 0.1), sfx=['whoosh', 'ambiente'], cena='quarto', hora='dia',
  props={'aviso': False, 'porta': 0, 'notas': {'total': 65, 'lado': 1, 'esc': 0.9, 'dy': 0.03, 'abre': 0.01, 'leque': 0.34}})
S('s30_final_2', 66.4, DUR, 'Último plano: push-in lento até o peito; expressão firme e realista, espelho do quarto atrás (emenda no macro do 0:00)',
  cam([0.55, 1.2, 1.2], fov=42, roll=1), cam([0.5, 1.22, 0.85], fov=38, roll=-1), [0.8, 1.42, -1.5], [0.75, 1.45, -1.5],
  {'tipo': 'livre', 'x': 0.5, 'z': -1.5, 'd': {'armL': 10, 'bendL': 16, 'armR': 60, 'bendR': 100, 'handR': 'fist'}, 'lean': 3, 'boca': 'voz', 'bocaMax': 0.3}, {'expr': 'neutral', 'olhar': [0, -0.02]}, ease='in', exp=1.5, shake=(0.01, 0.1), sfx=['ambiente', 'whoosh_loop'], cena='quarto', hora='dia',
  props={'aviso': False, 'porta': 0, 'notas': {'total': 65, 'lado': 1, 'esc': 0.9, 'dy': 0.03, 'abre': 0.01, 'leque': 0.34}})

cfg = {'nome': 'Série "O Aluguel do Seu Agenor" — Ep. 1: R$ 17 e 4 Dias pro Despejo',
  'premissa': 'Polo quer voltar pra casa. Aqui "casa" é o barraco que ele está prestes a perder. AFASTA: o aviso de despejo (s01–s07), a carteira com R$ 17 e a geladeira vazia (s08–s11), o mercado (s12–s14) e a ponte onde quase desiste (s15–s17). APROXIMA: o estalo na fila do metrô (s18–s21), o café (s22–s25) e a volta ao barraco com R$ 65 (s26–s30).',
  'cena': 'quarto', 'timeOfDay': 'dia', 'fps': 30, 'duracao': DUR, 'unidades': 'metros; 1 u = 1 m; Polo mede 1,75 m',
  'audio': 'ep5_agenor_ep1/input/voiceover_original.wav (somente leitura) — 70,03 s, 24 kHz mono; 2101 quadros a 30 fps', 'fala': FALA, 'shots': shots}
json.dump(cfg, open('motor3d/shots/serie_ep1.json', 'w'), ensure_ascii=False, indent=1)
print(len(shots), 'shots;', 'maior plano', max(s['t1'] - s['t0'] for s in shots), 's; fim', shots[-1]['t1'])
for a, b in zip(shots, shots[1:]): assert abs(a['t1'] - b['t0']) < 1e-9, (a['id'], b['id'])
