// SALA DO POLO — sofá em camadas (encosto atrás do personagem, braços e almofada na frente), tapete texturizado, janela com a cidade,
// porta, quadros e abajur com cone de luz funcional à noite. Piso de tábuas em perspectiva.
// Plano de ação: o Polo fica em y≈1570 (1,75 m = 360 px). `actorY` menor que o sofá (≈1405) coloca o Polo ATRÁS do móvel;
// `renderForeground(ctx, camX, { actors, sentado: true })` deixa o encosto atrás e os braços/almofada na frente do personagem.
CIDADE.apartamento = (function () {
  const K = CIDADE.kit, P = K.persp(-800, 1560, 215);
  const X0 = -900, X1 = 2000, WALL = 1060, WIN = { x: 560, y: 250, w: 420, h: 590 };
  const SOFA = { x: 330, y: 1405, w: 440 };                       // sofá de 2,2 m
  const SEAT_K = 0.36;                                            // topo do assento = 36% da altura do sofá (proporção do Polo)
  const LAMP = { x: 650, y: 1380 };                               // mesinha com abajur, junto ao braço direito do sofá
  const vista = { actorX: 740, actorY: 1570, pose: { expr: 'neutral' } };

  function renderBackground(ctx, camX = 0) {                      // a cidade vista pela janela
    const L = CIDADE.light(ctx), r = rng(71);
    let s = CIDADE.defs(L);
    s += CIDADE.ceu(L, X0, 0, X1, 1000, { astroX: 800, astroY: L.dusk ? 700 : 330 });
    s += CIDADE.nuvens(L, ctx.t || 0, X0, X1, [330, 470], { seed: 6 });
    let x = 440;
    const far = mix(L.hazeFar, '#ffffff', L.night ? 0.01 : 0.1);
    while (x < 1200) {
      const w = 70 + r() * 90, h = 160 + r() * 380;
      s += K.rect(L, x, 940 - h, w, h + 60, far, { raw: true, edge: false, shade: 'h' });
      if (L.winLit > 0.1) for (let yy = 940 - h + 20; yy < 920; yy += 30) for (let xx = x + 10; xx < x + w - 14; xx += 20) if (r() < 0.34 * L.winLit) s += `<rect x="${f2(xx)}" y="${f2(yy)}" width="8" height="12" fill="${L.warm}" opacity="${f2(0.5 + r() * 0.5)}"/>`;
      x += w + r() * 8;
    }
    // torre com luz de aviso (pisca devagar)
    s += K.rect(L, 862, 330, 28, 620, far, { raw: true, edge: false, shade: 'h' }) + (L.night ? `<circle cx="876" cy="326" r="${f2(5 + 2 * Math.sin((ctx.t || 0) * 3))}" fill="#ff5a4a"/><circle cx="876" cy="326" r="18" fill="#ff5a4a" opacity="0.22"/>` : '');
    s += `<rect x="400" y="620" width="900" height="340" fill="url(#cgHaze)" opacity="0.75"/>`;
    return CIDADE.fator(CIDADE.PARALAXE.fundo, camX, s);
  }

  function quadro(L, x, y, w, h, kind) {
    let s = K.rect(L, x - 12, y - 12, w + 24, h + 24, '#8a5a3a', { rx: 4, tex: 'Wood', shade: 'v' }) + K.rect(L, x, y, w, h, '#f3e4cc', { shade: false, edge: true });
    if (kind === 0) s += K.circ(L, x + w * 0.55, y + h * 0.38, w * 0.22, '#e0735a', { shade: false }) + K.rect(L, x + w * 0.12, y + h * 0.66, w * 0.76, h * 0.14, '#8c2f4a', { shade: false, rx: 3 }) + K.rect(L, x + w * 0.22, y + h * 0.84, w * 0.5, h * 0.06, '#d9a23a', { shade: false, rx: 3 });
    else if (kind === 1) s += K.poly(L, [[x + w * 0.1, y + h * 0.85], [x + w * 0.5, y + h * 0.15], [x + w * 0.9, y + h * 0.85]], '#d9a23a', { shade: false }) + K.circ(L, x + w * 0.5, y + h * 0.58, w * 0.14, '#8c2f4a', { shade: false });
    else s += K.rect(L, x + w * 0.15, y + h * 0.12, w * 0.7, h * 0.3, '#3c6aa8', { shade: false, rx: 4 }) + K.circ(L, x + w * 0.5, y + h * 0.68, w * 0.2, '#f59a82', { shade: false });
    return s + `<polygon points="${x},${y + h} ${x + w * 0.4},${y} ${x + w * 0.62},${y} ${x + w * 0.22},${y + h}" fill="#fff" opacity="${L.night ? 0.04 : 0.12}"/>`;
  }

  function renderMidground(ctx, camX = 0) {                       // parede com janela, porta e quadros
    const L = CIDADE.light(ctx);
    let s = CIDADE.defs(L);
    const wall = L.c('#efd5b8'), hole = `M ${WIN.x} ${WIN.y} H ${WIN.x + WIN.w} V ${WIN.y + WIN.h} H ${WIN.x} Z`;
    const geom = `d="M ${X0} -80 H ${X1} V ${WALL + 60} H ${X0} Z ${hole}" fill-rule="evenodd"`;
    s += `<path ${geom} fill="${wall}"/><path ${geom} fill="url(#cgShadeV)"/><path ${geom} fill="url(#cgGrain)"/><path ${geom} fill="url(#cgConc)" opacity="0.5"/>`;
    s += K.rect(L, X0, 150, X1 - X0, 16, '#f7ead6', { shade: 'v', edge: false, op: 0.9 });                        // sanca
    s += K.rect(L, X0, WALL - 22, X1 - X0, 34, '#f7ead6', { shade: 'v' });                                       // rodapé
    // janela: moldura, vidro com reflexo, peitoril e cortinas
    s += `<rect x="${WIN.x - 14}" y="${WIN.y - 14}" width="${WIN.w + 28}" height="${WIN.h + 28}" fill="none" stroke="${L.c('#f7ead6')}" stroke-width="16"/><rect x="${WIN.x - 14}" y="${WIN.y - 14}" width="${WIN.w + 28}" height="${WIN.h + 28}" fill="none" stroke="${L.edge('#f7ead6')}" stroke-width="1.4"/>`;
    s += `<rect x="${WIN.x + WIN.w / 2 - 5}" y="${WIN.y}" width="10" height="${WIN.h}" fill="${L.c('#f7ead6')}"/><rect x="${WIN.x}" y="${WIN.y + WIN.h * 0.66}" width="${WIN.w}" height="10" fill="${L.c('#f7ead6')}"/>`;
    s += `<polygon points="${WIN.x + 40},${WIN.y + WIN.h} ${WIN.x + 150},${WIN.y + WIN.h} ${WIN.x + 290},${WIN.y} ${WIN.x + 180},${WIN.y}" fill="#fff" opacity="${L.night ? 0.05 : 0.15}"/>`;
    s += K.rect(L, WIN.x - 26, WIN.y + WIN.h + 12, WIN.w + 52, 18, '#f7ead6', { rx: 4, shade: 'v' });
    s += K.rect(L, WIN.x - 70, WIN.y - 46, WIN.w + 140, 10, '#3f3b50', { rx: 5 });
    for (const [cx, cw] of [[WIN.x - 70, 112], [WIN.x + WIN.w - 42, 112]]) { s += K.rect(L, cx, WIN.y - 36, cw, WIN.h + 120, '#8c2f4a', { shade: 'h', tex: 'Rug', texOp: 0.7 }); for (let i = 1; i < 4; i++) s += `<line x1="${cx + i * cw / 4}" y1="${WIN.y - 30}" x2="${cx + i * cw / 4}" y2="${WIN.y + WIN.h + 80}" stroke="#000" stroke-width="3" opacity="0.10"/>`; }
    // porta
    s += K.rect(L, 70, 700, 166, 362, '#f7ead6', { rx: 4, shade: 'v' }) + K.rect(L, 84, 714, 138, 348, '#8a5a3a', { rx: 3, tex: 'Wood', shade: 'h' }) + K.rect(L, 100, 732, 106, 132, '#6a3a22', { rx: 3, shade: false, op: 0.5 }) + K.rect(L, 100, 892, 106, 140, '#6a3a22', { rx: 3, shade: false, op: 0.5 }) + K.circ(L, 202, 900, 9, '#e8c860', { shade: 'v' });
    s += quadro(L, 100, 400, 146, 190, 0) + quadro(L, 320, 330, 170, 220, 1) + quadro(L, 300, 640, 130, 170, 2);
    return CIDADE.fator(CIDADE.PARALAXE.meio, camX, s);
  }

  // tapete trapezoidal em perspectiva (borda creme, miolo coral, listras vinho) + franjas
  function tapete(L) {
    const yF = 1310, yN = 1690, hw = y => 1.55 * 215 * P.s(y), cx = 560;
    const pts = (k) => [[cx - hw(yF) * k, yF], [cx + hw(yF) * k, yF], [cx + hw(yN) * k, yN], [cx - hw(yN) * k, yN]];
    let s = K.poly(L, [[cx - hw(yF) - 6, yF - 6], [cx + hw(yF) + 6, yF - 6], [cx + hw(yN) + 8, yN + 8], [cx - hw(yN) - 8, yN + 8]], '#000000', { edge: false, shade: false, op: L.night ? 0.25 : 0.14 });
    s += K.poly(L, pts(1), '#f1e1c4', { shade: 'v', tex: 'Rug', edge: true });
    s += K.poly(L, pts(0.86).map((p, i) => [p[0], i < 2 ? yF + (yN - yF) * 0.07 : yN - (yN - yF) * 0.07]), '#d9654e', { shade: 'v', tex: 'Rug', edge: false });
    for (const k of [-0.5, -0.17, 0.17, 0.5]) s += K.poly(L, [[cx + hw(yF) * 0.86 * k - 9 * P.s(yF), yF + (yN - yF) * 0.1], [cx + hw(yF) * 0.86 * k + 9 * P.s(yF), yF + (yN - yF) * 0.1], [cx + hw(yN) * 0.86 * k + 9 * P.s(yN), yN - (yN - yF) * 0.1], [cx + hw(yN) * 0.86 * k - 9 * P.s(yN), yN - (yN - yF) * 0.1]], '#8c2f4a', { shade: false, edge: false, op: 0.85 });
    for (const y of [yF, yN]) { const w = hw(y); for (let i = 0; i <= 30; i++) { const fx = cx - w + i * (w * 2 / 30); s += `<line x1="${f2(fx)}" y1="${y}" x2="${f2(fx)}" y2="${y + (y === yF ? -14 : 14) * P.s(y)}" stroke="${L.c('#f1e1c4')}" stroke-width="2.2"/>`; } }
    return s;
  }

  // sofá em duas camadas: costas (encosto + assento + braços) vai ATRÁS do Polo; a frente (braços + almofada) vai na frente
  function sofa(L) {
    const { x, y, w } = SOFA, col = '#e0735a', dark = '#bf5640', ppm = P.ppm(y), H = 0.85 * ppm; let back = '', front = '';
    back += K.contact(L, x, y + 4, w * 1.12, ppm * 0.26) + K.cast(L, x, y, w * 0.9, H, { op: 0.9 });
    back += K.rect(L, x - w / 2 + 20, y - H, w - 40, H * 0.72, col, { rx: 30, shade: 'v', tex: 'Rug', texOp: 0.6 });                // encosto
    for (const sg of [-1, 1]) back += K.rect(L, x + sg * (w * 0.25) - w * 0.21, y - H * 0.88, w * 0.42, H * 0.5, mix(col, '#ffffff', 0.08), { rx: 22, shade: 'v', tex: 'Rug', texOp: 0.5 }); // almofadas das costas
    back += K.rect(L, x - w / 2 + 40, y - H * SEAT_K, w - 80, H * (SEAT_K - 0.06), dark, { rx: 16, shade: 'v', tex: 'Rug', texOp: 0.6 });  // assento
    for (const sg of [-1, 1]) back += K.rect(L, x + sg * (w / 2 - 30) - 30, y - H * 0.78, 60, H * 0.7, dark, { rx: 24, shade: 'h', tex: 'Rug', texOp: 0.6 });  // braços (atrás)
    for (const sg of [-1, 1]) back += K.rect(L, x + sg * (w / 2 - 50) - 6, y - 0.12 * ppm, 12, 0.12 * ppm, '#3f3b50', { rx: 3, shade: 'h' });          // pés
    back += K.rect(L, x - w / 2 + 40, y - H * 0.16, w - 80, H * 0.16, mix(col, '#000000', 0.08), { rx: 10, shade: 'v', tex: 'Rug', texOp: 0.6 });   // frente do assento (as canelas do Polo passam por cima)
    for (const sg of [-1, 1]) front += K.rect(L, x + sg * (w / 2 - 30) - 34, y - H * 0.7, 68, H * 0.62, col, { rx: 26, shade: 'h', tex: 'Rug', texOp: 0.6 });  // braços (na frente)
    // almofada no assento, ao lado direito do Polo (atrás dos braços dele: fica na camada de trás para nunca cobrir o personagem)
    back += `<g transform="rotate(-8 ${x + 138} ${y - H * 0.5})">` + K.rect(L, x + 100, y - H * 0.5 - 6, 76, 70, '#f2c765', { rx: 20, shade: 'v', tex: 'Rug', texOp: 0.5 }) + `<path d="M ${x + 112} ${y - H * 0.5 + 18} h 52 M ${x + 112} ${y - H * 0.5 + 36} h 52" stroke="#e0735a" stroke-width="5" opacity="0.8" stroke-linecap="round"/></g>`;
    return { back, front };
  }

  function abajur(L, x, y, ppm) {                                  // mesinha + abajur; luz só à noite
    const on = L.night ? 1 : 0, tabH = 0.55 * ppm, tw = 0.5 * ppm, sh = y - tabH - 0.62 * ppm;
    let luz = '', corpo = K.contact(L, x, y + 3, tw * 1.3, ppm * 0.14) + K.cast(L, x, y, tw * 0.8, tabH, { op: 0.9 });
    if (on) {
      luz += K.glow(L, x, sh + 30, 520, 470, 0.85) + K.glow(L, x, sh + 40, 260, 240, 0.6) + K.cone(L, x, sh + 100, 150, 520, y - sh - 80, 0.9) + K.cone(L, x, sh + 4, 150, 330, 420, 0.95, true) + K.glow(L, x - 40, y + 70, 300, 70, 0.85) + K.glow(L, x - 90, 1500, 720, 210, 0.95) + K.glow(L, x - 150, 1450, 520, 130, 1) + K.glow(L, x - 120, 1600, 560, 150, 0.7);   // halo no tapete e no chão em volta dos pés
    }
    corpo += K.rect(L, x - tw / 2, y - tabH, tw, 0.06 * ppm, '#b9703c', { rx: 4, tex: 'Wood' }) + K.rect(L, x - tw / 2 + 8, y - tabH + 0.06 * ppm, 0.045 * ppm, tabH - 0.06 * ppm, '#8a5a3a', { shade: 'h' }) + K.rect(L, x + tw / 2 - 8 - 0.045 * ppm, y - tabH + 0.06 * ppm, 0.045 * ppm, tabH - 0.06 * ppm, '#8a5a3a', { shade: 'h' });
    corpo += K.rect(L, x - 7, sh + 70, 14, y - tabH - sh - 66, '#3f3b50', { rx: 4, shade: 'h' }) + K.ell(L, x, y - tabH - 4, 34, 10, '#3f3b50', { shade: 'v' });
    corpo += `<path d="M ${x - 38} ${sh + 76} L ${x - 78} ${sh - 20} Q ${x} ${sh - 40} ${x + 78} ${sh - 20} L ${x + 38} ${sh + 76} Z" fill="${on ? '#ffd890' : L.c('#f1e1c4')}" stroke="${on ? '#e8a53a' : L.edge('#f1e1c4')}" stroke-width="1.5"/>`;
    if (on) corpo += `<path d="M ${x - 38} ${sh + 76} L ${x - 78} ${sh - 20} Q ${x} ${sh - 40} ${x + 78} ${sh - 20} L ${x + 38} ${sh + 76} Z" fill="url(#cgGlow)" opacity="0.9"/>`;
    return { luz, corpo };
  }

  function renderForeground(ctx, camX = 0, o = {}) {
    const L = CIDADE.light(ctx), actors = o.actors || '', ay = o.actorY != null ? o.actorY : vista.actorY;
    let s = CIDADE.defs(L);
    s += `<rect x="${X0}" y="${WALL - 6}" width="${X1 - X0}" height="70" fill="url(#cgAO)"/>`;
    s += K.floor(L, P, { y0: WALL, yMax: 1960, colW: 34, a: 0.05, colors: ['#b98355', '#a9744a', '#c08a5c', '#b07a4e'], mode: 'plank', seed: 5 });
    if (L.beam) s += K.beam(L, 600, 1070, 260, 600, L.dusk ? -420 : -300, 1) + K.beam(L, 880, 1070, 150, 600, L.dusk ? -420 : -300, 0.8);   // feixe da janela
    s += tapete(L);
    const sf = sofa(L), ab = abajur(L, LAMP.x, LAMP.y, P.ppm(LAMP.y));
    s += ab.luz;
    // sofá: em pé na frente/atrás dele, ou `sentado:true` (encosto ANTES do personagem, braços e almofada DEPOIS)
    const sentado = !!o.sentado;
    const it = [{ y: 1066, svg: K.planta(L, 395, 1066, 250, { pal: 1, seed: 8, n: 8 }) }, { y: 1380, svg: ab.corpo },
      { y: sentado ? -1 : SOFA.y, svg: sf.back + (sentado ? '' : sf.front) }];
    it.sort((a, b) => a.y - b.y);
    for (const e of it) if (e.y <= ay) s += e.svg;
    s += actors;
    for (const e of it) if (e.y > ay) s += e.svg;
    if (sentado) s += sf.front;
    if (L.night && o.actorX != null) s += K.glow(L, o.actorX + 60, ay - 150, 210, 300, 0.22);      // a luz do abajur também bate no Polo
    return CIDADE.fator(CIDADE.PARALAXE.acao, camX, s);
  }

  // Polo sentado no sofá (centro): pés em y=1412 (à frente do sofá), quadril no topo do assento
  const seatTop = SOFA.y - 0.85 * P.ppm(SOFA.y) * SEAT_K;
  const vistaSentado = { person: Object.assign(K.sentar(P, SOFA.x, 1412, seatTop), { expr: 'neutral' }), fg: { sentado: true, actorY: 1412 } };
  return { P, vista, vistaSentado, SOFA, renderBackground, renderMidground, renderForeground };
})();
