// PRAÇA / PARQUE — caminho central em perspectiva até o coreto, bancos laterais, árvores em 3 profundidades e luminárias.
// Sem verde (chroma key): gramado seco em areia/ocre, folhagem em ocre, coral e vinho. Ponto de fuga em (540, 860).
// Plano de ação: o Polo anda no caminho (pés em y≈1500, 1,75 m = 332 px).
CIDADE.praca = (function () {
  const K = CIDADE.kit, P = K.persp(860, 1500, 190);
  const X0 = -1000, X1 = 2100, HOR = 915, PATH = 1.7 * 190;       // meia-largura do caminho (px em yRef)
  const vista = { actorX: 540, actorY: 1500, pose: { back: true, walk: 0.6, expr: 'neutral' } };

  function coreto(L, x, y) {
    let s = K.contact(L, x, y + 2, 360, 22) + K.cast(L, x, y, 300, 300, { op: 0.8 });
    s += K.rect(L, x - 170, y - 34, 340, 34, '#e8d6bc', { rx: 4, tex: 'Conc' });
    for (const cx of [-146, -88, -30, 30, 88, 146]) s += K.rect(L, x + cx - 7, y - 250, 14, 216, '#f3e4cc', { shade: 'h', rx: 3 });
    s += K.rect(L, x - 164, y - 110, 328, 9, '#e8d6bc', { rx: 3 });
    s += K.poly(L, [[x - 205, y - 248], [x + 205, y - 248], [x + 150, y - 330], [x - 150, y - 330]], '#8c2f4a', { shade: 'v', tex: 'Grain' });
    s += K.poly(L, [[x - 150, y - 330], [x + 150, y - 330], [x + 60, y - 395], [x - 60, y - 395]], '#a63e5c', { shade: 'v' });
    s += K.rect(L, x - 5, y - 440, 10, 50, '#e8d6bc', { rx: 3 }) + K.circ(L, x, y - 446, 9, '#e8c860', { shade: 'v' });
    // varal de luzinhas na beira do telhado (acende no entardecer/noite)
    const on = Math.max(L.lamp, L.night);
    for (let i = 0; i <= 14; i++) { const bx = x - 196 + i * 28, by = y - 244 + Math.sin(i / 14 * Math.PI) * 14; s += `<circle cx="${f2(bx)}" cy="${f2(by)}" r="${on > 0.1 ? 5 : 3.5}" fill="${on > 0.1 ? L.warm : L.c('#e8d6bc')}"/>`; if (on > 0.1) s += K.glow(L, bx, by, 16, 16, on * 0.9); }
    return s;
  }

  function renderBackground(ctx, camX = 0) {
    const L = CIDADE.light(ctx), r = rng(41);
    let s = CIDADE.defs(L);
    s += CIDADE.ceu(L, X0, 0, X1, 1000, { astroX: 790, astroY: L.night ? 330 : L.dusk ? 790 : 300 });
    s += CIDADE.nuvens(L, ctx.t || 0, X0, X1, [250, 390, 170, 520], { seed: 8 });
    let x = X0;
    const far = mix(L.hazeFar, '#ffffff', L.night ? 0.02 : 0.1);
    while (x < X1) {                                 // prédios distantes atrás do parque
      const w = 80 + r() * 130, h = 120 + r() * 330;
      s += K.rect(L, x, 930 - h, w, h + 40, far, { raw: true, edge: false, shade: 'h', op: 0.95 });
      if (L.night || L.dusk) for (let yy = 930 - h + 22; yy < 910; yy += 34) for (let xx = x + 12; xx < x + w - 12; xx += 24) if (r() < 0.2) s += `<rect x="${f2(xx)}" y="${f2(yy)}" width="8" height="12" fill="${L.warm}" opacity="0.7"/>`;
      x += w + r() * 10;
    }
    s += `<rect x="${X0}" y="640" width="${X1 - X0}" height="320" fill="url(#cgHaze)" opacity="0.85"/>`;
    return CIDADE.fator(CIDADE.PARALAXE.fundo, camX, s);
  }

  function renderMidground(ctx, camX = 0) {
    const L = CIDADE.light(ctx), r = rng(43);
    let s = CIDADE.defs(L);
    // linha de árvores distantes (névoa) com o coreto no meio
    for (let x = X0; x < X1; x += 70 + r() * 60) {
      const R = 70 + r() * 70, pal = FOLHAGEM[Math.floor(r() * 3)], c = mix(pal[0], L.hazeFar, 0.42);
      s += `<circle cx="${f2(x)}" cy="${f2(HOR + 6 - R * 0.55)}" r="${f2(R)}" fill="${L.c(c)}"/><circle cx="${f2(x - R * 0.2)}" cy="${f2(HOR - R * 0.9)}" r="${f2(R * 0.55)}" fill="${L.c(mix(pal[1], L.hazeFar, 0.4))}" opacity="0.55"/>`;
    }
    s += `<rect x="${X0}" y="${HOR - 240}" width="${X1 - X0}" height="260" fill="url(#cgHaze)" opacity="0.35"/>`;
    s += coreto(L, 540, HOR + 4);
    return CIDADE.fator(CIDADE.PARALAXE.meio, camX, s);
  }

  function renderForeground(ctx, camX = 0, o = {}) {
    const L = CIDADE.light(ctx), actors = o.actors || '', ay = o.actorY != null ? o.actorY : vista.actorY, r = rng(47);
    let s = CIDADE.defs(L);
    // gramado seco (areia/ocre) em faixas de corte em perspectiva
    const bands = ['#d6a863', '#cd9d59'];
    s += `<rect x="${X0 - 200}" y="${HOR}" width="${X1 - X0 + 400}" height="${1960 - HOR}" fill="${L.c(bands[0])}"/>`;
    for (let k = 0, y = HOR; y < 1960; k++) { const ny = P.Hy + (HOR - P.Hy) / (1 - (k + 1) * 0.06); if (k % 2) s += `<rect x="${X0 - 200}" y="${f2(y)}" width="${X1 - X0 + 400}" height="${f2(Math.min(ny, 1960) - y)}" fill="${L.c(bands[1])}"/>`; y = ny; if ((k + 1) * 0.06 >= 0.97) break; }
    s += `<rect x="${X0 - 200}" y="${HOR}" width="${X1 - X0 + 400}" height="${1960 - HOR}" fill="url(#cgGrain)" opacity="0.9"/>`;
    s += `<rect x="${X0 - 200}" y="${HOR}" width="${X1 - X0 + 400}" height="${1960 - HOR}" fill="url(#cgConc)" opacity="0.7"/>`;
    s += `<rect x="${X0 - 200}" y="${HOR}" width="${X1 - X0 + 400}" height="${f2(1960 - HOR)}" fill="url(#cgShadeV)" opacity="0.5"/>`;
    s += `<rect x="${X0 - 200}" y="${HOR - 4}" width="${X1 - X0 + 400}" height="90" fill="url(#cgHaze)" opacity="0.55"/>`;
    // caminho de lajotas (recortado em trapézio)
    const Y1 = 1960, hw = y => PATH * P.s(y);
    const clip = `<clipPath id="cgPathClip"><polygon points="${f2(540 - hw(HOR))},${HOR} ${f2(540 + hw(HOR))},${HOR} ${f2(540 + hw(Y1))},${Y1} ${f2(540 - hw(Y1))},${Y1}"/></clipPath>`;
    s += clip + `<g clip-path="url(#cgPathClip)">${K.floor(L, P, { y0: HOR, yMax: Y1, colW: 13, J: 5, a: 0.06, colors: ['#ecd4b6', '#e3c9a8'], mode: 'check', grout: '#bf9b74', seed: 6 })}</g>`;
    for (const sg of [-1, 1]) s += `<polygon points="${f2(540 + sg * hw(HOR))},${HOR} ${f2(540 + sg * (hw(HOR) + 3))},${HOR} ${f2(540 + sg * (hw(Y1) + 22))},${Y1} ${f2(540 + sg * hw(Y1))},${Y1}" fill="${L.c('#f6e8d2')}" opacity="0.9"/>`;
    // folhas caídas (ocre/coral/vinho) espalhadas
    for (let i = 0; i < 110; i++) { const y = HOR + 12 + Math.pow(r(), 1.5) * (1930 - HOR), sc = P.s(y), x = r() * 1180 - 50, pal = FOLHAGEM[Math.floor(r() * 3)]; s += `<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(6.5 * sc)}" ry="${f2(3 * sc)}" transform="rotate(${f2(r() * 180)} ${f2(x)} ${f2(y)})" fill="${L.c(pal[r() < 0.5 ? 0 : 1])}" opacity="0.85"/>`; }
    // objetos ordenados por profundidade (y) — a luz dos postes vai no chão, antes do Polo
    const it = [], lights = [];
    const lampPair = (y, hm) => { const sc = P.s(y); for (const sg of [-1, 1]) { const l = K.lamp(L, 540 + sg * (PATH + 100) * sc, y, hm * P.ppm(y), { arm: -sg }); lights.push(l.luz); it.push({ y, svg: l.corpo }); } };
    lampPair(1060, 4.2); lampPair(1290, 4.2);
    for (const [y, pal] of [[1010, 0], [1180, 1]]) { const sc = P.s(y); for (const sg of [-1, 1]) it.push({ y, svg: K.tree(L, 540 + sg * (PATH + 330 + (y - 1000) * 0.6) * sc, y, 7 * P.ppm(y), { pal: (pal + (sg > 0 ? 1 : 0)) % 3, seed: Math.round(y) + sg * 3 }) }); }
    for (const [y, sg] of [[1130, -1], [1130, 1], [1330, -1], [1330, 1]]) it.push({ y, svg: K.bench(L, 540 + sg * (PATH + 170) * P.s(y), y, P.ppm(y)) });
    it.push({ y: 1760, svg: K.tree(L, 10, 1760, 860, { pal: 2, seed: 77, lobes: 11 }) });
    it.push({ y: 1930, svg: K.bush(L, 960, 1935, 320, { pal: 1, seed: 8 }) });
    it.sort((a, b) => a.y - b.y);
    s += lights.join('');
    for (const e of it) if (e.y <= ay) s += e.svg;
    s += actors;
    for (const e of it) if (e.y > ay) s += e.svg;
    return CIDADE.fator(CIDADE.PARALAXE.acao, camX, s);
  }

  return { P, vista, renderBackground, renderMidground, renderForeground };
})();
