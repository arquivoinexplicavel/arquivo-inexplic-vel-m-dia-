// RUA PRINCIPAL — calçada e asfalto em perspectiva, fachadas de lojas/casas, prédios altos atrás, postes e árvores no meio-fio.
// Plano de ação: o Polo anda na calçada (pés em y≈1190, 1,75 m = 298 px). Portas de 2,1 m = 320 px; carro de 4,2 m = 880 px na altura dele.
CIDADE.rua = (function () {
  const K = CIDADE.kit, P = K.persp(-200, 1190, 170);
  const X0 = -1000, X1 = 2100, WALL = 1040, CURB = 1230, ROAD = 1262;
  const PAL = ['#f2d27a', '#e8a8b8', '#a8d4e8', '#e8c9a0', '#f0b890', '#d8c4e8', '#f4c4a0', '#b8cce0', '#e6dcc4'];
  const SHOPS = ['PADARIA', 'MERCADO', 'BARBEARIA', 'CORREIO', 'FARMÁCIA', 'BAZAR', 'LIVRARIA', 'FLORES', 'SORVETES', 'LANCHES', 'ÓTICA'];
  const vista = { actorX: 540, actorY: 1190, pose: { side: true, face: 1, walk: 0.6, expr: 'neutral' } };
  const lighter = c => mix(c, '#ffffff', 0.35), darker = (c, k = 0.18) => mix(c, '#3a2a40', k);

  // janelinha leve para prédios distantes; a variação vem de um hash da posição (não mexe no sorteio do layout)
  function mw(L, x, y, w, h, lit) {
    const v = (Math.floor(x) * 31 + Math.floor(y) * 17 + Math.floor(x / 7) * 5) % 23, V = v < 0 ? v + 23 : v;
    let s = '';
    if (lit && L.winLit > 0.1) s += `<rect x="${f2(x)}" y="${f2(y)}" width="${w}" height="${h}" rx="2" fill="url(#cgGlassLit)" opacity="${f2(Math.max(0.6, L.winLit))}"/>`;
    else s += `<rect x="${f2(x)}" y="${f2(y)}" width="${w}" height="${h}" rx="2" fill="url(#cgGlass)" opacity="0.9"/>`;
    if (V < 2) s += `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w * 0.58)}" height="${h}" rx="2" fill="${L.c('#f3d6dc')}" opacity="0.9"/><rect x="${f2(x + w * 0.74)}" y="${f2(y)}" width="${f2(w * 0.26)}" height="${h}" rx="2" fill="${L.c('#f3d6dc')}" opacity="0.7"/>`;   // cortina rosa
    else if (V === 2 || V === 3) { s += `<rect x="${f2(x)}" y="${f2(y)}" width="${w}" height="${h}" rx="2" fill="${L.c('#c89a6a')}"/>`; for (let q = 1; q < 6; q++) s += `<line x1="${f2(x)}" y1="${f2(y + q * h / 6)}" x2="${f2(x + w)}" y2="${f2(y + q * h / 6)}" stroke="#000" stroke-width="1.6" opacity="0.18"/>`; }   // persiana fechada
    else if (V === 4 || V === 5) s += `<rect x="${f2(x)}" y="${f2(y)}" width="${w}" height="${h}" rx="2" fill="${L.c('#6f9fcf')}" opacity="0.55"/>`;                                                        // vidro de outro tom
    else if (V === 6) s += `<rect x="${f2(x + w * 0.1)}" y="${f2(y + h * 0.55)}" width="${f2(w * 0.8)}" height="${f2(h * 0.45)}" rx="2" fill="${L.c('#e8c9a0')}" opacity="0.8"/>`;                         // parapeito/roupa no varal
    return s;
  }

  function renderBackground(ctx, camX = 0) {
    const L = CIDADE.light(ctx), r = rng(17);
    let s = CIDADE.defs(L);
    s += CIDADE.ceu(L, X0, 0, X1, 1100, { astroX: L.dusk ? 800 : L.night ? 800 : 230, astroY: L.dusk ? 800 : 330 });
    s += CIDADE.nuvens(L, ctx.t || 0, X0, X1, [210, 330, 170, 420], { seed: 4 });
    // linha de horizonte: silhueta de prédios distantes (névoa)
    let x = X0;
    const far = mix(L.hazeFar, '#ffffff', L.night ? 0.02 : 0.12);
    while (x < X1) {
      const w = 90 + r() * 120, h = 160 + r() * 420;
      s += K.rect(L, x, 900 - h, w, h + 160, far, { raw: true, edge: false, shade: 'h', op: 0.95 });
      if (L.night || L.dusk) for (let yy = 900 - h + 24; yy < 880; yy += 38) for (let xx = x + 14; xx < x + w - 14; xx += 26) if (r() < 0.22 * (L.night ? 1 : 0.4)) s += `<rect x="${f2(xx)}" y="${f2(yy)}" width="9" height="13" fill="${L.warm}" opacity="0.75"/>`;
      x += w + r() * 14;
    }
    s += `<rect x="${X0}" y="520" width="${X1 - X0}" height="400" fill="url(#cgHaze)" opacity="0.8"/>`;
    return CIDADE.fator(CIDADE.PARALAXE.fundo, camX, s);
  }

  function renderMidground(ctx, camX = 0) {
    const L = CIDADE.light(ctx), r = rng(21);
    let s = CIDADE.defs(L), x = X0 - 40;
    while (x < X1) {
      const w = 210 + r() * 120, h = 640 + r() * 980, base = 1010, col = mix(PAL[Math.floor(r() * PAL.length)], L.haze, L.night ? 0.1 : 0.30);
      s += K.rect(L, x, base - h, w, h + 40, col, { shade: 'h', tex: 'Conc', texOp: 0.8 });
      s += K.rect(L, x - 5, base - h - 20, w + 10, 22, lighter(col), { shade: 'v' });
      for (let yy = base - h + 70; yy < base - 150; yy += 150) for (let xx = x + 26; xx < x + w - 50; xx += 72) s += mw(L, xx, yy, 44, 72, r() < 0.38);
      if (r() < 0.4) { const tx = x + w * 0.3, ty = base - h - 20; s += K.rect(L, tx, ty - 70, 60, 70, darker(col, 0.3), { rx: 6 }) + K.rect(L, tx - 6, ty - 84, 72, 18, darker(col, 0.4), { rx: 8 }); }
      x += w + r() * 24;
    }
    s += `<rect x="${X0}" y="420" width="${X1 - X0}" height="640" fill="url(#cgHaze)" opacity="${L.night ? 0.55 : 0.45}"/>`;
    return CIDADE.fator(CIDADE.PARALAXE.meio, camX, s);
  }

  // uma loja/casa da fileira principal (plano da parede: 152 px/m)
  let nomeSeq = 0;
  function loja(L, x, w, r, fix) {
    const pm = P.ppm(WALL), story = 2.9 * pm, col = PAL[Math.floor(r() * PAL.length)], rc = r(), rs = r(), casa = fix ? fix[0] === 'casa' : rc < 0.24, stories = fix ? fix[1] : (casa ? 1 : (rs < 0.55 ? 2 : 1));
    const top = WALL - stories * story; let s = '';
    s += K.rect(L, x, top, w, stories * story + 6, col, { shade: 'h', tex: 'Grain', texOp: 0.9 });
    s += K.rect(L, x, WALL - 70, w, 70, darker(col, 0.24), { shade: 'v', tex: 'Conc', edge: false });
    if (casa) {
      s += K.poly(L, [[x - 16, top], [x + w + 16, top], [x + w * 0.82, top - 130], [x + w * 0.18, top - 130]], '#c8604a', { shade: 'v', tex: 'Brick' });
      s += K.rect(L, x - 16, top - 8, w + 32, 14, '#a8483a', { rx: 3 });
      const dw = 130; s += K.rect(L, x + w / 2 - dw / 2, WALL - 320, dw, 320, '#8a5a3a', { rx: 6, tex: 'Wood', texOp: 0.9 }) + K.rect(L, x + w / 2 - dw / 2 + 18, WALL - 290, dw - 36, 120, '#9fcdee', { shade: false, raw: false }) + K.circ(L, x + w / 2 + dw / 2 - 20, WALL - 150, 7, '#e8c860', { shade: false });
      for (const sx of [0.16, 0.7]) s += K.win(L, x + w * sx, WALL - 320, w * 0.14, 150, { lit: r() < 0.5, curtain: '#e8a8b8' });
      s += K.contact(L, x + w / 2, WALL + 4, w * 0.9, 18, 0.8);
      return s;
    }
    s += K.rect(L, x - 8, top - 24, w + 16, 26, lighter(col), { shade: 'v' });      // platibanda
    s += K.rect(L, x - 8, top - 4, w + 16, 8, darker(col, 0.15), { edge: false, shade: false, op: 0.6 });
    // térreo: placa, toldo, vitrine, porta
    const gTop = WALL - story, rn = Math.floor(r() * SHOPS.length), nome = (fix && fix[2]) || SHOPS[(rn + 3 * (++nomeSeq)) % SHOPS.length], c1 = ['#d8584a', '#3c6aa8', '#e8a53a', '#a8487a'][Math.floor(r() * 4)];
    s += K.rect(L, x + 18, gTop + 16, w - 36, 46, mix(c1, '#2a2233', 0.35), { rx: 8 }) + K.text(L, x + w * ((fix && fix[3]) || 0.5), gTop + 50, nome, Math.min(40, (w - 60) / (nome.length * 0.62)), '#fff6e0', { ls: 3 });
    const dw = 138, ww = w - dw - 76, wx = x + dw + 50;
    s += K.win(L, wx, WALL - 310, ww, 210, { lit: r() < 0.7, frame: '#f4eadc', bars: ww > 150 });
    s += K.awning(L, wx - 12, WALL - 372, ww + 24, 52, c1, '#fff6e8');
    s += K.rect(L, x + 22, WALL - 322, dw, 322, '#7a5a42', { rx: 5, tex: 'Wood', texOp: 0.9 }) + K.rect(L, x + 38, WALL - 296, dw - 32, 140, '#a9d3ee', { shade: false, rx: 3 }) + `<rect x="${x + 38}" y="${WALL - 296}" width="${dw - 32}" height="140" rx="3" fill="url(#cgGlass)"/>` + K.circ(L, x + dw + 2, WALL - 150, 7, '#e8c860', { shade: false });
    // andar(es) superior(es)
    for (let st = 1; st < stories; st++) {
      const sy = WALL - (st + 1) * story;
      const n = w > 380 ? 3 : 2;
      for (let i = 0; i < n; i++) { const ww2 = 76, wx2 = x + (i + 0.5) * w / n - ww2 / 2; s += K.win(L, wx2, sy + 120, ww2, 150, { lit: r() < 0.45, curtain: r() < 0.5 ? '#e8a8b8' : null }); if (i === 1 && r() < 0.6) { s += `<rect x="${f2(wx2 - 22)}" y="${f2(sy + 262)}" width="${ww2 + 44}" height="8" fill="${L.c('#5a566a')}"/>` + Array.from({ length: 9 }, (_, k) => `<rect x="${f2(wx2 - 20 + k * ((ww2 + 40) / 8))}" y="${f2(sy + 222)}" width="3" height="40" fill="${L.c('#5a566a')}"/>`).join(''); } }
      s += K.rect(L, x, sy + story - 10, w, 12, lighter(col), { edge: false, shade: false, op: 0.7 });
    }
    return s;
  }

  function renderForeground(ctx, camX = 0, o = {}) {
    const L = CIDADE.light(ctx), actors = o.actors || '', ay = o.actorY != null ? o.actorY : vista.actorY, r = rng(33);
    nomeSeq = 0;                                   // determinístico: o mesmo quadro sempre gera os mesmos nomes
    let s = CIDADE.defs(L), x = X0 - 200;
    const ORDEM = [['loja', 2, 'PADARIA', 0.70], ['loja', 1, 'LIVRARIA'], ['casa', 1]];   // o que aparece no enquadramento padrão (x ≈ 0–1080)
    let i = 0;
    for (x = -30 - 380 * 3; x < -30; i++) { const w = 330 + r() * 110; s += loja(L, x, w, r, i % 3 === 0 ? ['casa', 1] : null); x += w + 2; }   // lado esquerdo, fora do quadro
    x = -30; i = 0;
    while (x < X1) { const w = i < 3 ? [420, 330, 330][i] : 330 + r() * 110; s += loja(L, x, w, r, i < 3 ? ORDEM[i] : null); x += w + 2; i++; }
    s += `<rect x="${X0 - 200}" y="${WALL - 90}" width="${X1 - X0 + 400}" height="90" fill="url(#cgAOUp)"/>`;       // pé da fachada
    s += `<rect x="${X0 - 200}" y="${WALL - 2}" width="${X1 - X0 + 400}" height="84" fill="url(#cgAO)"/>`;         // calçada junto à parede
    // calçada (lajotas em perspectiva) + meio-fio + asfalto
    s += `<g>${K.floor(L, P, { y0: WALL, yMax: CURB, colW: 150, a: 0.12, colors: ['#e7ddd0', '#dfd4c5'], mode: 'check', grout: '#b8ab9a', seed: 5 })}</g>`;
    s += K.rect(L, X0 - 200, CURB, X1 - X0 + 400, ROAD - CURB, '#d3c9bb', { shade: 'v', edge: false });
    s += `<rect x="${X0 - 200}" y="${CURB}" width="${X1 - X0 + 400}" height="5" fill="#fff" opacity="0.35"/>`;
    s += K.rect(L, X0 - 200, ROAD, X1 - X0 + 400, 1960 - ROAD, '#4b4a5e', { shade: false, tex: 'Conc', edge: false });
    s += `<rect x="${X0 - 200}" y="${ROAD}" width="${X1 - X0 + 400}" height="1960" fill="url(#cgGrain)" opacity="0.9"/>`;
    s += `<rect x="${X0 - 200}" y="${ROAD}" width="${X1 - X0 + 400}" height="46" fill="url(#cgAO)" opacity="0.9"/>`;
    const yc = 1640, sc = P.s(yc);                       // faixa central tracejada
    for (let dx = X0; dx < X1; dx += 360 * sc) s += `<rect x="${f2(dx)}" y="${f2(yc)}" width="${f2(190 * sc)}" height="${f2(15 * sc)}" rx="3" fill="${L.c('#f0e6c8')}" opacity="0.85"/>`;
    // luz do sol / janelas (feixes suaves)
    if (L.beam) for (const bx of [-120, 330, 790]) s += K.beam(L, bx, WALL, 120, CURB - WALL, L.dusk ? -260 : 230, 1);
    // objetos do meio-fio
    const itens = [];
    const l1 = K.lamp(L, 58, 1218, 560, { arm: 1 }), l2 = K.lamp(L, 984, 1218, 560, { arm: -1 });
    s += l1.luz + l2.luz;
    itens.push({ y: 1218, svg: l1.corpo }, { y: 1218, svg: l2.corpo });
    itens.push({ y: 1226, svg: K.tree(L, 905, 1226, 640, { pal: 1, seed: 4 }) });
    itens.push({ y: 1226, svg: K.tree(L, -10, 1226, 600, { pal: 0, seed: 9 }) });
    itens.push({ y: 1520, svg: K.car(L, 170, 1520, P.ppm(1520), '#d8584a', { dir: 1 }) });
    itens.sort((a, b) => a.y - b.y);
    for (const it of itens) if (it.y <= ay) s += it.svg;
    s += K.contact(L, vista.actorX, ay + 2, 120, 22, 0.0);
    s += actors;
    for (const it of itens) if (it.y > ay) s += it.svg;
    return CIDADE.fator(CIDADE.PARALAXE.acao, camX, s);
  }

  return { P, vista, renderBackground, renderMidground, renderForeground };
})();
