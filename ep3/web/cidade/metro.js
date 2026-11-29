// ESTAÇÃO DE METRÔ — plataforma em perspectiva com faixa amarela de segurança, trilhos e túnel ao fundo (a parede do outro lado tem o arco do túnel),
// colunas, placas de direção (azul) e painel LED âmbar, banco de estação (de frente para a câmera, de costas para os trilhos) com suporte a K.sentar.
// Muito contraste à noite: túnel escuro, luminárias de teto com cones quentes e poças de luz no piso. Nada verde (nem placa de saída).
CIDADE.metro = (function () {
  const K = CIDADE.kit, P = K.persp(-800, 1500, 230);
  const X0 = -900, X1 = 2000, FAR = 930, EDGE = 1100;                // parede do outro lado termina em FAR; a borda da nossa plataforma está em EDGE
  const BENCH = { x: 540, y: 1480, w: 2.2 * 230 }, SEAT = 0.24;
  const vista = { actorX: 540, actorY: 1600, pose: { expr: 'neutral' } };
  const arch = (x0, x1, yb, yt) => `M ${x0} ${yb} V ${yt + (x1 - x0) / 2} Q ${x0} ${yt} ${(x0 + x1) / 2} ${yt} Q ${x1} ${yt} ${x1} ${yt + (x1 - x0) / 2} V ${yb} Z`;
  const ARCO = { x0: 290, x1: 790, yb: 940, yt: 330 };
  const on = L => Math.max(L.lamp, 0.65);                              // estação fechada: as luminárias ficam acesas o dia todo

  function renderBackground(ctx, camX = 0) {            // interior do túnel visto pelo arco (paralaxe 20%)
    const L = CIDADE.light(ctx);
    let s = CIDADE.defs(L);
    s += `<defs><linearGradient id="cgTun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.c('#0e1020')}"/><stop offset="1" stop-color="${L.c('#2a2e48')}"/></linearGradient><radialGradient id="cgTunLuz"><stop offset="0" stop-color="${L.warm}" stop-opacity="0.9"/><stop offset="1" stop-color="${L.warm}" stop-opacity="0"/></radialGradient></defs>`;
    s += `<rect x="${X0}" y="-300" width="${X1 - X0}" height="1300" fill="${L.c('#171a2c')}"/><rect x="200" y="300" width="680" height="660" fill="url(#cgTun)"/>`;
    for (let i = 0; i < 6; i++) {                       // costelas do túnel, cada vez menores e mais escuras (profundidade)
      const k = 1 - i * 0.14, cx = 540, w = 500 * k, yb = 940 - i * 36, yt = 330 + i * 70;
      s += `<path d="${arch(cx - w / 2, cx + w / 2, yb, yt)}" fill="none" stroke="${L.c('#3a4062')}" stroke-width="${f2(16 * k)}" opacity="${f2(0.9 - i * 0.12)}"/>`;
    }
    s += `<ellipse cx="540" cy="760" rx="120" ry="150" fill="url(#cgTunLuz)" opacity="${L.night ? 0.55 : 0.3}"/><ellipse cx="540" cy="760" rx="34" ry="52" fill="${L.warm}" opacity="${L.night ? 0.9 : 0.5}"/>`;   // luz distante no fim do túnel
    for (const [sx, sy, c] of [[680, 740, '#ff5a4a'], [420, 760, '#ffb347']]) s += `<circle cx="${sx}" cy="${sy}" r="9" fill="${c}"/><circle cx="${sx}" cy="${sy}" r="30" fill="${c}" opacity="0.22"/>`;                         // sinais
    return CIDADE.fator(CIDADE.PARALAXE.fundo, camX, s);
  }

  function renderMidground(ctx, camX = 0) {            // parede de azulejo do outro lado, com o arco do túnel, faixas e placas penduradas
    const L = CIDADE.light(ctx), r = rng(111);
    let s = CIDADE.defs(L);
    const geom = `d="M ${X0} -300 H ${X1} V ${FAR + 40} H ${X0} Z ${arch(ARCO.x0, ARCO.x1, ARCO.yb, ARCO.yt)}" fill-rule="evenodd"`;
    s += `<path ${geom} fill="${L.c('#e4dccb')}"/><path ${geom} fill="url(#cgShadeV)"/>`;
    s += `<clipPath id="cgMetroParede"><path d="M ${X0} -300 H ${X1} V ${FAR + 40} H ${X0} Z ${arch(ARCO.x0, ARCO.x1, ARCO.yb, ARCO.yt)}" clip-rule="evenodd"/></clipPath><g clip-path="url(#cgMetroParede)">`;
    for (let yy = -300; yy < FAR; yy += 44) for (let xx = X0 + ((yy / 44) % 2) * 30; xx < X1; xx += 60) s += `<rect x="${xx + 1.5}" y="${yy + 1.5}" width="57" height="41" rx="3" fill="#fff" opacity="${f2(0.04 + r() * 0.06)}"/>`;
    s += '</g>';
    s += K.rect(L, X0, 610, 270, 46, '#2f4f9a', { shade: 'v', edge: false }) + K.rect(L, ARCO.x1 + 20, 610, X1 - ARCO.x1 - 20, 46, '#2f4f9a', { shade: 'v', edge: false });          // faixa azul da linha
    s += `<path d="${arch(ARCO.x0 - 24, ARCO.x1 + 24, ARCO.yb, ARCO.yt - 24)}" fill="none" stroke="${L.c('#2f4f9a')}" stroke-width="22"/><path d="${arch(ARCO.x0 - 24, ARCO.x1 + 24, ARCO.yb, ARCO.yt - 24)}" fill="none" stroke="${L.edge('#2f4f9a')}" stroke-width="1.4"/>`;
    for (const px of [212, 868]) s += K.rect(L, px - 66, 430, 132, 96, '#f6ead6', { rx: 8, shade: 'v' }) + K.text(L, px, 462, 'ESTAÇÃO', 22, '#2f4f9a', { ls: 2 }) + K.text(L, px, 512, 'SÉ', 54, '#2f4f9a');   // nome da estação
    // placas penduradas do teto: direção da linha (azul) e painel LED âmbar
    for (const px of [400, 680]) s += `<line x1="${px}" y1="-20" x2="${px}" y2="150" stroke="${L.c('#6a708a')}" stroke-width="5"/>`;
    // placas com luz própria: cor crua (não recebem o tom azul da noite)
    s += K.rect(L, 330, 150, 420, 104, '#2f4f9a', { raw: true, rx: 12, shade: 'v' }) + K.circ(L, 400, 202, 34, '#e8803a', { raw: true, shade: 'v' }) + K.text(L, 400, 216, '3', 44, '#ffffff', { raw: true }) + K.text(L, 585, 196, 'CENTRO', 40, '#ffffff', { raw: true, ls: 3 }) + K.text(L, 585, 232, '← ← ←', 28, '#bcd0ff', { raw: true, ls: 4 });
    s += K.rect(L, 350, 268, 380, 56, '#12142a', { raw: true, rx: 8, shade: false }) + K.glow(L, 540, 296, 230, 50, L.night ? 0.8 : 0.35) + K.text(L, 540, 306, 'PRÓXIMO TREM  3 MIN', 28, '#ffb347', { raw: true, ls: 2 });
    return CIDADE.fator(CIDADE.PARALAXE.meio, camX, s);
  }

  function coluna(L, x, yBase) {                       // coluna redonda de concreto com base, capitel e plaquinha azul
    const p = P.ppm(yBase), w = 0.6 * p; let s = '';
    s += K.contact(L, x, yBase + 3, w * 1.4, p * 0.22) + K.cast(L, x, yBase, w * 0.9, 3.0 * p, { op: 0.6 });
    s += K.rect(L, x - w / 2, -60, w, yBase + 60, '#c8ccd8', { shade: 'h', tex: 'Conc', edge: true });
    s += `<rect x="${f2(x - w / 2 + w * 0.14)}" y="-60" width="${f2(w * 0.1)}" height="${f2(yBase + 40)}" fill="#fff" opacity="0.2"/>`;
    s += K.rect(L, x - w * 0.6, yBase - 0.16 * p, w * 1.2, 0.16 * p, '#a8aebf', { rx: 5, shade: 'v' }) + K.rect(L, x - w * 0.55, yBase - 0.3 * p, w * 1.1, 0.14 * p, '#b8bdcc', { rx: 5, shade: 'v' });
    s += K.circ(L, x, yBase - 2.1 * p, 0.3 * p, '#2f4f9a', { shade: 'v' }) + K.text(L, x, yBase - 2.1 * p + 0.11 * p, 'M', 0.34 * p, '#ffffff');
    return s;
  }

  function banco(L, sentado) {                          // banco de estação de aço perfurado: {back (atrás do Polo), front (braços, na frente)}
    const { x, y, w } = BENCH, p = P.ppm(y), seat = y - SEAT * p; let back = '', front = '';
    back += K.contact(L, x, y + 3, w * 1.12, p * 0.26) + K.contact(L, x, y + 1, w * 0.8, p * 0.14) + K.cast(L, x, y, w * 0.9, 0.9 * p, { op: 0.8 });
    for (const sg of [-1, 1]) back += K.rect(L, x + sg * w * 0.42 - 0.03 * p, seat, 0.06 * p, SEAT * p, '#4a5068', { shade: 'h', rx: 2 });
    for (const yy of [0.58, 0.40]) back += K.rect(L, x - w / 2 + 0.06 * p, seat - yy * p - 0.03 * p, w - 0.12 * p, 0.14 * p, '#b8c2d4', { rx: 5, shade: 'v' });              // encosto
    back += K.rect(L, x - w / 2, seat - 0.05 * p, w, 0.12 * p, '#c4cddd', { rx: 6, shade: 'v' });                                                                                  // assento
    for (let i = 0; i < 14; i++) back += `<ellipse cx="${f2(x - w / 2 + 0.2 * p + i * (w - 0.4 * p) / 13)}" cy="${f2(seat + 0.01 * p)}" rx="${f2(0.022 * p)}" ry="${f2(0.012 * p)}" fill="#000" opacity="0.22"/>`;
    for (const sg of [-1, 1]) front += K.rect(L, x + sg * (w / 2 - 0.05 * p) - 0.05 * p, seat - 0.3 * p, 0.1 * p, 0.34 * p, '#8a92aa', { rx: 6, shade: 'h' }) + K.rect(L, x + sg * (w / 2 - 0.05 * p) - 0.09 * p, seat - 0.32 * p, 0.18 * p, 0.05 * p, '#a8b0c4', { rx: 4, shade: 'v' });
    return { back, front };
  }

  function luminaria(L, x) {                            // luminária de teto comprida + cone quente + poça no piso
    const o = on(L); let luz = '', corpo = '';
    luz += K.cone(L, x, 54, 120, 420, 1440, o * 0.38) + K.glow(L, x, 1500, 380, 70, o) + K.glow(L, x, 1500, 230, 40, o * 0.8);
    corpo += `<line x1="${x - 90}" y1="-20" x2="${x - 90}" y2="40" stroke="${L.c('#6a708a')}" stroke-width="4"/><line x1="${x + 90}" y1="-20" x2="${x + 90}" y2="40" stroke="${L.c('#6a708a')}" stroke-width="4"/>`;
    corpo += K.rect(L, x - 130, 36, 260, 22, '#4a5068', { rx: 8, shade: 'v' }) + `<rect x="${x - 118}" y="50" width="236" height="10" rx="5" fill="${o > 0.3 ? '#fff4d8' : L.c('#d9d2c0')}"/>` + K.glow(L, x, 58, 200, 40, o);
    return { luz, corpo };
  }

  function renderForeground(ctx, camX = 0, o = {}) {
    const L = CIDADE.light(ctx), actors = o.actors || '', ay = o.actorY != null ? o.actorY : vista.actorY, sentado = !!o.sentado;
    let s = CIDADE.defs(L);
    // plataforma do outro lado, poço dos trilhos (com sleepers e dois trilhos convergentes) e a borda da nossa plataforma com a faixa amarela
    s += K.rect(L, X0, FAR - 4, X1 - X0, 24, '#cfc6b8', { shade: 'v', edge: false }) + K.rect(L, X0, FAR + 8, X1 - X0, 8, '#f2c230', { shade: 'v', edge: false });
    s += `<rect x="${X0}" y="${FAR + 20}" width="${X1 - X0}" height="${EDGE - FAR - 20}" fill="${L.c('#1b1b2b')}"/><rect x="${X0}" y="${FAR + 20}" width="${X1 - X0}" height="${EDGE - FAR - 20}" fill="url(#cgGrain)" opacity="0.9"/>`;
    for (let k = 0; k <= 7; k++) { const t = Math.pow(k / 7, 1.6), y = FAR + 24 + t * (EDGE - FAR - 52), w = 460 + t * 780; s += `<rect x="${f2(540 - w / 2)}" y="${f2(y)}" width="${f2(w)}" height="${f2(5 + t * 9)}" rx="3" fill="${L.c('#5a4638')}"/>`; }
    for (const sg of [-1, 1]) s += `<polygon points="${540 + sg * 64},${FAR + 20} ${540 + sg * 72},${FAR + 20} ${540 + sg * 262},${EDGE - 26} ${540 + sg * 238},${EDGE - 26}" fill="${L.c('#9aa0b4')}"/><polygon points="${540 + sg * 64},${FAR + 20} ${540 + sg * 67},${FAR + 20} ${540 + sg * 244},${EDGE - 26} ${540 + sg * 238},${EDGE - 26}" fill="#fff" opacity="0.28"/>`;
    s += `<rect x="${X0}" y="${EDGE - 28}" width="${X1 - X0}" height="30" fill="${L.c('#8a8fa8')}"/><rect x="${X0}" y="${EDGE - 28}" width="${X1 - X0}" height="30" fill="url(#cgShadeV)"/>`;      // face da borda
    s += `<rect x="${X0}" y="${EDGE - 70}" width="${X1 - X0}" height="50" fill="url(#cgAO)" opacity="0.8"/>`;
    // piso: lajotas cinza-azuladas em perspectiva; faixa amarela de segurança (com relevo) junto à borda
    s += K.floor(L, P, { y0: EDGE, yMax: 1960, colW: 115, a: 0.05, colors: ['#aeb6c6', '#a2abbd'], mode: 'check', grout: '#8c94a8', seed: 5 });
    s += K.rect(L, X0, EDGE, X1 - X0, 56, '#f2c230', { shade: 'v', edge: false });
    for (let xx = X0; xx < X1; xx += 30) for (let q = 0; q < 2; q++) s += `<circle cx="${xx + 15}" cy="${EDGE + 14 + q * 24}" r="5.5" fill="#c99a10" opacity="0.5"/>`;
    s += K.text(L, 300, EDGE + 44, 'CUIDADO COM O VÃO', 26, '#4a3a10', { ls: 3, op: 0.55 }) + K.text(L, 790, EDGE + 44, 'CUIDADO COM O VÃO', 26, '#4a3a10', { ls: 3, op: 0.55 });
    // luzes (cones e poças no piso) e reflexos suaves
    const l1 = luminaria(L, 300), l2 = luminaria(L, 780);
    s += l1.luz + l2.luz;
    for (const rx of [300, 780]) s += `<rect x="${rx - 22}" y="${EDGE + 60}" width="44" height="780" fill="#fff" opacity="${L.night ? 0.05 : 0.07}"/>`;
    const bn = banco(L, sentado), it = [{ y: 1500, svg: coluna(L, 62, 1500) }, { y: 1500, svg: coluna(L, 1018, 1500) }, { y: sentado ? -1 : BENCH.y, svg: bn.back + (sentado ? '' : bn.front) }];
    it.sort((a, b) => a.y - b.y);
    for (const e of it) if (e.y <= ay) s += e.svg;
    s += actors;
    for (const e of it) if (e.y > ay) s += e.svg;
    if (sentado) s += bn.front;
    s += l1.corpo + l2.corpo;
    return CIDADE.fator(CIDADE.PARALAXE.acao, camX, s);
  }

  const seatTop = BENCH.y - SEAT * P.ppm(BENCH.y);
  const vistaSentado = { person: Object.assign(K.sentar(P, BENCH.x, 1486, seatTop), { expr: 'neutral' }), fg: { sentado: true, actorY: 1486 } };
  return { P, vista, vistaSentado, renderBackground, renderMidground, renderForeground };
})();
