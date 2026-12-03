#!/usr/bin/env python3
"""Gera motor3d/shots/ep6/ep6.json (Eu Não Tenho Inimigos) com os cortes presos ao áudio tratado (ep6_inimigos/work/words.json).
Rodar da raiz: python3 ep6_inimigos/tools/gerar_shots.py
Convenção de câmera: az (graus) = posição lateral da câmera (0 = no eixo +z olhando -z; + = câmera à direita); d = distância ao alvo; y = altura.
Nunca dois cortes seguidos com o mesmo az; inclinação para baixo <= 18 graus (checada no fim); alvo sempre à altura do rosto."""
import json, math, sys
DUR = 74.333
R = lambda v: round(v, 3)
def cam(az, d, y, tgt, fov):
    az = max(-16, min(16, az)); d = d * 1.22 if d < 2.7 else d   # az limitado: fora disso a câmera cai atrás de balcão/gôndola; closes ganham respiro acima do cabelo
    r = math.radians(az); return {"fov": fov, "pos": [R(tgt[0] + math.sin(r) * d), y, R(tgt[2] + math.cos(r) * d)]}
# ----------------------------------------------------------------------------------------------------------- elenco: posições-base e poses
PS, PC = (-0.55, 0.45), (0.55, 0.40)                 # Surtado e Calmo frente a frente no salão
CLI = [("cliente0", -1.15, -0.45), ("cliente1", 1.3, -0.45), ("cliente2", 1.85, 0.85)]
POLO_BG = (1.0, -0.6)                              # Polo observa ao fundo
POLO_JUNTO = (-0.95, 0.95)                            # depois de tentar segurar o braço, fica ao lado do Surtado
FALA_S = [[0, 3.3], [4.2, 8.4], [8.8, 11.6], [33.3, 37.9], [59.7, 61.8]]
FALA_C = [[23.8, 28.0], [42.6, 47.3]]
def pose_aponta(lean=12, wob=5): return {"tipo": "livre", "lean": lean, "d": {"armR": 100, "bendR": 8, "handR": "point", "armL": 28, "bendL": 60, "handL": "fist", "headTilt": -5}, "osc": {"armR": [wob, 2.6, 0], "tilt": [1.5, 3, 0]}}
def pose_punhos(lean=10): return {"tipo": "livre", "lean": lean, "d": {"armR": 118, "bendR": 55, "handR": "fist", "armL": 118, "bendL": 55, "handL": "fist", "headTilt": -4}, "osc": {"armR": [5, 3.2, 0], "armL": [5, 3.2, 1.5], "tilt": [1.5, 3.4, 0]}}
def pose_parado(d=None, lean=0, **kw): return {"tipo": "livre", "lean": lean, "d": dict({"armL": 8, "armR": 8}, **(d or {})), **kw}
def surtado(x=PS[0], z=PS[1], pose=None, expr="furious", cast="surtado_r", fala=True, **kw):
    return {"cast": cast, "x": x, "z": z, "pose": pose or pose_aponta(), "face": {"expr": expr}, "fala": FALA_S if fala else [], **kw}
def calmo(x=PC[0], z=PC[1], expr="calm", pose=None, fala=False, **kw):
    return {"cast": "calmo", "x": x, "z": z, "pose": pose or pose_parado({"headTilt": -2}), "face": {"expr": expr}, "fala": FALA_C if fala else [], **kw}
def clientes(exp=("surprised", "worried", "surprised"), quais=(0, 1, 2)):
    out = []
    for i in quais:
        c, x, z = CLI[i]; olhar = [0.55 if x < 0 else -0.55, -0.05] if i < 2 else [0.7, 0.0]
        out.append({"cast": c, "x": x, "z": z, "baixa": True, "pose": pose_parado({"headTilt": 3 * (1 if i % 2 else -1)}), "face": {"expr": exp[i], "olhar": olhar}})
    return out
def polo_bg(expr="worried", x=POLO_BG[0], z=POLO_BG[1]): return {"tipo": "reacao", "x": x, "z": z, "_expr": expr}
SHOTS = []
def sh(t0, t1, A, B, tA, tB=None, atores=None, polo=None, polo_face="worried", **kw):
    tB = tB or tA
    s = {"id": f"s{len(SHOTS) + 1:02d}", "t0": R(t0), "t1": R(t1), "ease": "inOut", "cameraStart": cam(A[0], A[1], A[2], tA, A[3]), "cameraEnd": cam(B[0], B[1], B[2], tB, B[3]),
         "lookAt": {"start": tA, "end": tB}, "tint": {"tinta": "ambar", "forca": 0.22}}
    if polo is None: s["semPolo"] = True; s["pose"] = {"tipo": "livre", "x": 0, "z": 0.3}
    else: s["pose"] = polo; s["face"] = {"expr": polo_face}
    if atores: s["atores"] = atores
    s.update(kw); SHOTS.append(s)
TS = (PS[0], 1.55, PS[1]); TC = (PC[0], 1.47, PC[1]); T2 = (0.0, 1.3, 0.42)
BG = lambda: clientes()
CESTA = {"modo": "mao", "quem": "surtado_r", "dx": -0.55, "y": 0.3}
def polo_reacao(x, z, expr="worried"): return {"tipo": "reacao", "x": x, "z": z}
# ================================================================================================= 1. GANCHO (0–3,96)
sh(0.00, 1.60, (16, 5.0, 1.05, 54), (12, 4.4, 1.1, 54), (0.1, 1.25, 0.2), atores=[surtado(pose=pose_aponta(14, 6)), calmo()] + BG(), polo=polo_reacao(*POLO_BG), cesta=CESTA, feixes=0.9, sfx=["impacto", "grito"])
sh(1.60, 2.90, (-16, 2.2, 1.45, 46), (-10, 1.9, 1.5, 46), TS, atores=[surtado(pose=pose_aponta(16, 6))], cesta=CESTA, sfx=["whoosh"])
sh(2.90, 3.96, (16, 6.0, 1.2, 56), (12, 5.4, 1.2, 56), (0.15, 1.2, -0.3), atores=[surtado(), calmo()] + BG(), polo=polo_reacao(*POLO_BG), cesta=CESTA, sfx=["whoosh"])
# ================================================================================================= 2. A BRIGA (3,96–13,65)
sh(3.96, 5.95, (-24, 3.0, 0.7, 50), (-14, 2.6, 0.8, 50), TS, atores=[surtado(pose=pose_aponta(14, 7))], cesta=CESTA, sfx=["whoosh", "grito"])
sh(5.95, 7.90, (8, 4.3, 1.25, 50), (4, 3.7, 1.3, 50), (0.0, 1.32, 0.42), atores=[surtado(pose=pose_aponta(16, 8)), calmo()], cesta=CESTA, sfx=["whoosh"])
sh(7.90, 9.70, (16, 2.0, 1.35, 46), (10, 1.7, 1.4, 46), TS, atores=[surtado(pose=pose_aponta(14, 4))], cesta=CESTA, sfx=["whoosh", "grito"])
sh(9.70, 11.70, (-28, 3.2, 1.1, 50), (-22, 2.8, 1.15, 50), TS, atores=[surtado(pose=pose_punhos(14))], cesta=CESTA, sfx=["whoosh"])
sh(11.70, 13.65, (-12, 6.0, 1.6, 58), (-8, 5.4, 1.55, 58), (0.1, 1.15, -0.2), atores=[surtado(pose=pose_parado({"armR": 100, "bendR": 8, "handR": "point"}, lean=8), fala=False), calmo()] + BG(), polo=polo_reacao(*POLO_BG), cesta=CESTA, sfx=["whoosh", "silencio"])
# ================================================================================================= 3. POLO CORRE PRO MEIO (13,65–17,3)
POLO_CORRE = {"tipo": "correr", "x0": 1.3, "z0": 1.5, "x1": -0.2, "z1": 1.0, "vista": "frente", "ease": "inOut", "corre": True}
sh(13.65, 15.45, (16, 4.8, 0.9, 54), (10, 4.2, 1.0, 54), (0.35, 1.25, 0.8), atores=[surtado(pose=pose_aponta(10, 6)), calmo()], polo=POLO_CORRE, cesta=CESTA, sfx=["passos", "whoosh"])
POLO_SEGURA = {"tipo": "livre", "x": -1.0, "z": 0.7, "lean": 6, "d": {"armR": 84, "bendR": 38, "handR": "fist", "armL": 14, "bendL": 30, "handL": "open", "headTilt": -6}, "osc": {"armR": [4, 3, 0]}}
sh(15.45, 17.30, (-6, 4.8, 1.3, 54), (-2, 4.3, 1.32, 54), (-0.2, 1.3, 0.6), atores=[surtado(pose=pose_aponta(10, 3)), calmo()], polo=POLO_SEGURA, polo_face="worried", cesta=CESTA, sfx=["whoosh"])
# ================================================================================================= 4. O CALMO NÃO RECUA (17,3–28,04)
PJ = {"tipo": "livre", "x": POLO_JUNTO[0], "z": POLO_JUNTO[1], "d": {"armL": 10, "armR": 10}}
sh(17.30, 18.90, (12, 3.0, 1.2, 48), (7, 2.6, 1.25, 48), (0.55, 1.25, 0.4), atores=[surtado(pose=pose_aponta(12, 5)), calmo()], polo=PJ, cesta=CESTA, sfx=["whoosh"])
sh(18.90, 20.10, (-8, 2.1, 1.4, 44), (-4, 1.8, 1.4, 44), TC, atores=[calmo(expr="calm", pose=pose_parado({"headTilt": -2}))], bloom=1.1, sfx=["whoosh"])
CAL_RESP = pose_parado({"headTilt": -3}, kf={"shrug": [[0, 0], [0.9, 0], [1.6, 1.0], [2.5, 0.2]]})
sh(20.10, 22.60, (-4, 2.2, 1.4, 44), (4, 1.9, 1.42, 44), TC, atores=[calmo(expr="calm", pose=dict(CAL_RESP, eventos=[{"t": 0.8, "expr": "serene"}]))], bloom=1.6, halo=0.5, motas=0.4, feixes=1.0, vinheta=0.3, sfx=["whoosh", "respiro"])
sh(22.60, 25.60, (14, 2.3, 1.4, 44), (8, 2.0, 1.42, 44), TC, atores=[calmo(expr="serene", pose=pose_parado({"headTilt": -3}), fala=True)], bloom=1.5, halo=1.0, motas=1.0, feixes=1.2, vinheta=0.3, sfx=["musica_corta", "trilha_serena"])
sh(25.60, 28.04, (-12, 2.2, 1.38, 44), (-6, 1.95, 1.4, 44), TC, atores=[calmo(expr="serene", pose=pose_parado({"headTilt": -3}, eventos=[{"t": 1.9, "expr": "calm"}]), fala=True)], bloom=1.5, halo=1.2, motas=1.0, feixes=1.3, vinheta=0.3, sfx=["trilha_serena"])
# ================================================================================================= 5. O MERCADO CONGELA (28,04–37,0)
PJ2 = {"tipo": "reacao", "x": POLO_JUNTO[0], "z": POLO_JUNTO[1]}
sh(28.04, 29.40, (-16, 6.0, 1.9, 58), (-12, 5.4, 1.7, 58), (0.1, 1.0, -0.2), atores=[surtado(pose=pose_parado({"armR": 100, "bendR": 8, "handR": "point"}, lean=6), fala=False), calmo(expr="serene")] + BG(), polo=PJ2, cesta=CESTA, sfx=["silencio", "whoosh"])
sh(29.40, 31.75, (-8, 6.2, 1.3, 56), (-4, 5.6, 1.3, 56), (0.1, 1.2, -0.3), atores=BG(), polo={"tipo": "reacao", "x": -0.5, "z": 0.2}, polo_face="surprised", sfx=["whoosh"])
sh(31.75, 33.30, (-14, 2.1, 1.4, 46), (-8, 1.8, 1.45, 46), TS, atores=[surtado(pose=pose_punhos(8), expr="furious")], cesta=CESTA, sfx=["whoosh", "grito"])
S_PASSO = {"tipo": "livre", "ox": -0.2, "oz": 0.75, "lean": 16, "d": {"armR": 118, "bendR": 55, "handR": "fist", "armL": 118, "bendL": 55, "handL": "fist"}, "osc": {"tilt": [2, 3.5, 0]}}
sh(33.30, 35.30, (26, 3.2, 0.7, 50), (18, 2.5, 0.8, 50), (-0.4, 1.3, 0.5), atores=[surtado(x=-0.85, z=0.2, pose=S_PASSO), calmo()], cesta=CESTA, sfx=["passos", "whoosh", "grito"])
sh(35.30, 37.00, (10, 1.9, 1.9, 46), (6, 1.7, 1.75, 46), (-0.3, 1.32, 0.7), atores=[surtado(x=-0.2, z=0.75, pose=pose_punhos(14)), calmo()], cesta=CESTA, sfx=["whoosh"])
sh(37.00, 38.50, (-6, 4.0, 1.25, 50), (-2, 3.5, 1.3, 50), (0.15, 1.35, 0.55), atores=[surtado(x=-0.2, z=0.75, pose=pose_punhos(14)), calmo()], cesta=CESTA, sfx=["whoosh", "impacto"])
# ================================================================================================= 6. A RESPOSTA (38,5–47,9)
S_COSTAS = {"tipo": "livre", "vista": "costas", "d": {"armL": 8, "armR": 8, "headTilt": 0}}
def ots(t0, t1, camA, camB, tgtA, tgtB, **kw):
    s = {"id": f"s{len(SHOTS) + 1:02d}", "t0": R(t0), "t1": R(t1), "ease": "inOut", "cameraStart": {"fov": camA[3], "pos": list(camA[:3])}, "cameraEnd": {"fov": camB[3], "pos": list(camB[:3])},
         "lookAt": {"start": tgtA, "end": tgtB}, "tint": {"tinta": "ambar", "forca": 0.22}, "semPolo": True, "pose": {"tipo": "livre", "x": 0, "z": 0.3}}
    s.update(kw); SHOTS.append(s)
ots(38.50, 40.40, (0.0, 1.55, 3.6, 44), (0.05, 1.52, 3.2, 44), (0.45, 1.4, 0.2), (0.45, 1.4, 0.2),
    atores=[surtado(x=-0.3, z=1.3, pose=dict(S_COSTAS), expr="furious", cast="surtado_r", fala=False), calmo(x=0.5, z=0.2, expr="calm", pose=pose_parado({"headTilt": -2}))], halo=0.4, bloom=1.2, sfx=["whoosh"])
sh(40.40, 42.60, (14, 2.0, 1.35, 44), (8, 1.75, 1.37, 44), TC, atores=[calmo(expr="serene", pose=pose_parado({"headTilt": -3}))], halo=0.8, motas=0.6, bloom=1.6, feixes=1.1, vinheta=0.3, sfx=["whoosh"])
ots(42.60, 44.70, (-0.1, 1.5, 3.2, 44), (0.0, 1.48, 2.8, 44), (0.45, 1.4, 0.2), (0.45, 1.4, 0.2),
    atores=[surtado(x=-0.3, z=1.3, pose=dict(S_COSTAS), expr="furious", fala=False), calmo(x=0.5, z=0.2, expr="calm", pose=pose_parado({"headTilt": -2}), fala=True)], halo=0.7, bloom=1.4, feixes=1.1, sfx=["whoosh"])
sh(44.70, 46.65, (-18, 1.9, 1.4, 44), (-12, 1.7, 1.42, 44), TS, atores=[surtado(expr="worried", pose=pose_parado({"armR": 40, "bendR": 70, "handR": "fist", "armL": 40, "bendL": 70, "handL": "fist", "headTilt": -6}, lean=4), fala=False)], cesta=CESTA, bloom=1.0, sfx=["whoosh"])
CAL_PASSA = pose_parado({"armR": 92, "bendR": 18, "handR": "open", "headTilt": -2}, kf={"armR": [[0, 40], [0.5, 96], [1.25, 70]]})
sh(46.65, 47.90, (18, 2.8, 1.1, 46), (12, 2.5, 1.15, 46), (0.5, 1.25, 0.4), atores=[calmo(expr="calm", pose=CAL_PASSA, fala=True), surtado(expr="worried", pose=pose_parado({"headTilt": -6}), fala=False)], cesta=CESTA, halo=0.4, sfx=["whoosh"])
# ================================================================================================= 7. O SILÊNCIO E O PUNHO (47,9–58,7)
sh(47.90, 49.80, (-16, 6.0, 1.1, 58), (-12, 5.4, 1.15, 58), (0.1, 1.2, -0.2), atores=[surtado(expr="worried", pose=pose_parado({"armR": 14, "bendR": 30, "handR": "fist"}, lean=2), fala=False), calmo(expr="calm")] + BG(), polo=PJ2, cesta=CESTA, motas=0.8, feixes=1.0, sfx=["silencio"])
sh(49.80, 51.50, (12, 2.8, 1.15, 46), (8, 2.2, 1.25, 46), TS, atores=[surtado(expr="sad", pose=pose_parado({"armR": 14, "bendR": 30, "handR": "fist", "headTilt": -8}, lean=6), fala=False)], cesta=CESTA, bloom=0.9, sfx=["whoosh"])
S_PUNHO = pose_parado({"armR": 72, "bendR": 112, "handR": "fist", "armL": 10, "bendL": 25, "handL": "fist", "headTilt": -9}, lean=10)
sh(51.50, 53.20, (-12, 2.0, 1.2, 44), (-8, 1.8, 1.2, 44), (PS[0] + 0.0, 1.25, PS[1] + 0.1), atores=[surtado(expr="sad", pose=S_PUNHO, fala=False)], cesta=CESTA, bloom=0.9, sfx=["whoosh"])
S_CAI = pose_parado({"armR": 72, "bendR": 112, "handR": "fist", "armL": 10, "bendL": 25, "handL": "fist", "headTilt": -9}, lean=8, kf={"armR": [[0.1, 72], [1.9, 6]], "bendR": [[0.1, 112], [1.9, 12]], "headTilt": [[0, -9], [2, -12]]})
sh(53.20, 55.40, (-10, 2.4, 1.1, 44), (-6, 3.0, 1.1, 46), (PS[0] + 0.0, 1.25, PS[1] + 0.1), (PS[0], 1.0, PS[1] + 0.1), atores=[surtado(expr="sad", pose=S_CAI, fala=False)], cesta=CESTA, sfx=["whoosh"])
S_OMBRO = pose_parado({"armL": 6, "armR": 6, "headTilt": -10}, lean=6, kf={"crouch": [[0, 0], [1.3, 0.4]], "headDrop": [[0, 0], [1.3, 8]]})
sh(55.40, 57.50, (14, 2.2, 1.35, 44), (10, 2.0, 1.3, 44), TS, atores=[surtado(expr="tired", pose=S_OMBRO, fala=False)], cesta=CESTA, bloom=0.8, sfx=["whoosh"])
S_CANSADO = pose_parado({"armL": 6, "armR": 6, "headTilt": -10, "crouch": 0.4, "headDrop": 8}, lean=6)
sh(57.50, 58.70, (-10, 1.9, 1.4, 44), (-6, 1.7, 1.4, 44), TS, atores=[surtado(cast="surtado", expr="tired", pose=S_CANSADO, fala=False)], cesta=CESTA, bloom=0.8, sfx=["whoosh"])
# ================================================================================================= 8. DESCULPA E SAÍDA (58,7–65,3)
sh(58.70, 60.50, (16, 1.8, 1.3, 42), (10, 1.6, 1.3, 42), TS, atores=[surtado(cast="surtado", expr="tired", pose=S_CANSADO, fala=True)], cesta=CESTA, bloom=0.8, sfx=["whoosh"])
sh(60.50, 62.40, (-14, 2.0, 1.35, 44), (-9, 1.8, 1.37, 44), TC, atores=[calmo(expr="serene", pose=pose_parado({"headTilt": -3}))], halo=0.6, motas=0.5, bloom=1.4, feixes=1.1, sfx=["whoosh"])
S_LARGA = pose_parado({"armL": 6, "armR": 6, "headTilt": -12, "crouch": 0.4, "headDrop": 8}, lean=6)
sh(62.40, 64.00, (-30, 3.0, 0.9, 48), (-24, 2.7, 0.95, 48), (-0.4, 1.25, 0.45), atores=[surtado(cast="surtado", expr="tired", pose=S_LARGA, fala=False), calmo(expr="calm")], cesta={"modo": "mao", "quem": "surtado", "dx": -0.55, "y": 0.3, "queda": 62.95, "x": -0.95, "z": 0.65}, sfx=["whoosh", "cesta_chao"])
S_SAI = {"tipo": "correr", "x0": -0.1, "z0": 0.55, "x1": 0.0, "z1": 2.6, "vista": "costas", "ease": "inOut", "corre": False, "passo": 0.9}
ots(64.00, 65.30, (0.0, 1.35, -1.7, 42), (0.0, 1.3, -1.0, 42), (0.0, 1.25, 4.6), (0.0, 1.25, 4.9), atores=[{"cast": "surtado", "pose": S_SAI, "face": {"expr": "tired"}, "fala": [], "x": -0.1, "z": 0.55}, calmo(x=0.7, z=0.5, expr="calm")],
    cesta={"modo": "chao", "x": -0.95, "z": 0.65}, feixes=1.3, halo=0.0, bloom=1.6, sfx=["passos", "porta"])
# ================================================================================================= 9. CALMO VOLTA PRA FILA E FINAL (65,3–74,33)
sh(65.30, 67.00, (-16, 2.4, 1.3, 46), (-10, 2.1, 1.32, 46), TC, atores=[calmo(expr="calm", pose=pose_parado({"headTilt": -2}))], halo=0.5, motas=0.4, bloom=1.3, feixes=1.0, cesta={"modo": "chao", "x": -0.95, "z": 0.65}, sfx=["whoosh"])
CAL_PEGA = pose_parado({"armR": 14, "bendR": 30, "handR": "open", "armL": 14, "bendL": 30, "handL": "open"}, kf={"crouch": [[0, 0], [0.7, 0.4], [1.6, 0.1]]})
sh(67.00, 68.60, (22, 2.6, 0.6, 48), (16, 2.3, 0.7, 48), (0.55, 1.15, 0.4), atores=[calmo(expr="calm", pose=CAL_PEGA)], cesta={"modo": "chao", "x": -0.95, "z": 0.65}, sfx=["whoosh"])
CAL_ANDA = {"tipo": "correr", "x0": 0.55, "z0": 0.4, "x1": 2.4, "z1": -0.1, "vista": "lado", "ease": "inOut", "corre": False, "passo": 0.85, "sentido": 1}
sh(68.60, 70.40, (-14, 5.2, 1.3, 56), (-10, 4.8, 1.3, 56), (0.9, 1.25, 0.3), (1.3, 1.25, 0.0), atores=[{"cast": "calmo", "pose": CAL_ANDA, "face": {"expr": "calm"}, "fala": [], "x": 0.55, "z": 0.4}] + clientes(exp=("calm", "calm", "calm"), quais=(1, 2)), cesta={"modo": "chao", "x": -0.95, "z": 0.65}, feixes=1.1, sfx=["passos", "whoosh"])
POLO_FIM = lambda lean=0: {"tipo": "calmo", "x": 0.15, "z": 0.8}
sh(70.40, 72.30, (14, 3.5, 1.45, 44), (9, 3.2, 1.45, 44), (0.15, 1.42, 0.8), atores=[], polo=POLO_FIM(), polo_face="neutral", feixes=0.9, bloom=1.0, sfx=["whoosh", "trilha_serena"])
sh(72.30, DUR, (-7, 3.5, 1.45, 42), (0, 3.0, 1.45, 42), (0.15, 1.42, 0.8), atores=[], polo=POLO_FIM(), polo_face="neutral", feixes=0.9, bloom=1.0, sfx=["whoosh"])
SHOTS[-1]["t1"] = R(DUR)
import os
OC = json.load(open('ep6_inimigos/work/ocultar.json')) if os.path.exists('ep6_inimigos/work/ocultar.json') else {}
for s_ in SHOTS:
    for q in OC.get(s_['id'], []):
        if q == 'polo': s_['semPolo'] = True
        else: s_['atores'] = [a for a in s_.get('atores', []) if a['cast'] != q]
# ================================================================================================= checagens e saída
ult = 0
for s in SHOTS:
    assert abs(s["t0"] - ult) < 1e-6, (s["id"], s["t0"], ult); ult = s["t1"]
    a, b = s["cameraStart"]["pos"], s["cameraEnd"]["pos"]
    for c, k in ((a, "start"), (b, "end")):
        t = s["lookAt"][k]; dz = math.hypot(c[0] - t[0], c[2] - t[2]); pit = math.degrees(math.atan2(c[1] - t[1], dz))
        if pit > 18.0: print("AVISO inclinação > 18°:", s["id"], k, round(pit, 1))
    if s["t1"] - s["t0"] > 4.0: print("AVISO plano > 4 s:", s["id"])
assert abs(ult - DUR) < 1e-3, ult
J = {"cena": "mercado", "timeOfDay": "entardecer", "fps": 30, "duracao": DUR, "extras": "mercado",
     "fala": [[70.4, 74.33]],
     "cinema": {"fluidez": True, "tinta": "auto", "ambiente": "auto", "visual": "v3", "articulacao": True, "estabilizarChao": True,
                "v3p": {"expo": 0.76, "solK": 2.6, "solCor": "#ffae60", "solMix": 0.7, "amb": 0.15, "ambCor": "#ff9448", "ambMix": 0.6, "hemi": 0.15, "sol": [-0.8, 0.32, 0.5], "glow": 0.5},
                "anime": {"cel": {}, "bloom": {"forca": 0.3, "limiar": 0.74, "raios": [5, 16]}}},
     "shots": SHOTS}
json.dump(J, open("motor3d/shots/ep6/ep6.json", "w"), ensure_ascii=False, indent=0)
json.dump({"cortes": [s["t0"] for s in SHOTS]}, open("ep6_inimigos/work/cortes.json", "w"))
print(len(SHOTS), "shots | média", round(DUR / len(SHOTS), 2), "s")
