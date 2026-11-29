# Cidade do Polo — biblioteca de cenários 2.5D (v1 + v2: 10 locais)

Fundos reutilizáveis para os episódios (a partir do ep. 3). **Substitui a cidade v3** (`city2.js`) nos episódios novos; o ep. 2 não é re-renderizado.
Previews de aprovação: `padrao/previews_cidade/`. Para gerar de novo: `node padrao/tools/export_cidade.js` (ou `--todos <pasta>` para os 5 locais × 3 horários).

## Regras visuais (decisão do usuário)

1. **Sem contorno preto grosso nos cenários.** Preenchimento limpo, gradiente suave de luz/sombra, textura sutil (grão, veios, juntas) e contorno = a própria cor 15% mais escura (`L.edge`). O traço preto fica só no Polo, para ele saltar na tela.
2. **3 camadas de paralaxe:** fundo 20%, meio 60%, ação 100% (`CIDADE.PARALAXE`).
3. **Iluminação por horário** (`lighting.js`): `'dia'`, `'entardecer'` ou `'noite'`. A noite é azul-escuro por gradação de cor (luminância → rampa azul), nunca overlay cinza/bege, com cones e poças de luz **quente** saindo de poste, janela, abajur e pendente.
4. **Sombra de contato** em todo objeto que toca o chão (`K.contact`) + sombra projetada do horário (`K.cast`): curta de dia, longa no entardecer, nenhuma à noite.
5. **Zero verde** (chroma key). Folhagem em ocre, coral e vinho (`FOLHAGEM`); gramado seco em areia/ocre; plantas com folhas coral. Verificado por varredura de matiz nos 15 renders: 0 pixel.

## API

Todo local (`CIDADE.rua | praca | cafe | apartamento | beco`) expõe, com `ctx = { timeOfDay, t }` e `camX` (deslocamento da câmera em px):

| Função | Paralaxe | Conteúdo |
|---|---|---|
| `renderBackground(ctx, camX)` | 20% | céu, astro, horizonte, vista distante |
| `renderMidground(ctx, camX)` | 60% | segunda fileira (prédios, copas, parede com buraco de janela, pendentes) |
| `renderForeground(ctx, camX, { actors, actorY, sentado })` | 100% | plano de ação: chão, fachada, móveis. `actors` (SVG do Polo) entra na ordem de profundidade: o que está atrás dele é desenhado antes, o que está na frente (poste, árvore, braços do sofá) depois, então nada “vaza”. |

Todas devolvem **texto SVG** em px de tela 1080×1920.

```js
CIDADE.render('cafe', { timeOfDay: 'dia', t }, camX, { actors: polo, actorY: 1500 });   // as 3 camadas juntas
// no motor (shots.js): cam = { x: camX, y: 0, z: 1 }; as camadas saem com d = 0.2 / 0.6 / 1.0 (igual ao layerT)
return { cam, layers: CIDADE.layers('rua', { timeOfDay: 'noite', t: T }, { actors: polo, actorY: 1190 }) };
```

`CIDADE.poloEscala(local, y)` dá o `s` do `person()` para o Polo ter **1,75 m na profundidade y** (o Polo mede 450 px a s=1). `CIDADE[local].vista` traz onde ele fica no enquadramento padrão (`actorX`, `actorY`, `pose`).

## Escala real (px por metro na altura do Polo)

| Local | Pés do Polo (y) | px/m | Polo | Referências |
|---|---|---|---|---|
| rua | 1190 | 170 | 298 px | porta 320 px (2,1 m), carro 4,2 m = 880 px |
| praça | 1500 | 190 | 332 px | caminho 3,4 m, banco 1,7 m |
| café | 1500 | 230 | 355 px | pendentes a y ≤ 545 (cabeça do Polo ≈ 1150) |
| apartamento | 1570 | 215 | 360 px | sofá 2,2 m |
| beco | 1520 | 230 | 400 px | beco de 4 m, paredes de 6,5 m |

Cada local usa um ponto de fuga (`K.persp(Hy, yRef, ppm)`): escala em y = `(y − Hy) / (yRef − Hy)`.

## Arquivos

`lighting.js` (horários, defs, céu) · `kit.js` (formas sem contorno preto, sombras, piso em perspectiva, árvore, poste, banco, carro, janela, planta) · `rua.js` · `praca.js` · `cafe.js` · `apartamento.js` · `beco.js` · `index.js` (compositor) · `preview.html` (`?local=rua&tod=dia&camX=0`).

## Polo sentado

`person('polo', { sit: 1, sitH })` (vista **frontal**; `side` e `back` ignoram `sit`): `sit` vai de 0 (em pé) a 1 (sentado) e `sitH` é a altura do assento acima do chão em unidades do Polo (a s=1; padrão 84). O tronco, os braços e a cabeça descem junto, e a coxa vem em direção à câmera com a canela vertical.
Como as pernas do Polo são curtas (quadril a 110 unidades), o móvel precisa ter assento baixo: sofá a 36% da altura, cadeira do café a 0,30 m, mesa a 0,62 m. Use `CIDADE.kit.sentar(P, x, yFeet, seatTopY)`, que calcula `s`, `sit` e `sitH` certos para um assento na tela.
Prontos: `CIDADE.apartamento.vistaSentado` (sofá, com `sentado: true`: encosto e almofada atrás, braços na frente) e `CIDADE.cafe.vistaSentado` (cadeira esquerda da mesa da direita). Cada um traz `person` (opções do `person()`) e `fg` (opções do `renderForeground`). No preview: `preview.html?local=apartamento&tod=noite&variante=sentado`.

## v2 — 5 locais novos (`feat/cidade-v2`)

`hospital`, `escola`, `metro`, `escritorio`, `mercado`: mesma API (`renderBackground/Midground/Foreground`, `CIDADE.render`, `CIDADE.layers`), mesmas regras (sem contorno preto, zero verde, noite azul com cones quentes, paralaxe 20/60/100%, determinístico). `CIDADE.LOCAIS` lista os 10.

| Local | Preview | Polo | Onde o Polo senta (`vistaSentado`) | Destaques |
|---|---|---|---|---|
| `hospital` | dia | em pé (pés y≈1500, 402 px) | — | cama de lado, suporte de soro (bolsas azul-gelo e âmbar), monitor com linha âmbar e onda coral, cortina azul-clara |
| `escola` | dia | sentado (pés y=1190, 348 px) | cadeira do professor, atrás da mesa | enquadramento frontal (nível dos olhos): parede larga, teto baixo com luminárias, quadro ardósia cinza-carvão, relógio, mapa, janela com feixes de luz, carteiras em 2 fileiras |
| `metro` | noite | sentado (pés y=1486, 400 px) | banco de estação, de costas para os trilhos | arco do túnel (interior na camada de fundo), trilhos, faixa amarela com relevo, painel LED âmbar |
| `escritorio` | noite | sentado (pés y=1402, 385 px) | cadeira de escritório, atrás da mesa | quadro de cortiça com fios vermelhos, persiana, arquivos, luminária de mesa com cone quente |
| `mercado` | entardecer | em pé (pés y≈1560, 402 px) | — | enquadramento frontal: parede de geladeiras com faixa do setor, cartazes, 2 gôndolas com silhuetas de produtos (garrafas, latas, caixas, pacotes) e placa presa a cada gôndola |

- **Pose sentada nos locais com mesa:** o Polo só senta de frente, então em `escola` e `escritorio` ele fica **atrás** da mesa (professor/detetive): a cadeira vai na camada de trás (`sentado: true`) e a mesa, na frente, esconde as pernas dele. Na `escola` as carteiras dos alunos ficam de costas para a câmera (olhando o quadro), por isso o assento do Polo é a cadeira do professor.
- **Escola e mercado usam o mesmo enquadramento frontal do Café e do Apartamento** (parede do fundo larga + piso em perspectiva, teto baixo). Uma 1ª versão com paredes/corredor em ponto de fuga deu efeito de túnel e foi descartada.
- **Placas e telas com luz própria** (placa azul do metrô, LED, monitor, geladeira, "OFERTAS DO DIA") usam cor crua (`raw`) e não recebem o tom azul da noite.
- Novas primitivas em `kit.js`: `K.parede(L, x0, y0, x1, y1, buracos, cor)` (parede com janelas) e `K.corr(Hy, yRef, ppm, HW)` (corredor em ponto de fuga; hoje só serve para cenas de corredor/túnel, nenhum local da v2 o usa).

## Testes automatizados

```bash
python3 padrao/tools/testar_cidade.py            # 0 pixel verde, determinismo, paralaxe a ±500 px (nos dois sentidos), CIDADE.layers()+layerT
python3 padrao/tools/testar_cidade.py --base <pasta de renders aprovados>   # + regressão pixel a pixel
```

Cobre os 10 locais × 3 horários. **Não substitui olhar os previews**: um retângulo liso por cima de uma camada passa em todos os testes (já aconteceu no mercado).

## Limites conhecidos

- A pose sentada só existe de frente. De lado e de costas o Polo continua em pé.
- Cada local tem um enquadramento principal. Câmera com paralaxe vale até ±500 px sem buracos (testado nos 5 locais e nos 3 horários); zoom ou rotação de câmera ainda não foram testados com esta biblioteca.
- Sem pessoas ou trânsito animado: é só cenário; carros e pedestres entram como `actors`.
- O render é determinístico (mesmo `ctx` e `camX` geram o mesmo SVG), então não pisca entre quadros.
