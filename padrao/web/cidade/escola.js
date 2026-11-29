// SALA DE AULA — quadro ardósia (nunca verde) na parede do fundo, relógio, janela na parede lateral esquerda com entrada de luz,
// carteiras dos alunos em perspectiva (de costas para a câmera, voltadas ao quadro) e a MESA DO PROFESSOR, onde o Polo senta de frente para a turma.
// Pose sentada só existe de frente, por isso o assento do Polo é a cadeira do professor: ela vai ATRÁS dele e a mesa (com o modesty panel) NA FRENTE.
CIDADE.escola = (function () {
  const K = CIDADE.kit, P = K.persp(-800, 1500, 230), C = K.corr(-800, 1500, 230, 500);
  const X0 = -900, X1 = 2000, WALL = 1000, SB = C.s(WALL), SN = 1.3, H = 8;
  const MESA = { x: 540, y: 1200 }, CAD = { x: 540, y: 1192 }, SEAT = 0.30, MESA_H = 0.6;
  const vista = { actorX: 540, actorY: 1500, pose: { expr: 'neutral' } };

  function renderBackground(ctx, camX = 0) {            // só o céu atrás da parede (não aparece), mantém a API de 3 camadas
    const L = CIDADE.light(ctx);
    return CIDADE.fator(CIDADE.PARALAXE.fundo, camX, CIDADE.defs(L) + CIDADE.ceu(L, X0, 0, X1, 1000, { astroX: 300, astroY: 300 }));
  }

  function renderMidground(ctx, camX = 0) {            // parede do fundo (larga: as paredes laterais cobrem as bordas): quadro, relógio, murais
    const L = CIDADE.light(ctx), r = rng(101);
    let s = CIDADE.defs(L);
    s += K.parede(L, X0, -300, X1, WALL + 60, [], '#efe3cf');
    s += K.rect(L, X0, 800, X1 - X0, 260, '#a9b8d0', { shade: 'v', edge: false });                                        // lambri azul-acinzentado
    s += K.rect(L, X0, 790, X1 - X0, 16, '#f6ead6', { shade: 'v', rx: 3 });
    // quadro ardósia (cinza-carvão), moldura de madeira, bandeja de giz e giz
    s += K.rect(L, 252, 578, 576, 262, '#b9703c', { rx: 10, tex: 'Wood', shade: 'v' }) + K.rect(L, 268, 594, 544, 230, '#3b4254', { rx: 6, shade: 'v', tex: 'Grain' });
    s += `<polygon points="290,610 520,610 420,820 290,820" fill="#fff" opacity="0.05"/>`;
    s += K.text(L, 540, 662, 'AULA 7', 44, '#f6ead6', { ls: 5 }) + K.text(L, 540, 736, '2x + 3 = ?', 46, '#f6c8a8') + K.text(L, 700, 800, 'PROVA NA SEXTA', 24, '#9fb4e8', { anchor: 'middle' });
    s += K.rect(L, 262, 840, 556, 14, '#b9703c', { rx: 4, shade: 'v' }) + K.rect(L, 300, 828, 46, 11, '#f6ead6', { rx: 3 }) + K.rect(L, 360, 830, 30, 9, '#e8907a', { rx: 3 });
    // relógio de parede
    s += K.contact(L, 540, 540, 120, 18, 0.0) + K.circ(L, 540, 480, 52, '#e0735a', { shade: 'v' }) + K.circ(L, 540, 480, 44, '#fbf4e6', { shade: 'v' });
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += `<line x1="${f2(540 + Math.sin(a) * 36)}" y1="${f2(480 - Math.cos(a) * 36)}" x2="${f2(540 + Math.sin(a) * 41)}" y2="${f2(480 - Math.cos(a) * 41)}" stroke="${L.c('#3b4254')}" stroke-width="${i % 3 ? 2 : 4}"/>`; }
    s += `<line x1="540" y1="480" x2="${f2(540 + Math.sin(0.35) * 24)}" y2="${f2(480 - Math.cos(0.35) * 24)}" stroke="${L.c('#3b4254')}" stroke-width="6" stroke-linecap="round"/><line x1="540" y1="480" x2="${f2(540 + Math.sin(2.1) * 34)}" y2="${f2(480 - Math.cos(2.1) * 34)}" stroke="${L.c('#3b4254')}" stroke-width="4" stroke-linecap="round"/><circle cx="540" cy="480" r="4" fill="${L.c('#e0735a')}"/>`;
    // mural de cartazes coloridos nos dois lados do quadro
    const COR = ['#e0735a', '#e8c860', '#5a8ac8', '#8a5aa8', '#8c2f4a', '#f59a82', '#3c6aa8'];
    for (const [mx, my] of [[110, 330], [850, 330]]) { s += K.rect(L, mx - 14, my - 14, 188, 268, '#d9b88c', { rx: 6, tex: 'Wood' }); for (let i = 0; i < 6; i++) { const cx = mx + (i % 2) * 86, cy = my + Math.floor(i / 2) * 82; s += K.rect(L, cx, cy, 74, 70, COR[(i * 2 + (mx > 500 ? 3 : 0)) % COR.length], { rx: 5, shade: 'v' }) + K.rect(L, cx + 12, cy + 14, 50, 8, '#fff', { shade: false, edge: false, op: 0.7, rx: 3 }) + K.rect(L, cx + 12, cy + 32, 34, 8, '#fff', { shade: false, edge: false, op: 0.5, rx: 3 }); } }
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
    // paredes laterais em perspectiva; a esquerda tem a janela (vidro azul-claro, moldura, travessa, peitoril)
    for (const side of [-1, 1]) {
      const col = side < 0 ? '#eadfca' : '#e2d5bd', q = [C.wp(side, SB, 0), C.wp(side, SN, 0), C.wp(side, SN, H), C.wp(side, SB, H)];
      s += K.poly(L, q, col, { shade: false, edge: false }) + `<polygon points="${q.map(p => f2(p[0]) + ',' + f2(p[1])).join(' ')}" fill="url(#cgShadeH)" opacity="0.55"/><polygon points="${q.map(p => f2(p[0]) + ',' + f2(p[1])).join(' ')}" fill="url(#cgGrain)"/>`;
      s += K.poly(L, [C.wp(side, SB, 0), C.wp(side, SN, 0), C.wp(side, SN, 0.14), C.wp(side, SB, 0.14)], '#f6ead6', { shade: 'v', edge: false });         // rodapé
      s += K.poly(L, [C.wp(side, SB, 0.14), C.wp(side, SN, 0.14), C.wp(side, SN, 0.9), C.wp(side, SB, 0.9)], '#a9b8d0', { shade: 'v', edge: false });    // lambri
    }
    { const d0 = 0.82, d1 = 0.99, dq = (a, b, c, d) => [C.wp(1, a, c), C.wp(1, b, c), C.wp(1, b, d), C.wp(1, a, d)];
      s += K.poly(L, dq(d0 - 0.015, d1 + 0.015, 0, 2.2), '#f6ead6', { shade: 'v' }) + K.poly(L, dq(d0, d1, 0, 2.12), '#8a5a3a', { shade: 'h', tex: 'Wood' });
      s += K.poly(L, dq(d0 + 0.04, d1 - 0.04, 1.2, 1.9), '#9fcdee', { raw: true, shade: false }) + `<polygon points="${dq(d0 + 0.04, d1 - 0.04, 1.2, 1.9).map(p => f2(p[0]) + ',' + f2(p[1])).join(' ')}" fill="url(#cgGlass)"/>`;
      const hd = C.wp(1, d1 - 0.05, 1.0); s += K.circ(L, hd[0], hd[1], 6, '#e8c860', { shade: 'v' }); }
    const w0 = 0.80, w1 = 0.99, h0 = 0.9, h1 = 2.5;                                                   // janela na parede esquerda
    const win = (a, b, c, d) => [C.wp(-1, a, c), C.wp(-1, b, c), C.wp(-1, b, d), C.wp(-1, a, d)];
    s += K.poly(L, win(w0 - 0.015, w1 + 0.015, h0 - 0.08, h1 + 0.08), '#f6ead6', { shade: 'v' });
    const g = win(w0, w1, h0, h1);
    s += `<polygon points="${g.map(p => f2(p[0]) + ',' + f2(p[1])).join(' ')}" fill="url(#cgGlass)"/>`;
    for (const t of [0.34, 0.66]) { const a = C.wp(-1, w0 + (w1 - w0) * t, h0), b = C.wp(-1, w0 + (w1 - w0) * t, h1); s += `<line x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}" stroke="${L.c('#f6ead6')}" stroke-width="5"/>`; }
    { const a = C.wp(-1, w0, 1.7), b = C.wp(-1, w1, 1.7); s += `<line x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}" stroke="${L.c('#f6ead6')}" stroke-width="5"/>`; }
    s += K.poly(L, [C.wp(-1, w0 - 0.02, h0 - 0.08), C.wp(-1, w1 + 0.02, h0 - 0.08), C.hp(-478, w1 + 0.02, h0 - 0.1), C.hp(-478, w0 - 0.02, h0 - 0.1)], '#f6ead6', { shade: 'v', edge: false });      // peitoril
    // entrada de luz: feixes no chão, atravessando as carteiras
    if (L.beam) for (const [a, b] of [[0.82, 0.88], [0.9, 0.97]]) s += `<polygon points="${[C.hp(-480, a, 0), C.hp(-480, b, 0), C.hp(40, b + 0.2, 0), C.hp(40, a + 0.2, 0)].map(p => f2(p[0]) + ',' + f2(p[1])).join(' ')}" fill="${L.beamCol}" opacity="${f2(L.beam * 1.6)}"/>`;
    // luminárias de teto: cones quentes e poças de luz no piso (à noite e, mais fraco, no entardecer)
    const lo = L.night ? 1 : L.dusk * 0.5, fix = [];
    if (lo) for (const lx of [330, 760]) { s += K.cone(L, lx, 40, 130, 520, 1500, lo * 0.4) + K.glow(L, lx, 1500, 380, 80, lo) + K.glow(L, lx, 1280, 300, 60, lo * 0.7); fix.push(`<line x1="${lx - 80}" y1="-20" x2="${lx - 80}" y2="34" stroke="${L.c('#8a8fa8')}" stroke-width="4"/><line x1="${lx + 80}" y1="-20" x2="${lx + 80}" y2="34" stroke="${L.c('#8a8fa8')}" stroke-width="4"/>` + K.rect(L, lx - 120, 30, 240, 20, '#aab2c8', { rx: 8, shade: 'v' }) + `<rect x="${lx - 108}" y="44" width="216" height="9" rx="4" fill="#fff4d8"/>` + K.glow(L, lx, 52, 190, 36, lo)); }
    // móveis ordenados por profundidade: o assento do professor vai atrás do Polo quando sentado
    const it = [{ y: 1350, svg: carteira(L, 240, 1350, '#5a8ac8') + carteira(L, 840, 1350, '#e0735a') }, { y: 1640, svg: carteira(L, 110, 1640, '#8a5aa8') + carteira(L, 970, 1640, '#3c6aa8') }, { y: sentado ? -1 : CAD.y, svg: cadeiraProf(L) }, { y: MESA.y, svg: mesaProf(L) }];
    it.sort((a, b) => a.y - b.y);
    for (const e of it) if (e.y <= ay) s += e.svg;
    s += actors;
    for (const e of it) if (e.y > ay) s += e.svg;
    s += fix.join('');
    return CIDADE.fator(CIDADE.PARALAXE.acao, camX, s);
  }

  // Polo sentado na cadeira do professor, de frente para a turma (mesa e modesty panel na frente dele)
  const cp = P.ppm(CAD.y), seatTop = CAD.y - SEAT * cp;
  const vistaSentado = { person: Object.assign(K.sentar(P, CAD.x, 1190, seatTop), { expr: 'neutral' }), fg: { sentado: true, actorY: 1190 } };
  return { P, vista, vistaSentado, renderBackground, renderMidground, renderForeground };
})();
