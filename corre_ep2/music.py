# Trilha original sintetizada (48 kHz estéreo), duração lida de ep.conf. Mude BPM, melodia e END por episódio se quiser.
import numpy as np, wave, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
DUR = float(re.search(r'DUR=([0-9.]+)', open('ep.conf').read()).group(1))
os.makedirs('audio', exist_ok=True)
SR = 48000; N = int(DUR * SR)
rng = np.random.default_rng(11)
BPM = 84; beat = 60 / BPM                       # Ep. 2 do Corre do Polo: tenso, tom menor, pulso mais firme (a humilhação)
def ks(freq, dur, bright=0.5, amp=0.3):
    n = int(dur * SR); p = max(2, int(SR / freq)); buf = rng.uniform(-1, 1, p) * amp
    out = np.zeros(n); dec = 0.996 - (1 - bright) * 0.004
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = dec * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out
def note(m): return 440 * 2 ** ((m - 69) / 12)
# progressão Am - F - C - G (violão suave em torno de A3–C5)
CH = [[57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67], [52, 56, 59, 64]]   # Am - F - G - E (dominante: tensão que não resolve)
BASS = [33, 29, 31, 28]
def render_bar(ci, swing=True):
    L = int(4 * beat * SR); l = np.zeros(L); r = np.zeros(L)
    ch = CH[ci]; patt = [0, 2, 1, 3, 2, 1, 3, 2]
    cache = {}
    for k in range(8):
        t = k * beat / 2 + (0.03 if (swing and k % 2) else 0)
        m = ch[patt[k]]
        if m not in cache: cache[m] = ks(note(m), 1.2, 0.6, 0.25)
        s = cache[m]; i = int(t * SR); j = min(L, i + len(s)); pan = 0.35 + 0.3 * (patt[k] / 3)
        l[i:j] += s[:j - i] * (1 - pan); r[i:j] += s[:j - i] * pan
    # bass on beats 1 and 3
    for b in (0, 2):
        n = int(beat * 1.6 * SR); tt = np.arange(n) / SR; f = note(BASS[ci])
        bs = 0.22 * np.exp(-tt * 2.5) * (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt))
        i = int(b * beat * SR); j = min(L, i + n); l[i:j] += bs[:j - i]; r[i:j] += bs[:j - i]
    # shaker on off-beats
    for k in range(8):
        n = int(0.06 * SR); x = rng.standard_normal(n); x = x - np.convolve(x, np.ones(6) / 6, 'same'); x *= np.exp(-np.arange(n) / SR * 60) * (0.05 if k % 2 else 0.025)
        i = int((k * beat / 2) * SR); j = min(L, i + n); l[i:j] += x[:j - i] * 0.8; r[i:j] += x[:j - i]
    return l, r
bars = [render_bar(i) for i in range(4)]
loopL = np.concatenate([b[0] for b in bars]); loopR = np.concatenate([b[1] for b in bars])
# sino grave esparso layered every other loop
def bell(f, amp=0.08):
    n = int(1.0 * SR); t = np.arange(n) / SR; return amp * np.exp(-t * 4) * (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2.76 * f * t))
mel = [(0, 76), (2, 72), (4, 69), (8, 72), (10, 71), (12, 69), (14, 64)]
melL = np.zeros_like(loopL)
for b, m in mel:
    s = bell(note(m)); i = int(b * beat * SR); j = min(len(melL), i + len(s)); melL[i:j] += s[:j - i]
def tile(sig, n, offset=0):
    out = np.zeros(n); L = len(sig); pos = 0
    while pos < n: k = min(L, n - pos); out[pos:pos + k] = sig[:k]; pos += k
    return out
L = np.zeros(N); R = np.zeros(N)
A, B, C = DUR, DUR, DUR
nA = int(A * SR)
mL = tile(loopL, nA) + tile(melL, nA) * (np.arange(nA) // len(loopL) % 2)
mR = tile(loopR, nA) + tile(melL, nA) * (np.arange(nA) // len(loopL) % 2)
L[:nA] = mL; R[:nA] = mR
# (no 'madness' section in this episode)
# resume when Polo is back
nC = int(C * SR); nRest = N - nC
L[nC:] = tile(loopL, nRest) + tile(melL, nRest); R[nC:] = tile(loopR, nRest) + tile(melL, nRest)
# beco (cliffhanger, 96,95 s em diante): tudo vira um drone grave de A que cresce até o card; no card (101,60 s) a música é CORTADA a seco
BECO = 96.95; CARD = 101.60
i0 = int(BECO * SR); i1 = int(CARD * SR); tt = np.arange(i1 - i0) / SR; ramp = (tt / (CARD - BECO)) ** 1.6
drone = 0.5 * (np.sin(2 * np.pi * 55 * tt) + 0.5 * np.sin(2 * np.pi * 110.5 * tt) + 0.25 * np.sin(2 * np.pi * 82.4 * tt + 1)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * tt)) * ramp
L[i0:i1] *= np.linspace(1, 0.25, i1 - i0); R[i0:i1] *= np.linspace(1, 0.25, i1 - i0)
L[i0:i1] += drone * 0.1; R[i0:i1] += drone * 0.1
k = int(0.01 * SR); L[i1 - k:i1] *= np.linspace(1, 0, k); R[i1 - k:i1] *= np.linspace(1, 0, k); L[i1:] = 0; R[i1:] = 0
# fade in first 0.3 s, out last 0.6 s
fi = int(0.3 * SR); L[:fi] *= np.linspace(0, 1, fi); R[:fi] *= np.linspace(0, 1, fi)
st = np.stack([L, R], 1); st /= np.abs(st).max() * 1.05
with wave.open('audio/music.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok')
