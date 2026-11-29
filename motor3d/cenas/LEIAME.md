# Cidade do Polo 3D — biblioteca de cenários (`motor3d/cenas/`)

Cenário 100 % 3D (Three.js, toon) + Polo 2D oficial como card + câmera agressiva guiada por JSON. Qualquer episódio pede um cenário **por nome e horário**:

```js
import { criarCena3D } from '../cenas/index.js';
const cena = criarCena3D('cafe', 'dia');   // rua | apartamento | cafe | praca | beco | metro | hospital | mercado | escritorio | escola   x   dia | entardecer | noite
// cena.scene, cena.chao (altura do piso), cena.palco {x,z} (onde o Polo fica por padrão), cena.limites (volume seguro da câmera),
// cena.exposicao, cena.emissivoPolo, cena.verde ([] = zero verde), cena.luz (K de luzes acesas, sol, janelas...)
```

## No shot JSON (`motor3d/shots/*.json`)
```json
{ "cena": "cafe", "timeOfDay": "dia", "fps": 30, "duracao": 6,
  "shots": [ { "t0": 0, "t1": 2, "cameraStart": {...}, "cameraEnd": {...}, "lookAt": {...}, "pose": {"tipo":"heroi"}, "face": {...},
               "cena": "beco", "timeOfDay": "noite" } ] }
```
- `cena`/`timeOfDay` no topo valem para o JSON todo; dentro de um shot, **trocam de local no corte** (campos opcionais).
- `pose.x` / `pose.z` omitidos = `cena.palco`. Câmera, pose e face são os mesmos campos do teste RickClips (`motor3d/LEIAME.md`).
- Para testar: `TESTE=previews/cafe HORA=noite node motor3d/tools/render3d.js out 27` (`CENA=`/`HORA=` trocam o do JSON; `?cena=&hora=` na URL também).

## Arquivos
| Arquivo | Papel |
|---|---|
| `index.js` | `criarCena3D(nome, hora)`, `CENAS`, `HORAS`; roda `auditarVerde()` e devolve `cena.verde` |
| `iluminacao.js` | presets `dia` / `entardecer` / `noite`: céu em gradiente + nuvens toon + sol/lua + hemisfério + névoa + exposição + `K` (quanto as luzes artificiais estão acesas). `noite` = a hora azul aprovada do protótipo |
| `kit.js` | helpers (caixa, plano, cilindro, esfera, caixa arredondada, tubo, toro, halo, feixe de luz, planta) + `auditarVerde` |
| `sala.js` | casca de sala retangular com vãos (janela/porta): paredes de espessura real fatiadas em volta dos vãos, teto e laje (o sol entra pelo vão e projeta sombra real) |
| `fundo.js` | prédios com janelas e skyline na névoa (vistos pelas janelas e atrás das árvores) |
| `poca.js` | poças reflexivas de verdade (reflexo planar numa única malha; o Polo aparece refletido) |
| `rua.js` `apartamento.js` `cafe.js` `praca.js` `beco.js` (Pacote 1) · `metro.js` `hospital.js` `mercado.js` `escritorio.js` `escola.js` (Pacote 2) | os 10 cenários (`meta` + `construir`) |

## Os 10 cenários (v1 completa)
### Pacote 1
- **rua** — Padaria + Livraria, poste com sombra, bancos, árvores. Migrada pixel-a-pixel do protótipo (em `noite` o render é idêntico).
- **apartamento** — sala 7×6,6×2,8 m, paredes com espessura real, piso de tábuas, tapete, sofá, abajur **funcional** (SpotLight com sombra + ponto de luz + feixe), porta, quadros, estante, janela ampla com sacada e cidade lá fora. Sol atravessa a janela e projeta o caixilho.
- **cafe** — piso xadrez vermelho/branco em 3D (ladrilhos instanciados), balcão de mármore, vitrine de pães, máquina de café, mesas/cadeiras com centro livre, 7 pendentes, vitrine para a rua (calçada, árvore, carro, prédios).
- **praca** — caminho de pedra, coreto octogonal ao fundo (cúpula, 8 colunas), bancos, 6 postes, canteiros e ~30 árvores volumétricas em ocre/coral/vinho que projetam sombra.
- **beco** — 4,8×30 m com paredes de tijolo de 12 m, escada de incêndio, tubulações, varal, ar-condicionado, latões, 4 lampiões com luz real, 8 poças reflexivas e porta de ferro com fresta de luz.

### Pacote 2
- **metro** — estação elevada de 70 m: plataforma sob marquise, faixa amarela de segurança em relevo (tira + ~3.800 pinos táteis instanciados), colunas azulejadas, banco, máquina de venda, placas de direção iluminadas, 2 vias com dormentes/brita, parede de azulejo do lado oposto e, ao fundo, a boca do túnel com o farol do trem (SpotLight + halo + feixe). Marquise cobre só a plataforma: o sol entra pelo lado dos trilhos.
- **hospital** — quarto 5,6×6,6 m: cama hospitalar com grades, soro com bolsa/bomba/equipo, monitor cardíaco com traçado **âmbar** e números **vermelhos**, cortina azul-clara em trilho, criado-mudo, cadeira de acompanhante, cadeira de rodas, porta com visor e janela ampla com a cidade.
- **mercado** — 12×14 m, corredor central de 3 m (sem túnel): 4 gôndolas de 5 prateleiras + prateleiras de parede com ~milhares de produtos instanciados (6 formas × paleta sem verde), 6 geladeiras iluminadas ao fundo, frente de caixa (3 esteiras), bancas de frutas, carrinhos, placas de setor no teto e janelas altas com faixas de sol.
- **escritorio** — sala de investigação: mesa de madeira com gavetas, luminária articulada funcional (SpotLight com sombra + feixe), cadeira giratória, quadro de cortiça com notas, fotos e fios vermelhos, arquivo metálico, estante, cabideiro com sobretudo e chapéu, globo, e janela com persiana (lâminas reais que riscam o piso de sombra).
- **escola** — sala 9,2×8,8 m: quadro-negro azul-marinho com giz, 16 carteiras com cadeiras coloridas, mesa do professor, relógio, faixa do alfabeto, mural de desenhos, estante baixa, bandeirinhas e 3 janelas laterais com sol riscando as carteiras.

## Lições de verde (pegas pela varredura ampla)
- **Cor de prédio x vidro**: `MeshToonMaterial.color` multiplica a textura inteira. Prédio ocre x vidro azul de dia = oliva (48,52,37). `fundo.js` tem `corNaTextura` (a cor vai para a parede da textura e o material fica branco); `rua` e `praca` usam em `dia`; os cenários do Pacote 2 usam sempre.
- **Antialiasing amarelo x azul**: 1 px de borda entre amarelo/ocre e azul vira cinza-oliva. Por isso: o azul do céu `dia` é ultramarino (G−R ≤ 54), o Metrô fecha a ponta da estação (a tira amarela não encosta no céu) e no Mercado cada prateleira usa só um grupo de cor (quente OU frio), nunca amarelo ao lado de azul.
- No encode final continue rodando `guarda_verde.py` e `guarda_mp4.py` (o 4:2:0 do H.264 gera novos casos).

## Regras (valem para qualquer cenário novo)
1. **Zero verde**: folhagem/plantas em ocre, coral e vinho; luzes com R ≥ G; céu azul/coral/anil. `auditarVerde()` roda em runtime e `render3d.js` sai com código 3 se achar algo.
2. 1 unidade = 1 m; o Polo mede 1,75 m. Todo cenário traz `meta.palco`, `meta.chao` e `meta.limites`.
3. Tudo determinístico: sorteios só pelo `kit.R` (semente em `meta.rng`); **não use `Math.random`**. As estrelas de `iluminacao.js` sempre consomem os mesmos sorteios para a geometria não mudar com o horário.
4. Luzes artificiais sempre escaladas por `L.K` e cores de lâmpada por `L.lampada()`; no máximo ~2 luzes com `castShadow` além do sol.
5. Sem contorno preto no cenário (o traço preto é só do Polo).

## Validação
```bash
bash motor3d/tools/validar_cenas.sh [pasta_saida] [cenas...]   # por padrão os 10 locais x 3 horários = 30 combinações: renderiza e varre 0 pixel verde (3 critérios)
bash motor3d/tools/validar_amplo.sh [pasta] [cenas...]          # varredura AMPLA: 16 vistas (8 direções x 2 inclinações) por cena e horário — pega janelas, céu e fachadas que o preview não mostra
python3 motor3d/tools/varredura_verde.py <pasta>       # e, no MP4 decodificado, guarda_verde.py / guarda_mp4.py como no LEIAME principal
```
Previews dos Pacotes 1 e 2: `motor3d/out/previews/` (`shots/previews/*.json` são os ângulos: contra-plongée/diagonal, nunca câmera chapada).
