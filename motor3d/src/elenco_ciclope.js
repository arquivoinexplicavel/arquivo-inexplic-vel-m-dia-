// Elenco do episódio "O Ciclope da Praça" (Cidade do Polo): o CICLOPE e o CARA DA PANELA.
//
// Script CLÁSSICO, carregado DEPOIS de padrao/web/characters2.js e de motor3d/src/rig2.js (ver motor3d/index.html e tools/ficha_ciclope.html).
// padrao/ continua intacto: aqui só se REGISTRAM personagens novos no CAST2 (global) e se embrulham funções de desenho (head2, face2, torso2,
// limb2, fedora, person) com o mesmo truque do rig2.js. Qualquer personagem que não seja um dos dois sai byte a byte igual ao de antes.
// Mesmo traço do Polo (contorno preto #1e1820, cabeça redonda, mãos de luva, sombreado igual) e ZERO verde em qualquer cor.
//
//   CAST2.ciclope   gigante de ~2,8 m (scale 1,9; cabeça no topo ≈ 2,76 m), pele terracota, túnica de couro, capuz e UM olho grande
//                   no centro do rosto. Expressões do person(): neutral = calmo/ingênuo, surprised, happy, worried, sad. Vistas: frente e lado (de costas
//                   desenha cabeça lisa: não é usada no episódio).
//   CAST2.cara      cidadão comum (1,75 m, camisa azul-poeira). `hat: 'panela'` = panela cinza de capacete (frente, lado e costas); sem ela, cabelo curto.
//   panelaProp()    SVG da panela na mão (holdR / holdL do person()): origem = a mão.
(function () {
  if (typeof CAST2 === 'undefined' || typeof head2 !== 'function') return;
  if (CAST2.ciclope) return;

  // ---------------------------------------------------------------------------------------------------- elenco
  CAST2.ciclope = { skin: '#bb7a5c', top: '#74513c', topD: '#523626', topType: 'tee', bottom: '#3c2c2a', shoes: '#2c2120', hands: '#bb7a5c', hair: 'bald',
    w: 1.5, scale: 1.9, seed: 61, ciclope: 1, brow: '#3a2620' };
  CAST2.cara = { skin: '#d79b6d', top: '#5f82b4', topD: '#42628f', topType: 'shirt', bottom: '#6b5a4a', shoes: '#3a2a22', hair: 'short', hairC: '#2a1a14',
    w: 0.98, seed: 62, blush: 0, cara: 1 };

  const ink = '#1e1820';
  const TERRA_ESC = '#8c5a44';

  // ---------------------------------------------------------------------------------------------------- rosto do ciclope
  const _face2 = face2;
  face2 = function (P, d, fx, dir, side) {
    if (!P.ciclope) return _face2(P, d, fx, dir, side);
    const e = d.expr || 'neutral', sk = P.skin, skD = shade(sk, 0.2), bl = Math.max(d.blink || 0, autoBlink(d.t, P.seed));
    // um olho só, enorme, no centro do rosto: branco, íris âmbar, pupila grande, pálpebra pesada (calma/ingênua), uma sobrancelha grossa
    const cx = side ? dir * 40 : fx * 0.8, cy = H2 - 6, rx = side ? 28 : 44, ry = 45;
    const lid0 = { neutral: 0.2, happy: 0.26, surprised: 0, worried: 0.12, sad: 0.4, angry: 0.34, smug: 0.4, joy: 0.2, laugh: 0.2 }[e] ?? 0.2;
    const big = e === 'surprised' ? 1.12 : 1, ex = rx * big, ey = ry * big;
    const brow = { neutral: [0, 0], happy: [-2, 0], surprised: [-12, 0], worried: [-4, 9], sad: [0, 11], angry: [4, -12], smug: [0, -4], joy: [-6, 0], laugh: [-6, 0] }[e] || [0, 0];
    let s = '';
    const by = cy - ey - 14 + brow[0];                                           // sobrancelha única, grossa, sobre o olho
    s += `<path d="M ${f2(cx - ex - 8)} ${f2(by + 6 + brow[1] * 0.5)} Q ${f2(cx)} ${f2(by - 14)} ${f2(cx + ex + 8)} ${f2(by + 6 + brow[1] * 0.5)}" stroke="${P.brow}" stroke-width="13" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M ${f2(cx - ex * 0.5)} ${f2(by - 26)} q ${f2(ex * 0.5)} -8 ${f2(ex)} 0" stroke="${skD}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>`;   // ruga da testa
    s += `<ellipse cx="${f2(cx)}" cy="${f2(cy)}" rx="${f2(ex)}" ry="${f2(ey)}" fill="#fffdf6" stroke="${ink}" stroke-width="5.5"/>`;
    const pr = (e === 'surprised' ? 12 : 17), px = cx + (d.lx || 0) * 11 + (side ? dir * 6 : (d.face || 0) * 3), py = cy + 3 + (d.ly || 0) * 10;
    s += `<circle cx="${f2(px)}" cy="${f2(py)}" r="${f2(pr * (side ? 0.8 : 1) * 1.55)}" fill="#9a6428"/><circle cx="${f2(px)}" cy="${f2(py)}" r="${f2(pr * (side ? 0.8 : 1) * 1.55)}" fill="none" stroke="#6a3f18" stroke-width="3.5"/>`;   // íris âmbar
    s += `<circle cx="${f2(px)}" cy="${f2(py)}" r="${f2(pr * (e === 'surprised' ? 0.5 : 0.78))}" fill="${ink}"/><circle cx="${f2(px + 6)}" cy="${f2(py - 8)}" r="${f2(pr * 0.3)}" fill="#fff"/><circle cx="${f2(px - 7)}" cy="${f2(py + 7)}" r="${f2(pr * 0.15)}" fill="#fff" opacity="0.8"/>`;
    s += lidPath(cx, cy, ex, ey, Math.max(bl, lid0), skD);
    if (e === 'happy' || e === 'joy') s += `<path d="M ${f2(cx - ex * 0.8)} ${f2(cy + ey + 6)} Q ${f2(cx)} ${f2(cy + ey - 2)} ${f2(cx + ex * 0.8)} ${f2(cy + ey + 6)}" stroke="${skD}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
    // nariz largo e achatado, narinas
    const nx = side ? dir * 66 : fx * 0.5, ny = H2 + 32;
    s += `<ellipse cx="${f2(nx)}" cy="${ny}" rx="${side ? 14 : 22}" ry="14" fill="${shade(sk, 0.1)}" stroke="${ink}" stroke-width="${LW - 1}"/><circle cx="${f2(nx - (side ? 0 : 8))}" cy="${ny + 3}" r="3.2" fill="${ink}" opacity="0.55"/>` + (side ? '' : `<circle cx="${f2(nx + 8)}" cy="${ny + 3}" r="3.2" fill="${ink}" opacity="0.55"/>`);
    s += `<circle cx="${f2(nx - 6)}" cy="${ny - 5}" r="4" fill="#fff" opacity="0.35"/>`;
    // boca: sorriso pequeno e tranquilo; aberta quando fala
    const mx = side ? dir * 42 : fx * 0.7, my = H2 + 62, m = clamp(d.mouth || 0), lip = shade(sk, 0.34);
    if (m > 0.05) {
      s += `<path d="M ${f2(mx - 27)} ${my - 6} Q ${f2(mx)} ${f2(my + 6 + m * 30)} ${f2(mx + 27)} ${my - 6} Q ${f2(mx)} ${my - 2} ${f2(mx - 27)} ${my - 6} Z" fill="#6a1c28" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"/>`;
      if (m > 0.3) s += `<ellipse cx="${f2(mx)}" cy="${f2(my + m * 17)}" rx="12" ry="6" fill="#e0606a"/>`;
    } else if (e === 'sad' || e === 'worried') s += `<path d="M ${f2(mx - 20)} ${my + 6} Q ${f2(mx)} ${my - 7} ${f2(mx + 20)} ${my + 6}" stroke="${ink}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
    else if (e === 'happy' || e === 'joy') s += `<path d="M ${f2(mx - 26)} ${my - 5} Q ${f2(mx)} ${my + 16} ${f2(mx + 26)} ${my - 5}" stroke="${ink}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
    else s += `<path d="M ${f2(mx - 20)} ${my} Q ${f2(mx)} ${my + 9} ${f2(mx + 20)} ${my}" stroke="${ink}" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M ${f2(mx - 9)} ${my + 9} q 9 5 18 0" stroke="${lip}" stroke-width="4" fill="none"/>`;
    return s;
  };

  // rosto do CARA DA PANELA: o face2 original usa pálpebra pesada (a raiva saía sonolenta) e de lado desenha dois olhos. Aqui: olhos abertos,
  // sobrancelhas grossas por expressão, olheiras no cansaço, boca aberta com dentes ao gritar.
  const _face2b = face2;
  face2 = function (P, d, fx, dir, side) {
    if (!P.cara) return _face2b(P, d, fx, dir, side);
    const e = d.expr || 'neutral', sk = P.skin, skD = shade(sk, 0.2), bl = Math.max(d.blink || 0, autoBlink(d.t, P.seed)), hc = P.hairC || '#2a1a14';
    const ey = H2 - 6, sep = side ? 0 : 30, rx = 16, ry = 19, lidB = { neutral: 0.3, angry: 0.12, surprised: 0, worried: 0.2, sad: 0.5, happy: 0.3, smug: 0.4 }[e] ?? 0.3;
    let s = '';
    const olhos = side ? [1] : [-1, 1];
    for (const k of olhos) {
      const cx = side ? dir * 34 : fx + k * sep, kk = side ? dir : k;       // kk = +1 lado direito da tela (de lado: o sentido do olhar)
      const px = cx + (d.lx || 0) * 6 + (side ? dir * 5 : (d.face || 0) * 3), py = ey + 2 + (d.ly || 0) * 6;
      // sobrancelha grossa: raiva = ponta de dentro desce (\ /); tristeza/preocupação = ponta de dentro sobe (/ \); resto = quase reta
      const inclina = { angry: 12, sad: -9, worried: -7, surprised: 0, smug: 3 }[e] || 0, y0 = ey - 34 + (e === 'surprised' ? -9 : 0), k2 = side ? dir : k;   // k2: lado de dentro do rosto = -k2
      s += `<path d="M ${f2(cx - k2 * 19)} ${f2(y0 + inclina * (side ? 0.6 : 1))} L ${f2(cx + k2 * 19)} ${f2(y0 - inclina * 0.45)}" stroke="${hc}" stroke-width="10.5" stroke-linecap="round" fill="none"/>`;
      const big = e === 'surprised' ? 1.15 : 1;
      s += `<ellipse cx="${f2(cx)}" cy="${ey}" rx="${f2(rx * big * (side ? 0.8 : 1))}" ry="${f2(ry * big)}" fill="#fffdf6" stroke="${ink}" stroke-width="4.5"/>`;
      s += `<circle cx="${f2(px)}" cy="${f2(py)}" r="${e === 'surprised' ? 4.5 : 7}" fill="${ink}"/><circle cx="${f2(px + 2.2)}" cy="${f2(py - 2.8)}" r="2.2" fill="#fff"/>`;
      s += lidPath(cx, ey, rx * big * (side ? 0.8 : 1), ry * big, Math.max(bl, lidB), skD);
      if (e === 'sad' || e === 'worried') s += `<path d="M ${f2(cx - 13)} ${ey + 24} q 13 7 26 0" stroke="${skD}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;   // olheira: cansaço
    }
    const nx = side ? dir * 38 : fx * 0.5, ny = H2 + 22;
    s += `<ellipse cx="${f2(nx + (side ? dir * 20 : 0))}" cy="${ny}" rx="${side ? 13 : 15}" ry="13" fill="${shade(sk, 0.12)}" stroke="${ink}" stroke-width="${LW - 1}"/><circle cx="${f2(nx + (side ? dir * 16 : -4))}" cy="${ny - 5}" r="4" fill="#fff" opacity="0.4"/>`;
    const mx = side ? dir * 22 : fx * 0.9, my = H2 + 54, m = clamp(d.mouth || 0), lip = shade(sk, 0.34);
    if (m > 0.05 || e === 'surprised') {
      const op = Math.max(m, e === 'angry' ? 0.7 : 0.4);
      s += `<path d="M ${f2(mx - 25)} ${my - 7} Q ${f2(mx)} ${f2(my + 4 + op * 30)} ${f2(mx + 25)} ${my - 7} Q ${f2(mx)} ${my - 2} ${f2(mx - 25)} ${my - 7} Z" fill="#6a1c28" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"/>`;
      s += `<path d="M ${f2(mx - 19)} ${my - 5} Q ${f2(mx)} ${my} ${f2(mx + 19)} ${my - 5} L ${f2(mx + 16)} ${my + 5} Q ${f2(mx)} ${my + 8} ${f2(mx - 16)} ${my + 5} Z" fill="#fff"/>`;
      if (op > 0.45) s += `<ellipse cx="${f2(mx)}" cy="${f2(my + op * 18)}" rx="10" ry="5" fill="#e0606a"/>`;
    } else if (e === 'sad' || e === 'worried') s += `<path d="M ${f2(mx - 15)} ${my + 7} Q ${f2(mx)} ${my - 6} ${f2(mx + 15)} ${my + 7}" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    else if (e === 'angry') s += `<path d="M ${f2(mx - 18)} ${my + 2} L ${f2(mx + 18)} ${my + 2}" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>`;
    else s += `<path d="M ${f2(mx - 14)} ${my} Q ${f2(mx)} ${my + 4} ${f2(mx + 14)} ${my}" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M ${f2(mx - 8)} ${my + 7} q 8 4 16 0" stroke="${lip}" stroke-width="4" fill="none"/>`;
    return s;
  };

  // capuz (cowl) atrás da cabeça, pousado nos ombros do ciclope: desenhado ANTES da cabeça e curto (não cobre a túnica)
  const capuz = (P, dir, side) => {
    const c = '#8b6a5e', cD = '#6d4f46';
    const p = side
      ? `M ${-dir * 6} ${H2 - 78} C ${-dir * 70} ${H2 - 64} ${-dir * 104} ${H2 + 10} ${-dir * 96} ${H2 + 104} L ${-dir * 20} ${H2 + 112} C ${-dir * 14} ${H2 + 60} ${-dir * 4} ${H2 + 10} ${-dir * 6} ${H2 - 78} Z`
      : `M -86 ${H2 - 14} C -112 ${H2 + 30} -122 ${H2 + 84} -108 ${H2 + 112} L -40 ${H2 + 104} L 40 ${H2 + 104} L 108 ${H2 + 112} C 122 ${H2 + 84} 112 ${H2 + 30} 86 ${H2 - 14} C 84 ${H2 - 96} -84 ${H2 - 96} -86 ${H2 - 14} Z`;
    return `<path d="${p}" fill="${c}" stroke="${ink}" stroke-width="${LW}" stroke-linejoin="round"/>` +
      (side ? `<path d="M ${-dir * 56} ${H2 + 16} Q ${-dir * 66} ${H2 + 60} ${-dir * 60} ${H2 + 98}" stroke="${cD}" stroke-width="6" fill="none" stroke-linecap="round"/>`
            : `<path d="M -92 ${H2 + 20} Q -104 ${H2 + 70} -96 ${H2 + 104} M 92 ${H2 + 20} Q 104 ${H2 + 70} 96 ${H2 + 104}" stroke="${cD}" stroke-width="6" fill="none" stroke-linecap="round"/>`);
  };
  const _head2 = head2, CABECA = 0.88;           // cabeça um pouco menor que a do Polo em relação ao corpo (corpo largo, cabeça pequena, como na referência)
  // lágrimas do Cara: azul saturado (#7f9cff, B >> G). O #8fd0f0 do padrão, misturado à pele laranja e à tinta quente, vira cinza-azulado (130,139,149) e o x264 inclina o croma para G > R+8 (verde no chroma key). Só o Cara: o resto do motor não muda.
  const _tears2 = tears2;
  tears2 = function (fx, sep, t, k) { const s = _tears2(fx, sep, t, k); return globalThis.__tearCor ? s.split('#8fd0f0').join(globalThis.__tearCor).split('opacity="0.9"').join('opacity="1"') : s; };
  head2 = function (P, d, fx, dir, side) {
    globalThis.__tearCor = P.cara ? '#7f9cff' : null;
    const h = _head2(P, d, fx, dir, side);
    if (!P.ciclope) return h;
    const py = H2 + 84;                           // escala em torno do queixo: o pescoço não descola do tronco
    return capuz(P, dir, side) + `<g transform="translate(0 ${py}) scale(${CABECA}) translate(0 ${-py})">${h}</g>`;
  };

  // ---------------------------------------------------------------------------------------------------- túnica: faixa de couro, cinto e barra
  const _torso2 = torso2;
  torso2 = function (P, d, k) {
    const r = _torso2(P, d, k);
    if (!P.ciclope) return r;
    const B = r.B, couro = '#3e2a22', couroL = '#5a3e30', ouro = '#c9923a';
    const sh = B.sh, hip = B.hip;
    let s = r.svg;
    s += `<path d="M ${f2(-sh * 0.7)} -244 L ${f2(hip * 0.78)} -122" stroke="${ink}" stroke-width="30" stroke-linecap="round"/><path d="M ${f2(-sh * 0.7)} -244 L ${f2(hip * 0.78)} -122" stroke="${couro}" stroke-width="20" stroke-linecap="round"/><path d="M ${f2(-sh * 0.7 + 3)} -240 L ${f2(hip * 0.78 + 3)} -126" stroke="${couroL}" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`;
    s += `<path d="M ${f2(-hip + 2)} -134 Q 0 -118 ${f2(hip - 2)} -134" stroke="${ink}" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M ${f2(-hip + 2)} -134 Q 0 -118 ${f2(hip - 2)} -134" stroke="${couro}" stroke-width="17" fill="none" stroke-linecap="round"/>`;
    s += `<rect x="-13" y="-140" width="26" height="22" rx="4" fill="${ouro}" stroke="${ink}" stroke-width="4"/><rect x="-6" y="-134" width="12" height="10" rx="2" fill="${couro}"/>`;
    s += `<path d="M ${f2(-hip + 6)} -112 l 0 14 M ${f2(-hip + 26)} -108 l 0 14 M ${f2(hip - 26)} -108 l 0 14 M ${f2(hip - 6)} -112 l 0 14" stroke="${B.hem ? ink : ink}" stroke-width="4" opacity="0.35" stroke-linecap="round"/>`;
    return { svg: s, B };
  };
  // braçadeira de couro com tachas no antebraço (antes da mão)
  const _limb2 = limb2;
  limb2 = function (P, side, a, b, shortSleeve, pose, holdSvg, dir) {
    const r = _limb2(P, side, a, b, shortSleeve, pose, holdSvg, dir);
    if (!P.ciclope) return r;
    const q = t => [r.ex + (r.hx - r.ex) * t, r.ey + (r.hy - r.ey) * t];
    const [x0, y0] = q(0.34), [x1, y1] = q(0.66);
    const cuff = `<path d="M ${f2(x0)} ${f2(y0)} L ${f2(x1)} ${f2(y1)}" stroke="${ink}" stroke-width="36" stroke-linecap="butt"/><path d="M ${f2(x0)} ${f2(y0)} L ${f2(x1)} ${f2(y1)}" stroke="#4a3328" stroke-width="26" stroke-linecap="butt"/>` +
      [0.2, 0.5, 0.8].map(u => `<circle cx="${f2(x0 + (x1 - x0) * u)}" cy="${f2(y0 + (y1 - y0) * u)}" r="3.6" fill="#c9923a"/>`).join('');
    return Object.assign({}, r, { svg: r.svg.replace(/<g transform="translate\(([-\d.]+) ([-\d.]+)\) rotate\(/, (m) => cuff + m) });   // a mão (mitt) é o último grupo: a braçadeira entra antes dele
  };

  // ---------------------------------------------------------------------------------------------------- panela de capacete (cara da panela)
  // `person(id, { hat: 'panela' })` troca internamente por 'fedora' e a função fedora() abaixo devolve a panela: assim a MESMA panela sai na vista de
  // frente, de lado e de costas, no person() original e no rig 2 (todos chamam fedora(dir, lift) quando hat === 'fedora').
  let POT = null;
  const panelaSvg = (dir, lift, o) => {
    const y = H2 - 46 - (lift || 0), body = '#a6aebd', bodyD = '#7c8597', rim = '#6c7486', alca = '#4b505e', hi = '#e6ebf4';
    const lado = o.side;
    const w = lado ? 76 : 94, top = y - 108;
    const alcaSvg = (x0, x1) => `<rect x="${Math.min(x0, x1)}" y="${y - 76}" width="${Math.abs(x1 - x0)}" height="20" rx="10" fill="${alca}" stroke="${ink}" stroke-width="5"/><rect x="${Math.min(x0, x1) + 8}" y="${y - 69}" width="${Math.abs(x1 - x0) - 16}" height="6" rx="3" fill="#2d303a" opacity="0.7"/>`;
    let s = '';
    if (lado) s += alcaSvg(-(dir || 1) * (w - 4), -(dir || 1) * (w + 26));                         // de lado só aparece a alça de trás (curtas: a panela cabe no quadro de um close 9:16)
    else s += alcaSvg(-w + 4, -w - 26) + alcaSvg(w - 4, w + 26);
    s += `<path d="M ${-w} ${y} L ${-w + 2} ${top + 24} Q ${-w + 4} ${top} ${-w + 30} ${top} L ${w - 30} ${top} Q ${w - 4} ${top} ${w - 2} ${top + 24} L ${w} ${y} Z" fill="${body}" stroke="${ink}" stroke-width="${LW}" stroke-linejoin="round"/>`;
    s += `<path d="M ${w * 0.1} ${top + 4} L ${w - 4} ${top + 28} L ${w} ${y} L ${w * 0.1} ${y} Z" fill="${bodyD}" opacity="0.55"/>`;                    // lado da sombra
    s += `<path d="M ${-w + 6} ${y - 14} Q 0 ${y - 4} ${w - 6} ${y - 14} L ${w} ${y} L ${-w} ${y} Z" fill="${rim}"/><path d="M ${-w} ${y} Q 0 ${y + 12} ${w} ${y}" stroke="${ink}" stroke-width="${LW}" fill="none" stroke-linecap="round"/>`;   // aro (borda da panela)
    s += `<path d="M ${-w * 0.62} ${top + 18} Q ${-w * 0.5} ${top + 8} ${-w * 0.2} ${top + 10}" stroke="${hi}" stroke-width="9" fill="none" stroke-linecap="round" opacity="0.85"/><path d="M ${-w * 0.7} ${top + 36} l 0 30" stroke="${hi}" stroke-width="7" stroke-linecap="round" opacity="0.6"/>`;
    s += `<path d="M ${-w * 0.2} ${y - 40} q ${w * 0.15} 8 ${w * 0.3} 2" stroke="${bodyD}" stroke-width="5" fill="none" stroke-linecap="round"/>`;     // amassadinho
    return `<g>${s}</g>`;
  };
  const _fedora = fedora;
  fedora = function (dir, lift) { return POT ? panelaSvg(dir, lift, POT) : _fedora(dir, lift); };
  const _person = person;
  person = function (id, o) {
    if (!o || o.hat !== 'panela') return _person(id, o);
    POT = { side: !!o.side, back: !!o.back };
    try { return _person(id, Object.assign({}, o, { hat: 'fedora' })); } finally { POT = null; }
  };
  person.__rig2 = _person.__rig2;
  // a panela na mão (holdR / holdL do person()): pendurada pela borda, boca para cima; origem = a mão
  globalThis.panelaProp = function (rot) {
    const body = '#a6aebd', bodyD = '#7c8597', rim = '#6c7486';
    return `<g transform="rotate(${rot || 0}) translate(0 6)"><path d="M -54 14 L -46 82 Q -44 92 -32 92 L 32 92 Q 44 92 46 82 L 54 14 Z" fill="${body}" stroke="${ink}" stroke-width="${LW - 1}" stroke-linejoin="round"/>` +
      `<path d="M 8 14 L 54 14 L 46 82 Q 44 92 32 92 L 8 92 Z" fill="${bodyD}" opacity="0.5"/><ellipse cx="0" cy="14" rx="54" ry="13" fill="#555c6c" stroke="${ink}" stroke-width="${LW - 1}"/><ellipse cx="0" cy="14" rx="44" ry="8" fill="${rim}"/>` +
      `<rect x="52" y="22" width="34" height="16" rx="8" fill="#4b505e" stroke="${ink}" stroke-width="4.5"/><path d="M -38 30 l 0 36" stroke="#e6ebf4" stroke-width="6" stroke-linecap="round" opacity="0.7"/></g>`;
  };
  globalThis.__ciclope = { panelaSvg };
})();
