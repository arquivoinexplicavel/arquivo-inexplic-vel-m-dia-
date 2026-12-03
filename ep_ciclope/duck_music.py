# Music bed: ~20 dB under the voice while there is speech, rising ~8 dB in pauses (>=0.35 s). Voice is not altered.
import numpy as np, wave, subprocess, sys, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
def rd(p, ch):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch)
v = rd('audio/voice_limited.wav', 1)[:, 0]; m = rd('audio/music.wav', 2)
n = min(len(v), len(m)); v = v[:n]; m = m[:n]
# speech activity from a 50 ms RMS envelope
def mavg(x, k):                       # média móvel por soma acumulada (idêntica a np.convolve(..., ones/k, 'same') para k ímpar/par, O(n))
    c = np.concatenate([[0.0], np.cumsum(x, dtype=np.float64)]); i = np.arange(len(x)); a = np.clip(i - k // 2, 0, len(x)); b = np.clip(i - k // 2 + k, 0, len(x))
    return (c[b] - c[a]) / k
hop = int(0.05 * SR); rms = np.sqrt(mavg(v ** 2, hop))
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
BASE = float(sys.argv[1]) if len(sys.argv) > 1 else -19.1   # ep. Ciclope: ganho da música durante a fala; −19,1 (medido) dá voz ≈ 22 dB acima da música (padrao/ usa −16,5 ≈ 20 dB) — medido em mix.sh
LIFT = 8.0                                                   # extra dB in pauses
g_db = np.where(act, BASE, BASE + LIFT).astype(np.float64)
k = int(0.25 * SR); gp = np.pad(g_db, (k, k), mode='edge'); c = np.concatenate([[0.0], np.cumsum(gp)]); g_db = ((c[2 * k + 1:] - c[:-(2 * k + 1)]) / (2 * k + 1))[:n]
out = m * (10 ** (g_db / 20))[:, None]
# corte SECO da música (pedido do usuário): 0,4 s de silêncio total antes de "Eita bicho louco, véi." (rampas de 3 ms só para não estalar)
A, B = 83.34, 83.74; ia, ib, r = int(A * SR), int(B * SR), int(0.003 * SR)
out[ia:ib] = 0; out[ia - r:ia] *= np.linspace(1, 0, r)[:, None]; out[ib:ib + r] *= np.linspace(0, 1, r)[:, None]
with wave.open('audio/music_ducked.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
print('speech fraction', round(act.mean(), 3))
