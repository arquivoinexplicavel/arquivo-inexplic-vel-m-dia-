#!/usr/bin/env python3
"""Trata a narração do ep. Ciclope (autorizado pelo usuário só para este episódio):
 1) corta o silêncio morto no começo/fim e reduz toda pausa > 0,4 s a 0,4 s (fade de 6 ms nas emendas);
 2) a pausa antes de "Eita bicho louco, véi." fica EXATAMENTE 0,4 s no áudio final (já descontado o atempo);
 3) atempo=1.08 (não muda o tom) e limitador de pico (true peak <= -1,5 dBFS; teto de amostra 0,62 porque o original veio estourado).
Saída: ep_ciclope/work/voz_tratada.wav (24 kHz mono) + work/cortes.json (mapa de tempo original -> final).
Uso: python3 ep_ciclope/tools/tratar_audio.py"""
import wave, json, subprocess, numpy as np, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = f"{R}/input/voiceover_original.wav"; TMP = f"{R}/work/voz_cortada.wav"; OUT = f"{R}/work/voz_tratada.wav"
ATEMPO, PAUSA, THR_DB = 1.08, 0.4, -45.0
EITA_ANTES = 93.34          # fim da fala "...jeito." (último som antes da pausa do Eita; medido no original)
w = wave.open(SRC); sr = w.getframerate()
a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
hop = int(sr * 0.01); n = len(a) // hop
db = 20 * np.log10(np.sqrt((a[:n*hop].reshape(n, hop) ** 2).mean(1)) + 1e-9)
sil = db < THR_DB
runs, i = [], 0
while i < n:
    if sil[i]:
        j = i
        while j < n and sil[j]: j += 1
        runs.append([i * 0.01, j * 0.01]); i = j
    else: i += 1
total = len(a) / sr
# começo e fim: sem ar morto (deixa 30 ms de respiro)
on = int(np.argmax(db > -30)); ini = max(0.0, on * 0.01 - 0.02)             # início real da voz (antes há ruído de sala a ~-45 dB): primeira palavra em 0:00
off = n - 1 - int(np.argmax(db[::-1] > -38)); fim = min(total, off * 0.01 + 0.12)   # fim real da voz + 0,12 s de cauda
segs, mapa = [], []          # segmentos (t0, t1) do original a manter, e o alvo de pausa de cada corte
cur = ini
for s, e in runs:
    if s <= ini or e >= fim or e - s <= PAUSA: continue
    eita = abs(s - EITA_ANTES) < 0.15
    alvo = PAUSA * ATEMPO if eita else PAUSA      # a do Eita sai com 0,4 s depois do atempo
    if e - s <= alvo: continue
    m0 = s + alvo / 2; m1 = e - alvo / 2           # remove o miolo do silêncio
    segs.append((cur, m0)); cur = m1
segs.append((cur, fim))
fade = int(sr * 0.006); partes = []
for k, (t0, t1) in enumerate(segs):
    x = a[int(t0 * sr):int(t1 * sr)].copy()
    if k > 0: x[:fade] *= np.linspace(0, 1, fade)
    if k < len(segs) - 1: x[-fade:] *= np.linspace(1, 0, fade)
    partes.append(x)
y = np.concatenate(partes)
with wave.open(TMP, "wb") as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr)
    o.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
# mapa original -> tratado (para conferir sincronismo)
acc, tab = 0.0, []
for t0, t1 in segs: tab.append({"orig0": round(t0, 3), "orig1": round(t1, 3), "final0": round(acc / ATEMPO, 3)}); acc += t1 - t0
json.dump({"atempo": ATEMPO, "segmentos": tab}, open(f"{R}/work/cortes.json", "w"), indent=1)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", TMP, "-af",
    f"atempo={ATEMPO},alimiter=limit=0.62:attack=3:release=40:level=disabled", "-ar", str(sr), "-ac", "1", OUT], check=True)
print(f"original {total:.2f}s -> cortado {len(y)/sr:.2f}s -> final {len(y)/sr/ATEMPO:.2f}s ({len(segs)-1} cortes)")
