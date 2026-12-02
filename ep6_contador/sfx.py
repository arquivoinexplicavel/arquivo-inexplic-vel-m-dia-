# Efeitos sintetizados (24 kHz mono). Biblioteca de sons + "whoosh" automático em cada corte do shots.js.
# Episódio O Contador de Palavras: edite só a seção CUES no fim (cada som ligado a uma ação visível). Gera audio/sfx_stem.wav e work/SOUND_PLAN.md.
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

# ================================================================ sons novos do episódio O Contador de Palavras (sintetizados, sem amostras externas)
def ring(d=0.9, amp=0.13):                                   # toque de celular: dois tons (440+480 Hz) em rajadas
    n = int(d * SR); t = np.arange(n) / SR; x = np.sin(2*np.pi*440*t) + np.sin(2*np.pi*480*t)
    return amp * x / 2 * (0.5 + 0.5 * np.sign(np.sin(2*np.pi*20*t))) * np.minimum(1, np.minimum(t / 0.01, (d - t) / 0.04))
def vib(d=0.5, amp=0.12): return buzz(d, amp, 88)           # vibração do celular na mesa
def honk(d=0.55, amp=0.12):                                  # buzina: terça maior em onda quadrada suavizada
    n = int(d * SR); t = np.arange(n) / SR; x = np.sign(np.sin(2*np.pi*392*t)) + np.sign(np.sin(2*np.pi*494*t)); x = np.convolve(x, np.ones(6) / 6, 'same')
    return amp * x / 2 * np.minimum(1, np.minimum(t / 0.015, (d - t) / 0.05))
def beep(f=880, d=0.09, amp=0.12): n = int(d * SR); t = np.arange(n) / SR; return amp * np.sin(2*np.pi*f*t) * np.minimum(1, np.minimum(t / 0.004, (d - t) / 0.02))
def drain(d, amp=0.09):                                      # contador caindo: ticks cada vez mais graves (como água descendo)
    s = np.zeros(int(d * SR) + int(0.1 * SR)); k = 0; t = 0.0
    while t < d:
        f = 2400 - 1300 * t / d; n = int(0.05 * SR); tt = np.arange(n) / SR; c = amp * np.exp(-tt * 70) * np.sin(2*np.pi*f*tt); i = int(t * SR); s[i:i + n] += c[:len(s) - i]; t += 0.11 - 0.05 * t / d; k += 1
    return s
def zap(d=0.28, amp=0.16):                                   # contador apagando: desce seco + clique
    n = int(d * SR); t = np.arange(n) / SR; f = 1800 * np.exp(-t * 11) + 90; return amp * np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t * 9)
def corte_seco(arr, sr, t, d, ramp=0.012):                   # silêncio seco (~0,4 s): sobe e desce em 12 ms
    i, j = int(t * sr), int((t + d) * sr); r = int(ramp * sr); g = np.ones(len(arr))
    g[max(0, i - r):i] = np.linspace(1, 0, i - max(0, i - r)); g[i:j] = 0; g[j:j + r] = np.linspace(0, 1, min(r, len(g) - j))
    return arr * g

# ================================================================ CUES: tudo vem do shots JSON (cada shot traz "sfx") + do HUD (contador)
CFG = json.load(open('../motor3d/shots/contador.json', encoding='utf-8')); HUD = json.load(open('hud.json', encoding='utf-8'))
SH = CFG['shots']; CORTES = []
def tem(s, k): return k in (s.get('sfx') or [])
def cadencia(s):
    P = s['pose']; d = max(0.5, s['t1'] - s['t0'])
    if P.get('tipo') == 'correr':
        dist = math.hypot(P['x1'] - P['x0'], (P.get('z1', 0) - P.get('z0', 0))); return 2 * (dist / d) / P.get('passo', 2.3 if P.get('corre', True) else 1.35)
    return 2.2
for i, s in enumerate(SH):
    t0, t1 = s['t0'], s['t1']; sid = s['id']
    if t0 > 0.5: add(t0 - 0.07, whoosh(0.24, 0.085), 'whoosh de corte' if i == 1 else None, 'borrão de movimento em cada corte seco')
    if tem(s, 'impacto'): add(t0 + 0.02, impact(0.30), 'impacto', f"{sid}: choque / revelação")
    if tem(s, 'impacto_grave'): add(t0 + 0.02, thump(50, 0.5, 0.36), 'impacto grave', f"{sid}: peso emocional"); add(t0 + 0.02, impact(0.2), None)
    if tem(s, 'batida'): add(t0 + 0.05, heartbeat(0.22), 'batida de coração', f"{sid}: tensão")
    if tem(s, 'coracao'): add(t0 + 0.2, heartbeat(0.2), 'coração', f"{sid}: o irmão diz que ninguém se importa"); add(t0 + 1.4, heartbeat(0.17), None)
    if tem(s, 'ambiente_noite'): add(t0, room(t1 - t0 + 0.2, 0.017), 'ambiente da noite', f"{sid}: sala à noite"); add(t0, wind(t1 - t0 + 0.2, 0.012), None)
    if tem(s, 'ambiente_rua_dia'): add(t0, wind(t1 - t0 + 0.2, 0.03), 'ambiente da rua (dia)', f"{sid}: rua ao sol"); add(t0 + 0.2, rumble(t1 - t0, 0.03), None)
    if tem(s, 'ambiente_rua_noite'): add(t0, wind(t1 - t0 + 0.2, 0.03), 'ambiente da rua (noite)', f"{sid}: rua fria"); add(t0 + 0.2, rumble(t1 - t0, 0.025), None)
    if tem(s, 'ambiente_mercado'): add(t0, hum(t1 - t0 + 0.2, 0.02, 120), 'ambiente do mercado', f"{sid}: refrigeração e lâmpadas")
    if tem(s, 'ambiente_cafe'): add(t0, chatter(t1 - t0 + 0.2, 0.03), 'ambiente do café', f"{sid}: murmúrio"); add(t0, hum(t1 - t0 + 0.2, 0.015, 100), None)
    if tem(s, 'vento'): add(t0, wind(t1 - t0, 0.035), 'vento', f"{sid}: vento")
    if tem(s, 'carros'): add(t0 + 0.2, rumble(min(1.8, t1 - t0), 0.06), 'carros', f"{sid}: pista")
    if tem(s, 'buzina'): add(t0 + 0.9, honk(0.5, 0.12), 'buzina', f"{sid}: trânsito, o Polo discute"); add(t0 + 1.6, honk(0.35, 0.1), None)
    if tem(s, 'porta_abre'): add(t0 + 0.02, creak(0.6), 'porta', f"{sid}: abre"); add(t0 + 0.55, clunk(0.26), None)
    if tem(s, 'porta_fecha'): add(t0 + 0.9, clunk(0.28), 'porta fecha', f"{sid}: chegou em casa")
    if tem(s, 'lacre'): add(t0 + 0.38, click(0.2), 'lacre', f"{sid}: a mão tapa a boca (trava)"); add(t0 + 0.4, clunk(0.2), None)
    if tem(s, 'caixa_registradora'): add(t0 + 0.9, clink(0.15), 'caixa registradora', f"{sid}: preço absurdo"); add(t0 + 0.92, coin(0.12), None)
    if tem(s, 'xicara'): add(t0 + 0.8, clink(0.13), 'xícara', f"{sid}: mesa do café")
    if tem(s, 'celular_vibra_leve'): add(t0 + 0.4, vib(0.45, 0.05), 'celular vibrando', f"{sid}: o celular na mão do Polo")
    if tem(s, 'celular_toca'): add(t0 + 0.22, ring(0.5, 0.13), 'celular toca', f"{sid}: 'o celular tocou' (26,74 s)"); add(t0 + 0.9, ring(0.5, 0.13), None)
    if tem(s, 'celular_vibra'): add(t0 + 0.22, vib(0.5, 0.13), 'vibração', f"{sid}: celular vibra na mesinha"); add(t0 + 0.9, vib(0.5, 0.12), None)
    if tem(s, 'celular_atende'): add(t0 + 0.04, click(0.2), 'atende', f"{sid}: toca na tela"); add(t0 + 0.1, beep(1320, 0.07, 0.08), None)
    if tem(s, 'respiracao'): add(t0 + 0.2, breath(0.06), 'respiração', f"{sid}: respira fundo"); add(t0 + 1.3, breath(0.05), None)
    if tem(s, 'subida_tensa'): add(t0 + 0.2, rise(2.4, 0.05), 'subida tensa', f"{sid}: decide")
    if tem(s, 'contador_sobe'): add(t0 + 0.0, rise(0.55, 0.07), 'contador sobe 3 → 100', f"{sid}: flashback do dia")
    if tem(s, 'contador_pisca'):
        for k, dt in enumerate((0.28, 0.5, 0.72)): add(t0 + dt, beep(880, 0.09, 0.1), 'contador pisca' if k == 0 else None, f"{sid}: 'piscou em vermelho'")
    for tok in (s.get('sfx') or []):
        if tok.startswith('corte_seco_som:'): _, a, b = tok.split(':'); CORTES.append((float(a), float(b))); add(float(a) + float(b), thump(55, 0.45, 0.32), 'volta do som (impacto)', f"{sid}: o silêncio acaba e o 'três' entra"); add(float(a) + float(b), beep(880, 0.1, 0.1), None)
    if tem(s, 'passos') or tem(s, 'passos_correndo'): steps(t0, t1, cadencia(s) * math.pi, 0.14 if tem(s, 'passos_correndo') else 0.12, 'passos', f"{sid}: Polo se move")
# HUD: o contador (cai/sobe a cada degrau, tick a cada palavra gasta, apaga no 'zerou')
cs = HUD['contador']
for c in cs:
    if c['tipo'] == 'anima' and c['ate'] < c['de']: add(c['t0'], drain(c['t1'] - c['t0'], 0.09), 'contador cai', f"{c['de']} → {c['ate']}: palavras sendo gastas")
for a, b in zip(cs, cs[1:]):
    if a['tipo'] == 'fixo' and b['tipo'] == 'fixo' and b.get('valor', 9) < a.get('valor', 0): add(b['t0'], tick(0.2), 'tick do contador', f"{a['valor']} → {b['valor']}: uma palavra a menos"); add(b['t0'], thump(80, 0.2, 0.18), None)
add(HUD['apaga_em'], zap(0.3, 0.2), 'contador apaga (som seco)', "'o contador zerou'")
for p in HUD['pulsos']: add(p['t'], tick(0.10), 'pulso do HUD' if p is HUD['pulsos'][0] else None, 'o número lido na narração pulsa')
k = 0.0
while k < 2.3: add(k + 0.05, beep(880, 0.05, 0.035), 'alarme baixinho do contador (gancho)' if k == 0 else None, 'PALAVRAS: 3 piscando em vermelho'); k += 0.385
add(0.0, shimmer(1.2, 0.05), 'brilho frio', 'gancho: tela do celular acesa')
for a, d in CORTES: out[:] = corte_seco(out, SR, a, d)                         # corte seco de som (~0,4 s): efeitos e ambiente somem; a voz (narração) não é tocada
# ---------- saída ----------
pk = np.abs(out).max(); print('peak', round(pk, 3), '| cortes secos:', CORTES)
os.makedirs('audio', exist_ok=True); os.makedirs('work', exist_ok=True)
with wave.open('audio/sfx_stem.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
with open('work/SOUND_PLAN.md', 'w') as f:
    f.write('# Plano de som — O Contador de Palavras\n\nNarração original como trilha mestre (só limitador de pico, −1,5 dBFS). Trilha sintetizada (music.py) ≈ 22 dB abaixo da voz (medido), subindo nas pausas (duck_music.py). Efeitos sintetizados (sfx.py), cada um ligado a uma ação visível. **Corte seco de som: 39,3–39,7 s** (efeitos, ambiente e música a zero em 12 ms; só a narração fica).\n\n| Início (s) | Duração (s) | Som | Propósito |\n|---|---|---|---|\n')
    for c in sorted(cues): f.write(f'| {c[0]:.2f} | {c[1]:.2f} | {c[2]} | {c[3]} |\n')
