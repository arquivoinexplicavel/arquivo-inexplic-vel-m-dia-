# Plano de som — O Contador de Palavras

Narração original como trilha mestre (só limitador de pico, −1,5 dBFS). Trilha sintetizada (music.py) ≈ 22 dB abaixo da voz (medido), subindo nas pausas (duck_music.py). Efeitos sintetizados (sfx.py), cada um ligado a uma ação visível. **Corte seco de som: 39,3–39,7 s** (efeitos, ambiente e música a zero em 12 ms; só a narração fica).

| Início (s) | Duração (s) | Som | Propósito |
|---|---|---|---|
| 0.00 | 1.20 | brilho frio | gancho: tela do celular acesa |
| 0.00 | 2.70 | ambiente da noite | s01_gancho_travado: sala à noite |
| 0.05 | 0.05 | alarme baixinho do contador (gancho) | PALAVRAS: 3 piscando em vermelho |
| 0.05 | 0.60 | batida de coração | s01_gancho_travado: tensão |
| 0.40 | 0.45 | celular vibrando | s01_gancho_travado: o celular na mão do Polo |
| 2.43 | 0.24 | whoosh de corte | borrão de movimento em cada corte seco |
| 2.50 | 2.70 | ambiente da noite | s02_gancho_irmao: sala à noite |
| 2.52 | 0.50 | impacto grave | s02_gancho_irmao: peso emocional |
| 5.00 | 0.55 | contador sobe 3 → 100 | s03_regra_saida: flashback do dia |
| 5.00 | 2.60 | ambiente da rua (dia) | s03_regra_saida: rua ao sol |
| 5.02 | 0.60 | porta | s03_regra_saida: abre |
| 5.04 | 0.09 | passos | s03_regra_saida: Polo se move |
| 6.84 | 0.06 | pulso do HUD | o número lido na narração pulsa |
| 7.40 | 2.70 | ambiente da rua (dia) | s04_regra_gastar: rua ao sol |
| 7.73 | 0.09 | passos | s04_regra_gastar: Polo se move |
| 9.90 | 2.70 | ambiente da rua (dia) | s05_regra_trava: rua ao sol |
| 10.28 | 0.05 | lacre | s05_regra_trava: a mão tapa a boca (trava) |
| 12.40 | 2.40 | vento | s06_regra_desperdicio: vento |
| 12.40 | 2.60 | ambiente da rua (dia) | s06_regra_desperdicio: rua ao sol |
| 15.00 | 1.80 | carros | s07_transito: pista |
| 15.20 | 2.50 | contador cai | 100 → 60: palavras sendo gastas |
| 15.70 | 0.50 | buzina | s07_transito: trânsito, o Polo discute |
| 17.70 | 2.50 | ambiente do mercado | s08_mercado: refrigeração e lâmpadas |
| 18.00 | 2.00 | contador cai | 60 → 30: palavras sendo gastas |
| 18.60 | 0.50 | caixa registradora | s08_mercado: preço absurdo |
| 20.00 | 2.30 | ambiente do café | s09_cafe_fofoca: murmúrio |
| 20.20 | 3.60 | contador cai | 30 → 3: palavras sendo gastas |
| 20.80 | 0.50 | xícara | s09_cafe_fofoca: mesa do café |
| 22.10 | 2.40 | ambiente do café | s10_cafe_nome: murmúrio |
| 22.12 | 0.50 | impacto grave | s10_cafe_nome: peso emocional |
| 24.30 | 2.40 | ambiente da noite | s11_chegada: sala à noite |
| 24.73 | 0.09 | passos | s11_chegada: Polo se move |
| 25.20 | 0.25 | porta fecha | s11_chegada: chegou em casa |
| 26.50 | 2.20 | ambiente da noite | s12_celular_toca: sala à noite |
| 26.52 | 0.50 | impacto | s12_celular_toca: choque / revelação |
| 26.72 | 0.50 | celular toca | s12_celular_toca: 'o celular tocou' (26,74 s) |
| 26.72 | 0.50 | vibração | s12_celular_toca: celular vibra na mesinha |
| 28.50 | 2.60 | ambiente da noite | s13_atende: sala à noite |
| 28.54 | 0.05 | atende | s13_atende: toca na tela |
| 30.90 | 2.70 | ambiente da noite | s14_ninguem: sala à noite |
| 31.10 | 0.60 | coração | s14_ninguem: o irmão diz que ninguém se importa |
| 33.40 | 2.40 | ambiente da noite | s15_explicar: sala à noite |
| 35.60 | 2.40 | ambiente da noite | s16_conselho: sala à noite |
| 35.65 | 0.60 | batida de coração | s16_conselho: tensão |
| 37.80 | 3.30 | ambiente da noite | s17_trava: sala à noite |
| 37.82 | 0.50 | impacto grave | s17_trava: peso emocional |
| 38.08 | 0.09 | contador pisca | s17_trava: 'piscou em vermelho' |
| 39.70 | 0.45 | volta do som (impacto) | s17_trava: o silêncio acaba e o 'três' entra |
| 40.90 | 2.50 | ambiente da noite | s18_respirar: sala à noite |
| 41.10 | 0.50 | respiração | s18_respirar: respira fundo |
| 43.20 | 3.00 | ambiente da noite | s19_usei_tudo: sala à noite |
| 43.40 | 2.40 | subida tensa | s19_usei_tudo: decide |
| 46.02 | 0.50 | impacto | s20_to_indo_ai: choque / revelação |
| 46.32 | 0.06 | tick do contador | 3 → 2: uma palavra a menos |
| 46.48 | 0.06 | tick do contador | 2 → 1: uma palavra a menos |
| 46.62 | 0.06 | tick do contador | 1 → 0: uma palavra a menos |
| 47.85 | 1.85 | ambiente da rua (noite) | s21_rua_ritmo: rua fria |
| 48.01 | 0.09 | passos | s21_rua_ritmo: Polo se move |
| 48.52 | 0.30 | contador apaga (som seco) | 'o contador zerou' |
| 49.50 | 3.00 | vento | s22_corrida: vento |
| 49.50 | 3.20 | ambiente da rua (noite) | s22_corrida: rua fria |
| 49.67 | 0.09 | passos | s22_corrida: Polo se move |
| 52.50 | 2.70 | ambiente da rua (noite) | s23_final_calmo: rua fria |
| 52.70 | 0.50 | respiração | s23_final_calmo: respira fundo |
| 55.00 | 2.62 | ambiente da rua (noite) | s24_final_pergunta: rua fria |
