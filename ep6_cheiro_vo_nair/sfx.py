# Efeitos sintetizados (24 kHz mono) para "O Cheiro da Vó Nair". Cada som está ligado a uma ação visível do plano de cortes
# (work/plano_cortes.json) e aos tempos reais da narração. Gera audio/sfx_stem.wav e work/SOUND_PLAN.md.
import numpy as np, wave, math, os, json
os.chdir(os.path.dirname(os.path.abspath(__file__)))
PLANO = json.load(open('work/plano_cortes.json', encoding='utf-8')); DUR = PLANO['duracao']; SH = PLANO['shots']
SR = 24000; N = int(DUR * SR); out = np.zeros(N); rng = np.random.default_rng(7); cues = []
def add(t, sig, label=None, why=None):
    i = int(t * SR)
    if i >= N or i < 0: return
    j = min(N, i + len(sig)); out[i:j] += sig[:j - i]
    if label: cues.append((t, len(sig) / SR, label, why))
def T(d): return np.arange(int(d * SR)) / SR
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def nz(n): return rng.standard_normal(n)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def fade(x, a=0.01, b=0.02):
    n = len(x); x = x.copy(); ia, ib = int(a * SR), int(b * SR)
    if ia: x[:ia] *= np.linspace(0, 1, ia)
    if ib: x[-ib:] *= np.linspace(1, 0, ib)
    return x
# ---------------------------------------------------------------- biblioteca
def whoosh(d=0.26, amp=0.085): n = int(d * SR); return amp * norm(lp(nz(n), 30)) * np.sin(np.pi * np.arange(n) / n) ** 2
def step(amp=0.12): t = T(0.09); return amp * np.exp(-t * 55) * (np.sin(2*np.pi*95*t) + 0.5 * nz(len(t)) * np.exp(-t * 120))
def stepL(amp=0.06): return step(amp) * 0.8
def impact(amp=0.3): t = T(0.5); f = 90 * np.exp(-t * 6) + 40; return amp * np.exp(-t * 7) * np.sin(2*np.pi*np.cumsum(f)/SR)
def thump(f=62, d=0.28, amp=0.26): t = T(d); ff = f * np.exp(-t * 9) + 38; return amp * np.exp(-t * 11) * np.sin(2*np.pi*np.cumsum(ff)/SR)
def heartbeat(amp=0.22): s = np.zeros(int(0.6 * SR)); a = thump(62, 0.28, amp); b = thump(54, 0.26, amp * 0.8); s[:len(a)] += a; i = int(0.24 * SR); s[i:i+len(b)] += b; return s
def bell(f, d=1.2, amp=0.08): t = T(d); return amp * np.exp(-t * 4) * (np.sin(2*np.pi*f*t) + 0.3 * np.sin(2*np.pi*2.76*f*t) + 0.1 * np.sin(2*np.pi*5.4*f*t))
def ding(f=1318, amp=0.1): s = bell(f, 0.9, amp); i = int(0.11 * SR); b = bell(f * 1.5, 0.9, amp * 0.8); s[i:] += b[:len(s) - i]; return s
def shimmer(d=1.2, amp=0.06):
    t = T(d); s = np.zeros(len(t))
    for f in [1760, 2217, 2637, 3520]: s += np.sin(2*np.pi*f*t + rng.random() * 6)
    return amp * s / 4 * np.sin(np.pi * t / d) * (0.5 + 0.5 * np.sin(2*np.pi*9*t))
def sniff(amp=0.07):                                           # fungada: dois sopros curtos de ar subindo
    s = np.zeros(int(0.5 * SR))
    for k, st in enumerate([0.0, 0.2]):
        n = int(0.16 * SR); x = nz(n); x = x - lp(x, 30); x = lp(x, 3); x = norm(x) * np.sin(np.pi * np.arange(n) / n) ** 1.5 * amp * (1 - 0.2 * k)
        i = int(st * SR); s[i:i + n] += x
    return s
def boing(amp=0.1): t = T(0.45); f = 300 + 280 * np.sin(2*np.pi*9*t) * np.exp(-t * 5) + 160 * np.exp(-t * 3); return amp * np.exp(-t * 6) * np.sin(2*np.pi*np.cumsum(f)/SR)
def trombone(d=1.1, amp=0.08):                                 # "wah wah wah wahhh" triste
    notes = [(0.0, 311, 0.22), (0.26, 293, 0.22), (0.52, 277, 0.22), (0.78, 247, 0.5)]
    s = np.zeros(int(d * SR))
    for st, f, dd in notes:
        t = T(dd); vib = 1 + (0.012 * np.sin(2*np.pi*6 * t) if st > 0.7 else 0); ff = f * vib * (1 - 0.06 * (t / dd) * (st > 0.7))
        w = np.zeros(len(t))
        for k in range(1, 7): w += np.sin(2*np.pi*k*np.cumsum(ff)/SR) / k
        cutoff = 0.4 + 0.6 * np.sin(np.pi * np.minimum(1, t / dd))
        i = int(st * SR); e = amp * w * cutoff * np.minimum(1, np.minimum(t / 0.02, (dd - t) / 0.06 + 0.2)); s[i:i + len(t)] += e[:len(s) - i]
    return s
def deflate(d=0.6, amp=0.1, f0=520):                           # "bwomp" descendente
    t = T(d); f = f0 * np.exp(-t * 2.2) + 90; return amp * np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t * 3.5) * (1 + 0.25 * np.sin(2*np.pi*8*t))
def clang(f=1180, amp=0.12):                                   # tampa/panela de metal
    t = T(0.7); s = np.zeros(len(t))
    for k, r in enumerate([1, 1.52, 2.14, 2.96, 3.9]): s += np.sin(2*np.pi*f*r*t + k) * np.exp(-t * (6 + 5 * k)) / (k + 1)
    return amp * s * np.minimum(1, t / 0.002)
def pop(f=520, amp=0.12): t = T(0.12); ff = f * np.exp(t * 7); return amp * np.exp(-t * 36) * np.sin(2*np.pi*np.cumsum(ff)/SR)
def toc(f=880, amp=0.16): t = T(0.18); return amp * np.exp(-t * 32) * (np.sin(2*np.pi*f*t) + 0.5 * np.sin(2*np.pi*f * 1.96 * t) + 0.3 * nz(len(t)) * np.exp(-t * 90))
def click(amp=0.15): t = T(0.05); return amp * np.exp(-t * 160) * (np.sin(2*np.pi*1800*t) + 0.4 * nz(len(t)))
def clink(amp=0.12): t = T(0.5); return amp * np.exp(-t * 14) * (np.sin(2*np.pi*3100*t) + 0.6 * np.sin(2*np.pi*4750*t + 1))
def rustle(d=0.35, amp=0.07): t = T(d); x = norm(lp(nz(len(t)), 5)); return amp * x * (0.4 + 0.6 * np.abs(np.sin(2*np.pi*9*t))) * np.sin(np.pi * t / d)
def paper(d=0.5, amp=0.08): t = T(d); x = nz(len(t)); x = x - lp(x, 8); return amp * norm(x) * (0.3 + 0.7 * np.abs(np.sin(2*np.pi*14*t + rng.random()))) * np.sin(np.pi * t / d) ** 0.7
def wind(d, amp=0.03): t = T(d); x = norm(lp(nz(len(t)), 120)); return amp * x * (0.6 + 0.4 * np.sin(2*np.pi*0.3*t)) * np.minimum(1, np.minimum(t / 1, (d - t) / 1))
def room(d, amp=0.014): t = T(d); x = norm(lp(nz(len(t)), 220)); return amp * x * np.minimum(1, np.minimum(t / 0.6, (d - t) / 0.6))
def murmur(d, amp=0.03):                                       # mercado: burburinho
    t = T(d); x = norm(lp(nz(len(t)), 40)) * (0.6 + 0.4 * np.sin(2*np.pi*3.1*t + 1)); x = x * (0.7 + 0.3 * np.sin(2*np.pi*0.7*t))
    return amp * x * np.minimum(1, np.minimum(t / 0.8, (d - t) / 0.8))
def chirp(amp=0.04): t = T(0.18); f = 3400 + 900 * np.sin(2*np.pi*12*t); return amp * np.sin(2*np.pi*np.cumsum(f)/SR) * np.sin(np.pi * t / 0.18) ** 2
def cricket(d, amp=0.012):
    t = T(d); x = np.sin(2*np.pi*4300*t) * (np.sign(np.sin(2*np.pi*13*t)) * 0.5 + 0.5) * (np.sign(np.sin(2*np.pi*1.7*t)) * 0.5 + 0.5)
    return amp * x * np.minimum(1, np.minimum(t / 1, (d - t) / 1))
def ring(d, amp=0.012): t = T(d); return amp * np.sin(2*np.pi*3150*t) * np.sin(np.pi * t / d) ** 2
def breath(amp=0.05): t = T(0.5); x = norm(lp(nz(len(t)), 9)); return amp * x * np.sin(np.pi * t / 0.5) ** 2
def swell(d=1.8, amp=0.1):                                     # acorde que sobe para a fala "demorou, Polo"
    t = T(d); s = np.zeros(len(t))
    for f in [261.6, 329.6, 392.0, 523.3]: s += np.sin(2*np.pi*f*t)
    return amp * s / 4 * (t / d) ** 2 * np.minimum(1, (d - t) / 0.4 + 0.2)
def rise(d=1.8, amp=0.06):
    t = T(d); s = np.zeros(len(t))
    for k, f in enumerate([523, 659, 784, 1047, 1319]):
        i = int(k * d / 6 * SR); tt = t[:len(t) - i]; s[i:] += np.exp(-tt * 3.2) * np.sin(2*np.pi*f*tt)
    return amp * s / 2
def blackout(amp=0.16):                                        # luz apagando: queda grave + estalo
    t = T(1.4); f = 220 * np.exp(-t * 2.6) + 40; return amp * np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t * 2.4) + click(0.14)[:1] .sum() * 0
def inhale(amp=0.09): t = T(0.9); x = norm(lp(nz(len(t)), 12)); return amp * x * (t / 0.9) ** 1.4 * np.minimum(1, (0.9 - t) / 0.08 + 0.1)
def bloom(amp=0.12):                                           # cheiro voltando: acorde quente + brilho
    t = T(2.4); s = np.zeros(len(t))
    for f in [261.6, 329.6, 392.0, 493.9, 659.3]: s += np.sin(2*np.pi*f*t) + 0.3 * np.sin(2*np.pi*2*f*t)
    return amp * s / 5 * np.minimum(1, t / 0.12) * np.exp(-t * 0.7)
def spoon(d, amp=0.05):                                        # colher girando na tigela (raspado + toc suave a cada volta)
    s = np.zeros(int(d * SR)); k = 0.0
    while k < d - 0.5:
        n = int(0.34 * SR); x = nz(n); x = lp(x - lp(x, 40), 4); s[int(k * SR):int(k * SR) + n] += amp * norm(x) * np.sin(np.pi * np.arange(n) / n) ** 2 * 0.7
        add_t = int((k + 0.34) * SR); s[add_t:add_t + int(0.18 * SR)] += toc(760, amp * 2.0)[:max(0, min(int(0.18 * SR), len(s) - add_t))]
        k += 0.62
    return s
def pour(d=2.0, amp=0.06): t = T(d); x = nz(len(t)); x = x - lp(x, 6); x = lp(x, 2); f = 0.5 + 0.5 * (t / d); return amp * norm(x) * f * np.minimum(1, np.minimum(t / 0.1, (d - t) / 0.25))
def chew(amp=0.05):
    s = np.zeros(int(1.4 * SR))
    for k in range(5): n = int(0.05 * SR); x = norm(lp(nz(n), 4)) * np.exp(-np.arange(n) / SR * 70) * amp; i = int((0.1 + k * 0.28) * SR); s[i:i + n] += x
    return s
def plate(amp=0.1): s = clink(amp); i = int(0.12 * SR); r = rustle(0.3, 0.05); s = np.concatenate([s, np.zeros(int(0.2 * SR))]); s[i:i + len(r)] += r[:len(s) - i]; return s
def sparkle(d=1.0, amp=0.05):
    s = np.zeros(int(d * SR))
    for k in range(7): b = bell(rng.choice([1568, 1760, 2093, 2349, 2637]), 0.5, amp); i = int(k * 0.11 * SR); s[i:i + len(b)] += b[:len(s) - i]
    return s
def whoosh_back(): return whoosh(0.6, 0.1)
def skid(d=0.4, amp=0.1): t = T(d); f = 2400 - 1500 * t / d; x = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)) * 0.4 + 0.6 * nz(len(t)); x = lp(x, 4); return amp * norm(x) * np.exp(-t * 3.5)
def stepsRun(t0, t1, rate=4.2, amp=0.13, label='passos', why=''):
    k = 0; first = True
    while t0 + k / rate < t1: add(t0 + k / rate, step(amp * (0.85 if k % 2 else 1)), label if first else None, why if first else None); first = False; k += 1
def stepsWalk(t0, t1, rate=2.2, amp=0.1, label='passos', why=''): stepsRun(t0, t1, rate, amp, label, why)

# ---------------------------------------------------------------- CUES
def ev(s, k): return k in s['sfx']
for i, s in enumerate(SH):
    t0, t1, sid = s['t0'], s['t1'], s['id']
    if t0 > 0.5: add(t0 - 0.07, whoosh(0.24, 0.07), 'whoosh de corte' if i == 1 else None, 'borrão de câmera em cada corte seco')
    if ev(s, 'ambiente_rua'): add(t0, wind(t1 - t0 + 6, 0.028), 'vento de rua', f'{sid}: ambiente da rua de dia')
    if ev(s, 'fungada'): add(t0 + 0.25, sniff(0.08), 'fungada', f'{sid}: o Polo fareja o ar')
    if ev(s, 'brilho'): add(t0 + 0.1, shimmer(1.4, 0.055), 'brilho', f'{sid}: flash dourado do cheiro/memória')
    if ev(s, 'sino_doce'): add(t0 + 0.3, bell(1568, 1.4, 0.07), 'sininho', f'{sid}: lembrança da cozinha da vó')
    if ev(s, 'boing'): add(t0 + 0.12, boing(0.09), 'boing', f'{sid}: dúvida, ponto de interrogação')
    if ev(s, 'passos'): stepsWalk(t0 + 0.1, t1, 2.3, 0.1, 'passos', f'{sid}: Polo anda')
    if ev(s, 'passos_leves'): stepsWalk(t0, t1, 2.4, 0.05, 'passos leves', f'{sid}: movimento de fundo')
    if ev(s, 'passos_corrida'): stepsRun(t0 + 0.05, t1, 4.3, 0.13, 'passos de corrida', f'{sid}: Polo corre')
    if ev(s, 'hud_entra'): add(t0 + 0.9, ding(1568, 0.07), 'ding do HUD', f'{sid}: o contador de pistas entra (0/5)')
    if ev(s, 'relogio'):
        for k in range(8): add(t0 + 0.3 + k * 0.33, click(0.07), 'tic-tac do sol' if k == 0 else None, f'{sid}: o prazo do sol começa a correr')
        add(t0, rise(2.4, 0.04), None)
    if ev(s, 'vento'): add(t0, wind(t1 - t0 + 1, 0.04), 'vento do entardecer', f'{sid}: o dia esfria')
    if ev(s, 'pista'): add(t0 + 0.02, ding(1318, 0.12), 'ding de pista', f'{sid}: HUD sobe de número'); add(t0 + 0.05, shimmer(0.6, 0.03))
    if ev(s, 'passaros'):
        for k, dt in enumerate([0.3, 1.1, 2.3, 4.6, 6.8, 9.5]): add(t0 + dt, chirp(0.035), 'passarinhos' if k == 0 else None, f'{sid}: praça ao fim do dia')
    if ev(s, 'sino_porta'): add(t0 + 0.12, bell(2093, 0.8, 0.07), 'sininho da porta', f'{sid}: a padaria abre')
    if ev(s, 'trombone'): add(t0 + 0.35, trombone(1.2, 0.09), 'trombone triste', f'{sid}: a padaria só vende pão')
    if ev(s, 'trombone_curto'): add(t0 + 1.0, trombone(1.0, 0.08), 'trombone triste', f'{sid}: era uma loja de panelas')
    if ev(s, 'poof'): add(t0 + 0.15, rustle(0.3, 0.07), 'poof de farinha', f'{sid}: farinha no chão')
    if ev(s, 'panelas_fim'): add(t0 + 0.9, clang(900, 0.11), 'panela', f'{sid}: a janela se aproxima')
    if ev(s, 'murmurio'): add(t0, murmur(14.0, 0.026), 'burburinho do mercado', f'{sid}: mercado cheio')
    if ev(s, 'suspiro'): add(t0 + 0.2, breath(0.06), 'suspiro', f'{sid}: Polo desanima')
    if ev(s, 'apagao'): add(t0 + 0.9, blackout(0.15), 'apagão', f'{sid}: o sol some, beco escuro'); add(t0 + 0.9, impact(0.12))
    if ev(s, 'grilos'): add(t0 + 1.0, cricket(max(5, 83.0 - t0 - 1.5), 0.011), 'grilos', f'{sid}: noite do beco')
    if ev(s, 'fungada_vazia'): add(t0 + 0.2, sniff(0.04), 'fungada fraca', f'{sid}: nenhum cheiro')
    if ev(s, 'zumbido'): add(t0 + 0.4, ring(2.6, 0.011), 'silêncio com zumbido', f'{sid}: só sobrou o ouvido')
    if ev(s, 'coracao'): add(t0 + 0.4, heartbeat(0.14), 'coração', f'{sid}: tensão'); add(t0 + 1.5, heartbeat(0.12), None)
    if ev(s, 'colher_longe'): add(t0 + 0.4, spoon(2.4, 0.025), 'colher ao longe', f'{sid}: lembrança do som')
    if ev(s, 'colher'): add(t0, spoon(t1 - t0 + 0.2, 0.04), 'colher na tigela', f'{sid}: a vó mexe a massa')
    if ev(s, 'freada'): add(t0 + 0.02, skid(0.4, 0.09), 'derrapada', f'{sid}: Polo para para escutar')
    if ev(s, 'respiracao'):
        k = 0.0
        while t0 + 0.2 + k < t1 - 0.1: add(t0 + 0.2 + k, breath(0.045), 'respiração ofegante' if k == 0 else None, f'{sid}: sem ar'); k += 0.55
    if ev(s, 'ping'): add(t0 + 0.05, bell(2349, 0.7, 0.09), 'ping de atenção', f'{sid}: orelha em pé')
    if ev(s, 'bloom'): add(t0 + 0.05, bloom(0.12), 'bloom quente', f'{sid}: o cheiro voltou'); add(t0 + 0.1, shimmer(1.8, 0.07))
    if ev(s, 'inspira'): add(t0 - 0.25, inhale(0.09), 'inspiração', f'{sid}: Polo inala de uma vez')
    if ev(s, 'relogio_suave'):
        for k in range(5): add(t0 + 0.2 + k * 0.5, click(0.05), 'tic suave' if k == 0 else None, f'{sid}: suspense na porta')
    if ev(s, 'swell'): add(t0 - 1.2, swell(1.9, 0.07), 'acorde subindo', f'{sid}: a emoção chega em "demorou, Polo"')
    if ev(s, 'prato'): add(t0 + 0.15, plate(0.1), 'prato e guardanapo', f'{sid}: bolo oferecido')
    if ev(s, 'papel'): add(t0 + 0.7, paper(0.5, 0.08), 'nota de papel', f'{sid}: a nota de dez')
    if ev(s, 'embrulho'): add(t0 + 0.3, paper(0.9, 0.08), 'embrulho no bolo', f'{sid}: nota embrulhada')
    if ev(s, 'mordida'): add(t0 + 0.4, chew(0.05), 'mastigar', f'{sid}: o Polo come devagar')
    if ev(s, 'passo_para'): add(t0 + 0.3, step(0.12), 'último passo', f'{sid}: os pés param'); add(t0 + 0.8, rustle(0.4, 0.04))
    if ev(s, 'brilho_suave'): add(t0 + 0.2, sparkle(1.0, 0.04), 'brilho suave', f'{sid}: o sorriso')
    if ev(s, 'cafe'): add(t0 + 0.2, pour(1.8, 0.06), 'café servido', f'{sid}: depois do café')
    if ev(s, 'sino_final'): add(t0 + 0.7, bell(1318, 1.6, 0.08), 'sino final', f'{sid}: cheiro de café')
    if ev(s, 'whoosh_loop'): add(DUR - 0.62, whoosh(0.6, 0.09), 'whoosh de loop', 'emenda com o nariz do 0:00')
# ---- sons presos à VOZ (tempos medidos na narração) ----
for k, t in enumerate([37.9, 38.4, 39.0, 39.5]): add(t, clang(1180 * (1 + 0.14 * (k % 2)), 0.1), 'panelas batendo' if k == 0 else None, 'pista três: o barulho de panela')
for k, t in enumerate([40.3, 40.8]): add(t, clang(980, 0.06))
for t, f in [(44.45, 520), (45.55, 620), (46.45, 740)]: add(t, pop(f, 0.13), 'pop de bolo', '"dez bolos... vinte... cinquenta": a escalada')
for t in [47.0, 47.2, 47.4]: add(t, pop(900, 0.06))
for k, t in enumerate([50.3, 53.0, 57.2]): add(t, deflate(0.55 + 0.25 * k, 0.1 + 0.02 * k, 520 - 40 * k), 'bwomp "não era esse"' if k == 0 else None, '"não era esse" ×3: cada vez mais murcho')
for t in [71.9, 72.55, 72.85, 73.35]: add(t, toc(880, 0.12), 'toc da colher', 'a voz diz "toc, toc, toc, toc"')
for t in [78.95, 79.45, 79.65, 79.95]: add(t, toc(880, 0.06) * 0.9, 'toc ao longe', 'o som que ele ouve, distante')
add(94.2, shimmer(1.4, 0.03), 'brilho de reconhecimento', '"demorou, Polo"')
add(0.0, shimmer(1.2, 0.05), 'brilho de abertura', 'gancho: cheiro de bolo')
for t, s in [(21.9, 0), (29.9, 1), (35.6, 2)]: pass
# ---------------------------------------------------------------- saída
pk = np.abs(out).max(); print('peak', round(float(pk), 3), '| cues', len(cues))
os.makedirs('audio', exist_ok=True)
with wave.open('audio/sfx_stem.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
with open('work/SOUND_PLAN.md', 'w') as f:
    f.write('# Plano de som — O Cheiro da Vó Nair\n\nNarração do usuário como trilha mestre (só limitador de pico −1,5 dBFS). Trilha sintetizada (music.py) ≈ 22 dB abaixo da voz, subindo nas pausas (duck_music.py). Efeitos sintetizados (sfx.py), cada um ligado a uma ação visível.\n\n| Início (s) | Duração (s) | Som | Propósito |\n|---|---|---|---|\n')
    for c in sorted(cues): f.write(f'| {c[0]:.2f} | {c[1]:.2f} | {c[2]} | {c[3]} |\n')
