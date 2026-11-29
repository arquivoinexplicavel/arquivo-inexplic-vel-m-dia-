// MERCADO / LOJA DE CONVENIÊNCIA — enquadramento frontal (nível dos olhos, como o Café e o Apartamento): parede do fundo com GELADEIRAS de portas de vidro e faixa
// do setor, teto baixo com luminárias, e duas GÔNDOLAS de frente cheias de silhuetas de produtos (garrafas, latas, caixas e pacotes) com a placa do setor no topo.
// NENHUM produto, placa ou embalagem em verde (nem azul-turquesa). Plano de ação: o Polo anda à frente das gôndolas (pés em y≈1560, 1,75 m = 402 px).
CIDADE.mercado = (function () {
  const K = CIDADE.kit, P = K.persp(-800, 1500, 230);
  const X0 = -900, X1 = 2000, WALL = 1000, TETO = 210, COOL = { top: 600, bot: 1000 };
  const vista = { actorX: 540, actorY: 1560, pose: { walk: 0.6, expr: 'neutral' } };
  const PROD = ['#d8453a', '#e0a23a', '#ee8a3a', '#3c6aa8', '#5a8ac8', '#8a5aa8', '#6a3a8a', '#8c2f4a', '#e8a8b8', '#f4ead6', '#f2c230', '#e0735a', '#2f4f9a', '#c8604a'];

  // ---------- silhuetas de produtos (p = px por metro; yb = chão do produto) ----------
  function produto(L, kind, x, yb, p, col) {
    const rr = n => f2(n);
    if (kind === 'garrafa') {
      const w = 0.085 * p, h = 0.27 * p, cap = ['#f6ead6', '#d8453a', '#2f4f9a'][Math.abs(Math.round(x)) % 3];
      return K.rect(L, x - w / 2, yb - h * 0.7, w, h * 0.7, col, { rx: w * 0.3, shade: 'h', sw: 1 })
        + K.path(L, `M ${rr(x - w / 2)} ${rr(yb - h * 0.62)} Q ${rr(x - w / 2)} ${rr(yb - h * 0.78)} ${rr(x - w * 0.17)} ${rr(yb - h * 0.82)} L ${rr(x + w * 0.17)} ${rr(yb - h * 0.82)} Q ${rr(x + w / 2)} ${rr(yb - h * 0.78)} ${rr(x + w / 2)} ${rr(yb - h * 0.62)} Z`, col, { shade: 'h', sw: 1 })
        + K.rect(L, x - w * 0.17, yb - h * 0.95, w * 0.34, h * 0.14, col, { shade: 'h', sw: 1 }) + K.rect(L, x - w * 0.22, yb - h, w * 0.44, h * 0.06, cap, { rx: 2, shade: false, sw: 1 })
        + K.rect(L, x - w / 2 + 1, yb - h * 0.5, w - 2, h * 0.22, '#f6ead6', { shade: false, edge: false, op: 0.85 });
    }
    if (kind === 'lata') {
      const w = 0.07 * p, h = 0.12 * p;
      return K.rect(L, x - w / 2, yb - h, w, h, col, { rx: w * 0.18, shade: 'h', sw: 1 }) + K.ell(L, x, yb - h, w / 2, 0.012 * p, '#d9dde8', { shade: false, sw: 1 }) + K.rect(L, x - w / 2, yb - h * 0.62, w, h * 0.22, '#ffffff', { shade: false, edge: false, op: 0.7 });
    }
    if (kind === 'caixa') {
      const w = 0.13 * p, h = 0.19 * p;
      return K.rect(L, x - w / 2, yb - h, w, h, col, { rx: 3, shade: 'v', sw: 1 }) + K.rect(L, x - w / 2, yb - h, w, h * 0.16, '#ffffff', { shade: false, edge: false, op: 0.55, rx: 3 }) + K.circ(L, x, yb - h * 0.5, w * 0.24, '#f6ead6', { shade: false, edge: false }) + K.rect(L, x - w * 0.32, yb - h * 0.18, w * 0.64, h * 0.06, '#ffffff', { shade: false, edge: false, op: 0.6 });
    }
    const w = 0.16 * p, h = 0.22 * p;                                            // pacote (salgadinho/arroz): almofada com selagem serrilhada
    let d = `M ${rr(x - w / 2)} ${rr(yb)} L ${rr(x - w / 2 + 1)} ${rr(yb - h * 0.92)}`; for (let i = 0; i <= 6; i++) d += ` L ${rr(x - w / 2 + 2 + i * (w - 4) / 6)} ${rr(yb - h * (i % 2 ? 1 : 0.94))}`; d += ` L ${rr(x + w / 2)} ${rr(yb)} Q ${rr(x)} ${rr(yb + h * 0.04)} ${rr(x - w / 2)} ${rr(yb)} Z`;
    return K.path(L, d, col, { shade: 'h', sw: 1 }) + K.ell(L, x, yb - h * 0.5, w * 0.3, h * 0.2, '#f6ead6', { shade: false, edge: false, op: 0.9 }) + K.rect(L, x - w * 0.34, yb - h * 0.82, w * 0.68, h * 0.07, '#ffffff', { shade: false, edge: false, op: 0.45 });
  }
  const LARG = { garrafa: 0.1, lata: 0.08, caixa: 0.15, pacote: 0.18 }, KINDS = ['garrafa', 'lata', 'caixa', 'pacote'];
  function fileira(L, r, x0, x1, yb, p, kinds) {                                    // enche uma prateleira de x0 a x1, em grupos do mesmo produto
    let s = '', x = x0 + 0.05 * p;
    while (x < x1 - 0.1 * p) {
      const kind = kinds[Math.floor(r() * kinds.length)], col = PROD[Math.floor(r() * PROD.length)], n = 2 + Math.floor(r() * 3);
      for (let i = 0; i < n && x < x1 - 0.1 * p; i++) { s += produto(L, kind, x + LARG[kind] * p / 2, yb, p, col); x += LARG[kind] * p; }
      x += 0.02 * p;
    }
    return s;
  }

  function renderBackground(ctx, camX = 0) {            // fundo de parede (nada fica vazio quando a câmera desloca)
    const L = CIDADE.light(ctx);
    return CIDADE.fator(CIDADE.PARALAXE.fundo, camX, CIDADE.defs(L) + `<rect x="${X0}" y="-300" width="${X1 - X0}" height="2400" fill="${L.c('#e6dff0')}"/>`);
  }

  function renderMidground(ctx, camX = 0) {            // parede do fundo: teto baixo, cartazes de oferta, faixa do setor e a parede de geladeiras
    const L = CIDADE.light(ctx), r = rng(131), p = P.ppm(WALL), top = COOL.top, bot = COOL.bot;
    let s = CIDADE.defs(L) + `<defs><radialGradient id="cgFrio"><stop offset="0" stop-color="#d8ecff" stop-opacity="0.8"/><stop offset="0.5" stop-color="#d8ecff" stop-opacity="0.25"/><stop offset="1" stop-color="#d8ecff" stop-opacity="0"/></radialGradient></defs>`;
    s += K.parede(L, X0, TETO, X1, WALL + 60, [], '#e6dff0');
    s += K.rect(L, X0, -120, X1 - X0, TETO + 120, '#ece8f2', { shade: 'v', edge: false }) + K.rect(L, X0, TETO - 8, X1 - X0, 22, '#f7f3fb', { shade: 'v', edge: false }) + `<rect x="${X0}" y="${TETO + 14}" width="${X1 - X0}" height="70" fill="url(#cgAO)" opacity="0.7"/>`;
    for (const lx of [170, 540, 910]) s += K.rect(L, lx - 130, 118, 260, 22, '#b9b6cc', { rx: 8, shade: 'v' }) + `<rect x="${lx - 118}" y="132" width="236" height="9" rx="4" fill="#fffaf0"/>` + K.glow(L, lx, 142, 200, 36, 0.6);   // luminárias do teto
    // cartazes de oferta (luz própria: cor crua) sobre a parede, acima da faixa do setor
    s += K.circ(L, 190, 400, 86, '#e8a53a', { raw: true, shade: 'v' }) + K.text(L, 190, 396, 'OFERTA', 40, '#8c2f4a', { raw: true }) + K.text(L, 190, 436, 'DA SEMANA', 24, '#8c2f4a', { raw: true });
    s += K.rect(L, 360, 310, 360, 170, '#d8453a', { raw: true, rx: 14, shade: 'v' }) + K.text(L, 540, 400, 'LEVE 2', 60, '#fff6e0', { raw: true, ls: 2 }) + K.text(L, 540, 458, 'PAGUE R$ 10', 40, '#ffd890', { raw: true });
    s += K.rect(L, 780, 320, 230, 150, '#2f4f9a', { raw: true, rx: 14, shade: 'v' }) + K.text(L, 895, 400, 'FRIOS', 56, '#ffffff', { raw: true, ls: 2 }) + K.text(L, 895, 440, 'GELADINHOS', 22, '#bcd0ff', { raw: true });
    // faixa do setor encostada no topo das geladeiras (a placa integrada, sem ficar solta)
    s += K.rect(L, X0, top - 70, X1 - X0, 56, '#2f4f9a', { raw: true, shade: 'v', edge: false }) + K.text(L, 540, top - 28, 'LATICÍNIOS  ·  BEBIDAS  ·  CONGELADOS', 34, '#ffffff', { raw: true, ls: 4 });
    // geladeiras: gabinete, portas de vidro iluminadas e silhuetas de produtos
    s += `<ellipse cx="540" cy="${(top + bot) / 2}" rx="800" ry="${(bot - top) * 0.9}" fill="url(#cgFrio)" opacity="${L.night ? 0.8 : 0.55}"/>`;
    s += K.rect(L, X0, top - 14, X1 - X0, bot - top + 14, '#8c96ac', { shade: 'v', edge: false });
    const dw = 148, pp = p * 1.0;
    for (let dx = -300; dx < 1420; dx += dw) {
      s += `<rect x="${dx + 4}" y="${top}" width="${dw - 8}" height="${bot - top - 6}" rx="5" fill="#e8f4ff"/>`;
      for (let sh = 0; sh < 4; sh++) { const yb = top + 10 + (sh + 1) * (bot - top - 16) / 4 - 4; s += fileira(L, r, dx + 8, dx + dw - 8, yb, pp * 0.9, ['garrafa', 'caixa', 'lata']) + `<rect x="${dx + 6}" y="${yb}" width="${dw - 12}" height="5" fill="${L.c('#aab2c8')}"/>`; }
      s += `<polygon points="${dx + 10},${bot - 10} ${dx + dw * 0.42},${top} ${dx + dw * 0.62},${top} ${dx + 30},${bot - 10}" fill="#fff" opacity="0.26"/><rect x="${dx - 2}" y="${top}" width="7" height="${bot - top - 6}" fill="${L.c('#8c96ac')}"/>`;
    }
    s += `<rect x="${X0}" y="${top - 14}" width="${X1 - X0}" height="14" fill="${L.c('#6a738c')}"/>`;
    return CIDADE.fator(CIDADE.PARALAXE.meio, camX, s);
  }

  // gôndola de frente: base, painel de fundo, 4 prateleiras com preço, silhuetas de produtos e a placa do setor no topo
  function gondola(L, x, y, w, nome, corPlaca, seed, kinds) {
    const p = P.ppm(y), r = rng(seed), H = 1.5 * p, x0 = x - w / 2, x1 = x + w / 2; let s = '';
    s += K.contact(L, x, y + 3, w * 1.08, p * 0.26) + K.contact(L, x, y + 1, w * 0.8, p * 0.14) + K.cast(L, x, y, w * 0.85, H, { op: 0.8 });
    s += K.rect(L, x0, y - H, w, H - 0.1 * p, '#c8cde0', { shade: 'h', edge: true }) + K.rect(L, x0, y - 0.12 * p, w, 0.12 * p, '#7a849c', { shade: 'v' });
    for (let i = 0; i < 4; i++) {
      const yb = y - 0.12 * p - (i * 0.34 + 0.05) * p;                           // chão do produto desta prateleira
      s += fileira(L, r, x0 + 0.06 * p, x1 - 0.06 * p, yb, p, kinds);
      s += K.rect(L, x0 + 0.02 * p, yb, w - 0.04 * p, 0.04 * p, '#aab2c8', { shade: 'v', edge: false }) + K.rect(L, x0 + 0.02 * p, yb + 0.04 * p, w - 0.04 * p, 0.035 * p, '#2f4f9a', { shade: false, edge: false });
      for (let q = x0 + 0.2 * p; q < x1 - 0.2 * p; q += 0.34 * p) s += `<rect x="${f2(q)}" y="${f2(yb + 0.045 * p)}" width="${f2(0.1 * p)}" height="${f2(0.022 * p)}" fill="#fff" opacity="0.85"/>`;
    }
    for (const ex of [x0, x1 - 0.06 * p]) s += K.rect(L, ex, y - H - 0.02 * p, 0.06 * p, H + 0.02 * p - 0.1 * p, '#2f4f9a', { shade: 'h', edge: false });                     // montantes
    s += K.rect(L, x0 - 0.02 * p, y - H - 0.34 * p, w + 0.04 * p, 0.34 * p, corPlaca, { raw: true, rx: 0.04 * p, shade: 'v' }) + K.text(L, x, y - H - 0.34 * p + 0.24 * p, nome, 0.19 * p, '#ffffff', { raw: true, ls: 3 });      // placa do setor, presa à gôndola
    return s;
  }

  function placaPiso(L, x, y, p) {                                                 // cavalete amarelo "piso molhado"
    let s = K.contact(L, x, y + 2, 0.62 * p, 0.12 * p) + K.cast(L, x, y, 0.4 * p, 0.6 * p, { op: 0.7 });
    s += K.poly(L, [[x - 0.26 * p, y], [x + 0.26 * p, y], [x + 0.17 * p, y - 0.62 * p], [x - 0.17 * p, y - 0.62 * p]], '#f2c230', { shade: 'v' });
    s += K.circ(L, x, y - 0.42 * p, 0.065 * p, '#3a3448', { shade: false, edge: false }) + K.rect(L, x - 0.025 * p, y - 0.34 * p, 0.05 * p, 0.14 * p, '#3a3448', { shade: false, edge: false, rx: 2 }) + K.poly(L, [[x - 0.1 * p, y - 0.1 * p], [x + 0.1 * p, y - 0.1 * p], [x, y - 0.16 * p]], '#3a3448', { shade: false, edge: false });
    return s;
  }
  function cesta(L, x, y, p, r) {                                                  // cesta de compras vermelha com produtos
    let s = K.contact(L, x, y + 2, 0.7 * p, 0.14 * p) + K.cast(L, x, y, 0.4 * p, 0.3 * p, { op: 0.7 });
    s += produto(L, 'garrafa', x - 0.1 * p, y - 0.2 * p, p, PROD[3]) + produto(L, 'caixa', x + 0.06 * p, y - 0.2 * p, p, PROD[10]) + produto(L, 'pacote', x + 0.2 * p, y - 0.2 * p, p, PROD[11]);
    s += K.rect(L, x - 0.26 * p, y - 0.3 * p, 0.52 * p, 0.3 * p, '#d8453a', { rx: 0.05 * p, shade: 'v' }) + `<path d="M ${f2(x - 0.24 * p)} ${f2(y - 0.3 * p)} Q ${f2(x)} ${f2(y - 0.68 * p)} ${f2(x + 0.24 * p)} ${f2(y - 0.3 * p)}" stroke="${L.c('#b83a30')}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    return s;
  }

  function renderForeground(ctx, camX = 0, o = {}) {
    const L = CIDADE.light(ctx), actors = o.actors || '', ay = o.actorY != null ? o.actorY : vista.actorY;
    let s = CIDADE.defs(L);
    s += `<defs><radialGradient id="cgFrio"><stop offset="0" stop-color="#d8ecff" stop-opacity="0.8"/><stop offset="0.5" stop-color="#d8ecff" stop-opacity="0.25"/><stop offset="1" stop-color="#d8ecff" stop-opacity="0"/></radialGradient></defs>`;
    s += `<rect x="${X0}" y="${WALL - 110}" width="${X1 - X0}" height="110" fill="url(#cgAOUp)"/>`;
    s += K.floor(L, P, { y0: WALL, yMax: 1960, colW: 100, a: 0.05, colors: ['#ece6dc', '#e4ddd2'], mode: 'check', grout: '#cfc7b8', seed: 11 });
    s += `<rect x="${X0}" y="${WALL - 4}" width="${X1 - X0}" height="100" fill="url(#cgAO)"/>`;
    // reflexos suaves no piso limpo (luminárias e geladeiras) e luz quente do fim de tarde entrando pela porta
    for (const lx of [170, 540, 910]) s += `<ellipse cx="${lx}" cy="1500" rx="90" ry="420" fill="url(#cgFrio)" opacity="${L.night ? 0.16 : 0.28}"/>`;
    s += `<ellipse cx="540" cy="1090" rx="620" ry="70" fill="url(#cgFrio)" opacity="${L.night ? 0.3 : 0.4}"/>`;
    if (L.beam) for (const [bx, bw] of [[40, 110], [250, 90]]) s += K.beam(L, bx, 1010, bw, 900, L.dusk ? 560 : 380, 0.9);
    if (L.night) for (const lx of [170, 540, 910]) s += K.cone(L, lx, 142, 120, 460, 1330, 0.34) + K.glow(L, lx, 1500, 340, 70, 0.9);
    const rr = rng(139), gy = 1290;
    const it = [{ y: gy, svg: gondola(L, 250, gy, 2.0 * P.ppm(gy), 'BEBIDAS', '#d8453a', 31, ['garrafa', 'lata', 'garrafa', 'caixa']) + gondola(L, 830, gy, 2.0 * P.ppm(gy), 'SALGADINHOS', '#e8803a', 37, ['pacote', 'caixa', 'pacote', 'lata']) },
      { y: 1760, svg: placaPiso(L, 960, 1760, P.ppm(1760)) + cesta(L, 130, 1790, P.ppm(1790), rr) }];
    it.sort((a, b) => a.y - b.y);
    for (const e of it) if (e.y <= ay) s += e.svg;
    s += actors;
    for (const e of it) if (e.y > ay) s += e.svg;
    return CIDADE.fator(CIDADE.PARALAXE.acao, camX, s);
  }

  return { P, vista, renderBackground, renderMidground, renderForeground };
})();
