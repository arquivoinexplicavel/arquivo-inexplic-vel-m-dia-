# Episódio 4 — "Os Últimos 10 Minutos" (estreia do `motor3d/`)

Branch `feat/ep4-ultimos-10-minutos`. Narração do usuário: `input/voiceover_original.wav` (somente leitura, 67,16 s, 24 kHz mono → **2015 quadros a 30 fps**).

**Premissa da série: "Polo quer voltar pra casa."** Aproxima: a corrida beco → rua até a porta (shots 11–17) e o abraço (21–24). Afasta: recusar a ligação (7–8), ignorar a mensagem (9–10) e passar o dia fugindo do contador do pai (14–15).

## Arquivos
| Arquivo | Papel |
|---|---|
| `../motor3d/shots/ep4.json` | roteiro em 28 shots (câmera, pose, face, props, `sfx`, `fala` = trechos falados medidos no áudio). **Manda em tudo.** |
| `hud.json` | contador do pai (`10:00` → desce → `02:00` → sobe em âmbar, formato mm:ss), vinheta e pergunta final |
| `work/transcript.txt` | texto das legendas (roteiro reconstruído do áudio — **confirmar com o roteiro original**) |
| `work/legendas.json` | gerado por `tools/legendas.py` (1–3 palavras por vez, tempos presos à fala real) |
| `web/overlay.html/.js`, `tools/compor.js` | camada 2D (contador, vinheta, legendas, pergunta) por cima dos quadros 3D |
| `tools/capa.js`, `web/capa.html` | `out/capa_ep4.png` (título no quadrado central) |
| `sfx.py`, `music.py`, `duck_music.py`, `mix.sh`, `medir_voz_musica.py` | esteira de áudio do `padrao/` adaptada (cortes e degraus do contador vêm do JSON) |
| `encode.sh`, `qa_verde_mp4.sh`, `qa_movimento.py`, `qa_final.sh`, `render_all.sh` | codificação e QA (`/revisar-episodio`) |
| `previews/` | 8 PNGs 1080×1920 para aprovação (+ `alt/`) |

## Ordem (render final só depois da aprovação dos previews)
```bash
python3 ep4/tools/legendas.py            # legendas a partir do transcript + áudio
python3 ep4/sfx.py && python3 ep4/music.py && bash ep4/mix.sh       # −14 LUFS, voz ≈ 22 dB acima da música
bash ep4/tools/teste_clip.sh 1950 2009   # (opcional) trecho nos 2 critérios de verde
bash ep4/render_all.sh                   # 3 processos → compor → guarda_verde → encode → guarda no MP4 → QA final
node ep4/tools/capa.js <quadro3D.png>    # capa_ep4.png
```

## O que o Ep. 4 acrescentou ao `motor3d/` (sem tocar em `padrao/`)
- `src/props.js` (adereços de episódio: celular, xícaras, janela vermelha, porta que abre, luz do corredor), poses `correr` (lado/frente/costas), `recusa` (sentado), `calmo`, `abraco` (de costas) e o card do **pai** (`CAST2.pai`, sentado).
- `cenas/apartamento.js`: a porta virou um `Group` exposto em `scene.userData.porta` (fechada, o render é idêntico).
- Boca do Polo sincronizada com a narração real (`fala` do JSON); piscar desligado nos olhos arregalados.
