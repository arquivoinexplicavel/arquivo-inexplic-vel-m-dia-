#!/usr/bin/env python3
"""Gera motor3d/shots/cheiro_vo_nair.json (61 shots) a partir de work/plano_cortes.json (tempos reais da narração) + tabela de direção abaixo.
Câmera: órbita ao redor do alvo (az em graus, dist e y em metros). Regras do canal: corte a cada 2-3 s, nunca câmera parada, Polo nunca estático."""
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
PL = json.load(open('work/plano_cortes.json', encoding='utf-8')); FALA = json.load(open('work/fala.json'))
ST = {'rua': (0.8, -3.0), 'praca': (0.0, 0.0), 'mercado': (0.0, 0.3), 'beco': (0.0, 0.0), 'cozinha': (-0.35, 0.2)}
HEAD = 1.5          # altura do rosto do Polo (m)

def cam(az0, az1, d0, d1, y0, y1, fov=(60, 54), roll=(0, 0)):
    return ({'fov': fov[0], 'roll': roll[0], 'orbita': {'az': az0, 'dist': d0, 'y': y0}}, {'fov': fov[1], 'roll': roll[1], 'orbita': {'az': az1, 'dist': d1, 'y': y1}})
def pos(a, b, fov=(60, 54), roll=(0, 0)): return ({'fov': fov[0], 'roll': roll[0], 'pos': a}, {'fov': fov[1], 'roll': roll[1], 'pos': b})

HE = lambda lean=12, **k: dict({'tipo': 'heroi', 'leanMax': lean}, **k)
CM = lambda **k: dict({'tipo': 'calmo', 'macro': True}, **k)
CL = lambda **k: dict({'tipo': 'calmo'}, **k)
def AND(cena, dx0, dx1, dz=0.0): sx, sz = ST[cena]; return {'tipo': 'andar', 'x0': sx + dx0, 'x1': sx + dx1, 'z': sz + dz, 'ease': 'inOut'}
def COR(cena, dx0, dz0, dx1, dz1, vista='lado', corre=True): sx, sz = ST[cena]; return {'tipo': 'correr', 'x0': sx + dx0, 'z0': sz + dz0, 'x1': sx + dx1, 'z1': sz + dz1, 'vista': vista, 'corre': corre, 'ease': 'inOut'}

D = {}   # id -> dict(cam=(start,end), look=(y0,y1[,dx,dz]), pose, face, extra)
def S(sid, camp, look, pose, face=None, **extra): D[sid] = dict(cam=camp, look=look, pose=pose, face=face or {}, extra=extra)

# ---------------- rua de dia (0-19,1)
S('s01_nariz', cam(-25, 8, 1.5, 0.95, 1.55, 1.55, (58, 48)), (1.52, 1.55), CM(), {'expr': 'happy'}, ease='in', easeExp=1.6)
S('s02_fuba', cam(18, -8, 4.6, 3.0, 0.45, 0.9, (68, 58), (4, -3)), (1.0, 1.25), HE(14), {'expr': 'happy'}, luzFill=1.2, luzFillCor='#ffc860')
S('s03_geral', cam(-38, -18, 7.5, 10.0, 1.3, 5.2, (62, 56), (-2, 2)), (0.9, 0.9), HE(6), {'expr': 'neutral'})
S('s04_memoria', cam(8, -6, 0.95, 0.72, 1.55, 1.56, (50, 42)), (1.55, 1.56), CM(), {'expr': 'happy', 'olhar': [0.3, 0.1]}, luzFill=3.0, luzFillCor='#ffb347', vinheta=0.3)
S('s05_problema', cam(-22, -8, 3.4, 2.0, 0.9, 1.25, (64, 52)), (1.2, 1.35), HE(10), {'expr': 'worried', 'olhar': [0.4, 0.2]})
S('s06_perdido', cam(32, -32, 3.2, 3.2, 1.35, 1.35, (58, 58), (3, -3)), (1.2, 1.2), HE(8), {'expr': 'worried'})
S('s07_so_cheiro', cam(22, 0, 1.25, 0.8, 1.5, 1.5, (56, 46)), (1.52, 1.52), CM(), {'expr': 'neutral', 'olhar': [0.0, 0.25]})
S('s08_segue', cam(62, 22, 3.6, 2.9, 0.35, 0.55, (68, 60), (-3, 2)), (0.95, 1.1), AND('rua', -2.2, 2.2), {'expr': 'happy'}, handheld=True)
S('s09_escurecer', cam(-12, 10, 3.6, 2.5, 1.0, 1.1, (62, 54)), (1.2, 1.3), HE(8), {'expr': 'worried'}, vinheta=0.2)
# ---------------- praça ao entardecer (21,9-35,6)
S('s10_pista1', cam(26, 0, 4.6, 3.0, 0.4, 0.85, (66, 56), (4, 0)), (1.1, 1.25), HE(14), {'expr': 'happy'})
S('s11_crianca', cam(-42, -12, 5.0, 3.6, 1.15, 1.2, (62, 54)), (1.0, 1.1), HE(8), {'expr': 'surprised', 'olhar': [0.8, 0.1]},
  figurantes=[{'cast': 'menino', 'x': 2.4, 'z': -0.3, 'tamanho': 1.0, 'd': {'expr': 'happy', 'face': -0.8, 'armL': 150, 'bendL': 8, 'handL': 'point'}, 'tremor': 0.0}], props={'bolo': {'x': 2.15, 'y': 0.7, 'z': -0.2}})
S('s12_corre', cam(20, -12, 5.2, 3.4, 0.6, 0.9, (66, 56), (3, -3)), (1.0, 1.1), COR('praca', -2.4, 0.8, 2.6, -0.4), {'expr': 'happy'}, handheld={'amp': 0.012, 'fim': 0.03}, segue=True)
S('s13_so_pao', cam(-12, 4, 2.7, 2.0, 1.1, 1.2, (58, 50)), (1.25, 1.35), CL(), {'expr': 'sad'}, vinheta=0.25)
S('s14_pista2', cam(44, 14, 4.4, 3.0, 0.45, 0.9, (66, 56), (3, -2)), (1.1, 1.2), HE(14), {'expr': 'happy'})
S('s15_farinha', pos([0.2, 2.4, 2.4], [0.4, 2.1, 1.6], (58, 52), (-6, 6)), (0.0, 0.0, 0.2, -0.6), HE(), {}, semPolo=True,
  props={'farinha': {'x0': -1.4, 'z0': 2.0, 'x1': 1.6, 'z1': -1.4, 'cresce': 1.0}}, lookAbs=[0.2, 0.0, -0.4])
S('s16_trilha', cam(28, 10, 4.0, 3.2, 0.3, 0.5, (70, 60), (-3, 2)), (0.9, 1.0), AND('praca', -2.3, 2.1), {'expr': 'happy'},
  props={'farinha': {'x0': -2.2, 'z0': 0.0, 'x1': 2.0, 'z1': 0.0, 'cresce': 0.01}}, handheld=True)
# ---------------- rua ao entardecer (35,6-44,2)
S('s17_pista3', cam(-28, 4, 4.6, 3.0, 0.4, 0.85, (66, 56), (4, 0)), (1.1, 1.25), HE(14), {'expr': 'happy'})
S('s18_panela', cam(30, 12, 3.2, 2.2, 1.2, 1.3, (60, 50), (-3, 2)), (1.35, 1.45), CL(), {'expr': 'surprised', 'olhar': [0.9, 0.2]})
S('s19_janela', cam(50, 8, 4.4, 3.0, 0.5, 0.9, (66, 56), (3, -2)), (1.0, 1.1), AND('rua', -2.0, 1.6), {'expr': 'worried'}, handheld=True)
S('s20_loja', cam(-8, 6, 3.2, 2.4, 1.1, 1.2, (60, 52), (2, -2)), (1.15, 1.2), HE(6), {'expr': 'sad'}, props={'panelas': {'x': 3.2, 'y': 1.2, 'z': -4.2, 'esc': 1.4}})
# ---------------- mercado (44,2-58)
BOL = {'bolos': {'x': 1.8, 'z': -1.6, 'rot': -0.3}}
S('s21_dez', cam(30, 8, 3.6, 2.6, 0.8, 1.0, (64, 54), (3, 0)), (1.1, 1.2), HE(10), {'expr': 'surprised'}, props=BOL)
S('s22_vinte', cam(-30, -8, 3.4, 2.4, 0.9, 1.0, (64, 54), (-3, 0)), (1.1, 1.2), HE(10), {'expr': 'surprised'}, props=BOL)
S('s23_cinquenta', cam(24, -24, 3.8, 6.4, 1.0, 2.6, (66, 60), (3, -3)), (1.0, 1.0), HE(6), {'expr': 'surprised'}, props=BOL)
S('s24_nao_esse1', cam(-14, 8, 1.4, 0.95, 1.5, 1.5, (56, 46), (-3, 3)), (1.5, 1.52), CM(), {'expr': 'worried', 'olhar': [0.5, 0.2]}, props=BOL)
S('s25_nao_esse2', cam(35, -35, 2.8, 2.8, 1.3, 1.3, (60, 60), (4, -4)), (1.2, 1.2), HE(8), {'expr': 'worried'}, props=BOL, handheld=True)
S('s26_nao_esse3', cam(-10, 6, 2.6, 1.8, 1.0, 1.35, (60, 50)), (1.3, 1.4), CM(), {'expr': 'sad'}, props=BOL, vinheta=0.3)
S('s27_suspiro', cam(14, -6, 4.8, 3.4, 1.4, 1.2, (60, 54)), (1.1, 1.2), CL(), {'expr': 'sad'}, props=BOL)
# ---------------- beco à noite (58-74,8)
S('s28_sol_some', cam(-26, 6, 4.2, 2.8, 0.4, 0.9, (66, 56), (3, -3)), (1.1, 1.25), HE(8), {'expr': 'worried'}, vinheta=0.3)
S('s29_sem_cheiro', cam(18, -2, 1.3, 0.9, 1.5, 1.5, (56, 46)), (1.5, 1.5), CM(), {'expr': 'neutral', 'olhar': [0.0, 0.3]}, vinheta=0.35)
S('s30_ouvido', cam(70, 52, 1.1, 0.8, 1.55, 1.55, (52, 44), (4, -2)), (1.55, 1.55), CM(), {'expr': 'surprised', 'olhar': [-0.6, 0.0]}, vinheta=0.4, luzFill=1.2, luzFillCor='#ffb070')
S('s31_lembrou', cam(-12, 10, 1.2, 0.8, 1.52, 1.55, (54, 44)), (1.52, 1.55), CM(), {'expr': 'happy', 'olhar': [0.4, -0.2]}, luzFill=2.4, luzFillCor='#ffb347', vinheta=0.3)
# ---------------- flashback: cozinha (68,3-74,8)  — a vó mexe a massa
VOCZ = {'x': 1.55, 'z': -0.55, 'expr': 'happy', 'mexe': True, 'mexeHz': 1.6}
TIG = {'tigela': {'x': 1.55, 'y': 0.76, 'z': -0.12, 'esc': 1.4, 'mexe': True, 'hz': 1.6}}
S('s32_tres_voltas', cam(-12, 10, 2.9, 2.3, 1.15, 1.2, (56, 46), (-3, 3)), (1.0, 1.15), CL(), {}, semPolo=True, vo=dict(VOCZ), props=TIG, ambiente=None, lookAbs=[1.55, None, -0.45])
S('s33_uma_direita', cam(26, 8, 3.0, 2.4, 1.1, 1.2, (56, 46), (3, -3)), (0.95, 1.05), CL(), {}, semPolo=True, vo=dict(VOCZ, mexeHz=-1.6), props=dict(TIG, tigela=dict(TIG['tigela'], hz=-1.6)), lookAbs=[1.55, None, -0.45])
S('s34_toc', cam(4, -4, 1.7, 1.3, 1.15, 1.0, (50, 40)), (0.85, 0.82), CL(), {}, semPolo=True, vo=dict(VOCZ), props=TIG, lookAbs=[1.55, None, -0.12], shake=[{'frames': 3, 'amp': 0.02, 'em': 0.1}, {'frames': 3, 'amp': 0.02, 'em': 0.75}, {'frames': 3, 'amp': 0.02, 'em': 1.05}, {'frames': 3, 'amp': 0.02, 'em': 1.55}])
# ---------------- beco: corrida e o som (74,8-83)
S('s35_corre', cam(-56, -22, 3.4, 2.6, 0.35, 0.6, (70, 60), (-4, 3)), (0.9, 1.0), COR('beco', -0.6, -2.5, 0.2, 2.0, 'frente'), {'expr': 'worried'}, handheld={'amp': 0.015, 'fim': 0.035}, segue=True)
S('s36_curva', cam(30, 8, 3.0, 2.2, 0.7, 1.0, (64, 54), (3, 0)), (1.2, 1.25), HE(14), {'expr': 'worried', 'olhar': [-0.6, 0.0]}, shake={'frames': 5, 'amp': 0.05, 'roll': 1.5, 'em': 0.0})
S('s37_orelha', cam(-30, -8, 1.5, 1.0, 1.5, 1.5, (56, 46), (-2, 2)), (1.5, 1.5), CM(), {'expr': 'surprised', 'olhar': [0.7, 0.0]}, vinheta=0.3)
S('s38_toc_longe', cam(-8, 8, 3.4, 4.6, 1.0, 1.2, (62, 66), (-2, 2)), (1.2, 1.3), HE(6), {'expr': 'surprised', 'olhar': [0.8, 0.1]}, vinheta=0.3)
S('s39_janela', cam(-60, -12, 3.8, 2.4, 0.45, 1.1, (72, 56), (-4, 3)), (0.9, 1.15), COR('beco', -1.2, -1.0, 0.8, 1.6, 'lado'), {'expr': 'happy'}, handheld=True, luzFill=3.0, luzFillCor='#ffd070')
# ---------------- cozinha: reencontro (83-128,68)
S('s40_cheiro', cam(10, -8, 2.8, 1.8, 1.3, 1.5, (62, 50)), (1.35, 1.5, -0.35, 0.2), CL(), {'expr': 'happy', 'olhar': [0.4, 0.0]}, luzFill=3.5, luzFillCor='#ffc070', vo=dict(VOCZ, x=1.55, z=-0.55), props=TIG)
S('s41_era_ela', cam(-18, 6, 2.7, 2.1, 1.3, 1.4, (54, 46), (-3, 3)), (1.3, 1.4), CL(), {}, semPolo=True, vo=dict(VOCZ), props=TIG, lookAbs=[1.55, None, -0.45])
S('s42_rosto', cam(14, -6, 1.9, 1.5, 1.45, 1.5, (50, 42)), (1.45, 1.5), CL(), {}, semPolo=True, vo=dict(VOCZ, fala=False, mexe=True), props=TIG, vinheta=0.2, lookAbs=[1.55, None, -0.45])
S('s43_massa', cam(-24, 8, 2.6, 2.1, 1.1, 1.25, (60, 50), (3, -3)), (1.0, 1.15), CL(), {}, semPolo=True, vo=dict(VOCZ), props=TIG, lookAbs=[1.55, None, -0.45])
S('s44_nem_olhou', cam(18, 6, 3.4, 3.3, 1.8, 1.7, (62, 54)), (1.05, 1.05), CL(x=0.5, z=0.55), {'expr': 'worried'}, vo=dict(VOCZ), props=TIG, handheld=True, lookAbs=[0.75, None, -0.1])
S('s45_disse', cam(-8, 6, 3.4, 3.3, 1.8, 1.7, (58, 52)), (1.05, 1.05), CL(x=0.5, z=0.55), {'expr': 'neutral', 'olhar': [0.5, 0.0]}, vo=dict(VOCZ, mexe=False, olhar=[-0.3, -0.35]), props=TIG, vinheta=0.25, lookAbs=[0.75, None, -0.1])
S('s46_demorou', cam(8, -8, 2.0, 1.6, 1.45, 1.5, (52, 44)), (1.45, 1.5), CL(), {}, semPolo=True, vo=dict(VOCZ, mexe=False, fala=True, olhar=[0.0, -0.3]), props=TIG, vinheta=0.3, luzFill=2.0, luzFillCor='#ffd090', lookAbs=[1.55, None, -0.45])
S('s47_bolo', cam(-14, 8, 2.5, 2.0, 1.2, 1.25, (52, 44), (-3, 3)), (1.1, 1.2), CL(), {}, semPolo=True,
  vo=dict(VOCZ, mexe=False, armR=70, bendR=60, olhar=[-0.4, 0.0]), props={'bolo': {'modo': 'mao', 'dono': 'vo', 'esc': 1.6}}, lookAbs=[1.55, None, -0.45])
S('s48_sem_perg', cam(26, 8, 3.4, 3.3, 1.8, 1.7, (60, 52), (3, -2)), (1.05, 1.05), CL(x=0.5, z=0.55), {'expr': 'surprised', 'olhar': [0.5, 0.0]}, vo=dict(VOCZ, mexe=False, armR=70, bendR=60, olhar=[-0.4, 0.0]), props={'bolo': {'modo': 'mao', 'dono': 'vo', 'esc': 1.6}}, lookAbs=[0.75, None, -0.1])
S('s49_nota', cam(-16, 8, 1.6, 1.1, 1.3, 1.25, (54, 46), (-3, 3)), (1.25, 1.2), CL(), {'expr': 'worried'}, props={'nota': {'modo': 'mao', 'lado': 1, 'esc': 2.0}}, handheld=True)
S('s50_devolve', cam(-20, 10, 3.4, 3.3, 1.8, 1.7, (54, 46), (3, -3)), (1.05, 1.05), CL(x=0.5, z=0.55), {'expr': 'surprised'}, vo=dict(VOCZ, mexe=False, armR=70, bendR=60), props={'bolo': {'modo': 'mao', 'dono': 'vo', 'esc': 1.6}, 'nota': {'modo': 'mao', 'lado': 1, 'esc': 2.0}}, lookAbs=[0.75, None, -0.1])
S('s51_comeu', cam(14, -4, 1.7, 1.2, 1.45, 1.5, (52, 44)), (1.5, 1.5), CM(), {'expr': 'happy'}, props={'bolo': {'modo': 'mao', 'dono': 'polo', 'lado': 1, 'esc': 1.6}})
S('s52_primeira', cam(-20, -4, 3.4, 3.3, 1.8, 1.7, (60, 52)), (1.05, 1.05), CL(x=0.5, z=0.55), {'expr': 'happy'}, vo=dict(VOCZ, x=1.55, z=-0.55, mexe=False), lookAbs=[0.75, None, -0.1])
S('s53_parou', cam(26, 10, 3.0, 2.5, 0.9, 1.0, (64, 56), (3, -2)), (0.95, 1.0), AND('cozinha', -0.5, 0.0), {'expr': 'happy'})
S('s54_entendeu', cam(-10, 6, 1.3, 0.9, 1.5, 1.52, (52, 44)), (1.52, 1.52), CM(), {'expr': 'happy', 'olhar': [0.0, 0.05]}, vinheta=0.3)
S('s55_casa', cam(10, -10, 1.6, 1.15, 1.45, 1.5, (50, 44), (2, -2)), (1.5, 1.5), CM(), {'expr': 'happy'}, vinheta=0.35, luzFill=2.0, luzFillCor='#ffc070')
S('s56_era_ela', cam(18, -12, 3.4, 3.3, 1.8, 1.7, (60, 52)), (1.05, 1.05), CL(x=0.5, z=0.55), {'expr': 'happy', 'olhar': [0.8, 0.0]}, vo=dict(VOCZ, mexe=False, fala=False, expr='happy', olhar=[-0.7, 0.0]), props=TIG, luzFill=1.5, luzFillCor='#ffc878', lookAbs=[0.75, None, -0.1])
S('s57_sorriu', cam(-6, 8, 2.0, 1.6, 1.45, 1.45, (52, 44)), (1.45, 1.45), CL(), {}, semPolo=True, vo=dict(VOCZ, mexe=False, expr='happy', olhar=[0.0, 0.0]), props=TIG, vinheta=0.3, lookAbs=[1.55, None, -0.45])
S('s58_caminho', cam(12, -6, 3.4, 3.3, 1.8, 1.7, (58, 50)), (1.05, 1.05), CL(x=0.5, z=0.55), {'expr': 'happy', 'olhar': [0.8, 0.0]}, vo=dict(VOCZ, mexe=False, fala=True, olhar=[-0.7, 0.0]), props=TIG, lookAbs=[0.75, None, -0.1])
S('s59_cafe', cam(8, -6, 1.7, 1.3, 1.2, 1.1, (54, 46)), (0.85, 0.9), CL(), {}, semPolo=True, vo=dict(VOCZ, mexe=False, olhar=[0.0, -0.3]), props={'cafe': {'x': 1.15, 'y': 0.76, 'z': 0.05, 'esc': 1.6}}, lookAbs=[1.15, None, 0.0])
S('s60_pergunta', cam(-6, 6, 3.0, 2.4, 1.3, 1.3, (56, 50)), (1.2, 1.25), CL(), {'expr': 'happy'}, vinheta=0.25)
S('s61_final', cam(14, -4, 2.2, 1.5, 1.35, 1.45, (54, 46), (2, -2)), (1.45, 1.5), CM(), {'expr': 'happy', 'olhar': [0.9, 0.1]}, vinheta=0.3)

# ---------------- NPCs (figurantes): cards 2D no mundo 3D. P = parado (de frente, balança leve); W = anda de (x0,z0) a (x1,z1) de lado.
def P(cast, x, z, tam=1.0, tremor=0.25, **d): return {'cast': cast, 'x': x, 'z': z, 'tamanho': tam, 'tremor': tremor, 'd': d}
def W(cast, x0, z0, x1, z1, tam=1.0, cad=1.7, **d): return {'cast': cast, 'x': x0, 'z': z0, 'tamanho': tam, 'tremor': 0.0, 'vai': {'x1': x1, 'z1': z1, 'cadencia': cad}, 'd': d}
FIG = {
 # rua de dia: pedestres, vizinha na calçada, motorista parado olhando
 's02_fuba': [W('mulher', -2.6, -4.6, 2.8, -4.6), P('viz1', 3.0, -2.4, expr='happy', face=-0.5)],
 's03_geral': [W('moca', -3.5, -5.0, 3.5, -5.0, cad=2.0), W('viz2', 3.0, -3.6, -2.0, -3.6, cad=1.6), P('barnabe', -2.8, -2.2, expr='neutral')],
 's05_problema': [W('terno', 2.4, -4.4, -2.4, -4.4, cad=1.9), P('mae', -2.0, -2.0, expr='neutral', face=0.4)],
 's06_perdido': [W('viz1', -3.4, -4.6, 3.4, -4.6), W('moca', 3.4, -5.4, -3.4, -5.4, cad=2.1), P('motorista', 3.2, -2.0, expr='neutral')],
 's08_segue': [W('mulher', 3.0, -5.0, -2.0, -5.0), P('menino', -2.6, -2.6, 0.9, expr='happy')],
 's09_escurecer': [W('viz2', -3.0, -4.6, 3.0, -4.6, cad=1.5), P('viz1', 2.8, -2.4, expr='sad')],
 # praça ao entardecer: gente passeando, velhinho no banco, mãe com filho
 's10_pista1': [P('barnabe', -2.6, -1.8, expr='happy'), W('moca', 2.8, -2.6, -2.8, -2.6, cad=1.8), P('mae', 2.9, -1.2, expr='happy')],
 's11_crianca': [P('mae', 3.6, -0.6, expr='worried', face=-0.6), W('viz2', -3.8, -2.4, 0.4, -2.4)],
 's12_corre': [P('barnabe', -3.0, -1.2, expr='surprised'), P('viz1', 3.3, -2.0, expr='surprised'), W('mulher', 3.6, -3.6, -3.6, -3.6, cad=1.6)],
 's13_so_pao': [P('mae', -2.2, -1.8, expr='happy'), P('menino', -1.5, -1.6, 0.85, expr='happy')],
 's14_pista2': [W('terno', -3.2, -2.8, 3.2, -2.8, cad=2.0), P('viz2', 2.6, -1.4, expr='neutral')],
 's16_trilha': [W('viz3', 3.0, -3.0, -3.0, -3.0, cad=1.7), P('moca', -3.0, -1.2, expr='happy')],
 # rua ao entardecer: lojista da loja de panelas e passantes
 's17_pista3': [W('mulher', 2.8, -4.4, -2.8, -4.4), P('viz1', -3.0, -2.2, expr='neutral')],
 's18_panela': [P('padeiraV', 3.2, -3.4, expr='happy', face=-0.5), W('viz2', -2.6, -4.4, 2.4, -4.4, cad=1.8)],
 's19_janela': [P('padeiraV', 3.0, -3.6, expr='surprised', face=-0.5), W('moca', 3.4, -5.0, -2.8, -5.0, cad=2.0)],
 's20_loja': [P('padeiraV', 3.3, -3.9, expr='happy'), P('mae', -2.4, -2.2, expr='neutral')],
 # mercado: feirante atrás da banca, fregueses, gente passando
 's21_dez': [P('padeiro2', 1.8, -2.4, 1.05, expr='happy'), W('mulher', -3.2, -1.6, 3.0, -1.6, cad=1.6), P('mae', -2.6, -0.6, expr='neutral')],
 's22_vinte': [P('padeiro2', 1.8, -2.4, 1.05, expr='surprised'), W('viz1', 3.4, -0.4, -3.2, -0.4, cad=1.7), P('barnabe', 3.0, -1.4, expr='happy')],
 's23_cinquenta': [P('padeiro2', 1.8, -2.4, 1.05, expr='happy'), W('mulher', -3.0, -0.2, 3.2, -0.2), W('gelo2', 3.4, -1.0, -3.0, -1.0, cad=1.9), P('mae', -2.4, -1.8, expr='surprised'), P('terno', 2.8, 0.6, expr='neutral')],
 's25_nao_esse2': [P('padeiro2', 1.8, -2.4, 1.05, expr='worried'), W('viz2', -3.2, -1.4, 3.0, -1.4, cad=1.5)],
 's26_nao_esse3': [P('padeiro2', 1.8, -2.4, 1.05, expr='worried', face=-0.4), P('menino', 2.6, -0.6, 0.85, expr='happy')],
 's27_suspiro': [P('padeiro2', 1.8, -2.4, 1.05, expr='neutral'), W('moca', 3.2, -1.2, -3.2, -1.2, cad=1.8), P('barnabe', -2.8, -1.6, expr='happy')],
 # beco à noite: só um vulto distante (o vazio) e uma silhueta que passa
 's28_sol_some': [W('vulto', -3.0, -4.4, 3.0, -4.4, cad=1.4)],
 's29_sem_cheiro': [P('vulto', -1.4, -5.4, 1.0, tremor=0.0)],
}
def _aperta(l, cena):   # o quadro vertical é estreito: puxa os NPCs para perto do eixo do Polo (x relativo ao palco, fator 0.55)
    sx = ST[cena][0]; r = []
    for f in l:
        f = json.loads(json.dumps(f)); f['x'] = round(sx + (f['x'] - sx) * 0.55, 3)
        if 'vai' in f: f['vai']['x1'] = round(sx + (f['vai']['x1'] - sx) * 0.55, 3)
        r.append(f)
    return r
_CENA = {sh['id']: sh['cena'] for sh in PL['shots']}
for _id, _l in FIG.items(): D[_id]['extra']['figurantes'] = _aperta(_l, _CENA[_id])

out = []
for sh in PL['shots']:
    d = D[sh['id']]; cena = sh['cena']; sx, sz = ST[cena]; x = d['extra']; l = d['look']
    cs, ce = d['cam']; ldx = l[2] if len(l) > 2 else 0.0; ldz = l[3] if len(l) > 3 else 0.0
    if x.get('segue'): look = {'segue': 'polo', 'start': [0, l[0], 0], 'end': [0, l[1], 0]}
    else:
        ax = x.get('lookAbs'); ax = ax or [sx + ldx, None, sz + ldz]
        look = {'start': [ax[0], l[0], ax[2]], 'end': [ax[0], l[1], ax[2]]}
    pose = dict(d['pose']);
    if pose['tipo'] in ('heroi', 'calmo'): pose.setdefault('x', sx); pose.setdefault('z', sz)
    s = dict(id=sh['id'], t0=sh['t0'], t1=sh['t1'], cena=cena, timeOfDay=sh['timeOfDay'], descricao=sh['descricao'], cameraStart=cs, cameraEnd=ce, lookAt=look,
             ease='out', easeExp=1.6, pose=pose, face=d['face'], sfx=sh['sfx'])
    for k, v in x.items():
        if k in ('segue', 'lookAbs') or v is None: continue
        s[k] = v
    out.append(s)
J = {'nome': 'O Cheiro da Vó Nair', 'premissa': 'Polo quer voltar pra casa. AFASTA: o sol some e o cheiro também (s28-s31). APROXIMA: lembrar do som da colher (s31), achar a janela amarela (s39) e a vó Nair (s41). Ela sabe o caminho de casa e mostra amanhã, depois do café (s58).',
     'cena': 'rua', 'timeOfDay': 'dia', 'fps': 30, 'duracao': PL['duracao'], 'audio': 'ep6_cheiro_vo_nair/input/voiceover_original.wav (somente leitura) — 128,68 s, 24 kHz mono; 3860 quadros a 30 fps',
     'cinema': {'fluidez': True, 'tinta': 'auto', 'ambiente': 'auto', 'visual': 'v3'}, 'fala': FALA, 'shots': out}
json.dump(J, open('../motor3d/shots/cheiro_vo_nair.json', 'w'), ensure_ascii=False, indent=1)
print(len(out), 'shots ->', 'motor3d/shots/cheiro_vo_nair.json')
