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

# ================================================================ sons novos do Ep. 4 (sintetizados, sem amostras externas)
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

# ================================================================ CUES: tudo vem do shots JSON (cada shot traz "sfx") + do HUD (degraus do contador)
CFG = json.load(open('../motor3d/shots/ep4.json', encoding='utf-8')); HUD = json.load(open('hud.json', encoding='utf-8'))
SH = CFG['shots']
def tem(s, k): return k in (s.get('sfx') or [])
def cadencia(s):                                              # passos por segundo = 2 x velocidade / passo (o mesmo passo que o motor usa para o ciclo de pernas)
    P = s['pose']; d = max(0.5, s['t1'] - s['t0'])
    if P.get('tipo') == 'correr':
        dist = math.hypot(P['x1'] - P['x0'], (P.get('z1', 0) - P.get('z0', 0))); return 2 * (dist / d) / P.get('passo', 2.3 if P.get('corre', True) else 1.35)
    return 2.4
for i, s in enumerate(SH):
    t0, t1 = s['t0'], s['t1']
    if t0 > 0.5: add(t0 - 0.07, whoosh(0.24, 0.085), 'whoosh de corte' if i == 1 else None, 'borrão de movimento em cada corte seco')
    if tem(s, 'impacto'): add(t0 + 0.02, impact(0.30), 'impacto', f"{s['id']}: choque / revelação")
    if tem(s, 'batida'): add(t0 + 0.05, heartbeat(0.22), 'batida de coração', f"{s['id']}: tensão")
    if tem(s, 'ambiente') or tem(s, 'ambiente_sala'): add(t0, room(t1 - t0 + 0.2, 0.016), 'ambiente da sala', f"{s['id']}: respiro do cômodo")
    if tem(s, 'ambiente_rua'): add(t0, wind(t1 - t0, 0.03), 'ambiente de rua', f"{s['id']}: vento de rua")
    if tem(s, 'celular_vibra'):
        for k in range(3): add(t0 + 0.05 + k * 0.45, buzz(0.32, 0.11), 'celular vibrando' if k == 0 else None, f"{s['id']}: o pai liga")
    if tem(s, 'celular_para'): add(t0 + 0.08, click(0.22), 'clique', f"{s['id']}: recusa a ligação")
    if tem(s, 'trem_ao_longe'): add(t0, rumble(t1 - t0 + 1.2, 0.05), 'trem ao longe', f"{s['id']}: estação")
    if tem(s, 'notificacao'): add(t0 + 0.12, noteb(1318, 0.5, 0.09), 'notificação', f"{s['id']}: mensagem do pai"); add(t0 + 0.32, noteb(1760, 0.5, 0.07))
    if tem(s, 'bolso'): add(t0 + 0.55, rustle(0.5, 0.09), 'tecido', f"{s['id']}: celular no bolso")
    if tem(s, 'passos') or tem(s, 'passos_corrida'): steps(t0, t1, cadencia(s) * math.pi, 0.12 if tem(s, 'passos') else 0.15, 'passos', f"{s['id']}: Polo se move")
    if tem(s, 'respiracao'):
        k = 0.0
        while t0 + 0.2 + k < t1 - 0.2: add(t0 + 0.2 + k, breath(0.05), 'respiração ofegante' if k == 0 else None, f"{s['id']}: sem ar"); k += 0.62
    if tem(s, 'zumbido_vermelho'): add(t0 + 0.9, buzz(1.4, 0.07, 58), 'zumbido vermelho', f"{s['id']}: a luz da janela")
    if tem(s, 'freada'): add(t0 + 0.02, skid(0.45, 0.1), 'freada', f"{s['id']}: Polo para de repente")
    if tem(s, 'porta_abre'): add(t0 + 0.02, creak(0.6), 'porta', f"{s['id']}: abre"); add(t0 + 0.55, clunk(0.28), None)
    if tem(s, 'xicara'): add(t0 + 0.7, clink(0.14), 'xícara', f"{s['id']}: café frio")
    if tem(s, 'celular_cai'):
        te = t0 + 0.1 + math.sqrt(2 * 0.95 / 9.8); add(te, clunk(0.3), 'celular cai', f"{s['id']}: larga o celular")
    if tem(s, 'quica'):
        te = t0 + 0.1 + math.sqrt(2 * 0.95 / 9.8); add(te + 0.22, clunk(0.14), None); add(te + 0.4, clunk(0.07), None)
    if tem(s, 'abraco'): add(t0 + 0.8, rustle(0.6, 0.09), 'abraço', f"{s['id']}: tecido do moletom"); add(t0 + 1.2, thump(80, 0.5, 0.18), None)
    if tem(s, 'coracao'): add(t0 + 0.2, heartbeat(0.2), 'coração', f"{s['id']}: o contador para"); add(t0 + 1.4, heartbeat(0.17), None)
    if tem(s, 'subida_ambar'): add(t0 + 0.15, rise(1.9, 0.08), 'subida em âmbar', f"{s['id']}: o número volta a subir")
    if tem(s, 'shimmer'): add(t0 + 0.2, shimmer(1.4, 0.05), 'brilho', f"{s['id']}: calor")
    if tem(s, 'whoosh_loop'): add(DUR - 0.62, whoosh(0.6, 0.1), 'whoosh de loop', 'emenda com o macro do 0:00')
# contador: um "tick" a cada degrau; estouro no "parou"; notas subindo quando volta a subir
for c in HUD['contador']:
    if c['tipo'] == 'desce':
        n = c['de'] - c['ate']                                   # n minutos percorridos; um tick a cada minuto cheio (relógio corrido mm:ss)
        for k in range(n + 1): add(c['t0'] + k / n * (c['t1'] - c['t0']), tick(0.16), 'tick do contador' if k == 0 else None, 'cada minuto cheio do contador')
    elif c['tipo'] == 'sobe':
        n = c['ate'] - c['de']
        for k in range(n): add(c['t0'] + k / n * (c['t1'] - c['t0']), noteb(660 * 2 ** ((k % 12) / 12 * 0 + [0, 2, 4, 7, 9][k % 5] / 12), 0.35, 0.05), 'notas subindo' if k == 0 else None, 'o número volta a subir (âmbar)')
    if c.get('parou'): add(c['parou'], thump(50, 0.7, 0.3), 'parou de descer', 'o contador congela')
add(0.0, shimmer(1.2, 0.05), 'brilho vermelho', 'gancho: contador 10:00')
# ---------- saída ----------
pk = np.abs(out).max(); print('peak', round(pk, 3))
os.makedirs('audio', exist_ok=True); os.makedirs('work', exist_ok=True)
with wave.open('audio/sfx_stem.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
with open('work/SOUND_PLAN.md', 'w') as f:
    f.write('# Plano de som\n\nNarração original como trilha mestre (só limitador de pico, −1,5 dBFS). Trilha sintetizada (music.py) ≈ 22 dB abaixo da voz (medido), subindo nas pausas (duck_music.py). Efeitos sintetizados (sfx.py), cada um ligado a uma ação visível.\n\n| Início (s) | Duração (s) | Som | Propósito |\n|---|---|---|---|\n')
    for c in sorted(cues): f.write(f'| {c[0]:.2f} | {c[1]:.2f} | {c[2]} | {c[3]} |\n')
