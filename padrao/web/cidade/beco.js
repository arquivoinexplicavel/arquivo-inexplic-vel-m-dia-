// BECO / RUA ESCURA — paredes de tijolo e concreto em perspectiva (um ponto de fuga), poste iluminando o chão, tubulações discretas,
// névoa e fundo cego com uma fresta de luz. Clima de suspense: azul-escuro + uma única poça de luz quente.
// Plano de ação: o Polo caminha no corredor (pés em y≈1520, 1,75 m = 400 px). Largura do beco: 4 m. Paredes: 6,5 m.
CIDADE.beco = (function () {
  const K = CIDADE.kit, P = K.persp(830, 1560, 230);
  const X0 = -900, X1 = 2000, HW = 460, WH = 6.5, SF = (1000 - 830) / 730, SN = 2.6;
  const vista = { actorX: 600, actorY: 1520, pose: { back: true, walk: 0.5, expr: 'neutral' } };
  const gy = s => 830 + s * 730;
  const wp = (side, s, hm) => [540 + side * HW * s, gy(s) - hm * 230 * s];   // ponto na parede: lado, profundidade (escala), altura em metros

  function renderBackground(ctx, camX = 0) {            // faixa de céu entre as paredes, prédios ao fundo
    const L = CIDADE.light(ctx), r = rng(81);
    let s = CIDADE.defs(L);
    s += CIDADE.ceu(L, X0, 0, X1, 1000, { astroX: 690, astroY: L.dusk ? 560 : 300 });
    s += CIDADE.nuvens(L, ctx.t || 0, X0, X1, [190, 380], { seed: 2 });
    let x = 120; const far = mix(L.hazeFar, '#ffffff', L.night ? 0.0 : 0.1);
    while (x < 1000) {
      const w = 70 + r() * 100, h = 120 + r() * 260;
      s += K.rect(L, x, 700 - h, w, h + 40, far, { raw: true, edge: false, shade: 'h' });
      if (L.winLit > 0.1) for (let yy = 700 - h + 18; yy < 690; yy += 28) for (let xx = x + 9; xx < x + w - 12; xx += 20) if (r() < 0.16 * L.winLit) s += `<rect x="${f2(xx)}" y="${f2(yy)}" width="7" height="11" fill="${L.warm}" opacity="0.7"/>`;
      x += w + r() * 6;
    }
    s += `<rect x="${X0}" y="450" width="${X1 - X0}" height="300" fill="url(#cgHaze)" opacity="0.9"/>`;
    return CIDADE.fator(CIDADE.PARALAXE.fundo, camX, s);
  }

  function renderMidground(ctx, camX = 0) {            // parede cega do fundo do beco (mais larga que a abertura: as laterais a cobrem)
    const L = CIDADE.light(ctx);
    let s = CIDADE.defs(L);
    const x0 = 540 - HW * SF, x1 = 540 + HW * SF, top = gy(SF) - WH * 230 * SF;
    s += K.rect(L, x0 - 260, top, x1 - x0 + 520, 1000 - top + 80, '#6e5560', { shade: 'v', tex: 'Conc', edge: false });
    s += `<rect x="${x0 - 260}" y="${top}" width="${x1 - x0 + 520}" height="${1000 - top + 80}" fill="url(#cgGrain)" opacity="0.8"/>`;
    const dw = 56, dh = 2.1 * 230 * SF;                // porta de serviço: só uma fresta de luz quente embaixo (suspense)
    s += K.rect(L, 540 - dw / 2, 1000 - dh, dw, dh, '#3a3646', { rx: 3, shade: 'h' });
    s += `<rect x="${540 - 3}" y="${1000 - dh + 4}" width="6" height="${dh - 4}" fill="${L.warm}" opacity="${L.night ? 0.95 : 0.2}"/>` + (L.night ? K.glow(L, 540, 1000 - dh / 2, 70, 110, 0.7) + K.glow(L, 540, 1002, 90, 14, 0.9) : '');
    s += K.rect(L, 540 - dw / 2 - 40, 1000 - 1.2 * 230 * SF - 40, 28, 40, '#9a98a8', { rx: 3 });  // caixa de luz
    s += `<rect x="${x0 - 260}" y="${top - 40}" width="${x1 - x0 + 520}" height="${1000 - top + 120}" fill="url(#cgHaze)" opacity="0.6"/>`;
    return CIDADE.fator(CIDADE.PARALAXE.meio, camX, s);
  }

  // parede lateral de tijolo (esquerda): carreiras convergindo ao ponto de fuga + tijolos mais claros/escuros ao acaso
  function paredeEsq(L) {
    const r = rng(83); let s = '';
    s += K.poly(L, [wp(-1, SF, 0), wp(-1, SN, 0), wp(-1, SN, WH), wp(-1, SF, WH)], '#7e4538', { shade: false, edge: false });
    const rows = 26, hRow = 4.2 / rows;
    for (let j = 0; j < rows; j++) for (let Z = 1 / SN, k = 0; Z < 1 / SF; Z += 0.17, k++) {
      if (r() > 0.34) continue;
      const s1 = 1 / Z, s2 = 1 / (Z + 0.17), h1 = j * hRow, h2 = (j + 1) * hRow;
      s += K.poly(L, [wp(-1, s1, h1), wp(-1, s2, h1), wp(-1, s2, h2), wp(-1, s1, h2)], r() < 0.5 ? '#97503f' : '#66372d', { shade: false, edge: false, op: 0.55 });
    }
    for (let j = 0; j <= rows; j++) { const a = wp(-1, SF, j * hRow), b = wp(-1, SN, j * hRow); s += `<line x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}" stroke="#d9b8a0" stroke-width="${f2(1.6)}" opacity="0.13"/>`; }
    s += K.poly(L, [wp(-1, SF, 4.2), wp(-1, SN, 4.2), wp(-1, SN, WH), wp(-1, SF, WH)], '#6a5668', { shade: false, edge: false });                // reboco acima dos tijolos
    s += K.poly(L, [wp(-1, SF, 4.2), wp(-1, SN, 4.2), wp(-1, SN, 4.32), wp(-1, SF, 4.32)], '#a8909a', { shade: false, edge: false, op: 0.7 });
    s += K.poly(L, [wp(-1, SF, 0), wp(-1, SN, 0), wp(-1, SN, WH), wp(-1, SF, WH)], '#000000', { shade: false, edge: false, op: 0 });
    s += `<polygon points="${wp(-1, SF, 0).map(f2)} ${wp(-1, SN, 0).map(f2)} ${wp(-1, SN, WH).map(f2)} ${wp(-1, SF, WH).map(f2)}" fill="url(#cgShadeV)"/><polygon points="${wp(-1, SF, 0).map(f2)} ${wp(-1, SN, 0).map(f2)} ${wp(-1, SN, WH).map(f2)} ${wp(-1, SF, WH).map(f2)}" fill="url(#cgGrain)" opacity="0.9"/>`;
    // tubulações discretas (duas barras + descida) e suportes
    for (const [h1, h2, c] of [[4.55, 4.78, '#6d6a7e'], [5.1, 5.28, '#5e5a70']]) { s += K.poly(L, [wp(-1, SF, h1), wp(-1, SN, h1), wp(-1, SN, h2), wp(-1, SF, h2)], c, { shade: 'v', edge: true }); s += K.poly(L, [wp(-1, SF, h1 + (h2 - h1) * 0.55), wp(-1, SN, h1 + (h2 - h1) * 0.55), wp(-1, SN, h1 + (h2 - h1) * 0.8), wp(-1, SF, h1 + (h2 - h1) * 0.8)], '#fff', { shade: false, edge: false, op: 0.12 }); }
    const sd = 1.0, wd = 0.17 * 230 * sd, [dx] = wp(-1, sd, 0);
    s += K.rect(L, dx + 6, gy(sd) - WH * 230 * sd, wd, WH * 230 * sd - 4, '#6d6a7e', { shade: 'h' });
    for (let h = 1; h < 6; h += 1.5) s += K.rect(L, dx + 2, gy(sd) - h * 230 * sd, wd + 8, 10, '#4a4658', { shade: 'v', rx: 2 });
    return s;
  }
  function paredeDir(L) {                              // concreto com juntas de dilatação, mancha de umidade, porta de ferro e fios
    const r = rng(85); let s = '';
    s += K.poly(L, [wp(1, SF, 0), wp(1, SN, 0), wp(1, SN, WH), wp(1, SF, WH)], '#8c8a9c', { shade: false, edge: false });
    const poly = `${wp(1, SF, 0).map(f2)} ${wp(1, SN, 0).map(f2)} ${wp(1, SN, WH).map(f2)} ${wp(1, SF, WH).map(f2)}`;
    s += `<polygon points="${poly}" fill="url(#cgConc)" opacity="0.9"/><polygon points="${poly}" fill="url(#cgShadeV)"/><polygon points="${poly}" fill="url(#cgGrain)" opacity="0.8"/>`;
    for (let Z = 1 / SN + 0.05, i = 0; Z < 1 / SF; Z += 0.42, i++) { const sp = 1 / Z, a = wp(1, sp, 0), b = wp(1, sp, WH); s += `<line x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}" stroke="#000" stroke-width="${f2(1.6 * sp + 0.6)}" opacity="0.12"/>`; }
    for (const h of [1.5, 3.0]) { const a = wp(1, SF, h), b = wp(1, SN, h); s += `<line x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}" stroke="#000" stroke-width="2" opacity="0.07"/>`; }
    const z1 = 1 / 0.95, z2 = 1 / 0.62;                  // porta de ferro com batente, painel e maçaneta
    s += K.poly(L, [wp(1, 1 / z1, 0), wp(1, 1 / z2, 0), wp(1, 1 / z2, 2.15), wp(1, 1 / z1, 2.15)], '#5f5d78', { shade: 'h', edge: true });
    s += K.poly(L, [wp(1, 1 / (z1 - 0.06), 0.1), wp(1, 1 / (z2 + 0.06), 0.1), wp(1, 1 / (z2 + 0.06), 1.95), wp(1, 1 / (z1 - 0.06), 1.95)], '#4a4864', { shade: 'h', edge: false });
    const hd = wp(1, 1 / (z1 - 0.12), 1.05); s += K.circ(L, hd[0], hd[1], 7, '#c8b070', { shade: 'v' });
    const lamp = wp(1, 1 / (z1 + 0.1), 2.5); s += K.ell(L, lamp[0], lamp[1], 12, 9, '#e8c860', { shade: false }) + K.glow(L, lamp[0], lamp[1], 70, 70, L.night ? 0.7 : 0.0);
    // fios com folga
    for (const h of [5.4, 5.1]) { let d = ''; for (let i = 0; i <= 12; i++) { const sp = SF + (SN - SF) * i / 12, p = wp(1, sp, h - 0.12 * Math.sin(i / 12 * Math.PI * 3)); d += (i ? ' L ' : 'M ') + f2(p[0]) + ' ' + f2(p[1]); } s += `<path d="${d}" stroke="${L.c('#2a2838')}" stroke-width="3" fill="none" opacity="0.85"/>`; }
    return s;
  }

  function lata(L, x, y, ppm) {
    const w = 0.55 * ppm, h = 0.95 * ppm;
    return K.contact(L, x, y + 2, w * 1.3, ppm * 0.14) + K.cast(L, x, y, w * 0.9, h, { op: 0.8 }) + K.rect(L, x - w / 2, y - h, w, h, '#5e6a86', { rx: 6, shade: 'h' }) + K.rect(L, x - w / 2 - 4, y - h - 14, w + 8, 16, '#4a5470', { rx: 6, shade: 'v' }) + `<path d="M ${x - w / 2 + 8} ${y - h * 0.7} H ${x + w / 2 - 8} M ${x - w / 2 + 8} ${y - h * 0.4} H ${x + w / 2 - 8}" stroke="#000" stroke-width="2" opacity="0.15"/>`;
  }

  function renderForeground(ctx, camX = 0, o = {}) {
    const L = CIDADE.light(ctx), actors = o.actors || '', ay = o.actorY != null ? o.actorY : vista.actorY, r = rng(87);
    let s = CIDADE.defs(L);
    // piso molhado: asfalto + trincas convergentes + poças que refletem o céu + brilho do poste
    const fl = [[540 - HW * SF, 1000], [540 + HW * SF, 1000], [540 + HW * SN, gy(SN)], [540 - HW * SN, gy(SN)]];
    s += K.poly(L, fl, '#3d3f52', { shade: 'v', edge: false, tex: 'Conc' });
    s += `<polygon points="${fl.map(p => f2(p[0]) + ',' + f2(p[1])).join(' ')}" fill="url(#cgGrain)"/>`;
    for (let i = 0; i < 9; i++) { const X = (r() - 0.5) * 2 * HW * 0.9, a = [540 + X * SF, 1000], b = [540 + X * SN, gy(SN)]; s += `<line x1="${f2(a[0])}" y1="${a[1]}" x2="${f2(b[0])}" y2="${f2(b[1])}" stroke="#000" stroke-width="${f2(1 + r() * 1.6)}" opacity="${f2(0.08 + r() * 0.07)}"/>`; }
    for (const [yy, X, w] of [[1250, -150, 230], [1640, 120, 340], [1860, -260, 300], [1380, 240, 200]]) { const sc = (yy - 830) / 730; s += `<ellipse cx="${f2(540 + X * sc)}" cy="${yy}" rx="${f2(w * sc * 0.6)}" ry="${f2(w * sc * 0.11)}" fill="${L.night ? '#6f86d8' : '#9fb4e8'}" opacity="${L.night ? 0.28 : 0.4}"/><ellipse cx="${f2(540 + X * sc - 12)}" cy="${yy - 3}" rx="${f2(w * sc * 0.3)}" ry="${f2(w * sc * 0.04)}" fill="#fff" opacity="0.18"/>`; }
    const mh = [540 + 60 * 0.9, 1470]; s += `<ellipse cx="${mh[0]}" cy="${mh[1]}" rx="64" ry="15" fill="${L.c('#2a2838')}"/><ellipse cx="${mh[0]}" cy="${mh[1] - 2}" rx="56" ry="11" fill="${L.c('#4a4658')}"/>`;
    s += paredeEsq(L) + paredeDir(L);
    s += `<polygon points="${fl.map(p => f2(p[0]) + ',' + f2(p[1])).join(' ')}" fill="url(#cgHaze)" opacity="0.28"/>`;
    s += `<rect x="${540 - HW * SF - 20}" y="${1000 - 70}" width="${2 * HW * SF + 40}" height="90" fill="url(#cgHaze)" opacity="0.75"/>`;                         // névoa no fundo
    // poste (luz no chão, corpo depois) + latas de lixo
    const lm = K.lamp(L, 850, 1420, 744, { arm: -1 });
    s += lm.luz;
    if (L.night) s += `<ellipse cx="750" cy="1425" rx="340" ry="52" fill="url(#cgGlow)" opacity="0.5"/>`;   // reflexo do poste no asfalto molhado
    const it = [{ y: 1335, svg: lata(L, 290, 1335, P.ppm(1335)) + lata(L, 372, 1340, P.ppm(1340)) }, { y: 1420, svg: lm.corpo }];
    for (const e of it) if (e.y <= ay) s += e.svg;
    s += actors;
    for (const e of it) if (e.y > ay) s += e.svg;
    return CIDADE.fator(CIDADE.PARALAXE.acao, camX, s);
  }

  return { P, vista, renderBackground, renderMidground, renderForeground };
})();
