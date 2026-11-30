# Plano de som

Narração original como trilha mestre (só limitador de pico, −1,5 dBFS). Trilha sintetizada (music.py) ≈ 22 dB abaixo da voz (medido), subindo nas pausas (duck_music.py). Efeitos sintetizados (sfx.py), cada um ligado a uma ação visível.

| Início (s) | Duração (s) | Som | Propósito |
|---|---|---|---|
| 0.00 | 1.20 | brilho vermelho | gancho |
| 0.00 | 2.60 | ambiente do cômodo | s01_macro_aviso: respiro do cômodo |
| 0.02 | 0.50 | impacto | s01_macro_aviso: choque / revelação |
| 2.33 | 0.24 | whoosh de corte | borrão de movimento em cada corte seco |
| 2.40 | 2.40 | ambiente do cômodo | s02_aviso_orbita: respiro do cômodo |
| 3.60 | 0.06 | pulso do HUD | o número lido na narração pulsa |
| 4.65 | 0.60 | batida de coração | s03_seiscentos: tensão |
| 7.50 | 1.60 | vento | s04_pra_rua: vento na ponte / rua |
| 9.12 | 0.50 | impacto | s05_agenor_porta: choque / revelação |
| 9.12 | 0.60 | porta | s05_agenor_porta: abre |
| 9.20 | 0.80 | cadeado e chaves | s05_agenor_porta: Seu Agenor balança o cadeado |
| 11.60 | 2.60 | ambiente do cômodo | s06_cadeado: respiro do cômodo |
| 11.70 | 0.80 | cadeado e chaves | s06_cadeado: Seu Agenor balança o cadeado |
| 14.00 | 2.40 | ambiente do cômodo | s07_polo_reage: respiro do cômodo |
| 14.05 | 0.60 | batida de coração | s07_polo_reage: tensão |
| 16.20 | 1.70 | ambiente do cômodo | s08_carteira: respiro do cômodo |
| 16.50 | 0.45 | carteira | s08_carteira: abre a carteira |
| 17.82 | 0.45 | moedas | s09_17_reais: dinheiro |
| 19.60 | 1.90 | zumbido da geladeira | s10_geladeira_abre: motor |
| 19.65 | 0.25 | geladeira abre | s10_geladeira_abre: porta da geladeira |
| 21.35 | 0.60 | batida de coração | s11_geladeira_vazia: tensão |
| 21.50 | 2.70 | zumbido da geladeira | s11_geladeira_vazia: motor |
| 24.00 | 2.60 | ambiente do mercado | s12_mercado_plongee: refrigeração e lâmpadas |
| 24.30 | 0.09 | passos | s12_mercado_plongee: Polo se move |
| 26.40 | 2.60 | ambiente do mercado | s13_mercado_conta: refrigeração e lâmpadas |
| 28.80 | 3.20 | ambiente do mercado | s14_mercado_janta: refrigeração e lâmpadas |
| 29.01 | 0.09 | passos | s14_mercado_janta: Polo se move |
| 31.80 | 2.40 | vento | s15_ponte_dolly: vento na ponte / rua |
| 32.00 | 1.80 | carro passando | s15_ponte_dolly: pista ao lado da calçada |
| 32.09 | 0.09 | passos | s15_ponte_dolly: Polo se move |
| 34.20 | 2.00 | vento | s16_ponte_desistir: vento na ponte / rua |
| 34.36 | 0.09 | passos | s16_ponte_desistir: Polo se move |
| 34.40 | 1.80 | carro passando | s16_ponte_desistir: pista ao lado da calçada |
| 36.20 | 1.70 | vento | s17_ponte_sumir: vento na ponte / rua |
| 36.25 | 0.60 | batida de coração | s17_ponte_sumir: tensão |
| 37.90 | 3.50 | trem ao longe | s18_metro_chega: estação |
| 38.01 | 0.09 | passos | s18_metro_chega: Polo se move |
| 40.20 | 0.40 | gente tremendo de frio | s19_metro_fila: fila com frio |
| 40.20 | 3.40 | trem ao longe | s19_metro_fila: estação |
| 42.40 | 0.40 | gente tremendo de frio | s20_metro_frio: fila com frio |
| 42.40 | 2.50 | vento | s20_metro_frio: vento na ponte / rua |
| 42.40 | 3.70 | trem ao longe | s20_metro_frio: estação |
| 44.92 | 0.50 | impacto | s21_metro_estalo: choque / revelação |
| 45.10 | 0.60 | coração | s21_metro_estalo: o estalo |
| 48.02 | 0.45 | moedas | s22_cozinha_compra: dinheiro |
| 48.20 | 0.60 | sacola | s22_cozinha_compra: compras |
| 49.45 | 0.25 | saldo cai | R$ 17 → R$ 0 |
| 50.20 | 1.40 | café servido | s23_cozinha_cafe: líquido |
| 51.40 | 0.50 | colher na xícara | s23_cozinha_cafe: açúcar |
| 52.40 | 0.40 | copinhos | s24_cozinha_copinhos: plástico dos copinhos |
| 53.40 | 2.50 | ambiente do metrô | s25_metro_vende: eco da estação |
| 53.45 | 0.45 | moeda (saldo sobe) | cada degrau do saldo |
| 53.52 | 0.45 | moedas | s25_metro_vende: dinheiro |
| 55.70 | 0.60 | FALTAM | aluguel vira FALTAM R$ 535 |
| 55.72 | 0.60 | porta | s26_volta_barraco: abre |
| 56.16 | 0.09 | passos | s26_volta_barraco: Polo se move |
| 58.12 | 0.45 | moedas | s27_sessenta_e_cinco: dinheiro |
| 58.15 | 1.90 | subida em dourado | s27_sessenta_e_cinco: o saldo sobe |
| 60.50 | 2.90 | ambiente do cômodo | s28_so_tres_dias: respiro do cômodo |
| 60.55 | 0.60 | batida de coração | s28_so_tres_dias: tensão |
| 63.20 | 3.40 | ambiente do cômodo | s29_final_1: respiro do cômodo |
| 66.40 | 3.83 | ambiente do cômodo | s30_final_2: respiro do cômodo |
