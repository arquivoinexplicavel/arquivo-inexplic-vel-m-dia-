# motor3d — protótipo de motor 2.5D/3D (Three.js)

> **Biblioteca oficial de cenários: `motor3d/cenas/` (guia em `motor3d/cenas/LEIAME.md`).** `src/mundo.js` é a versão histórica do protótipo; a Rua agora vive em `cenas/rua.js` (render idêntico) e `main.js` carrega tudo via `criarCena3D(nome, timeOfDay)`.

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
| `src/atuacao.js`, `src/camshots.js` | atuação por pose e câmera por shot (teste RickClips) |
| `shots/rickclips.json` | roteiro do teste de 6 s |
| `tools/` | `render3d.js`, `varredura_verde.py`, `guarda_verde.py`, `guarda_mp4.py` |

> `out/teste_3d.mp4` (teste de 5 s) foi renderizado no commit `81049c6`; o cenário ganhou depois postes extras, guirlandas e pendentes, então re-renderizar o teste de 5 s hoje não dá quadros idênticos.

## Teste RickClips (6 s, 180 quadros, 3 cortes secos) — guiado por JSON
`shots/rickclips.json` manda em tudo: cada shot tem `t0/t1`, `cameraStart`, `cameraEnd`, `lookAt`, `pose`, `face`, `ease`, `shake`.
```bash
TESTE=rickclips node motor3d/tools/render3d.js motor3d/frames_rc 0-179 [workerIdx workerCount]
# depois: guarda_verde.py -> ffmpeg (mesmo comando acima) -> varredura no MP4 decodificado -> guarda_mp4.py se sobrar pixel
```
- `cameraX`: `{pos:[x,y,z]}` absoluto **ou** `{orbita:{az,dist,y}}` ao redor do `lookAt`; mais `fov` e `roll`. `lookAt.segue:"polo"` soma a posição do Polo.
- `ease`: `lin | in | out | inOut` (+ `easeExp`). `shake`: tranco no corte (decai) sobre a respiração de câmera.
- `pose.tipo`: `andar` (side view, fase do passo presa à distância), `heroi` (de frente, inclina o tronco = pitch 3D do card + tilt 2D, gesticula, fala), `reacao` (macro: olhos arregalados, boca em "o", gota de suor desenhada por cima do `person()`, tremor).
- Macro: o card do corpo (3 px/unid.) ganha um overlay só do rosto a 7 px/unid. (`Polo3D.criar({box,px})`) para o push-in a ~1 m não ficar borrado.
- Plano 1: câmera a 22 cm do chão, dolly de 3,2 m/s que ultrapassa o Polo (1,5 m/s); Plano 2: 4,6 m → 2,2 m e órbita de 25°; Plano 3: 3,3 m → 1,1 m acelerando, FOV 62° → 50°, roll até -7°.
- `tools/guarda_mp4.py`: guarda em malha fechada (decodifica o MP4, dessatura a vizinhança dos pixels que ainda reprovam no quadro-fonte, re-encoda). Nesta entrega foi necessária 0 vez na versão final (e 1 px na primeira).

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

## Motor Cinema v2 (opt-in; vale para o Ep. 5 em diante e para qualquer episódio novo)
Upgrade cinematográfico do `motor3d/`. **Tudo é opt-in**: sem o bloco `cinema` no JSON do episódio (e sem os campos novos nos shots) o render é **idêntico quadro a quadro** ao anterior (provado no Ep. 1 da série Agenor: 8/8 quadros com o mesmo md5). Nada em `padrao/` foi alterado.
```json
"cinema": { "fluidez": true, "tinta": "auto", "ambiente": "auto" }
```
| Recurso | Onde | O que faz |
|---|---|---|
| **Fluidez 2D** (`cinema.fluidez`) | `src/fluidez.js`, `src/atuacao.js` | `easeInOutCubic` em gestos/braços/tronco e no início/fim de caminhada (`pose.ease:"inOut"` em `andar`/`correr`); `easeOutBack` no susto e na entrada de props (celular) e de HUD (`entradaBack()` exportada para o overlay 2D). **Idle orgânico**: respiração (`sin`, mesma frequência do `person()`), micro-balanço de cabeça enquanto fala (±1,6°), **piscar irregular e assíncrono por personagem** (semente = `CAST2[id].seed`; `reacao`/`calmo` ficam sem piscar). **Squash & stretch 3%–5%** (`pose.impactos:[{t,amp,modo:"susto"\|"pouso"}]`; `reacao` ganha um no instante 0). Celular `modo:"mao"` fica **preso à mão** (posição do braço desenhado + roll do antebraço; `preso:false` volta ao antigo). |
| **`shake` novo** | `src/camshots.js` | `{frames:4..6, amp, roll, em}` = tremida curta, um deslocamento aleatório por quadro decaindo linear (aceita lista `[{...},{...}]`). O formato antigo `{amp, decaimento}` continua igual (é o do Ep. 1). |
| **`handheld`** | idem | `true` ou `{amp:0.010, fim:0.025, roll:0.35}`: micro-flutuação de câmera na mão (ondas lentas, determinística); `fim > amp` faz a tensão crescer no shot. |
| **`whip_pan`** | idem + `main.js` | `{em, frames:6, roll, fov, blur}`: giro rápido entre os **dois alvos do `lookAt`** (`start` → `end`) em `frames` quadros a partir de `em`; a posição segue `cameraStart→cameraEnd`. Borrão de movimento por **subquadros** (6 a 16 conforme a velocidade, só nos quadros do giro). |
| **Tintagem** (`cinema.tinta:"auto"` ou `shot.tint`) | `src/cinema.js` | Multiplica a cor do cartão (map + emissivo): `ambar` (1,.90,.76) em interiores iluminados (força dia .45 / entardecer .6 / noite .7), `fria` (.84,.92,1) em exteriores noturnos (.8). **Exceção por cena**: `vagao` só tinge de **noite** e com `fria` (luz fluorescente + túnel). Por shot: `"tint": false \| "ambar" \| "fria" \| {tinta\|cor, forca}`. `main.js` roda `auditarVerde()` nos materiais tingidos (1× por combinação). |
| **Movimento secundário** (`cinema.ambiente` ou `shot.ambiente`) | `src/ambiente.js` | `vapor` (fio subindo das xícaras do `cafe`; `fontes` custom em qualquer cena), `particulas` (poeira de luz aditiva, quente, cintilando), `tunel` (luzes, halos, nervuras e rastros do túnel do `vagao` correndo nas janelas, à noite; `forcar:true` para outros horários). `"auto"`: cafe = vapor + partículas, vagao = túnel. |
| **Vinheta** | `src/cinema.js` | `shot.vinheta: 0.35` ou `{forca, raio, entra, sai}`: passada final em tela cheia, roxo-escuro (sem verde), com dither; entra **antes** do HUD 2D (legendas e contador ficam limpos). |
| **Zona livre** | `src/zonalivre.js`, `tools/zona_livre.js` | `TESTE=<json> node motor3d/tools/zona_livre.js [passo=0.4]`: por raios, acusa `TAMPADO` (cenário/adereço entre a câmera e chapéu/rosto/queixo), `HUD` (objeto a < 1 m da câmera cobrindo > 30% da zona de contador ou de legenda) e `ROSTO-HUD` (aviso: rosto dentro de uma zona de HUD). Código de saída 4 se houver `TAMPADO`/`HUD`. Controle positivo: `shots/cinema_v2_zona_controle.json` **deve** reprovar. |

Teste/exemplo de uso de tudo: `shots/cinema_v2_teste.json` (café de dia + vagão à noite com whip e shake). Provas (guardadas, 1080×1920): `previews_cinema_v2/`.
```bash
TESTE=cinema_v2_teste node motor3d/tools/render3d.js /tmp/cv2 36,90,105      # café/vapor, vagão/túnel, whip com borrão
python3 motor3d/tools/guarda_verde.py /tmp/cv2 /tmp/cv2_guard && python3 motor3d/tools/varredura_verde.py /tmp/cv2_guard   # 0 px nos critérios A e B
```
**Cuidados**
- `guarda_verde.py` **ajusta** pixels (não conta verde): em cenas claras mexe em 20%–30% do quadro (já era assim no Ep. 1; ex.: ponte 32%). A prova de zero verde é `varredura_verde.py`, e no MP4 decodificado.
- A tintagem só *multiplica* a cor do cartão (G nunca passa a dominar), mas o realce quente quase branco continua sendo o risco do H.264 4:2:0: a varredura no MP4 segue obrigatória.
- `whip_pan` com `blur` custa 6–16 renders por quadro do giro (~0,35 s cada em SwiftShader): só são ~6 quadros por whip.
- Vapor/partículas/rastros só usam cores quentes (R ≥ G ≥ B) e entram na auditoria de verde.
- O vapor do `cafe` assume as 3 mesas atuais (`FONTES` em `ambiente.js`); se mexer nas mesas, ajuste lá. `cenas/vagao.js` só passou a expor `scene.userData.tunel` (referências), a cena parada é a mesma.
- Fora do escopo desta entrega (de propósito): `padrao/` (legado), HUD/legendas 2D do episódio (use `entradaBack()` lá), episódio novo.
