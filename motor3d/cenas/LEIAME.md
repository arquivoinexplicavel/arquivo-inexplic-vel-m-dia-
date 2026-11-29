# Cidade do Polo 3D — biblioteca de cenários (`motor3d/cenas/`)

Cenário 100 % 3D (Three.js, toon) + Polo 2D oficial como card + câmera agressiva guiada por JSON. Qualquer episódio pede um cenário **por nome e horário**:

```js
import { criarCena3D } from '../cenas/index.js';
const cena = criarCena3D('cafe', 'dia');   // rua | apartamento | cafe | praca | beco   x   dia | entardecer | noite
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
| `fundo.js` | prédios com janelas e skyline na névoa (vistos pelas janelas e atrás das árvores) |
| `poca.js` | poças reflexivas de verdade (reflexo planar numa única malha; o Polo aparece refletido) |
| `rua.js` `apartamento.js` `cafe.js` `praca.js` `beco.js` | os cenários (`meta` + `construir`) |

## Os 5 cenários (v1)
- **rua** — Padaria + Livraria, poste com sombra, bancos, árvores. Migrada pixel-a-pixel do protótipo (em `noite` o render é idêntico).
- **apartamento** — sala 7×6,6×2,8 m, paredes com espessura real, piso de tábuas, tapete, sofá, abajur **funcional** (SpotLight com sombra + ponto de luz + feixe), porta, quadros, estante, janela ampla com sacada e cidade lá fora. Sol atravessa a janela e projeta o caixilho.
- **cafe** — piso xadrez vermelho/branco em 3D (ladrilhos instanciados), balcão de mármore, vitrine de pães, máquina de café, mesas/cadeiras com centro livre, 7 pendentes, vitrine para a rua (calçada, árvore, carro, prédios).
- **praca** — caminho de pedra, coreto octogonal ao fundo (cúpula, 8 colunas), bancos, 6 postes, canteiros e ~30 árvores volumétricas em ocre/coral/vinho que projetam sombra.
- **beco** — 4,8×30 m com paredes de tijolo de 12 m, escada de incêndio, tubulações, varal, ar-condicionado, latões, 4 lampiões com luz real, 8 poças reflexivas e porta de ferro com fresta de luz.

## Regras (valem para qualquer cenário novo)
1. **Zero verde**: folhagem/plantas em ocre, coral e vinho; luzes com R ≥ G; céu azul/coral/anil. `auditarVerde()` roda em runtime e `render3d.js` sai com código 3 se achar algo.
2. 1 unidade = 1 m; o Polo mede 1,75 m. Todo cenário traz `meta.palco`, `meta.chao` e `meta.limites`.
3. Tudo determinístico: sorteios só pelo `kit.R` (semente em `meta.rng`); **não use `Math.random`**. As estrelas de `iluminacao.js` sempre consomem os mesmos sorteios para a geometria não mudar com o horário.
4. Luzes artificiais sempre escaladas por `L.K` e cores de lâmpada por `L.lampada()`; no máximo ~2 luzes com `castShadow` além do sol.
5. Sem contorno preto no cenário (o traço preto é só do Polo).

## Validação
```bash
bash motor3d/tools/validar_cenas.sh [pasta_saida]     # 5 cenas x 3 horários: renderiza e varre 0 pixel verde (3 critérios)
python3 motor3d/tools/varredura_verde.py <pasta>       # e, no MP4 decodificado, guarda_verde.py / guarda_mp4.py como no LEIAME principal
```
Previews do Pacote 1: `motor3d/out/previews/` (`shots/previews/*.json` são os ângulos: contra-plongée/diagonal, nunca câmera chapada).
