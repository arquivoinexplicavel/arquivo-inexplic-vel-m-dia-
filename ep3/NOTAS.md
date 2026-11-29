# Ep. 3 — "A Cidade Onde Tudo Se Paga com Memórias" (81,65 s, 2450 quadros)

Status: **previews aguardando aprovação**. Render 4K, som e capa ainda NÃO foram feitos.

Previews de aprovação: `ep3/out/previews/` (0:00 mercado, metrô sentado, hospital noite com ZERO, hospital dia, quadro final, mais re-hook, receita e contador).

## Arquivos
- `web/shots.js`: 26 cenas, cortes lidos do áudio. `web/ep3_fx.js`: esferas, fumaça, ícones, HUD, avô, caixa do mercado, celular.
- `web/characters2.js` (cópia do ep3): lágrimas em `#9cc4ff` (azul-periwinkle). Com `#8fd0f0` a borda anti-aliasing sobre o moletom amarelo gerava pixels verde-menta (1 a 111 por quadro nos closes chorando).
- `work/words.json` + `work/transcript.txt` + `web/words.js`: legendas. **O texto vem do reconhecimento automático, revisado por mim; o roteiro do usuário não foi enviado.** Texto confirmado pelo usuário: "a lembrança apaga da sua cabeça" e "você tá aí".

## Linha do tempo (T em s, do áudio)
| T | Cena | Local |
|---|---|---|
| 0,0 / 2,9 | gancho: pagamento, depois close tenso | mercado, entardecer |
| 5,9 | café, copo, esfera some em fumaça | café, dia |
| 8,45 / 11,0 / 14,7 / 17,0 | bolo vira partículas, outra pessoa paga, gente com esferas | rua, dia |
| 19,3 / 22,9 / 25,4 / 29,6 / 32,4 | gasta a 3ª, contador 3→2 (24,9), amigo apaga, olha o chão, "as duas" | metrô, noite, sentado |
| 35,45 / 37,45 | trem chegando, celular e close arregalado | metrô, noite |
| 39,9 / 43,3 / 47,5 / 50,8 / 53,3 / 57,45 | hospital, receita, 2 esferas, assente, 2→1 (59,4)→0 (60,54) com ZERO | hospital, noite |
| 61,75 / 65,9 / 69,5 / 72,2 / 74,9 | avô acorda, fala, Polo marejado | hospital, dia |
| 78,35 | encerramento com pergunta no topo | rua, entardecer |

## Verificações feitas
- `python3 padrao/tools/testar_cidade.py`: TUDO OK (0 verde, determinismo, paralaxe, layers).
- Varredura de matiz em 245 quadros (1 a cada 10): 0 pixel verde. Falta varrer **todos** os quadros após o render.

## Pendências antes do render
Aprovação dos previews, `sfx.py` (CUES), `music.py`, `mix.sh`, `render_all.sh`, `encode.sh`, capa.

## Revisão 29/11
- Cena 2: figurantes pagam (café e bolo); o Polo só observa. O contador cai só no metrô.
- Receita: "CUSTO: MEMÓRIAS DO AVÔ". Título final: "QUAL VOCÊ GUARDARIA?".
- Em aberto: a cena 1 (gancho) ainda mostra o Polo pagando com o contador em 3.
