// MERCADO / LOJA DE CONVENIÊNCIA — corredor em perspectiva (um ponto de fuga) com prateleiras de produtos coloridos, geladeira iluminada ao fundo,
// teto com luminárias, placa de corredor pendurada e piso limpo com reflexos suaves. NENHUM produto, placa ou embalagem em verde (nem azul-turquesa).
// Plano de ação: o Polo anda no meio do corredor (pés em y≈1560, 1,75 m = 402 px). Corredor de 3,8 m; prateleiras de 1,9 m; pé-direito alto de 5,5 m (a câmera é alta).
CIDADE.mercado = (function () {
  const K = CIDADE.kit, P = K.persp(830, 1560, 230), C = K.corr(830, 1560, 230, 437);
  const X0 = -900, X1 = 2000, SF = 0.5, SN = 2.6, HW = 437, WALLX = 552, CEIL = 5.5, SHELF = 1.9;
  const vista = { actorX: 540, actorY: 1560, pose: { walk: 0.6, expr: 'neutral' } };
  const PROD = ['#d8453a', '#e0a23a', '#ee8a3a', '#3c6aa8', '#5a8ac8', '#8a5aa8', '#6a3a8a', '#8c2f4a', '#e8a8b8', '#f4ead6', '#f2c230', '#e0735a', '#2f4f9a', '#c8604a'];
  const pts = a => a.map(p => f2(p[0]) + ',' + f2(p[1])).join(' ');

  function renderBackground(ctx, camX = 0) {            // atrás de tudo: só o teto/parede (não aparece), mantém a API de 3 camadas
    const L = CIDADE.light(ctx);
    return CIDADE.fator(CIDADE.PARALAXE.fundo, camX, CIDADE.defs(L) + `<rect x="${X0}" y="-300" width="${X1 - X0}" height="2400" fill="${L.c('#d8d0e6')}"/>`);   // fundo de parede (camada de TRÁS): nada fica vazio com a câmera deslocada
  }

  function renderMidground(ctx, camX = 0) {            // parede do fundo com a geladeira de portas de vidro iluminada (mais larga que a abertura)
    const L = CIDADE.light(ctx), r = rng(131), yb = C.gy(SF), ph = SF * 230, top = yb - 2.1 * ph;
    let s = CIDADE.defs(L) + `<defs><radialGradient id="cgFrio"><stop offset="0" stop-color="#d8ecff" stop-opacity="0.8"/><stop offset="0.5" stop-color="#d8ecff" stop-opacity="0.25"/><stop offset="1" stop-color="#d8ecff" stop-opacity="0"/></radialGradient></defs>`;
    s += K.parede(L, X0, -300, X1, yb + 80, [], '#e6dff0');
    s += K.rect(L, X0, yb - 0.2 * ph, X1 - X0, 0.2 * ph + 80, '#b9bfd6', { shade: 'v', edge: false });                                // rodapé
    s += `<ellipse cx="540" cy="${f2((top + yb) / 2)}" rx="560" ry="${f2((yb - top) * 0.9)}" fill="url(#cgFrio)" opacity="${L.night ? 0.8 : 0.6}"/>`;
    s += K.rect(L, 40, top - 14, 1000, yb - top + 14, '#8c96ac', { rx: 6, shade: 'v' });                                              // gabinete da geladeira
    const dw = 1000 / 8;
    for (let i = 0; i < 8; i++) {
      const dx = 48 + i * dw;
      s += `<rect x="${f2(dx)}" y="${f2(top)}" width="${f2(dw - 6)}" height="${f2(yb - top - 4)}" rx="4" fill="#e8f4ff"/>`;
      for (let rw = 0; rw < 4; rw++) for (let k = 0; k < 4; k++) s += `<rect x="${f2(dx + 5 + k * (dw - 14) / 4)}" y="${f2(top + 8 + rw * (yb - top - 20) / 4)}" width="${f2((dw - 14) / 4 - 3)}" height="${f2((yb - top - 20) / 4 - 8)}" rx="2" fill="${L.c(PROD[(i * 3 + rw * 5 + k * 7 + ((r() * 14) | 0)) % PROD.length])}"/>`;
      s += `<polygon points="${f2(dx + 6)},${f2(yb - 6)} ${f2(dx + dw * 0.45)},${f2(top)} ${f2(dx + dw * 0.65)},${f2(top)} ${f2(dx + 26)},${f2(yb - 6)}" fill="#fff" opacity="0.28"/>`;
      s += `<rect x="${f2(dx - 2)}" y="${f2(top)}" width="6" height="${f2(yb - top - 4)}" fill="${L.c('#8c96ac')}"/>`;
    }
    s += `<rect x="40" y="${f2(top - 20)}" width="1000" height="18" fill="${L.c('#6a738c')}"/>`;
    s += K.rect(L, 270, top - 150, 540, 100, '#d8453a', { raw: true, rx: 14, shade: 'v' }) + K.text(L, 540, top - 80, 'OFERTAS DO DIA', 56, '#fff6e0', { raw: true, ls: 3 }) + K.rect(L, 270, top - 62, 540, 8, '#f2c230', { raw: true, shade: false, edge: false });
    return CIDADE.fator(CIDADE.PARALAXE.meio, camX, s);
  }

  // prateleira lateral: produtos em quadriláteros em perspectiva (cada coluna = um passo de profundidade Z = 1/s)
  function prateleira(L, side, r) {
    let s = '';
    const Z0 = 1 / SN, Z1 = 1 / SF, dZ = 0.15;
    s += K.poly(L, [C.hp(side * HW, SF, 0), C.hp(side * HW, SN, 0), C.hp(side * HW, SN, SHELF), C.hp(side * HW, SF, SHELF)], '#c8cde0', { shade: 'h', edge: false });   // fundo da prateleira
    for (let lv = 0; lv < 5; lv++) {
      const h0 = 0.14 + lv * 0.36;
      for (let Z = Z0; Z < Z1 - 0.01; Z += dZ) {
        const s1 = 1 / Z, s2 = 1 / (Z + dZ - 0.02), col = PROD[Math.floor(r() * PROD.length)], tall = 0.62 + r() * 0.36, h1 = h0 + 0.32 * tall;
        s += K.poly(L, [C.hp(side * HW, s1, h0), C.hp(side * HW, s2, h0), C.hp(side * HW, s2, h1), C.hp(side * HW, s1, h1)], col, { shade: 'v', edge: true, sw: 1 });
        s += K.poly(L, [C.hp(side * HW, s1, h0 + 0.1 * tall), C.hp(side * HW, s2, h0 + 0.1 * tall), C.hp(side * HW, s2, h0 + 0.2 * tall), C.hp(side * HW, s1, h0 + 0.2 * tall)], '#f6ead6', { shade: false, edge: false, op: 0.45 });   // rótulo
        if (r() < 0.35) s += K.poly(L, [C.hp(side * HW, s1, h1 - 0.04), C.hp(side * HW, s2, h1 - 0.04), C.hp(side * HW, s2, h1), C.hp(side * HW, s1, h1)], '#ffffff', { shade: false, edge: false, op: 0.35 });
      }
      s += K.poly(L, [C.hp(side * HW, SF, h0 - 0.05), C.hp(side * HW, SN, h0 - 0.05), C.hp(side * HW, SN, h0), C.hp(side * HW, SF, h0)], '#aab2c8', { shade: 'v', edge: false });     // prancha
    }
    s += K.poly(L, [C.hp(side * HW, SF, SHELF - 0.04), C.hp(side * HW, SN, SHELF - 0.04), C.hp(side * HW, SN, SHELF + 0.08), C.hp(side * HW, SF, SHELF + 0.08)], '#2f4f9a', { shade: 'v', edge: false });                // faixa de preço azul
    return s;
  }

  function renderForeground(ctx, camX = 0, o = {}) {
    const L = CIDADE.light(ctx), actors = o.actors || '', ay = o.actorY != null ? o.actorY : vista.actorY, r = rng(133);
    let s = CIDADE.defs(L);
    // teto (cobre todo o alto da tela) com painéis de luz em perspectiva; paredes acima das prateleiras
    const yTeto = C.gy(SF) - CEIL * SF * 230;
    s += `<defs><linearGradient id="cgTeto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.c('#b9b3cc')}"/><stop offset="1" stop-color="${L.c('#e0dcec')}"/></linearGradient><radialGradient id="cgFrio"><stop offset="0" stop-color="#d8ecff" stop-opacity="0.8"/><stop offset="0.5" stop-color="#d8ecff" stop-opacity="0.25"/><stop offset="1" stop-color="#d8ecff" stop-opacity="0"/></radialGradient></defs>`;
    s += `<rect x="${X0}" y="-300" width="${X1 - X0}" height="${f2(yTeto + 300)}" fill="url(#cgTeto)"/>`;
    for (const side of [-1, 1]) {
      const wq = [C.hp(side * WALLX, SF, SHELF), C.hp(side * WALLX, SN, SHELF), C.hp(side * WALLX, SN, CEIL), C.hp(side * WALLX, SF, CEIL)];
      s += K.poly(L, wq, side < 0 ? '#e0d8ec' : '#d8d0e6', { shade: 'h', edge: false });
      for (const [Za, Zb, c] of [[0.5, 0.66, 3], [0.8, 0.96, 0], [1.1, 1.26, 11], [1.4, 1.56, 12]]) {           // faixas de promoção nas paredes
        const a = 1 / Za, b = 1 / Zb, bq = [C.hp(side * WALLX, a, 2.4), C.hp(side * WALLX, b, 2.4), C.hp(side * WALLX, b, 3.1), C.hp(side * WALLX, a, 3.1)];
        s += K.poly(L, bq, PROD[c], { shade: 'v', edge: true, sw: 1 }) + K.poly(L, [C.hp(side * WALLX, a, 2.62), C.hp(side * WALLX, b, 2.62), C.hp(side * WALLX, b, 2.72), C.hp(side * WALLX, a, 2.72)], '#ffffff', { shade: false, edge: false, op: 0.7 });
      }
    }
    for (let Z = 0.62; Z < 2.0; Z += 0.3) {
      const a = 1 / Z, b = 1 / (Z + 0.16), q = [C.hp(-130, a, CEIL), C.hp(130, a, CEIL), C.hp(130, b, CEIL), C.hp(-130, b, CEIL)], c = C.hp(0, (a + b) / 2, CEIL);
      s += K.glow(L, c[0], c[1] + 4, 240 * (a + b) / 2, 34 * (a + b) / 2, 0.55) + `<polygon points="${pts(q)}" fill="#fffaf0"/>`;
    }
    // piso: lajotas claras com juntas convergentes, reflexos suaves das luminárias e dos produtos
    const fl = [C.hp(-WALLX, SF, 0), C.hp(WALLX, SF, 0), C.hp(WALLX, SN, 0), C.hp(-WALLX, SN, 0)];
    s += K.poly(L, fl, '#e8e2d8', { shade: 'v', edge: false });
    for (let k = -4; k <= 4; k++) { const a = C.hp(k * 138, SF, 0), b = C.hp(k * 138, SN, 0); s += `<line x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}" stroke="#000" stroke-width="1.6" opacity="0.07"/>`; }
    for (let Z = 0.4; Z < 2.0; Z += 0.13) { const sp = 1 / Z, a = C.hp(-WALLX, sp, 0), b = C.hp(WALLX, sp, 0); s += `<line x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}" stroke="#000" stroke-width="${f2(1.4 * sp)}" opacity="0.06"/>`; }
    s += `<polygon points="${pts(fl)}" fill="url(#cgGrain)" opacity="0.6"/>`;
    s += `<ellipse cx="540" cy="1580" rx="120" ry="330" fill="url(#cgFrio)" opacity="${L.night ? 0.3 : 0.38}"/><ellipse cx="540" cy="1840" rx="190" ry="300" fill="url(#cgFrio)" opacity="${L.night ? 0.22 : 0.28}"/>`;
    for (const sg of [-1, 1]) { const a = C.hp(sg * HW, 0.62, 0), b = C.hp(sg * HW, 1.7, 0); s += `<polygon points="${a[0]},${a[1]} ${b[0]},${b[1]} ${b[0] - sg * 170},${b[1] + 120} ${a[0] - sg * 36},${a[1] + 30}" fill="${sg < 0 ? '#e0735a' : '#5a8ac8'}" opacity="0.10"/>`; }   // reflexo colorido das prateleiras
    if (L.beam) for (const [x0, x1] of [[-390, -300], [190, 330]]) s += `<polygon points="${pts([C.hp(x0, 0.58, 0), C.hp(x1, 0.58, 0), C.hp(x1 - 40, 2.2, 0), C.hp(x0 - 40, 2.2, 0)])}" fill="${L.beamCol}" opacity="${f2(L.beam * 0.9)}"/>`;      // luz do fim de tarde entrando pela porta
    s += prateleira(L, -1, r) + prateleira(L, 1, r);
    s += `<rect x="${X0}" y="${f2(C.gy(0.5) - 6)}" width="${X1 - X0}" height="60" fill="url(#cgAO)" opacity="0.6"/>`;
    // placa de corredor pendurada (luz própria): azul com texto branco
    const sp = 1.4, sg0 = C.hp(0, sp, 4.85), sg1 = C.hp(0, sp, 4.3), sw = 1.5 * 230 * sp;
    for (const dx of [-0.6, 0.6]) { const q = C.hp(dx * 230, sp, CEIL), w = C.hp(dx * 230, sp, 4.85); s += `<line x1="${f2(q[0])}" y1="${f2(q[1])}" x2="${f2(w[0])}" y2="${f2(w[1])}" stroke="${L.c('#6a708a')}" stroke-width="4"/>`; }
    s += K.rect(L, 540 - sw / 2, sg0[1], sw, sg1[1] - sg0[1], '#2f4f9a', { raw: true, rx: 12, shade: 'v' }) + K.text(L, 540, sg0[1] + (sg1[1] - sg0[1]) * 0.66, '3 · LATICÍNIOS', (sg1[1] - sg0[1]) * 0.34, '#ffffff', { raw: true, ls: 2 });
    // cesta de compras (vermelha, com produtos) no chão
    { const bp = C.hp(-250, 1.25, 0), p = 230 * 1.25; s += K.contact(L, bp[0], bp[1] + 2, 0.7 * p, 0.14 * p) + K.cast(L, bp[0], bp[1], 0.4 * p, 0.3 * p, { op: 0.7 });
      for (let i = 0; i < 3; i++) s += K.rect(L, bp[0] - 0.16 * p + i * 0.12 * p, bp[1] - 0.42 * p - (i % 2) * 0.05 * p, 0.1 * p, 0.2 * p, PROD[(i * 4 + 3) % PROD.length], { rx: 4 });
      s += K.rect(L, bp[0] - 0.24 * p, bp[1] - 0.3 * p, 0.48 * p, 0.28 * p, '#d8453a', { rx: 0.05 * p, shade: 'v' }) + `<path d="M ${f2(bp[0] - 0.22 * p)} ${f2(bp[1] - 0.3 * p)} Q ${f2(bp[0])} ${f2(bp[1] - 0.62 * p)} ${f2(bp[0] + 0.22 * p)} ${f2(bp[1] - 0.3 * p)}" stroke="${L.c('#b83a30')}" stroke-width="6" fill="none" stroke-linecap="round"/>`; }
    s += actors;
    return CIDADE.fator(CIDADE.PARALAXE.acao, camX, s);
  }

  return { P, vista, renderBackground, renderMidground, renderForeground };
})();
