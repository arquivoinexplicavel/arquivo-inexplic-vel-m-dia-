# Efeitos sintetizados (24 kHz mono) do Ep. 2 de "O Corre do Polo" (biblioteca do Ep. 1 da série Agenor + sons novos do café). "whoosh" automático em cada corte do shots JSON.
# Por episódio: edite só a seção CUES no fim (cada som ligado a uma ação visível). Gera audio/sfx_stem.wav e work/SOUND_PLAN.md.
import numpy as np, wave, math, os, re, json
os.chdir(os.path.dirname(os.path.abspath(__file__)))
DUR = float(re.search(r'DUR=([0-9.]+)', open('ep.conf').read()).group(1))
SR = 24000; N = int(DUR * SR); out = np.zeros(N); rng = np.random.default_rng(21); cues = []
def add(t, sig, label=None, why=None):
    i = int(t * SR); j = min(N, i + len(sig)); out[i:j] += sig[:j - i]
    if label: cues.append((t, len(sig) / SR, label, why))
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def step(amp=0.14):
    n = int(0.09 * SR); t = np.arange(n) / SR; return amp * np.exp(-t * 55) * (np.sin(2*np.pi*95*t) + 0.5 * rng.standard_normal(n) * np.exp(-t * 120))
def steps(t0, t1, rate, amp=0.14, label='passos', why=''):
    k = math.ceil(t0 * rate / math.pi); first = True
    while k * math.pi / rate < t1:
        add(k * math.pi / rate, step(amp), label if first else None, why if first else None); first = False; k += 1
def knock(): n = int(0.12 * SR); t = np.arange(n) / SR; return 0.35 * np.exp(-t * 40) * (np.sin(2*np.pi*160*t) + 0.6 * rng.standard_normal(n) * np.exp(-t * 90))
def creak(d=0.6):
    n = int(d * SR); t = np.arange(n) / SR; f = 300 + 120 * np.sin(2*np.pi*3*t); return 0.06 * np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)) * np.sin(np.pi * t / d) * (0.6 + 0.4 * rng.random(n))
def chime(f0=1568, amp=0.09):
    n = int(1.2 * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for k, f in enumerate([f0, f0 * 1.26, f0 * 1.5]):
        i = int(k * 0.07 * SR); tt = t[:n - i]; s[i:] += amp * np.exp(-tt * 4) * np.sin(2*np.pi*f*tt)
    return s
def whoosh(d, amp=0.14):
    n = int(d * SR); x = np.convolve(rng.standard_normal(n), np.ones(30) / 30, 'same'); return amp * x / np.abs(x).max() * np.sin(np.pi * np.arange(n) / n) ** 2
def engine(d, amp=0.15):
    n = int(d * SR); t = np.arange(n) / SR; f = 55 + 30 * t / d
    x = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)) * 0.5 + 0.3 * rng.standard_normal(n); x = np.convolve(x, np.ones(40) / 40, 'same')
    return amp * x / np.abs(x).max() * np.sin(np.pi * np.arange(n) / n) ** 1.2
def growl(d, amp=0.12):
    n = int(d * SR); t = np.arange(n) / SR; x = np.convolve(rng.standard_normal(n), np.ones(60) / 60, 'same')
    return amp * x / np.abs(x).max() * (0.6 + 0.4 * np.sin(2*np.pi*28*t)) * np.sin(np.pi * t / d)
def tick(amp=0.2): n = int(0.06 * SR); t = np.arange(n) / SR; return amp * np.exp(-t * 90) * (np.sin(2*np.pi*2600*t) + 0.5 * rng.standard_normal(n))
def shimmer(d=1.2, amp=0.06):
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in [1760, 2217, 2637, 3520]: s += np.sin(2*np.pi*f*t + rng.random() * 6)
    return amp * s / 4 * np.sin(np.pi * t / d) * (0.5 + 0.5 * np.sin(2*np.pi*9*t))
def flutter(d=0.6, amp=0.1):
    n = int(d * SR); t = np.arange(n) / SR; x = np.convolve(rng.standard_normal(n), np.ones(12) / 12, 'same')
    return amp * x / np.abs(x).max() * (0.5 + 0.5 * np.sign(np.sin(2*np.pi*18*t))) * np.exp(-t * 3)
def wind(d, amp=0.04):
    n = int(d * SR); t = np.arange(n) / SR; x = np.convolve(rng.standard_normal(n), np.ones(120) / 120, 'same')
    return amp * x / np.abs(x).max() * (0.6 + 0.4 * np.sin(2*np.pi*0.3*t)) * np.minimum(1, np.minimum(t / 1, (d - t) / 1))
def hiss(d=0.5, amp=0.1):
    n = int(d * SR); x = rng.standard_normal(n); x = x - np.convolve(x, np.ones(4) / 4, 'same'); return amp * x / np.abs(x).max() * np.exp(-np.arange(n) / SR * 5)
def impact(amp=0.32):
    n = int(0.5 * SR); t = np.arange(n) / SR; f = 90 * np.exp(-t * 6) + 40
    return amp * np.exp(-t * 7) * np.sin(2*np.pi*np.cumsum(f)/SR) + whoosh(0.5, 0.05)
def click(amp=0.18):
    n = int(0.05 * SR); t = np.arange(n) / SR; return amp * np.exp(-t * 160) * (np.sin(2*np.pi*1800*t) + 0.4 * rng.standard_normal(n))

# ================================================================ sons novos do Ep. 1 da série Seu Agenor (sintetizados, sem amostras externas)
def thump(f=70, d=0.35, amp=0.34):
    n = int(d * SR); t = np.arange(n) / SR; ff = f * np.exp(-t * 9) + 38
    return amp * np.exp(-t * 11) * np.sin(2*np.pi*np.cumsum(ff)/SR)
def heartbeat(amp=0.26): s = np.zeros(int(0.6 * SR)); a = thump(62, 0.28, amp); b = thump(54, 0.26, amp * 0.8); s[:len(a)] += a; i = int(0.24 * SR); s[i:i+len(b)] += b; return s
def buzz(d=0.7, amp=0.12, f=96):
    n = int(d * SR); t = np.arange(n) / SR; x = np.sign(np.sin(2*np.pi*f*t)) * 0.5 + 0.5 * np.sin(2*np.pi*f*2.01*t)
    return amp * x * (0.5 + 0.5 * np.sign(np.sin(2*np.pi*14*t))) * np.minimum(1, np.minimum(t / 0.02, (d - t) / 0.05))
def room(d, amp=0.018):
    n = int(d * SR); x = np.convolve(rng.standard_normal(n), np.ones(220) / 220, 'same'); x = x / np.abs(x).max()
    t = np.arange(n) / SR; return amp * x * np.minimum(1, np.minimum(t / 0.6, (d - t) / 0.6))
def rumble(d, amp=0.06):
    n = int(d * SR); t = np.arange(n) / SR; x = np.convolve(rng.standard_normal(n), np.ones(400) / 400, 'same'); x = x / np.abs(x).max()
    return amp * x * np.sin(np.pi * t / d) ** 2
def rustle(d=0.35, amp=0.08):
    n = int(d * SR); t = np.arange(n) / SR; x = np.convolve(rng.standard_normal(n), np.ones(5) / 5, 'same'); x = x / np.abs(x).max()
    return amp * x * (0.4 + 0.6 * np.abs(np.sin(2*np.pi*9*t))) * np.sin(np.pi * t / d)
def skid(d=0.4, amp=0.1):
    n = int(d * SR); t = np.arange(n) / SR; f = 2400 - 1500 * t / d; x = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)) * 0.4 + 0.6 * rng.standard_normal(n)
    x = np.convolve(x, np.ones(4) / 4, 'same'); return amp * x / np.abs(x).max() * np.exp(-t * 3.5)
def breath(amp=0.05):
    n = int(0.5 * SR); t = np.arange(n) / SR; x = np.convolve(rng.standard_normal(n), np.ones(9) / 9, 'same'); x = x / np.abs(x).max()
    return amp * x * np.sin(np.pi * t / 0.5) ** 2
def clunk(amp=0.3): n = int(0.25 * SR); t = np.arange(n) / SR; return amp * np.exp(-t * 26) * (np.sin(2*np.pi*120*t) + 0.5 * rng.standard_normal(n) * np.exp(-t * 70))
def clink(amp=0.16):
    n = int(0.5 * SR); t = np.arange(n) / SR; return amp * np.exp(-t * 14) * (np.sin(2*np.pi*3100*t) + 0.6 * np.sin(2*np.pi*4750*t + 1))
def rise(d=1.8, amp=0.07):
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for k, f in enumerate([523, 659, 784, 1047, 1319]):
        i = int(k * d / 6 * SR); tt = t[:n - i]; s[i:] += np.exp(-tt * 3.2) * np.sin(2*np.pi*f*tt)
    return amp * s / 2
def noteb(f=880, d=0.5, amp=0.09): n = int(d * SR); t = np.arange(n) / SR; return amp * np.exp(-t * 6) * (np.sin(2*np.pi*f*t) + 0.3 * np.sin(2*np.pi*2.76*f*t))

# ================================================================ sons novos da série Seu Agenor (sintetizados)
def coin(amp=0.16):
    n = int(0.45 * SR); t = np.arange(n) / SR; return amp * np.exp(-t * 11) * (np.sin(2*np.pi*2870*t) + 0.7 * np.sin(2*np.pi*3820*t + 0.7) + 0.3 * np.sin(2*np.pi*5600*t))
def pour(d=1.4, amp=0.07):
    n = int(d * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); x = np.convolve(x, np.ones(6) / 6, 'same'); x = x / np.abs(x).max()
    return amp * x * (0.55 + 0.45 * np.sin(2*np.pi*13*t)) * np.minimum(1, np.minimum(t / 0.1, (d - t) / 0.2))
def hum(d=1.2, amp=0.035, f=50):
    n = int(d * SR); t = np.arange(n) / SR; return amp * (np.sin(2*np.pi*f*t) + 0.5 * np.sin(2*np.pi*2*f*t)) * np.minimum(1, np.minimum(t / 0.2, (d - t) / 0.3))
def chatter(d=1.0, amp=0.04):
    n = int(d * SR); t = np.arange(n) / SR; x = np.convolve(rng.standard_normal(n), np.ones(8) / 8, 'same'); x = x / np.abs(x).max()
    return amp * x * (0.5 + 0.5 * np.sign(np.sin(2*np.pi*11*t))) * np.minimum(1, np.minimum(t / 0.1, (d - t) / 0.1))
def jingle(d=0.9, amp=0.12):                                                                       # cadeado/chaves balançando: tinidos metálicos curtos em sequência
    s = np.zeros(int(d * SR))
    for k in range(5):
        i = int(k * 0.09 * SR); c = clink(amp * (1 - k * 0.14)); s[i:i + len(c)] += c[:len(s) - i]
    return s


# ================================================================ sons novos do Ep. 2 (sintetizados, sem amostras externas)
def laugh(d=1.4, amp=0.06, f0=210):                                                   # risada de salão: várias vozes graves/agudas pulsando ("ha ha ha") + ar
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for k in range(4):
        f = f0 * (0.8 + 0.18 * k); ph = rng.random() * 6; rate = 5.2 + 0.6 * k
        puls = np.clip(np.sin(2*np.pi*rate*t + ph), 0, 1) ** 1.5
        vib = 1 + 0.06 * np.sin(2*np.pi*6*t + k)
        s += puls * (np.sin(2*np.pi*np.cumsum(f * vib) / SR) + 0.5 * np.sin(4*np.pi*np.cumsum(f * vib) / SR) + 0.25 * np.sin(6*np.pi*np.cumsum(f * vib) / SR))
    air = np.convolve(rng.standard_normal(n), np.ones(5) / 5, 'same') * 0.15
    x = (s / 4 + air) * np.minimum(1, np.minimum(t / 0.12, (d - t) / 0.3))
    return amp * x / np.abs(x).max()
def chuckle(amp=0.07):                                                                  # "hehehe" baixo e debochado do Seu Agenor
    d = 0.9; n = int(d * SR); t = np.arange(n) / SR; puls = np.clip(np.sin(2*np.pi*6.5*t), 0, 1) ** 2
    f = 118 * (1 + 0.05 * np.sin(2*np.pi*5*t)); x = (np.sin(2*np.pi*np.cumsum(f) / SR) + 0.6 * np.sin(4*np.pi*np.cumsum(f) / SR) + 0.3 * np.sin(6*np.pi*np.cumsum(f) / SR)) * puls
    return amp * x * np.minimum(1, (d - t) / 0.25)
def scrape(d=0.45, amp=0.07):                                                           # cadeira arrastando
    n = int(d * SR); t = np.arange(n) / SR; x = np.convolve(rng.standard_normal(n), np.ones(7) / 7, 'same'); x = x / np.abs(x).max()
    return amp * x * (0.5 + 0.5 * np.sin(2*np.pi*22*t)) * np.sin(np.pi * t / d)
def rain(d, amp=0.03):                                                                  # chuva fina: ruído agudo constante
    n = int(d * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); x = x - np.convolve(x, np.ones(6) / 6, 'same'); x = x / np.abs(x).max()
    return amp * x * np.minimum(1, np.minimum(t / 0.4, (d - t) / 0.4))
def crumple(d=0.5, amp=0.1):                                                            # papel amassando: estalinhos esparsos de ruído
    n = int(d * SR); x = np.zeros(n)
    for _ in range(int(d * 38)):
        i = int(rng.random() * (n - 300)); m = int(rng.uniform(40, 220)); x[i:i + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / (m * 0.3)) * rng.uniform(0.3, 1)
    return amp * x / np.abs(x).max() * np.minimum(1, (n - np.arange(n)) / (0.15 * SR))
def splash(amp=0.1):                                                                    # passo em poça
    n = int(0.28 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); x = x - np.convolve(x, np.ones(5) / 5, 'same'); x = x / np.abs(x).max()
    y = amp * x * np.exp(-t * 14); st = step(amp * 0.8); y[:len(st)] += st; return y
def risingrumble(d, amp=0.09):
    n = int(d * SR); t = np.arange(n) / SR; f = 38 + 34 * (t / d) ** 2; x = np.sin(2*np.pi*np.cumsum(f) / SR) + 0.4 * np.sin(4*np.pi*np.cumsum(f) / SR)
    return amp * x * (t / d) ** 1.4 * np.minimum(1, (d - t) / 0.05)
def idle(d, amp=0.06):                                                                  # motor de carro parado (marcha lenta)
    n = int(d * SR); t = np.arange(n) / SR; f = 31 + 1.5 * np.sin(2*np.pi*3.3*t); x = np.sign(np.sin(2*np.pi*np.cumsum(f) / SR)) * 0.4 + 0.5 * np.sin(2*np.pi*np.cumsum(f * 2) / SR)
    x = np.convolve(x, np.ones(30) / 30, 'same'); return amp * x / np.abs(x).max() * np.minimum(1, np.minimum(t / 0.5, (d - t) / 0.4))
def bell_door(amp=0.09):                                                                # sininho de porta de café
    n = int(1.4 * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for k, f in enumerate([2349, 3136]):
        i = int(k * 0.11 * SR); tt = t[:n - i]; s[i:] += np.exp(-tt * 3.5) * (np.sin(2*np.pi*f*tt) + 0.3 * np.sin(2*np.pi*2.76*f*tt))
    return amp * s / 2
def cafe_room(d, amp=0.02):                                                             # burburinho de café: ruído grave + murmúrio pulsado
    n = int(d * SR); t = np.arange(n) / SR; base = np.convolve(rng.standard_normal(n), np.ones(160) / 160, 'same'); base = base / np.abs(base).max()
    mur = np.convolve(rng.standard_normal(n), np.ones(14) / 14, 'same'); mur = mur / np.abs(mur).max() * (0.4 + 0.6 * np.abs(np.sin(2*np.pi*0.9*t + 1)) * np.abs(np.sin(2*np.pi*2.3*t)))
    return amp * (base + 0.5 * mur) * np.minimum(1, np.minimum(t / 0.3, (d - t) / 0.3))

# ================================================================ CUES: tudo vem do shots JSON (cada shot traz "sfx") + do HUD (placar)
CFG = json.load(open('../motor3d/shots/corre_ep2.json', encoding='utf-8')); HUD = json.load(open('hud.json', encoding='utf-8'))
SH = CFG['shots']; SILENCIO = (56.70, 57.10)                                            # corte seco da música em "Meu sangue ferveu" (também gate do ambiente)
CARD = HUD['card']['t0']
def tem(s, k): return k in (s.get('sfx') or [])
def cadencia(s):
    P = s['pose']; d = max(0.5, s['t1'] - s['t0'])
    if P.get('tipo') == 'correr':
        dist = math.hypot(P['x1'] - P['x0'], (P.get('z1', 0) - P.get('z0', 0))); return 2 * (dist / d) / P.get('passo', 2.3 if P.get('corre', True) else 1.35)
    return 2.2
ev = []                                                                                  # eventos que sobrevivem ao gate do silêncio seco (coração, impacto)
for i, s in enumerate(SH):
    t0, t1, id_ = s['t0'], s['t1'], s['id']; d = t1 - t0
    if t0 > 0.5 and not tem(s, 'whip') and not tem(s, 'corte_seco'): add(t0 - 0.07, whoosh(0.24, 0.085 if s.get('plano') != 'insert' else 0.1), 'whoosh de corte' if i == 1 else None, 'borrão de movimento em cada corte seco')
    if tem(s, 'whip'): add(t0 + s['whip_pan']['em'] - 0.1, whoosh(0.4, 0.2), 'whip-pan', f"{id_}: giro rápido de câmera")
    if tem(s, 'impacto'): add(t0 + 0.02, impact(0.30), 'impacto', f"{id_}: choque / revelação")
    if tem(s, 'impacto_suave'): add(t0 + 0.0, thump(80, 0.25, 0.14), 'baque suave', f"{id_}: a nota cai")
    if tem(s, 'grave'): add(t0 + 0.0, thump(58, 0.45, 0.2), 'grave', f"{id_}: peso dramático no corte")
    if tem(s, 'batida'): add(t0 + 0.05, heartbeat(0.2), 'batida de coração', f"{id_}: tensão")
    if tem(s, 'ambiente_cafe'): add(t0, cafe_room(d + 0.3, 0.02), 'burburinho do café', f"{id_}: o café cheio")
    if tem(s, 'cidade_manha'): add(t0, rumble(d + 0.2, 0.04), 'cidade de manhã', f"{id_}: ruas às 5 da manhã"); add(t0 + 0.3, wind(d, 0.02), None)
    if tem(s, 'vento'): add(t0, wind(d, 0.035), 'vento', f"{id_}: vento")
    if tem(s, 'vento_grave'): add(t0, wind(d, 0.05), 'vento grave', f"{id_}: o medo de dormir na rua"); add(t0, rumble(d, 0.03), None)
    if tem(s, 'chuva_fina'): add(t0, rain(d + 0.2, 0.03), 'chuva fina', f"{id_}: beco molhado")
    if tem(s, 'motor_ligado'): add(t0, idle(d + 0.3, 0.07), 'motor ligado', f"{id_}: o carro preto espera")
    if tem(s, 'xicaras'): add(t0 + 0.25, clink(0.12), 'louça', f"{id_}: xícaras"); add(t0 + 0.7, clink(0.09), None)
    if tem(s, 'xicara_tilinta') or tem(s, 'tremor'):
        k = 0.0; rate = 0.22 if tem(s, 'tremor') else 0.38
        while t0 + 0.15 + k < t1 - 0.1: add(t0 + 0.15 + k, clink(0.07 + 0.03 * (k % 0.76 < 0.38)), 'xícara tilintando na bandeja' if k == 0 else None, f"{id_}: a mão treme"); k += rate
    if tem(s, 'xicara_pousa'): add(t0 + 1.25, clunk(0.14), 'xícara pousa', f"{id_}: sem derrubar uma gota"); add(t0 + 1.27, clink(0.1), None)
    if tem(s, 'papel'): add(t0 + 0.15, rustle(0.35, 0.09), 'papel', f"{id_}: notas")
    if tem(s, 'papel_amassa'): add(t0 + 0.55, crumple(0.5, 0.11), 'nota amassada', f"{id_}: Seu Agenor joga a nota")
    if tem(s, 'papel_cai'): add(t0 + 0.55, rustle(0.25, 0.08), 'nota cai no piso', f"{id_}: a nota de R$ 5 pousa ao lado do pé"); add(t0 + 0.57, thump(90, 0.12, 0.08), None)
    if tem(s, 'moedas'):
        for k in range(3): add(t0 + 0.15 + k * 0.17, coin(0.12 - k * 0.025), 'moedas' if k == 0 else None, f"{id_}: dinheiro")
    if tem(s, 'subida'): add(t0 + 0.6, rise(1.9, 0.07), 'subida em dourado', f"{id_}: o saldo sobe para R$ 125")
    if tem(s, 'riso_salao'): add(t0 + 0.2, laugh(min(1.7, d - 0.1), 0.055), 'risada do salão', f"{id_}: os clientes riem do Polo")
    if tem(s, 'risinho'): add(t0 + 0.35, chuckle(0.07), 'risinho do Seu Agenor', f"{id_}: sorriso de quem adora ver os outros por baixo")
    if tem(s, 'gargalhada'): add(t0 + 0.05, laugh(1.1, 0.08, 150), 'gargalhada do Seu Agenor', f"{id_}: ele ri do Polo")
    if tem(s, 'coracao'): ev.append((t0 + 0.2, heartbeat(0.22), 'coração', f"{id_}: o sangue ferve")); ev.append((t0 + 1.4, heartbeat(0.18), None, None))
    if tem(s, 'impacto_grave'): ev.append((t0 + (0.4 if id_.startswith('s28') else 0.7), impact(0.34), 'impacto grave', f"{id_}: " + ('a música volta depois do silêncio seco' if id_.startswith('s28') else 'o carro preto')))
    if tem(s, 'porta_abre'): add(t0 + 0.12, creak(0.55), 'porta de vidro', f"{id_}: abre"); add(t0 + 0.62, clunk(0.2), None)
    if tem(s, 'sino_porta'): add(t0 + 0.2, bell_door(0.09), 'sininho da porta', f"{id_}: Seu Agenor entra")
    if tem(s, 'passos_sapato'): steps(t0, t1, 1.8 * math.pi, 0.17, 'passos de sapato social', f"{id_}: Seu Agenor entra com ar superior")
    if tem(s, 'cadeira'): add(t0 + 0.9, scrape(0.4, 0.07), 'cadeira', f"{id_}: Seu Agenor senta na mesa do meio")
    if tem(s, 'agua'): add(t0 + 0.2, pour(1.2, 0.05), 'água', f"{id_}: lavando xícara")
    if tem(s, 'vapor'): add(t0 + 0.3, hiss(1.2, 0.04), 'vapor', f"{id_}: café quente")
    if tem(s, 'espresso'): add(t0 + 0.3, hiss(1.0, 0.09), 'máquina de espresso', f"{id_}: vapor"); add(t0 + 0.9, pour(1.2, 0.04), None)
    if tem(s, 'respiracao'): add(t0 + 0.1, breath(0.06), 'respiração', f"{id_}: \"Respirei fundo\""); add(t0 + 0.9, breath(0.05), None)
    if tem(s, 'tic'): add(t0 + 0.9, tick(0.12), 'tic', f"{id_}: tensão seca")
    if tem(s, 'grave_sobe'): add(t0, risingrumble(d, 0.1), 'grave subindo', f"{id_}: a ideia que vai virar o jogo")
    if tem(s, 'passo_agua'): steps(t0, t1, 2.3 * math.pi, 0.11, 'passos na poça', f"{id_}: o tênis pisa na água"); add(t0 + 0.5, splash(0.1), None)
    if tem(s, 'passos') or tem(s, 'passos_corrida'): steps(t0, t1, cadencia(s) * math.pi, 0.12, 'passos', f"{id_}: Polo se move")
    if tem(s, 'corte_seco'): ev.append((t0, thump(48, 0.5, 0.3), 'corte seco', f"{id_}: card final preto"))
# HUD: o placar entra com um "pop" a cada reaparição (shots com hud:true), pulsa nos valores lidos e sobe em moedas (65 → 125)
prev = False
for s in SH:
    if s.get('hud') and not prev and s['t0'] < CARD: add(s['t0'] + 0.02, click(0.1), 'pop do placar' if s['t0'] < 2 else None, 'placar entra com easeOutBack')
    prev = bool(s.get('hud'))
for c in HUD['saldo']:
    if c['tipo'] != 'anima': continue
    n = c.get('passos', 8)
    for k in range(n): add(c['t0'] + k / n * (c['t1'] - c['t0']), coin(0.11), 'moeda (saldo sobe)' if k == 0 else None, 'cada degrau do saldo: R$ 65 → R$ 125')
for p in HUD['pulsos']: add(p['t'], tick(0.1), 'pulso do HUD' if p is HUD['pulsos'][0] else None, 'o número lido na narração pulsa')
add(HUD['direita'][1]['t0'], noteb(988, 0.6, 0.08), 'FALTAM', 'o placar vira FALTAM R$ 475 (2 DIAS)')
# ---------- gate do silêncio seco (0,4 s): ambiente e efeitos somem junto com a música; só o coração e o impacto sobrevivem ----------
def gate(a, b, r=0.012):
    i, j = int(a * SR), int(b * SR); g = np.ones(N); g[i:j] = 0; k = int(r * SR); g[i - k:i] = np.linspace(1, 0, k); g[j:j + k] = np.linspace(0, 1, k); return g
out *= gate(*SILENCIO)
for t, sig, label, why in ev: add(t, sig, label, why)
# ---------- card final (corte seco): tudo some no quadro do corte, só o baque ----------
i = int((CARD - 0.012) * SR); out[i:] *= np.concatenate([np.linspace(1, 0, int(0.012 * SR)), np.zeros(N - i - int(0.012 * SR))]) if N - i > int(0.012 * SR) else 1
for t, sig, label, why in ev:
    if t >= CARD - 0.01: add(t, sig)
# ---------- saída ----------
pk = np.abs(out).max(); print('peak', round(pk, 3))
os.makedirs('audio', exist_ok=True); os.makedirs('work', exist_ok=True)
with wave.open('audio/sfx_stem.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
with open('work/SOUND_PLAN.md', 'w') as f:
    f.write('# Plano de som — Ep. 2 de "O Corre do Polo"\n\nNarração do usuário como trilha mestre (só limitador de pico, −1,5 dBFS; 0,52 s de silêncio no fim). Trilha sintetizada (music.py) ≈ 22 dB abaixo da voz (medido), subindo nas pausas (duck_music.py), **cortada a seco em 56,70–57,10 s** ("Meu sangue ferveu") e no card final (101,60 s). Efeitos sintetizados (sfx.py), cada um ligado a um shot ou ao placar.\n\n| Início (s) | Duração (s) | Som | Propósito |\n|---|---|---|---|\n')
    for c in sorted(cues): f.write(f'| {c[0]:.2f} | {c[1]:.2f} | {c[2]} | {c[3]} |\n')
print(len(cues), 'cues documentados')
