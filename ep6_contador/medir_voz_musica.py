#!/usr/bin/env python3
"""Mede quantos dB a voz fica acima da música DURANTE A FALA (RMS nos trechos falados de work/fala.json). Meta do episódio O Contador de Palavras: ≈ 22 dB.
Uso: python3 ep6_contador/medir_voz_musica.py   (depois de music.py e do duck_music.py)"""
import numpy as np, subprocess, json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
def rd(p, ch):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch)
v = rd('audio/voice_limited.wav', 1)[:, 0]; m = rd('audio/music_ducked.wav', 2).mean(1)
fala = json.load(open('work/fala.json')); mask = np.zeros(min(len(v), len(m)), bool)
for a, b in fala: mask[int(a * SR):int(b * SR)] = True
n = len(mask); rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x[:n][mask] ** 2)) + 1e-12)
dv, dm = rms(v), rms(m); print(f'voz {dv:.1f} dBFS-rms | música {dm:.1f} dBFS-rms (nos trechos falados) | voz acima da música: {dv - dm:.1f} dB')
