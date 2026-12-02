# Arquivo Inexplicável — animações do Polo

Repositório de produção das animações verticais (TikTok/Reels/Shorts) do canal **Arquivo Inexplicável**, com o personagem **Polo**. Este arquivo é lido automaticamente por novas sessões do Claude Code: leia antes de mexer em qualquer coisa.

## Regras do usuário (sempre valem)

- **Premissa da série (aprovada pelo usuário): "Polo quer voltar pra casa."** Todo episódio deve aproximar ou afastar o Polo desse objetivo. Ao sugerir ou revisar roteiros, deixe claro o que, no episódio, o leva para perto ou para longe de casa.

- **Polo NÃO tem barba.** Careca, cabeça redonda, sobrancelhas grossas, moletom amarelo `#FFC928` com bolso canguru, calça jeans, tênis branco, luvas pretas com polegar, nota de R$ 10 no bolso (`pocketNote: true`). Desde o ep. 2 usa o chapéu fedora (`hat: 'fedora'`).
- **Sem verde** em nenhum personagem ou objeto (o usuário usa chroma key).
- Narração do usuário é a trilha mestre: não mudar velocidade, tom nem pausas. Limitador leve de pico (−1,5 dBFS) é **autorizado**.
- Legendas: texto do **roteiro do usuário** com o tempo do áudio (o reconhecimento automático erra palavras).
- Não copiar personagens ou cenas das contas de referência (@orbita.curtas, @aprendendocomvitinho); copiar só o estilo.
- Antes de mudanças grandes, **analisar, propor e perguntar** ao usuário.
- Fazer commit e push de tudo na branch de trabalho indicada pelo usuário (para continuar em outras janelas). Trabalho do `motor3d/`: branch `feat/motor-3d`. (A antiga `claude/beautiful-keller-qxgio4` vale só para o legado `padrao/`.)
- Respostas ao usuário em **português**.

## MOTOR OFICIAL DO EP. 4 EM DIANTE: `motor3d/` (decisão do usuário em 29/11/2026)

**O `motor3d/` (Three.js, cenário 100% 3D toon + Polo 2D oficial como card + câmera agressiva guiada por shots JSON) é o motor padrão do Ep. 4 em diante.** Os 10 cenários 3D do Pacote 1+2 da Cidade do Polo estão aprovados e validados (30/30 combinações com 0 pixel verde, branch `feat/motor-3d`). O `padrao/` **fica intacto, só como legado dos Eps. 1–3** (não alterar, não usar em episódio novo).

- Guias: `motor3d/LEIAME.md` (motor, shots JSON, atuação do Polo, zero verde) e **`motor3d/cenas/LEIAME.md`** (biblioteca de cenários, regras, validação).
- Uso: `import { criarCena3D } from 'motor3d/cenas/index.js'; criarCena3D(nome, timeOfDay)`. Devolve `scene`, `chao`, `palco`, `limites` (volume seguro da câmera), `exposicao`, `emissivoPolo`, `verde` (`[]` = zero verde) e `luz`.
- **15 cenários 3D:** `rua`, `apartamento`, `cafe`, `praca`, `beco`, `metro`, `hospital`, `mercado`, `escritorio`, `escola` (Pacotes 1 e 2) + `quarto`, `cozinha`, `vagao`, `terraco`, `ponte` (Pacote 3, **aprovado pelo usuário**; 45/45 combinações com 0 pixel verde; vem da branch `feat/cidade-3d-pacote-3`, merge na `feat/motor-3d` pelo usuário).
- **3 horários:** `dia`, `entardecer`, `noite` (45 combinações).
- Episódio = lista de **shots JSON** em `motor3d/shots/` (`cena`, `timeOfDay`, `cameraStart`, `cameraEnd`, `lookAt`, `pose`, `face`, `sfx`). O renderizador ainda não consome `sfx` (metadado para o script de som).
- Render: `node motor3d/tools/render3d.js <saida> <quadros> [workerIdx workerCount]`, PNG 1080×1920 a 30 fps, render final com 3 processos em paralelo, **só depois da aprovação dos previews PNG pelo usuário**.
- Regras de direção (detalhes em `/episodio-viral`): corte seco a cada 2–3 s (máx. 4 s por plano), proibido câmera parada ou zoom tímido de 3% (dolly baixo, contra-plongée, push-in, órbita 20°–30°, macro no rosto), Polo nunca estático, frame 0:00 com ação ou close + conflito, legenda de 1–3 palavras no terço inferior, SFX em quase todo corte, voz ~22 dB acima da música, −14 LUFS.
- QA (detalhes em `/revisar-episodio`): zero verde em **2 camadas** (`guarda_verde.py` nos PNGs e `guarda_mp4.py` no MP4 decodificado, em malha fechada até 0 px nos critérios A e B), check de movimento por shot, folha de contato a 1 fps, câmera dentro de `meta.limites`, 1080×1920 / 30 fps / duração = narração / sem quadros pretos / −14 LUFS / capa `capa_epX.png`.
- **Motor Cinema v2 (branch `feat/motor-cinema-v2`, opt-in; guia na seção homônima de `motor3d/LEIAME.md`).** Ligue no JSON do episódio com `"cinema": { "fluidez": true, "tinta": "auto", "ambiente": "auto" }`; sem o bloco o render é idêntico ao de antes (Ep. 1 da série Agenor: 8/8 quadros com o mesmo md5). Traz: fluidez do Polo 2D (`easeInOutCubic`/`easeOutBack`, respiração, balanço de cabeça na fala, piscar assíncrono, squash & stretch 3–5%, celular preso à mão), câmera com `shake` por quadros (`{frames:4..6}`; o antigo `{amp,decaimento}` segue valendo), `handheld` e `whip_pan` (com borrão), tintagem de luz ambiente no personagem (âmbar em interior, fria em exterior noturno e no `vagao` à noite), movimento secundário (`vapor` no `cafe`, `particulas`, `tunel` no `vagao`), `vinheta` nativa por shot e checagem de **zona livre** (`TESTE=<json> node motor3d/tools/zona_livre.js`; objeto tampando rosto ou HUD). Em episódio novo: copie `motor3d/shots/cinema_v2_teste.json` como exemplo e rode a zona livre antes do render. A zero-verde continua sendo medida por `varredura_verde.py` (a `guarda_verde.py` só ajusta pixels).
- **Visual v3 (branch `feat/motor-visual-v3`; **APROVADO pelo usuário como padrão definitivo do canal** para episódios novos, com previews Antes × Depois em `motor3d/previews_visual_v3/`; guia na seção homônima de `motor3d/LEIAME.md`; `/episodio-viral` e `/revisar-episodio` já o ligam por padrão).** Liga com `"cinema": { ..., "visual": "v3" }` (ou `VISUAL=v3`/`?visual=v3`; `VISUAL=off` força o v2 no mesmo JSON). Sem a flag o render é idêntico ao v2 (Ep. 1: 8/8 md5). Traz: ACES filmic + sRGB (exposição calibrada), sombras reais (sol, lua e até 2 spots), materiais PBR procedurais com cache (`motor3d/materiais_pbr.js`: asfalto/calçada molhados à noite, madeira, tijolo, reboco, mármore, metal, vidro), `FogExp2` por cena/horário, IBL (PMREM), glow nas lâmpadas e o Polo integrado (sombra no chão alinhada à luz dominante, sombra recebida por oclusão do sol, tintagem do Cinema v2; o Polo **não** passa pelo ACES, usa um Neutral próprio para manter o 2D e o `#FFC928`). Afinação em `motor3d/visual_v3.js` (`HORA`/`CENA`; `V3P='{...}'` para testar sem editar). **Atenção:** a varredura no MP4 decodificado continua obrigatória e, em v3, o `guarda_mp4.py` roda com `escurece=1` (`python3 motor3d/tools/guarda_mp4.py <decodificado> <frames_guard> 3 1`): sem isso a malha não fecha (ruído de croma do x264 em quase-preto); validado em 720 quadros (varredura ampla) e num MP4 de 180 quadros, 0 px. Custo de render ≈ 2× o v2 (3 processos em paralelo). O `PCFSoftShadowMap` não existe no three r187 (usa-se `PCFShadowMap`, que já é o suave).
- **Rig 2 (branch `feat/person-fluidez`, opt-in, em validação do usuário; guia na seção "Rig 2" de `motor3d/LEIAME.md`).** Articulação real do Polo 2D sem mudar o design: `"cinema": { ..., "articulacao": true }` liga pé que pisa (IK de joelho), braço oposto com cotovelo, inclinação ∝ velocidade, gestos por IK (`gestoL/gestoR`) e reações de corpo inteiro (`pose.eventos`: susto, raiva, alegria, tristeza com `easeOutBack` e troca de expressão no quadro exato). O código novo vive em `motor3d/src/rig2.js` e `articulacao.js`; `padrao/web/characters2.js` **continua intacto** (o `person()` sem `rig2` devolve o mesmo SVG; sem a flag o render é idêntico: 9/9 md5). Clipe de teste: `TESTE=person_fluidez_teste`; QA: `node motor3d/tools/testar_rig2.js`.
- **Micro-cenários (padrão leve; detalhes e checklist na seção "Micro-cenários" de `motor3d/LEIAME.md`).** Lugar que não está nos 15 cenários e aparece em só 1–2 ângulos de UM shot: **não construa um cenário completo nos 3 horários**. Crie `motor3d/cenas/micro_<nome>.js` (`meta.micro = true`, `sala()` + `kit` + `T(cor,{pbr:'...'})` + 1 luz com sombra, ≲ 150 meshes), registre em `cenas/index.js` e use `"cena": "micro_<nome>"` no shot. Os 3 horários, ACES, névoa, IBL e glow vêm do v3 de graça; modelo testado: `motor3d/cenas/micro_balcao.js`. Só promova a cenário oficial se o lugar voltar em ≥ 3 episódios.
- Lacunas conhecidas do `motor3d/`: selo e placar ainda usam as ferramentas do `padrao/`; legendas, contador e pergunta final foram feitos no Ep. 4 como camada 2D (a vinheta agora também existe nativa no Cinema v2) do episódio (`ep4/web/overlay.js` + `ep4/tools/compor.js`) e o som reaproveita `sfx.py`/`duck_music.py`/`mix.sh` adaptados em `ep4/`; não há verificação automática de `meta.limites` (a zona livre do Cinema v2 cobre rosto/HUD, não os limites).

## PADRÃO LEGADO DOS EPS. 1–3 (`padrao/`, aprovado em 22/11/2026)

**A animação do ep. 2 v4 foi o padrão do canal até o Ep. 3.** Vale só para manter ou refazer os Eps. 1–3; para o Ep. 4 em diante use o `motor3d/` acima. Episódio legado parte de `padrao/` (motor, cidade v3, Polo oficial, scripts de som, render e codificação). Detalhes: `padrao/LEIAME.md`. Para começar um episódio legado:

```bash
bash padrao/novo_episodio.sh N nome_curto caminho/narracao.wav
```

## CIDADE DO POLO 2.5D (legado, `padrao/`; decisão de 29/11/2026)

A Cidade do Polo agora tem a versão 3D oficial em `motor3d/cenas/` (ver seção acima). Esta é a biblioteca 2.5D legada, em `padrao/web/cidade/` (guia: `padrao/web/cidade/LEIAME.md`). Substituiu a cidade v3 no ep. 3; o ep. 2 **não** é re-renderizado. Regras: **sem contorno preto grosso nos cenários** (contorno = cor 15% mais escura; o traço preto é só do Polo), 3 camadas de paralaxe (20/60/100%), `timeOfDay` `'dia' | 'entardecer' | 'noite'` (noite azul-escuro + luz quente de poste/janela/abajur, nunca overlay cinza), sombra de contato em tudo que toca o chão e **zero verde** (folhagem ocre/coral/vinho). Locais v1: `rua`, `praca`, `cafe`, `apartamento`, `beco`. Locais v2 (branch `feat/cidade-v2`): `hospital`, `escola`, `metro`, `escritorio`, `mercado`. Previews em `padrao/previews_cidade/`. Testes: `python3 padrao/tools/testar_cidade.py` (0 pixel verde, determinismo, paralaxe ±500 px, compatibilidade com `CIDADE.layers()`); rode antes de qualquer commit na cidade e **olhe os previews** (os testes não pegam camada coberta por outra).

## Estado atual

| Episódio | Pasta | Status |
|---|---|---|
| 1 — "Já volto" | `video/` (motor em `video/web9/`) | v5 entregue (`video/out/ja_volto_v5_tiktok*.mp4`). **Usa o Polo antigo** (moletom `#F2C230`, sapato preto, sem jeans). Re-renderizar se quiser a série uniforme. |
| 2 — "Quem devolve a nota vira o cobrador" (parte 2) | `ep2/` | v4: cidade v3 (ruas em 5 camadas, rua em perspectiva, drone), Polo sem barba, placar de notas (HUD em `shots.js`), música com ducking, "whoosh" nos cortes e capa centralizada (`ep2/out/cobrador_ep2_tiktok*.mp4`). |
| 3 | — | O usuário vai decidir pelos comentários (COBRA ou AVISA). |
| 4 — "Os Últimos 10 Minutos" | `ep4/` + `motor3d/shots/ep4.json` (branch `feat/ep4-ultimos-10-minutos`) | Estreia do `motor3d/`: 28 shots, MP4 finais e capa entregues. Guia: `ep4/LEIAME.md`. |
| Série "O Aluguel do Seu Agenor" — Ep. 1 "R$ 17 e 4 Dias pro Despejo" | `ep5_agenor_ep1/` + `motor3d/shots/serie_ep1.json` | MP4 finais e capa entregues (`ep5_agenor_ep1/out/`). Guia: `ep5_agenor_ep1/LEIAME.md`. Novo recorrente: Seu Agenor (`motor3d/src/personagens.js`). |
| 5 em diante | `motor3d/` | Motor 3D oficial, 15 cenários x 3 horários (45 combinações validadas). Usar `/episodio-viral` e `/revisar-episodio`; copiar a estrutura de `ep4/` (overlay, áudio, QA). |
| Piloto da cidade v3 | `pilot/` (kit em `video/web9/city2.js`, **aprovado e aplicado no ep. 2**) | Cena-piloto entregue (`pilot/out/piloto_cidade.mp4`): descida de drone, rua da padaria em 5 camadas, rua em perspectiva com quarteirões, carros, fios e pedestres, de dia e de noite. Estilo de cidade escolhido pelo usuário: **misto** (casas e lojas baixas na rua, prédios de 5 a 10 andares atrás). O usuário pediu **ajustes antes de aplicar**; aguardando quais. |

**Estratégia:** `claude/estrategia-viral.md` tem a análise do vídeo "8 etapas pra viralizar" e um **checklist obrigatório** para todo episódio (roteiro e produção). Os pontos principais: gancho sem explicação, placar ou contador, voto só se mudar a história (e mostrar o resultado no episódio seguinte), música a −20 dB da voz subindo nas pausas (`ep2/duck_music.py`), "whoosh" nos cortes e capa com título e Polo no quadrado central.

**Ep. 3:** precisa mostrar o resultado do voto COBRA ou AVISA da parte 2.

## Ficha de personagens (reutilizável)

`claude/personagens-code.md`: cores, proporções e SVGs (frente, lado, costas, 3 expressões) de 16 personagens + 11 objetos, mais o código (`claude/personagens/codigo/`). Para gerar de novo: `node video/tools/export_fichas.js`.

## Como fazer um episódio (receita legada `padrao/`, Eps. 1–3)

> Para o Ep. 4 em diante siga a seção **MOTOR OFICIAL** e a skill `/episodio-viral`. Os passos de áudio, legendas, codificação e capa abaixo continuam sendo o caminho até o `motor3d/` ter pipeline próprio.

1. Criar `epN/` com `bash padrao/novo_episodio.sh N nome_curto narracao.wav`. Isso copia `padrao/web/` e os scripts (`render_all.sh`, `encode.sh`, `mix.sh`, `sfx.py`, `music.py`, `duck_music.py`) e preenche `ep.conf` com a duração e os quadros.
2. Áudio: copiar a narração para `epN/input/voiceover_original.wav` (somente leitura). Medir com `ffprobe` e `ebur128`. Quadros = round(duração × 30).
3. Transcrição: faster-whisper `small` (pt) com `word_timestamps`. Passar o áudio como array numpy (o PyAV instalado quebra com caminho de arquivo). Se o começo não sair, transcrever os primeiros segundos à parte.
4. Legendas: salvar o roteiro do usuário em `epN/work/transcript.txt` e rodar `python3 video/tools/align_captions.py epN/work/words.json epN/work/transcript.txt epN/web/words.js`.
5. Cenas: escrever `epN/web/shots.js` (lista `SHOTS` com `t0` e `draw(t, T)`). Um corte a cada 2–3 s, gancho no primeiro segundo e final que emenda no começo (loop).
6. Prévia: renderizar um quadro por cena com `WEBDIR=../epN/web VW=1080 VH=1920 node video/tools/render9.js epN/work/preview <quadros>` e montar uma folha de prévias. Conferir enquadramento, mãos e objetos.
7. Som: editar a seção CUES do `epN/sfx.py` (biblioteca de efeitos, com "whoosh" automático em cada corte lido do `shots.js`) e rodar `python3 epN/sfx.py`, depois `python3 epN/music.py`, depois `bash epN/mix.sh`. O `mix.sh` aplica o limitador na voz, roda o `duck_music.py` (trilha 20 dB abaixo da voz, subindo nas pausas) e gera as mixagens com e sem música a −14 LUFS, com pico de no máximo −1 dBFS.
8. Render 4K: `epN/render_all.sh`, com 4 processos, JPEG e `NOBLUR=1`. No fim ele roda duas etapas. `video/tools/verify_frames.py` compara cada quadro 4K com uma referência 1x e refaz os quadros em branco ou com elementos faltando; isso é necessário porque cenas pesadas fazem o Chromium falhar de vez em quando. Depois, `video/tools/post_blur.py` aplica o desfoque das transições nas imagens e recoloca nítida a camada de legendas, selo e placar, renderizada à parte com `LAYER=overlay`. Não use filtros SVG pesados nem `mix-blend-mode` em objetos repetidos. Codificação: `epN/encode.sh` (TikTok em duas passadas a 3,2 Mbps, versão sem música e versão HQ em `epN/renders/`).
9. Verificação: duração = narração, quadros, sem quadros pretos (`blackdetect`) nem trechos congelados (`freezedetect`), loudness. Revisar o vídeo inteiro a 1 quadro por segundo.
10. Capa: `epN/web/cover.html` → `epN/out/capa_epN.png`.

## Mapa do motor legado (`padrao/web/` = `ep2/web/`, igual a `video/web9/` + cidade)

- `lib.js`: easing, `kf`, `mix`, `rng`, câmera `layerT` (camadas com parallax).
- `characters2.js`: `person(id, opções)`, com vista de frente, `side: true`, `back: true`, **sentado** (`sit: 1`, `sitH`; só de frente, ver `padrao/web/cidade/LEIAME.md`), expressões, mãos (`fist`, `open`, `point`), `hat`, `pale`, `tears` e `fade`. Também `CAST2` (elenco), objetos (`wallet`, `noteNamed`, `suitcase`, `dog`, `fedoraProp`), `povHands` e `steeringWheel`.
- `characters.js`: `face9` (rosto do Polo) e `emote()` (símbolos de emoção). `characters_v1.js`: `note10()` e `bread()`.
- `environments.js`: casas, padaria, ônibus (`door`, `emptySeat`), torre do relógio, céu, ruas.
- `city.js`: `cityRow`, `cityBack`, `perspStreet` + `onStreet`, `cityAerial`, `lampLight`.
- `scenes.js`: auxiliares de câmera (`focus`, `frameG`, `push`, `lerpCam`), `comic()` (onomatopeias) e cenários.
- `main.js`: compositor, legendas (com encolhimento automático), selo "POLO", textura de papel e granulação, transições com desfoque.

O motor do ep. 1 (`video/web9/`) não tem `city.js` nas cenas, mas compartilha os personagens.
