# Music bed: ~20 dB under the voice while there is speech, rising ~8 dB in pauses (>=0.35 s). Voice is not altered.
import numpy as np, wave, subprocess, sys, os
def movavg(x, k):                                   # média móvel (mesmo resultado do np.convolve(x, ones(k)/k, 'same')), em O(n) por soma acumulada
    a = k // 2; b = k - 1 - a; c = np.concatenate([[0.0], np.cumsum(np.pad(x.astype(np.float64), (a, b)))]); return (c[k:] - c[:-k]) / k
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
def rd(p, ch):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch)
v = rd('audio/voice_limited.wav', 1)[:, 0]; m = rd('audio/music.wav', 2)
n = min(len(v), len(m)); v = v[:n]; m = m[:n]
# speech activity from a 50 ms RMS envelope
hop = int(0.05 * SR); rms = np.sqrt(movavg(v ** 2, hop))
db = 20 * np.log10(rms + 1e-9); active = db > -42
# fill speech gaps shorter than 0.35 s (they are not pauses)
gap = int(0.35 * SR); idx = np.flatnonzero(active)
act = np.zeros(n, bool)
if len(idx):
    starts = [idx[0]]; ends = []
    for a, b in zip(idx[:-1], idx[1:]):
        if b - a > gap: ends.append(a); starts.append(b)
    ends.append(idx[-1])
    for a, b in zip(starts, ends): act[a:b + 1] = True
BASE = float(sys.argv[1]) if len(sys.argv) > 1 else -24.8   # Ep. 1 da série Seu Agenor: ganho da música durante a fala; −19,1 (medido) dá voz ≈ 22 dB acima da música (padrao/ usa −16,5 ≈ 20 dB) — medido em mix.sh
LIFT = 8.0                                                   # extra dB in pauses
g_db = np.where(act, BASE, BASE + LIFT).astype(np.float64)
k = int(0.25 * SR); c_ = np.concatenate([[0.0], np.cumsum(np.pad(g_db, (k, k), mode='edge'))]); g_db = ((c_[2 * k + 1:] - c_[:-(2 * k + 1)]) / (2 * k + 1))[:n]
# SILÊNCIO SECO: a música some a seco em 56,70–57,10 s ("Meu sangue ferveu"), rampas de 12 ms; e some a seco no card final (101,60 s)
g_lin = 10 ** (g_db / 20); ramp = int(0.012 * SR)
for a_, b_ in ((56.70, 57.10), (101.60, 1e9)):
    i, j = int(a_ * SR), min(n, int(b_ * SR)); g_lin[i:j] = 0
    if i > ramp: g_lin[i - ramp:i] *= np.linspace(1, 0, ramp)
    if j < n: g_lin[j:j + ramp] *= np.linspace(0, 1, ramp)
out = m * g_lin[:, None]
with wave.open('audio/music_ducked.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
print('speech fraction', round(act.mean(), 3))
