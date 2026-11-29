// ESCRITÓRIO / SALA DE INVESTIGAÇÃO DO POLO — mesa com luminária (cone quente à noite), cadeira de escritório, quadro de cortiça com fotos, notas e fios vermelhos
// ligando as pistas, arquivo metálico e janela com persiana. O Polo senta atrás da mesa: a cadeira vai ATRÁS dele e a mesa (com a luminária) NA FRENTE.
CIDADE.escritorio = (function () {
  const K = CIDADE.kit, P = K.persp(-800, 1500, 230);
  const X0 = -900, X1 = 2000, WALL = 1000, WIN = { x: 640, y: 230, w: 380, h: 560 };
  const MESA = { x: 560, y: 1410 }, CAD = { x: 560, y: 1406 }, SEAT = 0.30, MESA_H = 0.46;
  const vista = { actorX: 880, actorY: 1520, pose: { expr: 'worried' } };

  function renderBackground(ctx, camX = 0) {                       // a cidade vista entre as frestas da persiana
    const L = CIDADE.light(ctx), r = rng(121);
    let s = CIDADE.defs(L);
    s += CIDADE.ceu(L, X0, 0, X1, 1000, { astroX: 880, astroY: L.dusk ? 720 : 330 });
    s += CIDADE.nuvens(L, ctx.t || 0, X0, X1, [330, 470], { seed: 9 });
    const far = mix(L.hazeFar, '#ffffff', L.night ? 0.01 : 0.1); let x = 600;
    while (x < 1100) {
      const w = 60 + r() * 80, h = 160 + r() * 360;
      s += K.rect(L, x, 860 - h, w, h + 60, far, { raw: true, edge: false, shade: 'h' });
      if (L.winLit > 0.1) for (let yy = 860 - h + 18; yy < 840; yy += 28) for (let xx = x + 9; xx < x + w - 12; xx += 20) if (r() < 0.34 * L.winLit) s += `<rect x="${f2(xx)}" y="${f2(yy)}" width="8" height="12" fill="${L.warm}" opacity="${f2(0.5 + r() * 0.5)}"/>`;
      x += w + r() * 8;
    }
    s += `<rect x="600" y="640" width="520" height="240" fill="url(#cgHaze)" opacity="0.7"/>`;
    return CIDADE.fator(CIDADE.PARALAXE.fundo, camX, s);
  }

  function cortica(L) {                                             // quadro de cortiça: fotos, notas, fios vermelhos e alfinetes
    const bx = 70, by = 240, bw = 430, bh = 390, r = rng(123); let s = '';
    s += K.rect(L, bx - 14, by - 14, bw + 28, bh + 28, '#6b4a34', { rx: 8, tex: 'Wood', shade: 'v' }) + K.rect(L, bx, by, bw, bh, '#c8955a', { rx: 4, shade: 'v', tex: 'Conc', texOp: 0.9 });
    for (let i = 0; i < 70; i++) s += `<circle cx="${f2(bx + 6 + r() * (bw - 12))}" cy="${f2(by + 6 + r() * (bh - 12))}" r="${f2(1 + r() * 2.4)}" fill="${r() < 0.5 ? '#8a5a30' : '#e0b27a'}" opacity="0.5"/>`;
    const pins = [[150, 330], [290, 310], [420, 350], [200, 470], [350, 480], [440, 560], [120, 570]];
    const paper = (x, y, w, h, c, rot, txt) => `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">` + K.rect(L, x, y, w, h, c, { shade: 'v', rx: 3 }) + (txt ? K.text(L, x + w / 2, y + h * 0.64, txt, Math.min(30, w * 0.4), '#7a2e22') : `<line x1="${x + 10}" y1="${y + 18}" x2="${x + w - 10}" y2="${y + 18}" stroke="#000" stroke-width="3" opacity="0.2"/><line x1="${x + 10}" y1="${y + 34}" x2="${x + w - 24}" y2="${y + 34}" stroke="#000" stroke-width="3" opacity="0.2"/>`) + '</g>';
    const foto = (x, y, w, h, rot, k) => `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">` + K.rect(L, x, y, w, h, '#f6ead6', { shade: 'v', rx: 2 }) + K.rect(L, x + 6, y + 6, w - 12, h - 22, k % 2 ? '#8da4cf' : '#c9a0a0', { shade: false, rx: 2 }) + K.circ(L, x + w / 2, y + h * 0.4, w * 0.16, '#3a3448', { shade: false, edge: false }) + K.path(L, `M ${x + w * 0.22} ${y + h - 16} Q ${x + w / 2} ${y + h * 0.48} ${x + w * 0.78} ${y + h - 16} Z`, '#3a3448', { shade: false, edge: false }) + '</g>';
    s += paper(100, 270, 90, 70, '#f2d27a', -6, 'R$ 10?') + foto(250, 268, 96, 116, 4, 0) + paper(370, 280, 100, 76, '#f59a82', 5, 'ONDE?') + foto(120, 420, 92, 112, -5, 1) + paper(300, 430, 104, 76, '#a8d4e8', -3, '3 DIAS') + paper(400, 520, 80, 90, '#f6ead6', 6, '') + foto(130, 520, 84, 100, 3, 0);
    let d = ''; pins.forEach((p, i) => d += (i ? ' L ' : 'M ') + p[0] + ' ' + p[1]); d += ` L ${pins[2][0]} ${pins[2][1]} L ${pins[5][0]} ${pins[5][1]} M ${pins[1][0]} ${pins[1][1]} L ${pins[4][0]} ${pins[4][1]} L ${pins[6][0]} ${pins[6][1]}`;
    s += `<path d="${d}" stroke="${L.c('#d8453a')}" stroke-width="3.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" stroke="#fff" stroke-width="1" fill="none" opacity="0.18" transform="translate(-1 -1)"/>`;
    pins.forEach((p, i) => s += K.circ(L, p[0], p[1], 7, i % 2 ? '#3c6aa8' : '#d8453a', { shade: 'v' }) + `<circle cx="${p[0] - 2}" cy="${p[1] - 2}" r="2" fill="#fff" opacity="0.7"/>`);
    return s;
  }

  function renderMidground(ctx, camX = 0) {                        // parede azul-ardósia com janela e persiana, cortiça, lambri de madeira
    const L = CIDADE.light(ctx);
    let s = CIDADE.defs(L);
    s += K.parede(L, X0, -80, X1, WALL + 60, [WIN], '#5d6f94');
    s += K.rect(L, X0, 840, X1 - X0, 220, '#6b4a34', { tex: 'Wood', shade: 'v', edge: false }) + K.rect(L, X0, 828, X1 - X0, 18, '#8a5a3a', { shade: 'v', rx: 3 });
    s += K.rect(L, X0, 150, X1 - X0, 14, '#4a5a78', { shade: 'v', edge: false, op: 0.8 });
    s += `<path d="M ${WIN.x} ${WIN.y} h ${WIN.w} v ${WIN.h} h ${-WIN.w} Z" fill="none" stroke="${L.c('#2a2e44')}" stroke-width="22"/><path d="M ${WIN.x} ${WIN.y} h ${WIN.w} v ${WIN.h} h ${-WIN.w} Z" fill="none" stroke="${L.edge('#2a2e44')}" stroke-width="1.4"/>`;
    // persiana: ripas horizontais (fechadas em cima, abertas embaixo, com a cidade aparecendo entre as ripas)
    for (let i = 0, y = WIN.y + 4; y < WIN.y + WIN.h - 8; i++) { const gap = 6 + (y - WIN.y) / WIN.h * 22, h = 13; s += K.rect(L, WIN.x + 2, y, WIN.w - 4, h, '#d9cfbf', { shade: 'v', rx: 2 }); y += h + gap * (i < 5 ? 0.15 : 1); }
    s += `<line x1="${WIN.x + WIN.w - 30}" y1="${WIN.y}" x2="${WIN.x + WIN.w - 30}" y2="${WIN.y + WIN.h + 60}" stroke="${L.c('#f6ead6')}" stroke-width="3"/><circle cx="${WIN.x + WIN.w - 30}" cy="${WIN.y + WIN.h + 64}" r="7" fill="${L.c('#f6ead6')}"/>`;
    s += K.rect(L, WIN.x - 26, WIN.y + WIN.h + 10, WIN.w + 52, 18, '#2a2e44', { rx: 4, shade: 'v' });
    s += cortica(L);
    return CIDADE.fator(CIDADE.PARALAXE.meio, camX, s);
  }

  function arquivo(L, x, y) {                                       // arquivo metálico de 4 gavetas
    const p = P.ppm(y), w = 0.5 * p, h = 1.35 * p; let s = '';
    s += K.contact(L, x, y + 3, w * 1.4, p * 0.2) + K.cast(L, x, y, w * 0.9, h, { op: 0.8 });
    s += K.rect(L, x - w / 2, y - h, w, h, '#8c9ab0', { rx: 5, shade: 'h' });
    for (let i = 0; i < 4; i++) { const gy = y - h + 6 + i * (h - 12) / 4; s += K.rect(L, x - w / 2 + 6, gy, w - 12, (h - 12) / 4 - 6, '#a3b0c6', { rx: 4, shade: 'v' }) + K.rect(L, x - w * 0.18, gy + 8, w * 0.36, 0.05 * p, '#f6ead6', { rx: 2, shade: false }) + K.rect(L, x - w * 0.2, gy + (h - 12) / 4 - 24, w * 0.4, 0.035 * p, '#5a6580', { rx: 4, shade: 'v' }); }
    s += K.rect(L, x - w / 2 - 3, y - h - 5, w + 6, 8, '#a3b0c6', { rx: 4, shade: 'v' }) + K.rect(L, x - w * 0.4, y - h - 0.2 * p, w * 0.8, 0.2 * p, '#e8c9a0', { rx: 3 }) + K.rect(L, x - w * 0.35, y - h - 0.34 * p, w * 0.7, 0.15 * p, '#e0735a', { rx: 3 });
    return s;
  }

  function cadeiraEsc(L) {                                          // cadeira de escritório: encosto alto, braços e base (vai atrás do Polo)
    const { x, y } = CAD, p = P.ppm(y), w = 0.82 * p, seat = y - SEAT * p; let s = '';
    s += K.contact(L, x, y + 3, w * 1.1, p * 0.2);
    s += K.rect(L, x - 0.03 * p, seat, 0.06 * p, SEAT * p - 0.05 * p, '#3a3448', { shade: 'h' }) + K.ell(L, x, y - 0.03 * p, 0.34 * p, 0.05 * p, '#3a3448', { shade: 'v' });
    s += K.rect(L, x - w / 2, seat - 0.95 * p, w, 0.88 * p, '#9a4a74', { rx: 0.18 * p, shade: 'v', tex: 'Rug', texOp: 0.5 }) + K.rect(L, x - w / 2 + 0.07 * p, seat - 0.85 * p, w - 0.14 * p, 0.6 * p, '#b0608a', { rx: 0.12 * p, shade: false, edge: false, op: 0.6 });
    for (const sg of [-1, 1]) s += K.rect(L, x + sg * (w / 2 + 0.02 * p) - 0.03 * p, seat - 0.28 * p, 0.06 * p, 0.26 * p, '#3a3448', { rx: 3, shade: 'h' }) + K.rect(L, x + sg * (w / 2 + 0.02 * p) - 0.07 * p, seat - 0.3 * p, 0.14 * p, 0.05 * p, '#4a4258', { rx: 4, shade: 'v' });
    return s;
  }

  function mesa(L) {                                                // mesa, objetos e luminária de mesa (cone quente à noite); tudo vai NA FRENTE do Polo
    const { x, y } = MESA, p = P.ppm(y), w = 2.0 * p, top = y - MESA_H * p; let s = '';
    s += K.contact(L, x, y + 4, w * 1.1, p * 0.26) + K.cast(L, x, y, w * 0.9, MESA_H * p, { op: 0.8 });
    s += K.rect(L, x - w / 2 + 0.04 * p, top, w - 0.08 * p, MESA_H * p, '#8a5a3a', { tex: 'Wood', shade: 'v' });
    for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) s += K.rect(L, x + sg * (w / 2 - 0.3 * p) - 0.22 * p, top + 0.06 * p + i * (MESA_H * p - 0.1 * p) / 3, 0.44 * p, (MESA_H * p - 0.1 * p) / 3 - 5, '#7a4a2e', { rx: 4, shade: 'v' }) + K.rect(L, x + sg * (w / 2 - 0.3 * p) - 0.07 * p, top + 0.12 * p + i * (MESA_H * p - 0.1 * p) / 3, 0.14 * p, 0.03 * p, '#e8c860', { rx: 2, shade: false, edge: false });
    s += K.rect(L, x - w / 2 - 0.03 * p, top - 0.07 * p, w + 0.06 * p, 0.1 * p, '#a8704a', { rx: 4, tex: 'Wood', shade: 'v' });
    const ty = top - 0.07 * p;
    s += K.rect(L, x - w * 0.42, ty - 0.03 * p, 0.5 * p, 0.03 * p, '#f6ead6', { rx: 2, shade: false }) + K.rect(L, x - w * 0.4, ty - 0.06 * p, 0.46 * p, 0.03 * p, '#f2d27a', { rx: 2, shade: false });                 // papéis
    s += K.rect(L, x - w * 0.16, ty - 0.12 * p, 0.1 * p, 0.12 * p, '#e0735a', { rx: 4 }) + `<path d="M ${f2(x - w * 0.06)} ${f2(ty - 0.09 * p)} q 0.05 0 0.03 0.06" stroke="${L.c('#e0735a')}" stroke-width="4" fill="none"/>`;   // caneca
    s += K.circ(L, x - w * 0.3, ty - 0.1 * p, 0.07 * p, '#9fcdee', { raw: true, shade: 'v' }) + `<circle cx="${f2(x - w * 0.3)}" cy="${f2(ty - 0.1 * p)}" r="${f2(0.07 * p)}" fill="none" stroke="${L.c('#8a5a3a')}" stroke-width="5"/>` + K.rect(L, x - w * 0.3 + 0.06 * p, ty - 0.06 * p, 0.14 * p, 0.03 * p, '#8a5a3a', { rx: 2, shade: false, edge: false });   // lupa
    // luminária de mesa à direita: base, braço articulado, cúpula e cone de luz sobre os papéis
    const lx = x + w * 0.32, on = L.night ? 1 : L.dusk * 0.5;
    if (on) s += K.cone(L, lx - 36, ty - 0.52 * p, 50, 0.9 * p, 0.55 * p, on * 0.95) + K.glow(L, lx - 40, ty - 0.2 * p, 0.7 * p, 0.3 * p, on) + K.glow(L, lx - 60, ty + 0.02 * p, 0.9 * p, 0.1 * p, on);
    s += K.ell(L, lx, ty - 0.01 * p, 0.12 * p, 0.025 * p, '#3a3448', { shade: 'v' }) + `<path d="M ${f2(lx)} ${f2(ty)} L ${f2(lx - 0.05 * p)} ${f2(ty - 0.3 * p)} L ${f2(lx - 0.2 * p)} ${f2(ty - 0.5 * p)}" stroke="${L.c('#4a4258')}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += K.path(L, `M ${f2(lx - 0.3 * p)} ${f2(ty - 0.5 * p)} L ${f2(lx - 0.1 * p)} ${f2(ty - 0.5 * p)} L ${f2(lx - 0.05 * p)} ${f2(ty - 0.4 * p)} L ${f2(lx - 0.35 * p)} ${f2(ty - 0.4 * p)} Z`, on ? '#ffd890' : '#d9a23a', { raw: on > 0, shade: 'v' }) + (on ? K.glow(L, lx - 0.2 * p, ty - 0.45 * p, 0.28 * p, 0.14 * p, on) : '');
    return s;
  }

  function renderForeground(ctx, camX = 0, o = {}) {
    const L = CIDADE.light(ctx), actors = o.actors || '', ay = o.actorY != null ? o.actorY : vista.actorY, sentado = !!o.sentado;
    let s = CIDADE.defs(L);
    s += `<rect x="${X0}" y="${WALL - 110}" width="${X1 - X0}" height="110" fill="url(#cgAOUp)"/>`;
    s += K.floor(L, P, { y0: WALL, yMax: 1960, colW: 34, a: 0.05, colors: ['#5a4636', '#4e3c2e', '#614c3a', '#54402f'], mode: 'plank', seed: 8 });
    s += `<rect x="${X0}" y="${WALL - 4}" width="${X1 - X0}" height="100" fill="url(#cgAO)"/>`;
    if (L.night) for (let i = 0; i < 5; i++) s += `<polygon points="${[[560 + i * 70, 1030], [592 + i * 70, 1030], [330 + i * 70, 1500], [298 + i * 70, 1500]].map(q => q.join(',')).join(' ')}" fill="#9fb4ff" opacity="0.06"/>`;     // luz lunar entre as ripas
    else if (L.beam) for (let i = 0; i < 5; i++) s += K.beam(L, 600 + i * 62, 1030, 26, 470, L.dusk ? -420 : -300, 0.9);
    // tapete escuro sob a mesa (trapezoide em perspectiva)
    { const yF = 1240, yN = 1740, hw = y => 1.9 * 230 * P.s(y), cx = 560; const pts = k => [[cx - hw(yF) * k, yF], [cx + hw(yF) * k, yF], [cx + hw(yN) * k, yN], [cx - hw(yN) * k, yN]];
      s += K.poly(L, pts(1), '#2f3a58', { shade: 'v', tex: 'Rug', edge: true }) + K.poly(L, pts(0.88).map((q, i) => [q[0], i < 2 ? yF + 24 : yN - 24]), '#3b4a72', { shade: 'v', tex: 'Rug', edge: false }); }
    const lat = K.rect(L, 0, 0, 0, 0, '#000', { edge: false, shade: false });
    const it = [{ y: 1180, svg: arquivo(L, 90, 1180) + arquivo(L, 196, 1180) }, { y: sentado ? -1 : CAD.y, svg: cadeiraEsc(L) }, { y: MESA.y, svg: mesa(L) },
      { y: 1930, svg: K.planta(L, 1010, 1945, 300, { pal: 0, seed: 17, n: 5, leaf: 0.8 }) }];
    it.sort((a, b) => a.y - b.y);
    for (const e of it) if (e.y <= ay) s += e.svg;
    s += actors;
    for (const e of it) if (e.y > ay) s += e.svg;
    return CIDADE.fator(CIDADE.PARALAXE.acao, camX, s);
  }

  const cp = P.ppm(CAD.y), seatTop = CAD.y - SEAT * cp;
  const vistaSentado = { person: Object.assign(K.sentar(P, CAD.x, 1402, seatTop), { expr: 'worried' }), fg: { sentado: true, actorY: 1402 } };
  return { P, vista, vistaSentado, renderBackground, renderMidground, renderForeground };
})();
