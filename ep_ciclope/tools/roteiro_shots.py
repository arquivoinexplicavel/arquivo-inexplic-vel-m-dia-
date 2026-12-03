# -*- coding: utf-8 -*-
# Lista de shots (executada por gerar_shots.py; usa S, orb, pos, polo, ator).
# Tempos = limites das legendas do áudio tratado (work/legendas.json). Marcas (praça, entardecer; o gigante projeta sombra para -x):
CI = (0.6, -6.7)       # Ciclope: meio da praça (cruzamento caminho × travessa)
CA = (-0.3, -4.2)      # Cara da Panela encarando o Ciclope
PO = (-1.2, -5.0)      # Polo, "perto do coreto" (o poste fica 1,1 m à esquerda dele)
PO2 = (-2.0, -3.6)     # Polo depois de empurrado
BX = -2.3              # x do cartão sentado no banco (ry=π/2: assento em x -2,77..-2,2); sentado = sit 1 + sitH 130
BP, BC = -2.55, -3.45  # z do Polo e do Cara no banco (banco em z -3,85..-2,15)
import math

IDLE_CI = {'armR': [2.5, 0.35, 0], 'armL': [2.0, 0.3, 1.0]}

def ci(x=CI[0], z=CI[1], expr='neutral', voz=None, **k):
    k.setdefault('osc', IDLE_CI)
    return ator('ciclope', x, z, expr, voz, **k)

def ca(x=CA[0], z=CA[1], expr='angry', voz=None, **k):
    return ator('cara', x, z, expr, voz, **k)

def lado(x, z, face=1, boca='voz', x1=None, z1=None, corre=False):
    """Polo de LADO (vista oficial 3/4 de perfil, sempre expressão neutra)."""
    return {'pose': {'tipo': 'correr', 'x0': x, 'z0': z, 'x1': x if x1 is None else x1, 'z1': z if z1 is None else z1, 'vista': 'lado', 'corre': corre, 'sentido': face, 'boca': boca}, 'face': {'expr': 'neutral'}}

def FACE(x, z, cy, az0, az1, sp0, sp1, fov=46, dy=0.08):
    """Close: `sp` = altura (m) visível no quadro; d = sp / (2 tan(fov/2)). Órbita curta (az muda ≤ 8°) + push-in; olha o centro do quadro (cy)."""
    k = 2 * math.tan(math.radians(fov / 2))
    return orb(az0, sp0 / k, cy + dy, fov), orb(az1, sp1 / k, cy + dy, fov), (x, cy - 0.02, z), (x, cy - 0.02, z)

def ots(A, B, D=2.4, sep=17, y=1.5, fov=56, look_y=1.95, drift=0.0):
    """Over-the-shoulder limpo: câmera atrás de A (que fica à ESQUERDA, de costas) olhando para B (à DIREITA). `sep` = separação angular A–B (graus) vista da câmera.
    Devolve (cameraStart, cameraEnd, lookStart, lookEnd); `drift` = quanto a câmera recua (m) ao longo do shot (dolly suave)."""
    ax, az = A; bx, bz = B; L = math.hypot(bx - ax, bz - az); ux, uz = (bx - ax) / L, (bz - az) / L
    px, pz = -uz, ux           # perpendicular
    def cam(Dd, s):
        return (ax - Dd * ux + s * px, az - Dd * uz + s * pz)
    def bear(c, p):            # ângulo a partir de -z, positivo para +x
        return math.degrees(math.atan2(p[0] - c[0], -(p[1] - c[1])))
    best = None
    for i in range(-300, 301):
        s = i / 100.0; c = cam(D, s); d = bear(c, B) - bear(c, A)
        if d > 0 and (best is None or abs(d - sep) < abs(best[1] - sep)): best = (s, d)
    s = best[0]; out = []
    for Dd in (D, D + drift):
        c = cam(Dd, s); m = (bear(c, A) + bear(c, B)) / 2; r = math.radians(m)
        out.append((pos(c[0], y, c[1], fov), (c[0] + 8 * math.sin(r), look_y, c[1] - 8 * math.cos(r))))
    return out[0][0], out[1][0], out[0][1], out[1][1]

POLOF = 1.15      # centro do quadro dos closes do Polo / Cara (cabeça um pouco acima do centro)
CICF = 2.0        # idem para o Ciclope

# ============================================================ A. aparição (0–10,2 s)
S(0.00, 2.22, 's01_escala', pos(-0.6, 1.2, 1.6, 56), pos(-0.4, 1.25, 0.8, 56), (0.0, 1.7, -6.2), (0.1, 1.75, -6.2),
  'PLANO ABERTO: a escala do Ciclope (2,8 m) ao lado do Polo (1,75 m); push-in lento', P=polo(*PO, 'worried', olhar=[0.4, -0.05], osc={'armR': [3, 0.5, 0]}, eventos=[{'t': 0.3, 'tipo': 'preocupado'}]),
  atores=[ci()], sfx=['impacto_grave', 'ambiente_praca'])
S(2.22, 4.16, 's02_contra_ciclope', orb(14, 5.6, 0.45, 55), orb(20, 5.3, 0.4, 55), (CI[0], 1.75, CI[1]), (CI[0], 1.85, CI[1]),
  'CONTRA-PLONGÉE suave (≈13°) no Ciclope; dolly lateral de 6°', atores=[ci(expr='neutral', olhar=[0.2, 0.1])], sfx=['whoosh'])
S(4.16, 5.70, 's03_polo_lateral', *FACE(PO[0], PO[1], POLOF, -18, -12, 1.85, 1.6),
  desc='CLOSE LATERAL do Polo (perfil, peito pra cima): todo mundo corre', P=lado(*PO, 1, boca='fechada'), sfx=['whoosh', 'passos_correndo'])
S(5.70, 6.72, 's04_praca_vazia', pos(1.4, 1.0, 8.0, 54), pos(1.2, 1.05, 6.8, 54), (0.0, 1.5, -8.0), (0.0, 1.5, -8.0),
  'INSERT: praça vazia, o gigante sozinho ao fundo', atores=[ci(expr='neutral', olhar=[-0.3, 0.0])], sfx=['vento'])
S(6.72, 8.52, 's05_polo_push', *FACE(PO[0], PO[1], 1.12, 10, 6, 2.3, 1.7),
  desc='Polo de frente, peito pra cima, push-in', P=polo(*PO, 'worried', olhar=[0.55, -0.03], osc={'armR': [3, 0.5, 0]}), sfx=['whoosh'])
S(8.52, 10.20, 's06_ots_polo', *ots(PO, CI, D=2.4, sep=17, y=1.5, look_y=1.95, drift=0.3),
  desc='OVER-THE-SHOULDER limpo: costas do Polo à esquerda, Ciclope à direita', P=polo(*PO, 'worried', vista='costas', boca='voz', d={'armR': 10, 'bendR': 20}), atores=[ci()], sfx=['whoosh'])

# ============================================================ B. o cara da panela (10,2–21,78 s)
S(10.20, 12.10, 's07_beco_corre', pos(0.0, 0.9, 4.6, 54), pos(0.0, 0.95, 3.8, 54), (0.0, 1.1, -6.0), (0.0, 1.1, -3.0),
  'BECO: o cara de panela na cabeça dispara em direção à câmera', cena='beco',
  atores=[ca(0.1, -14.0, 'angry', None, tipo='correr', vista='frente', extra={'x0': 0.1, 'z0': -14.0, 'x1': 0.0, 'z1': -0.2, 'corre': True, 'boca': 'fechada'})], sfx=['passos_correndo', 'panela_clang'])
S(12.10, 13.92, 's08_cara_cruza', orb(-6, 6.8, 1.75, 54), orb(2, 6.2, 1.6, 54), (-1.7, 1.1, -4.4), (-1.2, 1.1, -4.4),
  'Cara cruza a praça correndo (lado); Polo ao fundo', P=polo(*PO, 'worried', boca='fechada'),
  atores=[ca(-2.9, -3.8, 'angry', None, tipo='correr', vista='lado', extra={'x0': -2.9, 'z0': -3.8, 'x1': -0.6, 'z1': -4.1, 'corre': True, 'boca': 'fechada'})], sfx=['whoosh', 'passos_correndo'])
S(13.92, 15.38, 's09_polo_tenta_segurar', orb(10, 3.9, 1.3, 52), orb(4, 3.4, 1.3, 52), (-1.05, 1.15, -4.7), (-0.8, 1.15, -4.6),
  'Polo tenta segurar o braço do cara', P=polo(*PO, 'worried', d={'armL': 70, 'bendL': 10, 'handL': 'open', 'armR': 12}, eventos=[{'t': 0.2, 'tipo': 'susto'}]),
  atores=[ca(-1.2, -4.9, 'angry', None, tipo='correr', vista='lado', extra={'x0': -1.5, 'z0': -4.9, 'x1': -0.7, 'z1': -4.4, 'corre': True, 'boca': 'fechada'})], sfx=['passos_correndo', 'whoosh'])
S(15.38, 17.19, 's10_polo_calma', *FACE(PO[0], PO[1], 1.12, 10, 6, 2.0, 1.7),
  desc='Polo (de frente, preocupado): "Ei, calma! Ele não tá fazendo nada!"', P=polo(*PO, 'worried', d={'armL': 60, 'bendL': 12, 'handL': 'open'}, olhar=[0.4, 0.0]), sfx=['whoosh'])
S(17.19, 18.34, 's11_empurrao', pos(2.3, 1.3, 0.2, 54), pos(2.0, 1.3, 0.0, 54), (-1.2, 1.1, -4.3), (-1.3, 1.1, -4.3),
  'Cara empurra o Polo pro lado', P=polo(PO[0], PO[1], 'worried', d={'armL': 40, 'handL': 'open'}, eventos=[{'t': 0.1, 'tipo': 'susto'}], ox=PO2[0], oz=PO2[1]),
  atores=[ca(CA[0], CA[1], 'angry', None, d={'armR': 80, 'bendR': 10, 'handR': 'fist'}, eventos=[{'t': 0.05, 'tipo': 'raiva'}])], sfx=['impacto', 'whoosh'])
S(18.34, 19.70, 's12_ots_cara_aponta', *ots(CA, CI, D=3.2, sep=19, y=1.95, look_y=2.0, fov=62, drift=0.2),
  desc='OVER-THE-SHOULDER do Cara (costas) apontando o dedo na cara do gigante', atores=[ca(CA[0], CA[1], 'angry', None, vista='costas', d={'armR': 125, 'bendR': 6, 'handR': 'point'}), ci(expr='neutral', olhar=[-0.2, 0.15])], sfx=['whoosh'])
S(19.70, 21.78, 's13_cara_close_grito', *FACE(CA[0], CA[1], 1.15, 14, 8, 2.0, 1.65),
  desc='Cara da Panela, close de frente, prestes a gritar (push-in)', atores=[ca(CA[0], CA[1], 'angry', None, eventos=[{'t': 0.2, 'tipo': 'raiva'}])], sfx=['respiracao_curta'])

# ============================================================ C. primeiro confronto (21,78–27,38 s)
S(21.78, 24.70, 's14_cara_grita', *FACE(CA[0], CA[1], 1.15, -10, -4, 1.8, 1.6),
  desc='Cara grita "Ogro maldito! Eu vou acabar com você agora!" (close, dolly lateral lento)', atores=[ca(CA[0], CA[1], 'angry', 'C', d={'armR': 100, 'bendR': 30, 'handR': 'fist'})], sfx=['impacto'])
S(24.70, 27.38, 's15_ciclope_confuso', *FACE(CI[0], CI[1], CICF, 8, 12, 3.0, 2.6, fov=48),
  desc='Ciclope, calmo e confuso, olha pros lados procurando o ogro', atores=[ci(CI[0], CI[1], 'worried', 'Y', kf={'lx': [[0, -0.7], [0.9, 0.7], [1.8, -0.5], [2.6, 0.4]]})], sfx=['whoosh'])

# ============================================================ D. por cima do ombro (27,38–31,8 s)
S(27.38, 29.46, 's16_ots_polo_ciclope_olha', *ots(PO2, CI, D=2.3, sep=17, y=1.5, look_y=1.95, drift=0.25),
  desc='OVER-THE-SHOULDER limpo: Ciclope olha por cima do ombro do Polo (costas), procurando', P=polo(*PO2, 'worried', vista='costas', d={'armR': 10}),
  atores=[ci(CI[0], CI[1], 'neutral', None, kf={'lx': [[0, -0.7], [1.0, -0.3], [2.0, -0.6]], 'ly': [[0, 0.15], [2, 0.25]]})], sfx=['whoosh'])
S(29.46, 31.80, 's17_cara_perde_paciencia', *FACE(CA[0], CA[1], 1.15, -12, -6, 2.1, 1.75),
  desc='Cara perde a paciência: raiva, tremor, punhos', atores=[ca(CA[0], CA[1], 'angry', None, d={'armR': 70, 'bendR': 70, 'handR': 'fist', 'armL': 70, 'bendL': 70, 'handL': 'fist'}, eventos=[{'t': 0.9, 'tipo': 'raiva'}])], sfx=['whoosh', 'respiracao_curta'])

# ============================================================ E. ogro × ciclope (31,8–43,04 s)
S(31.80, 33.82, 's18_cara_voce_e_ogro', *FACE(CA[0], CA[1], 1.15, 12, 6, 1.95, 1.65),
  desc='Cara: "Você é o ogro, sua fera maldita!" (dedo apontando)', atores=[ca(CA[0], CA[1], 'angry', 'C', d={'armR': 120, 'bendR': 8, 'handR': 'point'})], sfx=['whoosh'])
S(33.82, 35.88, 's19_cara_x_gigante', pos(2.4, 0.6, -0.6, 60), pos(2.2, 0.65, -0.9, 60), (-1.18, 1.7, -7.75), (-1.2, 1.75, -7.75),
  'PLANO ABERTO baixo (contra-plongée ≈8°): Cara pequeno de punho erguido diante do gigante', atores=[ca(CA[0], CA[1], 'angry', 'C', d={'armR': 135, 'bendR': 10, 'handR': 'fist'}), ci(expr='worried', olhar=[-0.3, 0.1])], sfx=['whoosh'])
S(35.88, 37.48, 's20_ciclope_nao_ogro', *FACE(CI[0], CI[1], 2.0, 12, 6, 2.9, 2.55, fov=48),
  desc='Ciclope: "Eu não ogro." (balança a cabeça, calmo)', atores=[ci(CI[0], CI[1], 'neutral', 'Y', kf={'lx': [[0, -0.4], [0.7, 0.4], [1.5, -0.2]]}, d={'armL': 14, 'armR': 14})], sfx=['whoosh'])
S(37.48, 39.28, 's21_insert_olho', *FACE(CI[0], CI[1], 2.24, 5, 2, 1.6, 1.25, fov=42, dy=0.02),
  desc='INSERT: close do olho único piscando — "Eu ciclope."', atores=[ci(CI[0], CI[1], 'neutral', 'Y', kf={'blink': [[0.45, 0], [0.55, 1], [0.7, 0], [1.3, 0], [1.4, 1], [1.55, 0]]})], sfx=['piscada', 'whoosh'])
S(39.28, 41.36, 's22_ciclope_dois_olhos', *FACE(CI[0], CI[1], 2.0, -8, -4, 2.9, 2.55, fov=48),
  desc='Ciclope: "Ogro tem dois olho…" (mão aberta, dois dedos no ar)', atores=[ci(CI[0], CI[1], 'neutral', 'Y', d={'armR': 105, 'bendR': 25, 'handR': 'open'})], sfx=['whoosh'])
S(41.36, 43.04, 's23_insert_um_olho', *FACE(CI[0], CI[1], 2.15, 4, 8, 2.5, 2.0, fov=44),
  desc='INSERT: Ciclope aponta o único olho — "ciclope tem um."', atores=[ci(CI[0], CI[1], 'happy', 'Y', d={'armR': 150, 'bendR': 120, 'handR': 'point'})], sfx=['whoosh'])

# ============================================================ F. o gigante responde (43,04–49,74 s)
S(43.04, 45.94, 's24_grupo_amassar', pos(0.8, 0.8, 4.6, 64), pos(0.7, 0.85, 4.1, 64), (-0.57, 1.75, -3.28), (-0.6, 1.8, -3.3),
  'GRUPO (Polo, Cara, Ciclope): rostos inteiros; câmera baixa (≈10°): "achei que ia amassar nós dois"', P=polo(*PO2, 'surprised', d={'armR': 18}, eventos=[{'t': 0.2, 'tipo': 'susto'}]),
  atores=[ca(CA[0], CA[1], 'angry', None), ci(expr='neutral')], sfx=['impacto_grave'])
S(45.94, 47.52, 's25_praca_travada', pos(2.4, 1.3, 6.0, 62), pos(2.6, 1.45, 7.4, 62), (0.15, 1.6, -1.7), (0.3, 1.6, -1.2),
  'PLANO ABERTO: a praça inteira travada (pull-back lento)', P=polo(*PO2, 'worried', boca='voz'), atores=[ca(CA[0], CA[1], 'angry', None), ci(expr='neutral')], sfx=['silencio_subito'])
S(47.52, 49.74, 's26_cara_vira', *FACE(CA[0], CA[1], 1.15, -6, -10, 2.0, 1.7),
  desc='Cara se vira para gritar de volta', atores=[ca(CA[0], CA[1], 'angry', None, kf={'lx': [[0, -0.5], [1.0, 0.1]]})], sfx=['whoosh'])

# ============================================================ G. "tanto faz!" (49,74–52,56 s)
S(49.74, 52.56, 's27_cara_tanto_faz', *FACE(CA[0], CA[1], 1.15, 6, 2, 2.0, 1.6),
  desc='Cara: "Ogro, ciclope, tanto faz! Você veio comer quem aqui?!" (push-in firme)', atores=[ca(CA[0], CA[1], 'angry', 'C', d={'armR': 90, 'bendR': 40, 'handR': 'open', 'armL': 90, 'bendL': 40, 'handL': 'open'})], sfx=['whoosh', 'impacto'])

# ============================================================ H. a resposta do Ciclope (52,56–68,52 s)
S(52.56, 54.16, 's28_ciclope_aa', *FACE(CI[0], CI[1], CICF, -8, -4, 3.0, 2.6, fov=48),
  desc='Ciclope: "Ã-ã!" (balança a cabeça, calmo)', atores=[ci(CI[0], CI[1], 'worried', 'Y', kf={'lx': [[0, 0.5], [0.4, -0.5], [0.8, 0.5], [1.2, -0.3]]})], sfx=['whoosh'])
S(54.16, 56.62, 's29_ciclope_nao_comer', *FACE(CI[0], CI[1], 1.95, 6, 10, 3.0, 2.6, fov=48),
  desc='Ciclope: "Eu não comer ninguém." (palmas abertas)', atores=[ci(CI[0], CI[1], 'neutral', 'Y', d={'armR': 62, 'bendR': 40, 'handR': 'open', 'armL': 62, 'bendL': 40, 'handL': 'open'})], sfx=['whoosh'])
S(56.62, 59.90, 's30_ciclope_volta', orb(-22, 6.8, 1.15, 56), orb(-14, 6.2, 1.2, 56), (0.5, 1.6, -5.8), (0.6, 1.65, -5.8),
  'Ciclope dá uma volta olhando em volta (plano aberto, dolly lateral); Cara ao fundo, desarmado',
  atores=[ci(CI[0], CI[1], 'happy', 'Y', kf={'lx': [[0, 0.4], [1.2, -0.6], [2.4, 0.5], [3.2, 0.0]], 'ly': [[0, 0.1], [3, 0.4]]}, ox=CI[0] + 0.6, oz=CI[1] + 0.7), ca(CA[0] - 0.2, CA[1], 'neutral', None)], sfx=['passos_pesados'])
S(59.90, 61.84, 's31_insert_arvore', pos(4.0, 0.5, 5.0, 56), pos(3.6, 0.55, 4.4, 56), (-5.2, 3.6, -2.4), (-5.2, 3.9, -2.4),
  'INSERT: a árvore outonal ocre/coral contra o céu do entardecer — "a árvore…"', sfx=['vento_folhas'])
S(61.84, 63.30, 's32_insert_pedra', pos(1.3, 0.42, -0.5, 50), pos(1.0, 0.4, -1.1, 50), (0.0, 0.05, -3.6), (0.0, 0.05, -4.2),
  'INSERT: o caminho de pedra em luz rasante — "a pedra…"', sfx=['passos_pesados'])
S(63.30, 65.70, 's33_ciclope_beleza', orb(10, 3.6, 1.35, 52), orb(8, 3.0, 1.45, 52), (CI[0] + 0.6, 2.2, CI[1] + 0.7), (CI[0] + 0.6, 2.3, CI[1] + 0.7),
  'Ciclope olhando o céu: contra-plongée suave (≈14°), push-in — "a beleza da vida…"', atores=[ci(CI[0] + 0.6, CI[1] + 0.7, 'happy', 'Y', kf={'ly': [[0, 0.1], [1.0, 0.45]]}, d={'headTilt': -4})], sfx=['pad_suave'])
S(65.70, 68.52, 's34_ciclope_pro_olho_ver', orb(-14, 5.2, 0.9, 54), orb(-8, 4.5, 1.0, 54), (CI[0] + 0.6, 1.9, CI[1] + 0.7), (CI[0] + 0.6, 1.95, CI[1] + 0.7),
  'Ciclope em plano médio-aberto contra o coreto iluminado — "toda beleza pro olho ver."', atores=[ci(CI[0] + 0.6, CI[1] + 0.7, 'happy', 'Y', d={'armR': 40, 'bendR': 30, 'handR': 'open', 'armL': 40, 'bendL': 30, 'handL': 'open'}), ca(CA[0] - 0.2, CA[1], 'neutral', None)], sfx=['pad_suave'])

# ============================================================ I. o silêncio (68,52–83,73 s)
S(68.52, 70.02, 's35_silencio', pos(2.0, 1.25, 5.4, 62), pos(2.2, 1.3, 4.4, 62), (0.06, 1.6, -2.36), (0.1, 1.6, -2.4),
  'PLANO ABERTO: o silêncio bate seco — os três imóveis', P=polo(*PO2, 'worried', boca='voz'), atores=[ca(CA[0] - 0.2, CA[1], 'neutral', None), ci(CI[0] + 0.6, CI[1] + 0.7, 'neutral')], sfx=['silencio_subito', 'vento'])
S(70.02, 71.52, 's36_polo_olha_cara', *FACE(PO2[0], PO2[1], POLOF, -16, -10, 1.85, 1.6),
  desc='Polo (lateral) olha pro cara da panela', P=lado(*PO2, 1, boca='voz'), sfx=['whoosh'])
S(71.52, 73.04, 's37_cara_braco_cai', *FACE(CA[0] - 0.2, CA[1], 1.1, 14, 10, 2.3, 2.0),
  desc='PLANO MÉDIO-FECHADO: o braço do cara cai sem força', atores=[ca(CA[0] - 0.2, CA[1], 'angry', None, kf={'armR': [[0, 125], [0.5, 110], [1.2, 12]], 'bendR': [[0, 8], [1.2, 25]]}, d={'handR': 'open'}, eventos=[{'t': 0.9, 'tipo': 'tristeza', 'expr': 'sad'}])], sfx=['soltar_braco'])
S(73.04, 74.26, 's38_cara_tira_panela', *FACE(CA[0] - 0.2, CA[1], 1.25, 8, 4, 2.0, 1.7),
  desc='INSERT: o cara tira o capacete (a panela sobe da cabeça), devagar', atores=[ca(CA[0] - 0.2, CA[1], 'sad', None, kf={'armR': [[0, 12], [0.9, 150]], 'bendR': [[0, 20], [0.9, 110]]}, d={'handR': 'fist'})], sfx=['panela_clang_suave'])
S(74.26, 76.20, 's39_cara_voz_quebrada', *FACE(CA[0] - 0.2, CA[1], 1.1, -6, -2, 1.9, 1.6),
  desc='Cara sem a panela (na mão), a voz quase quebrada', atores=[ca(CA[0] - 0.2, CA[1], 'sad', None, dd={'hat': 'none'}, d={'armR': 40, 'bendR': 30, 'holdR': 'panela', 'holdRot': 170})], sfx=['respiracao_curta'])
S(76.20, 78.56, 's40_cara_preciso_vencer', *FACE(CA[0] - 0.2, CA[1], 1.1, 4, 0, 1.9, 1.55),
  desc='Cara (sad, tears): "Não, cara… eu preciso te vencer." (push-in lento)', atores=[ca(CA[0] - 0.2, CA[1], 'sad', 'C', dd={'hat': 'none'}, d={'armR': 40, 'bendR': 30, 'holdR': 'panela', 'holdRot': 170, 'tears': 1})], sfx=['pad_triste'])
S(78.56, 80.08, 's41_ots_polo_cara_fala', *ots(PO2, (CA[0] - 0.2, CA[1]), D=2.2, sep=16, y=1.45, look_y=1.4, fov=56, drift=0.2),
  desc='OVER-THE-SHOULDER limpo: costas do Polo, o Cara fala ao fundo — "aquela garota falou que eu era um lixo"', P=polo(*PO2, 'sad', vista='costas', d={'armR': 10}),
  atores=[ca(CA[0] - 0.2, CA[1], 'sad', 'C', dd={'hat': 'none'}, d={'armR': 40, 'bendR': 30, 'holdR': 'panela', 'holdRot': 170, 'tears': 1})], sfx=['pad_triste'])
S(80.08, 83.73, 's42_cara_outro_jeito', *FACE(CA[0] - 0.2, CA[1], 1.1, -4, 2, 2.0, 1.5),
  desc='Cara: "Se eu derrubar um monstro hoje, talvez ela me olhe de outro jeito." — silêncio de 0,4 s antes do "Eita"', atores=[ca(CA[0] - 0.2, CA[1], 'sad', 'C', dd={'hat': 'none'}, d={'armR': 30, 'bendR': 30, 'holdR': 'panela', 'holdRot': 170, 'tears': 1})], sfx=['pad_triste', 'corte_musica_seco'])

# ============================================================ J. "Eita bicho louco, véi." (83,73–91,45 s)
S(83.73, 86.00, 's43_ciclope_eita', *FACE(CI[0] + 0.6, CI[1] + 0.7, CICF, 6, 10, 3.0, 2.6, fov=48),
  desc='QUEBRA CÔMICA SECA: o Ciclope, confuso e tranquilo — "Eita bicho louco, véi."', atores=[ci(CI[0] + 0.6, CI[1] + 0.7, 'worried', 'Y', d={'armR': 50, 'bendR': 40, 'handR': 'open', 'headTilt': 6}, kf={'lx': [[0, 0.5], [1.2, -0.2]]})], sfx=['corte_musica_seco', 'whoosh'])
S(86.00, 87.52, 's44_ciclope_desvia', orb(-18, 7.8, 1.0, 58), orb(-14, 7.2, 1.05, 58), (0.5, 1.5, -5.0), (1.0, 1.5, -4.8),
  'Ciclope desvia do cara sem encostar (plano aberto baixo, dolly lateral)',
  atores=[ca(CA[0] - 0.2, CA[1], 'sad', None, dd={'hat': 'none'}, d={'armR': 20, 'holdR': 'panela', 'holdRot': 170}), ci(CI[0] + 0.6, CI[1] + 0.7, 'neutral', None, tipo='correr', vista='frente', extra={'x0': CI[0] + 0.6, 'z0': CI[1] + 0.7, 'x1': 2.4, 'z1': -4.4, 'corre': False})], sfx=['passos_pesados'])
S(87.52, 88.68, 's45_cara_senta', pos(1.0, 1.1, -0.2, 60), pos(0.8, 1.1, -0.5, 60), (-1.4, 0.95, -3.8), (-1.6, 0.95, -3.6),
  'Cara anda até o banco e senta, derrotado',
  atores=[ca(CA[0] - 0.2, CA[1], 'sad', None, tipo='correr', vista='frente', dd={'hat': 'none'}, extra={'x0': CA[0] - 0.2, 'z0': CA[1], 'x1': BX, 'z1': BC, 'corre': False})], sfx=['passos', 'sentar_banco'])
S(88.68, 91.45, 's46_ciclope_vai_embora', orb(-70, 7.5, 1.0, 56), orb(-62, 7.0, 1.05, 56), (3.0, 1.9, -4.8), (7.8, 2.0, -7.8),
  'Ciclope segue andando pela calçada olhando pros prédios (câmera acompanha)',
  atores=[ci(2.4, -4.4, 'happy', None, tipo='correr', vista='lado', extra={'x0': 2.4, 'z0': -4.4, 'x1': 8.6, 'z1': -8.0, 'corre': False, 'sentido': 1, 'boca': 'fechada'}, olhar=[0.0, 0.5])], sfx=['passos_pesados'])

# ============================================================ K. o banco e a pergunta (91,45–108,2 s)
S(91.45, 92.38, 's47_polo_anda_banco', orb(30, 4.2, 1.2, 54), orb(24, 3.8, 1.2, 54), (-2.4, 1.0, -3.2), (-2.4, 1.0, -2.9),
  'Polo anda até o banco ao lado do cara', P={'pose': {'tipo': 'correr', 'x0': PO2[0], 'z0': PO2[1], 'x1': BX, 'z1': BP, 'vista': 'frente', 'corre': False, 'boca': 'voz'}, 'face': {'expr': 'sad'}},
  atores=[ator('cara', BX, BC, 'sad', None, d={'sit': 1, 'sitH': 130, 'armR': 20, 'holdR': 'panela', 'holdRot': 200}, dd={'hat': 'none'})], sfx=['passos'])
S(92.38, 94.96, 's48_dupla_no_banco', pos(1.0, 1.5, -0.8, 54), pos(0.8, 1.45, -1.0, 54), (BX, 0.85, -3.0), (BX, 0.85, -3.0),
  'DUPLA NO BANCO (Polo senta ao lado do cara), de frente: olham o gigante sumir (olhar à direita)', P={'pose': {'tipo': 'livre', 'x': BX, 'z': BP, 'vista': 'frente', 'boca': 'voz', 'd': {'sitH': 130, 'armR': 14, 'bendR': 20, 'armL': 14}, 'kf': {'sit': [[0, 0], [0.5, 1], [2.6, 1]]}}, 'face': {'expr': 'sad', 'olhar': [0.8, 0.0]}},
  atores=[ator('cara', BX, BC, 'sad', None, d={'sit': 1, 'sitH': 130, 'armR': 20, 'holdR': 'panela', 'holdRot': 200}, dd={'hat': 'none'}, olhar=[0.8, 0.1])], sfx=['sentar_banco', 'suspiro'])
S(94.96, 96.66, 's49_ciclope_some', pos(-1.4, 0.95, -3.0, 54), pos(-1.2, 1.0, -3.4, 54), (8.0, 2.0, -8.2), (11.0, 2.0, -8.4),
  'O gigante sumindo na esquina, visto do banco (plano longo)', atores=[ci(9.0, -8.2, 'happy', None, tipo='correr', vista='lado', extra={'x0': 8.6, 'z0': -8.0, 'x1': 12.8, 'z1': -8.4, 'corre': False, 'sentido': 1, 'boca': 'fechada'}, olhar=[0.0, 0.4])], sfx=['passos_pesados_distantes'])
S(96.66, 99.14, 's50_insert_caminho', pos(0.2, 0.4, 8.0, 52), pos(0.2, 0.45, 6.0, 52), (0.0, 0.6, -12.0), (0.0, 0.7, -12.0),
  'INSERT: o caminho vazio até o coreto — "o bicho nunca tava bloqueando o caminho dele."', sfx=['pad_suave'])
S(99.14, 100.40, 's51_insert_panela_mao', pos(1.0, 0.75, -2.4, 46), pos(0.8, 0.78, -2.6, 46), (BX, 0.55, BC), (BX, 0.55, BC),
  'INSERT: as mãos do cara apertando a panela no colo', atores=[ator('cara', BX, BC, 'sad', None, d={'sit': 1, 'sitH': 130, 'armR': 60, 'bendR': 90, 'holdR': 'panela', 'holdRot': 200}, dd={'hat': 'none'})], sfx=['pad_suave'])
S(100.40, 101.74, 's52_cara_monstro', *FACE(BX, BC, 1.2, 40, 34, 1.9, 1.6),
  desc='Cara cabisbaixo — "inventar um monstro enorme"', atores=[ator('cara', BX, BC, 'sad', None, d={'sit': 1, 'sitH': 130, 'armR': 60, 'bendR': 90, 'holdR': 'panela', 'holdRot': 200}, dd={'hat': 'none'}, olhar=[0.0, 0.5])], sfx=['pad_suave'])
S(101.74, 104.42, 's53_dupla_prova_valor', *FACE(BX, (BP + BC) / 2, 1.2, 30, 24, 3.2, 2.8, fov=50),
  desc='Polo e Cara sentados lado a lado: "provar valor pra quem nem olhava na cara dele"', P={'pose': {'tipo': 'livre', 'x': BX, 'z': BP, 'vista': 'frente', 'boca': 'voz', 'd': {'sit': 1, 'sitH': 130, 'armR': 14, 'bendR': 20}}, 'face': {'expr': 'sad', 'olhar': [-0.6, 0.0]}},
  atores=[ator('cara', BX, BC, 'sad', None, d={'sit': 1, 'sitH': 130}, dd={'hat': 'none'})], sfx=['pad_suave'])
S(104.42, 108.195, 's54_final_polo_pergunta', *FACE(BX, BP, 1.5, 22, 18, 1.95, 1.7, dy=0.04),
  desc='FINAL: Polo de frente, peito pra cima, centralizado, calmo/reflexivo — pergunta no topo', P={'pose': {'tipo': 'livre', 'x': BX, 'z': BP, 'vista': 'frente', 'boca': 'voz', 'd': {'sit': 1, 'sitH': 130, 'armR': 12, 'bendR': 20}, 'osc': {'headTilt': [1.5, 0.3, 0]}}, 'face': {'expr': 'neutral', 'olhar': [0.0, 0.0]}},
  atores=[ator('cara', BX, BC, 'sad', None, d={'sit': 1, 'sitH': 130}, dd={'hat': 'none'}, olhar=[0.0, 0.3])], sfx=['pad_suave'])
