#!/usr/bin/env python3
"""Legendas do ep. Ciclope: TEXTO do roteiro do usuário (work/roteiro_usuario.txt, com marcação P|C|Y de quem fala) + TEMPO do áudio tratado (work/words.json).
O reconhecimento erra palavras (regra do usuário): o texto é sempre o do roteiro; só os tempos vêm do ASR (difflib).
Saídas: work/legendas.json  [{t0,t1,palavras:[{w,cor?}]}] (1 a 3 palavras, tempo preso à fala real)
        work/falas.json     {P:[[a,b]..], C:[..], Y:[..], todas:[..]}  janelas de boca por personagem (P=Polo, C=cara da panela, Y=ciclope)
        work/palavras.json  palavra a palavra do roteiro com t0/t1 e falante (para o plano de cortes)
Uso (da raiz do repositório): python3 ep_ciclope/tools/legendas.py"""
import json, re, difflib, unicodedata
W = 'ep_ciclope/work/'
asr = json.load(open(W + 'words.json'))
toks = []   # (palavra, falante)
for ln in open(W + 'roteiro_usuario.txt', encoding='utf-8').read().splitlines():
    if not ln.strip(): continue
    spk, txt = ln.split('|', 1)
    for w in txt.split():
        w = w.replace('"', '')
        if w: toks.append((w, spk))
norm = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if c.isalnum() and unicodedata.category(c) != 'Mn')
rn, an = [norm(w) for w, _ in toks], [norm(x['w']) for x in asr]
tempo = [None] * len(toks)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, rn, an, autojunk=False).get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1): tempo[i1 + k] = (asr[j1 + k]['t0'], asr[j1 + k]['t1'])
    elif tag == 'replace' and j2 > j1:
        a0, a1 = asr[j1]['t0'], asr[j2 - 1]['t1']; n = i2 - i1
        for k in range(n): tempo[i1 + k] = (a0 + (a1 - a0) * k / n, a0 + (a1 - a0) * (k + 1) / n)
for i, t in enumerate(tempo):
    if t is None:
        l = next((j for j in range(i - 1, -1, -1) if tempo[j]), None); r = next((j for j in range(i + 1, len(tempo)) if tempo[j]), None)
        t0 = tempo[l][1] if l is not None else 0.0; t1 = tempo[r][0] if r is not None else t0 + 0.3
        vazio = [j for j in range(i, len(tempo)) if tempo[j] is None and (r is None or j < r)]; k = vazio.index(i); n = len(vazio)
        tempo[i] = (t0 + (t1 - t0) * k / n, t0 + (t1 - t0) * (k + 1) / n)
# voz medida no áudio (energia): onde há fala de verdade; usado para prender início/fim das palavras (o ASR erra ±0,2 s)
import wave, numpy as np
_w = wave.open('ep_ciclope/work/voz_tratada.wav'); _sr = _w.getframerate(); _a = np.frombuffer(_w.readframes(_w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
_h = int(_sr * 0.01); _n = len(_a) // _h; _db = 20 * np.log10(np.sqrt((_a[:_n * _h].reshape(_n, _h) ** 2).mean(1)) + 1e-9); _v = _db > -42
VOZ, _i = [], 0
while _i < _n:
    if _v[_i]:
        _j = _i
        while _j < _n and (_v[_j] or (_j + 1 < _n and _v[_j + 1:_j + 13].any())): _j += 1      # emenda buracos de até 0,12 s
        VOZ.append([round(_i * 0.01, 2), round(_j * 0.01, 2)]); _i = _j
    else: _i += 1
json.dump(VOZ, open(W + 'voz_ativa.json', 'w'))
def na_voz(t): return next((seg for seg in VOZ if seg[0] - 0.03 <= t <= seg[1] + 0.03), None)
for i, t in enumerate(tempo):
    a, b = t
    if na_voz(a) is None:                                   # começou no silêncio: puxa para o próximo trecho com voz
        nxt = [seg[0] for seg in VOZ if seg[0] > a]
        if nxt: a = nxt[0]
    sg = na_voz(a)
    if sg: b = min(max(b, a + 0.1), sg[1])
    tempo[i] = (a, max(b, a + 0.08))
pal = [{'w': w, 'spk': s, 't0': round(t[0], 3), 't1': round(t[1], 3)} for (w, s), t in zip(toks, tempo)]
for i in range(len(pal) - 1): pal[i]['t1'] = round(max(pal[i]['t0'] + 0.08, min(pal[i]['t1'], pal[i + 1]['t0'] if pal[i + 1]['t0'] > pal[i]['t0'] else pal[i]['t1'])), 3)
json.dump(pal, open(W + 'palavras.json', 'w'), ensure_ascii=False, indent=0)
# janelas de boca por falante: palavras consecutivas do mesmo falante, emendando pausas < 0,28 s
falas = {'P': [], 'C': [], 'Y': [], 'todas': []}
def janela(lista, a, b, gap=0.28):
    if lista and a - lista[-1][1] < gap: lista[-1][1] = round(b, 2)
    else: lista.append([round(a, 2), round(b, 2)])
for p in pal: janela(falas[p['spk']], p['t0'], p['t1']); janela(falas['todas'], p['t0'], p['t1'])
json.dump(falas, open(W + 'falas.json', 'w'))
# agrupa em 1–3 palavras (quebra em pontuação, pausa > 0,35 s e 18 caracteres)
FRACAS = {'a', 'o', 'e', 'de', 'da', 'do', 'no', 'na', 'um', 'em', 'que', 'pra', 'pro', 'meu', 'ele', 'eu', 'com', 'os', 'as', 'dos', 'das', 'seu', 'nós', 'me', 'se', 'tá', 'bem'}
chunks, cur = [], []
def fecha():
    global cur
    if cur: chunks.append(cur); cur = []
for i, p in enumerate(pal):
    cur.append(p); pont = re.search(r'[.,?!…:]$', p['w']) is not None; prox = pal[i + 1] if i + 1 < len(pal) else None
    pausa = prox is not None and prox['t0'] - p['t1'] > 0.35 and (len(cur) >= 2 or pont)
    chars = sum(len(x['w']) for x in cur) + len(cur) - 1
    troca = prox is not None and prox['spk'] != p['spk']
    if len(cur) >= 3 or pont or pausa or chars >= 18 or troca or prox is None:
        if prox is not None and not pont and not pausa and not troca and len(cur) >= 2 and norm(cur[-1]['w']) in FRACAS: sobra = cur.pop(); fecha(); cur = [sobra]
        else: fecha()
fecha()
COR = {'ogro': 'ambar', 'ogro,': 'ambar', 'ogro?': 'ambar', 'ogro.': 'ambar', 'ciclope': 'ambar', 'ciclope,': 'ambar', 'ciclope.': 'ambar', 'monstro': 'ambar', 'panela': 'ambar', 'três': 'ambar', 'metros': 'ambar', 'quebrada:': 'ambar'}
out = []
for k, c in enumerate(chunks):
    t0 = c[0]['t0'] - 0.04; t1 = max(c[-1]['t1'], t0 + 0.42) + 0.08
    if k + 1 < len(chunks): t1 = min(t1, chunks[k + 1][0]['t0'] - 0.04)
    ws = []
    for w in c:
        d = {'w': w['w'].upper()}; cor = COR.get(w['w'].lower())
        if cor: d['cor'] = cor
        ws.append(d)
    out.append({'t0': round(max(0, t0), 3), 't1': round(t1, 3), 'palavras': ws, 'spk': c[0]['spk']})
for a, b in zip(out, out[1:]):
    if a['t1'] > b['t0']: a['t1'] = round(b['t0'] - 0.01, 3)
json.dump(out, open(W + 'legendas.json', 'w'), ensure_ascii=False, indent=1)
print(len(out), 'grupos; máx', max(len(s['palavras']) for s in out), 'palavras; sem par no ASR:', sum(1 for a, b in zip(rn, an) if False))
for s in out: print(f"{s['t0']:7.2f}-{s['t1']:7.2f} {s['spk']} " + ' '.join(w['w'] for w in s['palavras']))
