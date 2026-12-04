# teste_2d — "Polo e a Cidade dos Bordões"

Projeto isolado: **só 2D em camadas (Canvas 2D)**, sem Three.js, sem `motor3d/`, sem `padrao/`, sem o rig frontal antigo.
Estilo estudado no vídeo de referência: cortes a cada 1–2,5 s, câmera com push-in e planos fechados, luz clara com raios, desfoque de primeiro plano,
legenda de 1–3 palavras no terço inferior (branca com contorno, palavra de impacto em laranja).

## Estrutura
- `web/rig.js` — personagens soltos em **perfil, 3/4 e costas** (sem vista frontal). Elenco: Polo, motorista, vendedor, senhora, fiscal.
- `web/cenarios.js` — 5 cenários em camadas com parallax (céu, nuvens, fundo, meio, chão/props, frente, primeiro plano desfocado): `rua`, `feira`, `praca`, `estrada`, `casa`. Horário contínuo `tod` 0 (dia) → 1 (entardecer) → 2 (noite).
- `web/shots.js` — os 39 planos (câmera, atores, poses, legenda).
- `web/main.js` — compositor (câmera, FX de poeira e equações, vinheta, luz, legendas).
- `tools/render.js` — quadros PNG por Playwright; `tools/verde.py` — detector de verde (chroma key).
- `roteiro.md` — narração e tempos provisórios.

## Rodar
```bash
for i in 0 1 2; do node tools/render.js work/frames 1.3333 $i 3 & done; wait   # 720x1280
ffmpeg -framerate 30 -i work/frames/f%05d.png -c:v libx264 -crf 17 -pix_fmt yuv420p out/polo_bordoes.mp4
python3 tools/verde.py work/frames
```
Pré-visualização de um quadro: abrir `web/index.html?f=300&k=1` no navegador.
