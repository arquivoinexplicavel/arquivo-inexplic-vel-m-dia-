# Trilha original sintetizada (48 kHz estéreo) para "O Cheiro da Vó Nair": animada e acústica (cordas dedilhadas, marimba, sino, pandeiro),
# com arco emocional preso aos tempos da narração: curiosa -> procura -> mercado cômico -> vazio do beco -> corrida -> calor do reencontro -> resolução.
import numpy as np, wave, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
DUR = float(re.search(r'DUR=([0-9.]+)', open('ep.conf').read()).group(1))
SR = 48000; N = int(DUR * SR); rng = np.random.default_rng(11)
L = np.zeros(N); R = np.zeros(N)
def nt(m): return 440 * 2 ** ((m - 69) / 12)
def T(d): return np.arange(int(d * SR)) / SR
def put(t, sig, pan=0.5, g=1.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    j = min(N, i + len(sig)); k = j - i; L[i:j] += sig[:k] * g * (1 - pan) * 1.4; R[i:j] += sig[:k] * g * pan * 1.4
def pluck(f, d=0.9, amp=0.25, br=1.0):
    t = T(d); s = np.zeros(len(t))
    for k in range(1, 8): s += np.sin(2*np.pi*k*f*t + k) * np.exp(-t * (3.5 + 2.2 * k / br)) / k ** 1.25
    return amp * s * np.minimum(1, t / 0.003)
def marimba(f, d=0.6, amp=0.2):
    t = T(d); return amp * np.exp(-t * 7) * (np.sin(2*np.pi*f*t) + 0.35 * np.sin(2*np.pi*4*f*t) * np.exp(-t * 22)) * np.minimum(1, t / 0.002)
def bellm(f, d=1.4, amp=0.1):
    t = T(d); return amp * np.exp(-t * 3.2) * (np.sin(2*np.pi*f*t) + 0.3 * np.sin(2*np.pi*2.76*f*t) + 0.12 * np.sin(2*np.pi*5.4*f*t))
def bass(f, d=0.5, amp=0.26):
    t = T(d); return amp * np.exp(-t * 4.5) * (np.sin(2*np.pi*f*t) + 0.25 * np.sin(4*np.pi*f*t)) * np.minimum(1, t / 0.004)
def pad(freqs, d, amp=0.05, att=0.7, rel=0.9):
    t = T(d); s = np.zeros(len(t))
    for f in freqs:
        for dt in (0.997, 1.003): s += np.sin(2*np.pi*f*dt*t + rng.random() * 6)
    return amp * s / (2 * len(freqs)) * np.minimum(1, np.minimum(t / att, (d - t) / rel))
def shaker(amp=0.035):
    n = int(0.07 * SR); x = rng.standard_normal(n); x = x - np.convolve(x, np.ones(6) / 6, 'same'); return amp * x * np.exp(-np.arange(n) / SR * 55)
def wood(amp=0.05, f=1000):
    t = T(0.08); return amp * np.exp(-t * 60) * (np.sin(2*np.pi*f*t) + 0.4 * rng.standard_normal(len(t)) * np.exp(-t * 90))
def kick(amp=0.16):
    t = T(0.25); f = 90 * np.exp(-t * 14) + 45; return amp * np.exp(-t * 12) * np.sin(2*np.pi*np.cumsum(f)/SR)
def tamb(amp=0.04):
    n = int(0.1 * SR); x = rng.standard_normal(n); x = x - np.convolve(x, np.ones(3) / 3, 'same'); return amp * x * np.exp(-np.arange(n) / SR * 38)
# acordes (MIDI): C Am F G | Am Dm E | etc.
CH = dict(C=[48, 55, 60, 64, 67], Am=[45, 52, 57, 60, 64], F=[41, 53, 57, 60, 65], G=[43, 50, 55, 59, 62], Dm=[38, 50, 57, 62, 65], E=[40, 52, 56, 59, 64], Em=[40, 52, 55, 59, 64], Cadd9=[48, 55, 62, 64, 67, 72])
PENT = [72, 74, 76, 79, 81, 84]

def secao(t0, t1, bpm, prog, estilo, melodia=True, beat_vol=1.0):
    b = 60 / bpm; bar = 4 * b; t = t0; bi = 0
    while t < t1 - 0.01:
        c = CH[prog[bi % len(prog)]]; ch = c[1:]
        for k in range(8):                                           # colcheias dedilhadas
            tt = t + k * b / 2
            if tt >= t1: break
            m = ch[[0, 2, 1, 3, 2, 1, 3, 2][k] % len(ch)] + (12 if estilo in ('pistas', 'mercado') and k % 4 == 3 else 0)
            put(tt, pluck(nt(m), 0.8, 0.2 if estilo != 'caloroso' else 0.16), 0.3 + 0.4 * (k % 5) / 4)
        for kk in (0, 2):
            tt = t + kk * b
            if tt < t1: put(tt, bass(nt(c[0] + (0 if kk == 0 else 7)), 0.5, 0.2), 0.5)
        if estilo in ('curioso', 'pistas', 'mercado', 'corrida'):
            for k in range(8 if estilo != 'mercado' else 16):
                step = b / 2 if estilo != 'mercado' else b / 4; tt = t + k * step
                if tt < t1: put(tt, shaker(0.03 * beat_vol * (1.0 if k % 2 == 0 else 0.6)), 0.65)
            for kk in (1, 3):
                tt = t + kk * b
                if tt < t1: put(tt, wood(0.045 * beat_vol), 0.4)
        if estilo in ('pistas', 'mercado', 'corrida'):
            for kk in (0, 2):
                tt = t + kk * b
                if tt < t1: put(tt, kick(0.12 * beat_vol), 0.5)
        if estilo in ('pistas', 'mercado'):
            for kk in (1, 3):
                tt = t + kk * b
                if tt < t1: put(tt, tamb(0.04), 0.6)
        if melodia:
            for k in range(4):
                tt = t + k * b
                if tt >= t1: break
                if (bi + k) % 3 == 2: continue                       # respira
                m = PENT[(bi * 2 + k * 3) % len(PENT)] - (12 if estilo == 'caloroso' else 0)
                put(tt + b / 2 * (k % 2), marimba(nt(m), 0.5, 0.13) if estilo != 'caloroso' else bellm(nt(m), 1.2, 0.07), 0.5 + 0.2 * ((-1) ** k))
        t += bar; bi += 1
# ---------------- arco da história (tempos da narração real) ----------------
secao(0.0, 21.9, 108, ['C', 'Am', 'F', 'G'], 'curioso')                          # 0:00 Polo fareja, rua de dia
secao(21.9, 44.2, 120, ['C', 'G', 'Am', 'F'], 'pistas')                          # pistas 1-3: procura animada
secao(44.2, 58.0, 132, ['C', 'G', 'C', 'G'], 'mercado', beat_vol=1.15)           # mercado: bolos demais, cômico
# 58-74,8: vazio do beco (sem batida): pad menor + sino esparso
for t0, t1, ac in [(58.0, 66.0, 'Am'), (66.0, 74.8, 'Em')]:
    put(t0, pad([nt(m) for m in CH[ac][:4]], t1 - t0 + 1.0, 0.06, 1.2, 1.4), 0.5)
for t, m in [(59.5, 76), (62.0, 72), (64.4, 69), (67.0, 64), (69.2, 67), (71.2, 71), (73.4, 69)]: put(t, bellm(nt(m), 1.6, 0.07), 0.45 + 0.1 * (m % 3))
# 74,8-83: corrida em tensão crescente (staccato, tom subindo a cada compasso)
b = 60 / 150
for k in range(int((83.0 - 74.8) / (b / 2))):
    t = 74.8 + k * b / 2
    if 77.55 < t < 80.2: continue                                     # "aí ele ouviu": a música abre espaço para escutar
    m = [57, 57, 60, 57, 64, 57, 60, 57][k % 8] + 2 * (k // 8)
    g = 0.7 + 0.5 * min(1, (t - 74.8) / 8.2)
    put(t, pluck(nt(m), 0.25, 0.22 * g, 0.7), 0.3 + 0.4 * (k % 3) / 2)
    if k % 2 == 0: put(t, wood(0.05 * g), 0.6)
    if k % 4 == 0: put(t, kick(0.12 * g), 0.5)
for t in np.arange(80.3, 83.0, 0.16): put(t, tamb(0.03 + 0.02 * (t - 80.3)), 0.6)   # rufar subindo até a janela
# 83-118,9: calor do reencontro (valsa suave em 4/4 lento, pad quente e sino)
put(82.95, pad([nt(m) for m in CH['C'][:5]], 3.0, 0.1, 0.1, 1.4), 0.5)         # bloom no instante em que o cheiro volta
put(83.0, bellm(nt(84), 2.5, 0.14), 0.5); put(83.1, bellm(nt(79), 2.5, 0.1), 0.45)
secao(83.0, 92.8, 84, ['C', 'Am', 'F', 'G'], 'caloroso')
for t0 in np.arange(83.0, 92.8, 4 * 60 / 84 * 2): put(t0, pad([nt(m) for m in CH['C'][:4]], 4.6, 0.045, 0.8, 1.0), 0.5)
# suspense no "disse..." (92,8-94): quase silêncio; sobe no "demorou, Polo"
put(93.7, pad([nt(m) for m in CH['F'][:4]], 2.6, 0.08, 1.0, 1.0), 0.5); put(94.9, bellm(nt(88), 2.5, 0.12), 0.5)
secao(95.0, 118.9, 84, ['F', 'C', 'G', 'Am'], 'caloroso')
for t0 in np.arange(95.0, 118.9, 4 * 60 / 84 * 2): put(t0, pad([nt(m) for m in CH['F'][:4]], 4.6, 0.05, 0.8, 1.0), 0.5)
# 118,9-fim: resolução (mais lento), acorde final com café ao fundo
secao(118.9, 126.9, 72, ['C', 'G', 'Am', 'F'], 'caloroso', melodia=True)
put(122.0, pad([nt(m) for m in CH['Cadd9'][:5]], 8.0, 0.08, 1.5, 1.5), 0.5)
fim = 126.9
fin = int(fim * SR)
for m in [60, 64, 67, 72, 76]: put(fim, pluck(nt(m), 2.4, 0.2, 0.7), 0.5)
put(fim, bellm(nt(84), 2.0, 0.12), 0.5); put(fim + 0.8, bellm(nt(88), 1.6, 0.08), 0.5)
fi = int(0.3 * SR); L[:fi] *= np.linspace(0, 1, fi); R[:fi] *= np.linspace(0, 1, fi)
fo = int(0.6 * SR); L[-fo:] *= np.linspace(1, 0, fo); R[-fo:] *= np.linspace(1, 0, fo)
st = np.stack([L, R], 1); st /= np.abs(st).max() * 1.05
os.makedirs('audio', exist_ok=True)
with wave.open('audio/music.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok', round(DUR, 2), 's')
