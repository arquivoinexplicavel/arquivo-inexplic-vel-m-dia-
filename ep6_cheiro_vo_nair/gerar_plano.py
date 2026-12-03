#!/usr/bin/env python3
"""Plano de cortes do episódio "O Cheiro da Vó Nair" com os TEMPOS REAIS da narração (128,68 s).
Gera work/plano_cortes.json (lido pelo sfx.py) e work/fala.json (trechos falados, para medir voz x música).
Cada corte: (t0, id, cena, timeOfDay, o que acontece, [tags de som]). t1 = t0 do próximo corte."""
import json, os, subprocess, numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
DUR = 128.68
C = [
 (0.00, 's01_nariz',        'rua',      'dia',        'GANCHO: close no nariz do Polo farejando, câmera orbita', ['ambiente_rua', 'fungada']),
 (2.20, 's02_fuba',         'rua',      'dia',        'cheiro de bolo de fubá: flash dourado sobe da calçada',   ['whoosh', 'brilho']),
 (5.40, 's03_geral',        'rua',      'dia',        'plano geral: Polo pequeno na rua, câmera sobe',            ['whoosh']),
 (8.90, 's04_memoria',      'rua',      'dia',        'a cozinha da vó Nair: macro no olho, flash de memória',    ['brilho', 'sino_doce']),
 (11.10, 's05_problema',    'rua',      'dia',        'problema: Polo coça a cabeça, ponto de interrogação',      ['whoosh', 'boing']),
 (13.00, 's06_perdido',     'rua',      'dia',        'não lembra onde fica: olha para todos os lados',           ['whoosh']),
 (15.10, 's07_so_cheiro',   'rua',      'dia',        'só lembra do cheiro: close no nariz',                      ['fungada']),
 (16.90, 's08_segue',       'rua',      'dia',        'vai seguir o nariz: parte, HUD 0/5 entra',                 ['whoosh', 'passos', 'hud_entra']),
 (19.10, 's09_escurecer',   'rua',      'entardecer', 'quando escurecer: barra do sol aparece, céu esquenta',     ['relogio', 'vento']),
 (21.90, 's10_pista1',      'praca',    'entardecer', 'PISTA UM: HUD 1/5',                                         ['whoosh', 'pista', 'passaros']),
 (23.30, 's11_crianca',     'praca',    'entardecer', 'criança com bolo aponta para a padaria',                    ['passos_leves']),
 (26.40, 's12_corre',       'praca',    'entardecer', 'o Polo corre até a padaria',                                ['whoosh', 'passos_corrida']),
 (28.10, 's13_so_pao',      'praca',    'entardecer', 'a padaria só vende pão: gag, Polo murcha',                  ['sino_porta', 'trombone']),
 (29.90, 's14_pista2',      'praca',    'entardecer', 'PISTA DOIS: HUD 2/5',                                       ['whoosh', 'pista']),
 (31.40, 's15_farinha',     'praca',    'entardecer', 'plano zenital: farinha no chão',                            ['poof']),
 (33.10, 's16_trilha',      'praca',    'entardecer', 'trilha branca até a esquina',                               ['whoosh', 'passos']),
 (35.60, 's17_pista3',      'rua',      'entardecer', 'PISTA TRÊS: HUD 3/5',                                       ['whoosh', 'pista']),
 (37.30, 's18_panela',      'rua',      'entardecer', 'barulho de panela batendo',                                 ['panelas']),
 (39.60, 's19_janela',      'rua',      'entardecer', 'vem de uma janela: câmera gira em direção ao som',          ['whoosh', 'panelas_fim']),
 (41.20, 's20_loja',        'rua',      'entardecer', 'a janela é de uma loja de panelas: gag',                    ['trombone_curto']),
 (44.20, 's21_dez',         'mercado',  'entardecer', 'dez bolos',                                                 ['whoosh', 'murmurio']),
 (45.40, 's22_vinte',       'mercado',  'entardecer', 'vinte',                                                     ['whoosh']),
 (46.30, 's23_cinquenta',   'mercado',  'entardecer', 'cinquenta: mar de bolos',                                   ['whoosh']),
 (48.30, 's24_nao_esse1',   'mercado',  'entardecer', 'cheiro de bolo, não era esse (1): careta',                  ['whoosh']),
 (50.70, 's25_nao_esse2',   'mercado',  'entardecer', 'não era esse (2): whip pan para outro bolo',                ['whoosh']),
 (53.00, 's26_nao_esse3',   'mercado',  'entardecer', 'não era esse (3): ombros caindo, sol quase no chão',        ['whoosh']),
 (56.00, 's27_suspiro',     'mercado',  'entardecer', 'Polo para no meio do mercado, sem pista',                   ['suspiro']),
 (58.00, 's28_sol_some',    'beco',     'noite',      'O SOL SUMIU: apagão, o beco vira noite, HUD apaga',         ['apagao', 'grilos']),
 (60.60, 's29_sem_cheiro',  'beco',     'noite',      'e o cheiro também: Polo fareja o ar, nada',                 ['fungada_vazia']),
 (62.40, 's30_ouvido',      'beco',     'noite',      'sem nariz, só sobrou o ouvido: macro na orelha',            ['zumbido', 'coracao']),
 (65.40, 's31_lembrou',     'beco',     'noite',      'lembrou do som da vó mexendo a massa: flashback',           ['colher_longe', 'brilho']),
 (68.30, 's32_tres_voltas', 'cozinha',  'noite',      'três voltas pra esquerda: a colher gira (flashback)',      ['colher']),
 (70.20, 's33_uma_direita', 'cozinha',  'noite',      'uma pra direita',                                          ['colher']),
 (71.70, 's34_toc',         'cozinha',  'noite',      'toc, toc, toc, toc: close na colher batendo na tigela',    ['toc_voz1']),
 (74.80, 's35_corre',       'beco',     'noite',      'o Polo corre pelos becos, câmera na mão',                   ['whoosh', 'passos_corrida', 'respiracao']),
 (76.60, 's36_curva',       'beco',     'noite',      'derrapa na curva e para para escutar',                      ['freada']),
 (77.70, 's37_orelha',      'beco',     'noite',      'aí ele ouviu: orelha em pé',                                ['ping']),
 (78.90, 's38_toc_longe',   'beco',     'noite',      'toc, toc, toc, toc ao longe',                               ['toc_voz2']),
 (80.30, 's39_janela',      'beco',     'noite',      'janela amarela: câmera atravessa a luz',                    ['whoosh', 'passos_corrida']),
 (83.00, 's40_cheiro',      'cozinha',  'noite',      'O CHEIRO VOLTOU: flash quente, cor volta ao quadro',        ['bloom', 'inspira']),
 (84.60, 's41_era_ela',     'cozinha',  'noite',      'era ela: close nas mãos mexendo a massa',                   ['colher']),
 (86.60, 's42_rosto',       'cozinha',  'noite',      'vó Nair, de lenço na cabeça',                               ['colher']),
 (89.30, 's43_massa',       'cozinha',  'noite',      'mexendo a massa: três voltas, uma',                         ['colher']),
 (90.90, 's44_nem_olhou',   'cozinha',  'noite',      'ela nem olhou: Polo no vão da porta, contra-luz',           ['relogio_suave']),
 (92.80, 's45_disse',       'cozinha',  'noite',      'disse... (pausa): suspense',                                ['silencio']),
 (94.00, 's46_demorou',     'cozinha',  'noite',      'DEMOROU, POLO: close na vó, sem olhar',                     ['swell']),
 (95.90, 's47_bolo',        'cozinha',  'noite',      'estendeu um pedaço de bolo: mão em primeiro plano',         ['prato']),
 (98.30, 's48_sem_perg',    'cozinha',  'noite',      'sem perguntar nada',                                        []),
 (100.00, 's49_nota',       'cozinha',  'noite',      'o Polo tenta pagar com a nota de dez',                      ['papel']),
 (102.90, 's50_devolve',    'cozinha',  'noite',      'ela devolve embrulhada no bolo',                            ['embrulho']),
 (104.80, 's51_comeu',      'cozinha',  'noite',      'ele comeu devagar',                                         ['mordida']),
 (107.20, 's52_primeira',   'cozinha',  'noite',      'pela primeira vez no dia...',                               ['suspiro']),
 (110.40, 's53_parou',      'cozinha',  'noite',      'parou de andar: os pés do Polo param',                      ['passo_para']),
 (112.10, 's54_entendeu',   'cozinha',  'noite',      'e entendeu: close nos olhos',                               []),
 (113.80, 's55_casa',       'cozinha',  'noite',      'casa não era o lugar',                                      []),
 (116.70, 's56_era_ela',    'cozinha',  'noite',      'era ela: vó Nair e Polo no mesmo quadro',                   ['brilho']),
 (118.80, 's57_sorriu',     'cozinha',  'noite',      'ela sorriu',                                                ['brilho_suave']),
 (120.40, 's58_caminho',    'cozinha',  'noite',      'o caminho eu te mostro amanhã',                             []),
 (123.30, 's59_cafe',       'cozinha',  'noite',      'depois do café: o café é servido',                          ['cafe']),
 (124.40, 's60_pergunta',   'cozinha',  'noite',      'qual cheiro te leva pra casa? Polo peito pra cima',         []),
 (126.90, 's61_final',      'cozinha',  'noite',      'último quadro: Polo vira a cabeça (loop: cheiro de café)',  ['sino_final', 'whoosh_loop']),
]
shots = []
for i, (t0, sid, cena, tod, desc, sfx) in enumerate(C):
    t1 = C[i + 1][0] if i + 1 < len(C) else DUR
    assert t1 - t0 <= 4.0 + 1e-6, (sid, t1 - t0)
    shots.append(dict(id=sid, t0=t0, t1=round(t1, 2), cena=cena, timeOfDay=tod, descricao=desc, sfx=sfx))
os.makedirs('work', exist_ok=True)
json.dump(dict(duracao=DUR, shots=shots), open('work/plano_cortes.json', 'w'), ensure_ascii=False, indent=1)
dur = [s['t1'] - s['t0'] for s in shots]
print(len(shots), 'cortes; média', round(sum(dur) / len(dur), 2), 's; máx', round(max(dur), 2), 's')

# trechos falados (envelope RMS de 50 ms da narração, lacunas < 0,35 s fechadas)
SR = 24000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'input/voiceover_original.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
v = np.frombuffer(raw, np.float32); hop = int(0.05 * SR)
rms = np.sqrt(np.convolve(v ** 2, np.ones(hop) / hop, 'same')); act = 20 * np.log10(rms + 1e-9) > -42
idx = np.flatnonzero(act); gap = int(0.35 * SR); win = []; a = idx[0]; p = idx[0]
for k in idx[1:]:
    if k - p > gap: win.append([round(a / SR, 2), round(p / SR, 2)]); a = k
    p = k
win.append([round(a / SR, 2), round(p / SR, 2)])
json.dump(win, open('work/fala.json', 'w')); print(len(win), 'trechos falados')
