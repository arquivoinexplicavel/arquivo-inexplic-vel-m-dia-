# O Contador do Eu Te Amo — plano de cenas (tempos amarrados à narração)

Narração: `input/voiceover_original.wav` (somente leitura), 90,36 s → 2711 quadros a 30 fps. O roteiro de cenas enviado terminava em 1:36; a narração tem 90,36 s, então os cortes seguem as FALAS (não os minutos do roteiro).

Premissa da série ("Polo quer voltar pra casa"): **aproxima** — o episódio termina com o Polo EM CASA ("eu cheguei em casa", 54 s) e o lar sendo a Clara; o último "eu te amo" gasto em quem é lar.

| Cena | Tempo (s) | Fala | O que se vê |
|---|---|---|---|
| 1 Gancho | 0–3,5 | "Nessa cidade, todo mundo nasce com um número no pulso." | Polo levanta o pulso, cidade desfocada, "3" dourado/ciano, zoom no número |
| 2a | 3,55–7,5 | "Eu só posso dizer eu te amo três vezes…" | Polo caminha na calçada (rua em perspectiva), falando |
| 2b | 7,55–10,8 | "Toda vez que a frase sai… o número cai." | close no pulso, coração sai, "−1" flutua (o número só cai aos 26,85 s) |
| 2c | 10,85–15,5 | "Quando chega a zero, a voz trava…" | cidadão com "0" apagado, mão na garganta, balão mudo; Polo olha para trás, sério |
| 2d–e | 15,5–19,7 | "Por isso, aqui ninguém desperdiça. Mas eu não tive cuidado." | Polo atravessa a rua; para e encara a câmera, culpado |
| 3 | 19,7–28,5 | "Aos 17 anos… Meu pulso caiu pra dois." | parque ao entardecer, Polo 17 + namorada, balão de coração (22,6), ela vai embora pela perspectiva, close do pulso 3→2 (26,85), decepção |
| 4 | 28,55–36,1 | "Aos 22, gastei o segundo… Caiu pra um." | café, Polo 22 paga a conta com a nota de R$ 10, amigo vai embora no celular, pulso 2→1 (34,45), Polo sozinho |
| 5A | 36,1–42,2 | "Com medo de errar… eu travei. Anos depois, eu conheci a Clara." | sala simples, Polo esconde o "1" com a manga; Clara entra com duas canecas |
| 5B | 42,2–54,4 | "Ela ficou comigo… mas ainda não. Mas se eu precisar depois?" | sala à noite, sofá, abajur, café dividido, Polo olha escondido o "1" |
| 6 | 54,4–66,5 | "Até que uma noite… Clara, com quem você gastou os seus?" | Polo entra pela porta (nada na frente), vê a Clara olhando o pulso, close no "0" cinza, pergunta com o chapéu na mão |
| 7 | 66,5–82,6 | fala da Clara | plano médio fechado, zoom lento, luz quente, olhos marejados; closes 3→2, 2→1, 1→0 do pulso dela |
| 8 | 82,6–86,2 | "Naquela noite, o meu pulso finalmente zerou." | abraço lateral limpo; o "1" do Polo vira "0" (85,1 s) |
| 9 | 86,2–90,36 | "E você? Pra quem guardaria o seu último? Eu te amo." | Polo olha para a câmera, pulso zerado, título no topo; no fim o punho sobe (loop com o gancho) |

## Contador (HUD no canto, nunca sobre rosto)
Polo: 3 → 2 (26,85) → 1 (34,45) → 0 (85,1). Clara (closes): 3 → 2 (70,55) → 1 (73,45) → 0 (77,2).

## Decisões visuais
- Cenários em perspectiva de um ponto (`rooms.js` + `P3` da cidade v3): casca do cômodo, piso de tábuas/xadrez, tapete com trama, janelas com feixe de luz, abajur com cone, café, parque com caminho em perspectiva.
- Ordem de camadas rígida: fundo → paredes/piso → móveis traseiros → sombras → personagens → móveis da frente (`painter` ordena por profundidade). Sofá e mesa são desenhados em duas partes (fundo/frente) para o personagem sentar sem atravessar o móvel.
- Sombra de contato em TODOS os personagens e móveis.
- Sem verde nos objetos do episódio (plantas rosa/roxas, gramado dourado, ipês rosa e amarelos). Observação: as árvores da cidade v3 do padrão (rua do gancho e das cenas 2) continuam como no ep. 2.
- Legenda no terço inferior (y = 1420 px), blocos de 2–3 palavras, branca com contorno grosso; contador no canto superior direito.
- Polo mais jovem (17 e 22): mesmo rosto/cabeça/luvas; camiseta vermelha e camisa azul, sem chapéu.
- Ajustes de motor só neste episódio (`ep_contador/web/`): sobrancelhas internas corrigidas (preocupado/triste agora erguem a ponta interna), pálpebras mais abertas nos demais personagens, `glisten` (olhos marejados), `topType: 'sweater'`.
