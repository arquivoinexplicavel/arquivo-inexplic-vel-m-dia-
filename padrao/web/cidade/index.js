// CIDADE DO POLO — compositor. Carregue depois de lib.js e antes de shots.js:
//   lighting.js, kit.js, rua.js, praca.js, cafe.js, apartamento.js, beco.js, index.js
//
// Cada local expõe 3 camadas (todas devolvem texto SVG em px de tela 1080×1920):
//   renderBackground(ctx, camX)  paralaxe 20%  — céu, horizonte, vista distante
//   renderMidground(ctx, camX)   paralaxe 60%  — segunda fileira (prédios, copas, parede com janela)
//   renderForeground(ctx, camX, { actors, actorY })  paralaxe 100% — plano de ação: chão, fachada, móveis.
//        `actors` (SVG do Polo etc.) entra na ordem de profundidade certa: o que está ATRÁS dele (y menor) é
//        desenhado antes e o que está NA FRENTE (sofá, planta, cadeira, poste) depois. Assim ele nunca “vaza” pelo móvel.
//   ctx = { timeOfDay: 'dia' | 'entardecer' | 'noite', t: segundos }   camX = deslocamento da câmera em px.
//
// Uso direto:        CIDADE.render('cafe', { timeOfDay: 'dia', t }, camX, { actors: person('polo', …), actorY: 1500 })
// Uso no motor (shots.js): layers: CIDADE.layers('rua', { timeOfDay: 'noite', t: T }, { actors })   // com cam = { x: camX, y: 0, z: 1 }
//   (as 3 camadas saem com d = 0.2 / 0.6 / 1.0, que é exatamente o paralaxe do layerT; por isso camX = 0 nas funções).
CIDADE.fator = (f, camX, inner) => `<g transform="translate(${f2(-camX * f)} 0)">${inner}</g>`;

// registro dos locais: v1 (rua, praca, cafe, apartamento, beco) + v2 (hospital, escola, metro, escritorio, mercado)
CIDADE.LOCAIS = ['rua', 'praca', 'cafe', 'apartamento', 'beco', 'hospital', 'escola', 'metro', 'escritorio', 'mercado'].filter(l => CIDADE[l]);

CIDADE.render = function (local, ctx, camX = 0, o = {}) {
  const m = CIDADE[local];
  if (!m) throw new Error('local desconhecido: ' + local + ' (' + CIDADE.LOCAIS.join(', ') + ')');
  return m.renderBackground(ctx, camX) + m.renderMidground(ctx, camX) + m.renderForeground(ctx, camX, o);
};

CIDADE.layers = function (local, ctx, o = {}) {
  const m = CIDADE[local];
  return [
    { d: CIDADE.PARALAXE.fundo, svg: m.renderBackground(ctx, 0) },
    { d: CIDADE.PARALAXE.meio, svg: m.renderMidground(ctx, 0) },
    { d: CIDADE.PARALAXE.acao, svg: m.renderForeground(ctx, 0, o) },
  ];
};

// escala do Polo (s do person()) para ter 1,75 m na profundidade y do local
CIDADE.poloEscala = (local, y) => CIDADE[local].P.poloS(y == null ? CIDADE[local].vista.actorY : y);
