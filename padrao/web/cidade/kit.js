// CIDADE DO POLO — primitivas de cenário. Tudo em px de tela (1080×1920), sem contorno preto:
// o contorno de cada forma é a própria cor 15% mais escura (L.edge), com brilho/sombra suaves por cima.
// Cada primitiva recebe L (CIDADE.light(ctx)) e cuida do tom por horário (dia / entardecer / noite).
CIDADE.kit = (function () {
  const K = {};
  const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];

  // ---------- perspectiva de um ponto de fuga (câmera alta, estilo 2.5D) ----------
  // Hy = linha do horizonte, yRef = pés do Polo, ppmRef = px por metro em yRef. X = deslocamento lateral em px na escala yRef.
  K.persp = function (Hy, yRef, ppmRef, vx = 540) {
    const P = { Hy, yRef, ppmRef, vx };
    P.s = y => (y - Hy) / (yRef - Hy);            // escala relativa em y
    P.ppm = y => ppmRef * P.s(y);                 // px por metro em y
    P.x = (X, y) => vx + X * P.s(y);              // lateral → tela
    P.poloS = y => 1.75 * P.ppm(y) / 450;         // escala do person() para ter 1,75 m em y (Polo mede 450 a s=1)
    return P;
  };

  // ---------- formas ----------
  K.shape = function (L, tag, geom, fill, o = {}) {
    const f = o.raw ? fill : L.c(fill);
    const e = o.edge === false ? '' : ` stroke="${o.raw ? mix(fill, '#000000', 0.15) : L.edge(fill)}" stroke-width="${o.sw || 1.3}" stroke-linejoin="round"`;
    const op = o.op != null ? ` opacity="${o.op}"` : '';
    let s = `<${tag} ${geom} fill="${f}"${e}${op}/>`;
    const sh = o.shade === undefined ? 'v' : o.shade;
    if (sh) s += `<${tag} ${geom} fill="url(#cgShade${sh === 'h' ? 'H' : 'V'})"${op}/>`;
    if (o.tex) s += `<${tag} ${geom} fill="url(#cg${o.tex})" opacity="${o.texOp != null ? o.texOp : 1}"/>`;
    return s;
  };
  K.rect = (L, x, y, w, h, fill, o = {}) => K.shape(L, 'rect', `x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}"${o.rx ? ` rx="${o.rx}"` : ''}`, fill, o);
  K.poly = (L, pts, fill, o = {}) => K.shape(L, 'polygon', `points="${pts.map(p => f2(p[0]) + ',' + f2(p[1])).join(' ')}"`, fill, o);
  K.path = (L, d, fill, o = {}) => K.shape(L, 'path', `d="${d}"`, fill, o);
  K.ell = (L, cx, cy, rx, ry, fill, o = {}) => K.shape(L, 'ellipse', `cx="${f2(cx)}" cy="${f2(cy)}" rx="${f2(rx)}" ry="${f2(ry)}"`, fill, o);
  K.circ = (L, cx, cy, r, fill, o = {}) => K.shape(L, 'circle', `cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(r)}"`, fill, o);
  K.text = (L, x, y, str, size, fill, o = {}) => `<text x="${f2(x)}" y="${f2(y)}" text-anchor="${o.anchor || 'middle'}" font-family="Fredoka" font-weight="700" font-size="${size}" fill="${o.raw ? fill : L.c(fill)}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}>${esc(str)}</text>`;

  // ---------- sombras e luz ----------
  // sombra de contato (obrigatória em todo objeto que toca o chão)
  K.contact = (L, x, y, w, h = 16, op = 1) => `<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(w / 2)}" ry="${f2(h / 2)}" fill="url(#cgShadow)" opacity="${f2(op)}"/>`;
  // sombra projetada pelo "sol" do horário (curta de dia, alongada no entardecer, nenhuma à noite)
  K.cast = function (L, x, y, w, hgt, o = {}) {
    const S = L.shadow; if (!S.op) return '';
    const k = o.k || 1, dx = S.dx * hgt * k, dy = S.dy * hgt * k * 0.5;
    const g = S.dx >= 0 ? 'cgCast' : 'cgCastL';
    return `<polygon points="${f2(x - w / 2)},${f2(y)} ${f2(x + w / 2)},${f2(y)} ${f2(x + w * 0.3 + dx)},${f2(y + dy)} ${f2(x - w * 0.3 + dx)},${f2(y + dy)}" fill="url(#${g})" opacity="${f2(S.op * (o.op != null ? o.op : 1) * 1.4)}"/>`;
  };
  K.castBlob = function (L, x, y, rx, ry, hgt, o = {}) {
    const S = L.shadow; if (!S.op) return '';
    return `<ellipse cx="${f2(x + S.dx * hgt * 0.8)}" cy="${f2(y + S.dy * hgt * 0.4)}" rx="${f2(rx * (1 + Math.abs(S.dx) * 0.55))}" ry="${f2(ry)}" fill="url(#cgShadow)" opacity="${f2(Math.min(1, S.op * 3.2) * (o.op != null ? o.op : 1))}"/>`;
  };
  K.glow = (L, x, y, rx, ry, op = 1) => `<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(rx)}" ry="${f2(ry)}" fill="url(#cgGlow)" opacity="${f2(op)}"/>`;
  // cone de luz (para baixo por padrão; up=true para cima, como abajur)
  K.cone = (L, x, y, topW, botW, h, op = 1, up = false) =>
    `<polygon points="${f2(x - topW / 2)},${f2(y)} ${f2(x + topW / 2)},${f2(y)} ${f2(x + botW / 2)},${f2(y + (up ? -h : h))} ${f2(x - botW / 2)},${f2(y + (up ? -h : h))}" fill="url(#cgCone${up ? 'Up' : ''})" opacity="${f2(op)}"/>`;
  // feixe de sol/janela (paralelogramo inclinado) — só aparece de dia e no entardecer
  K.beam = function (L, x, y, w, h, skew, op = 1) {
    if (!L.beam) return '';
    return `<polygon points="${f2(x)},${f2(y)} ${f2(x + w)},${f2(y)} ${f2(x + w + skew)},${f2(y + h)} ${f2(x + skew)},${f2(y + h)}" fill="url(#cgBeam)" opacity="${f2(op)}"/>`;
  };

  // ---------- piso em perspectiva (tabuleiro, tábuas ou ladrilho) ----------
  // o.y0: borda de trás; o.yMax: até onde desenha; o.colW: largura da coluna em px na escala de y0; o.a: profundidade da fileira (0–1)
  K.floor = function (L, P, o) {
    const y0 = o.y0, yMax = o.yMax || 1960, colW = o.colW || 130, a = o.a || 0.075, c = o.colors, mode = o.mode || 'check';
    const S0 = y => (y - P.Hy) / (y0 - P.Hy);
    const rows = [y0]; for (let k = 1; ; k++) { const y = P.Hy + (y0 - P.Hy) / (1 - k * a); if (y >= yMax || k * a >= 0.97) { rows.push(yMax); break; } rows.push(y); }
    const J = o.J || (Math.ceil(1500 / colW) + 1), off = o.off || 0, r = rng(o.seed || 3); let s = '';
    const X = (j, y) => P.vx + (j * colW + off) * S0(y);
    if (mode === 'plank') {
      for (let j = -J; j < J; j++) {
        const col = mix(c[(j + 100) % c.length], '#000000', r() * 0.07);
        s += K.poly(L, [[X(j, y0), y0], [X(j + 1, y0), y0], [X(j + 1, yMax), yMax], [X(j, yMax), yMax]], col, { edge: false, shade: false });
      }
      for (let j = -J; j < J; j++) { // juntas das tábuas, escalonadas
        for (let k = 1 + (j & 1); k < rows.length - 1; k += 2) { const y = rows[k]; s += `<line x1="${f2(X(j, y))}" y1="${f2(y)}" x2="${f2(X(j + 1, y))}" y2="${f2(y)}" stroke="#000" stroke-width="${f2(1.2 * S0(y))}" opacity="0.10"/>`; }
        s += `<line x1="${f2(X(j, y0))}" y1="${y0}" x2="${f2(X(j, yMax))}" y2="${yMax}" stroke="#000" stroke-width="1.6" opacity="0.09"/>`;
      }
      s += `<rect x="-1400" y="${y0}" width="3880" height="${yMax - y0}" fill="url(#cgWood)" opacity="0.8"/>`;
    } else {
      for (let k = 0; k < rows.length - 1; k++) for (let j = -J; j < J; j++) {
        const col = c[((j + k) % 2 + 2) % 2];
        s += K.poly(L, [[X(j, rows[k]), rows[k]], [X(j + 1, rows[k]), rows[k]], [X(j + 1, rows[k + 1]), rows[k + 1]], [X(j, rows[k + 1]), rows[k + 1]]], col, { edge: false, shade: false });
      }
      if (o.grout) for (let k = 0; k < rows.length; k++) s += `<line x1="-1400" y1="${f2(rows[k])}" x2="2480" y2="${f2(rows[k])}" stroke="${L.c(o.grout)}" stroke-width="${f2(2.2 * S0(rows[k]))}" opacity="0.5"/>`;
    }
    s += `<rect x="-1400" y="${y0}" width="3880" height="${yMax - y0}" fill="url(#cgGrain)" opacity="0.8"/>`;
    s += `<rect x="-1400" y="${y0}" width="3880" height="${yMax - y0}" fill="url(#cgShadeV)" opacity="0.55"/>`;
    return s;
  };

  // ---------- vegetação (folhagem sem verde: ocre / coral / vinho) ----------
  K.tree = function (L, x, y, h, o = {}) {
    const r = rng(o.seed || 1), pal = FOLHAGEM[(o.pal != null ? o.pal : Math.floor(r() * 3)) % 3], lightSide = L.shadow.dx >= 0 ? -1 : 1;
    const R = h * 0.31, cy = y - h * 0.70, trunkW = h * 0.05;
    let s = '';
    if (o.shadow !== false) s += K.cast(L, x, y, trunkW * 2, h * 0.5, { op: 0.8 }) + K.castBlob(L, x, y, R * 0.9, R * 0.18, h * 0.8) + K.contact(L, x, y, R * 0.9, h * 0.07);
    s += K.path(L, `M ${f2(x - trunkW)} ${f2(y)} L ${f2(x - trunkW * 0.55)} ${f2(cy + R * 0.2)} L ${f2(x + trunkW * 0.55)} ${f2(cy + R * 0.2)} L ${f2(x + trunkW)} ${f2(y)} Z`, '#7a4a2e', { shade: 'h', tex: 'Grain' });
    const lobes = []; const n = o.lobes || 9;
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * R * 0.78; lobes.push([x + Math.cos(a) * d * 1.05, cy + Math.sin(a) * d * 0.85, R * (0.34 + r() * 0.2)]); }
    lobes.push([x, cy, R * 0.62]);
    for (const [lx, ly, lr] of lobes) s += `<circle cx="${f2(lx)}" cy="${f2(ly)}" r="${f2(lr)}" fill="${L.c(pal[0])}" stroke="${L.edge(pal[0])}" stroke-width="1.2"/>`;
    for (const [lx, ly, lr] of lobes) s += `<circle cx="${f2(lx + lightSide * lr * 0.28)}" cy="${f2(ly - lr * 0.3)}" r="${f2(lr * 0.62)}" fill="${L.c(pal[1])}" opacity="0.5"/>`;
    for (const [lx, ly, lr] of lobes) s += `<circle cx="${f2(lx - lightSide * lr * 0.30)}" cy="${f2(ly + lr * 0.42)}" r="${f2(lr * 0.5)}" fill="${L.c(pal[2])}" opacity="0.22"/>`;
    for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * R * 0.9; s += `<circle cx="${f2(x + Math.cos(a) * d * 1.05)}" cy="${f2(cy + Math.sin(a) * d * 0.85)}" r="${f2(2 + r() * 3)}" fill="${L.c(pick(r, pal))}" opacity="0.65"/>`; }
    return s;
  };
  K.bush = function (L, x, y, w, o = {}) {
    const r = rng(o.seed || 2), pal = FOLHAGEM[(o.pal != null ? o.pal : Math.floor(r() * 3)) % 3]; let s = K.contact(L, x, y + 2, w * 1.1, w * 0.22) + K.cast(L, x, y, w * 0.9, w * 0.4);
    for (let i = 0; i < 5; i++) { const bx = x + (i - 2) * w * 0.2, br = w * (0.2 + r() * 0.08); s += `<circle cx="${f2(bx)}" cy="${f2(y - br * 0.8)}" r="${f2(br)}" fill="${L.c(pal[0])}" stroke="${L.edge(pal[0])}" stroke-width="1.1"/><circle cx="${f2(bx - br * 0.25)}" cy="${f2(y - br * 1.1)}" r="${f2(br * 0.55)}" fill="${L.c(pal[1])}" opacity="0.5"/>`; }
    return s;
  };

  // ---------- poste de luz: devolve { luz, corpo } para o chamador decidir a ordem (luz no chão, corpo na frente) ----------
  K.lamp = function (L, x, y, h, o = {}) {
    const arm = o.arm == null ? 1 : o.arm, on = (o.on == null ? L.lamp : o.on), w = Math.max(7, h * 0.026), hx = x + arm * h * 0.13, hy = y - h;
    let luz = '', corpo = '';
    corpo += K.contact(L, x, y + 1, w * 5, w * 1.6) + K.cast(L, x, y, w, h * 0.9, { op: 0.9 });
    corpo += K.rect(L, x - w * 1.5, y - h * 0.035, w * 3, h * 0.035, '#4a4658', { rx: 3, shade: 'v' });
    corpo += K.path(L, `M ${f2(x - w * 0.7)} ${f2(y - h * 0.03)} L ${f2(x - w * 0.45)} ${f2(hy)} L ${f2(x + w * 0.45)} ${f2(hy)} L ${f2(x + w * 0.7)} ${f2(y - h * 0.03)} Z`, '#55506a', { shade: 'h' });
    corpo += `<path d="M ${f2(x)} ${f2(hy + w)} Q ${f2(x)} ${f2(hy - w * 1.8)} ${f2(hx)} ${f2(hy - w * 1.0)}" stroke="${L.c('#55506a')}" stroke-width="${f2(w * 0.7)}" fill="none" stroke-linecap="round"/>`;
    corpo += K.path(L, `M ${f2(hx - w * 2.2)} ${f2(hy - w * 1.0)} L ${f2(hx + w * 2.2)} ${f2(hy - w * 1.0)} L ${f2(hx + w * 1.6)} ${f2(hy - w * 2.0)} L ${f2(hx - w * 1.6)} ${f2(hy - w * 2.0)} Z`, '#3f3b50', { shade: 'v' });
    corpo += `<ellipse cx="${f2(hx)}" cy="${f2(hy - w * 0.85)}" rx="${f2(w * 1.5)}" ry="${f2(w * 0.55)}" fill="${on > 0.05 ? L.warm : L.c('#d9d2c0')}" opacity="${on > 0.05 ? 1 : 0.9}"/>`;
    if (on > 0.05) {
      luz += K.cone(L, hx, hy - w * 0.7, w * 3, h * 0.9, h * 0.95, on * 0.9);
      luz += K.glow(L, hx, y + 2, h * 0.5, h * 0.10, on);
      corpo += K.glow(L, hx, hy - w * 0.8, w * 6, w * 6, on);
    }
    return { luz, corpo };
  };

  // ---------- banco de praça (vista frontal; ppm = px por metro na profundidade do banco) ----------
  K.bench = function (L, x, y, ppm, o = {}) {
    const w = 1.7 * ppm, seatY = y - 0.45 * ppm, sh = 0.05 * ppm; let s = '';
    s += K.cast(L, x, y, w * 0.9, 0.9 * ppm, { op: 0.9 }) + K.contact(L, x, y + 1, w * 1.05, 0.22 * ppm);
    for (const sx of [-1, 1]) s += K.rect(L, x + sx * w * 0.40 - 0.035 * ppm, seatY, 0.07 * ppm, 0.45 * ppm, '#3f3b50', { rx: 2, shade: 'h' });
    for (const sx of [-1, 1]) s += K.rect(L, x + sx * w * 0.46 - 0.03 * ppm, seatY - 0.32 * ppm, 0.06 * ppm, 0.34 * ppm, '#3f3b50', { rx: 2, shade: 'h' });
    for (let i = 0; i < 2; i++) s += K.rect(L, x - w / 2, seatY - 0.27 * ppm + i * 0.15 * ppm, w, 0.11 * ppm, o.wood || '#b9703c', { rx: 2, tex: 'Wood', texOp: 0.8 });
    s += K.rect(L, x - w / 2 - 0.02 * ppm, seatY, w + 0.04 * ppm, sh * 1.8, o.wood || '#b9703c', { rx: 2, tex: 'Wood', texOp: 0.8 });
    s += K.rect(L, x - w / 2 - 0.02 * ppm, seatY + sh * 1.8, w + 0.04 * ppm, sh * 0.8, '#8d5228', { rx: 2, shade: 'v' });
    return s;
  };

  // ---------- carro de lado (sem contorno preto) ----------
  K.car = function (L, x, y, ppm, col, o = {}) {
    const d = o.dir || 1, len = 4.2 * ppm, hh = 1.45 * ppm, bx = x - len / 2; let s = '';
    const X = u => bx + (d > 0 ? u : 1 - u) * len, Y = v => y - v * hh;
    s += K.contact(L, x, y + 2, len * 1.04, ppm * 0.42) + K.cast(L, x, y, len * 0.9, hh * 0.9, { op: 0.9 });
    s += K.path(L, `M ${f2(X(0.02))} ${f2(Y(0.18))} Q ${f2(X(0))} ${f2(Y(0.42))} ${f2(X(0.06))} ${f2(Y(0.5))} L ${f2(X(0.20))} ${f2(Y(0.56))} L ${f2(X(0.31))} ${f2(Y(0.93))} Q ${f2(X(0.34))} ${f2(Y(1))} ${f2(X(0.42))} ${f2(Y(1))} L ${f2(X(0.66))} ${f2(Y(1))} Q ${f2(X(0.72))} ${f2(Y(0.98))} ${f2(X(0.78))} ${f2(Y(0.62))} L ${f2(X(0.95))} ${f2(Y(0.55))} Q ${f2(X(1))} ${f2(Y(0.42))} ${f2(X(0.98))} ${f2(Y(0.18))} Z`, col, { shade: 'v' });
    s += K.path(L, `M ${f2(X(0.325))} ${f2(Y(0.88))} L ${f2(X(0.37))} ${f2(Y(0.96))} L ${f2(X(0.645))} ${f2(Y(0.96))} L ${f2(X(0.725))} ${f2(Y(0.66))} L ${f2(X(0.33))} ${f2(Y(0.66))} Z`, '#9fcdee', { raw: true, edge: true, shade: false });
    s += `<path d="M ${f2(X(0.325))} ${f2(Y(0.88))} L ${f2(X(0.37))} ${f2(Y(0.96))} L ${f2(X(0.645))} ${f2(Y(0.96))} L ${f2(X(0.725))} ${f2(Y(0.66))} L ${f2(X(0.33))} ${f2(Y(0.66))} Z" fill="url(#cgGlass)"/>`;
    s += `<line x1="${f2(X(0.50))}" y1="${f2(Y(0.96))}" x2="${f2(X(0.50))}" y2="${f2(Y(0.66))}" stroke="${L.edge(col)}" stroke-width="2.2"/>`;
    for (const wx of [0.22, 0.78]) { s += K.circ(L, X(wx), Y(0.16), ppm * 0.34, '#2c2a38', { shade: false, edge: false }) + K.circ(L, X(wx), Y(0.16), ppm * 0.17, '#a9a6b8', { shade: 'v' }); }
    const hl = L.night || L.dusk * 0.5 > 0.2;
    s += K.rect(L, X(d > 0 ? 0.95 : 0.0) - 0.03 * len, Y(0.40), 0.05 * len, 0.1 * hh, hl ? '#fff2c0' : '#f4efe0', { raw: true, shade: false, edge: false, rx: 3 });
    s += K.rect(L, X(d > 0 ? 0.0 : 0.95) - 0.01 * len, Y(0.40), 0.04 * len, 0.1 * hh, '#d8453a', { shade: false, edge: false, rx: 3 });
    if (L.night) s += K.glow(L, X(d > 0 ? 1.02 : -0.02), Y(0.34), ppm * 0.9, ppm * 0.45, 0.8);   // farol aceso
    return s;
  };

  // ---------- janela de fachada: moldura, vidro (reflexo de dia, laranja no entardecer, aceso à noite), caixilho, peitoril ----------
  K.win = function (L, x, y, w, h, o = {}) {
    const lit = o.lit != null ? o.lit : false, frame = o.frame || '#f7f1e6', pad = Math.max(5, w * 0.08); let s = '';
    if (lit && L.winLit > 0.1) s += K.glow(L, x + w / 2, y + h / 2, w * 1.1, h * 0.8, 0.55 * L.winLit);
    s += K.rect(L, x - 3, y - 3, w + 6, h + 6, frame, { rx: 3, shade: 'v' });
    const gx = x + pad, gy = y + pad, gw = w - 2 * pad, gh = h - 2 * pad;
    if (lit && L.winLit > 0.1) {
      s += `<rect x="${f2(gx)}" y="${f2(gy)}" width="${f2(gw)}" height="${f2(gh)}" fill="url(#cgGlassLit)" opacity="${f2(Math.max(0.55, L.winLit))}"/>`;
      if (o.curtain) s += K.rect(L, gx, gy, gw * 0.22, gh, o.curtain, { shade: 'h', edge: false, op: 0.85 }) + K.rect(L, gx + gw * 0.78, gy, gw * 0.22, gh, o.curtain, { shade: 'h', edge: false, op: 0.85 });
    } else {
      s += `<rect x="${f2(gx)}" y="${f2(gy)}" width="${f2(gw)}" height="${f2(gh)}" fill="url(#cgGlass)" stroke="${L.edge(frame)}" stroke-width="1"/>`;
      if (!L.night) s += `<polygon points="${f2(gx + gw * 0.12)},${f2(gy + gh)} ${f2(gx + gw * 0.52)},${f2(gy)} ${f2(gx + gw * 0.72)},${f2(gy)} ${f2(gx + gw * 0.32)},${f2(gy + gh)}" fill="#fff" opacity="0.22"/>`;
    }
    if (o.bars !== false) s += `<rect x="${f2(x + w / 2 - 2)}" y="${f2(gy)}" width="4" height="${f2(gh)}" fill="${L.c(frame)}"/>` + (h > w * 1.25 ? `<rect x="${f2(gx)}" y="${f2(y + h * 0.42)}" width="${f2(gw)}" height="4" fill="${L.c(frame)}"/>` : '');
    s += K.rect(L, x - 8, y + h + 1, w + 16, 8, mix(frame, '#000000', 0.06), { rx: 2, shade: 'v' });
    return s;
  };

  // toldo listrado com borda recortada
  K.awning = function (L, x, y, w, h, c1, c2) {
    let s = '', n = Math.max(4, Math.round(w / 38)), sw = w / n;
    for (let i = 0; i < n; i++) s += K.path(L, `M ${f2(x + i * sw)} ${f2(y)} L ${f2(x + (i + 1) * sw)} ${f2(y)} L ${f2(x + (i + 1) * sw + 3)} ${f2(y + h)} Q ${f2(x + (i + 0.5) * sw + 1)} ${f2(y + h + h * 0.4)} ${f2(x + i * sw - 3)} ${f2(y + h)} Z`, i % 2 ? c2 : c1, { shade: 'v', edge: false });
    return s + `<rect x="${f2(x)}" y="${f2(y + h + h * 0.18)}" width="${f2(w)}" height="${f2(h * 0.22)}" fill="url(#cgShadow)" opacity="0.18"/>`;
  };

  // ---------- vaso com planta (folhas em coral/ocre/vinho, nunca verde) ----------
  K.planta = function (L, x, y, h, o = {}) {
    const r = rng(o.seed || 3), pal = FOLHAGEM[(o.pal != null ? o.pal : 1) % 3], pw = h * 0.20; let s = '';
    s += K.contact(L, x, y + 2, pw * 2.2, pw * 0.5) + K.cast(L, x, y, pw * 1.2, h * 0.9, { op: 0.8 });
    const n = o.n || 9;
    for (let i = 0; i < n; i++) {
      const a = (-70 + i * (140 / (n - 1))) * Math.PI / 180, len = h * (0.50 + r() * 0.35), bx = x, by = y - h * 0.26, tx = bx + Math.sin(a) * len * 0.7, ty = by - Math.cos(a) * len;
      s += `<path d="M ${f2(bx)} ${f2(by)} Q ${f2(bx + Math.sin(a) * len * 0.15)} ${f2(by - len * 0.6)} ${f2(tx)} ${f2(ty)}" stroke="${L.c('#7a4a2e')}" stroke-width="${f2(h * 0.012 + 1.5)}" fill="none"/>`;
      s += `<ellipse cx="${f2(tx)}" cy="${f2(ty)}" rx="${f2(h * 0.075)}" ry="${f2(h * 0.145)}" transform="rotate(${f2(a * 57.3)} ${f2(tx)} ${f2(ty)})" fill="${L.c(pal[i % 2 ? 0 : 1])}" stroke="${L.edge(pal[i % 2 ? 0 : 1])}" stroke-width="1.2"/>`;
      s += `<ellipse cx="${f2(tx - 3)}" cy="${f2(ty - 6)}" rx="${f2(h * 0.03)}" ry="${f2(h * 0.08)}" transform="rotate(${f2(a * 57.3)} ${f2(tx)} ${f2(ty)})" fill="${L.c(pal[2])}" opacity="0.3"/>`;
    }
    s += K.path(L, `M ${f2(x - pw)} ${f2(y - h * 0.27)} L ${f2(x + pw)} ${f2(y - h * 0.27)} L ${f2(x + pw * 0.72)} ${f2(y)} L ${f2(x - pw * 0.72)} ${f2(y)} Z`, '#c8604a', { shade: 'h', tex: 'Grain' });
    s += K.rect(L, x - pw * 1.08, y - h * 0.31, pw * 2.16, h * 0.06, '#d97a5e', { rx: 4, shade: 'v' });
    return s;
  };

  K.pick = pick;
  return K;
})();
