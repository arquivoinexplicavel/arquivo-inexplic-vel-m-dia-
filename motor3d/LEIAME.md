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

## Rig 2 — articulação real e reação de corpo inteiro (opt-in; branch `feat/person-fluidez`; **em validação — aguardando aprovação do clipe de teste**)
Acaba com o "boneco de papelão duro deslizando". **Tudo é opt-in**: sem `"articulacao": true` no bloco `cinema` o render é idêntico ao anterior (provado: 9/9 quadros com o mesmo md5 em Cinema v2, Visual v3 e Ep. 1 da série Agenor) e o `person()` sem `rig2` devolve o mesmo SVG byte a byte (2.080 combinações, `node motor3d/tools/testar_rig2.js`). O design do Polo (traço, proporções, cores, escala 1,75 m) **não muda**: o rig reaproveita `head2`, `torso2`, `limb2`, `mitt` e `legsSit2` do `padrao/web/characters2.js`, que **continua intacto**.
```json
"cinema": { "fluidez": true, "articulacao": true, "visual": "v3", "tinta": "auto", "ambiente": "auto" }
```
Peças: `src/rig2.js` (script clássico, carregado depois do `characters2.js` no `index.html` e na ficha; embrulha `person` e só age com `rig2: 1`), `src/articulacao.js` (camada de movimento chamada por `poseShot()`; `?articulacao=off` desliga para A/B).
- **Marcha com pé que pisa** (`andar`/`correr`, vistas lado, frente e costas): perna por IK de 2 ossos (joelho dobra sozinho), quadril na altura que as duas pernas alcançam (o balanço do tronco nasce da perna, sem "pulinho" artificial), calcanhar sobe na saída do passo, pé dobra para cima no contato, tênis acompanha a perna. Braço oposto à perna, cotovelo dobra mais quando vai à frente, tronco inclina para a frente ∝ velocidade (`pose.inclina`; padrão 3,5° andando / 14° correndo), cabeça segue o passo com defasagem. Corrida tem voo (`hop` em dois pulsos por ciclo). A fase do passo continua presa à distância percorrida (`pose.passo` = metros por ciclo).
- **Gestos por IK** (`d.gestoL`/`d.gestoR` = `boca` | `celular` | `bandeja` | `cruzar` | `cabeca` | `peito` | `punho`, mistura `d.gestoK` 0..1; funciona sentado): a mão vai ao alvo com cotovelo natural (cotovelo nunca "travado": dobra mínima de 9°). Em `pose.tipo:"livre"` ponha `"d": { "gestoR": "boca" }` e `"kf": { "gestoK": [[0,0],[0.6,1]] }`.
- **Parâmetros novos do `person()`** (todos opcionais): `rig2`, `run` (0..1), `passo` (m), `fwd` (° para a frente), `crouch` (0..1, flexão de joelhos), `tuck` (0..1, pés recolhidos no ar), `shrug` (−1..1, ombros), `headDrop`.
- **Reações de corpo inteiro** (`pose.eventos`, qualquer `pose.tipo`; `t` em segundos do shot): `{ "t": 0.35, "tipo": "susto" | "raiva" | "alegria" | "tristeza" | "preocupado", "expr"?: "...", "amp"?: 1 }`. No quadro exato de `t` a expressão **troca seco** (sem interpolar) e a reação entra com `easeOutBack` (0,25–0,35 s). Susto: estica, ombros sobem, braços abrem, pequeno recuo. Raiva: compressão, tronco à frente, punhos fechados na altura do peito, ao lado do tronco, com cotovelos para fora, joelhos firmes, tremor. Alegria: flexão rápida → salto com pés recolhidos → pouso amortecido → quica; braços em V. Tristeza/preocupado: ombros caídos, cabeça inclinada e baixa, encolhimento. Susto e raiva não piscam. Uma reação nova substitui a anterior em 0,22 s (sem pop). Rosto de raiva (só com `rig2` ligado, aprovado): `expr:'angry'` troca as sobrancelhas do `face9` por traços grossos franzidos (`\ /`, na linha dos olhos, abaixo da aba do fedora) e a boca por dentes cerrados; olhos, nariz e traço do Polo continuam os do `face9`. Sem `rig2` o `face9` original roda intacto (não use boca aberta com `angry` no `person()` original: desenha sorriso).
- **Micro-tilt de cabeça + tronco** no idle e na fala (`ctx.fala`): ondas lentas defasadas (cabeça segue o tronco) e acentos de cabeça no começo e a cada ~0,55 s de cada trecho de voz (`sin²` de 0,22 s; nada linear).
- **Ferramentas**: `node motor3d/tools/ficha_rig2.js <andar|correr|frente|costas|gestos|estados|sentado> <saida.png>` (original × rig 2 em 2D, sem WebGL), `node motor3d/tools/testar_rig2.js` (compatibilidade byte a byte, cobertura do elenco todo, zero verde no SVG) e `TESTE=person_fluidez_teste` (clipe de 8 s: andar, correr de lado e de frente, susto, raiva, alegria e sentado; previews em `motor3d/previews_person_fluidez/`).
- **Limites conhecidos**: a corrida usa pernas curtas do Polo (≈0,38 m) com passada limitada (≈0,4 m) e voo; o pé pisa, mas em velocidade alta o "patinar" é inevitável. Squash & stretch usa `st.sx/st.sy` do cartão (todo o corpo estica junto). Vista lateral não tem gestos nem sentado (como no original). Para `agenor`/`pai` (cartões próprios) o rig 2 ainda não está ligado.

## Visual v3 (opt-in; branch `feat/motor-visual-v3`; **em validação — aguardando aprovação dos previews Antes × Depois**)
Salto de qualidade visual do `motor3d/` rumo ao padrão cinematográfico (luz real, sombra projetada, materiais com relevo, atmosfera de profundidade) **sem tocar no `padrao/`, no desenho do Polo 2D nem na regra de zero verde**. Parte do Cinema v2 (a flag mora no mesmo bloco `cinema`).
```json
"cinema": { "fluidez": true, "tinta": "auto", "ambiente": "auto", "visual": "v3" }
```
Sem `"visual": "v3"` (e sem `?visual=v3` / `VISUAL=v3`) **nada daqui roda e o render é idêntico quadro a quadro ao Cinema v2** (provado: Ep. 1 da série Agenor 8/8 md5 e `cinema_v2_teste` com o mesmo md5; ver "Como provar" abaixo). `?visual=off` (ou `VISUAL=off`) força o modo antigo num JSON que já tem a flag: é o A/B com o mesmo roteiro.

| # | Recurso | Onde | O que faz |
|---|---|---|---|
| 1 | **Tone mapping ACES + sRGB** | `src/main.js`, `visual_v3.js` | `ACESFilmicToneMapping` + `SRGBColorSpace`; exposição calibrada por horário (`HORA.*.expo`, ≈ 0,62–0,66 em vez de 1,0: ACES é mais claro nos médios que o Neutral do v2). Mantém média de luminância ≈ à do v2 com sombras mais profundas |
| 2 | **Sombras reais** | `visual_v3.js` | Sol (dia/entardecer) **e lua** (noite) projetam; até 2 spots (poste, lampião, pendente) projetam; tudo recebe. `PCFShadowMap`: no three r187 o `PCFSoftShadowMap` foi **removido** (vira `PCFShadowMap` com aviso, e o render3d trata aviso como erro) e o PCF atual já é o suave. Mapa 1024–2048, `bias` −0,0004…−0,0006 + `normalBias` 0,03 (sem *shadow acne* nos previews) |
| 3 | **Materiais PBR procedurais** | `materiais_pbr.js` | Troca `MeshToonMaterial` por `MeshStandardMaterial` (mesma cor/map/emissivo) + `bumpMap` + `roughnessMap` + `metalness`, com **cache** (cada textura nasce 1× por página). Tipos: `asfalto` (granulação + trincas; **úmido/reflexivo à noite**), `calcada`, `paralelepipedo` (cúpulas brilhantes), `terra`, `madeira` (veios + brilho desigual), `tijolo`, `parede` (reboco), `concreto`, `piso`, `ceramica`, `ladrilho`, `azulejo`, `marmore`, `metal` (escovado, metalness .82), `esmalte`, `agua`, `vidro` (planos Basic claros e quase transparentes viram vidro PBR que reflete o ambiente). Superfície **lisa ≥ 2,5 m sem dica** ganha micro-relevo de reboco (“nunca cor 100 % lisa”) |
| 4 | **Luz de preenchimento + IBL** | `visual_v3.js` | `HemisphereLight` reequilibrada por horário (menos “chapado”, céu puxado ao branco 30 % de dia/entardecer p/ sombra menos azul-marinho) + ambiente rebatido reduzido + **IBL (PMREM)** do céu da cena (exteriores) ou de uma “sala” quente (interiores). As luzes pontuais/spots quentes dos postes e luminárias continuam (são elas que dão a poça de luz) |
| 5 | **Profundidade atmosférica** | `visual_v3.js` | `FogExp2` com 50 % de névoa na distância média da névoa linear antiga × fator por cena/horário (`CENA.beco.noite.nevoa = 1.9`: névoa de beco). Cor da névoa = a do preset (já auditada) |
| 6 | **Glow** | `visual_v3.js` | Halo aditivo suave (só quente, R ≥ G ≥ B) em lâmpadas/janelas acesas (malhas `MeshBasicMaterial` quentes e claras, ≤ 22) que ainda não têm halo. Janelas de **textura** de fachada não ganham glow (não há malha) |
| 7 | **Polo integrado** | `src/polo3d.js`, `src/main.js`, `visual_v3.js` | (a) **Sombra projetada alinhada à luz**: o cartão deixa de projetar e um *caster* (mesma silhueta recortada pelo alpha, invisível) **gira para a luz dominante** (sol/lua ou o spot com sombra mais próximo) → silhueta cheia (chapéu, braço) no chão, nunca uma risca; (b) **sombra recebida por oclusão**: 9 raios até o sol; sob toldo/prédio o cartão escurece e esfria (`sombraPolo`); (c) a tintagem do Cinema v2 continua; (d) `reflectivity = 0` no Lambert (no r187 o Lambert também recebe `scene.environment`); (e) **o Polo não passa pelo ACES**: tone mapping Neutral próprio (o mesmo do v2) na exposição do v2 × `poloK`, para o moletom `#FFC928` e a pele não desbotarem. O desenho 2D não muda |

**Arquivos novos/alterados.** Novos: `motor3d/materiais_pbr.js`, `motor3d/visual_v3.js`, `cenas/micro_balcao.js` (exemplo de micro-cenário), `shots/visual_v3_teste.json`, `previews_visual_v3/`. Alterados só com efeito condicionado à flag: `src/main.js` (flag, ACES, caster, oclusão), `src/polo3d.js` (`Polo3D.modoV3`), `cenas/index.js` (`opts.v3`), `cenas/kit.js` (`T(cor,{pbr})` guarda a dica em `userData`), `src/texturas.js` (cada textura procedural é marcada com o tipo; nenhum pixel muda), `src/cinema.js` (exporta `INTERIOR`), `cenas/rua.js|cafe.js|beco.js` (dicas `pbr`; na rua, com v3 a calçada sobe 2 mm: antes era coplanar com a “massa da calçada” e **as lajotas nunca apareciam**), `tools/render3d.js` (`VISUAL=` e `V3P=`).

**A/B e calibração.**
```bash
# antes (v2) e depois (v3) do MESMO json
VISUAL=off TESTE=visual_v3_teste node motor3d/tools/render3d.js /tmp/antes 30,90,150
           TESTE=visual_v3_teste node motor3d/tools/render3d.js /tmp/depois 30,90,150          # o json já traz "visual":"v3"
# afinar sem editar código: ?v3p= / V3P= mescla na tabela HORA (expo, poloK, hemi, ceuBranco, amb, sol, env, nevoa, glow, sombraPolo; sol:[x,y,z] muda a direção)
V3P='{"expo":0.7,"nevoa":1.5}' VISUAL=v3 TESTE=visual_v3_teste node motor3d/tools/render3d.js /tmp/t 30
```
Afinação por cena/horário: tabelas `HORA` e `CENA` no topo de `visual_v3.js` (`ambCor`/`ambMix` esquentam a luz rebatida: usados no `cafe` e nos interiores claros `hospital`/`mercado`/`escola`/`vagao`, com `amb`/`hemi`/`env` baixos para sombra com profundidade) (ex.: `rua.dia.sol = [-0.85, 0.5, 0.25]` — sol mais rasante só no v3: sombra comprida e relevo no asfalto; `rua.dia.poloK = 1.3` compensa o cartão menos iluminado por esse sol).

**Como provar que o v2 não mudou**
```bash
TESTE=serie_ep1 node motor3d/tools/render3d.js /tmp/ep1 0,300,600,900,1300,1700,2000,2090   # md5 == o da branch feat/motor-cinema-v2 (8/8)
```
**Zero verde.** Os 45 cenários × horários foram renderizados em v3 (`VISUAL=v3 bash motor3d/tools/validar_cenas.sh`, 3 quadros por combinação a 540 px) e passaram na `varredura_verde.py` **sem** `guarda_verde` (A e B = 0 px, auditor de runtime vazio); os previews Antes × Depois a 1080×1920 também (A e B = 0 px; C informativo 57 px). **Varredura ampla** (`VISUAL=v3 bash motor3d/tools/validar_amplo.sh`, 16 vistas × 45 combinações = 720 quadros): A e B = 0 px em todas. **MP4 4:2:0** (`shots/visual_v3_mp4_teste.json`: 12 cenas/horários com realce quente, 180 quadros 1080×1920): quadros crus = 0 px; cru → H.264 = 187 px A / 53 px B (o v2 no mesmo teste dá 160 / 90: é o *ringing* do 4:2:0, **o ACES não piora**; `guarda_verde` ajusta ~10 % mais pixels no v3: 12,75 M × 11,56 M); com `guarda_verde` + `guarda_mp4` em malha fechada = **0 px**. A malha só convergiu com `guarda_mp4.py <dec> <fonte> 3 1` (4º argumento `escurece=1`: o resíduo era ruído de croma do x264 em quase-preto, logo acima de v = 0,10 do critério B; dessaturar sozinho não fechava). Use `escurece=1` nos episódios em v3. ACES mexe em matiz de realce quente (amarelo-claro vai para branco-quente): **a varredura no MP4 decodificado continua obrigatória** (4:2:0), como no v2.

**Limites conhecidos.** (1) O cartão do Polo **não recebe o shadow map** (o caster o sombrearia); a sombra recebida é aproximada por oclusão do sol (não vale para a luz de poste/lampião). (2) Só `rua`, `cafe` e `beco` têm dicas `pbr` finas (metal, mármore, ladrilho…); as outras 12 cenas ganham o que vem das texturas marcadas + micro-relevo automático + vidro. (3) Sem *bloom* em tela cheia (o glow é sprite). (4) O bump do three é por derivada de tela: `BUMP_K` (3,5) em `materiais_pbr.js` compensa; em câmera muito afastada o relevo some de propósito (mipmaps). (5) Cada combinação cena/horário em v3 paga 1 geração de PMREM (~0,2 s) e até 2 mapas de sombra de spot: **custo medido (SwiftShader, 1 processo, 1080×1920): ≈ 5,0 s/quadro no v3 contra ≈ 2,3 s no v2 (cena+render ≈ 1,0 s × 0,45 s; o resto é a captura do PNG, e o v3 enche mais pixels com sombra/PBR)** — ou seja, ≈ 2× o tempo do render final; planeje 3 processos em paralelo.

## Micro-cenários (sets leves de 1–2 ângulos para UM shot; reaproveitam `materiais_pbr.js` e a iluminação v3)
Quando o roteiro pede um lugar que **não está nos 15 cenários** (guichê, cabine, corredor de cartório, ponto de ônibus…) e ele só aparece em 1–2 ângulos, **não construa uma cidade**: monte um micro-cenário.
1. **Arquivo** `motor3d/cenas/micro_<nome>.js` com `export const meta = { nome, micro: true, chao: 0, palco: {x,z}, limites: {x:[..],y:[..],z:[..]}, rng, luz: {...} }` e `export function construir({ scene, kit, L, hora, v3 })` devolvendo `{ luzes }`. Modelo pronto e testado: `cenas/micro_balcao.js` (~45 linhas).
2. **Ingredientes**: `sala(kit, g, {x0,x1,z0,z1,H,mats,vaos})` (casca com vãos: o sol entra pelo vão e projeta sombra), helpers do `kit` (`B`, `cil`, `esf`, `caixaR`, `halo`…), `T(cor, { pbr: 'parede'|'metal'|'marmore'|'esmalte'|'ladrilho' })` e as texturas do `TX` (`tabuasTex`, `madeiraTex`, `tijoloTex`, `azulejoTex`… já vêm marcadas: PBR de graça). Vidro: `MeshBasicMaterial` claro, `opacity ≤ 0.3` (vira vidro PBR no v3).
3. **Luz**: 1 luz principal com sombra (`SpotLight` com `castShadow` ou o sol por um vão) + `meta.luz` (`luzMin`, `hemiK`, `ambiente`, `sol` por horário). Os 3 horários, o ACES, a névoa, o IBL e o glow vêm **de graça** do v3; nada de skyline ou rua inteira.
4. **Orçamento**: modele só o que a câmera vê (use `limites` estreitos), ≲ 150 meshes, ≤ 2 luzes com sombra, sem texturas novas (o cache do `materiais_pbr.js` já serve) → ~1 s/quadro.
5. **Registrar** em `cenas/index.js` (`import * as micro_x`; acrescentar em `CENAS`; `meta.micro = true` tira da lista oficial `NOMES` e põe em `MICROS`) e usar no JSON do episódio como qualquer cena: `"cena": "micro_x"` no shot (`timeOfDay` livre).
6. **Checklist**: `shots/previews/micro_x.json`; `CENA=micro_x HORA=<h> TESTE=previews/micro_x node motor3d/tools/render3d.js ...` nos 3 horários (`verde_em_materiais: []`); `varredura_verde.py` = 0; olhar o quadro (a câmera não pode atravessar parede nem ficar a < 1,5 m do Polo). Promova a cenário oficial só se o lugar voltar em ≥ 3 episódios.
