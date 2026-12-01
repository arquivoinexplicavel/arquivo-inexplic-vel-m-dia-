---
name: revisar-episodio
description: Use antes de disparar o render final (ou após gerar previews PNG / MP4) para auditar episódios do Polo feitos no motor3d/ (Ep. 4 em diante): zero verde em 2 camadas, movimento, composição a 1 fps, limites do cenário e checagem técnica final. Episódios 1–3 (padrao/) seguem o legado.
---

# QA de Episódio — Canal do Polo (motor 3D)

Revise código, PNGs e MP4 checando RIGOROSAMENTE os itens abaixo. Não altere roteiro, paleta aprovada nem cenários validados: só correções cirúrgicas. Episódios do `padrao/` (Eps. 1–3) são legado: para eles vale só o que está na seção 6.

## 1. Zero verde em 2 camadas (OBRIGATÓRIO, nesta ordem)
1. **PNGs (pré-encode):** `python3 motor3d/tools/guarda_verde.py <frames> <frames_guard>` e depois `python3 motor3d/tools/varredura_verde.py <frames_guard>`. Resultado exigido: **0 px verde** nos 3 critérios.
2. **MP4 decodificado (4:2:0), em malha fechada:** o H.264 cria verde novo (realce quente quase branco vira verde-limão; ringing em bordas).
   - Encode (`ffmpeg ... -pix_fmt yuv420p`, comando em `motor3d/LEIAME.md`), decodifique para `f%05d.png` e rode `python3 motor3d/tools/varredura_verde.py <decodificado>`.
   - Se sobrar pixel: `python3 motor3d/tools/guarda_mp4.py <decodificado> <frames_guard>` (dessatura a vizinhança no quadro-fonte), **re-encode, decodifique e varra de novo**. Repita até **0 px nos critérios A e B** (A: G>R+8 e G>B+8; B: matiz 70–170°, s≥.15, v≥.10). O critério C é só informativo.
   - `guarda_mp4.py` sai com código 2 enquanto houver reprovados e 0 quando limpo.
3. Cenário vindo de `criarCena3D()` sai com `cena.verde == []` (`auditarVerde()` em runtime; `render3d.js` sai com código 3 se achar algo). Texto, ícone, contador e luz também entram na varredura (luzes com R ≥ G).

## 2. Check de movimento (nenhum shot congelado)
- Calcule a **diferença média absoluta entre quadros consecutivos** (ex.: numpy sobre os PNGs em escala reduzida) e agrupe por shot (`t0`/`t1` do JSON). Exceto no quadro do corte (salto esperado), a média de cada shot deve ficar acima de um piso pequeno (ex.: > 0,5/255); shot abaixo do piso, ou trecho de vários quadros com diferença ≈ 0, está **estático/congelado**.
- Confirme também `freezedetect` do ffmpeg no MP4 (nenhum trecho congelado) e que nenhum shot passa de 4 s.
- Shot sem movimento 3D visível (zoom de ~3%, câmera parada) reprova: volte ao JSON e dê dolly, push-in firme, contra-plongée, órbita de 20°–30° ou macro.

## 3. Composição, 1 quadro por segundo
- Gere uma **folha de contato a 1 fps** do vídeo inteiro (`ffmpeg -vf fps=1,scale=270:-1,tile=...`) **e olhe**: os testes automáticos não pegam camada coberta por outra.
- Em cada quadro confirmar: nenhuma parede, poste, hidrante, móvel ou figurante **tampa o rosto ou o chapéu do Polo**; ele aparece inteiro quando em pé (pernas e tênis tocando o chão, com sombra de contato) e na escala certa para portas, mesas e luminárias.
- **Zona livre (automática):** `TESTE=<ep> node motor3d/tools/zona_livre.js 0.4` deve sair com código 0: nenhum `TAMPADO` (cenário/adereço entre a câmera e chapéu/rosto/queixo) nem `HUD` (objeto a < 1 m da câmera cobrindo > 30% do contador ou da legenda). `ROSTO-HUD` é **só aviso informativo** (rosto dentro de uma zona de HUD): confira na folha de contato com o HUD real do episódio, sem reprovar. Rode **antes do render final**.
- **Motor Cinema v2 ligado:** o JSON do episódio tem `"cinema": { "fluidez": true, "tinta": "auto", "ambiente": "auto" }` (padrão de episódio novo; episódio já aprovado sem o bloco, como o Ep. 1 da série Agenor, **não se altera**). O HUD 2D entra com `entradaBack()` (sem aparecer de supetão) e a vinheta de close, quando houver, é a nativa (`shot.vinheta`).
- **Câmera dentro de `meta.limites`** do cenário (`x`, `y`, `z` de `motor3d/cenas/<cena>.js`, exposto como `cena.limites`): confira `cameraStart`/`cameraEnd` e as posições de órbita contra esses limites; câmera fora do volume mostra o vazio atrás da parede ou do teto. (Não há verificação automática hoje: conferir por JSON e pela folha de contato.)
- Legenda (1 a 3 palavras, branca com contorno preto grosso, terço inferior) nunca sobre o rosto; contador/título no terço superior fora do chapéu; sem texto duplicado em legenda e balão.
- Poses variadas (nada de "posição de sentido" fixa); em `reacao` de olhos arregalados o piscar fica desligado.
- Coerência emocional com a narração e continuidade de eixo/direção nos cortes.

## 4. Check técnico final
- **1080×1920, 30 FPS** (`ffprobe`), quadros = round(duração × 30).
- **Duração exata** igual à narração (diferença de no máximo 1 quadro).
- **Zero quadros pretos** (`blackdetect`) e zero trechos congelados (`freezedetect`).
- **Loudness −14 LUFS** (`ebur128`), pico ≤ −1 dBFS; voz ~22 dB acima da música; SFX em praticamente todo corte; narração sem alteração de velocidade, tom ou pausas.
- **Capa** `capa_epX.png` gerada (título e Polo no quadrado central).

## 5. Saída da auditoria
1. Liste de forma objetiva só os erros (com timestamp/shot) e os números medidos (px verdes por camada, movimento por shot, LUFS, duração).
2. Aplique as correções cirúrgicas.
3. Gere novos previews PNG apenas dos shots corrigidos e peça aprovação antes do render final (3 processos em paralelo).

## 6. Legado (Eps. 1–3, `padrao/`)
Se o episódio ainda é do motor SVG: rodar `python3 padrao/tools/testar_cidade.py`, conferir `CIDADE.layers()`, `CIDADE.kit.sentar(...)` e a regra de contorno preto só nos personagens. Também vale a varredura de verde no **MP4 decodificado**, não só nos quadros.
