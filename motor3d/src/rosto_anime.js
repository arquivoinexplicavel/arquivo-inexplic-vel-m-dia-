// Rosto, cabelo e jaqueta do ELENCO ANIME (Ep. "Eu Não Tenho Inimigos" em diante). Script CLÁSSICO, carregado DEPOIS de characters2.js e rig2.js.
// Tudo é opt-in por personagem: só age quando CAST2[id].anime está ligado (os personagens novos de personagens_mercado.js). Para o Polo e para
// qualquer personagem antigo as funções originais rodam SEM alteração (o SVG sai idêntico byte a byte); padrao/ continua intacto.
//
// O que resolve (travas anti-bug do episódio):
//  • olho: esclera + pupila SEMPRE juntas. A pálpebra desce com a pupila (a pupila acompanha), e acima de 0,62 de fechamento o olho vira um ARCO
//    (◡ sereno) em vez de uma esclera branca sem pupila. Zero "olho branco" em qualquer quadro do piscar.
//  • expressões: furious (sobrancelha furiosa, dentes, veia de raiva), serene (olhos fechados em arco + sorriso de paz), calm, neutral, worried,
//    surprised, sad, tired. Os nomes antigos do motor (angry, happy, joy…) são mapeados.
//  • cabelo: 'spiky' (espetado) e 'messy' (bagunçado loiro-ocre); cicatriz discreta (P.scar); jaqueta de zíper (P.jaqueta).
(function () {
  if (typeof face2 !== 'function' || face2.__anime) return;
  const _face2 = face2, _hairFront = hairFront2, _hairBack = hairBack2, _torso = torso2;
  const MAP = { angry: 'furious', happy: 'calm', joy: 'calm', laugh: 'calm', smug: 'neutral', o: 'surprised' };
  const brow = (P) => P.browC || P.hairC || OL;

  // ------------------------------------------------------------------------------------------------ olhos
  function olho(P, d, k, cx, ey, rx, ry, E, side, dir) {
    const sk = P.skin, skD = shade(sk, 0.2), id = `ea${P.seed}${k < 0 ? 'l' : 'r'}${side ? 's' : ''}`;
    const bl = Math.max(d.blink || 0, autoBlink(d.t, P.seed)), lid = Math.max(E.lid, bl);
    if (E.fechado || lid >= 0.62) {                                                     // olho fechado = arco ◡ (nunca esclera sem pupila)
      const w = rx * 0.98, y = ey + 1, bow = E.fechado ? 9.5 : 7;
      return `<path d="M ${f2(cx - w)} ${f2(y - 2)} Q ${f2(cx)} ${f2(y + bow * 2)} ${f2(cx + w)} ${f2(y - 2)}" stroke="${OL}" stroke-width="6.5" fill="none" stroke-linecap="round"/>` +
        (E.fechado ? `<path d="M ${f2(cx + k * w)} ${f2(y - 1)} l ${k * 7} -3 M ${f2(cx + k * (w - 3))} ${f2(y + 3)} l ${k * 8} 1" stroke="${OL}" stroke-width="3.6" stroke-linecap="round"/>` : '');
    }
    const big = E.big || 1, RX = rx * big, RY = ry * big * (E.altura || 1);
    const px = cx + (d.lx || 0) * 6 + (side ? dir * 5 : (d.face || 0) * 3), py = ey + 2 + (d.ly || 0) * 6 + lid * 5, pr = E.pupila || 6.5;
    let s = `<ellipse cx="${f2(cx)}" cy="${ey}" rx="${f2(RX)}" ry="${f2(RY)}" fill="#fffdf6"/>`;
    s += `<clipPath id="${id}"><ellipse cx="${f2(cx)}" cy="${ey}" rx="${f2(RX)}" ry="${f2(RY)}"/></clipPath><g clip-path="url(#${id})">`;
    s += `<circle cx="${f2(px)}" cy="${f2(py)}" r="${pr}" fill="${OL}"/><circle cx="${f2(px + 2)}" cy="${f2(py - 2.5)}" r="2.1" fill="#fff"/>`;
    // pálpebra superior: linha reta (inclinada na raiva: ponta de dentro desce)
    const ly = ey - RY + 2 * RY * Math.min(lid, 0.6), sl = (E.inclina || 0) * k;       // k<0 = olho esquerdo (de dentro = lado direito)
    if (lid > 0.02 || E.inclina) s += `<path d="M ${f2(cx - RX - 2)} ${f2(ly - sl * 0.5 - (E.inclina ? 3 : 0))} L ${f2(cx + RX + 2)} ${f2(ly + sl * 0.5 - (E.inclina ? 3 : 0))} L ${f2(cx + RX + 2)} ${f2(ey - RY - 4)} L ${f2(cx - RX - 2)} ${f2(ey - RY - 4)} Z" fill="${skD}"/>`;
    s += '</g>';
    s += `<ellipse cx="${f2(cx)}" cy="${ey}" rx="${f2(RX)}" ry="${f2(RY)}" fill="none" stroke="${OL}" stroke-width="4.5"/>`;
    if (lid > 0.02 || E.inclina) s += `<path d="M ${f2(cx - RX - 1)} ${f2(ly - sl * 0.5 - (E.inclina ? 3 : 0))} L ${f2(cx + RX + 1)} ${f2(ly + sl * 0.5 - (E.inclina ? 3 : 0))}" stroke="${OL}" stroke-width="6" stroke-linecap="round"/>`;
    return s;
  }

  // sobrancelha por expressão (k<0 esquerda). Retorna path grosso na cor do cabelo.
  function sobrancelha(P, E, k, cx, ey) {
    const c = brow(P), y = ey - 30 + (E.by || 0), w = E.bw || 8;
    if (E.furia) {                                   // \ /  grossa, ponta de dentro desce muito, aba externa alta
      const xo = cx + k * 21, xi = cx - k * 15;
      return `<path d="M ${f2(xo)} ${f2(y - 12)} Q ${f2(cx + k * 2)} ${f2(y - 1)} ${f2(xi)} ${f2(y + 14)}" stroke="${OL}" stroke-width="${w + 5}" fill="none" stroke-linecap="round"/>` +
        `<path d="M ${f2(xo)} ${f2(y - 12)} Q ${f2(cx + k * 2)} ${f2(y - 1)} ${f2(xi)} ${f2(y + 14)}" stroke="${c}" stroke-width="${w + 1}" fill="none" stroke-linecap="round"/>`;
    }
    const inner = E.bi || 0, yi = y + inner, yo = y - (E.bo || 0);
    return `<path d="M ${f2(cx - 16)} ${f2(k < 0 ? yo : yi)} Q ${f2(cx)} ${f2(y - 8 + (E.arco || 0))} ${f2(cx + 16)} ${f2(k < 0 ? yi : yo)}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  }

  // ------------------------------------------------------------------------------------------------ face completa (substitui face2 só para o elenco anime)
  const EXP = {
    neutral:  { lid: 0.30, boca: 'reta' },
    calm:     { lid: 0.40, boca: 'sorriso', bo: 1, bi: -1, bw: 7.5 },
    serene:   { fechado: true, boca: 'sorriso', by: -3, bo: 2, bi: -2, bw: 7 },
    furious:  { lid: 0.30, inclina: 9, pupila: 5, furia: true, bw: 9, boca: 'grito', big: 1.0, altura: 0.82 },
    worried:  { lid: 0.12, bi: 11, bo: -2, boca: 'preocupado', by: -2 },
    surprised:{ lid: 0, big: 1.15, pupila: 4.2, by: -14, bi: 0, boca: 'o' },
    sad:      { lid: 0.44, bi: 10, bo: -1, boca: 'triste' },
    tired:    { lid: 0.52, bi: 9, boca: 'triste', by: 2 },
  };
  function face2A(P, d, fx, dir, side) {
    const nome = MAP[d.expr] || d.expr || 'neutral', E = EXP[nome] || EXP.neutral, sk = P.skin;
    const ey = H2 - 8, sep = side ? 18 : 30, rx = 15, ry = 17;
    let s = '';
    for (const k of [-1, 1]) {
      const cx = fx + k * sep;
      s += sobrancelha(P, E, k, cx, ey) + olho(P, d, k, cx, ey, rx, ry, E, side, dir);
    }
    // nariz (bulbo) e bochechas
    const nx = fx + (side ? dir * 30 : (d.face || 0) * 6), ny = H2 + 22;
    s += `<ellipse cx="${f2(nx)}" cy="${ny}" rx="15" ry="13" fill="${shade(sk, 0.12)}" stroke="${OL}" stroke-width="${LW - 1}"/><circle cx="${f2(nx - 4)}" cy="${ny - 5}" r="4" fill="#fff" opacity="0.4"/>`;
    if (P.blush) for (const k of [-1, 1]) s += `<ellipse cx="${f2(fx + k * 44)}" cy="${H2 + 28}" rx="15" ry="9" fill="#e85a5a" opacity="0.3"/>`;
    if (nome === 'furious') for (const k of [-1, 1]) s += `<path d="M ${f2(fx + k * 36)} ${H2 + 18} l ${k * 18} 4 M ${f2(fx + k * 38)} ${H2 + 28} l ${k * 18} 5 M ${f2(fx + k * 40)} ${H2 + 38} l ${k * 16} 6" stroke="#b01c24" stroke-width="3.4" stroke-linecap="round" opacity="0.7"/>`;
    if (P.scar && !side) s += `<g transform="translate(${f2(fx)} 0)"><path d="M 40 ${H2 + 10} L 56 ${H2 + 36}" stroke="#a85a4a" stroke-width="4.6" stroke-linecap="round"/><path d="M 43 ${H2 + 16} l 8 -4 M 48 ${H2 + 24} l 8 -4 M 53 ${H2 + 32} l 7 -4" stroke="#a85a4a" stroke-width="2.6" stroke-linecap="round"/></g>`;
    // boca
    const mx = fx * 0.9 + (side ? dir * 18 : 0), my = H2 + 52, m = clamp(d.mouth || 0), lip = shade(sk, 0.32);
    if (E.boca === 'grito') {
      const h = 14 + 30 * Math.max(m, 0.55), w = 28 + 6 * m;
      s += `<path d="M ${f2(mx - w)} ${my - 8} Q ${f2(mx)} ${f2(my - 14)} ${f2(mx + w)} ${my - 8} L ${f2(mx + w * 0.78)} ${f2(my + h * 0.72)} Q ${f2(mx)} ${f2(my + h)} ${f2(mx - w * 0.78)} ${f2(my + h * 0.72)} Z" fill="#6a1c28" stroke="${OL}" stroke-width="4.8" stroke-linejoin="round"/>` +
        `<path d="M ${f2(mx - w + 4)} ${my - 7} Q ${f2(mx)} ${f2(my - 12)} ${f2(mx + w - 4)} ${my - 7} L ${f2(mx + w - 7)} ${my + 6} Q ${f2(mx)} ${my + 1} ${f2(mx - w + 7)} ${my + 6} Z" fill="#fff"/>` +
        `<ellipse cx="${f2(mx)}" cy="${f2(my + h * 0.6)}" rx="${f2(w * 0.5)}" ry="${f2(h * 0.2)}" fill="#e0606a"/>`;
    } else if (m > 0.05 && nome !== 'serene') {
      s += `<path d="M ${f2(mx - 22)} ${my - 6} Q ${f2(mx)} ${f2(my + 4 + m * 26)} ${f2(mx + 22)} ${my - 6} Q ${f2(mx)} ${my - 2} ${f2(mx - 22)} ${my - 6} Z" fill="#6a1c28" stroke="${OL}" stroke-width="4.5" stroke-linejoin="round"/>`;
      if (m > 0.3) s += `<ellipse cx="${f2(mx)}" cy="${f2(my + m * 16)}" rx="9" ry="5" fill="#e0606a"/>`;
    } else if (E.boca === 'o') s += `<ellipse cx="${f2(mx)}" cy="${my}" rx="10" ry="13" fill="#6a1c28" stroke="${OL}" stroke-width="4.5"/><ellipse cx="${f2(mx)}" cy="${my + 6}" rx="6" ry="4" fill="#e0606a"/>`;
    else if (E.boca === 'sorriso') s += `<path d="M ${f2(mx - 17)} ${my - 3} Q ${f2(mx)} ${my + 12} ${f2(mx + 17)} ${my - 3}" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M ${f2(mx - 9)} ${my + 9} q 9 5 18 0" stroke="${lip}" stroke-width="3.6" fill="none"/>`;
    else if (E.boca === 'triste' || E.boca === 'preocupado') s += `<path d="M ${f2(mx - 15)} ${my + 6} Q ${f2(mx)} ${my - 6} ${f2(mx + 15)} ${my + 6}" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    else s += `<path d="M ${f2(mx - 13)} ${my} Q ${f2(mx)} ${my - 3} ${f2(mx + 13)} ${my}" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M ${f2(mx - 8)} ${my + 6} q 8 4 16 0" stroke="${lip}" stroke-width="4" fill="none"/>`;
    // veia de raiva (💢) na têmpora, pulsando
    if (nome === 'furious' && !side) {
      const p = 1 + 0.12 * Math.sin((d.t || 0) * 18), x = fx + 58, y = H2 - 36, ar = (a, b, c, e) => `M ${a} ${b} Q ${c} ${e} ${a + (a < 0 ? -1 : 1) * 0} ${b}`;
      const arc = (sx, sy) => `<path d="M ${sx * 4} ${sy * 4} Q ${sx * 15} ${sy * 4} ${sx * 15} ${sy * 15} Q ${sx * 4} ${sy * 15} ${sx * 4} ${sy * 4}" fill="none"/>`;
      s += `<g transform="translate(${f2(x)} ${f2(y)}) scale(${f2(p)})" stroke="${OL}" stroke-width="3" stroke-linejoin="round">` +
        [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([sx, sy]) => `<path d="M ${sx * 3} ${sy * 3} Q ${sx * 17} ${sy * 3} ${sx * 17} ${sy * 17} Q ${sx * 3} ${sy * 17} ${sx * 3} ${sy * 3} Z" fill="#e02a26"/>`).join('') + '</g>';
    }
    return s;
  }
  face2 = function (P, d, fx, dir, side) { return P && P.anime ? face2A(P, d, fx, dir, side) : _face2(P, d, fx, dir, side); };

  // ------------------------------------------------------------------------------------------------ cabelo
  // espetado (Surtado): coroa de pontas + franja curta em pontas; bagunçado (Calmo): tufos loiro-ocre assimétricos com mechas na testa e ao lado das orelhas
  function spikes(P, tips, r0, c) {
    let p = '';
    tips.forEach(([a, h, w], i) => {
      const A = a * Math.PI / 180, a0 = (a - w) * Math.PI / 180, a1 = (a + w) * Math.PI / 180;
      const bx0 = Math.cos(a0) * r0, by0 = H2 + Math.sin(a0) * r0, bx1 = Math.cos(a1) * r0, by1 = H2 + Math.sin(a1) * r0, tx = Math.cos(A) * (r0 + h), ty = H2 + Math.sin(A) * (r0 + h);
      p += (i ? ' ' : '') + `L ${f2(bx0)} ${f2(by0)} Q ${f2((bx0 + tx) / 2 + 2)} ${f2((by0 + ty) / 2)} ${f2(tx)} ${f2(ty)} Q ${f2((bx1 + tx) / 2 - 2)} ${f2((by1 + ty) / 2)} ${f2(bx1)} ${f2(by1)}`;
    });
    return p;
  }
  function cabeloFrente(P, d, dir, fx) {
    const c = P.hairC || '#2a1810', hl = lite(c, 0.38);
    if (P.hair === 'spiky') {
      const tips = [[200, 44, 8], [216, 58, 8], [232, 66, 8], [248, 74, 8], [264, 70, 8], [280, 78, 8], [296, 68, 8], [312, 62, 8], [328, 56, 8], [344, 40, 8]];
      let s = `<path d="M -86 ${H2 + 4} ${spikes(P, tips, 84, c)} L 86 ${H2 + 4} Q 76 ${H2 - 34} ${f2(fx + 38)} ${H2 - 48} L ${f2(fx + 22)} ${H2 - 28} L ${f2(fx + 6)} ${H2 - 52} L ${f2(fx - 8)} ${H2 - 30} L ${f2(fx - 24)} ${H2 - 54} L ${f2(fx - 40)} ${H2 - 30} L ${f2(fx - 56)} ${H2 - 46} Q -80 ${H2 - 30} -86 ${H2 + 4} Z" fill="${c}" stroke="${OL}" stroke-width="${LW}" stroke-linejoin="round"/>`;
      s += `<path d="M -30 ${H2 - 66} q 6 -14 18 -20 M 6 ${H2 - 72} q 6 -14 18 -20 M 40 ${H2 - 64} q 6 -10 16 -14" stroke="${hl}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
      return s;
    }
    if (P.hair === 'messy') {
      const tips = [[196, 36, 11], [214, 46, 10], [232, 40, 10], [250, 58, 9], [268, 44, 9], [286, 54, 10], [304, 42, 10], [322, 48, 10], [340, 34, 10]];
      let s = `<path d="M -86 ${H2 + 8} ${spikes(P, tips, 83, c)} L 86 ${H2 + 8} Q 82 ${H2 - 20} 66 ${H2 - 40} Q 44 ${H2 - 52} ${f2(fx + 16)} ${H2 - 40} Q ${f2(fx - 8)} ${H2 - 58} ${f2(fx - 30)} ${H2 - 42} Q ${f2(fx - 52)} ${H2 - 50} -74 ${H2 - 30} Q -84 ${H2 - 16} -86 ${H2 + 8} Z" fill="${c}" stroke="${OL}" stroke-width="${LW}" stroke-linejoin="round"/>`;
      s += `<path d="M ${f2(fx - 34)} ${H2 - 46} L ${f2(fx - 22)} ${H2 - 26} L ${f2(fx - 10)} ${H2 - 48} L ${f2(fx + 4)} ${H2 - 30} L ${f2(fx + 18)} ${H2 - 50} L ${f2(fx + 34)} ${H2 - 34} L ${f2(fx + 40)} ${H2 - 52} Z" fill="${c}" stroke="${OL}" stroke-width="${LW - 1}" stroke-linejoin="round"/>`;
      s += `<path d="M -44 ${H2 - 62} q 12 -12 28 -10 M 10 ${H2 - 66} q 12 -8 26 -4" stroke="${hl}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      s += `<path d="M -84 ${H2 + 6} Q -98 ${H2 + 34} -80 ${H2 + 52} Q -76 ${H2 + 28} -78 ${H2 + 8} Z M 84 ${H2 + 6} Q 98 ${H2 + 34} 80 ${H2 + 52} Q 76 ${H2 + 28} 78 ${H2 + 8} Z" fill="${c}" stroke="${OL}" stroke-width="${LW - 1}" stroke-linejoin="round"/>`;
      return s;
    }
    return _hairFront(P, d, dir, fx);
  }
  hairFront2 = function (P, d, dir, fx) { return P && P.anime && (P.hair === 'spiky' || P.hair === 'messy') ? cabeloFrente(P, d, dir, fx) : _hairFront(P, d, dir, fx); };
  hairBack2 = function (P, dir) {
    if (P && P.anime && P.hair === 'messy') {
      const c = P.hairC; let s = '';
      for (const [x, y, r] of [[-86, H2 - 6, 24], [90, H2 - 14, 22], [-70, H2 - 52, 22], [74, H2 - 56, 20], [-94, H2 + 30, 16]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${OL}" stroke-width="${LW}"/>`;
      return s;
    }
    return _hairBack(P, dir);
  };

  // ------------------------------------------------------------------------------------------------ jaqueta de zíper (colarinho escuro, zíper, bolsos)
  torso2 = function (P, d, k) {
    const r = _torso(P, d, k);
    if (!P || !P.jaqueta) return r;
    const zip = `<path d="M -26 -244 L 0 -214 L 26 -244" fill="${P.topD}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`;
    r.svg = r.svg.replace(/<path d="M -26 -244 L 0 -214 L 26 -244" fill="#fff" stroke="[^"]*" stroke-width="4"\/>/, zip).replace(/<circle cx="0" cy="-(190|160)" r="4" fill="#1e1820"\/>/g, '');
    r.svg += `<path d="M 0 -216 L 0 -118" stroke="${OL}" stroke-width="5.5" stroke-linecap="round"/><path d="M 0 -216 L 0 -118" stroke="${P.zip || '#e8d8b8'}" stroke-width="2.6" stroke-dasharray="6 4"/>` +
      `<path d="M -36 -150 L -14 -146 M 36 -150 L 14 -146" stroke="${shade(P.top, 0.4)}" stroke-width="5" stroke-linecap="round" opacity="0.75"/>`;
    return r;
  };
  face2.__anime = true;
  globalThis.__animeRosto = { EXP, MAP };
})();
