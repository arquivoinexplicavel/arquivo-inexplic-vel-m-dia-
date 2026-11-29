// CAFÉ / LANCHONETE — piso xadrez em perspectiva, balcão ao fundo, mesas e cadeiras, vitrine para a rua e luminárias pendentes BEM altas.
// Parede de fundo em 60% (com o "buraco" da vitrine), vista da rua em 20% atrás do vidro, piso/móveis em 100%.
// Plano de ação: o Polo fica entre as mesas (pés em y≈1500, 1,75 m = 355 px). As luminárias pendem até y≈560, bem acima da cabeça (≈1150).
CIDADE.cafe = (function () {
  const K = CIDADE.kit, P = K.persp(-800, 1500, 230);
  const X0 = -900, X1 = 2000, WALL = 1000, WIN = { x: 570, y: 250, w: 440, h: 640 };
  const vista = { actorX: 560, actorY: 1500, pose: { expr: 'neutral' } };

  function renderBackground(ctx, camX = 0) {            // a rua vista pela vitrine
    const L = CIDADE.light(ctx), r = rng(61);
    let s = CIDADE.defs(L);
    s += CIDADE.ceu(L, X0, 0, X1, 1000, { astroX: L.dusk ? 760 : 300, astroY: L.night ? 300 : L.dusk ? 640 : 220 });
    s += CIDADE.nuvens(L, ctx.t || 0, X0, X1, [210, 330], { seed: 3 });
    const PAL = ['#f2d27a', '#e8a8b8', '#a8d4e8', '#e8c9a0', '#f0b890', '#d8c4e8'];
    let x = 360;
    while (x < 1240) {                                  // prédios do outro lado da rua
      const w = 150 + r() * 120, h = 260 + r() * 360, col = mix(PAL[Math.floor(r() * PAL.length)], L.haze, 0.18);
      s += K.rect(L, x, 880 - h, w, h + 60, col, { shade: 'h', tex: 'Grain', edge: false });
      for (let yy = 880 - h + 34; yy < 840; yy += 90) for (let xx = x + 18; xx < x + w - 36; xx += 52) s += `<rect x="${f2(xx)}" y="${f2(yy)}" width="30" height="46" rx="2" fill="url(#cg${r() < 0.4 && L.winLit > 0.1 ? 'GlassLit' : 'Glass'})" opacity="0.9"/>`;
      x += w + 6;
    }
    s += `<rect x="360" y="780" width="900" height="120" fill="url(#cgHaze)" opacity="0.5"/>`;
    s += K.rect(L, 300, 880, 1000, 130, '#d9cdb9', { shade: 'v', edge: false, tex: 'Conc' });      // calçada lá fora
    s += K.tree(L, 690, 890, 560, { pal: 0, seed: 12, shadow: false }) + K.tree(L, 930, 890, 480, { pal: 1, seed: 5, shadow: false });
    return CIDADE.fator(CIDADE.PARALAXE.fundo, camX, s);
  }

  function pendente(L, x, yBottom, w) {                  // luminária pendente
    const on = Math.max(L.lamp, L.night);
    let s = `<line x1="${x}" y1="-60" x2="${x}" y2="${yBottom - w * 0.45}" stroke="${L.c('#3f3b50')}" stroke-width="4"/>`;
    if (on > 0.05) { s += K.cone(L, x, yBottom - 6, w * 0.7, w * 2.0, 520, on * 0.55) + K.glow(L, x, yBottom, w * 1.2, w * 0.8, on); }
    s += K.path(L, `M ${x - w * 0.12} ${yBottom - w * 0.45} L ${x + w * 0.12} ${yBottom - w * 0.45} L ${x + w * 0.5} ${yBottom} L ${x - w * 0.5} ${yBottom} Z`, '#c8604a', { shade: 'h' });
    s += `<ellipse cx="${x}" cy="${yBottom}" rx="${w * 0.5}" ry="${w * 0.07}" fill="${on > 0.05 ? L.warm : L.c('#f0e0c0')}"/>`;
    return s;
  }

  function renderMidground(ctx, camX = 0) {            // parede de fundo com vitrine, quadro-negro, prateleiras e pendentes
    const L = CIDADE.light(ctx), r = rng(63);
    let s = CIDADE.defs(L);
    const wall = L.c('#f3e2c8'), hole = `M ${WIN.x} ${WIN.y + 20} Q ${WIN.x} ${WIN.y} ${WIN.x + 20} ${WIN.y} L ${WIN.x + WIN.w - 20} ${WIN.y} Q ${WIN.x + WIN.w} ${WIN.y} ${WIN.x + WIN.w} ${WIN.y + 20} L ${WIN.x + WIN.w} ${WIN.y + WIN.h} L ${WIN.x} ${WIN.y + WIN.h} Z`;
    const geom = `d="M ${X0} -80 H ${X1} V ${WALL + 60} H ${X0} Z ${hole}" fill-rule="evenodd"`;
    s += `<path ${geom} fill="${wall}"/><path ${geom} fill="url(#cgShadeV)"/><path ${geom} fill="url(#cgGrain)"/>`;
    // lambri de azulejo (terracota) na metade de baixo
    s += K.rect(L, X0, 790, X1 - X0, 270, '#d98a66', { shade: 'v', edge: false });
    for (let yy = 790; yy < 1060; yy += 30) for (let xx = X0 + ((yy / 30) % 2) * 30; xx < X1; xx += 60) s += `<rect x="${xx + 1.5}" y="${yy + 1.5}" width="57" height="27" rx="3" fill="#fff" opacity="${f2(0.05 + r() * 0.07)}"/>`;
    s += K.rect(L, X0, 782, X1 - X0, 14, '#f6ead6', { shade: 'v', rx: 3 });
    // moldura e vidro da vitrine (reflexo) + letreiro neon
    s += `<path d="${hole}" fill="none" stroke="${L.c('#b9703c')}" stroke-width="16"/><path d="${hole}" fill="none" stroke="${L.edge('#b9703c')}" stroke-width="1.5"/>`;
    s += `<polygon points="${WIN.x + 50},${WIN.y + WIN.h} ${WIN.x + 170},${WIN.y + WIN.h} ${WIN.x + 330},${WIN.y} ${WIN.x + 210},${WIN.y}" fill="#fff" opacity="${L.night ? 0.05 : 0.16}"/>`;
    s += `<rect x="${WIN.x + WIN.w / 2 - 6}" y="${WIN.y}" width="12" height="${WIN.h}" fill="${L.c('#b9703c')}"/><rect x="${WIN.x}" y="${WIN.y + WIN.h * 0.62}" width="${WIN.w}" height="10" fill="${L.c('#b9703c')}"/>`;
    s += `<g transform="translate(${WIN.x + WIN.w * 0.25} ${WIN.y + 150})">${K.glow(L, 0, -14, 150, 60, L.night ? 1 : 0.35)}<text text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="64" fill="${L.night ? '#ffb0a0' : L.c('#d8584a')}" stroke="${L.night ? '#ff6a5a' : 'none'}" stroke-width="2" letter-spacing="4">CAFÉ</text></g>`;
    // quadro-negro de cardápio
    s += K.rect(L, 90, 190, 400, 330, '#3a3844', { rx: 8, tex: 'Grain' }) + K.rect(L, 90, 190, 400, 330, '#b9703c', { rx: 8, shade: false, op: 0 }) + `<rect x="90" y="190" width="400" height="330" rx="8" fill="none" stroke="${L.c('#b9703c')}" stroke-width="14"/>`;
    s += K.text(L, 290, 270, 'CARDÁPIO', 52, '#f6ead6', { ls: 4 }) + K.text(L, 290, 345, 'Café ........ R$ 5', 40, '#f6c8a8') + K.text(L, 290, 405, 'Pão na chapa  R$ 7', 40, '#f6c8a8') + K.text(L, 290, 465, 'Bolo do dia ... R$ 9', 40, '#f6c8a8');
    // prateleiras com xícaras e potes
    for (const [sy, n] of [[640, 7], [730, 6]]) { s += K.rect(L, 70, sy, 440, 12, '#b9703c', { rx: 3, tex: 'Wood' }); for (let i = 0; i < n; i++) { const cx = 100 + i * 60, c = ['#f6ead6', '#e0735a', '#e8c860', '#8c2f4a'][(i + sy) % 4]; s += K.rect(L, cx, sy - 36, 36, 36, c, { rx: 8 }) + `<path d="M ${cx + 36} ${sy - 28} q 14 4 0 18" stroke="${L.c(c)}" stroke-width="5" fill="none"/>`; } }
    // pendentes: BEM altos (a cabeça do Polo está em y≈1150)
    for (const [px, yb, w] of [[528, 470, 120], [800, 545, 130], [1040, 500, 120]]) s += pendente(L, px, yb, w);
    return CIDADE.fator(CIDADE.PARALAXE.meio, camX, s);
  }

  // Mesa e cadeiras em escala do Polo (pernas curtas): assento a 0,30 m, mesa a 0,62 m. Sombras de contato reforçadas.
  const SEAT = 0.30, TABLE = 0.62;
  function mesa(L, x, y, ppm) {
    const dia = 0.72 * ppm, top = y - TABLE * ppm;
    let s = K.cast(L, x, y, dia * 0.3, TABLE * ppm, { op: 0.9 }) + K.castBlob(L, x, y, dia * 0.55, ppm * 0.08, TABLE * ppm) + K.contact(L, x, y + 2, dia * 1.05, ppm * 0.22) + K.contact(L, x, y + 1, dia * 0.6, ppm * 0.14);
    for (const sg of [-1, 1]) s += cadeira(L, x + sg * 0.66 * ppm, y - 0.06 * ppm, ppm);   // cadeiras ao lado
    s += K.rect(L, x - 0.035 * ppm, top, 0.07 * ppm, TABLE * ppm, '#3f3b50', { shade: 'h' });
    s += K.ell(L, x, y - 0.02 * ppm, dia * 0.28, ppm * 0.05, '#3f3b50', { shade: 'v' });
    s += K.ell(L, x, top + ppm * 0.02, dia / 2, dia * 0.13, '#e8c9a0', { tex: 'Wood', texOp: 0.8 });
    s += K.rect(L, x - 0.07 * ppm, top - 0.12 * ppm, 0.14 * ppm, 0.12 * ppm, '#f6ead6', { rx: 6 }) + `<ellipse cx="${f2(x)}" cy="${f2(top - 0.12 * ppm)}" rx="${f2(0.07 * ppm)}" ry="${f2(0.02 * ppm)}" fill="${L.c('#6a3a22')}"/>`;
    s += K.rect(L, x + 0.2 * ppm, top - 0.17 * ppm, 0.045 * ppm, 0.17 * ppm, '#f6ead6', { rx: 3 }) + K.circ(L, x + 0.222 * ppm, top - 0.2 * ppm, 0.07 * ppm, '#e0735a') + K.circ(L, x + 0.19 * ppm, top - 0.17 * ppm, 0.05 * ppm, '#f59a82');
    return s;
  }
  function cadeira(L, x, y, ppm) {                      // cadeira de bistrô de frente (larga o bastante para o Polo sentar: o encosto aparece dos dois lados)
    const w = 0.74 * ppm, seat = y - SEAT * ppm;
    let s = K.contact(L, x, y + 2, w * 1.35, ppm * 0.2) + K.contact(L, x, y + 1, w * 0.9, ppm * 0.12);
    for (const dx of [-0.43, 0.43]) s += K.rect(L, x + dx * w - 0.025 * ppm, seat, 0.05 * ppm, SEAT * ppm, '#3f3b50', { shade: 'h', rx: 2 });
    s += K.rect(L, x - w / 2, seat - 0.5 * ppm, w, 0.46 * ppm, '#c8604a', { rx: 0.12 * ppm, shade: 'v' });
    s += K.rect(L, x - w / 2 + 0.07 * ppm, seat - 0.44 * ppm, w - 0.14 * ppm, 0.32 * ppm, '#d9735c', { rx: 0.09 * ppm, shade: false, edge: false, op: 0.6 });
    s += K.rect(L, x - w / 2 - 3, seat - 0.06 * ppm, w + 6, 0.09 * ppm, '#b9703c', { rx: 6, tex: 'Wood' });
    return s;
  }
  function banco(L, x, y, ppm) {                        // banco alto do balcão
    let s = K.contact(L, x, y + 2, 0.8 * ppm, ppm * 0.2) + K.contact(L, x, y + 1, 0.5 * ppm, ppm * 0.12) + K.cast(L, x, y, 0.08 * ppm, 0.7 * ppm, { op: 0.8 });
    s += K.rect(L, x - 0.025 * ppm, y - 0.68 * ppm, 0.05 * ppm, 0.68 * ppm, '#3f3b50', { shade: 'h' });
    s += K.rect(L, x - 0.22 * ppm, y - 0.05 * ppm, 0.44 * ppm, 0.04 * ppm, '#3f3b50', { rx: 2, shade: 'v' });
    s += K.ell(L, x, y - 0.68 * ppm, 0.24 * ppm, 0.06 * ppm, '#e0735a', { shade: 'v' });
    return s;
  }
  function balcao(L, x0, x1) {
    const ppm = P.ppm(WALL), top = WALL - 1.05 * ppm;
    let s = K.contact(L, (x0 + x1) / 2, WALL + 4, x1 - x0, 22) + K.cast(L, (x0 + x1) / 2, WALL, x1 - x0, 1.05 * ppm, { op: 0.7 });
    s += K.rect(L, x0, top + 14, x1 - x0, WALL - top - 14, '#b9703c', { tex: 'Wood', shade: 'v' });
    for (let x = x0 + 40; x < x1 - 72; x += 90) s += K.rect(L, x, top + 40, 70, WALL - top - 66, '#a8602f', { rx: 5, shade: 'v', edge: true, op: 0.9 });
    s += K.rect(L, x0 - 12, top, x1 - x0 + 24, 18, '#f0dcc0', { rx: 5, shade: 'v' });
    // em cima: máquina de café, xícaras, redoma de pão
    const mx = x0 + 90; s += K.rect(L, mx, top - 92, 130, 92, '#b8b4c4', { rx: 8, shade: 'v' }) + K.rect(L, mx + 8, top - 112, 114, 24, '#8a86a0', { rx: 6 }) + K.rect(L, mx + 18, top - 40, 26, 40, '#3f3b50', { rx: 3 }) + K.rect(L, mx + 86, top - 40, 26, 40, '#3f3b50', { rx: 3 }) + K.circ(L, mx + 65, top - 66, 9, '#e0735a', { shade: false });
    const dx = x1 - 190; s += K.rect(L, dx, top - 12, 140, 12, '#f0dcc0', { rx: 4 }) + `<path d="M ${dx + 6} ${top - 12} Q ${dx + 6} ${top - 110} ${dx + 70} ${top - 112} Q ${dx + 134} ${top - 110} ${dx + 134} ${top - 12} Z" fill="url(#cgGlass)" opacity="0.55" stroke="${L.edge('#9fcdee')}" stroke-width="1.4"/>` + K.ell(L, dx + 40, top - 30, 24, 14, '#e8a53a') + K.ell(L, dx + 96, top - 28, 26, 14, '#d98a56');
    return s;
  }

  function renderForeground(ctx, camX = 0, o = {}) {
    const L = CIDADE.light(ctx), actors = o.actors || '', ay = o.actorY != null ? o.actorY : vista.actorY;
    let s = CIDADE.defs(L);
    s += `<rect x="${X0}" y="${WALL - 110}" width="${X1 - X0}" height="110" fill="url(#cgAOUp)"/>`;      // degradê de sombra no pé da parede
    s += `<rect x="${X0}" y="${WALL - 4}" width="${X1 - X0}" height="100" fill="url(#cgAO)"/>`;
    s += K.floor(L, P, { y0: WALL, yMax: 1960, colW: 100, a: 0.05, colors: ['#f1e6d2', '#b5543f'], mode: 'check', seed: 9 });
    s += K.rect(L, X0, WALL - 2, X1 - X0, 14, '#f6ead6', { shade: 'v', edge: false });           // rodapé
    if (L.beam) { s += K.beam(L, 520, 1010, 220, 520, L.dusk ? -380 : -260, 1) + K.beam(L, 760, 1010, 150, 520, L.dusk ? -380 : -260, 0.8); }
    const it = [];
    it.push({ y: WALL + 6, svg: balcao(L, -60, 470) });
    for (const bx of [60, 190, 330, 440]) it.push({ y: 1130, svg: banco(L, bx, 1130, P.ppm(1130)) });
    it.push({ y: 1290, svg: mesa(L, 790, 1290, P.ppm(1290)) });
    it.push({ y: 1700, svg: mesa(L, 130, 1700, P.ppm(1700)) });
    it.push({ y: 1940, svg: K.planta(L, 1000, 1945, 300, { pal: 1, seed: 21, n: 5, leaf: 0.8 }) });
    it.sort((a, b) => a.y - b.y);
    for (const e of it) if (e.y <= ay) s += e.svg;
    s += actors;
    for (const e of it) if (e.y > ay) s += e.svg;
    return CIDADE.fator(CIDADE.PARALAXE.acao, camX, s);
  }

  // Polo sentado na cadeira esquerda da mesa da direita (pés em y=1292: a mesa e a cadeira já foram desenhadas atrás dele)
  const MESA = { x: 790, y: 1290 }, ppmM = P.ppm(MESA.y);
  const vistaSentado = { person: Object.assign(K.sentar(P, MESA.x - 0.66 * ppmM, 1292, (MESA.y - 0.06 * ppmM) - SEAT * ppmM), { expr: 'neutral' }), fg: { actorY: 1292 } };
  return { P, vista, vistaSentado, renderBackground, renderMidground, renderForeground };
})();
