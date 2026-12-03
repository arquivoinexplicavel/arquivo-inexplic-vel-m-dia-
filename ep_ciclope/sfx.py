# Efeitos sintetizados (24 kHz mono). Biblioteca de sons + "whoosh" automático em cada corte do shots.js.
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

# ================================================================ sons novos do ep. Ciclope (sintetizados, sem amostras externas)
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

# ================================================================ sons novos do ep. Ciclope (sintetizados)
def clang(amp=0.2, f=820):       # panela: metal oco, curto
    n = int(0.45 * SR); t = np.arange(n) / SR; return amp * np.exp(-t * 11) * (np.sin(2*np.pi*f*t) + 0.7 * np.sin(2*np.pi*f*2.32*t + 1) + 0.4 * np.sin(2*np.pi*f*3.9*t))
def heavy(amp=0.3):              # passo do gigante: pancada grave + poeira
    n = int(0.3 * SR); t = np.arange(n) / SR; f = 52 * np.exp(-t * 8) + 30
    return amp * np.exp(-t * 12) * np.sin(2*np.pi*np.cumsum(f)/SR) + 0.35 * amp * np.exp(-t * 30) * rng.standard_normal(n)
def heavy_steps(t0, t1, rate, amp, label, why):
    k = math.ceil(t0 * rate); first = True
    while k / rate < t1:
        add(k / rate, heavy(amp), label if first else None, why if first else None); first = False; k += 1
def sigh(amp=0.07):
    n = int(1.0 * SR); t = np.arange(n) / SR; x = np.convolve(rng.standard_normal(n), np.ones(14) / 14, 'same'); x = x / np.abs(x).max()
    return amp * x * np.sin(np.pi * t / 1.0) ** 2 * np.exp(-t * 1.2)
def birds(d, amp=0.02):           # pios ao longe (praça no entardecer): chilros curtos e espaçados
    s = np.zeros(int(d * SR))
    for k in range(int(d * 1.4)):
        i = int(rng.uniform(0, max(0.01, d - 0.3)) * SR); n = int(0.09 * SR); t = np.arange(n) / SR; f = rng.uniform(2800, 4200)
        s[i:i + n] += amp * np.sin(np.pi * t / 0.09) * np.sin(2*np.pi*(f + 700 * np.sin(2*np.pi*22*t)) * t)
    return s

# ================================================================ CUES: tudo vem do shots JSON (campo "sfx" de cada shot) + whoosh automático em cada corte
CFG = json.load(open('../motor3d/shots/ciclope.json', encoding='utf-8'))
SH = CFG['shots']
SECO = (83.34, 83.74)             # pausa dramática antes de "Eita bicho louco, véi.": tudo mudo por 0,4 s (a música também; ver duck_music.py)
def tem(s, k): return k in (s.get('sfx') or [])
def cadencia(s, base):
    P = s.get('pose', {}); d = max(0.5, s['t1'] - s['t0'])
    for A in s.get('atores', []):
        PP = A.get('pose', {})
        if PP.get('tipo') == 'correr' and 'x1' in PP:
            dist = math.hypot(PP['x1'] - PP['x0'], PP.get('z1', 0) - PP.get('z0', 0)); return 2 * (dist / d) / (2.3 if PP.get('corre', True) else 1.35)
    return base
for i, s in enumerate(SH):
    t0, t1 = s['t0'], s['t1']
    seco = tem(s, 'silencio_subito') or s['id'].startswith('s43')
    if t0 > 0.5 and tem(s, 'whoosh') and not seco: add(t0 - 0.07, whoosh(0.24, 0.085), 'whoosh de corte' if i == 1 else None, 'borrão de movimento em cada corte seco')
    if tem(s, 'impacto_grave'): add(t0 + 0.03, impact(0.34), 'impacto grave', f"{s['id']}: o gigante / escala")
    if tem(s, 'impacto'): add(t0 + 0.02, impact(0.26), 'impacto', f"{s['id']}: choque")
    if tem(s, 'ambiente_praca'): add(t0, wind(min(14.0, 12.0), 0.028), 'ambiente da praça', f"{s['id']}: vento do entardecer"); add(t0 + 0.3, birds(11.0, 0.016), 'pios ao longe', f"{s['id']}: praça viva")
    if tem(s, 'vento'): add(t0, wind(t1 - t0, 0.03), 'vento', f"{s['id']}: praça vazia")
    if tem(s, 'vento_folhas'): add(t0, wind(t1 - t0, 0.03), 'vento nas folhas', f"{s['id']}: a árvore"); add(t0 + 0.2, rustle(t1 - t0 - 0.3, 0.07), None)
    if tem(s, 'passos_correndo'): steps(t0, t1, min(4.0, max(2.4, cadencia(s, 3.2))) * math.pi, 0.15, 'passos correndo', f"{s['id']}: corrida")
    if tem(s, 'passos'): steps(t0, t1, 2.3 * math.pi, 0.10, 'passos', f"{s['id']}: anda")
    if tem(s, 'passos_pesados'): heavy_steps(t0, t1, 1.35, 0.26, 'passos pesados', f"{s['id']}: o gigante anda")
    if tem(s, 'passos_pesados_distantes'): heavy_steps(t0, t1, 1.35, 0.10, 'passos pesados distantes', f"{s['id']}: some na esquina")
    if tem(s, 'panela_clang'): add(t0 + 0.9, clang(0.2), 'clang da panela', f"{s['id']}: a panela balança na corrida"); add(t0 + 1.25, clang(0.14, 760), None)
    if tem(s, 'panela_clang_suave'): add(t0 + 0.55, clang(0.12, 700), 'panela baixa', f"{s['id']}: tira a panela")
    if tem(s, 'respiracao_curta'):
        k = 0.0
        while t0 + 0.3 + k < t1 - 0.2: add(t0 + 0.3 + k, breath(0.05), 'respiração curta' if k == 0 else None, f"{s['id']}: raiva ofegante"); k += 0.7
    if tem(s, 'piscada'): add(t0 + 0.7, click(0.12), 'piscada do olho', f"{s['id']}: olho único pisca")
    if tem(s, 'soltar_braco'): add(t0 + 0.35, rustle(0.4, 0.07), 'braço cai', f"{s['id']}: o cara baixa o braço")
    if tem(s, 'sentar_banco'): add(t0 + 0.55, rustle(0.5, 0.08), 'senta no banco', f"{s['id']}: tecido + madeira"); add(t0 + 0.75, clunk(0.14), None)
    if tem(s, 'suspiro'): add(t0 + 0.9, sigh(0.07), 'suspiro', f"{s['id']}: alívio")
# nada soa durante a pausa seca: corta os efeitos nela
i0, i1 = int(SECO[0] * SR), int(SECO[1] * SR); out[i0:i1] = 0
# ---------- saída ----------
pk = np.abs(out).max(); print('peak', round(pk, 3))
os.makedirs('audio', exist_ok=True); os.makedirs('work', exist_ok=True)
with wave.open('audio/sfx_stem.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
with open('work/SOUND_PLAN.md', 'w') as f:
    f.write('# Plano de som — O Ciclope da Praça\n\nNarração tratada (cortes >0,4 s, atempo 1.08) como trilha mestre (só limitador de pico, −1,5 dBFS). Trilha sintetizada (music.py) ≈ 22 dB abaixo da voz, subindo nas pausas (duck_music.py). Música e efeitos CORTADOS A SECO em 83,34–83,74 s (pausa antes do "Eita bicho louco, véi.").\n\n| t (s) | dur (s) | som | por quê |\n|---|---|---|---|\n')
    for c in sorted(cues): f.write(f'| {c[0]:.2f} | {c[1]:.2f} | {c[2]} | {c[3]} |\n')
