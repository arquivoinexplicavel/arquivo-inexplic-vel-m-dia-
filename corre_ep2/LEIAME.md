# "O Corre do Polo" — Ep. 2: "A Humilhação no Café"

Branch: `feat/corre-ep2-cafe` (criada de `feat/motor-visual-v3`, commit 987d8d4). Motor: `motor3d/` com Cinema v2 + Visual v3 + Rig 2.
Narração: `input/voiceover_original.wav` (somente leitura) — **101,88 s** (não ~80 s), 24 kHz mono → **3057 quadros a 30 fps**. Primeira palavra em 0,00 s.
**Status: PREVIEWS para aprovação. Render final NÃO disparado.**

**Premissa: "Polo quer voltar pra casa."** AFASTA: a humilhação no café cheio (s01–s05, s20–s27) e a raiva que quase joga a diária fora (s28–s32).
APROXIMA: o bico de R$ 60 (s12–s16), servir sem derrubar (s33–s39), não pegar a nota (s44–s45) e sair com R$ 125 (s46): faltam R$ 475, 2 dias. Gancho do Ep. 3: o carro preto (s49–s50).

## Arquivos
| Arquivo | Papel |
|---|---|
| `../motor3d/shots/corre_ep2.json` | 51 shots (gerado por `tools/gerar_shots.py`; tempos presos às palavras do áudio). `"cinema": {fluidez, tinta, ambiente, visual:"v3", articulacao}` e `"propsCorre": true` |
| `../motor3d/src/props_corre.js` | adereços novos (só nascem com `propsCorre`): mesa do meio, bandeja presa à mão (gesto `bandeja` do Rig 2), xícaras com vapor, porta de vidro do café que abre, notas (diária, leque R$ 125), nota de R$ 5 amassada caindo, carro preto de faróis acesos no beco |
| `../motor3d/src/personagens.js` | Seu Agenor ganhou campos opt-in: `d` (sentar, braços, expressão), `kf`, `x1/z1` (anda) e `costas` (OTS). Sem eles, idêntico (Ep. 1 da série Agenor: md5 igual nos quadros 300 e 1300) |
| `hud.json`, `web/overlay.js` | placar no topo (`entradaBack()` do motor a cada reaparição; só nos shots com `"hud": true`), legendas e card final preto |
| `work/roteiro_usuario.txt` | **PROVISÓRIO**: Whisper corrigido à mão (Chamou, sexta, perdia, Respirei fundo). Trocar pelo roteiro do usuário antes do render |
| `tools/` | `gerar_shots.py`, `legendas.py`, `compor.js`, `guardas.py` (+ guarda de neutro-oliva), `varredura_paralela.py`, `capa.js`, `montar.py` |
| `previews/`, `out/capa.png` | 6 previews + 2 extras do placar + folha + capa (0 px verde nos critérios A e B) |

## Checagens feitas
- `zona_livre.js 0.4`: **0 TAMPADO**. Restam avisos `HUD` só em 7 inserts (s25, s29, s34, s35, s42, s44, s48): o objeto em macro passa sob a legenda (que é desenhada por cima). O placar fica oculto nesses shots.
- 51 shots, média 2,0 s (máx. 2,9 s), 14 inserts (27%), placar em 20 shots (planos abertos/médios e viradas de valor).

## Pendências para o render final
1. Roteiro oficial do usuário para as legendas.
2. Som: silêncio seco da música 56,70–57,10 s ("Meu sangue ferveu"), SFX por corte (campo `sfx`), voz ~22 dB acima da música, −14 LUFS.
3. Render em 3 processos → `guardas.py` → encode → `guarda_mp4.py <dec> <fonte> 3 1` até 0 px.
