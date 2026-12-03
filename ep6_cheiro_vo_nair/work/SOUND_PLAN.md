# Plano de som — O Cheiro da Vó Nair

Narração do usuário como trilha mestre (só limitador de pico −1,5 dBFS). Trilha sintetizada (music.py) ≈ 22 dB abaixo da voz, subindo nas pausas (duck_music.py). Efeitos sintetizados (sfx.py), cada um ligado a uma ação visível.

| Início (s) | Duração (s) | Som | Propósito |
|---|---|---|---|
| 0.00 | 1.20 | brilho de abertura | gancho: cheiro de bolo |
| 0.00 | 8.20 | vento de rua | s01_nariz: ambiente da rua de dia |
| 0.25 | 0.50 | fungada | s01_nariz: o Polo fareja o ar |
| 2.13 | 0.24 | whoosh de corte | borrão de câmera em cada corte seco |
| 2.30 | 1.40 | brilho | s02_fuba: flash dourado do cheiro/memória |
| 9.00 | 1.40 | brilho | s04_memoria: flash dourado do cheiro/memória |
| 9.20 | 1.40 | sininho | s04_memoria: lembrança da cozinha da vó |
| 11.22 | 0.45 | boing | s05_problema: dúvida, ponto de interrogação |
| 15.35 | 0.50 | fungada | s07_so_cheiro: o Polo fareja o ar |
| 17.00 | 0.09 | passos | s08_segue: Polo anda |
| 17.80 | 0.90 | ding do HUD | s08_segue: o contador de pistas entra (0/5) |
| 19.10 | 3.80 | vento do entardecer | s09_escurecer: o dia esfria |
| 19.40 | 0.05 | tic-tac do sol | s09_escurecer: o prazo do sol começa a correr |
| 21.92 | 0.90 | ding de pista | s10_pista1: HUD sobe de número |
| 22.20 | 0.18 | passarinhos | s10_pista1: praça ao fim do dia |
| 23.30 | 0.09 | passos leves | s11_crianca: movimento de fundo |
| 26.45 | 0.09 | passos de corrida | s12_corre: Polo corre |
| 28.22 | 0.80 | sininho da porta | s13_so_pao: a padaria abre |
| 28.45 | 1.20 | trombone triste | s13_so_pao: a padaria só vende pão |
| 29.92 | 0.90 | ding de pista | s14_pista2: HUD sobe de número |
| 31.55 | 0.30 | poof de farinha | s15_farinha: farinha no chão |
| 33.20 | 0.09 | passos | s16_trilha: Polo anda |
| 35.62 | 0.90 | ding de pista | s17_pista3: HUD sobe de número |
| 37.90 | 0.70 | panelas batendo | pista três: o barulho de panela |
| 40.50 | 0.70 | panela | s19_janela: a janela se aproxima |
| 42.20 | 1.00 | trombone triste | s20_loja: era uma loja de panelas |
| 44.20 | 14.00 | burburinho do mercado | s21_dez: mercado cheio |
| 44.45 | 0.12 | pop de bolo | "dez bolos... vinte... cinquenta": a escalada |
| 45.55 | 0.12 | pop de bolo | "dez bolos... vinte... cinquenta": a escalada |
| 46.45 | 0.12 | pop de bolo | "dez bolos... vinte... cinquenta": a escalada |
| 50.30 | 0.55 | bwomp "não era esse" | "não era esse" ×3: cada vez mais murcho |
| 56.20 | 0.50 | suspiro | s27_suspiro: Polo desanima |
| 58.90 | 1.40 | apagão | s28_sol_some: o sol some, beco escuro |
| 59.00 | 23.50 | grilos | s28_sol_some: noite do beco |
| 60.80 | 0.50 | fungada fraca | s29_sem_cheiro: nenhum cheiro |
| 62.80 | 0.60 | coração | s30_ouvido: tensão |
| 62.80 | 2.60 | silêncio com zumbido | s30_ouvido: só sobrou o ouvido |
| 65.50 | 1.40 | brilho | s31_lembrou: flash dourado do cheiro/memória |
| 65.80 | 2.40 | colher ao longe | s31_lembrou: lembrança do som |
| 68.30 | 2.10 | colher na tigela | s32_tres_voltas: a vó mexe a massa |
| 70.20 | 1.70 | colher na tigela | s33_uma_direita: a vó mexe a massa |
| 71.90 | 0.18 | toc da colher | a voz diz "toc, toc, toc, toc" |
| 72.55 | 0.18 | toc da colher | a voz diz "toc, toc, toc, toc" |
| 72.85 | 0.18 | toc da colher | a voz diz "toc, toc, toc, toc" |
| 73.35 | 0.18 | toc da colher | a voz diz "toc, toc, toc, toc" |
| 74.85 | 0.09 | passos de corrida | s35_corre: Polo corre |
| 75.00 | 0.50 | respiração ofegante | s35_corre: sem ar |
| 76.62 | 0.40 | derrapada | s36_curva: Polo para para escutar |
| 77.75 | 0.70 | ping de atenção | s37_orelha: orelha em pé |
| 78.95 | 0.18 | toc ao longe | o som que ele ouve, distante |
| 79.45 | 0.18 | toc ao longe | o som que ele ouve, distante |
| 79.65 | 0.18 | toc ao longe | o som que ele ouve, distante |
| 79.95 | 0.18 | toc ao longe | o som que ele ouve, distante |
| 80.35 | 0.09 | passos de corrida | s39_janela: Polo corre |
| 82.75 | 0.90 | inspiração | s40_cheiro: Polo inala de uma vez |
| 83.05 | 2.40 | bloom quente | s40_cheiro: o cheiro voltou |
| 84.60 | 2.20 | colher na tigela | s41_era_ela: a vó mexe a massa |
| 86.60 | 2.90 | colher na tigela | s42_rosto: a vó mexe a massa |
| 89.30 | 1.80 | colher na tigela | s43_massa: a vó mexe a massa |
| 91.10 | 0.05 | tic suave | s44_nem_olhou: suspense na porta |
| 92.80 | 1.90 | acorde subindo | s46_demorou: a emoção chega em "demorou, Polo" |
| 94.20 | 1.40 | brilho de reconhecimento | "demorou, Polo" |
| 96.05 | 0.70 | prato e guardanapo | s47_bolo: bolo oferecido |
| 100.70 | 0.50 | nota de papel | s49_nota: a nota de dez |
| 103.20 | 0.90 | embrulho no bolo | s50_devolve: nota embrulhada |
| 105.20 | 1.40 | mastigar | s51_comeu: o Polo come devagar |
| 107.40 | 0.50 | suspiro | s52_primeira: Polo desanima |
| 110.70 | 0.09 | último passo | s53_parou: os pés param |
| 116.80 | 1.40 | brilho | s56_era_ela: flash dourado do cheiro/memória |
| 119.00 | 1.00 | brilho suave | s57_sorriu: o sorriso |
| 123.50 | 1.80 | café servido | s59_cafe: depois do café |
| 127.60 | 1.60 | sino final | s61_final: cheiro de café |
| 128.06 | 0.60 | whoosh de loop | emenda com o nariz do 0:00 |
