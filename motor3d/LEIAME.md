# motor3d — protótipo de motor 2.5D/3D (Three.js)

Estilo Paper Mario / Gumball: **cenário 100 % 3D toon/low-poly** + **Polo 2D oficial** como card no mundo 3D.
Não toca no motor SVG: `padrao/` continua intacto (o Polo é gerado pelo próprio `person()` de `padrao/web/`).

## Rodar
```bash
node motor3d/tools/render3d.js motor3d/frames 0-149 [workerIdx workerCount]   # PNG 1080x1920, 30 fps
W=540 FMT=jpg node motor3d/tools/render3d.js /tmp/prev 0,45,90,135            # iteração rápida
python3 motor3d/tools/varredura_verde.py motor3d/frames                        # 0 pixel verde (3 critérios)
python3 motor3d/tools/guarda_verde.py motor3d/frames motor3d/work/frames_guard # guarda anti-verde (pré-encode)
ffmpeg -framerate 30 -i motor3d/work/frames_guard/f%05d.png \
  -vf "scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p" \
  -c:v libx264 -preset slow -crf 12 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -movflags +faststart motor3d/out/teste_3d.mp4
```
Precisa de servidor HTTP (ES modules não rodam em `file://`): o `render3d.js` já sobe um. Para abrir à mão:
`npx http-server . -p 8080` na raiz do repo e `http://localhost:8080/motor3d/index.html` (`window.renderFrame(n)` no console).
WebGL2 roda no Chromium do container via SwiftShader (sem GPU) — nenhuma flag extra é necessária.

## Estrutura
| Arquivo | Papel |
|---|---|
| `vendor/` | three r187 (`three.module.js` + `three.core.js`, MIT) — sem dependência de rede |
| `src/mundo.js` | rua 3D: calçada + meio-fio + asfalto, **Padaria** e **Livraria** (vitrine recuada, toldo 3D listrado, letreiro, placa de bandeira, janelas com floreira), poste com `SpotLight` que **projeta sombra**, banco, árvores (coral/ocre/vinho), prédios de fundo e skyline na névoa (`Fog`), céu em gradiente. `auditarVerde()` varre materiais/luzes/fog em runtime |
| `src/polo3d.js` | `Polo3D`: SVG do `person('polo')` → `<canvas>` → `CanvasTexture` num plano (`alphaTest` + `alphaToCoverage`, `customDepthMaterial` para a sombra seguir a silhueta). `poloEstado(t)`: a atuação (função pura do tempo) |
| `src/camera.js` | trajetória única em spline (dolly lateral → push-in orbital), sem corte |
| `src/main.js` | renderer, `window.renderFrame(n)` determinístico, métricas |
| `tools/` | `render3d.js`, `varredura_verde.py`, `guarda_verde.py` |

## Como o Polo recebe a luz do mundo
- Card com `MeshLambertMaterial` e **normais inclinadas** (0, .5, .87): recebe o spot do poste (brilho quente) e a hemisfera azulada (sombra fria).
- Billboard "suave": gira 82 % do ângulo da câmera + balanço de papel; vira de lado→frente com **flip de papel** (rotação em Y, troca de sprite com o card de perfil, pulinho + squash).
- Passo sincronizado com a distância (sem escorregar); termina na pose de passo aberto.
- `person()` é chamado com `shadow:false`: a sombra é a real (shadow map) + uma sombra de contato suave.

## Zero verde
1. Paleta sem verde (folhagem coral/ocre/vinho), luzes com R ≥ G. 2. `auditarVerde()` em runtime (cor com matiz verde ou G dominante). 3. `varredura_verde.py` nos PNGs e **no MP4 decodificado**:
   A) G > R+8 e G > B+8; B) matiz 70–170°, s ≥ .15, v ≥ .10; C) G>R e G>B por 1 nível (informativo).
4. **Pegadinha descoberta aqui:** realces quentes quase brancos (R≈G, ex. 255,249,149) viram verde-limão após a subamostragem 4:2:0 do H.264 (→ 238,247,142). Mitigação: tone mapping `Neutral` (não estoura R+G), interior das lojas menos brilhante, e `guarda_verde.py` (força R−G ≥ 26 nos realces claros). Vale para o motor SVG também: rode a varredura no MP4, não só nos quadros.

## Limites conhecidos do protótipo
- Sem GPU: ~1,1 s/quadro a 1080×1920 em 1 processo (≈0,07 s de cena + ≈1 s de captura PNG/readback). Com 3 processos ≈ 2,5 s/quadro cada, 150 quadros em ≈ 2 min.
- Só o necessário para os 5 s: sem carros, sem pedestres, sem legendas/selo/placar/papel/granulação do motor SVG (ainda não portados).
- O Polo de lado usa a vista `side` do `person()` (olhos e rosto do design atual); 3D só no cenário/câmera/luz.
- O feixe de luz do poste é um cone aditivo discreto; não é volumétrico de verdade.
