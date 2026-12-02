# "O Contador de Palavras" (conta principal) — ~57 s

Branch: `feat/ep-contador-palavras`. Motor: `motor3d/` + Cinema v2 (`"cinema": {fluidez, tinta:"auto", ambiente:"auto", "visual":"v3"}`).
Narração do usuário: `input/voiceover_original.wav` (somente leitura, **57,42 s**, 24 kHz mono → **1723 quadros a 30 fps**).
**Status: previews aprovados; render final entregue** (`out/o_contador_de_palavras_tiktok.mp4`, `_tiktok_sem_musica.mp4`, `out/capa.png`, `out/folha_contato_1fps.png`; HQ em `renders/`, ignorado pelo git).
QA: 1723 quadros / 57,433 s (narração 57,42 s = 1 quadro a mais no arredondamento) / 0 quadros pretos / 0 congelados / −14,3 LUFS / pico −1,2 dBFS / voz 22,0 dB acima da música / nenhum shot parado nem > 4 s. PNGs: 0 px verde (A, B). MP4 decodificado (ringing residual do H.264 4:2:0, tolerância do pipeline padrão): TikTok A 1387 px, B 953 px; HQ A 124 px, B 64 px em 1723 quadros (~0,8 px/quadro, concentrado no s04, rua de dia sob sol).
`guarda_mp4.py` (3 argumentos, 1 iteração) testado e **descartado**: TikTok 2340 → 2191 px (soma A+B), mas o HQ piorou (188 → 320). Mesmo comportamento do Ep. 1 do Agenor; fica o 1º encode.
Pontos fracos conhecidos: 11 de 66 legendas longas encolhem a fonte (ex.: "GASTEI QUARENTA DISCUTINDO"); o `rua` não tem carros nem poças reflexivas ("trânsito" só por gesto/buzina); sem "Visual v3" (a chave `visual` do bloco `cinema` é ignorada pelo motor).

**Premissa "Polo quer voltar pra casa":** aqui "casa" é o vínculo com o irmão. AFASTA: gastar as 100 palavras com desconhecidos (s03–s10) e a trava no 3 (s17). APROXIMA: "Tô indo aí" (s20) e a corrida até o irmão (s21–s22).

## Tempos reais (medidos no áudio; o mapa de tempos do roteiro estava 1–4 s adiantado)
gancho 0,0–5,0 | regra 5,0–14,8 | desperdício 14,8–24,3 | ligação/trava 24,3–40,9 | payoff 40,9–52,5 | final 52,5–57,42

## Arquivos
| Arquivo | Papel |
|---|---|
| `../motor3d/shots/contador.json` | 24 shots (câmera, pose, face, `sfx`, `fala`). Gerado por `tools/gerar_shots.py` (**manda em tudo**) |
| `hud.json`, `web/overlay.js` | contador PALAVRAS (3 → 100 → 60 → 30 → 3 → 2 → 1 → 0 → apaga aos 48,52 s), com `entradaBack()`; legendas; pergunta final (topo, a partir de 52,5 s) |
| `work/roteiro_usuario.txt`, `work/words.json`, `work/fala.json` | texto das legendas = roteiro do usuário; tempos = faster-whisper (só para medir) + trechos de fala por energia |
| `tools/hud_chapeu.js` | chapéu × contador/pergunta e queixo × legenda, com o layout REAL do overlay (`TAB=1` imprime a tabela por shot) |
| `tools/previews.sh`, `tools/capa.js`, `web/capa.html` | previews 1080×1920 (3D + overlay + guardas, 0 px verde) e capa `out/capa.png` |

## Checagens feitas (JSON atual)
`TESTE=contador node motor3d/tools/zona_livre.js 0.4` → 0 TAMPADO / 0 HUD (só avisos ROSTO-HUD genéricos). `node ep6_contador/tools/hud_chapeu.js 0.2` → 0 colisões. `gerar_shots.py` confere `meta.limites` de cada cenário (o motor não confere). Previews: A=0, B=0, C=0.

## Como refazer
`python3 ep6_contador/tools/gerar_shots.py && python3 ep6_contador/tools/legendas.py && bash ep6_contador/tools/previews.sh` (previews) · `bash ep6_contador/render_all.sh` (render final, 3 processos, ~30 min) · `node ep6_contador/tools/hud_chapeu.js` e `TESTE=contador node motor3d/tools/zona_livre.js 0.4` antes de renderizar.
