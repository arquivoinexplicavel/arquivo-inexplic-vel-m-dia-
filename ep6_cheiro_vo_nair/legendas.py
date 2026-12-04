#!/usr/bin/env python3
"""Legendas do Ep. 6: texto do ROTEIRO (ep6_cheiro_vo_nair/work/transcript.txt, com as correções do reconhecimento) + tempo do ÁUDIO (words_medium.json).
O reconhecimento automático erra palavras (regra do usuário): por isso o texto vem do roteiro e só os tempos vêm do ASR.
Saída: ep6_cheiro_vo_nair/work/legendas.json  [{t0,t1,palavras:[{w,cor?}]}]  — 1 a 3 palavras por vez, tempos presos à fala real (nada aparece em silêncio longo).
Rodar da raiz do repositório:  python3 ep6_cheiro_vo_nair/legendas.py
"""
import json, re, unicodedata

ASR = json.load(open('ep6_cheiro_vo_nair/work/words.json'))
FALA = json.load(open('ep6_cheiro_vo_nair/work/fala.json'))
import difflib
ROTEIRO = [t for t in open('ep6_cheiro_vo_nair/work/roteiro_usuario.txt', encoding='utf-8').read().split() if t not in ('—', '-', '–')]
open('ep6_cheiro_vo_nair/work/transcript.txt', 'w', encoding='utf-8').write(' '.join(ROTEIRO) + '\n')   # transcript.txt = o roteiro do usuário em uma linha

asr = [w for seg in ASR for w in seg['words']]
norm = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if c.isalnum() and unicodedata.category(c) != 'Mn')
# 1) alinha o ROTEIRO do usuário (texto) com o ASR (só tempos) por difflib: o texto é sempre o do roteiro; palavras que o ASR ouviu diferente
#    ("abri"/"abrir", "dez"/"10") recebem o tempo da vizinhança. Palavra do roteiro sem par no ASR é interpolada entre as vizinhas.
rn, an = [norm(w) for w in ROTEIRO], [norm(w['w']) for w in asr]
tempo = [None] * len(ROTEIRO)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, rn, an, autojunk=False).get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1): tempo[i1 + k] = (asr[j1 + k]['s'], asr[j1 + k]['e'])
    elif tag == 'replace' and j2 > j1:
        a0, a1 = asr[j1]['s'], asr[j2 - 1]['e']; n = i2 - i1
        for k in range(n): tempo[i1 + k] = (a0 + (a1 - a0) * k / n, a0 + (a1 - a0) * (k + 1) / n)
for i, t in enumerate(tempo):
    if t is None:                                                       # interpola entre vizinhas
        l = next((j for j in range(i - 1, -1, -1) if tempo[j]), None); r = next((j for j in range(i + 1, len(tempo)) if tempo[j]), None)
        t0 = tempo[l][1] if l is not None else 0.0; t1 = tempo[r][0] if r is not None else t0 + 0.3
        vazio = [j for j in range(i, len(tempo)) if tempo[j] is None and (r is None or j < r)]; k = vazio.index(i); n = len(vazio)
        tempo[i] = (t0 + (t1 - t0) * k / n, t0 + (t1 - t0) * (k + 1) / n)
print('palavras roteiro:', len(ROTEIRO), '| ASR:', len(asr), '| pareadas por texto:', sum(1 for a, b in zip(rn, an) if a == b) if False else 'ver difflib')
palavras = [{'w': r, 's': t[0], 'e': t[1]} for r, t in zip(ROTEIRO, tempo)]

# 2) prende os tempos à fala medida no áudio: palavra que cai em silêncio é puxada para o próximo trecho falado
def trecho(t):
    for a, b in FALA:
        if a - 0.05 <= t <= b + 0.05: return (a, b)
    return None
for i, p in enumerate(palavras):
    if trecho(p['s']) is None:
        nxt = [a for a, b in FALA if a > p['s']]
        if nxt: p['s'] = nxt[0]
    p['e'] = max(p['e'], p['s'] + 0.12)
for i in range(len(palavras) - 1):                                   # fim nunca passa do início da próxima, nem ultrapassa a fala
    palavras[i]['e'] = min(palavras[i]['e'], palavras[i + 1]['s'] - 0.01) if palavras[i + 1]['s'] > palavras[i]['s'] else palavras[i]['e']
    tr = trecho(palavras[i]['s'])
    if tr: palavras[i]['e'] = min(palavras[i]['e'], tr[1])

# 3) agrupa em 1–3 palavras (quebra em pontuação, em pausa > 0,35 s e em 18 caracteres)
FRACAS = {'a', 'o', 'e', 'de', 'da', 'do', 'no', 'na', 'um', 'em', 'que', 'pra', 'meu', 'ele', 'eu', 'com', 'os', 'as', 'dos', 'das', 'seu'}
chunks, cur = [], []
def fecha():
    global cur
    if cur: chunks.append(cur); cur = []
for i, p in enumerate(palavras):
    cur.append(p)
    pont = re.search(r'[.,?!]$', p['w']) is not None
    prox = palavras[i + 1] if i + 1 < len(palavras) else None
    pausa = prox is not None and prox['s'] - p['e'] > 0.45 and (len(cur) >= 2 or pont)      # pausa só quebra grupo com 2+ palavras (nunca deixa uma palavra solta no meio da frase)
    chars = sum(len(x['w']) for x in cur) + len(cur) - 1
    if len(cur) >= 3 or pont or pausa or chars >= 18 or prox is None:
        # palavra fraca no fim vai para o próximo grupo (se houver companhia)
        if prox is not None and not pont and not pausa and len(cur) >= 2 and norm(cur[-1]['w']) in FRACAS:
            sobra = cur.pop(); fecha(); cur = [sobra]
        else: fecha()
fecha()

COR = {'polo': 'ambar', 'nair': 'ambar', 'cheiro': 'laranja', 'bolo': 'laranja', 'fubá': 'laranja', 'bolo.': 'laranja', 'fubá.': 'laranja', 'esse.': 'vermelho', 'sumiu.': 'vermelho', 'toc,': 'ambar', 'toc.': 'ambar',
       'ela.': 'ambar', 'demorou,': 'ambar', 'casa': 'ambar', 'pista': 'laranja', 'pão.': 'vermelho', 'vó': 'ambar', 'escurecer,': 'vermelho', 'ouvido.': 'ambar', 'ouviu.': 'ambar', 'pra casa?': 'ambar'}
saida = []
for k, c in enumerate(chunks):
    t0 = c[0]['s'] - 0.04
    t1 = max(c[-1]['e'], t0 + 0.42) + 0.08
    if k + 1 < len(chunks): t1 = min(t1, chunks[k + 1][0]['s'] - 0.04 + 0.0)
    ws = []
    for w in c:
        txt = w['w'].upper()
        d = {'w': txt}
        cor = COR.get(re.sub(r'[.,?!…]+$', '', w['w'].lower()))
        if cor: d['cor'] = cor
        ws.append(d)
    saida.append({'t0': round(max(0, t0), 3), 't1': round(t1, 3), 'palavras': ws})
# funde grupos muito curtos (ex.: "TOC," "TOC,") no seguinte (máx. 3 palavras)
i = 0
while i < len(saida) - 1:
    a, b = saida[i], saida[i + 1]
    if a['t1'] - a['t0'] < 0.3 and len(a['palavras']) + len(b['palavras']) <= 3:
        saida[i:i + 2] = [{'t0': a['t0'], 't1': b['t1'], 'palavras': a['palavras'] + b['palavras']}]
    else: i += 1
# nunca sobrepor dois grupos
for a, b in zip(saida, saida[1:]):
    if a['t1'] > b['t0']: a['t1'] = round(b['t0'] - 0.01, 3)
json.dump(saida, open('ep6_cheiro_vo_nair/work/legendas.json', 'w'), ensure_ascii=False, indent=1)
print(len(saida), 'grupos;', 'maior', max(len(s['palavras']) for s in saida), 'palavras;', 'duração mín', round(min(s['t1'] - s['t0'] for s in saida), 2))
for s in saida: print(f"{s['t0']:6.2f}-{s['t1']:6.2f}  " + ' '.join(w['w'] for w in s['palavras']))
