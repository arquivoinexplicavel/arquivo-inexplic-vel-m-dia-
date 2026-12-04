#!/usr/bin/env python3
"""Sintetiza a trilha (112 bpm), ambiências por cena/horário, passos e SFX. So numpy.
Uso: python3 tools/audio.py  (lê work/shots.json; grava audio/{musica,ambiente,sfx,mix_sem_narracao}.wav)"""
import json, wave, subprocess, os, sys, re
import numpy as np
SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
D = json.load(open(os.path.join(ROOT, 'work/shots.json'))); SH = D['shots']; TOTAL = D['total']; E8 = D['e8']
N = int((TOTAL + 1.5) * SR); rng = np.random.default_rng(112)
def T(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def fftf(x, lo=None, hi=None, sm=0.15):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = np.ones_like(f)
    if lo: m *= 1 / (1 + np.exp(np.clip(-(f - lo) / (lo * sm), -50, 50)))
    if hi: m *= 1 / (1 + np.exp(np.clip((f - hi) / (hi * sm), -50, 50)))
    return np.fft.irfft(X * m, len(x))
def bp(x, lo, hi): return fftf(x, lo, hi)
def ex(t, k): return np.exp(-t * k)
def fade(x, a=0.004, b=0.01):
    n = len(x); na, nb = min(n, int(a * SR)), min(n, int(b * SR)); x = x.copy()
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
def mf(m): return 440 * 2 ** ((m - 69) / 12)
def norm(x, p=1.0): m = np.max(np.abs(x)) + 1e-9; return x / m * p
def glide(f0, f1, d, k=None):  # fase de seno com frequência exponencial
    t = T(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def saw(f, d, vib=0, vr=5):
    t = T(d); ff = f * (1 + vib * np.sin(2 * np.pi * vr * t)); ph = np.cumsum(ff) / SR; return 2 * (ph % 1) - 1

ST = {k: np.zeros((2, N)) for k in ('musica', 'ambiente', 'sfx')}
def put(bus, x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR); 
    if i >= N or len(x) == 0: return
    if i < 0: x = x[-i:]; i = 0
    x = x[:N - i]; l = np.sqrt(0.5 * (1 - pan)) * 1.4142 * 0.7071; r = np.sqrt(0.5 * (1 + pan)) * 1.4142 * 0.7071
    ST[bus][0, i:i + len(x)] += x * g * l * 1.4142; ST[bus][1, i:i + len(x)] += x * g * r * 1.4142

# ============ instrumentos ============
def marimba(f, d=0.7):
    t = T(d); y = np.sin(2 * np.pi * f * t) * ex(t, 5) + 0.38 * np.sin(2 * np.pi * 4 * f * t) * ex(t, 22) + 0.1 * np.sin(2 * np.pi * 9.2 * f * t) * ex(t, 40)
    y += 0.25 * bp(noise(d), 1500, 4000) * ex(t, 120) * 0.2; return fade(y, 0.001, 0.05)
def pluckbass(f, d=0.5):
    t = T(d); y = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * ex(t, 6)) * ex(t, 3.2); return fade(y, 0.003, 0.08)
def kick(d=0.28):
    t = T(d); f = 48 + 90 * ex(t, 28); return np.sin(2 * np.pi * np.cumsum(f) / SR) * ex(t, 11) + 0.2 * bp(noise(d), 800, 3000) * ex(t, 90)
def shaker(d=0.07): t = T(d); return fade(bp(noise(d), 5500, 11000) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5, 0.002, 0.01)
def clap(d=0.16): t = T(d); return fade(bp(noise(d), 1200, 4500) * (ex(t, 30) + 0.7 * ex(np.maximum(t - 0.012, 0), 40) * (t > 0.012)), 0.001, 0.02)
def pad(f, d, g=1.0):
    t = T(d); y = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t)) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7; return y * g

# ============ música ============
act_of = []  # (t0, ato) pelos limites de cena
for s in SH:
    a = 1 if s['scene'] == 'rua' else 2 if s['scene'] == 'feira' else 3 if s['scene'] == 'praca' else 4
    act_of.append((s['t0'], a))
def ato(t):
    r = 1
    for t0, a in act_of:
        if t >= t0 - 1e-6: r = a
    return r
CH = {'C': (36, [60, 64, 67, 72]), 'G': (43, [59, 62, 67, 71]), 'Am': (45, [57, 60, 64, 69]), 'F': (41, [57, 60, 65, 69]), 'Em': (40, [59, 64, 67, 71]), 'Dm': (38, [57, 62, 65, 69])}
PROG = {1: ['C', 'G', 'Am', 'F'], 2: ['F', 'G', 'C', 'Am'], 3: ['Am', 'Dm', 'Am', 'Em'], 4: ['C', 'G', 'Am', 'F']}
PENTA = {1: [60, 62, 64, 67, 69, 72, 74, 76], 2: [60, 62, 64, 67, 69, 72, 74, 76], 3: [57, 60, 62, 64, 67, 69, 72], 4: [67, 69, 72, 74, 76, 79, 81]}
mr = np.random.default_rng(7); n8 = int(TOTAL / E8) + 8; idx = 3; lastbar = int(TOTAL / (E8 * 8))
for i in range(n8):
    t = i * E8; a = ato(t); bar = i // 8; pos = i % 8; ch = PROG[a][bar % 4]; root, tri = CH[ch]; last = bar >= lastbar
    if a == 3: pbass, pmel = 0.0, 0.32
    elif a == 2: pbass, pmel = 1, 0.62
    else: pbass, pmel = 1, 0.58 if a == 1 else 0.7
    # baixo
    if a != 3 and pos in (0, 3, 4, 6) and not (last and pos > 0): put('musica', pluckbass(mf(root), 0.45), t, 0.55)
    if a == 3 and pos in (0, 4): put('musica', pluckbass(mf(root), 0.9), t, 0.5)
    # percussão
    if a != 3:
        if pos % 4 == 0: put('musica', kick(), t, 0.75 if a != 1 else 0.6)
        put('musica', shaker(), t, 0.22 if pos % 2 == 0 else 0.34, pan=-0.3 if pos % 2 else 0.3)
        if a in (2, 4) and pos in (2, 6): put('musica', clap(), t, 0.4)
    # melodia
    scale = PENTA[a]; strong = pos in (0, 4)
    if mr.random() < (0.9 if strong else pmel) and not (last and pos > 1):
        if strong: tgt = [k for k, m in enumerate(scale) if m % 12 in [x % 12 for x in tri]]; idx = min(tgt, key=lambda k: abs(k - idx)) if tgt else idx
        else: idx = int(np.clip(idx + mr.choice([-2, -1, -1, 1, 1, 2]), 0, len(scale) - 1))
        put('musica', marimba(mf(scale[idx]), 0.9 if a == 3 else 0.55), t, 0.5 if strong else 0.38, pan=0.15 * (1 if (i % 3) else -1))
    # arpejo/acorde de apoio (ato 3 e 4)
    if a == 3 and pos in (0, 2, 4, 6): put('musica', marimba(mf(tri[(pos // 2) % len(tri)] - 12), 1.0), t, 0.3)
    if a == 4 and pos in (0,): put('musica', pad(mf(tri[0]), E8 * 8, 0.12), t, 1)
    if last and pos == 0:
        for m in tri: put('musica', marimba(mf(m), 1.6), t, 0.3)
        put('musica', pluckbass(mf(36), 1.2), t, 0.6)

# ============ ambiências ============
def curve(fn):  # amostrada a 50 Hz por plano, suavizada
    ts = np.arange(0, TOTAL + 1.5, 0.02); g = np.zeros(len(ts))
    for s in SH:
        m = (ts >= s['t0']) & (ts < s['t0'] + s['d']); u = (ts[m] - s['t0']) / s['d']; g[m] = fn(s, s['tod0'] + (s['tod1'] - s['tod0']) * u)
    g[ts >= SH[-1]['t0'] + SH[-1]['d']] = g[ts < SH[-1]['t0'] + SH[-1]['d']][-1]
    k = int(0.6 / 0.02); g = np.convolve(np.pad(g, (k, k), mode='edge'), np.ones(k) / k, 'same')[k:-k]
    return np.interp(np.arange(N) / SR, ts, g)
clip = lambda v: np.clip(v, 0, 1)
def birds_bed():
    out = np.zeros((2, N)); t = 0.0
    while t < TOTAL + 1:
        t += rng.exponential(0.75); typ = rng.random(); f0 = rng.uniform(2300, 4600); pan = rng.uniform(-0.9, 0.9); n = rng.integers(2, 6); x = []
        for k in range(n):
            d = rng.uniform(0.05, 0.11); up = rng.random() < 0.5; f1 = f0 * (rng.uniform(1.25, 1.6) if up else rng.uniform(0.6, 0.8)); tt = T(d)
            f = f0 + (f1 - f0) * (tt / d) ** 1.2; y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) ** 1.3; x.append(np.concatenate([y, np.zeros(int(rng.uniform(0.03, 0.07) * SR))]))
        x = np.concatenate(x) * 0.5; i = int(t * SR)
        if i + len(x) < N: out[0, i:i + len(x)] += x * np.sqrt(0.5 * (1 - pan)); out[1, i:i + len(x)] += x * np.sqrt(0.5 * (1 + pan))
        t += len(x) / SR
    return out
def crickets_bed():
    out = np.zeros((2, N)); tt = np.arange(N) / SR
    for j in range(5):
        f = rng.uniform(4300, 5400); rate = rng.uniform(3.8, 5.2); ph = rng.uniform(0, 1); pan = rng.uniform(-0.8, 0.8)
        gate = ((tt * rate + ph) % 1.0) < 0.55; gate = np.convolve(gate.astype(float), np.ones(60) / 60, 'same'); grp = (np.sin(2 * np.pi * (tt * 0.35 + ph)) > -0.4).astype(float); grp = np.convolve(grp, np.ones(2000) / 2000, 'same')
        y = np.sin(2 * np.pi * f * tt + 0.8 * np.sin(2 * np.pi * 55 * tt)) * (0.55 + 0.45 * np.sin(2 * np.pi * 55 * tt)) * gate * grp * 0.22
        out[0] += y * np.sqrt(0.5 * (1 - pan)); out[1] += y * np.sqrt(0.5 * (1 + pan))
    return out
def traffic_bed():
    x = fftf(rng.standard_normal(N), None, 260) ; x *= 0.6 + 0.4 * fftf(rng.standard_normal(N), None, 0.35) * 8
    out = np.stack([x, x]) * 0.9; t = 1.0
    while t < TOTAL:
        t += rng.uniform(3.5, 8); d = rng.uniform(1.6, 2.6); tt = T(d); y = bp(noise(d), 120, 1400) * np.sin(np.pi * tt / d) ** 2 * 0.8; pan = np.linspace(-0.8, 0.8, len(y)) * rng.choice([-1, 1]); i = int(t * SR)
        if i + len(y) < N: out[0, i:i + len(y)] += y * np.sqrt(0.5 * (1 - pan)); out[1, i:i + len(y)] += y * np.sqrt(0.5 * (1 + pan))
    return out
def crowd_bed():
    base = bp(rng.standard_normal(N), 250, 2200); t = np.arange(N) / SR
    m = (0.5 + 0.5 * np.sin(2 * np.pi * 3.1 * t + 2 * np.sin(2 * np.pi * 0.31 * t))) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t + 1))
    L = base * m; R = np.roll(base, 3000) * np.roll(m, 5000); out = np.stack([L, R]) * 0.9
    for _ in range(int(TOTAL / 2.2)):  # vozes distantes
        d = rng.uniform(0.25, 0.6); tt = T(d); f0 = rng.uniform(110, 240); y = saw(f0, d, 0.03, 6) * np.sin(np.pi * tt / d); y = bp(y, 400, 2400) * 0.5; i = int(rng.uniform(0, TOTAL) * SR); pan = rng.uniform(-0.9, 0.9)
        if i + len(y) < N: out[0, i:i + len(y)] += y * np.sqrt(0.5 * (1 - pan)); out[1, i:i + len(y)] += y * np.sqrt(0.5 * (1 + pan))
    return out
def wind_bed():
    w = fftf(rng.standard_normal(N), 150, 900); t = np.arange(N) / SR; m = 0.55 + 0.45 * np.sin(2 * np.pi * 0.13 * t + 1.3) * np.sin(2 * np.pi * 0.071 * t); return np.stack([w * m, np.roll(w, 9000) * m]) * 0.9
def hum_bed():
    t = np.arange(N) / SR; y = (np.sin(2 * np.pi * 120 * t) + 0.5 * np.sin(2 * np.pi * 240 * t)) * 0.04; return np.stack([y, y])
def lvl(x, rms): return x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * rms
gB = curve(lambda s, tod: clip(1.15 - 0.95 * tod))
gC = curve(lambda s, tod: clip((tod - 1.1) / 0.8))
gT = curve(lambda s, tod: {'rua': 1.0, 'feira': 0.45, 'praca': 0.4, 'estrada': 0.12, 'casa': 0.18}[s['scene']])
gF = curve(lambda s, tod: 1.0 if s['scene'] == 'feira' else 0.0)
gW = curve(lambda s, tod: {'praca': 0.8, 'estrada': 1.0, 'casa': 0.5}.get(s['scene'], 0.0))
gH = curve(lambda s, tod: 1.0 if s['scene'] == 'casa' else 0.0)
for name, bed, g, rms in (('p', birds_bed(), gB, 0.05), ('c', crickets_bed(), gC, 0.04), ('t', traffic_bed(), gT, 0.045), ('f', crowd_bed(), gF, 0.06), ('w', wind_bed(), gW, 0.02), ('h', hum_bed(), gH, 0.02)):
    bed = bed * (rms / (np.sqrt(np.mean(bed[:, :int(TOTAL * SR)] ** 2)) + 1e-9)); ST['ambiente'] += bed * g

# ============ SFX ============
def whoosh(d=0.24, lo=500, hi=4500):
    t = T(d); n = noise(d); bands = [bp(n, lo * 0.6, lo * 1.6), bp(n, lo * 1.6, hi * 0.5), bp(n, hi * 0.5, hi)]
    y = sum(b * np.sin(np.pi * np.clip((t / d - c * 0.15) / (1 - 0.3), 0, 1)) ** 2 for b, c in zip(bands, (0, 1, 2))); return fade(y, 0.01, 0.04)
def engine(d, f0=48, f1=48, rough=1.0, g=1.0):
    t = T(d); f = f0 + (f1 - f0) * t / d; ph = np.cumsum(f) / SR; y = np.sin(2 * np.pi * ph) + 0.6 * np.sin(4 * np.pi * ph) + 0.35 * np.sin(6 * np.pi * ph) + 0.2 * (2 * (ph * 2 % 1) - 1)
    y *= (0.8 + 0.2 * rough * np.sin(2 * np.pi * 13 * t)); y += 0.25 * fftf(noise(d), None, 400); return y * g
def horn(d=0.5): t = T(d); y = np.sign(np.sin(2 * np.pi * 311 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 392 * t)) * 0.5; y = fftf(y, 200, 2600); return fade(y * np.minimum(1, t / 0.02) * (1 - 0.15 * t / d), 0.005, 0.06)
def boing(d=0.55): t = T(d); f = 150 + 520 * ex(t, 3.2) + 22 * np.sin(2 * np.pi * 26 * t) * ex(t, 4); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * ex(t, 4.5), 0.003, 0.05)
def boom(d=0.6): t = T(d); y = np.sin(2 * np.pi * np.cumsum(40 + 80 * ex(t, 16)) / SR) * ex(t, 6) + 0.5 * fftf(noise(d), None, 900) * ex(t, 12); return fade(y, 0.001, 0.08)
def sigh(d=0.9): t = T(d); y = bp(noise(d), 500, 2800) * (np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.6) * (1 - 0.4 * t / d); return fade(y * 0.6, 0.05, 0.1)
def pant(d=1.0):
    out = np.zeros(int(d * SR))
    for k in range(2):
        dd = 0.34; tt = T(dd); y = bp(noise(dd), 900, 4200) * np.sin(np.pi * tt / dd) ** 2 * (1 if k == 0 else 0.8); i = int(k * 0.46 * SR); out[i:i + len(y)] += y
    return out * 0.6
def inhale(d=0.45): t = T(d); return fade(bp(noise(d), 600, 3500) * (t / d) ** 1.5 * np.exp(-((t / d - 1) * 5) ** 2 * 0.2), 0.02, 0.05) * 0.6
def shout(d=0.55):
    t = T(d); f = 190 * (1 + 0.18 * np.sin(np.pi * t / d)) ; ph = np.cumsum(f * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))) / SR; y = 2 * (ph % 1) - 1
    a = bp(y, 600, 1000) * 1.0 + bp(y, 1100, 1900) * 0.7 + bp(y, 2400, 3200) * 0.3; return fade(a * (np.minimum(1, t / 0.03)) * (1 - 0.6 * (t / d) ** 3), 0.005, 0.1)
def bonk(d=0.3): t = T(d); y = np.sin(2 * np.pi * 520 * t) * ex(t, 22) + 0.6 * np.sin(2 * np.pi * 1180 * t) * ex(t, 35) + 0.5 * np.sin(2 * np.pi * 150 * t) * ex(t, 16); return fade(y, 0.0005, 0.05)
def scratch(d=0.45):
    t = T(d); f = 900 * np.sign(np.sin(2 * np.pi * 3.3 * t)) * (1 + t) + 300; y = saw(np.abs(f) + 120, d) * 0.3 + bp(noise(d), 1500, 6000) * 0.25; return fade(y * (1 - t / d) ** 0.6, 0.002, 0.05)
def ding(d=0.8, f=1760): t = T(d); return fade((np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * ex(t, 4)) * ex(t, 5), 0.001, 0.08)
def keys(d=0.7):
    out = np.zeros(int(d * SR) + 400)
    for tt in np.sort(rng.uniform(0, d - 0.05, 9)): c = bp(noise(0.03), 1800, 7000) * ex(T(0.03), 160); i = int(tt * SR); out[i:i + len(c)] += c * rng.uniform(0.5, 1)
    return out * 0.8
def tss(d=0.18): t = T(d); return fade(bp(noise(d), 4500, 11000) * ex(t, 20), 0.003, 0.03) * 0.8
def thud(d=0.4): t = T(d); return fade(np.sin(2 * np.pi * np.cumsum(95 * ex(t, 6) + 45) / SR) * ex(t, 12) + 0.4 * fftf(noise(d), None, 600) * ex(t, 18), 0.002, 0.05)
def trombone(): 
    notes = [(233, 0.38), (220, 0.38), (208, 0.38), (196, 1.1)]; out = []
    for k, (f, d) in enumerate(notes):
        y = saw(f, d, 0.02 if k < 3 else 0.035, 5.5 if k < 3 else 6.5); t = T(d); y = fftf(y, None, 1300) * (0.7 + 0.3 * np.sin(2 * np.pi * 3 * t)); y *= np.minimum(1, t / 0.04) * np.minimum(1, (d - t) / 0.05) if k < 3 else np.minimum(1, t / 0.05) * (1 - (t / d) ** 2)
        out.append(y)
    return np.concatenate(out) * 0.7
def jingle(notes, step=0.09, d=0.7, g=1.0):
    out = np.zeros(int((step * len(notes) + d) * SR))
    for k, m in enumerate(notes): x = marimba(mf(m), d); i = int(k * step * SR); out[i:i + len(x)] += x * g
    return out
def paper(d=0.45): 
    out = np.zeros(int(d * SR))
    for tt in np.sort(rng.uniform(0, d - 0.06, 14)): dd = rng.uniform(0.01, 0.04); c = bp(noise(dd), 2500, 9000) * np.sin(np.pi * T(dd) / dd); i = int(tt * SR); out[i:i + len(c)] += c * rng.uniform(0.4, 1)
    return out * 0.6
def door(d=1.2):
    t = T(d); f = 180 + 90 * np.sin(np.pi * t / d) + 18 * np.sin(2 * np.pi * 17 * t); y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5; y = bp(y, 300, 1800) * np.sin(np.pi * t / d) ** 0.6 * 0.6
    cl = np.zeros_like(y); c = fftf(noise(0.1), None, 700) * ex(T(0.1), 40); cl[-len(c) - 500:-500] += c; return fade(y + cl * 0.8, 0.02, 0.05)
def lighton(d=0.9):
    t = T(d); c = np.zeros_like(t); k = bp(noise(0.02), 1500, 6000) * ex(T(0.02), 200); c[:len(k)] += k * 1.2
    h = (np.sin(2 * np.pi * 120 * t) + 0.4 * np.sin(2 * np.pi * 360 * t)) * ex(t, 4) * np.minimum(1, t / 0.06) * 0.3; return c + h + 0.25 * ding(d, 1318) * (t > 0.08)
def hope(d=1.6):
    t = T(d); env = np.sin(np.pi * t / d) ** 1.4; y = sum(np.sin(2 * np.pi * mf(m) * t) for m in (72, 76, 79, 84)) / 4; return y * env * 0.5
def footstep(run=False):
    d = 0.09; t = T(d); y = fftf(noise(d), None, 900 if not run else 1500) * ex(t, 55) + 0.6 * np.sin(2 * np.pi * 85 * t) * ex(t, 45); return fade(y, 0.001, 0.02)
def busleave(d=2.6):
    y = engine(d, 55, 150, 1.0); t = T(d); y *= np.minimum(1, t / 0.1) * ex(np.maximum(t - 0.4, 0), 0.9); hiss = bp(noise(0.7), 2500, 9000) * ex(T(0.7), 5); y[:len(hiss)] += hiss * 0.5; return fade(y, 0.01, 0.2)
def buspass(d=3.0):
    t = T(d); f = 150 * (1 - 0.35 * np.clip((t - d * 0.5) / (d * 0.3), 0, 1)); y = engine(d, 110, 62, 1.0) * np.sin(np.pi * t / d) ** 2; return fade(y, 0.05, 0.2)
SFX = {'bus_start': lambda: engine(1.6, 40, 70) * np.sin(np.linspace(0.2, 1.4, int(1.6 * SR))) ** 1.0 * 0.8, 'window': lambda: fade(bp(noise(0.4), 700, 2200) * np.sin(np.pi * T(0.4) / 0.4) ** 0.5 * 0.7, 0.01, 0.03) + 0, 'honk': horn, 'boing': boing, 'boom': boom,
       'bus_leave': busleave, 'sigh': sigh, 'hope': hope, 'pant': pant, 'inhale': inhale, 'shout_voice': shout, 'bonk': bonk, 'scratch': scratch, 'ding': ding, 'keys': keys, 'tss': tss, 'thud': thud, 'trombone': trombone,
       'jingle_up': lambda: jingle([72, 76, 79, 84], 0.08, 0.7, 0.7), 'jingle_final': lambda: np.concatenate([np.zeros(1), jingle([72, 76, 79, 84, 88, 91], 0.1, 1.4, 0.7)]) + 0.0, 'paper': paper, 'door': door, 'light_on': lighton, 'bus_pass': buspass}
GAIN = {'bus_start': 0.9, 'bus_leave': 0.9, 'bus_pass': 0.8, 'honk': 0.55, 'boom': 0.8, 'shout_voice': 0.6, 'trombone': 0.55, 'jingle_final': 0.6, 'hope': 0.45, 'door': 0.8}
PAN = {'bus_pass': None}
cuts = 0
for s in SH:
    for nm, tl, g in s['snd']:
        x = SFX[nm](); gg = GAIN.get(nm, 0.7) * g
        if nm == 'bus_pass':
            pan = np.linspace(-0.9, 0.9, len(x)); i = int((s['t0'] + tl) * SR); xl = x * np.sqrt(0.5 * (1 - pan)); xr = x * np.sqrt(0.5 * (1 + pan)); n = min(len(x), N - i); ST['sfx'][0, i:i + n] += xl[:n] * gg; ST['sfx'][1, i:i + n] += xr[:n] * gg
        else: put('sfx', x, s['t0'] + tl, gg, pan=0.0)
    for st in s['steps']: put('sfx', footstep(st['run']), st['t'], 0.38 * st['g'] * rng.uniform(0.8, 1.1), pan=st['pan'])
    # idle de ônibus parado
    if s['bus'] and not any(n in ('bus_leave', 'bus_pass', 'bus_start') for n, _, _ in s['snd']) and s['id'] not in ('a1_roda',): put('ambiente', engine(s['d'] + 0.1, 42, 42, 0.6) * 0.04, s['t0'], 1, pan=0.4)
    if s['i'] > 0:
        w = s['whip'] > 0; put('sfx', whoosh(0.42 if w else 0.22, 450 if w else 700, 5200), s['t0'] - (0.12 if w else 0.07), 0.55 if w else 0.28, pan=rng.uniform(-0.5, 0.5)); cuts += 1
    if s['flash'] > 0.15: put('sfx', tss(0.12), s['t0'], 0.3)

# ============ mix ============
TS = int(TOTAL * SR)
for k in ST: ST[k] = ST[k][:, :TS + int(0.6 * SR)]
def rms_act(x): m = np.abs(x).max(axis=0) > 1e-4; return np.sqrt(np.mean(x[:, m] ** 2) + 1e-12)
ST['musica'] *= 10 ** (-23 / 20) / rms_act(ST['musica']) * 0.707
ST['ambiente'] *= 10 ** (-27 / 20) / rms_act(ST['ambiente']) * 0.707
sf = ST['sfx']; sf *= 10 ** (-10 / 20) / (np.abs(sf).max() + 1e-9)
# música abaixa 3 dB durante SFX grandes (ducking leve)
env = np.abs(ST['sfx']).max(axis=0); k = int(0.18 * SR); env = np.convolve(env, np.ones(k) / k, 'same'); duck = 1 - 0.32 * np.clip(env / 0.15, 0, 1); ST['musica'] *= duck
mix = ST['musica'] + ST['ambiente'] + ST['sfx']
def wav(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True); y = np.clip(x, -1, 1); y = (y.T * 32767).astype('<i2')
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
def lufs(path):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', r); return float(m[-1]) if m else None
def limit(x, ceil_db=-3.2):
    c = 10 ** (ceil_db / 20); w = int(0.002 * SR); n = x.shape[1]; nb = -(-n // w); a = np.pad(np.abs(x).max(axis=0), (0, nb * w - n)).reshape(nb, w).max(axis=1)
    gb = np.minimum(1, c / (a + 1e-9)); R = 6
    mn = gb.copy()
    for k in range(1, R + 1): mn = np.minimum(mn, np.roll(gb, k)); mn = np.minimum(mn, np.roll(gb, -k))
    sm = np.convolve(np.pad(mn, (R, R), mode='edge'), np.ones(2 * R + 1) / (2 * R + 1), 'valid')
    g = np.interp(np.arange(n) / w, np.arange(nb) + 0.5, sm); return np.clip(x * g, -c, c)
tmp = os.path.join(ROOT, 'work/_mix_tmp.wav'); wav(tmp, mix); cur = lufs(tmp); gain = 10 ** ((-14 - cur) / 20); mix = limit(mix * gain)
mix = mix[:, :TS + int(0.3 * SR)]
AD = os.path.join(ROOT, 'audio')
for k in ('musica', 'ambiente', 'sfx'):
    wav(os.path.join(AD, k + '.wav'), limit(ST[k][:, :mix.shape[1]] * gain))
wav(os.path.join(AD, 'mix_sem_narracao.wav'), mix)
print('cortes com whoosh', cuts, '| LUFS antes', cur, '| ganho dB', round(20 * np.log10(gain), 2), '| LUFS final', lufs(os.path.join(AD, 'mix_sem_narracao.wav')), '| pico', round(20 * np.log10(np.abs(mix).max()), 2))
