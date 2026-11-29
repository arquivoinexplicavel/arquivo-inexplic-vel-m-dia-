// SALA DE AULA — enquadramento frontal (nível dos olhos, como o Café e o Apartamento): parede do fundo larga com quadro ardósia (cinza-carvão, nunca verde),
// relógio, mapa e janela com feixes de luz; teto baixo e visível com luminárias; piso de tábuas; carteiras em perspectiva (de costas, voltadas ao quadro)
// e a MESA DO PROFESSOR, onde o Polo senta de frente para a turma (a pose sentada só existe de frente): cadeira ATRÁS dele, mesa NA FRENTE.
CIDADE.escola = (function () {
  const K = CIDADE.kit, P = K.persp(-800, 1500, 230);
  const X0 = -900, X1 = 2000, WALL = 1000, TETO = 210, WIN = { x: 846, y: 250, w: 200, h: 520 };
  const MESA = { x: 540, y: 1200 }, CAD = { x: 540, y: 1192 }, SEAT = 0.30, MESA_H = 0.6;
  const vista = { actorX: 540, actorY: 1500, pose: { expr: 'neutral' } };

  function renderBackground(ctx, camX = 0) {            // o pátio visto pela janela (paralaxe 20%)
    const L = CIDADE.light(ctx), r = rng(103);
    let s = CIDADE.defs(L);
    s += CIDADE.ceu(L, X0, 0, X1, 1000, { astroX: 940, astroY: L.dusk ? 700 : 300 });
    s += CIDADE.nuvens(L, ctx.t || 0, X0, X1, [330, 470], { seed: 14 });
    const PAL = ['#f2d27a', '#e8a8b8', '#a8d4e8', '#e8c9a0', '#d8c4e8'];
    let x = 800;
    while (x < 1120) { const w = 80 + r() * 70, h = 120 + r() * 200; s += K.rect(L, x, 800 - h, w, h + 60, mix(PAL[Math.floor(r() * PAL.length)], L.haze, 0.2), { shade: 'h', tex: 'Grain', edge: false }); x += w + 6; }
    s += K.tree(L, 900, 800, 340, { pal: 1, seed: 41, shadow: false }) + K.tree(L, 1010, 800, 300, { pal: 0, seed: 43, shadow: false });
    s += K.rect(L, 780, 790, 420, 200, '#d9cdb9', { shade: 'v', edge: false, tex: 'Conc' });
    return CIDADE.fator(CIDADE.PARALAXE.fundo, camX, s);
  }

  function renderMidground(ctx, camX = 0) {            // parede do fundo (larga), teto baixo, quadro, relógio, mapa e janela
    const L = CIDADE.light(ctx), r = rng(101);
    let s = CIDADE.defs(L);
    s += K.parede(L, X0, TETO, X1, WALL + 60, [WIN], '#efe3cf');
    s += K.rect(L, X0, 800, X1 - X0, 260, '#a9b8d0', { shade: 'v', edge: false }) + K.rect(L, X0, 790, X1 - X0, 16, '#f6ead6', { shade: 'v', rx: 3 });                 // lambri
    // teto baixo e visível: faixa clara, sanca e sombra sob ela
    s += K.rect(L, X0, -120, X1 - X0, TETO + 120, '#f1e9db', { shade: 'v', edge: false }) + K.rect(L, X0, TETO - 8, X1 - X0, 22, '#fbf4e6', { shade: 'v', edge: false }) + `<rect x="${X0}" y="${TETO + 14}" width="${X1 - X0}" height="70" fill="url(#cgAO)" opacity="0.7"/>`;
    for (const lx of [330, 760]) { const on = L.night ? 1 : L.dusk * 0.5; s += K.rect(L, lx - 120, 128, 240, 22, '#aab2c8', { rx: 8, shade: 'v' }) + `<rect x="${lx - 108}" y="142" width="216" height="9" rx="4" fill="${on > 0.1 ? '#fff4d8' : L.c('#e8e0d0')}"/>` + (on ? K.glow(L, lx, 150, 190, 36, on) : ''); }   // luminárias de teto
    // janela (moldura, travessas, peitoril)
    s += `<path d="M ${WIN.x} ${WIN.y} h ${WIN.w} v ${WIN.h} h ${-WIN.w} Z" fill="none" stroke="${L.c('#f6ead6')}" stroke-width="20"/><path d="M ${WIN.x} ${WIN.y} h ${WIN.w} v ${WIN.h} h ${-WIN.w} Z" fill="none" stroke="${L.edge('#f6ead6')}" stroke-width="1.4"/>`;
    s += `<rect x="${WIN.x + WIN.w / 2 - 5}" y="${WIN.y}" width="10" height="${WIN.h}" fill="${L.c('#f6ead6')}"/><rect x="${WIN.x}" y="${WIN.y + WIN.h * 0.45}" width="${WIN.w}" height="10" fill="${L.c('#f6ead6')}"/>`;
    s += `<polygon points="${WIN.x + 20},${WIN.y + WIN.h} ${WIN.x + 90},${WIN.y + WIN.h} ${WIN.x + 170},${WIN.y} ${WIN.x + 100},${WIN.y}" fill="#fff" opacity="${L.night ? 0.05 : 0.18}"/>`;
    s += K.rect(L, WIN.x - 24, WIN.y + WIN.h + 10, WIN.w + 48, 18, '#f6ead6', { rx: 4, shade: 'v' });
    // quadro ardósia (cinza-carvão), moldura de madeira, bandeja de giz
    s += K.rect(L, 252, 578, 576, 262, '#b9703c', { rx: 10, tex: 'Wood', shade: 'v' }) + K.rect(L, 268, 594, 544, 230, '#3b4254', { rx: 6, shade: 'v', tex: 'Grain' });
    s += `<polygon points="290,610 520,610 420,820 290,820" fill="#fff" opacity="0.05"/>`;
    s += K.text(L, 540, 662, 'AULA 7', 44, '#f6ead6', { ls: 5 }) + K.text(L, 540, 736, '2x + 3 = ?', 46, '#f6c8a8') + K.text(L, 700, 800, 'PROVA NA SEXTA', 24, '#9fb4e8');
    s += K.rect(L, 262, 840, 556, 14, '#b9703c', { rx: 4, shade: 'v' }) + K.rect(L, 300, 828, 46, 11, '#f6ead6', { rx: 3 }) + K.rect(L, 360, 830, 30, 9, '#e8907a', { rx: 3 });
    // relógio de parede (abaixo da linha do teto)
    s += K.circ(L, 540, 420, 52, '#e0735a', { shade: 'v' }) + K.circ(L, 540, 420, 44, '#fbf4e6', { shade: 'v' });
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += `<line x1="${f2(540 + Math.sin(a) * 36)}" y1="${f2(420 - Math.cos(a) * 36)}" x2="${f2(540 + Math.sin(a) * 41)}" y2="${f2(420 - Math.cos(a) * 41)}" stroke="${L.c('#3b4254')}" stroke-width="${i % 3 ? 2 : 4}"/>`; }
    s += `<line x1="540" y1="420" x2="${f2(540 + Math.sin(0.35) * 24)}" y2="${f2(420 - Math.cos(0.35) * 24)}" stroke="${L.c('#3b4254')}" stroke-width="6" stroke-linecap="round"/><line x1="540" y1="420" x2="${f2(540 + Math.sin(2.1) * 34)}" y2="${f2(420 - Math.cos(2.1) * 34)}" stroke="${L.c('#3b4254')}" stroke-width="4" stroke-linecap="round"/><circle cx="540" cy="420" r="4" fill="${L.c('#e0735a')}"/>`;
    // mapa-múndi de parede (continentes em ocre, coral e vinho sobre oceano azul-claro) — na altura do quadro, não flutuando
    s += K.rect(L, 54, 578, 170, 262, '#d9b88c', { rx: 6, tex: 'Wood', shade: 'v' }) + K.rect(L, 66, 590, 146, 238, '#bcd6f0', { rx: 3, shade: 'v' });
    s += K.path(L, 'M 82 640 Q 110 620 140 640 Q 150 680 120 700 Q 90 690 82 640 Z', '#e0a23a', { shade: 'v', edge: false }) + K.path(L, 'M 150 700 Q 190 690 200 740 Q 180 790 150 770 Q 140 730 150 700 Z', '#e0735a', { shade: 'v', edge: false }) + K.path(L, 'M 100 730 Q 130 720 135 760 Q 120 800 100 780 Z', '#8c2f4a', { shade: 'v', edge: false }) + K.path(L, 'M 150 620 Q 190 610 205 640 Q 180 660 150 650 Z', '#d9a23a', { shade: 'v', edge: false });
    s += K.text(L, 139, 616, 'MUNDO', 20, '#3b4254', { ls: 3 });
    return CIDADE.fator(CIDADE.PARALAXE.meio, camX, s);
  }

  function carteira(L, x, y, col) {                    // carteira + cadeira vistas de trás: a mesa fica adiante da cadeira
    const p = P.ppm(y), tw = 0.62 * p, dY = y - 0.72 * p; let s = '';
    s += K.contact(L, x, y + 2, tw * 1.3, p * 0.18) + K.cast(L, x, y, tw * 0.9, 0.75 * p, { op: 0.7 });
    for (const sg of [-1, 1]) s += K.rect(L, x + sg * tw * 0.42 - 0.02 * p, dY, 0.04 * p, 0.72 * p, '#8a8fa8', { shade: 'h' });
    s += K.rect(L, x - tw / 2, dY - 0.16 * p, tw, 0.16 * p, '#e8c9a0', { rx: 4, tex: 'Wood', texOp: 0.7 }) + K.rect(L, x - tw / 2, dY - 0.015 * p, tw, 0.045 * p, '#c08a5c', { rx: 3, shade: 'v', edge: false });
    // cadeira, mais perto da câmera (y + 0.45 m): encosto, assento e pernas
    const cy = y + 0.5 * p, cw = 0.4 * p;
    s += K.contact(L, x, cy + 2, cw * 1.4, p * 0.14);
    for (const sg of [-1, 1]) s += K.rect(L, x + sg * cw * 0.4 - 0.018 * p, cy - 0.45 * p, 0.036 * p, 0.45 * p, '#8a8fa8', { shade: 'h' });
    s += K.rect(L, x - cw / 2, cy - 0.46 * p, cw, 0.07 * p, col, { rx: 4, shade: 'v' });
    s += K.rect(L, x - cw / 2 + 4, cy - 0.9 * p, cw - 8, 0.36 * p, col, { rx: 0.07 * p, shade: 'v' }) + K.rect(L, x - cw / 2 + 4, cy - 0.58 * p, cw - 8, 0.05 * p, mix(col, '#000000', 0.12), { shade: false, edge: false });
    return s;
  }

  function cadeiraProf(L) {                            // cadeira do professor (vai atrás do Polo)
    const { x, y } = CAD, p = P.ppm(y), w = 0.5 * p, seat = y - SEAT * p; let s = '';
    s += K.contact(L, x, y + 2, w * 1.3, p * 0.16);
    for (const sg of [-1, 1]) s += K.rect(L, x + sg * w * 0.42 - 0.02 * p, seat, 0.04 * p, SEAT * p, '#6a3a22', { shade: 'h' });
    s += K.rect(L, x - w / 2, seat - 0.62 * p, w, 0.58 * p, '#c8604a', { rx: 0.08 * p, shade: 'v' }) + K.rect(L, x - w / 2 + 0.06 * p, seat - 0.55 * p, w - 0.12 * p, 0.4 * p, '#d9735c', { rx: 0.06 * p, shade: false, edge: false, op: 0.6 });
    s += K.rect(L, x - w / 2 - 2, seat - 0.05 * p, w + 4, 0.08 * p, '#b9703c', { rx: 5, tex: 'Wood' });
    return s;
  }
  function mesaProf(L) {                               // mesa do professor: tampo, painel frontal (esconde as pernas do Polo), objetos
    const { x, y } = MESA, p = P.ppm(y), w = 1.5 * p, top = y - MESA_H * p; let s = '';
    s += K.contact(L, x, y + 3, w * 1.12, p * 0.22) + K.cast(L, x, y, w * 0.9, MESA_H * p, { op: 0.8 });
    s += K.rect(L, x - w / 2 + 0.05 * p, top, w - 0.1 * p, MESA_H * p, '#b9703c', { tex: 'Wood', shade: 'v' }) + K.rect(L, x - w / 2 + 0.16 * p, top + 0.12 * p, w - 0.32 * p, MESA_H * p - 0.2 * p, '#a8602f', { rx: 5, shade: 'v', op: 0.7 });
    s += K.rect(L, x - w / 2 - 0.03 * p, top - 0.06 * p, w + 0.06 * p, 0.09 * p, '#d9a06a', { rx: 4, tex: 'Wood', shade: 'v' });
    const ty = top - 0.06 * p;                                                                       // objetos sobre o tampo
    s += K.rect(L, x - w * 0.42, ty - 0.1 * p, 0.34 * p, 0.1 * p, '#3c6aa8', { rx: 3 }) + K.rect(L, x - w * 0.42 + 4, ty - 0.19 * p, 0.3 * p, 0.09 * p, '#e0735a', { rx: 3 }) + K.rect(L, x - w * 0.42 + 8, ty - 0.27 * p, 0.26 * p, 0.08 * p, '#e8c860', { rx: 3 });
    s += K.circ(L, x + w * 0.3, ty - 0.07 * p, 0.07 * p, '#d8453a', { shade: 'v' }) + `<path d="M ${f2(x + w * 0.3)} ${f2(ty - 0.14 * p)} q 4 -10 10 -12" stroke="${L.c('#7a4a2e')}" stroke-width="3" fill="none" stroke-linecap="round"/>`;   // maçã vermelha
    s += K.rect(L, x + w * 0.4, ty - 0.12 * p, 0.09 * p, 0.12 * p, '#5a8ac8', { rx: 3 }) + [0, 1, 2].map(i => `<line x1="${f2(x + w * 0.42 + i * 4)}" y1="${f2(ty - 0.12 * p)}" x2="${f2(x + w * 0.42 + i * 5 - 2)}" y2="${f2(ty - 0.22 * p)}" stroke="${L.c(['#e0735a', '#e8c860', '#8a5aa8'][i])}" stroke-width="3"/>`).join('');
    return s;
  }

  function renderForeground(ctx, camX = 0, o = {}) {
    const L = CIDADE.light(ctx), actors = o.actors || '', ay = o.actorY != null ? o.actorY : vista.actorY, sentado = !!o.sentado;
    let s = CIDADE.defs(L);
    s += `<rect x="${X0}" y="${WALL - 110}" width="${X1 - X0}" height="110" fill="url(#cgAOUp)"/>`;
    s += K.floor(L, P, { y0: WALL, yMax: 1960, colW: 36, a: 0.05, colors: ['#d9b88c', '#cfae80', '#dcbf96', '#d3b385'], mode: 'plank', seed: 7 });
    s += `<rect x="${X0}" y="${WALL - 4}" width="${X1 - X0}" height="100" fill="url(#cgAO)"/>`;
    // luz da janela (direita): feixes inclinados cruzando o piso e as carteiras
    if (L.beam) for (const [bx, bw] of [[600, 90], [730, 70], [850, 90]]) s += K.beam(L, bx, 1010, bw, 640, L.dusk ? -640 : -520, 1);
    // luminárias de teto: cones quentes e poças de luz no piso (à noite e, mais fraco, no entardecer)
    const lo = L.night ? 1 : L.dusk * 0.5;
    if (lo) for (const lx of [330, 760]) s += K.cone(L, lx, 150, 130, 520, 1400, lo * 0.4) + K.glow(L, lx, 1500, 380, 80, lo) + K.glow(L, lx, 1280, 300, 60, lo * 0.7);
    // móveis por profundidade: 2 fileiras de carteiras bem espaçadas; o assento do professor vai atrás do Polo quando sentado
    const it = [{ y: 1330, svg: carteira(L, 240, 1330, '#5a8ac8') + carteira(L, 840, 1330, '#e0735a') }, { y: 1600, svg: carteira(L, 170, 1600, '#8a5aa8') + carteira(L, 910, 1600, '#3c6aa8') },
      { y: sentado ? -1 : CAD.y, svg: cadeiraProf(L) }, { y: MESA.y, svg: mesaProf(L) }];
    it.sort((a, b) => a.y - b.y);
    for (const e of it) if (e.y <= ay) s += e.svg;
    s += actors;
    for (const e of it) if (e.y > ay) s += e.svg;
    return CIDADE.fator(CIDADE.PARALAXE.acao, camX, s);
  }

  // Polo sentado na cadeira do professor, de frente para a turma (mesa e modesty panel na frente dele)
  const cp = P.ppm(CAD.y), seatTop = CAD.y - SEAT * cp;
  const vistaSentado = { person: Object.assign(K.sentar(P, CAD.x, 1190, seatTop), { expr: 'neutral' }), fg: { sentado: true, actorY: 1190 } };
  return { P, vista, vistaSentado, renderBackground, renderMidground, renderForeground };
})();
