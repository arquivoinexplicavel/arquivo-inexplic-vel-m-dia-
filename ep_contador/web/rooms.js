// KIT DE INTERIORES / PARQUE em perspectiva de um ponto (2.5D) — usa P3/cam3 da cidade v3 (city2.js).
// Convenção dos sprites: origem no chão, centro em x=0, 1 unidade = 1 unidade do Polo (altura do Polo ≈ 406).
// Ordem de camadas (rígida): fundo → paredes/piso → móveis traseiros → sombras → personagens → móveis de primeiro plano.
// Sem verde em nada: plantas e árvores usam rosa, coral, roxo e amarelo (ipê).
const poly = (ps, fill, ex = '') => `<path d="M ${ps.map(p => f2(p.x) + ' ' + f2(p.y)).join(' L ')} Z" fill="${fill}" ${ex}/>`;
const lineP = (a, b, col, w, op = 1) => `<path d="M ${f2(a.x)} ${f2(a.y)} L ${f2(b.x)} ${f2(b.y)}" stroke="${col}" stroke-width="${f2(w)}" opacity="${op}" stroke-linecap="round"/>`;
function mkRoom(o = {}) { const R = Object.assign({ Wr: 475, Dw: 800, Hc: 600, h: 330, vy: 560, f: 900, cx: 0 }, o); R.c = cam3(R.h, R.vy, R.f, R.cx); R.P = (X, Y, D) => P3(R.c, X, Y, D); return R; }
const atP = (R, X, D, inner, Y = 0, kk = 1) => { const p = R.P(X, Y, D); return `<g transform="translate(${f2(p.x)} ${f2(p.y)}) scale(${f2(p.k * kk)})">${inner}</g>`; };
const SH = (rx, ry = 12, op = 0.28) => `<ellipse cx="0" cy="3" rx="${f2(rx)}" ry="${f2(ry)}" fill="#1b1424" opacity="${op}"/>`;   // sombra de contato
const painter = (items) => items.slice().sort((a, b) => b.D - a.D).map(i => i.svg).join('');                                    // longe → perto

// ---------- casca do cômodo: teto, paredes (papel/lambri), rodapé, textura ----------
function roomShell(R, o = {}) {
  const P = R.P, { Wr, Dw, Hc } = R, D0 = -450;
  const wall = o.wall || '#f1ddc2', sideL = shade(wall, 0.1), sideR = shade(wall, 0.18), ceil = o.ceil || lite(wall, 0.18);
  let s = `<defs><linearGradient id="gWallFall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a2a" stop-opacity="0.16"/><stop offset="0.5" stop-color="#2a1a2a" stop-opacity="0"/><stop offset="1" stop-color="#2a1a2a" stop-opacity="0.1"/></linearGradient></defs>`;
  s += poly([P(-Wr, Hc, D0), P(Wr, Hc, D0), P(Wr, Hc, Dw), P(-Wr, Hc, Dw)], ceil);
  const backQ = [P(-Wr, 0, Dw), P(Wr, 0, Dw), P(Wr, Hc, Dw), P(-Wr, Hc, Dw)];
  const lQ = [P(-Wr, 0, D0), P(-Wr, 0, Dw), P(-Wr, Hc, Dw), P(-Wr, Hc, D0)], rQ = [P(Wr, 0, D0), P(Wr, 0, Dw), P(Wr, Hc, Dw), P(Wr, Hc, D0)];
  s += poly(backQ, wall) + poly(lQ, sideL) + poly(rQ, sideR);
  if (o.stripe) {   // papel de parede listrado (listras seguem a perspectiva)
    for (let X = -Wr; X < Wr; X += 76) s += poly([P(X, 0, Dw), P(X + 34, 0, Dw), P(X + 34, Hc, Dw), P(X, Hc, Dw)], o.stripe, 'opacity="0.55"');
    for (let D = D0; D < Dw; D += 150) { s += poly([P(-Wr, 0, D), P(-Wr, 0, D + 66), P(-Wr, Hc, D + 66), P(-Wr, Hc, D)], o.stripe, 'opacity="0.5"'); s += poly([P(Wr, 0, D), P(Wr, 0, D + 66), P(Wr, Hc, D + 66), P(Wr, Hc, D)], o.stripe, 'opacity="0.5"'); }
  }
  if (o.wains) {    // lambri
    const wh = o.wainsH || 190;
    for (const q of [[P(-Wr, 0, Dw), P(Wr, 0, Dw), P(Wr, wh, Dw), P(-Wr, wh, Dw)], [P(-Wr, 0, D0), P(-Wr, 0, Dw), P(-Wr, wh, Dw), P(-Wr, wh, D0)], [P(Wr, 0, D0), P(Wr, 0, Dw), P(Wr, wh, Dw), P(Wr, wh, D0)]]) s += poly(q, o.wains);
    s += lineP(P(-Wr, wh, Dw), P(Wr, wh, Dw), shade(o.wains, 0.35), 5) + lineP(P(-Wr, wh, D0), P(-Wr, wh, Dw), shade(o.wains, 0.35), 5) + lineP(P(Wr, wh, D0), P(Wr, wh, Dw), shade(o.wains, 0.35), 5);
  }
  for (const q of [backQ, lQ, rQ]) s += poly(q, 'url(#pPlaster)', 'opacity="0.9"') + poly(q, 'url(#gWallFall)');
  // rodapé
  const bb = o.base || '#fff6e8';
  s += poly([P(-Wr, 0, Dw), P(Wr, 0, Dw), P(Wr, 40, Dw), P(-Wr, 40, Dw)], bb, `stroke="${shade(bb, 0.3)}" stroke-width="2"`);
  s += poly([P(-Wr, 0, D0), P(-Wr, 0, Dw), P(-Wr, 40, Dw), P(-Wr, 40, D0)], shade(bb, 0.1)) + poly([P(Wr, 0, D0), P(Wr, 0, Dw), P(Wr, 40, Dw), P(Wr, 40, D0)], shade(bb, 0.16));
  // sancas do teto
  s += lineP(P(-Wr, Hc - 14, Dw), P(Wr, Hc - 14, Dw), shade(ceil, 0.2), 4) + lineP(P(-Wr, Hc - 14, D0), P(-Wr, Hc - 14, Dw), shade(ceil, 0.2), 4) + lineP(P(Wr, Hc - 14, D0), P(Wr, Hc - 14, Dw), shade(ceil, 0.2), 4);
  return s;
}
// piso de tábuas (veios, emendas alternadas, reflexo)
function floorWood(R, o = {}) {
  const P = R.P, { Wr, Dw } = R, D0 = -450, base = o.floor || '#b9814e', pw = 68, r = rng(o.seed || 5);
  let s = `<defs><linearGradient id="gSheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${o.sheen == null ? 0.2 : o.sheen}"/><stop offset="0.55" stop-color="#fff" stop-opacity="0.02"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
  s += poly([P(-Wr, 0, D0), P(Wr, 0, D0), P(Wr, 0, Dw), P(-Wr, 0, Dw)], base);
  for (let X = -Wr; X < Wr; X += pw) {
    s += poly([P(X, 0, D0), P(X + pw, 0, D0), P(X + pw, 0, Dw), P(X, 0, Dw)], mix(base, r() < 0.5 ? '#ffffff' : '#2a1408', 0.04 + r() * 0.1));
    for (let D = D0 + r() * 240; D < Dw; D += 300 + r() * 180) s += lineP(P(X, 0, D), P(X + pw, 0, D), '#2a1408', 2, 0.32);
    const gx = X + 12 + r() * (pw - 24); s += lineP(P(gx, 0, D0), P(gx + r() * 8 - 4, 0, Dw), '#2a1408', 1.6, 0.12);
    s += lineP(P(X, 0, D0), P(X, 0, Dw), '#2a1408', 2, 0.34);
  }
  s += poly([P(-Wr, 0, D0), P(Wr, 0, D0), P(Wr, 0, Dw), P(-Wr, 0, Dw)], 'url(#gSheen)');
  return s;
}
// piso xadrez (café)
function floorTile(R, o = {}) {
  const P = R.P, { Wr, Dw } = R, ts = o.ts || 110, a = o.a || '#f4e8d2', b = o.b || '#a8483c';
  let s = '', i = 0;
  for (let D = -440; D < Dw; D += ts, i++) { let j = 0; for (let X = -Wr - ts * 0.5; X < Wr; X += ts, j++) s += poly([P(X, 0, D), P(X + ts, 0, D), P(X + ts, 0, D + ts), P(X, 0, D + ts)], (i + j) % 2 ? a : b); }
  s += `<defs><linearGradient id="gSheenT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.22"/><stop offset="0.6" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>` + poly([P(-Wr, 0, -440), P(Wr, 0, -440), P(Wr, 0, Dw), P(-Wr, 0, Dw)], 'url(#gSheenT)');
  return s;
}
// tapete em perspectiva (com trama e franjas)
function rugP(R, X, D, w, d, c1, c2) {
  const P = R.P, x0 = X - w / 2, x1 = X + w / 2, d0 = D - d / 2, d1 = D + d / 2, m = 22;
  let s = poly([P(x0, 0, d0), P(x1, 0, d0), P(x1, 0, d1), P(x0, 0, d1)], c1, `stroke="${shade(c1, 0.35)}" stroke-width="3"`);
  s += poly([P(x0 + m, 0, d0 + m), P(x1 - m, 0, d0 + m), P(x1 - m, 0, d1 - m), P(x0 + m, 0, d1 - m)], c2, `stroke="${shade(c2, 0.3)}" stroke-width="2.5"`);
  for (let x = x0 + m + 20; x < x1 - m; x += 44) s += poly([P(x, 0, d0 + m), P(x + 14, 0, d0 + m), P(x + 14, 0, d1 - m), P(x, 0, d1 - m)], lite(c2, 0.22), 'opacity="0.5"');
  for (let x = x0 + 6; x < x1; x += 20) s += lineP(P(x, 0, d0), P(x, 0, d0 - 14), shade(c1, 0.15), 3) + lineP(P(x, 0, d1), P(x, 0, d1 + 14), shade(c1, 0.15), 3);
  s += poly([P(x0, 0, d0), P(x1, 0, d0), P(x1, 0, d1), P(x0, 0, d1)], 'url(#pFabric)', 'opacity="1"') + poly([P(x0, 0, d0), P(x1, 0, d0), P(x1, 0, d1), P(x0, 0, d1)], 'url(#pDots)', 'opacity="0.05"');
  return s;
}

// ---------- janelas e luz ----------
const SKY_DAY = ['#9cc4dc', '#eaf2ee'], SKY_DUSK = ['#8a6aa8', '#f2a46a'], SKY_NIGHT = ['#10163a', '#2e3a78'];
function skyRect(x, y, w, h, sk, id, o = {}) {
  let s = `<defs><linearGradient id="sk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sk[0]}"/><stop offset="1" stop-color="${sk[1]}"/></linearGradient></defs><rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="url(#sk${id})"/>`;
  if (o.stars) { const r = rng(9); for (let i = 0; i < 14; i++) s += `<circle cx="${f2(x + r() * w)}" cy="${f2(y + r() * h * 0.7)}" r="${f2(1 + r() * 1.6)}" fill="#fff" opacity="${f2(0.5 + r() * 0.5)}"/>`; }
  if (o.moon) s += `<circle cx="${f2(x + w * 0.7)}" cy="${f2(y + h * 0.28)}" r="${f2(w * 0.13)}" fill="#fff6d8" opacity="0.95"/>`;
  if (o.houses) { const r = rng(12); for (let i = 0; i < 5; i++) { const bw = w * (0.14 + r() * 0.12), bh = h * (0.12 + r() * 0.2), bx = x + i * w * 0.2 + r() * 8; s += `<rect x="${f2(bx)}" y="${f2(y + h - bh)}" width="${f2(bw)}" height="${f2(bh)}" fill="${o.houses}"/>`; if (o.winLit) s += `<rect x="${f2(bx + bw * 0.3)}" y="${f2(y + h - bh * 0.7)}" width="${f2(bw * 0.2)}" height="${f2(bh * 0.2)}" fill="#ffd27a"/>`; } }
  return s;
}
// janela na parede do fundo
function winBack(R, X, Y0, Y1, w, id, o = {}) {
  const P = R.P, Dw = R.Dw, a = P(X - w / 2, Y1, Dw), b = P(X + w / 2, Y0, Dw), k = a.k, W = b.x - a.x, H = b.y - a.y, fr = o.frame || '#fff6e8';
  let s = `<rect x="${f2(a.x - 14 * k)}" y="${f2(a.y - 14 * k)}" width="${f2(W + 28 * k)}" height="${f2(H + 28 * k)}" rx="${f2(8 * k)}" fill="${fr}" stroke="${OL}" stroke-width="${f2(5 * k)}"/>`;
  s += skyRect(a.x, a.y, W, H, o.sky || SKY_DAY, id, o);
  s += `<path d="M ${f2(a.x + W / 2)} ${f2(a.y)} V ${f2(b.y)} M ${f2(a.x)} ${f2(a.y + H / 2)} H ${f2(b.x)}" stroke="${fr}" stroke-width="${f2(9 * k)}"/><rect x="${f2(a.x)}" y="${f2(a.y)}" width="${f2(W)}" height="${f2(H)}" fill="none" stroke="${OL}" stroke-width="${f2(4 * k)}"/>`;
  s += `<rect x="${f2(a.x - 22 * k)}" y="${f2(b.y + 10 * k)}" width="${f2(W + 44 * k)}" height="${f2(14 * k)}" rx="${f2(5 * k)}" fill="${shade(fr, 0.08)}" stroke="${OL}" stroke-width="${f2(4 * k)}"/>`;
  if (o.curtain) for (const sd of [-1, 1]) { const cx = sd < 0 ? a.x - 14 * k : b.x + 14 * k; s += `<path d="M ${f2(cx)} ${f2(a.y - 30 * k)} L ${f2(cx + sd * 70 * k)} ${f2(a.y - 30 * k)} Q ${f2(cx + sd * 84 * k)} ${f2(a.y + H * 0.5)} ${f2(cx + sd * 60 * k)} ${f2(b.y + 30 * k)} L ${f2(cx)} ${f2(b.y + 30 * k)} Z" fill="${o.curtain}" stroke="${OL}" stroke-width="${f2(4 * k)}"/><path d="M ${f2(cx + sd * 20 * k)} ${f2(a.y - 20 * k)} Q ${f2(cx + sd * 28 * k)} ${f2(a.y + H * 0.5)} ${f2(cx + sd * 18 * k)} ${f2(b.y + 20 * k)}" stroke="${shade(o.curtain, 0.25)}" stroke-width="${f2(5 * k)}" fill="none"/>`; s += `<path d="M ${f2(a.x - 90 * k)} ${f2(a.y - 34 * k)} H ${f2(b.x + 90 * k)}" stroke="${OL}" stroke-width="${f2(8 * k)}" stroke-linecap="round"/>`; }
  return s;
}
// janela na parede esquerda (quad em perspectiva) + feixe de luz até o piso. dir=-1 esquerda, 1 direita
function winSide(R, dir, d0, d1, y0, y1, id, o = {}) {
  const P = R.P, X = dir * R.Wr, fr = o.frame || '#fff6e8', m = 16;
  const q = [P(X, y0, d0), P(X, y0, d1), P(X, y1, d1), P(X, y1, d0)];
  const qi = [P(X, y0 + m, d0 + m), P(X, y0 + m, d1 - m), P(X, y1 - m, d1 - m), P(X, y1 - m, d0 + m)];
  let s = poly(q, fr, `stroke="${OL}" stroke-width="5"`) + poly(qi, o.glass || '#cfe6ee');
  const bb = { x: Math.min(...qi.map(p => p.x)), y: Math.min(...qi.map(p => p.y)), w: 0, h: 0 }; bb.w = Math.max(...qi.map(p => p.x)) - bb.x; bb.h = Math.max(...qi.map(p => p.y)) - bb.y;
  s += `<clipPath id="cw${id}"><path d="M ${qi.map(p => f2(p.x) + ' ' + f2(p.y)).join(' L ')} Z"/></clipPath><g clip-path="url(#cw${id})">${skyRect(bb.x, bb.y, bb.w, bb.h, o.sky || SKY_DAY, 'w' + id, o)}</g>`;
  const mid = (d0 + d1) / 2, ym = (y0 + y1) / 2;
  s += lineP(P(X, y0 + m, mid), P(X, y1 - m, mid), fr, 8) + lineP(P(X, ym, d0 + m), P(X, ym, d1 - m), fr, 8) + poly(qi, 'none', `stroke="${OL}" stroke-width="3.5"`).replace('fill="none"', 'fill="none"');
  s += poly([P(X, y0 - 8, d0 - 20), P(X, y0 - 8, d1 + 20), P(X, y0 + 2, d1 + 20), P(X, y0 + 2, d0 - 20)], shade(fr, 0.1), `stroke="${OL}" stroke-width="3.5"`);
  return s;
}
// feixe de luz da janela lateral até o piso (paralelogramo + mancha no chão com sombra de caixilho)
function lightBeam(R, dir, d0, d1, y0, y1, o = {}) {
  const P = R.P, X = dir * R.Wr, dx = -dir * (o.reach || 330), dD = o.shift || -170, op = o.op == null ? 0.2 : o.op, col = o.col || '#fff0b8';
  const w0 = P(X, y0, d0), w1 = P(X, y0, d1), w2 = P(X, y1, d1), w3 = P(X, y1, d0);
  const f0 = P(X + dx, 0, d0 + dD), f1 = P(X + dx, 0, d1 + dD), g0 = P(X, 0, d0 + dD * 0.1), g1 = P(X, 0, d1 + dD * 0.1);
  let s = `<defs><linearGradient id="gBeam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="${op * 1.5}"/><stop offset="1" stop-color="${col}" stop-opacity="${op * 0.35}"/></linearGradient></defs>`;
  s += poly([w3, w2, f1, f0], 'url(#gBeam)') + poly([w0, w1, w2, w3].map(p => p), 'none');
  const m = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
  const pa = [P(X + 14 * -dir * 1, 0, d0 + dD * 0.5), P(X + dx, 0, d0 + dD), P(X + dx, 0, d1 + dD), P(X + 14 * -dir, 0, d1 + dD * 0.5)];
  s += poly(pa, col, `opacity="${f2(op * 1.9)}"`);
  const cx0 = (d0 + d1) / 2 + dD, mm = [P(X + dx * 0.97, 0, cx0), P(X + dx * 0.97, 0, cx0 + 10), P(X + 20 * -dir, 0, cx0 + 10 + dD * -0.2), P(X + 20 * -dir, 0, cx0 + dD * -0.2)];
  return s + poly(mm, '#fff', `opacity="${f2(op * 0.7)}"`);
}
// quadro de parede (fundo). art: 'sun' | 'hills' | 'abstract'
function frameBack(R, X, Y, w, h, art, id) {
  const P = R.P, a = P(X - w / 2, Y + h / 2, R.Dw), k = a.k, W = w * k, H = h * k;
  let s = `<rect x="${f2(a.x - 10 * k)}" y="${f2(a.y - 10 * k)}" width="${f2(W + 20 * k)}" height="${f2(H + 20 * k)}" rx="${f2(4 * k)}" fill="#6a3a22" stroke="${OL}" stroke-width="${f2(4 * k)}"/><rect x="${f2(a.x)}" y="${f2(a.y)}" width="${f2(W)}" height="${f2(H)}" fill="#fff4dc"/>`;
  if (art === 'sun') s += `<rect x="${f2(a.x)}" y="${f2(a.y)}" width="${f2(W)}" height="${f2(H)}" fill="#f6c88a"/><circle cx="${f2(a.x + W * 0.62)}" cy="${f2(a.y + H * 0.4)}" r="${f2(W * 0.2)}" fill="#e8584a"/><path d="M ${f2(a.x)} ${f2(a.y + H)} L ${f2(a.x)} ${f2(a.y + H * 0.7)} Q ${f2(a.x + W * 0.4)} ${f2(a.y + H * 0.5)} ${f2(a.x + W)} ${f2(a.y + H * 0.74)} L ${f2(a.x + W)} ${f2(a.y + H)} Z" fill="#8a5a8a"/>`;
  else if (art === 'hills') s += `<rect x="${f2(a.x)}" y="${f2(a.y)}" width="${f2(W)}" height="${f2(H)}" fill="#a8c8e0"/><path d="M ${f2(a.x)} ${f2(a.y + H)} L ${f2(a.x)} ${f2(a.y + H * 0.55)} Q ${f2(a.x + W * 0.3)} ${f2(a.y + H * 0.3)} ${f2(a.x + W * 0.55)} ${f2(a.y + H * 0.6)} Q ${f2(a.x + W * 0.8)} ${f2(a.y + H * 0.4)} ${f2(a.x + W)} ${f2(a.y + H * 0.58)} L ${f2(a.x + W)} ${f2(a.y + H)} Z" fill="#c8704a"/>`;
  else s += `<rect x="${f2(a.x)}" y="${f2(a.y)}" width="${f2(W)}" height="${f2(H)}" fill="#f2d6a8"/><circle cx="${f2(a.x + W * 0.35)}" cy="${f2(a.y + H * 0.45)}" r="${f2(W * 0.22)}" fill="#e07a8a"/><rect x="${f2(a.x + W * 0.5)}" y="${f2(a.y + H * 0.3)}" width="${f2(W * 0.3)}" height="${f2(H * 0.4)}" rx="${f2(6 * k)}" fill="#5a6aa8" opacity="0.9"/>`;
  return s + `<rect x="${f2(a.x)}" y="${f2(a.y)}" width="${f2(W)}" height="${f2(H)}" fill="none" stroke="${OL}" stroke-width="${f2(3 * k)}"/>`;
}
// porta na parede do fundo: open 0..1. Aberta mostra corredor escuro azulado e a folha de lado.
function doorBack(R, X, w, h, open, o = {}) {
  const P = R.P, Dw = R.Dw, a = P(X - w / 2, h, Dw), b = P(X + w / 2, 0, Dw), k = a.k, W = b.x - a.x, H = b.y - a.y, wood = o.wood || '#a8683a', fr = o.frame || '#fff6e8';
  let s = `<rect x="${f2(a.x - 14 * k)}" y="${f2(a.y - 14 * k)}" width="${f2(W + 28 * k)}" height="${f2(H + 14 * k)}" fill="${fr}" stroke="${OL}" stroke-width="${f2(5 * k)}"/>`;
  s += `<defs><linearGradient id="gHall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10163a"/><stop offset="1" stop-color="#2a3468"/></linearGradient></defs><rect x="${f2(a.x)}" y="${f2(a.y)}" width="${f2(W)}" height="${f2(H)}" fill="url(#gHall)"/>`;
  if (open > 0.02) { s += `<circle cx="${f2(a.x + W * 0.5)}" cy="${f2(a.y + H * 0.4)}" r="${f2(W * 0.7)}" fill="#6a82d0" opacity="0.12"/>`; }
  const lw = W * (1 - 0.82 * E.inOut(open));   // folha: abre e fica quase de perfil
  s += `<g><rect x="${f2(a.x)}" y="${f2(a.y)}" width="${f2(lw)}" height="${f2(H)}" fill="${wood}" stroke="${OL}" stroke-width="${f2(4 * k)}"/>`;
  if (lw > 18 * k) { s += `<rect x="${f2(a.x + lw * 0.16)}" y="${f2(a.y + H * 0.08)}" width="${f2(lw * 0.68)}" height="${f2(H * 0.38)}" fill="${shade(wood, 0.16)}" stroke="${OL}" stroke-width="${f2(2.5 * k)}"/><rect x="${f2(a.x + lw * 0.16)}" y="${f2(a.y + H * 0.54)}" width="${f2(lw * 0.68)}" height="${f2(H * 0.38)}" fill="${shade(wood, 0.16)}" stroke="${OL}" stroke-width="${f2(2.5 * k)}"/><circle cx="${f2(a.x + lw * 0.88)}" cy="${f2(a.y + H * 0.52)}" r="${f2(7 * k)}" fill="#e8c46a" stroke="${OL}" stroke-width="${f2(2.5 * k)}"/>`; }
  return s + '</g>';
}

// ---------- móveis (sprites) ----------
function sofaBack(w, col) {
  let s = `<g>${SH(w * 0.56, 16, 0.3)}<path d="M ${-w / 2 + 10} -112 Q ${-w / 2 + 6} -268 ${-w / 2 + 74} -272 L ${w / 2 - 74} -272 Q ${w / 2 - 6} -268 ${w / 2 - 10} -112 Z" fill="${shade(col, 0.1)}" stroke="${OL}" stroke-width="7"/>`;
  s += `<clipPath id="csb${Math.round(w)}"><path d="M ${-w / 2 + 10} -112 Q ${-w / 2 + 6} -268 ${-w / 2 + 74} -272 L ${w / 2 - 74} -272 Q ${w / 2 - 6} -268 ${w / 2 - 10} -112 Z"/></clipPath><g clip-path="url(#csb${Math.round(w)})"><rect x="${-w / 2}" y="-280" width="${w}" height="180" fill="url(#pFabric)"/><path d="M ${-w / 2 + 20} -118 H ${w / 2 - 20}" stroke="${shade(col, 0.3)}" stroke-width="10" opacity="0.5"/></g>`;
  for (let x = -w / 2 + 90; x < w / 2 - 60; x += 76) s += `<circle cx="${x}" cy="-196" r="6" fill="${shade(col, 0.32)}"/>`;
  return s + `<path d="M ${-w / 2 + 50} -250 Q 0 -262 ${w / 2 - 50} -250" stroke="${lite(col, 0.28)}" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.7"/></g>`;
}
function sofaFront(w, col) {
  let s = '<g>';
  s += `<path d="M ${-w / 2 + 48} -14 V 0 M ${w / 2 - 48} -14 V 0" stroke="${OL}" stroke-width="22" stroke-linecap="round"/><path d="M ${-w / 2 + 48} -14 V -4 M ${w / 2 - 48} -14 V -4" stroke="#a8683a" stroke-width="12" stroke-linecap="round"/>`;
  s += `<rect x="${-w / 2 + 40}" y="-112" width="${w - 80}" height="98" rx="20" fill="${col}" stroke="${OL}" stroke-width="7"/>`;
  s += `<rect x="${-w / 2 + 52}" y="-118" width="${(w - 104) / 2 - 3}" height="48" rx="18" fill="${lite(col, 0.1)}" stroke="${OL}" stroke-width="6"/><rect x="${3}" y="-118" width="${(w - 104) / 2 - 3}" height="48" rx="18" fill="${lite(col, 0.1)}" stroke="${OL}" stroke-width="6"/>`;
  s += `<rect x="${-w / 2 + 40}" y="-112" width="${w - 80}" height="98" rx="20" fill="url(#pFabric)"/><path d="M ${-w / 2 + 60} -44 H ${w / 2 - 60}" stroke="${shade(col, 0.28)}" stroke-width="4" opacity="0.6"/>`;
  for (const sx of [-1, 1]) { const x = sx * (w / 2 - 34); s += `<rect x="${x - 38}" y="-176" width="76" height="168" rx="34" fill="${col}" stroke="${OL}" stroke-width="7"/><rect x="${x - 38}" y="-176" width="76" height="168" rx="34" fill="url(#pFabric)"/><path d="M ${x - sx * 14} -164 Q ${x - sx * 20} -100 ${x - sx * 14} -30" stroke="${lite(col, 0.3)}" stroke-width="8" fill="none" opacity="0.5" stroke-linecap="round"/>`; }
  return s + '</g>';
}
function almofada(col, rot = 0) { return `<g transform="rotate(${rot})"><rect x="-34" y="-34" width="68" height="64" rx="20" fill="${col}" stroke="${OL}" stroke-width="5.5"/><path d="M -22 -20 q 20 -12 40 0" stroke="#fff" stroke-width="5" opacity="0.35" fill="none" stroke-linecap="round"/></g>`; }
function floorLamp(lit, T = 0, col = '#fff0c8') {
  const fl = lit ? 0.94 + 0.06 * Math.sin(T * 9) : 0;
  return `<g>${SH(60, 10, 0.3)}<ellipse cx="0" cy="-6" rx="44" ry="10" fill="#4a3a30" stroke="${OL}" stroke-width="5"/><rect x="-6" y="-340" width="12" height="336" fill="#5a4a3a" stroke="${OL}" stroke-width="4"/>
   ${lit ? `<circle cx="0" cy="-368" r="170" fill="#ffd890" opacity="${f2(0.2 * fl)}"/><circle cx="0" cy="-368" r="100" fill="#ffe2a0" opacity="${f2(0.3 * fl)}"/>` : ''}
   <path d="M -56 -330 L 56 -330 L 38 -420 L -38 -420 Z" fill="${lit ? col : '#e8dcc0'}" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/><path d="M -38 -410 Q 0 -420 38 -410" stroke="#fff" stroke-width="6" opacity="0.45" fill="none"/></g>`;
}
function plantP(T, seed = 1, pot = '#c8643c') {
  const r = rng(seed); let s = `<g>${SH(56, 9, 0.28)}`;
  const cols = ['#d8506a', '#e86a86', '#f08aa0', '#b83a5a', '#e8789a'];
  for (let i = 0; i < 9; i++) { const a = -62 + i * 15.5 + Math.sin(T * 0.9 + i) * 2.5, len = 96 + r() * 70; s += `<g transform="translate(0 -70) rotate(${f2(a)})"><path d="M 0 0 Q ${f2(r() * 14 - 7)} ${f2(-len * 0.5)} 0 ${f2(-len)}" stroke="#7a4a3a" stroke-width="5" fill="none"/><ellipse cx="0" cy="${f2(-len)}" rx="${f2(22 + r() * 8)}" ry="${f2(40 + r() * 10)}" fill="${cols[i % 5]}" stroke="${OL}" stroke-width="5"/><path d="M 0 ${f2(-len + 30)} V ${f2(-len - 30)}" stroke="#fff" stroke-width="3" opacity="0.4"/></g>`; }
  return s + `<path d="M -42 -78 L 42 -78 L 32 -4 Q 0 6 -32 -4 Z" fill="${pot}" stroke="${OL}" stroke-width="6"/><rect x="-46" y="-90" width="92" height="20" rx="8" fill="${shade(pot, 0.12)}" stroke="${OL}" stroke-width="5"/></g>`;
}
function shelfBack(R, X, Y, w, h, o = {}) {   // estante na parede do fundo (livros coloridos, sem verde)
  const P = R.P, a = P(X - w / 2, Y + h, R.Dw), k = a.k, W = w * k, H = h * k, rs = rng(o.seed || 3), cols = ['#c8443c', '#e8b03a', '#5a7ac8', '#d87aa0', '#8a5aa8', '#e07a3a', '#f4efe0'];
  let s = `<rect x="${f2(a.x)}" y="${f2(a.y)}" width="${f2(W)}" height="${f2(H)}" fill="#7a4a2a" stroke="${OL}" stroke-width="${f2(5 * k)}"/><rect x="${f2(a.x + 8 * k)}" y="${f2(a.y + 8 * k)}" width="${f2(W - 16 * k)}" height="${f2(H - 16 * k)}" fill="#4a2c1a"/>`;
  const rows = o.rows || 3, rh = (H - 16 * k) / rows;
  for (let r = 0; r < rows; r++) { let x = a.x + 12 * k; const y1 = a.y + 8 * k + (r + 1) * rh; while (x < a.x + W - 24 * k) { const bw = (10 + rs() * 12) * k, bh = rh * (0.6 + rs() * 0.32); s += `<rect x="${f2(x)}" y="${f2(y1 - bh - 4 * k)}" width="${f2(bw)}" height="${f2(bh)}" fill="${cols[Math.floor(rs() * cols.length)]}" stroke="${OL}" stroke-width="${f2(2 * k)}"/>`; x += bw + 1.5 * k; } s += `<rect x="${f2(a.x + 8 * k)}" y="${f2(y1 - 4 * k)}" width="${f2(W - 16 * k)}" height="${f2(6 * k)}" fill="#8a5a34"/>`; }
  return s;
}
function mug(col = '#fff6e8', steam = 0, T = 0) { return `<g>${SH(22, 5, 0.25)}<path d="M -16 -26 L 16 -26 L 13 0 Q 0 4 -13 0 Z" fill="${col}" stroke="${OL}" stroke-width="4.5"/><path d="M 15 -20 q 18 0 14 12 q -3 8 -14 6" stroke="${OL}" stroke-width="4.5" fill="none"/><ellipse cx="0" cy="-26" rx="16" ry="4" fill="#6a3a22" stroke="${OL}" stroke-width="3"/>${steam ? [0, 1].map(i => `<path d="M ${-6 + i * 12} -34 q -8 -14 0 -26 q 8 -12 0 -24" stroke="#fff" stroke-width="4" fill="none" opacity="${f2(0.45 * steam)}" stroke-linecap="round" transform="translate(${f2(Math.sin(T * 2 + i) * 3)} ${f2(-((T * 18 + i * 20) % 30))})"/>`).join('') : ''}</g>`; }
// pedaço de céu/iluminação: cone de luz do abajur até o sofá + poça no chão
function lampLightCone(R, X, D, w = 560, op = 0.34, col = '#ffe2a0') {
  const P = R.P, t0 = P(X - 54, 340, D), t1 = P(X + 54, 340, D), g0 = P(X - w / 2, 0, D + 40), g1 = P(X + w / 2, 0, D + 40);
  return `<defs><linearGradient id="gCn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="${op * 0.1}"/></linearGradient><radialGradient id="gPl"><stop offset="0" stop-color="${col}" stop-opacity="${op * 1.6}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs>` +
    poly([t0, t1, g1, g0], 'url(#gCn)') + `<ellipse cx="${f2(P(X, 0, D + 40).x)}" cy="${f2(P(X, 0, D + 40).y)}" rx="${f2(w * 0.62 * P(X, 0, D).k)}" ry="${f2(w * 0.2 * P(X, 0, D).k)}" fill="url(#gPl)"/>`;
}
// lavagem noturna: azulada (por cima de tudo) — as luzes quentes vêm depois
const nightWash = (c = '#1c2a6a', op = 0.4) => `<rect x="-900" y="-900" width="3800" height="3600" fill="${c}" opacity="${op}"/>`;
const warmSpot = (x, y, r, op = 0.5, col = '#ffd890') => `<defs><radialGradient id="gws${Math.round(x)}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(r)}" ry="${f2(r)}" fill="url(#gws${Math.round(x)})"/>`;

// ---------- café ----------
function cafeTable(w = 230) {
  const rx = w / 2;
  return `<g>${SH(rx * 0.9, 15, 0.3)}<path d="M ${-rx + 4} -176 L ${-rx - 14} -44 Q ${-rx * 0.6} -34 ${-rx * 0.3} -44 Q 0 -34 ${rx * 0.3} -44 Q ${rx * 0.6} -34 ${rx + 14} -44 L ${rx - 4} -176 Z" fill="#f4e8d2" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M ${-rx + 4} -176 L ${-rx - 14} -44 Q ${-rx * 0.6} -34 ${-rx * 0.3} -44 Q 0 -34 ${rx * 0.3} -44 Q ${rx * 0.6} -34 ${rx + 14} -44 L ${rx - 4} -176 Z" fill="url(#pStripeH)" opacity="0.4"/>
  <ellipse cx="0" cy="-178" rx="${rx}" ry="${rx * 0.2}" fill="#fff6e6" stroke="${OL}" stroke-width="6"/><ellipse cx="0" cy="-178" rx="${rx - 14}" ry="${rx * 0.2 - 5}" fill="none" stroke="#c8443c" stroke-width="4" opacity="0.8"/></g>`;
}
function chairBack(col = '#a8683a') {
  return `<g><path d="M -52 0 L -48 -330 M 52 0 L 48 -330" stroke="${OL}" stroke-width="18" stroke-linecap="round"/><path d="M -52 0 L -48 -330 M 52 0 L 48 -330" stroke="${col}" stroke-width="9" stroke-linecap="round"/>
  <rect x="-58" y="-340" width="116" height="26" rx="10" fill="${col}" stroke="${OL}" stroke-width="6"/><rect x="-54" y="-290" width="108" height="20" rx="8" fill="${shade(col, 0.1)}" stroke="${OL}" stroke-width="5"/></g>`;
}
function pendantLamp(T, k = 1, lit = 1) {
  return `<g transform="scale(${k})"><path d="M 0 0 V 40" stroke="${OL}" stroke-width="5"/><path d="M -46 100 Q -46 40 0 38 Q 46 40 46 100 Z" fill="#e8b03a" stroke="${OL}" stroke-width="6"/><ellipse cx="0" cy="100" rx="46" ry="9" fill="#fff0b0" stroke="${OL}" stroke-width="4"/>${lit ? `<ellipse cx="0" cy="150" rx="120" ry="90" fill="#ffe2a0" opacity="0.22"/>` : ''}</g>`;
}
function counterBack(R, X, w, T) {   // balcão do fundo (parede do fundo) com máquina de café e vitrine
  const P = R.P, a = P(X - w / 2, 190, R.Dw), k = a.k, W = w * k, H = 190 * k;
  let s = `<rect x="${f2(a.x)}" y="${f2(a.y + 8 * k)}" width="${f2(W)}" height="${f2(H - 8 * k)}" fill="#8a4a3a" stroke="${OL}" stroke-width="${f2(5 * k)}"/>`;
  for (let x = a.x + 16 * k; x < a.x + W - 10 * k; x += 34 * k) s += `<path d="M ${f2(x)} ${f2(a.y + 20 * k)} V ${f2(a.y + H - 6 * k)}" stroke="${shade('#8a4a3a', 0.3)}" stroke-width="${f2(3 * k)}" opacity="0.6"/>`;
  s += `<rect x="${f2(a.x - 10 * k)}" y="${f2(a.y - 6 * k)}" width="${f2(W + 20 * k)}" height="${f2(18 * k)}" rx="${f2(6 * k)}" fill="#f4e8d2" stroke="${OL}" stroke-width="${f2(5 * k)}"/>`;
  // máquina de café
  const mx = a.x + W * 0.25;
  s += `<rect x="${f2(mx - 46 * k)}" y="${f2(a.y - 96 * k)}" width="${f2(92 * k)}" height="${f2(90 * k)}" rx="${f2(10 * k)}" fill="#b8b4ac" stroke="${OL}" stroke-width="${f2(5 * k)}"/><rect x="${f2(mx - 30 * k)}" y="${f2(a.y - 80 * k)}" width="${f2(60 * k)}" height="${f2(22 * k)}" rx="${f2(4 * k)}" fill="#3a3a4a"/><circle cx="${f2(mx - 18 * k)}" cy="${f2(a.y - 40 * k)}" r="${f2(7 * k)}" fill="#c8443c"/><circle cx="${f2(mx + 18 * k)}" cy="${f2(a.y - 40 * k)}" r="${f2(7 * k)}" fill="#e8b03a"/>`;
  // vitrine de bolos
  const vx = a.x + W * 0.68;
  s += `<rect x="${f2(vx - 70 * k)}" y="${f2(a.y - 80 * k)}" width="${f2(140 * k)}" height="${f2(74 * k)}" rx="${f2(10 * k)}" fill="#cfe6ee" opacity="0.7" stroke="${OL}" stroke-width="${f2(5 * k)}"/>`;
  for (const [dx, c] of [[-40, '#e8a8b8'], [0, '#f2d27a'], [40, '#c8704a']]) s += `<rect x="${f2(vx + (dx - 18) * k)}" y="${f2(a.y - 36 * k)}" width="${f2(36 * k)}" height="${f2(28 * k)}" rx="${f2(6 * k)}" fill="${c}" stroke="${OL}" stroke-width="${f2(3 * k)}"/><circle cx="${f2(vx + dx * k)}" cy="${f2(a.y - 40 * k)}" r="${f2(6 * k)}" fill="#d83a4a" stroke="${OL}" stroke-width="${f2(2 * k)}"/>`;
  return s;
}
function menuBoard(R, X, Y, w, h) {
  const P = R.P, a = P(X - w / 2, Y + h, R.Dw), k = a.k;
  return `<rect x="${f2(a.x)}" y="${f2(a.y)}" width="${f2(w * k)}" height="${f2(h * k)}" rx="${f2(6 * k)}" fill="#2a2a38" stroke="#8a5a34" stroke-width="${f2(8 * k)}"/><text x="${f2(a.x + w * k / 2)}" y="${f2(a.y + h * k * 0.36)}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="${f2(46 * k)}" fill="#fff0c0">CAFÉ</text><path d="M ${f2(a.x + w * k * 0.15)} ${f2(a.y + h * k * 0.55)} h ${f2(w * k * 0.7)} M ${f2(a.x + w * k * 0.15)} ${f2(a.y + h * k * 0.72)} h ${f2(w * k * 0.5)} M ${f2(a.x + w * k * 0.15)} ${f2(a.y + h * k * 0.88)} h ${f2(w * k * 0.6)}" stroke="#e8a8b8" stroke-width="${f2(5 * k)}" stroke-linecap="round" opacity="0.9"/>`;
}
const sandwich = () => `<g><ellipse cx="0" cy="22" rx="44" ry="9" fill="#1b1424" opacity="0.2"/><path d="M -42 -6 Q -42 -36 0 -36 Q 42 -36 42 -6 Z" fill="#e0a45a" stroke="${OL}" stroke-width="5"/><rect x="-44" y="-8" width="88" height="10" rx="5" fill="#e86a7a" stroke="${OL}" stroke-width="4"/><rect x="-40" y="0" width="80" height="9" rx="4" fill="#f2d03a" stroke="${OL}" stroke-width="4"/><rect x="-42" y="8" width="84" height="12" rx="6" fill="#e0a45a" stroke="${OL}" stroke-width="5"/><circle cx="-14" cy="-24" r="2.6" fill="#fff0c0"/><circle cx="10" cy="-26" r="2.6" fill="#fff0c0"/></g>`;
const phoneIcon = (glow = 1) => `<g><rect x="-16" y="-30" width="32" height="58" rx="8" fill="#2a2a38" stroke="${OL}" stroke-width="4.5"/><rect x="-11" y="-24" width="22" height="42" rx="3" fill="#9ad0ff" opacity="${f2(0.7 + 0.3 * glow)}"/></g>`;
const billSlip = () => `<g transform="rotate(-8)"><rect x="-26" y="-34" width="52" height="68" rx="3" fill="#fffaf0" stroke="${OL}" stroke-width="4"/><path d="M -16 -20 h 32 M -16 -8 h 32 M -16 4 h 22 M -16 16 h 28" stroke="#9a8a7a" stroke-width="3"/></g>`;

// ---------- parque (entardecer) ----------
function ipe(T, seed, col = 'pink') {
  const r = rng(seed), sw = Math.sin(T * 0.7 + seed) * 2;
  const pal = col === 'pink' ? ['#f07aa8', '#f8a8c4', '#e85a90', '#fbc8d8'] : ['#f6c43a', '#ffd870', '#f0a820', '#fff0a8'];
  let s = `<g>${`<ellipse cx="150" cy="6" rx="210" ry="20" fill="#3a1a3a" opacity="0.22"/>`}<path d="M -22 0 Q -14 -150 -26 -270 L 26 -270 Q 12 -150 22 0 Z" fill="#7a4a34" stroke="${OL}" stroke-width="7"/><path d="M -6 -180 Q -60 -230 -92 -290 M 8 -210 Q 60 -260 96 -300" stroke="${OL}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M -6 -180 Q -60 -230 -92 -290 M 8 -210 Q 60 -260 96 -300" stroke="#7a4a34" stroke-width="8" fill="none" stroke-linecap="round"/><g transform="rotate(${f2(sw)} 0 -270)">`;
  const blobs = [[-100, -330, 84], [100, -340, 88], [0, -410, 106], [-56, -300, 70], [60, -300, 72], [-140, -380, 58], [140, -390, 60], [0, -330, 80]];
  blobs.forEach(([x, y, rr], i) => { s += `<circle cx="${x}" cy="${y}" r="${rr}" fill="${pal[i % 4]}" stroke="${OL}" stroke-width="6"/>`; });
  for (let i = 0; i < 16; i++) s += `<circle cx="${f2(-150 + r() * 300)}" cy="${f2(-460 + r() * 200)}" r="${f2(5 + r() * 9)}" fill="${pal[3]}" opacity="0.8"/>`;
  s += `<path d="M -60 -420 q 40 -30 90 -10" stroke="#fff" stroke-width="9" opacity="0.28" fill="none" stroke-linecap="round"/></g>`;
  for (let i = 0; i < 7; i++) { const ph = (T * 0.2 + r()) % 1, x = -130 + r() * 260 + Math.sin(T * 1.4 + i) * 30, y = -300 + ph * 300; s += `<ellipse cx="${f2(x + ph * 40)}" cy="${f2(y)}" rx="7" ry="4.4" fill="${pal[i % 3]}" opacity="${f2(1 - ph * 0.8)}" transform="rotate(${f2(ph * 220)} ${f2(x)} ${f2(y)})"/>`; }
  return s + '</g>';
}
function benchP(w = 300) {
  return `<g>${SH(w * 0.55, 13, 0.3)}<path d="M ${-w / 2 + 20} -90 V 0 M ${w / 2 - 20} -90 V 0" stroke="${OL}" stroke-width="18" stroke-linecap="round"/><path d="M ${-w / 2 + 20} -90 V -2 M ${w / 2 - 20} -90 V -2" stroke="#3a3440" stroke-width="9" stroke-linecap="round"/>
  <rect x="${-w / 2}" y="-130" width="${w}" height="30" rx="8" fill="#b8763e" stroke="${OL}" stroke-width="6"/><rect x="${-w / 2 + 6}" y="-125" width="${w - 12}" height="8" rx="4" fill="#d89a5e" opacity="0.7"/>
  ${[0, 1, 2].map(i => `<rect x="${-w / 2 + 6}" y="${-256 + i * 44}" width="${w - 12}" height="32" rx="8" fill="${i % 2 ? '#a8683a' : '#b8763e'}" stroke="${OL}" stroke-width="6"/>`).join('')}</g>`;
}
function parkLamp(lit, T = 0) {
  return `<g>${SH(40, 8, 0.28)}<path d="M 0 0 V -420" stroke="${OL}" stroke-width="17" stroke-linecap="round"/><path d="M 0 0 V -420" stroke="#3a3440" stroke-width="9" stroke-linecap="round"/><path d="M -34 -440 L 34 -440 L 24 -510 L -24 -510 Z" fill="${lit ? '#ffe2a0' : '#e8dcc0'}" stroke="${OL}" stroke-width="6"/><path d="M -42 -510 L 42 -510 L 0 -548 Z" fill="#3a3440" stroke="${OL}" stroke-width="5"/>${lit ? `<circle cx="0" cy="-474" r="${f2(170 + Math.sin(T * 6) * 4)}" fill="#ffd890" opacity="0.22"/><circle cx="0" cy="-474" r="80" fill="#ffe8b0" opacity="0.32"/>` : ''}</g>`;
}
// chão do parque: gramado dourado (sem verde), caminho de pedra, bordas, tufos e flores
function parkGround(R, T, o = {}) {
  const P = R.P, D0 = -700, D1 = 6000, Wp = o.pathW || 150, lawn = o.lawn || '#d9aa62', lawn2 = o.lawn2 || '#c89a54', pathC = o.path || '#ecd2a8';
  let s = poly([P(-4200, 0, D0), P(4200, 0, D0), P(4200, 0, D1), P(-4200, 0, D1)], lawn);
  const r = rng(o.seed || 8);
  for (let i = 0; i < 26; i++) { const x = (r() * 2 - 1) * 1900, d = -400 + r() * 3200; s += poly([P(x, 0, d), P(x + 90 + r() * 260, 0, d), P(x + 70 + r() * 240, 0, d + 160 + r() * 280), P(x - 20, 0, d + 140)], lawn2, 'opacity="0.55"'); }
  s += poly([P(-Wp, 0, D0), P(Wp, 0, D0), P(Wp, 0, D1), P(-Wp, 0, D1)], pathC);
  for (const g of [-1, 1]) s += poly([P(g * Wp, 0, D0), P(g * (Wp + 20), 0, D0), P(g * (Wp + 20), 0, D1), P(g * Wp, 0, D1)], '#b8946a') + lineP(P(g * Wp, 0, D0), P(g * Wp, 0, D1), OL, 3, 0.5);
  for (let D = -600; D < 3600; D += 170) s += lineP(P(-Wp, 0, D), P(Wp, 0, D), '#b8946a', 2.4, 0.45);
  for (let i = 0; i < 70; i++) { const g = r() < 0.5 ? -1 : 1, x = g * (Wp + 40 + r() * 1300), d = -300 + r() * 2800, p = P(x, 0, d), c = ['#f07aa8', '#fff0a8', '#ffffff', '#f6a43a'][i % 4]; s += `<g transform="translate(${f2(p.x)} ${f2(p.y)}) scale(${f2(p.k)})"><circle r="5" cx="0" cy="-8" fill="${c}" stroke="${OL}" stroke-width="1.6"/><path d="M 0 -3 V 4" stroke="#8a5a34" stroke-width="2"/></g>`; }
  for (let i = 0; i < 40; i++) { const g = r() < 0.5 ? -1 : 1, x = g * (Wp + 30 + r() * 1100), d = -300 + r() * 2600, p = P(x, 0, d); s += `<path d="M ${f2(p.x - 14 * p.k)} ${f2(p.y)} q ${f2(6 * p.k)} ${f2(-26 * p.k)} ${f2(10 * p.k)} ${f2(-4 * p.k)} M ${f2(p.x)} ${f2(p.y)} q ${f2(-2 * p.k)} ${f2(-34 * p.k)} ${f2(8 * p.k)} ${f2(-6 * p.k)}" stroke="#a87a3a" stroke-width="${f2(3 * p.k + 0.5)}" fill="none" stroke-linecap="round" opacity="0.7"/>`; }
  return s;
}

// manta xadrez sobre o colo (esconde as pernas de quem está sentado; sofá fica ATRÁS da pessoa). Origem no chão, centro x=0.
function manta(w = 170, topY = -126) {
  const hw = w / 2, bw = hw + 22;
  let s = `<g>${SH(bw * 1.05, 12, 0.22)}<path d="M ${-hw} ${topY} Q 0 ${topY - 14} ${hw} ${topY} L ${bw} -8 Q 0 6 ${-bw} -8 Z" fill="#e8c46a" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<clipPath id="cmt"><path d="M ${-hw} ${topY} Q 0 ${topY - 14} ${hw} ${topY} L ${bw} -8 Q 0 6 ${-bw} -8 Z"/></clipPath><g clip-path="url(#cmt)">`;
  for (let i = -4; i <= 4; i++) s += `<path d="M ${i * 24} ${topY - 20} L ${i * 30} 10" stroke="#c8443c" stroke-width="10" opacity="0.55"/>`;
  for (let y = topY + 20; y < -10; y += 28) s += `<path d="M ${-bw} ${y} H ${bw}" stroke="#c8443c" stroke-width="6" opacity="0.4"/>`;
  s += `<rect x="${-bw}" y="${topY - 20}" width="${bw * 2}" height="150" fill="url(#pFabric)"/><path d="M ${-hw + 20} ${topY + 6} Q ${-hw + 30} -60 ${-bw + 18} -14" stroke="#fff" stroke-width="8" opacity="0.28" fill="none" stroke-linecap="round"/></g>`;
  for (let x = -bw + 8; x < bw; x += 14) s += `<path d="M ${x} -6 v 12" stroke="#c8a24a" stroke-width="4" stroke-linecap="round"/>`;
  return s + '</g>';
}
