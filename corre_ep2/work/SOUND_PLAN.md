# Plano de som — Ep. 2 de "O Corre do Polo"

Narração do usuário como trilha mestre (só limitador de pico, −1,5 dBFS; 0,52 s de silêncio no fim). Trilha sintetizada (music.py) ≈ 22 dB abaixo da voz (medido), subindo nas pausas (duck_music.py), **cortada a seco em 56,70–57,10 s** ("Meu sangue ferveu") e no card final (101,60 s). Efeitos sintetizados (sfx.py), cada um ligado a um shot ou ao placar.

| Início (s) | Duração (s) | Som | Propósito |
|---|---|---|---|
| 0.00 | 1.40 | burburinho do café | s01_close_polo: o café cheio |
| 0.02 | 0.50 | impacto | s01_close_polo: choque / revelação |
| 1.03 | 0.24 | whoosh de corte | borrão de movimento em cada corte seco |
| 1.10 | 3.15 | burburinho do café | s02_cafe_cheio: o café cheio |
| 1.12 | 0.05 | pop do placar | placar entra com easeOutBack |
| 1.20 | 0.06 | pulso do HUD | o número lido na narração pulsa |
| 1.35 | 0.50 | louça | s02_cafe_cheio: xícaras |
| 3.95 | 0.45 | grave | s03_agenor_contra: peso dramático no corte |
| 5.75 | 1.80 | burburinho do café | s04_whip_clientes: o café cheio |
| 6.20 | 0.40 | whip-pan | s04_whip_clientes: giro rápido de câmera |
| 7.30 | 0.60 | batida de coração | s05_ots_agenor: tensão |
| 8.95 | 2.60 | vento | s06_rua_madrugada: vento |
| 9.14 | 0.09 | passos | s06_rua_madrugada: Polo se move |
| 11.85 | 1.20 | vapor | s07_copo_macro: café quente |
| 13.95 | 0.45 | grave | s08_plongee_faltam: peso dramático no corte |
| 15.60 | 0.35 | papel | s09_notas17: notas |
| 17.45 | 2.40 | cidade de manhã | s10_rua_corre: ruas às 5 da manhã |
| 17.89 | 0.09 | passos | s10_rua_corre: Polo se move |
| 20.00 | 0.09 | passos | s11_rua_orbita: Polo se move |
| 22.30 | 1.20 | água | s12_xicaras_balcao: lavando xícara |
| 22.35 | 0.50 | louça | s12_xicaras_balcao: xícaras |
| 24.40 | 2.25 | burburinho do café | s13_servindo: o café cheio |
| 24.65 | 0.50 | louça | s13_servindo: xícaras |
| 26.50 | 0.35 | papel | s14_diaria: notas |
| 26.50 | 0.45 | moedas | s14_diaria: dinheiro |
| 28.35 | 2.40 | burburinho do café | s15_close_lateral: o café cheio |
| 30.45 | 2.25 | burburinho do café | s16_crane_perto: o café cheio |
| 32.70 | 1.00 | máquina de espresso | s17_espresso: vapor |
| 34.87 | 0.50 | impacto | s18_porta_abre: choque / revelação |
| 34.97 | 0.55 | porta de vidro | s18_porta_abre: abre |
| 35.05 | 1.40 | sininho da porta | s18_porta_abre: Seu Agenor entra |
| 36.45 | 0.45 | grave | s19_agenor_entra: peso dramático no corte |
| 36.67 | 0.09 | passos de sapato social | s19_agenor_entra: Seu Agenor entra com ar superior |
| 40.20 | 0.40 | cadeira | s20_senta: Seu Agenor senta na mesa do meio |
| 40.95 | 0.60 | batida de coração | s21_ots_avental: tensão |
| 43.05 | 0.90 | risinho do Seu Agenor | s22_sorriso_macro: sorriso de quem adora ver os outros por baixo |
| 47.65 | 1.70 | risada do salão | s24_inquilino: os clientes riem do Polo |
| 50.05 | 0.50 | xícara tilintando na bandeja | s25_bandeja_macro: a mão treme |
| 52.05 | 1.70 | risada do salão | s26_whip_agenor: os clientes riem do Polo |
| 52.45 | 0.40 | whip-pan | s26_whip_agenor: giro rápido de câmera |
| 54.65 | 1.70 | risada do salão | s27_mesas_riem: os clientes riem do Polo |
| 56.90 | 0.60 | coração | s28_sangue_ferveu: o sangue ferve |
| 57.10 | 0.50 | impacto grave | s28_sangue_ferveu: a música volta depois do silêncio seco |
| 58.40 | 0.50 | xícara tilintando na bandeja | s29_mao_treme: a mão treme |
| 58.45 | 0.60 | coração | s29_mao_treme: o sangue ferve |
| 60.95 | 0.45 | grave | s30_jogasse: peso dramático no corte |
| 61.15 | 0.60 | coração | s30_jogasse: o sangue ferve |
| 63.85 | 0.60 | batida de coração | s31_perdia_diaria: tensão |
| 65.00 | 2.90 | vento grave | s32_dormir_rua: o medo de dormir na rua |
| 67.90 | 2.00 | burburinho do café | s33_respira: o café cheio |
| 68.00 | 0.50 | respiração | s33_respira: "Respirei fundo" |
| 70.85 | 0.25 | xícara pousa | s34_xicara_pousa: sem derrubar uma gota |
| 72.30 | 0.06 | tic | s35_nem_uma_gota: tensão seca |
| 73.10 | 0.45 | grave | s36_ots_olho: peso dramático no corte |
| 78.00 | 0.60 | batida de coração | s38_dinheiro: tensão |
| 80.35 | 0.06 | tic | s39_ate_sexta: tensão seca |
| 81.30 | 1.10 | gargalhada do Seu Agenor | s40_riu: ele ri do Polo |
| 83.10 | 0.50 | nota amassada | s41_joga_nota: Seu Agenor joga a nota |
| 84.25 | 0.25 | baque suave | s42_nota_cai: a nota cai |
| 84.80 | 0.25 | nota cai no piso | s42_nota_cai: a nota de R$ 5 pousa ao lado do pé |
| 86.40 | 0.90 | risinho do Seu Agenor | s43_fica_troco: sorriso de quem adora ver os outros por baixo |
| 87.85 | 0.45 | grave | s44_nao_peguei: peso dramático no corte |
| 88.75 | 0.06 | tic | s44_nao_peguei: tensão seca |
| 89.50 | 2.50 | burburinho do café | s45_vira_costas: o café cheio |
| 89.67 | 0.09 | passos | s45_vira_costas: Polo se move |
| 91.85 | 0.45 | moedas | s46_sai_125: dinheiro |
| 91.88 | 0.09 | passos | s46_sai_125: Polo se move |
| 92.30 | 1.90 | subida em dourado | s46_sai_125: o saldo sobe para R$ 125 |
| 92.34 | 0.45 | moeda (saldo sobe) | cada degrau do saldo: R$ 65 → R$ 125 |
| 93.00 | 0.60 | FALTAM | o placar vira FALTAM R$ 475 (2 DIAS) |
| 94.20 | 2.75 | grave subindo | s47_ideia: a ideia que vai virar o jogo |
| 96.95 | 2.10 | chuva fina | s48_poca: beco molhado |
| 96.96 | 0.09 | passos na poça | s48_poca: o tênis pisa na água |
| 98.85 | 0.45 | grave | s49_sombra: peso dramático no corte |
| 98.85 | 1.50 | chuva fina | s49_sombra: beco molhado |
| 98.85 | 1.60 | motor ligado | s49_sombra: o carro preto espera |
| 100.15 | 1.75 | motor ligado | s50_carro_preto: o carro preto espera |
| 100.85 | 0.50 | impacto grave | s50_carro_preto: o carro preto |
| 101.60 | 0.50 | corte seco | s51_card_final: card final preto |
