# teste_2d — "Polo e a Cidade dos Bordões" (v2)

Projeto isolado: **só 2D em camadas (Canvas 2D)**, sem Three.js, sem `motor3d/`, sem `padrao/`, sem o rig frontal antigo.
Estilo estudado no vídeo de referência (só o estilo, nada de personagens/cenas): cortes de ~1–2 s, câmera sempre em movimento,
luz clara, desfoque de primeiro plano, legenda de 1–2 palavras no terço inferior, trilha + sons que situam o lugar.

## O que a v2 mudou (feedback: bonecos duros, cortes lentos, sem som)
- **Rig v2** (`web/rig.js`): expressões contínuas, piscar, sacadas dos olhos, fala por sílaba, inércia de roupa pela velocidade, squash & stretch, pé que gira, reações de corpo (`react`), perfil / 3/4 / costas. Mais detalhe: cordões, punhos, jeans, tênis, nota de R$ 10, óculos, coque etc.
- **Cenários vivos** (`web/cenarios.js`): pássaros, folhagem e bandeirinhas ao vento, postes que piscam, figurantes andando, carros, gato, vapor, roupa no varal, pétalas, vaga-lumes.
- **Compositor** (`web/main.js`): `range` por plano (a animação continua contínua entre cortes do mesmo “beat”), punch-in no corte, câmera na mão, whip-pan com borrão, flash, linhas de velocidade, burst/sparkle.
- **Ritmo** (`web/shots.js`): 72 planos, média 1,35 s (mediana 1,34; 15 ≤ 1 s, 56 de 1–2 s, 1 > 2 s), cortes quantizados em colcheias de 112 bpm (cortes na batida), 97 s.
- **Som** (`tools/audio.py`, só numpy): trilha de marimba/baixo/percussão por ato (112 bpm), ambiências guiadas pelo horário e pela cena (pássaros de dia, feira com murmúrio, grilos e vento à noite, trânsito), passos sincronizados com a fase da caminhada/corrida, whoosh em cada corte, ônibus (motor, buzina, partida), porta, bilhete, trombone triste etc.

## Estrutura
- `web/` — `rig.js`, `cenarios.js`, `shots.js`, `main.js`, `index.html` (`?f=<quadro>&k=<escala>` para ver um quadro).
- `tools/render.js` — PNGs via Playwright (`node tools/render.js <dir> <K> <idx> <n> [lista,de,quadros]`).
- `tools/export_shots.js` → `work/shots.json` (cortes, cenas, tags de som, passos); `tools/audio.py` → `audio/` (`musica`, `ambiente`, `sfx`, `mix_sem_narracao`, todos estéreo 44,1 kHz).
- `tools/verde.py` (PNGs) e `tools/verde_mp4.py` (MP4 decodificado) — detectores de verde para chroma key.
- `roteiro.md` — história e legendas.

## Rodar
```bash
node tools/export_shots.js && python3 tools/audio.py
mkdir -p work/frames; for i in 0 1 2; do node tools/render.js work/frames 1.3333 $i 3 & done; wait    # 720x1280, ~4 min
# O viés G×0,97 é obrigatório: sem ele o x264 cria pixels verde-oliva isolados em cinzas escuros.
ffmpeg -framerate 30 -i work/frames/f%05d.png -i audio/mix_sem_narracao.wav -vf "colorchannelmixer=gg=0.97" \
  -c:v libx264 -preset medium -crf 12 -x264-params chroma-qp-offset=-6:aq-mode=3 -pix_fmt yuv420p -c:a aac -b:a 256k -t 96.9667 out/polo_bordoes_2d_v2.mp4
python3 tools/verde_mp4.py out/polo_bordoes_2d_v2.mp4 1      # tem que dar 0
```
Versão leve (63 MB): `-vf colorchannelmixer=gg=0.95 -crf 15 -x264-params chroma-qp-offset=-8:aq-mode=3 -b:a 192k` (também 0 px verde; com crf 18 deu verde, não usar).

## QA da v2 (medido)
2909 quadros 720×1280 @ 30 fps; duração 96,97 s = áudio; **0 px verde nos 2909 quadros decodificados** (e 0 nos PNGs); 0 quadros pretos, 0 trechos congelados; movimento médio por plano 16/255 (mínimo 4,9); áudio −14,2 LUFS, pico real −1,3 dBTP.
