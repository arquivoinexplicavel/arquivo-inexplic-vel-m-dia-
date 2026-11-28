# Efeitos sintetizados (24 kHz mono). Biblioteca de sons + "whoosh" automático em cada corte do shots.js.
# Por episódio: edite só a seção CUES no fim (cada som ligado a uma ação visível). Gera audio/sfx_stem.wav e work/SOUND_PLAN.md.
import numpy as np, wave, math, os, re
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
# ---------- "whoosh" automático em cada corte (exceto cortes com transição cruzada xf) ----------
_src = open('web/shots.js').read()
_cuts = [float(x) for x in re.findall(r'\{ t0: ([0-9.]+),(?: xf: [0-9.]+,)? draw', _src)]
_xf = set()   # ep_contador: fade de 0,15 s em todos os cortes, mantendo o whoosh
for i, c in enumerate(_cuts):
    if c > 0.5 and c not in _xf: add(c - 0.08, whoosh(0.22, 0.07), 'whoosh de corte' if i == 1 else None, 'borrão de movimento em cada corte')
# ---------- CUES do episódio "O Contador do Eu Te Amo" (cada som ligado a uma ação visível) ----------
add(0.0, shimmer(1.6, 0.07), 'brilho', 'número dourado no pulso do gancho')
add(1.9, chime(1568, 0.05), 'sino suave', 'zoom no número')
steps(3.6, 7.4, 7.6, 0.10, 'passos', 'Polo caminha pela rua falando')
add(7.7, shimmer(1.8, 0.06), 'brilho', 'close no pulso')
add(8.1, chime(2093, 0.06), 'coraçãozinho', 'a frase "eu te amo" sai da boca')
add(9.35, click(0.2), 'clique', '"−1" mostra o custo')
add(11.4, hiss(0.5, 0.06), 'ar sem voz', 'cidadão tenta falar')
add(12.5, hiss(0.5, 0.06), 'ar sem voz', 'voz travada')
add(13.45, tick(0.12), 'tique', 'Polo olha para trás')
steps(15.5, 18.2, 7.2, 0.10, 'passos', 'Polo atravessa a rua')
add(18.3, wind(1.6, 0.03), 'vento', 'silêncio culpado')
add(19.7, wind(8.6, 0.03), 'brisa do parque', 'ambiente do entardecer')
steps(19.7, 21.8, 7.5, 0.08, 'passos', 'a namorada chega')
add(22.6, chime(1760, 0.07), 'coração', '"eu te amo" no impulso')
steps(24.2, 26.1, 7.8, 0.05, 'passos', 'ela vai embora')
add(26.2, shimmer(1.2, 0.05), 'brilho', 'detalhe do pulso')
add(26.85, impact(0.26), 'impacto', 'contador cai de 3 para 2')
add(26.85, click(0.2), 'clique', 'número troca')
add(28.55, flutter(1.2, 0.04), 'murmúrio', 'café movimentado')
add(29.9, chime(1760, 0.05), 'coração', '"eu te amo" ao amigo')
add(31.8, click(0.16), 'nota na mesa', 'Polo paga a conta')
steps(33.1, 34.1, 8, 0.07, 'passos', 'o amigo vai embora')
add(34.0, knock(), 'porta', 'amigo sai')
add(34.45, impact(0.28), 'impacto', 'contador cai de 2 para 1')
add(34.45, click(0.2), 'clique', 'número troca')
add(36.1, tick(0.1), 'tique', 'Polo ansioso')
add(37.6, hiss(0.5, 0.07), 'tecido', 'manga cobre o número')
add(39.5, creak(0.7), 'porta', 'Clara entra')
steps(39.8, 41.3, 7, 0.07, 'passos', 'Clara se aproxima')
add(42.3, shimmer(2.0, 0.04), 'calor da sala', 'noite acolhedora')
add(44.0, click(0.1), 'canecas', 'café dividido')
add(50.6, shimmer(1.4, 0.05), 'brilho', 'o "1" hesita')
add(52.15, chime(1319, 0.05), 'balão de pensamento', '"e se eu precisar depois?"')
add(54.4, creak(0.8), 'porta', 'Polo chega em casa')
steps(54.8, 55.9, 7.4, 0.08, 'passos', 'Polo entra')
add(57.2, shimmer(1.5, 0.04), 'brilho frio', 'Clara olha o pulso')
add(58.45, impact(0.2), 'impacto surdo', 'zero apagado')
add(61.9, tick(0.14), 'tique', 'Polo gela')
add(70.55, impact(0.2), 'impacto', 'Clara: 3 para 2')
add(73.45, impact(0.2), 'impacto', 'Clara: 2 para 1')
add(77.2, impact(0.24), 'impacto', 'Clara: 1 para 0')
for tt in (70.55, 73.45, 77.2): add(tt, click(0.16))
add(83.1, hiss(0.7, 0.05), 'abraço', 'tecido do abraço')
add(85.1, shimmer(1.6, 0.08), 'brilho', 'o 1 vira 0')
add(85.1, impact(0.3), 'impacto', 'contador zera')
add(85.1, chime(1568, 0.08), 'sino', 'zero')
add(89.45, chime(1319, 0.08), 'coração', '"eu te amo" final')
for tt in (70.3, 73.2, 76.95): add(tt - 0.08, whoosh(0.22, 0.07), None, 'corte para o close do pulso')
add(DUR - 0.65, whoosh(0.6, 0.1), 'whoosh', 'loop para o gancho')
# ---------- saída ----------
pk = np.abs(out).max(); print('peak', round(pk, 3))
os.makedirs('audio', exist_ok=True); os.makedirs('work', exist_ok=True)
with wave.open('audio/sfx_stem.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
with open('work/SOUND_PLAN.md', 'w') as f:
    f.write('# Plano de som\n\nNarração original como trilha mestre (só limitador de pico, −1,5 dBFS). Trilha sintetizada (music.py) 20 dB abaixo da voz, subindo nas pausas (duck_music.py). Efeitos sintetizados (sfx.py), cada um ligado a uma ação visível.\n\n| Início (s) | Duração (s) | Som | Propósito |\n|---|---|---|---|\n')
    for c in sorted(cues): f.write(f'| {c[0]:.2f} | {c[1]:.2f} | {c[2]} | {c[3]} |\n')
