---
name: revisar-episodio
description: Use antes de disparar o render final (ou após gerar previews PNG) para auditar e corrigir bugs visuais, de camadas, escala, chroma key e expressões em episódios do Polo.
---

# Auditoria Cirúrgica de Episódio — Canal do Polo

Revise o código e os frames PNG de preview checando RIGOROSAMENTE os itens abaixo. Não altere roteiro, paleta aprovada ou cenários que já estão funcionando — faça apenas correções cirúrgicas.

## 1. Travas Técnicas Críticas
- **Chroma key (0 pixel verde):** rodar varredura automática garantindo zero pixel verde em todos os frames, objetos, ícones e textos.
- **Motor e determinismo:** conferir se os cenários vêm de `padrao/web/cidade/` via `CIDADE.layers()`, sem buracos de paralaxe e sem variação aleatória de nomes/elementos entre frames (usar `rng(seed)` de `lib.js`, nunca `Math.random`).
- **Sem contorno preto no cenário:** confirmar que apenas personagens usam `INK`/contorno preto; fundos e móveis seguem sem contorno grosso (contorno = a própria cor 15% mais escura). Rodar também `python3 padrao/tools/testar_cidade.py` e olhar os previews, pois os testes não pegam camada coberta por outra.

## 2. Camadas (Z-Index), Recortes e Escala
- **Zero clipping:** nenhum móvel (sofá, cadeira, mesa, muro, porta) pode atravessar ou ficar na frente de personagens que deveriam estar sentados ou em primeiro plano.
- **Corpo completo:** personagens em pé devem mostrar pernas e sapatos tocando o chão (com sombra de contato); personagens sentados devem usar `CIDADE.kit.sentar(P, x, yFeet, seatTopY)`, com a ordem das camadas conferida.
- **Escala real:** conferir proporção do Polo e figurantes em relação a portas, carros, mesas e luminárias (nada de personagem gigante nem luminária encostando na cabeça).

## 3. UI, Legendas e Textos
- **Rosto 100% livre:** nenhuma legenda, barra de áudio, contador, balão ou ícone pode encostar no rosto, olhos ou chapéu do Polo e dos demais personagens.
- **Zero duplicidade:** não repetir o mesmo texto na legenda e em balão/tela ao mesmo tempo, nem mostrar objeto na mão enquanto já existe pop-up dele na tela.
- **Legenda no terço inferior:** branca com contorno preto espesso, acima da área de botões do TikTok, em blocos de 2–3 palavras nas falas emocionais.

## 4. Expressões, Continuidade e Ritmo
- **Coerência emocional:** conferir se olhos e sobrancelhas batem com a narração em cada cena (ex.: nunca sorrir em momento triste/tenso; final do Polo sempre calmo/reflexivo, nunca arregalado).
- **Continuidade de detalhes:** balões de pensamento saindo da cabeça do personagem certo; cor de manga e tom de pele corretos em closes de mão/pulso.
- **Ritmo:** cortar tempos mortos (tela parada sem ação) e garantir que nenhum plano fique estático por mais de 3–4 segundos.

## 5. Saída da Auditoria
1. Liste de forma objetiva apenas os erros encontrados (com timestamp/cena).
2. Aplique as correções cirúrgicas.
3. Gere novos previews PNG apenas das cenas corrigidas para aprovação antes do render final.
