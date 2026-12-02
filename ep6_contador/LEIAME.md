# "O Contador de Palavras" (conta principal) — ~57 s

Branch: `feat/ep-contador-palavras`. Motor: `motor3d/` + Cinema v2 (`"cinema": {fluidez, tinta:"auto", ambiente:"auto", "visual":"v3"}`).
Narração do usuário: `input/voiceover_original.wav` (somente leitura, **57,42 s**, 24 kHz mono → **1723 quadros a 30 fps**).
**Status: JSON de 24 shots, HUD, legendas e previews prontos; AGUARDANDO APROVAÇÃO dos previews. Render final, som e encode ainda NÃO feitos.**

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

## Pendente (depois da aprovação)
Som (`sfx.py` com os cues do campo `sfx`, incluindo o corte seco de ~0,4 s em 39,3–39,7 s e `contador_tick`/`contador_apaga`), `music.py`, `mix.sh`, `render_all.sh` (3 processos), `encode.sh`, QA em 2 camadas (PNG e MP4 decodificado) e `/revisar-episodio`.
