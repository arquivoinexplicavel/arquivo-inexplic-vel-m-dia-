---
name: episodio-viral
description: Use ao planejar, codar ou revisar um novo episódio animado 9:16 do Polo (Ep. 4 em diante) para TikTok, Reels e Shorts, aplicando engenharia de retenção viral, ritmo de cortes e o motor 3D oficial (motor3d/, padrão RickClips3000) com a Cidade do Polo 3D.
---

# Direção de Episódio Viral — Canal do Polo (motor 3D, Ep. 4 em diante)

Ao criar ou revisar qualquer episódio, aplique estas regras na ordem abaixo antes de renderizar o vídeo final.

> **Motor oficial do Ep. 4 em diante: `motor3d/`.** O `padrao/` (SVG 2.5D, `CIDADE.layers`) fica **intacto, só como legado dos Eps. 1–3**: não use para episódio novo e não o altere. O ep. 2 e os anteriores não são re-renderizados.
> Guias: `motor3d/LEIAME.md` (motor, shots, Polo 2D no mundo 3D) e `motor3d/cenas/LEIAME.md` (biblioteca de cenários, regras de verde, validação).

## 0. Premissa da série
"Polo quer voltar pra casa." Todo episódio aproxima ou afasta o Polo desse objetivo; diga isso explicitamente ao propor ou revisar o roteiro.

## 1. Gancho e Retenção (meta: 75%–80%+ em "continuaram assistindo")
- **Frame 0:00 já é ação:** abrir direto com ação visual **ou** close expressivo no rosto do Polo + conflito imediato. PROIBIDO abertura lenta/expositiva ("Nesta cidade...") e Polo parado falando para a câmera.
- **Texto de conflito:** título/contador curto (3 a 5 palavras) no terço superior, sem encostar no chapéu ou rosto, complementando (sem repetir) a legenda falada.
- **Zero ar morto** nos primeiros 15 s.
- **Temas universais:** priorize mãe, pai, avô, amor, amizade, tempo/dinheiro, sempre com **âncora visual** (contador ou objeto em tela, nunca sobre rostos).
- **Re-hook:** em episódios acima de 45 s, uma virada clara (mudança de luz/`timeOfDay`, troca de cenário ou macro dramático) entre 20 s e 30 s.
- **Final:** payoff nos últimos 5–10 s sem baixar a energia; Polo do peito pra cima, calmo/reflexivo, e uma pergunta curta que provoque comentários.

## 2. Motor 3D e cenários (`motor3d/`)
- Cenário **sempre** por `criarCena3D(nome, timeOfDay)` de `motor3d/cenas/index.js`. Não redesenhe fundos do zero.
- **15 cenários:** `rua`, `apartamento`, `cafe`, `praca`, `beco`, `metro`, `hospital`, `mercado`, `escritorio`, `escola`, `quarto`, `cozinha`, `vagao`, `terraco`, `ponte` (os 5 últimos = Pacote 3).
- **3 horários:** `dia`, `entardecer`, `noite` (45 combinações validadas, 0 pixel verde). Use a luz como linguagem: mudar o horário no re-hook é um corte barato e forte.
- Cenário e props **sem contorno preto**; só o Polo 2D tem traço preto. Zero `Math.random` (use o `kit.R` com semente). Chroma key: **zero verde** em qualquer objeto, luz, texto ou ícone.
- O Polo é o oficial (`person('polo')`, sem barba, fedora, moletom `#FFC928`), gerado pelo `padrao/web/characters2.js` e usado como card no mundo 3D. 1 unidade = 1 m; o Polo mede 1,75 m.

## 3. Roteiro em shots JSON (`motor3d/shots/<episodio>.json`)
Todo episódio é uma lista de shots; o JSON manda em tudo. Topo: `cena`, `timeOfDay`, `fps: 30`, `duracao` (= duração exata da narração). Cada shot:

| Campo | O que é |
|---|---|
| `t0` / `t1` | início e fim em segundos |
| `cena` / `timeOfDay` | (opcional) troca de local/horário **no corte**; sem eles vale o do topo |
| `cameraStart` / `cameraEnd` | `{pos:[x,y,z]}` absoluto **ou** `{orbita:{az,dist,y}}` ao redor do `lookAt`; mais `fov` e `roll` |
| `lookAt` | `{start, end}` ou `segue:"polo"` |
| `pose` | `tipo`: `andar` (side), `heroi` (de frente, inclina, gesticula, fala), `reacao` (macro); `x`/`z` omitidos = `cena.palco` |
| `face` | expressão, boca, olhos (ver `src/atuacao.js`) |
| `sfx` | efeito(s) do corte, por exemplo `whoosh`, `passos`, `impacto`, `ambiente` |
| `ease`, `shake` | `lin/in/out/inOut`; tranco que decai no corte |

Estado atual: o renderizador (`src/camshots.js`, `src/atuacao.js`) **ainda não lê o `sfx`**: ele é metadado para o script de som (item 6). Escreva o campo mesmo assim e mantenha-o em sincronia com os cortes.

## 4. Ritmo e câmera 3D agressiva
- **Corte seco a cada 2 a 3 s**; nunca mais de 4 s no mesmo plano.
- **PROIBIDO** câmera parada ou zoom tímido (~3%). Todo shot tem movimento 3D visível, escolhido entre: dolly baixo, contra-plongée diagonal, push-in firme, órbita de 20°–30°, ou macro fechado no rosto (overlay de rosto a 7 px/unid., alta resolução).
- **Continuidade nos cortes:** a saída do shot A e a entrada do B seguem o mesmo eixo, direção e velocidade (A empurra para a direita, B entra vindo da direita; A faz push-in, B entra em push-in). Nunca parar o movimento antes do corte. O whoosh reforça.
- Câmera sempre **dentro de `cena.limites`** (volume seguro do cenário); se precisar sair, mude de cenário em vez de atravessar parede.
- Câmera que passa por poste, hidrante, móvel ou figurante nunca pode tampar rosto/chapéu do Polo.
- Easing sempre (`inOut`, `out`); nada de interpolação linear em câmera.

## 5. Atuação do Polo 2D
- **Nunca** deixar o Polo estático em "posição de sentido". Alterne poses: `andar`, `heroi` (gesticulando), inclinado (pitch do `heroi`), `reacao` (macro com gota de suor), boca animada falando.
- **Desligar o piscar em reação de olhos arregalados** (`blink: 0` e `t` fora das janelas do piscar automático, como já faz `reacao`).
- Coerência emocional: olhos e sobrancelhas batem com a narração; final sempre calmo/reflexivo.

## 6. Legendas e áudio
- **Legenda curta: 1 a 3 palavras por vez**, branca com contorno preto grosso, no **terço inferior** (acima da área de botões do TikTok), sempre como camada por cima (sem faixa reservada) e **nunca sobre o rosto**. Texto do **roteiro do usuário** com o tempo do áudio (reconhecimento automático erra palavras). Uma palavra de clímax por trecho pode ganhar destaque.
- **SFX em praticamente todo corte:** whoosh, passos, impacto, ambiente.
- **Narração do usuário é a trilha mestre:** não mudar velocidade, tom nem pausas (limitador leve de pico a −1,5 dBFS é autorizado).
- **Voz ~22 dB acima da música** (use `duck_music.py` com BASE ≈ −18,5; o padrão `−16,5` dá ~20 dB) e **loudness final −14 LUFS**, pico ≤ −1 dBFS.
- Enquanto o `motor3d/` não tiver pipeline próprio de som/legenda/capa, use os scripts de `padrao/` (`sfx.py`, `music.py`, `duck_music.py`, `mix.sh`, `encode.sh`, `tools/align_captions.py` em `video/tools/`) sobre a lista de cortes do shots JSON. Isso é uma lacuna conhecida: legenda, selo e placar ainda não foram portados para o `motor3d/`.

## 7. Fluxo de entrega (economia de cota, com aprovação)
1. Escrever o shots JSON e o roteiro; dizer o que aproxima/afasta o Polo de casa.
2. Gerar **previews PNG 1080×1920** dos momentos-chave: **0:00 (gancho)**, **re-hook**, **clímax** e **frame final**. Ex.: `TESTE=<ep> W=1080 node motor3d/tools/render3d.js <saida> <quadros>`.
3. Rodar `bash motor3d/tools/validar_cenas.sh` nos cenários usados (e `validar_amplo.sh` se a câmera mostra janelas/céu/fachadas) e `python3 motor3d/tools/guarda_verde.py` nos PNGs.
4. **Parar e pedir aprovação do usuário** nos previews. Só depois disparar o render final **em paralelo com 3 processos** (`render3d.js <saida> <faixa> <workerIdx> 3`).
5. Encode, guarda no MP4 e checklist final: skill `/revisar-episodio`.
6. Em mudança grande de direção, analisar, propor e perguntar antes (regra do usuário).
