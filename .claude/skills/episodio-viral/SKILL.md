---
name: episodio-viral
description: Use ao planejar, codar ou revisar um novo episódio animado 9:16 do Polo para TikTok, Reels e Shorts, aplicando engenharia de retenção viral, ritmo de cortes e o padrão técnico da Cidade do Polo.
---

# Direção de Episódio Viral — Canal do Polo

Ao criar ou revisar qualquer episódio, aplique estas regras na ordem abaixo antes de renderizar o vídeo final.

## 1. Gancho Triplo (0:00 a 0:03)
- **Ação no frame 1:** PROIBIDO abrir com o Polo parado falando para a câmera. Comece no meio da ação (close-up do objeto/regra, zoom-in rápido ou reação expressiva).
- **Texto de conflito:** exibir um título/contador curto (3 a 5 palavras) no terço superior (sem encostar no chapéu ou rosto do Polo) que complemente — sem repetir literalmente — a legenda falada.
- **Corte de ar morto:** zero pausas longas ou silêncios nos primeiros 15 segundos.

## 2. Retenção e Quebra de Padrão (Pattern Interrupts)
- **Regra dos 3 segundos:** nenhum enquadramento pode ficar estático por mais de 3–4 segundos. Alterne continuamente entre plano aberto, plano médio, close-up no rosto/objeto, zoom suave ou reação facial do Polo.
- **Re-hook obrigatório:** em episódios acima de 45s, inserir uma virada visual clara (mudança de luz, corte de cenário ou close dramático) entre 20s e 30s.
- **Âncora visual de progresso:** sempre que a história tiver contagem, regra ou etapas, manter um indicador visual limpo em tela (nunca sobre rostos).
- **Final sem aviso de encerramento:** entregar o payoff nos últimos 5–10 segundos sem baixar a energia cedo demais. Fechar com o Polo em plano do peito pra cima, expressão calma/reflexiva e pergunta curta no topo para gerar comentários.

## 3. Motor Visual e Fluidez (Padrão do Repositório)
- **Cenários:** importar exclusivamente do kit da cidade em `padrao/web/city.js` e `padrao/web/city2.js` (`cityRow`, `cityBack`, `perspStreet` + `onStreet`, `cityAerial`, `street3D`, `sideStreet`, `lampLight`), sem redesenhar fundos do zero. Para personagem sentado em sofá, banco ou cadeira, usar `bench()` (`padrao/web/environments.js`) e conferir a ordem das camadas para o móvel não cobrir o personagem.
- **Separação de estilo:** personagens mantêm contorno preto (`INK`); cenários e props NÃO usam contorno preto grosso.
- **Chroma key (CRÍTICO):** ZERO pixel verde em qualquer cena, objeto, ícone ou texto.
- **Fluidez:** zero interpolação linear (usar `E.inOut` em câmera/caminhada e `E.back` em pop-ups/balões, de `padrao/web/lib.js`). Todo personagem deve ter *idle* contínuo (respiração, piscar natural com `autoBlink` e micro-gestos ao falar) e sombra de contato no chão.
- **Legendas:** fonte branca com contorno preto espesso, fixas no terço inferior (acima da área de botões do TikTok), em blocos de 2–3 palavras nas falas emocionais. Proibido sobrepor rostos ou duplicar balões.

## 4. Fluxo de Entrega (Economia de Cota)
1. Antes de rodar o render completo (30 FPS), gerar previews PNG dos momentos críticos: **0:00 (gancho)**, **re-hook (meio)**, **clímax** e **frame final do Polo**.
2. Rodar a verificação automática de **0 pixel verde** e checar camadas/z-index (zero clipping de móveis, braços ou textos sobre rostos).
3. Só iniciar o render final após aprovação dos previews.
