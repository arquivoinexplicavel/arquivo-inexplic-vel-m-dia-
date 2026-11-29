// QUARTO DE HOSPITAL — cama hospitalar de lado, suporte de soro, monitor cardíaco com linha âmbar, janela ampla, cortina divisória azul-clara.
// Paleta fria (branco-gelo, azul-claro, cinza-azulado) com âmbar/coral nos monitores. NUNCA verde (nem cortina, nem linha de monitor).
// Plano de ação: o Polo fica no corredor livre em frente à cama (pés em y≈1500, 1,75 m = 402 px).
CIDADE.hospital = (function () {
  const K = CIDADE.kit, P = K.persp(-800, 1500, 230);
  const X0 = -900, X1 = 2000, WALL = 1000, WIN = { x: 420, y: 200, w: 600, h: 570 };
  const vista = { actorX: 700, actorY: 1500, pose: { expr: 'neutral' } };

  function renderBackground(ctx, camX = 0) {                       // a cidade vista pela janela do quarto
    const L = CIDADE.light(ctx), r = rng(91);
    let s = CIDADE.defs(L);
    s += CIDADE.ceu(L, X0, 0, X1, 1000, { astroX: L.dusk ? 760 : 700, astroY: L.night ? 300 : L.dusk ? 640 : 260 });
    s += CIDADE.nuvens(L, ctx.t || 0, X0, X1, [250, 380, 330], { seed: 12 });
    const PAL = ['#f2d27a', '#e8a8b8', '#a8d4e8', '#e8c9a0', '#d8c4e8', '#f0b890'];
    let x = 380;
    while (x < 1100) {
      const w = 90 + r() * 110, h = 120 + r() * 300, col = mix(PAL[Math.floor(r() * PAL.length)], L.haze, 0.2);
      s += K.rect(L, x, 820 - h, w, h + 60, col, { shade: 'h', tex: 'Grain', edge: false });
      for (let yy = 820 - h + 24; yy < 790; yy += 48) for (let xx = x + 14; xx < x + w - 24; xx += 36) s += `<rect x="${f2(xx)}" y="${f2(yy)}" width="18" height="26" rx="2" fill="url(#cg${r() < 0.4 && L.winLit > 0.1 ? 'GlassLit' : 'Glass'})" opacity="0.85"/>`;
      x += w + 8;
    }
    s += `<rect x="380" y="640" width="760" height="200" fill="url(#cgHaze)" opacity="0.55"/>`;
    s += K.tree(L, 520, 850, 330, { pal: 1, seed: 31, shadow: false }) + K.tree(L, 980, 850, 380, { pal: 0, seed: 33, shadow: false });
    return CIDADE.fator(CIDADE.PARALAXE.fundo, camX, s);
  }

  function renderMidground(ctx, camX = 0) {                        // parede branco-gelo com janela, lambri azul-claro, cortina e luminária de leitura
    const L = CIDADE.light(ctx);
    let s = CIDADE.defs(L);
    s += K.parede(L, X0, -80, X1, WALL + 60, [WIN], '#e8eff7');
    s += K.rect(L, X0, 820, X1 - X0, 240, '#b9d0e8', { shade: 'v', edge: false });                                 // lambri
    s += K.rect(L, X0, 808, X1 - X0, 22, '#e2e9f2', { shade: 'v', rx: 4 });                                        // corrimão
    s += `<path d="M ${WIN.x} ${WIN.y} H ${WIN.x + WIN.w} V ${WIN.y + WIN.h} H ${WIN.x} Z" fill="none" stroke="${L.c('#f4f8fc')}" stroke-width="22"/><path d="M ${WIN.x} ${WIN.y} H ${WIN.x + WIN.w} V ${WIN.y + WIN.h} H ${WIN.x} Z" fill="none" stroke="${L.edge('#f4f8fc')}" stroke-width="1.4"/>`;
    s += `<rect x="${WIN.x + WIN.w / 2 - 6}" y="${WIN.y}" width="12" height="${WIN.h}" fill="${L.c('#f4f8fc')}"/><rect x="${WIN.x}" y="${WIN.y + WIN.h * 0.64}" width="${WIN.w}" height="10" fill="${L.c('#f4f8fc')}"/>`;
    s += `<polygon points="${WIN.x + 60},${WIN.y + WIN.h} ${WIN.x + 210},${WIN.y + WIN.h} ${WIN.x + 380},${WIN.y} ${WIN.x + 230},${WIN.y}" fill="#fff" opacity="${L.night ? 0.05 : 0.16}"/>`;
    s += K.rect(L, WIN.x - 30, WIN.y + WIN.h + 14, WIN.w + 60, 20, '#f4f8fc', { rx: 4, shade: 'v' });             // peitoril
    // cortina divisória (azul-clara, com barra coral) pendurada em trilho
    s += K.rect(L, -80, 20, 330, 14, '#8a96ac', { rx: 6 });
    for (let i = 0; i < 9; i++) s += K.rect(L, -60 + i * 30, 34, 30, 720, i % 2 ? '#b7cfea' : '#a6c2e2', { shade: 'h', edge: false });
    s += K.rect(L, -60, 700, 270, 40, '#e8907a', { shade: 'v', edge: false });
    // placa do quarto, cruz, dispensador de álcool e luminária de leitura (cone quente à noite)
    s += K.rect(L, 250, 240, 150, 70, '#f4f8fc', { rx: 8 }) + K.text(L, 325, 288, 'QUARTO 12', 30, '#3c6aa8') + K.rect(L, 296, 330, 56, 56, '#d3e3f4', { rx: 10 }) + K.rect(L, 318, 336, 12, 44, '#e0735a', { rx: 3, shade: false }) + K.rect(L, 302, 352, 44, 12, '#e0735a', { rx: 3, shade: false });
    s += K.rect(L, 380, 560, 34, 54, '#f4f8fc', { rx: 8 }) + K.rect(L, 388, 574, 18, 18, '#e0735a', { rx: 4, shade: false });
    const lx = 180, ly = 600, on = L.night ? 1 : L.dusk * 0.6;
    if (on) s += K.cone(L, lx + 30, ly + 24, 40, 300, 430, on * 0.8) + K.glow(L, lx + 30, ly + 20, 130, 90, on);
    s += K.rect(L, lx - 6, ly - 4, 12, 44, '#aab6c8', { rx: 4, shade: 'h' }) + K.rect(L, lx - 6, ly - 4, 96, 14, '#aab6c8', { rx: 5, shade: 'v' });
    s += K.rect(L, lx + 6, ly + 8, 100, 26, on ? '#ffe6a8' : '#e2e9f2', { raw: on > 0, rx: 10, shade: 'v' }) + (on ? K.glow(L, lx + 56, ly + 22, 90, 40, on) : '');
    return CIDADE.fator(CIDADE.PARALAXE.meio, camX, s);
  }

  function cama(L, x0, y) {                                         // cama hospitalar de lado (cabeceira à esquerda)
    const p = P.ppm(y), W = 2.1 * p, x1 = x0 + W, mt = y - 0.62 * p, mb = y - 0.38 * p; let s = '';
    s += K.contact(L, x0 + W / 2, y + 3, W * 1.1, p * 0.3) + K.contact(L, x0 + W / 2, y + 1, W * 0.8, p * 0.18) + K.cast(L, x0 + W / 2, y, W * 0.8, 0.9 * p, { op: 0.8 });
    s += K.rect(L, x0 + 0.1 * p, y - 0.36 * p, W - 0.2 * p, 0.09 * p, '#b9c6d8', { rx: 4 });                          // estrado
    for (const wx of [0.2, 0.85]) s += K.circ(L, x0 + wx * W, y - 0.09 * p, 0.09 * p, '#3f4a60', { shade: false }) + K.circ(L, x0 + wx * W, y - 0.09 * p, 0.04 * p, '#9aa6b8', { shade: false }) + K.rect(L, x0 + wx * W - 0.02 * p, y - 0.3 * p, 0.04 * p, 0.21 * p, '#9aa6b8', { shade: 'h' });
    s += K.rect(L, x0, y - 1.0 * p, 0.07 * p, 0.7 * p, '#aebccd', { rx: 6, shade: 'h' });                              // cabeceira
    s += K.rect(L, x1 - 0.06 * p, y - 0.78 * p, 0.07 * p, 0.46 * p, '#aebccd', { rx: 6, shade: 'h' });                 // peseira
    s += K.rect(L, x0 + 0.06 * p, mt, W - 0.12 * p, mb - mt, '#e8eef6', { rx: 0.08 * p, shade: 'v', tex: 'Grain' });   // colchão
    s += K.rect(L, x0 + 0.5 * p, mt - 0.1 * p, W - 0.58 * p, 0.2 * p, '#f6f9fc', { rx: 0.1 * p, shade: 'v' });         // lençol/coberta
    s += K.rect(L, x0 + 0.62 * p, mt - 0.02 * p, W - 0.74 * p, 0.05 * p, '#e8907a', { rx: 3, shade: false, edge: false });   // faixa coral na dobra
    s += K.path(L, `M ${f2(x0 + 0.5 * p)} ${f2(mt)} Q ${f2(x0 + 0.5 * p - 0.1 * p)} ${f2(mb)} ${f2(x0 + 0.62 * p)} ${f2(mb + 0.05 * p)} L ${f2(x1 - 0.08 * p)} ${f2(mb + 0.05 * p)} L ${f2(x1 - 0.08 * p)} ${f2(mt)} Z`, '#f6f9fc', { shade: 'v' });
    s += K.rect(L, x0 + 0.1 * p, mt - 0.17 * p, 0.46 * p, 0.2 * p, '#ffffff', { rx: 0.09 * p, shade: 'v' });                // travesseiro
    for (const yy of [0.2, 0.36]) s += K.rect(L, x0 + 0.3 * p, mt - yy * p - 0.06 * p, W - 0.6 * p, 0.035 * p, '#dbe3ee', { rx: 3, shade: 'v' });   // grades laterais
    for (const px of [0.3, 0.75, 1.2]) s += K.rect(L, x0 + px * p + 0.1 * p, mt - 0.4 * p, 0.035 * p, 0.42 * p, '#dbe3ee', { rx: 3, shade: 'h' });
    return s;
  }

  function sustenta(L, x, y) {                                      // suporte de soro: bolsas de soro (azul-gelo) e âmbar, tubo até a cama
    const p = P.ppm(y), top = y - 1.95 * p; let s = '';
    s += K.contact(L, x, y + 2, 0.7 * p, 0.14 * p) + K.cast(L, x, y, 0.05 * p, 1.9 * p, { op: 0.7 });
    for (const sg of [-1, 1]) s += K.circ(L, x + sg * 0.26 * p, y - 0.04 * p, 0.04 * p, '#3f4a60', { shade: false });
    s += K.ell(L, x, y - 0.06 * p, 0.28 * p, 0.04 * p, '#9aa6b8', { shade: 'v' }) + K.rect(L, x - 0.018 * p, top, 0.036 * p, 1.9 * p, '#c3cedc', { shade: 'h' });
    s += K.rect(L, x - 0.2 * p, top - 0.01 * p, 0.4 * p, 0.03 * p, '#c3cedc', { rx: 3 });
    for (const [sg, col, lab] of [[-1, '#d7e8f8', '#3c6aa8'], [1, '#f2b04a', '#8c2f4a']]) {
      const bx = x + sg * 0.17 * p;
      s += `<line x1="${f2(bx)}" y1="${f2(top)}" x2="${f2(bx)}" y2="${f2(top + 0.06 * p)}" stroke="${L.c('#9aa6b8')}" stroke-width="3"/>`;
      s += K.rect(L, bx - 0.075 * p, top + 0.06 * p, 0.15 * p, 0.28 * p, col, { rx: 0.05 * p, shade: 'v' }) + K.rect(L, bx - 0.05 * p, top + 0.15 * p, 0.1 * p, 0.07 * p, lab, { rx: 3, shade: false, edge: false });
    }
    s += `<path d="M ${f2(x - 0.17 * p)} ${f2(top + 0.34 * p)} C ${f2(x - 0.3 * p)} ${f2(top + 0.7 * p)} ${f2(x - 0.5 * p)} ${f2(top + 0.7 * p)} ${f2(x - 0.62 * p)} ${f2(y - 0.74 * p)}" stroke="${L.c('#c9d8ea')}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    return s;
  }

  function monitor(L, x, y, t) {                                    // monitor cardíaco em carrinho: linha âmbar, números e onda coral
    const p = P.ppm(y), mw = 1.0 * p, mh = 0.68 * p, my = y - 1.55 * p, on = 1; let s = '';
    s += K.contact(L, x, y + 2, 0.8 * p, 0.14 * p) + K.cast(L, x, y, 0.06 * p, 1.4 * p, { op: 0.7 });
    for (const sg of [-1, 1]) s += K.circ(L, x + sg * 0.3 * p, y - 0.05 * p, 0.045 * p, '#3f4a60', { shade: false });
    s += K.ell(L, x, y - 0.07 * p, 0.32 * p, 0.045 * p, '#aab6c8', { shade: 'v' }) + K.rect(L, x - 0.025 * p, my + mh, 0.05 * p, 1.5 * p - mh - 0.05 * p, '#c3cedc', { shade: 'h' });
    s += K.glow(L, x, my + mh / 2, mw * 1.1, mh * 1.0, L.night ? 0.95 : 0.4);
    s += K.rect(L, x - mw / 2, my, mw, mh, '#3a4258', { rx: 0.05 * p, shade: 'v' }) + K.rect(L, x - mw / 2 + 0.04 * p, my + 0.04 * p, mw - 0.08 * p, mh - 0.08 * p, '#10172a', { raw: true, rx: 0.03 * p, shade: false, edge: false });
    const sx = x - mw / 2 + 0.07 * p, sw = mw * 0.56, sy = my + mh * 0.34;
    let d = ''; for (let i = 0; i <= 60; i++) { const u = i / 60, ph = ((u * 3 - (t || 0) * 0.5) % 1 + 1) % 1; let v = 0; if (ph > 0.40 && ph < 0.44) v = -(ph - 0.40) / 0.04 * 0.9; else if (ph >= 0.44 && ph < 0.50) v = -0.9 + (ph - 0.44) / 0.06 * 1.7; else if (ph >= 0.50 && ph < 0.54) v = 0.8 - (ph - 0.50) / 0.04 * 0.8; else if (ph > 0.70 && ph < 0.82) v = -0.22 * Math.sin((ph - 0.70) / 0.12 * Math.PI); d += (i ? ' L ' : 'M ') + f2(sx + u * sw) + ' ' + f2(sy + v * mh * 0.24); }
    s += `<path d="${d}" stroke="#ffb347" stroke-width="3.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
    s += `<path d="M ${f2(sx)} ${f2(my + mh * 0.74)} q ${f2(sw * 0.12)} ${f2(-mh * 0.16)} ${f2(sw * 0.25)} 0 t ${f2(sw * 0.25)} 0 t ${f2(sw * 0.25)} 0 t ${f2(sw * 0.25)} 0" stroke="#ff7a6a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    s += K.text(L, x + mw * 0.34, my + mh * 0.46, '72', mh * 0.32, '#ffb347', { raw: true }) + K.text(L, x + mw * 0.34, my + mh * 0.62, 'BPM', mh * 0.11, '#ff7a6a', { raw: true }) + K.text(L, x + mw * 0.34, my + mh * 0.84, '98%', mh * 0.18, '#ffd0a0', { raw: true });
    s += `<path d="M ${f2(x - 0.25 * p)} ${f2(my + mh)} C ${f2(x - 0.8 * p)} ${f2(my + mh + 0.2 * p)} ${f2(x - 1.0 * p)} ${f2(y - 1.0 * p)} ${f2(x - 1.15 * p)} ${f2(y - 0.62 * p)}" stroke="${L.c('#3f4a60')}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    return s;
  }

  function renderForeground(ctx, camX = 0, o = {}) {
    const L = CIDADE.light(ctx), actors = o.actors || '', ay = o.actorY != null ? o.actorY : vista.actorY;
    let s = CIDADE.defs(L);
    s += `<rect x="${X0}" y="${WALL - 110}" width="${X1 - X0}" height="110" fill="url(#cgAOUp)"/><rect x="${X0}" y="${WALL - 4}" width="${X1 - X0}" height="100" fill="url(#cgAO)"/>`;
    s += K.floor(L, P, { y0: WALL, yMax: 1960, colW: 100, a: 0.05, colors: ['#dce6f1', '#d1deec'], mode: 'check', grout: '#c0cfe0', seed: 4 });
    s += K.rect(L, X0, WALL - 2, X1 - X0, 14, '#eef3f9', { shade: 'v', edge: false });
    if (L.beam) s += K.beam(L, 520, 1010, 260, 560, L.dusk ? -400 : -280, 1) + K.beam(L, 800, 1010, 160, 560, L.dusk ? -400 : -280, 0.8);
    s += `<ellipse cx="760" cy="1560" rx="200" ry="520" fill="#fff" opacity="${L.night ? 0.05 : 0.09}"/>`;           // reflexo suave no piso
    const it = [{ y: 1290, svg: cama(L, 10, 1290) }, { y: 1250, svg: sustenta(L, 580, 1300) }, { y: 1110, svg: monitor(L, 880, 1110, ctx.t) }];
    it.sort((a, b) => a.y - b.y);
    for (const e of it) if (e.y <= ay) s += e.svg;
    s += actors;
    for (const e of it) if (e.y > ay) s += e.svg;
    return CIDADE.fator(CIDADE.PARALAXE.acao, camX, s);
  }

  return { P, vista, renderBackground, renderMidground, renderForeground };
})();
