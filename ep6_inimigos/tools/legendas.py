#!/usr/bin/env python3
"""Legendas do Ep. 6 (Eu Não Tenho Inimigos): TEXTO do roteiro do usuário (work/roteiro.txt) + TEMPO do áudio tratado (work/words.json).
O reconhecimento automático erra palavras; só os tempos vêm dele. A última frase do roteiro ("E você... mantinha essa calma...") NÃO está na narração:
ela vira só a pergunta final na tela (overlay), então as legendas terminam em "...lá fora.".
Saída: work/legendas.json [{t0,t1,palavras:[{w,cor?}]}] — 1 a 3 palavras por vez. Rodar da raiz: python3 ep6_inimigos/tools/legendas.py"""
import json, re, unicodedata, difflib
asr = json.load(open('ep6_inimigos/work/words.json'))
txt = open('ep6_inimigos/work/roteiro.txt', encoding='utf-8').read().replace('\\n', ' ')
txt = txt[:txt.index('lá fora.') + len('lá fora.')]
ROT = [t.replace('"', '').replace('“', '').replace('”', '') for t in txt.split() if t not in ('—', '-', '–')]
ROT = [t for t in ROT if t]
norm = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if c.isalnum() and unicodedata.category(c) != 'Mn')
rn, an = [norm(w) for w in ROT], [norm(w['w']) for w in asr]
tempo = [None] * len(ROT)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, rn, an, autojunk=False).get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1): tempo[i1 + k] = (asr[j1 + k]['s'], asr[j1 + k]['e'])
    elif tag == 'replace' and j2 > j1:
        a0, a1 = asr[j1]['s'], asr[j2 - 1]['e']; n = i2 - i1
        for k in range(n): tempo[i1 + k] = (a0 + (a1 - a0) * k / n, a0 + (a1 - a0) * (k + 1) / n)
for i, t in enumerate(tempo):
    if t is None:
        l = next((j for j in range(i - 1, -1, -1) if tempo[j]), None); r = next((j for j in range(i + 1, len(tempo)) if tempo[j]), None)
        t0 = tempo[l][1] if l is not None else 0.0; t1 = tempo[r][0] if r is not None else t0 + 0.3
        vazio = [j for j in range(i, len(tempo)) if tempo[j] is None and (r is None or j < r)]; k = vazio.index(i); n = len(vazio)
        tempo[i] = (t0 + (t1 - t0) * k / n, t0 + (t1 - t0) * (k + 1) / n)
P = [{'w': r, 's': t[0], 'e': max(t[1], t[0] + 0.12)} for r, t in zip(ROT, tempo)]
for a, b in zip(P, P[1:]):
    if b['s'] > a['s']: a['e'] = min(a['e'], b['s'] - 0.01)
FRACAS = {'a', 'o', 'e', 'de', 'da', 'do', 'no', 'na', 'um', 'em', 'que', 'pra', 'pro', 'meu', 'ele', 'eu', 'com', 'os', 'as', 'dos', 'das', 'seu', 'só', 'se', 'me', 'te', 'tá'}
chunks, cur = [], []
def fecha():
    global cur
    if cur: chunks.append(cur); cur = []
for i, p in enumerate(P):
    cur.append(p); pont = re.search(r'[.,?!…]$', p['w']) is not None; prox = P[i + 1] if i + 1 < len(P) else None
    pausa = prox is not None and prox['s'] - p['e'] > 0.4 and (len(cur) >= 2 or pont)
    chars = sum(len(x['w']) for x in cur) + len(cur) - 1
    if len(cur) >= 3 or pont or pausa or chars >= 18 or prox is None:
        if prox is not None and not pont and not pausa and len(cur) >= 2 and norm(cur[-1]['w']) in FRACAS: sobra = cur.pop(); fecha(); cur = [sobra]
        else: fecha()
fecha()
COR = {'surtou': 'vermelho', 'vermelho': 'vermelho', 'idiota': 'vermelho', 'berrou': 'vermelho', 'gritou': 'vermelho', 'reage': 'vermelho', 'inimigos': 'dourado', 'inimigos.': 'dourado', 'paz': 'dourado', 'absoluta': 'dourado', 'machucou': 'dourado', 'irmão.': 'dourado', 'calma': 'dourado', 'cansaço.': 'ambar', 'desculpa': 'ambar'}
out = []
for k, c in enumerate(chunks):
    t0 = c[0]['s'] - 0.04; t1 = max(c[-1]['e'], t0 + 0.42) + 0.08
    if k + 1 < len(chunks): t1 = min(t1, chunks[k + 1][0]['s'] - 0.04)
    ws = []
    for w in c:
        d = {'w': w['w'].upper()}; cor = COR.get(re.sub(r'[,.?!…"]+$', '', w['w'].lower())) or COR.get(w['w'].lower())
        if cor: d['cor'] = cor
        ws.append(d)
    out.append({'t0': round(max(0, t0), 3), 't1': round(t1, 3), 'palavras': ws})
for a, b in zip(out, out[1:]):
    if a['t1'] > b['t0']: a['t1'] = round(b['t0'] - 0.01, 3)
i = 0
while i < len(out) - 1:                                       # grupo flash (< 0,25 s) funde com o vizinho se couberem 3 palavras no máximo
    a, b = out[i], out[i + 1]
    if a['t1'] - a['t0'] < 0.25 and len(a['palavras']) + len(b['palavras']) <= 3: b['t0'] = a['t0']; b['palavras'] = a['palavras'] + b['palavras']; out.pop(i)
    else: i += 1
json.dump(out, open('ep6_inimigos/work/legendas.json', 'w'), ensure_ascii=False, indent=1)
print(len(out), 'grupos | máx', max(len(s['palavras']) for s in out), 'palavras | duração mín', round(min(s['t1'] - s['t0'] for s in out), 2))
