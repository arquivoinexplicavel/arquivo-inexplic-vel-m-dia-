# Série "O Aluguel do Seu Agenor" — Ep. 1: "R$ 17 e 4 Dias pro Despejo"

Branch de trabalho: `claude/serie-agenor-ep1-vswgpr` (cópia em `feat/serie-agenor-ep1`, se criada). Motor: `motor3d/` com os 15 cenários (Pacote 3).
Narração do usuário: `input/voiceover_original.wav` (somente leitura, **70,03 s**, 24 kHz mono → **2101 quadros a 30 fps**).
**Status: previews aprovados; render final entregue** (`out/r17_e_4_dias_pro_despejo_tiktok.mp4`, `_tiktok_sem_musica.mp4`, `out/capa_ep5_agenor_ep1.png`, `out/folha_contato_1fps.png`; HQ em `renders/`, ignorado pelo git). QA: 2101 quadros / 70,033 s / 0 quadros pretos / 0 congelados / −14,0 LUFS / pico −1,1 dBFS; PNGs 0 px verde; MP4 decodificado com ringing residual do 4:2:0 (TikTok A 1751 px, B 1780 px; HQ A 162, B 145 px em 2101 quadros), tolerância aceita. O loop `guarda_mp4.py` piora o resultado e foi removido do `qa_verde_mp4.sh`.

**Premissa da série: "Polo quer voltar pra casa."** Aqui "casa" é o barraco que ele está prestes a perder. AFASTA: aviso de despejo (s01–s07), carteira R$ 17 e geladeira vazia (s08–s11), mercado (s12–s14), ponte (s15–s17). APROXIMA: o estalo na fila do metrô (s18–s21), o café (s22–s25), a volta com R$ 65 (s26–s30).

## Arquivos
| Arquivo | Papel |
|---|---|
| `../motor3d/shots/serie_ep1.json` | roteiro em 30 shots (câmera, pose, face, adereços, `sfx`, `fala`). **Manda em tudo.** Gerado por `tools/gerar_shots.py` |
| `hud.json` | HUD: SALDO R$ 17 → R$ 0 (49,45 s) → sobe em âmbar até R$ 65 (53,45–55,70 s) → dourado; ALUGUEL R$ 600 (4 DIAS) → FALTAM R$ 535 (3 DIAS); pergunta final |
| `work/roteiro_usuario.txt` | texto das legendas = roteiro do usuário; tempos de `work/words.json` (faster-whisper só para medir tempo) |
| `work/legendas.json` | gerado por `tools/legendas.py` (1–3 palavras por vez) |
| `web/overlay.html/.js`, `tools/compor.js` | camada 2D (HUD, vinheta, legendas, pergunta) |
| `sfx.py`, `music.py`, `duck_music.py`, `mix.sh` | áudio: −14 LUFS, pico ≤ −1,2 dBFS, voz ≈ 22 dB acima da música (medido 22,2 dB) |
| `encode.sh` | `-r 30 -fps_mode cfr -vsync cfr -g 30 -keyint_min 30 -sc_threshold 0` (fluidez) |
| `render_all.sh`, `qa_*.sh/py`, `tools/previews.sh` | render final em 3 processos, QA em 2 camadas de verde, movimento, técnico |

## O que a série acrescentou ao `motor3d/` (sem tocar em `padrao/`)
- `src/personagens.js`: **Seu Agenor** (`CAST2.agenor`: calvo no topo, cabelo grisalho nas laterais, bigode fino, sobrancelhas grossas franzidas, camisa social amassada cinza-azulada, calça marrom) + 8 figurantes de casaco (`gelo0..7`, sem amarelo, sem verde) + fila/cliente.
- `src/props_serie.js`: aviso de despejo vermelho na porta, corredor atrás da porta, cadeado+chaves 3D, notas R$ (2/5/10/50) 3D, carteira, copo, interior da geladeira, kit do café, mesinha de venda.
- `pose.tipo = "livre"` em `atuacao.js` (pose descrita pelo JSON: `d`, `kf`, `osc`, `lean`, `vista`, `boca:'voz'`).
- `cenas/quarto.js` e `cenas/cozinha.js`: a porta e a porta da geladeira viraram `Group` (expostos em `scene.userData`). Fechadas, o render é idêntico (quarto: bit a bit; cozinha: ~350 px de uma sombra sob a cadeira diferem). Ep. 4 re-renderizado: idêntico.

## Ordem (render final só depois da aprovação dos previews)
```bash
python3 ep5_agenor_ep1/tools/gerar_shots.py && python3 ep5_agenor_ep1/tools/legendas.py
bash ep5_agenor_ep1/tools/previews.sh        # 8 previews + 4 alternativos em previews/
bash ep5_agenor_ep1/render_all.sh            # SÓ DEPOIS DE APROVAR
```
