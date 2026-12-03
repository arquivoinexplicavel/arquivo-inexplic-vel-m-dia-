// Rig 2 do person(): articulação real (joelho e cotovelo), pé que pisa no chão, gestos por IK e reação de corpo inteiro.
//
// Script CLÁSSICO, carregado DEPOIS de padrao/web/characters2.js (ver motor3d/index.html e motor3d/tools/ficha_rig2.html).
// É uma camada por cima do person(): `person(id, { rig2: 1, ... })` usa o rig novo; SEM `rig2` o person() original roda sem
// nenhuma alteração (o SVG sai idêntico byte a byte; padrao/ continua intacto, como pede o CLAUDE.md).
// Reaproveita o desenho do Polo (head2, torso2, limb2, mitt, legsSit2, shade...), então traço, proporções, cores e escala 1,75 m não mudam.
//
// Parâmetros novos (todos opcionais; os de person() continuam valendo):
//   rig2: 1        liga o rig novo
//   walk           fase do passo em rad (como antes; 2π = um ciclo completo = passo duplo). Agora o pé PISA: perna por IK de 2 ossos
//   run            0..1 (true = 1): corrida (passada mais curta no quadril, joelho alto, pé mais elevado)
//   passo          comprimento do ciclo em metros (padrão 0,8): define a abertura da passada e evita que o pé deslize
//   fwd            inclinação do tronco para a frente, em graus (vista lateral; positivo = para onde o Polo olha)
//   crouch 0..1    flexão de joelhos (vista frontal/costas): quadril desce, joelhos abrem
//   tuck   0..1    pés recolhidos no ar (salto)
//   shrug -1..1    ombros sobem (+) ou caem (−)
//   headDrop       cabeça desce (+) ou sobe (−), em unidades do Polo
//   gestoL/gestoR  'boca' | 'celular' | 'bandeja' | 'cruzar' | 'cabeca' | 'peito' | 'punho' (mão vai ao alvo com cotovelo natural, por IK)
//   gestoK         0..1 mistura entre a pose armL/armR e o gesto (padrão 1)
(function () {
  if (typeof person !== 'function' || person.__rig2) return;
  const _person = person;
  const D = Math.PI / 180, TAU = Math.PI * 2;
  const sm = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  const frac = v => v - Math.floor(v);
  const MUN = 1.75 / 462;   // metros por unidade do Polo (mesmo valor de polo3d.js)

  // ---------------------------------------------------------------------------------------------------- IK de 2 ossos
  // pref 'baixo': cotovelo/joelho na solução mais baixa; 'fora': na mais afastada do eixo (side * x maior)
  function ik(sx, sy, tx, ty, l1, l2, pref, side) {
    const dx = tx - sx, dy = ty - sy, dist = Math.hypot(dx, dy) || 1e-6;
    const dd = Math.min(l1 + l2 - 0.4, Math.max(Math.abs(l1 - l2) + 0.4, dist));
    const ux = dx / dist, uy = dy / dist, a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const c1 = [sx + ux * a - uy * h, sy + uy * a + ux * h], c2 = [sx + ux * a + uy * h, sy + uy * a - ux * h];
    const score = e => pref === 'fora' ? side * (e[0] - sx) : e[1];
    const E = score(c1) >= score(c2) ? c1 : c2;
    return { ex: E[0], ey: E[1], hx: sx + ux * dd, hy: sy + uy * dd };
  }
  const wrap = a => ((a + 540) % 360) - 180;
  const lerpA = (a0, a1, k) => a0 + wrap(a1 - a0) * k;

  // ---------------------------------------------------------------------------------------------------- gestos (alvos da mão em coords do Polo)
  const GESTOS = {
    boca:    { x: s => s * 9,   y: -262, pref: 'baixo', mao: 'fist', topo: true },
    celular: { x: s => s * 56,  y: -252, pref: 'baixo', mao: 'fist' },
    bandeja: { x: s => s * 34,  y: -150, pref: 'fora',  mao: 'open' },
    cruzar:  { x: s => -s * 46, y: -190, pref: 'baixo', mao: 'fist', frente: true },
    cabeca:  { x: s => s * 94,  y: -296, pref: 'fora',  mao: 'open', topo: true },
    punho:   { x: s => s * 52,  y: -204, pref: 'fora',  mao: 'fist', frente: true },   // punhos fechados na altura do peito, ao lado do tronco, cotovelos para fora (postura de raiva)
    peito:   { x: s => s * 14,  y: -200, pref: 'fora',  mao: 'open', frente: true },
  };
  // ângulos (a, b) do limb2 para um braço, já com gesto e cotovelo nunca "travado" (b >= 9°)
  function braco(P, side, a, b, gesto, k) {
    b = Math.max(b, 9);
    const G = gesto && GESTOS[gesto];
    if (!G) return { a, b };
    const sx = side * 46 * (P.w || 1), sy = -228, r = ik(sx, sy, G.x(side), G.y, 58, 52, G.pref, side);
    const A1 = Math.atan2(side * (r.ex - sx), r.ey - sy) / D, B1 = Math.atan2(side * (r.hx - r.ex), r.hy - r.ey) / D;
    const kk = k == null ? 1 : clamp(k), A = lerpA(a, A1, kk), B2 = lerpA(a + b, B1, kk);
    return { a: A, b: B2 - A, mao: kk > 0.5 ? G.mao : null, topo: !!G.topo && kk > 0.35, frente: !!G.frente && kk > 0.2 };
  }

  // ---------------------------------------------------------------------------------------------------- marcha (pé pisa no chão)
  // Quadril por IK: cada perna tem alvo de tornozelo (xr = frente/trás em relação ao quadril, ankY absoluto). A altura do quadril é a mais alta
  // que as duas pernas alcançam; o balanço do corpo nasce disso (nada de "pulinho" artificial), e a perna dobra sozinha quando o pé está perto.
  const SOLA = [[-14, 6], [-6, 14], [0, 16], [20, 15], [36, 6]];   // pontos da sola do tênis em coords locais do tornozelo (x = para a ponta do pé, y = para baixo)
  const baixoDaSola = psi => { const c = Math.cos(psi * D), s = Math.sin(psi * D); return Math.max(...SOLA.map(([x, y]) => x * s + y * c)); };   // psi > 0: ponta do pé para baixo (calcanhar sobe)
  const softmax = (xs, k) => Math.log(xs.reduce((a, x) => a + Math.exp(k * x), 0)) / k;
  function marcha(ph, r, Lc, hip0, Lmax, dress) {
    const ds = 0.62 - 0.22 * r, S = Math.max(34, Math.min(ds * Lc, 96 + 18 * r)), ellMax = (13 + 30 * r) * (dress ? 0.6 : 1), Lm = Lmax * 0.985;
    const G = hip0 + Lmax + 16, Ppe = 30 + 16 * r;   // G: y absoluto da sola no chão (em pé)
    const pernas = [0, 0.5].map(off => {
      const u = frac(ph / TAU + off); let xr, ell = 0, psi;
      if (u < ds) { const k = u / ds; xr = S / 2 - S * k; psi = -9 * Math.max(0, 1 - k / 0.2) + Ppe * sm((k - 0.6) / 0.4); }
      else { const w = (u - ds) / (1 - ds); xr = -S / 2 + S * sm(w); ell = ellMax * Math.pow(Math.sin(Math.PI * Math.pow(w, 0.85)), 0.9); psi = Ppe + (-9 - Ppe) * sm(w / 0.75); }
      const ankY = G - baixoDaSola(psi) - ell;
      return { u, xr, ell, psi, ankY, teto: ankY - Math.sqrt(Math.max(0, Lm * Lm - xr * xr)) };
    });
    const hipTopo = G - 16 - Lmax * 0.975;
    const hip = softmax([hipTopo, pernas[0].teto, pernas[1].teto], 0.35);
    return { hip, pernas, S };
  }

  // ---------------------------------------------------------------------------------------------------- desenho de uma perna (vista de frente/costas)
  function pernaFrente(P, x, side, hipY, o, fb) {
    const dress = P.topType === 'dress', showSkin = dress || P.shorts, col = showSkin ? P.skin : P.bottom;
    const kx = x + o.kneeX, ky = o.kneeY, ax = x + o.ankX, ay = o.ankY;   // ay = ponta da linha da perna (em pé: -16)
    const line = `M ${f2(x)} ${f2(hipY)} L ${f2(kx)} ${f2(ky)} L ${f2(ax)} ${f2(ay)}`, join = 'stroke-linecap="round" stroke-linejoin="round" fill="none"';
    let s = `<path d="${line}" stroke="${OL}" stroke-width="34" ${join}/><path d="${line}" stroke="${showSkin ? P.skin : P.bottom}" stroke-width="22" ${join}/>`;
    if (P.shorts) {
      const fx = x + (kx - x) * 0.85, fy = hipY + (ky - hipY) * 0.85;
      s += `<path d="M ${f2(x)} ${f2(hipY)} L ${f2(fx)} ${f2(fy)}" stroke="${OL}" stroke-width="36" stroke-linecap="round"/><path d="M ${f2(x)} ${f2(hipY)} L ${f2(fx)} ${f2(fy)}" stroke="${P.bottom}" stroke-width="26" stroke-linecap="round"/>`;
    } else if (!dress) s += `<path d="M ${f2(x + 5)} ${f2(hipY + 10)} L ${f2(kx + 5)} ${f2(ky)} L ${f2(ax + 5)} ${f2(ay - 10)}" stroke="${shade(P.bottom, 0.3)}" stroke-width="4" opacity="0.6" ${join}/>`;
    if (P.jeans) s += `<path d="${line}" stroke="url(#pDenim)" stroke-width="20" ${join}/><path d="M ${f2(x - 6)} ${f2(hipY + 6)} L ${f2(kx - 6)} ${f2(ky)} L ${f2(ax - 6)} ${f2(ay - 8)}" stroke="#e0a050" stroke-width="2" stroke-dasharray="5 4" opacity="0.85" ${join}/><path d="M ${f2(ax - 11)} ${f2(ay - 14)} L ${f2(ax + 11)} ${f2(ay - 14)}" stroke="${lite(P.bottom, 0.25)}" stroke-width="6" stroke-linecap="round"/>`;
    s += `<ellipse cx="${f2(kx - 5)}" cy="${f2(ky - 3)}" rx="8" ry="5" fill="#fff" opacity="0.16"/>`;
    // tênis em coords locais do tornozelo (origem = (ax, ay + 10)): arredondado e simétrico; escala e inclina com a perna
    s += `<g transform="translate(${f2(ax)} ${f2(ay + 10)}) rotate(${f2(o.shoeR || 0)}) scale(${f2(o.shoeS || 1)})">` +
      `<path d="M -22 4 Q -24 -20 0 -20 Q 24 -20 22 4 Q 20 14 0 14 Q -20 14 -22 4 Z" fill="${P.shoes}" stroke="${OL}" stroke-width="${LW - 1}"/>`;
    if (P.sneakers) s += `<path d="M -21 8 Q 0 16 21 8" stroke="#b8b4ac" stroke-width="6" fill="none" stroke-linecap="round"/>` + (fb === 'front' ? `<path d="M -8 -12 l 16 0 M -8 -6 l 16 0" stroke="#8a8680" stroke-width="2.5"/>` : '');
    return s + `<ellipse cx="-7" cy="-10" rx="7" ry="4" fill="#fff" opacity="0.3"/></g>`;
  }

  // pernas e quadril na vista de frente/costas: devolve { svg, drop } (drop = quanto o tronco desce, em unidades)
  function pernasFC(P, d, fb) {
    const dress = P.topType === 'dress', hip0 = dress ? -60 : -110, Lmax = dress ? 50 : 100, r = clamp(+d.run || 0), c = clamp(d.crouch || 0), tuck = clamp(d.tuck || 0);
    const caminha = d.walk != null && !d.sit, M = caminha ? marcha(d.walk, r, (d.passo || 0.8) / MUN, hip0, Lmax, dress) : null;
    const hipY = (M ? M.hip : hip0) + c * (dress ? 16 : 30), drop = hipY - hip0;
    let s = '';
    [-1, 1].forEach((side, i) => {
      const x = side * 24 * (P.w || 1) * 0.8, pe = M ? M.pernas[i] : { ell: 0, ankY: hip0 + Lmax, xr: 0 };
      const ankY = (pe.ankY - 6) - tuck * 24, mid = (hipY + ankY) / 2;
      const kneeY = mid - 0.4 * pe.ell - tuck * 12, kneeX = side * (3 + 22 * c + 6 * r * (pe.ell / 36) + 8 * tuck);
      s += pernaFrente(P, x, side, hipY, { kneeX, kneeY, ankX: side * (6 * c + 4 * tuck) - side * 2 * (pe.ell / 30), ankY, shoeS: 1 + 0.0024 * pe.xr + 0.003 * pe.ell + 0.04 * c, shoeR: -side * 4 * (pe.ell / 30) }, fb);
    });
    return { svg: s, drop, M };
  }

  // ---------------------------------------------------------------------------------------------------- vista lateral
  function pernaLado(P, dir, hipY, th, sh, pe, back) {
    const fx = dir * pe.xr, r = ik(0, hipY, fx, pe.ankY, th, sh, 'fora', dir);
    const col0 = P.topType === 'dress' || P.shorts ? P.skin : P.bottom, col = back ? shade(col0, 0.18) : col0;
    const p = `M 0 ${f2(hipY)} L ${f2(r.ex)} ${f2(r.ey)} L ${f2(r.hx)} ${f2(r.hy)}`;
    let s = `<path d="${p}" stroke="${OL}" stroke-width="34" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${p}" stroke="${col}" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<g transform="translate(${f2(r.hx)} ${f2(r.hy)}) rotate(${f2(pe.psi * dir)})"><path d="M ${-dir * 14} 6 Q ${-dir * 14} -14 ${dir * 6} -12 Q ${dir * 36} -8 ${dir * 36} 6 Q ${dir * 30} 16 0 16 Z" fill="${back ? shade(P.shoes, 0.2) : P.shoes}" stroke="${OL}" stroke-width="${LW - 1}"/>`;
    if (P.sneakers) s += `<path d="M ${-dir * 13} 11 Q 0 17 ${dir * 33} 9" stroke="${back ? '#9a968e' : '#b8b4ac'}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    return s + '</g>';
  }
  function ladoR(P, d, s) {
    const dir = d.face >= 0 ? 1 : -1, caminha = d.walk != null, ph = caminha ? d.walk : 0, r = clamp(+d.run || 0), dress = P.topType === 'dress';
    const hip0 = dress ? -70 : -110, th = dress ? 30 : 52, sh = dress ? 30 : 48, Lmax = th + sh;
    const M = caminha ? marcha(ph, r, (d.passo || 0.8) / MUN, hip0, Lmax, dress) : { hip: hip0, pernas: [0, 0.5].map(() => ({ xr: 0, ell: 0, psi: 0, ankY: hip0 + Lmax, u: 0 })) };
    const hipY = M.hip, drop = hipY - hip0;
    // braços: opostos às pernas, cotovelo dobra mais quando o braço vai para a frente
    const amp = 30 + 20 * r, e0 = 16 + 44 * r, e1 = 26 + 20 * r, cn = caminha ? Math.cos(TAU * (M.pernas[0].u - 0.06)) : 0;
    const arm = (back, over) => {
      const a = over != null ? over : (back ? 1 : -1) * cn * amp, el = caminha ? e0 + e1 * (0.5 + 0.5 * a / amp) : 22;
      return limb2(Object.assign({}, P, { w: 0.15, top: back ? P.topD : P.top }), dir, a, el, P.topType === 'tee' || P.topType === 'dress', a > 120 ? 'open' : 'fist', back ? '' : d.holdR, dir);
    };
    const lean = dir * (d.fwd != null ? d.fwd : (caminha ? 2.5 + 8 * r : 0)) + (d.tilt || 0) * 0.5;
    const up = `translate(0 ${f2(drop)}) rotate(${f2(lean)} 0 ${hip0})`, lag = caminha ? 1.6 * (1 + r) * Math.sin(2 * ph - 1) : 0;   // tronco/cabeça/braços descem `drop` e inclinam em torno do quadril; as pernas já saem em y absoluto
    let g = '';
    if (d.shadow) g += `<ellipse cx="0" cy="4" rx="${f2(70 * (P.w || 1))}" ry="14" fill="#1b1424" opacity="0.24"/>`;
    g += `<g transform="translate(0 ${f2(-d.jump)}) scale(${f2(1 - d.squash * 0.5)} ${f2(1 + d.squash)})">`;
    g += `<g transform="${up}">${arm(true, d.armBack).svg}</g>`;
    g += pernaLado(P, dir, hipY, th, sh, M.pernas[1], true) + pernaLado(P, dir, hipY, th, sh, M.pernas[0], false);
    g += `<g transform="${up}"><g transform="scale(0.8 1)">${torso2(P, d, 1).svg}</g>${arm(false, d.armFront).svg}`;
    g += `<g transform="translate(0 ${f2(lag + (d.headDrop || 0))}) rotate(${f2(d.headTilt - lean * 0.2)} 0 ${H2 + 70})">${head2(P, Object.assign({}, d, { lx: dir }), dir * 26, dir, true)}</g></g>`;
    g += '</g>';
    return `<g transform="translate(${f2(d.x)} ${f2(d.y)}) scale(${f2(s * (1 - 0.45 * (d.turn || 0)))} ${f2(s)})"${d.fade != null ? ` opacity="${f2(d.fade)}"` : ''}>${g}</g>`;
  }

  // ---------------------------------------------------------------------------------------------------- vista frontal / costas / sentado
  function frenteR(P, d, s, costas) {
    const dir = d.face >= 0 ? 1 : -1, fx = d.face * 24, breath = Math.sin(d.t * 2.3 + P.seed) * 2.2;
    const sit = costas ? 0 : clamp(d.sit || 0), hipSit = sit ? lerp(110, (d.sitH != null ? d.sitH : 84) + 12, sit) : 110, dySit = 110 - hipSit;
    const shortS = P.topType === 'tee' || P.topType === 'dress', shrug = clamp(d.shrug || 0, -1, 1), headDrop = d.headDrop || 0;
    const pernas = sit ? { svg: legsSit2(P, hipSit, sit), drop: 0 } : pernasFC(P, d, costas ? 'back' : 'front');
    const drop = pernas.drop;
    // braços (ângulos já com gesto/IK)
    const lado = (side, a, b, gesto, hand, hold) => {
      const c = braco(P, side, a, b, gesto, d.gestoK);
      const mao = c.mao || hand || (c.a > 120 ? 'open' : 'fist');
      return Object.assign(c, { L: limb2(P, side, c.a, c.b, shortS, mao, hold, dir), gesto: !!(gesto && GESTOS[gesto] && (d.gestoK == null || d.gestoK > 0.05)) });
    };
    // de costas o braço direito do personagem fica à esquerda da tela (como no personBack2 original: side -1 usa armR)
    const A = costas ? lado(-1, d.armR, d.bendR, null, d.handR, d.holdR) : lado(-1, d.armL, d.bendL, d.gestoL, d.handL, d.holdL);
    const B = costas ? lado(1, d.armL, d.bendL, null, d.handL, d.holdL) : lado(1, d.armR, d.bendR, d.gestoR, d.handR, d.holdR);
    const atrasA = !costas && A.a < 20 && !d.holdL && !A.gesto, atrasB = !costas && B.a < 20 && !d.holdR && !B.gesto;
    const bracoSvg = c => `<g transform="translate(0 ${f2(-16 * shrug)})">${c.L.svg}</g>`;
    let g = '';
    if (d.shadow) g += `<ellipse cx="0" cy="4" rx="${f2(84 * (P.w || 1) * (1 - d.jump / 400))}" ry="15" fill="#1b1424" opacity="0.24"/>`;
    g += `<g transform="translate(0 ${f2(-d.jump)}) scale(${f2(1 - d.squash * 0.5)} ${f2(1 + d.squash)})">`;
    g += pernas.svg;
    g += `<g transform="translate(0 ${f2(drop)}) rotate(${f2(d.tilt)} 0 -108)">`;
    g += `<g transform="translate(0 ${f2(breath * 0.4 + dySit)})">`;
    if (!costas) {
      if (atrasA) g += bracoSvg(A); if (atrasB) g += bracoSvg(B);
      g += torso2(P, d).svg;
      if (!atrasA && !A.topo) g += bracoSvg(A); if (!atrasB && !B.topo) g += bracoSvg(B);
      if (P.cane) g += `<path d="M ${f2(B.L.hx)} ${f2(B.L.hy)} L ${f2(B.L.hx + 12)} 0" stroke="${OL}" stroke-width="15" stroke-linecap="round"/><path d="M ${f2(B.L.hx)} ${f2(B.L.hy)} L ${f2(B.L.hx + 12)} 0" stroke="#8a5a34" stroke-width="8" stroke-linecap="round"/>`;
    } else g += costasTronco(P, d, A, B, bracoSvg);
    g += '</g>';
    const headTr = `translate(0 ${f2(breath + dySit + headDrop)}) rotate(${f2(d.headTilt)} 0 ${H2 + 70})`;
    g += `<g transform="${headTr}">${costas ? costasCabeca(P, d, dir) : head2(P, d, fx, dir, false)}</g>`;
    if (!costas) { if (A.topo) g += `<g transform="translate(0 ${f2(breath * 0.4 + dySit)})">${bracoSvg(A)}</g>`; if (B.topo) g += `<g transform="translate(0 ${f2(breath * 0.4 + dySit)})">${bracoSvg(B)}</g>`; }
    g += '</g></g>';
    return `<g transform="translate(${f2(d.x)} ${f2(d.y)}) scale(${f2(s * (d.flip ? -1 : 1) * (1 - 0.45 * (d.turn || 0)))} ${f2(s)})"${d.fade != null ? ` opacity="${f2(d.fade)}"` : ''}>${g}</g>`;
  }
  // de costas: mesmo desenho do personBack2 original (tronco e cabeça), com braços do rig novo
  function costasTronco(P, d, A, B, bracoSvg) {
    let g = ''; const Bd = bodyPath(P);
    g += `<path d="${Bd.d}" fill="${P.top}"/>`;
    g += `<clipPath id="cbk${P.seed}"><path d="${Bd.d}"/></clipPath><g clip-path="url(#cbk${P.seed})">` + (P.pattern ? `<rect x="-140" y="-260" width="280" height="260" fill="url(#${P.pattern})"/>` : '') +
      `<path d="M -10 -260 C -40 -220 -50 -140 -34 0 L -140 0 L -140 -260 Z" fill="${P.topD}" opacity="0.45"/><rect x="-140" y="-260" width="280" height="260" fill="url(#pFabric)"/></g>`;
    g += `<path d="${Bd.d}" fill="none" stroke="${OL}" stroke-width="${LW}" stroke-linejoin="round"/>`;
    if (P.topType === 'hoodie') g += `<path d="M -56 -250 Q -60 -176 0 -164 Q 60 -176 56 -250 Q 30 -276 0 -276 Q -30 -276 -56 -250 Z" fill="${P.topD}" stroke="${OL}" stroke-width="${LW - 1}"/><path d="M -36 -244 Q 0 -190 36 -244" stroke="${shade(P.topD, 0.3)}" stroke-width="4" fill="none"/>`;
    if (P.apron) g += `<path d="M -50 -150 Q 0 -140 50 -150" stroke="#fffaf0" stroke-width="9" fill="none"/><path d="M 0 -148 l -14 26 M 0 -148 l 14 26" stroke="#fffaf0" stroke-width="7"/>`;
    return g + bracoSvg(B) + bracoSvg(A);
  }
  function costasCabeca(P, d, dir) {
    let h = '';
    for (const k of [-1, 1]) h += `<ellipse cx="${k * 80}" cy="${H2 + 10}" rx="15" ry="18" fill="${P.skin}" stroke="${OL}" stroke-width="${LW - 1}"/>`;
    h += `<circle cx="0" cy="${H2}" r="${HR2}" fill="${shade(P.skin, 0.12)}" stroke="${OL}" stroke-width="${LW}"/><ellipse cx="-24" cy="${H2 - 40}" rx="30" ry="18" fill="#fff" opacity="0.18"/>`;
    const c = P.hairC || '#3a2018';
    if (P.hair === 'cloud') { h += hairBack2(P, dir); h += `<circle cx="0" cy="${H2 - 4}" r="${HR2 + 2}" fill="${c}" stroke="${OL}" stroke-width="${LW}"/>`; for (let i = 0; i < 7; i++) h += `<path d="M ${-60 + i * 20} ${H2 - 50 + Math.abs(i - 3) * 8} q 8 -8 16 -2" stroke="${lite(c, 0.35)}" stroke-width="5" fill="none" stroke-linecap="round"/>`; if (P.bun) h += `<circle cx="0" cy="${H2 - 104}" r="40" fill="${c}" stroke="${OL}" stroke-width="${LW}"/>`; }
    else if (P.hair === 'long') h += `<path d="M -90 ${H2 - 4} C -100 ${H2 - 120} 100 ${H2 - 120} 90 ${H2 - 4} C 100 ${H2 + 60} 104 ${H2 + 120} 84 ${H2 + 140} L -84 ${H2 + 140} C -104 ${H2 + 120} -100 ${H2 + 60} -90 ${H2 - 4} Z" fill="${c}" stroke="${OL}" stroke-width="${LW}"/>` + (P.bow ? `<path d="M 0 ${H2 - 86} l -28 -18 l 0 36 Z M 0 ${H2 - 86} l 28 -18 l 0 36 Z" fill="${P.bow}" stroke="${OL}" stroke-width="4.5"/>` : '');
    else if (P.hair !== 'bald') h += `<path d="M -86 ${H2 + 24} C -92 ${H2 - 112} 92 ${H2 - 112} 86 ${H2 + 24} Q 0 ${H2 + 56} -86 ${H2 + 24} Z" fill="${c}" stroke="${OL}" stroke-width="${LW}"/>`;
    if (['chef', 'cap', 'driverCap', 'sides'].includes(P.hair)) h += hairFront2(P, d, -dir, 0);
    const hat = d.hat !== undefined ? d.hat : P.hatDefault;
    if (hat === 'fedora') h += fedora(dir, d.hatLift || 0);
    return h;
  }

  // ---------------------------------------------------------------------------------------------------- rosto de raiva (só com rig2)
  // O face9 do Polo mal distingue `angry` de `neutral` (e com a boca aberta desenha sorriso). Com rig2 ligado, `expr:'angry'` troca as sobrancelhas
  // por traços grossos franzidos (\ /) e a boca por dentes cerrados. Olhos, nariz e traço continuam do face9. Sem rig2 o face9 original roda intacto.
  let RIG = false;
  const _face9 = face9;
  const faceRaiva = function (d, P, fx) {
    const s = _face9(d, P, fx);
    if (!RIG || d.expr !== 'angry') return s;
    const paths = s.match(/<path [^>]*\/>/g) || [];
    if (paths.length < 4) return s;
    let t = s; for (const p of [...paths.slice(0, 2), ...paths.slice(-2)]) t = t.replace(p, '');   // 2 sobrancelhas do início e 2 traços da boca do fim
    const ey = HY - 10, sep = d.sep || 31, y = ey - 22, W = d.browW || 5, mx = fx * 0.95, my = HY + 42;
    let b = ''; for (const k of [-1, 1]) { const cx = fx + k * sep; b += `<path d="M ${f2(cx + k * 20)} ${f2(y - 3)} L ${f2(cx - k * 14)} ${f2(y + 13)}" stroke="${INK9}" stroke-width="${W + 3}" fill="none" stroke-linecap="round"/>`; }
    const m = `<path d="M ${f2(mx - 15)} ${my - 5} Q ${f2(mx)} ${my - 9} ${f2(mx + 15)} ${my - 5} L ${f2(mx + 13)} ${my + 7} Q ${f2(mx)} ${my + 3} ${f2(mx - 13)} ${my + 7} Z" fill="#fff" stroke="${INK9}" stroke-width="3.5" stroke-linejoin="round"/><path d="M ${f2(mx - 15)} ${my + 1} Q ${f2(mx)} ${my - 2} ${f2(mx + 15)} ${my + 1} M ${f2(mx - 5)} ${my - 6} L ${f2(mx - 4)} ${my + 5} M ${f2(mx + 5)} ${my - 6} L ${f2(mx + 4)} ${my + 5}" stroke="${INK9}" stroke-width="2.5" fill="none"/>`;
    return t + b + m;
  };
  // Olho fechado de verdade (piscar cheio / "respirei fundo"): o face9 cobre o olho com pele mas mantém o anel do contorno, e o anel lê como "olho branco sem pupila".
  // Com rig2 ligado, a partir de 60% de pálpebra o olho vira um arco curvo (traço do Polo) sobre pele lisa.
  face9 = function (d, P, fx) {
    const s = faceRaiva(d, P, fx);
    if (!RIG || d.expr === 'laugh' || d.expr === 'joy') return s;
    if (Math.max(d.blink || 0, typeof autoBlink === 'function' ? autoBlink(d.t, P.seed) : 0) < 0.6) return s;
    const ey = HY - 10, sep = d.sep || 31, R = 19; let o = '';
    for (const k of [-1, 1]) { const cx = fx + k * sep; o += `<circle cx="${f2(cx)}" cy="${f2(ey)}" r="${R + 3.4}" fill="${P.skin}"/><path d="M ${f2(cx - R + 1)} ${f2(ey - 1)} Q ${f2(cx)} ${f2(ey + 10)} ${f2(cx + R - 1)} ${f2(ey - 1)}" stroke="${INK9}" stroke-width="5" fill="none" stroke-linecap="round"/>`; }
    return s + o;
  };

  // ---------------------------------------------------------------------------------------------------- entrada
  function personR(id, o) {
    const key = id === 'padeira' && o.old ? 'padeiraV' : id;
    let P = CAST2[key] || CAST2.viz1;
    if (o.pale) P = Object.assign({}, P, { skin: mix(P.skin, '#e2e8ee', clamp(o.pale) * 0.85) });
    const d = Object.assign({ x: 0, y: 0, s: 1, face: 0, expr: 'neutral', mouth: 0, blink: 0, lx: 0, ly: 0, armL: 8, armR: 8, bendL: 12, bendR: 12, walk: null, tilt: 0, squash: 0, jump: 0, t: 0, holdR: '', holdL: '', shadow: true, headTilt: 0, flip: false }, o);
    if (d.mouth > 0.05) d.headTilt += Math.sin(d.t * 11) * 2.5;
    const s = d.s * (P.scale || 1);
    RIG = true;
    try { return d.side ? ladoR(P, d, s) : frenteR(P, d, s, !!d.back); } finally { RIG = false; }
  }
  person = function (id, o) { return o && o.rig2 ? personR(id, o) : _person(id, o); };
  person.__rig2 = true;
  globalThis.__rig2 = { ik, marcha, GESTOS };
})();
