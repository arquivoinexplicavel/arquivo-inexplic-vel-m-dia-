# Trilha original do Ep. 6 (48 kHz estéreo): TENSA até 23,42 s (drone grave em segunda menor + pulso surdo + tique), CORTE SECO de 0,4 s de silêncio,
# e SERENA de 23,82 s até o fim (pads em Cmaj9/Am7/Fmaj7/G com sinos suaves). Sem Math.random: semente fixa.
import numpy as np, wave, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
DUR = float(re.search(r'DUR=([0-9.]+)', open('ep.conf').read()).group(1)); os.makedirs('audio', exist_ok=True)
SR = 48000; N = int(DUR * SR); T = np.arange(N) / SR; rng = np.random.default_rng(6)
CUT, BACK = 23.42, 23.82
note = lambda m: 440 * 2 ** ((m - 69) / 12)
L = np.zeros(N); R = np.zeros(N)
# ---------------- tensa
tt = T[:int(CUT * SR)]; ten = np.zeros(len(tt))
for f, a in ((55.0, 0.30), (58.27, 0.22), (110.0, 0.10), (116.5, 0.08)): ten += a * np.sin(2 * np.pi * f * tt + 0.3 * np.sin(2 * np.pi * 0.13 * tt))
ten *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.2 * tt)
bpm = 92; beat = 60 / bpm
for k in range(int(CUT / beat)):                                  # pulso surdo (coração apertado) que acelera de leve
    t0 = k * beat * (1 - 0.002 * k); i = int(t0 * SR); n = int(0.3 * SR); x = np.arange(n) / SR
    if i + n < len(ten): ten[i:i + n] += 0.35 * np.exp(-x * 14) * np.sin(2 * np.pi * 52 * x)
for k in range(int(CUT * 4)):                                     # tique agudo fino (relógio de tensão)
    i = int(k * 0.25 * SR); n = int(0.02 * SR)
    if i + n < len(ten): ten[i:i + n] += 0.04 * rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 150)
rise = np.clip((tt - 6) / (CUT - 6), 0, 1) ** 2; ten += 0.06 * rng.standard_normal(len(tt)) * rise * np.convolve(rng.standard_normal(len(tt)), np.ones(30) / 30, 'same') * 6
fi = int(0.4 * SR); ten[:fi] *= np.linspace(0, 1, fi); fo = int(0.006 * SR); ten[-fo:] *= np.linspace(1, 0, fo)      # corta SECO (6 ms)
L[:len(ten)] += ten; R[:len(ten)] += ten * 0.97
# ---------------- serena
CH = [[48, 55, 62, 64, 67], [45, 52, 60, 64, 67], [41, 53, 57, 60, 64], [43, 55, 59, 62, 67]]    # Cmaj9, Am7, Fmaj7, G
bar = 4.0; i0 = int(BACK * SR); n = N - i0; t = np.arange(n) / SR; pad = np.zeros(n); sw = np.zeros(n)
for k in range(int(np.ceil(n / SR / bar))):
    a = int(k * bar * SR); b = min(n, int((k + 1) * bar * SR + 0.6 * SR)); x = np.arange(b - a) / SR
    env = np.minimum(1, x / 1.0) * np.minimum(1, (bar + 0.6 - x) / 0.9)
    for m in CH[k % 4]:
        f = note(m); pad[a:b] += 0.05 * env * (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(2 * np.pi * 2 * f * x + 0.5) + 0.15 * np.sin(2 * np.pi * 3 * f * x))
    for j, m in enumerate([CH[k % 4][2] + 12, CH[k % 4][3] + 12, CH[k % 4][4] + 12, CH[k % 4][3] + 12]):      # sino a cada tempo, suave
        s0 = a + int(j * 1.0 * SR); nn = int(1.6 * SR); xx = np.arange(nn) / SR; f = note(m)
        if s0 + nn < n: sw[s0:s0 + nn] += 0.05 * np.exp(-xx * 2.6) * (np.sin(2 * np.pi * f * xx) + 0.25 * np.sin(2 * np.pi * 2.76 * f * xx))
ser = pad + sw; fi = int(0.5 * SR); ser[:fi] *= np.linspace(0, 1, fi); fo = int(1.2 * SR); ser[-fo:] *= np.linspace(1, 0, fo)
L[i0:] += ser; R[i0:] += np.roll(ser, 220) * 0.98
st = np.stack([L, R], 1); st /= np.abs(st).max() * 1.05
with wave.open('audio/music.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('musica ok', round(DUR, 2), 's | corte seco', CUT, '->', BACK)
