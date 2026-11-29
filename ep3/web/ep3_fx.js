// EP. 3 — "A Cidade Onde Tudo Se Paga com Memórias": efeitos próprios do episódio.
// Esferas de memória (âmbar/dourado, ZERO verde), ícones, fumaça de partículas, contador (HUD), avô deitado e props do mercado.
// Tudo é função pura do tempo (rng com semente fixa; nada de Math.random).

const AMB = { lite: '#fff3c4', core: '#ffc14a', deep: '#ff8f2e', ink: '#7a3b10' };
const COLD = '#cfe6ff';   // luz fria da tela do celular (azul-gelo, sem verde)

// ---------- câmera em px de tela (as camadas da Cidade usam px, não as unidades KK do motor antigo) ----------
const CAM = (x, y, z = 1, sy = 960, sx = 540) => ({ x: x - 540 - (sx - 540) / z, y: y - 960 - (sy - 960) / z, z, r: 0 });
const camMix = (a, b, p) => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), z: lerp(a.z, b.z, p), r: 0 });
const WL = (d, svg) => ({ d, svg });   // camada em px de tela

// ---------- esferas ----------
const ORB_DEFS = `<defs><radialGradient id="e3orb" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#fffbe6"/><stop offset=".38" stop-color="#ffd36a"/><stop offset="1" stop-color="#ff9420"/></radialGradient>
<radialGradient id="e3glow"><stop offset="0" stop-color="#ffcf6a" stop-opacity=".8"/><stop offset=".5" stop-color="#ffb347" stop-opacity=".25"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
<filter id="e3blur" x="-.3" y="-.3" width="1.6" height="1.6"><feGaussianBlur stdDeviation="6"/></filter></defs>`;
function orb(x, y, r, o = {}) {
  const a = o.a != null ? o.a : 1, k = (o.k != null ? o.k : 1) * (1 + 0.06 * Math.sin((o.t || 0) * 6 + (o.ph || 0)));
  if (a <= 0.01 || k <= 0.01) return '';
  r *= k;
  return `<g opacity="${f2(a)}">${ORB_DEFS}<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r * 2.9)}" fill="url(#e3glow)"/>
   <circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" fill="url(#e3orb)" stroke="#d9801f" stroke-width="2.5"/>
   <ellipse cx="${f2(x - r * 0.32)}" cy="${f2(y - r * 0.36)}" rx="${f2(r * 0.26)}" ry="${f2(r * 0.16)}" fill="#fff" opacity=".7" transform="rotate(-30 ${f2(x - r * 0.32)} ${f2(y - r * 0.36)})"/>
   ${o.icon ? `<g transform="translate(${f2(x)} ${f2(y + r * 0.04)}) scale(${f2(r / 40)})">${o.icon}</g>` : ''}</g>`;
}
// ícones (viewBox ~ -34..34, traço marrom-âmbar para ler sobre a esfera)
const ICO = {
  smile: `<circle r="26" fill="none" stroke="${AMB.ink}" stroke-width="5"/><circle cx="-9" cy="-7" r="3.6" fill="${AMB.ink}"/><circle cx="9" cy="-7" r="3.6" fill="${AMB.ink}"/><path d="M -14 6 Q 0 22 14 6" stroke="${AMB.ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  cup: `<path d="M -20 -8 H 18 V 8 Q 18 24 0 24 Q -20 24 -20 8 Z" fill="${AMB.lite}" stroke="${AMB.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M 18 -2 Q 32 -2 30 10 Q 28 18 17 16" stroke="${AMB.ink}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M -8 -16 q -6 -8 0 -14 M 6 -16 q -6 -8 0 -14" stroke="${AMB.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  cake: `<rect x="-26" y="2" width="52" height="22" rx="5" fill="#f4a6b8" stroke="#b8606e" stroke-width="3"/><rect x="-18" y="-12" width="36" height="16" rx="5" fill="#fff0e0" stroke="#c9a37a" stroke-width="3"/><rect x="-3" y="-30" width="6" height="18" rx="2" fill="#ffd36a" stroke="#c9801f" stroke-width="2"/><path d="M 0 -46 Q 7 -38 0 -31 Q -7 -38 0 -46 Z" fill="#ff8f2e"/><path d="M -26 8 q 7 8 13 0 t 13 0 t 13 0 t 13 0" stroke="#fff0e0" stroke-width="4" fill="none"/>`,
};
// bolinhas de fumaça âmbar que se espalham (n partículas, semente fixa)
function puffs(T, t0, x, y, o = {}) {
  const age = (T - t0) / (o.life || 1.1);
  if (age < 0 || age > 1) return '';
  const r = rng(o.seed || 7), n = o.n || 16, spread = o.spread || 110;
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, sp = 0.35 + r() * 0.65, d = r() * 0.25, u = clamp((age - d) / (1 - d));
    if (u <= 0) continue;
    const e = E.out(u), px = x + Math.cos(a) * sp * spread * e + (o.dx || 0) * u, py = y + Math.sin(a) * sp * spread * 0.7 * e - (o.rise != null ? o.rise : 60) * u;
    s += `<circle cx="${f2(px)}" cy="${f2(py)}" r="${f2((5 + r() * 9) * (1 + u * 1.4))}" fill="${r() < 0.5 ? '#ffe2a0' : '#ffc14a'}" opacity="${f2(0.7 * (1 - u) * (1 - u))}"/>`;
  }
  if (age < 0.25) s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(20 + age * 220)}" fill="none" stroke="#ffe2a0" stroke-width="${f2(6 * (1 - age * 4))}" opacity="${f2(1 - age * 4)}"/>`;
  return s;
}
// voo da esfera de A para B em arco, com rastro; no fim vira fumaça (smoke) ou fica (stay)
function orbFlight(T, t0, dur, A, B, o = {}) {
  const u = (T - t0) / dur;
  if (u < 0) return '';
  const r0 = o.r || 30, pos = q => { const e = E.inOut(clamp(q)); return { x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e) + (o.arc != null ? o.arc : -140) * Math.sin(Math.PI * e) }; };
  let s = '';
  if (u <= 1) {
    for (let i = 7; i >= 1; i--) { const p = pos(u - i * 0.03); if (u - i * 0.03 < 0) continue; s += `<circle cx="${f2(p.x)}" cy="${f2(p.y)}" r="${f2(r0 * (1 - i * 0.09))}" fill="#ffc14a" opacity="${f2(0.38 * (1 - i / 8))}"/>`; }
    const p = pos(u), shrink = u > 0.82 ? 1 - 0.55 * E.inOut((u - 0.82) / 0.18) : 1;
    s += orb(p.x, p.y, r0, { t: T, k: shrink * (o.pop ? E.back(clamp(u * 6)) : 1), icon: o.icon });
  }
  if (!o.stay && u > 1) s += puffs(T, t0 + dur, B.x, B.y, o);
  else if (o.stay && u > 1) s += orb(B.x, B.y, r0 * 0.7, { t: T });
  return s;
}
// um ícone que se desfaz em partículas (aniversário apagado da memória)
function dissolve(T, t0, dur, x, y, s, icon, o = {}) {
  const u = (T - t0) / dur;
  if (u < 0) return '';
  let out = '';
  if (u < 1) out += `<g transform="translate(${f2(x)} ${f2(y - 30 * u)}) scale(${f2(s * (1 + 0.15 * u))})" opacity="${f2(1 - E.in(u))}">${icon}</g>`;
  const r = rng(o.seed || 21);
  for (let i = 0; i < 26; i++) {
    const d = 0.1 + r() * 0.6, v = clamp((u - d) / (1 - d + 0.0001));
    if (v <= 0 || v >= 1) continue;
    const px = x + (r() - 0.5) * 70 * s + Math.sin(i + v * 5) * 10, py = y + (r() - 0.5) * 60 * s - v * 160;
    out += `<circle cx="${f2(px)}" cy="${f2(py)}" r="${f2((3 + r() * 6) * (1 - v * 0.5))}" fill="${r() < 0.5 ? '#ffe2a0' : '#ffc14a'}" opacity="${f2(0.9 * (1 - v))}"/>`;
  }
  return out;
}

// ---------- HUD: título de gancho, contador MEMÓRIAS e título final ----------
const COUNT_DROPS = [24.9, 59.4, 60.54];                    // 3→2 ("contador caiu"), 2→1 ("um"), 1→0 ("zero")
const countAt = T => 3 - COUNT_DROPS.filter(d => T >= d).length;
function counterPill(T, ox, oy) {
  const n = countAt(T), last = COUNT_DROPS.filter(d => T >= d).pop();
  const dt = last != null ? T - last : 9, pop = dt < 0.5 ? E.back(clamp(dt / 0.35)) : 1;
  const big = dt >= 0 && dt < 0.9 ? 1 + 0.55 * Math.sin(clamp(dt / 0.9) * Math.PI) : 1;   // overshoot: cresce e volta
  const flash = dt >= 0 && dt < 0.6 ? 1 - dt / 0.6 : 0;
  const z = n === 0;
  return `<g transform="translate(${ox} ${oy}) scale(${f2(big)})">
   <rect x="-178" y="-46" width="356" height="92" rx="46" fill="#2a1608" opacity="0.62" stroke="${z ? '#ff6a3a' : AMB.core}" stroke-width="4"/>
   ${flash ? `<rect x="-178" y="-46" width="356" height="92" rx="46" fill="none" stroke="#fff3c4" stroke-width="10" opacity="${f2(flash)}"/>` : ''}
   <circle cx="-128" cy="0" r="17" fill="url(#e3orb)" stroke="#d9801f" stroke-width="2.5"/>
   <text x="-92" y="14" font-family="Fredoka" font-weight="700" font-size="40" fill="${AMB.lite}" stroke="#2a1608" stroke-width="7" paint-order="stroke" letter-spacing="1">MEMÓRIAS:</text>
   <text x="138" y="19" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="${f2(62 * pop)}" fill="${z ? '#ff8a5a' : AMB.core}" stroke="#2a1608" stroke-width="9" paint-order="stroke">${n}</text></g>`;
}
function titleText(lines, x, y, size, a, sc = 1) {
  return `<g transform="translate(${f2(x)} ${f2(y)}) scale(${f2(sc)})" opacity="${f2(a)}">${lines.map((l, i) => `<text y="${f2(i * size * 1.05)}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="${size}" fill="${AMB.lite}" stroke="#2a1608" stroke-width="${f2(size * 0.2)}" stroke-linejoin="round" paint-order="stroke" letter-spacing="1">${l}</text>`).join('')}</g>`;
}
function HUD(T) {
  let s = ORB_DEFS;
  // gancho: "RESTAM 3 MEMÓRIAS" no topo; a partir de 4.3 s encolhe e vira o contador (o texto nunca aparece junto com o contador)
  if (T < 5.3) {
    const q = E.inOut(inv(4.3, 5.2, T)), pop = E.back(clamp(T / 0.25));
    s += titleText(['RESTAM 3', 'MEMÓRIAS'], lerp(540, 700, q), lerp(300, 214, q), 104, 1 - q, (0.9 + 0.1 * pop) * lerp(1, 0.42, q));
    if (q > 0) s += `<g opacity="${f2(q)}">${counterPill(T, 700, 214)}</g>`;
    return s;
  }
  s += counterPill(T, 700, 214);
  if (T >= 78.3) s += titleText(['QUAL MEMÓRIA VOCÊ', 'NUNCA VENDERIA?'], 540, 330, 76, E.out(clamp((T - 78.3) / 0.35)), 0.85 + 0.15 * E.back(clamp((T - 78.3) / 0.35)));
  return s;
}

// ---------- avô deitado no leito do hospital (cabeça em head2() do motor, travesseiro e coberta por cima da cama da Cidade) ----------
CAST2.avo = Object.assign({}, CAST2.barnabe, { hat: undefined, cane: 0, stache: '#f6f3ec', hair: 'short', hairC: '#f2f0f4', top: '#cfe0f2', topD: '#a9c2de', topType: 'tee', seed: 55 });
function avoDeitado(T, o = {}) {
  const x = 100, y = 1148, s = o.s || 0.8, sleep = o.sleep != null ? o.sleep : 1, mouth = o.mouth || 0;
  const d = { x: 0, y: 0, face: 0, expr: o.expr || 'neutral', mouth, blink: sleep, lx: 0, ly: 0, t: T, headTilt: 0 };
  const P = CAST2.avo;
  const breath = Math.sin(T * 2.1) * 2.2;
  let g = `<ellipse cx="${x + 10}" cy="${y + 52}" rx="92" ry="30" fill="#ffffff" stroke="#c3cedc" stroke-width="2.5"/>`;      // travesseiro grande
  g += `<g transform="translate(${x} ${y + 330 * s}) scale(${s}) rotate(-5)">${head2(P, d, 0, 1, false)}</g>`;
  // ombros de camisola + coberta
  g += `<path d="M ${x + 70} ${y + 42} Q ${x + 120} ${y + 8 + breath} ${x + 210} ${y + 26} L ${x + 215} ${y + 86} L ${x + 70} ${y + 86} Z" fill="#cfe0f2" stroke="#a9c2de" stroke-width="2.5"/>`;
  g += `<path d="M ${x + 150} ${y + 78} Q ${x + 170} ${y + 34 + breath} ${x + 240} ${y + 38 + breath} L ${x + 350} ${y + 52} L ${x + 352} ${y + 128} L ${x + 150} ${y + 128} Z" fill="#f6f9fc" stroke="#c3cedc" stroke-width="2.5"/><rect x="${x + 150}" y="${y + 70}" width="200" height="14" fill="#e8907a" opacity=".9"/>`;
  return g;
}

// ---------- mercado: balcão do caixa com atendente (props sem contorno preto, como o resto do cenário) ----------
function caixaMercado(L, T, x0 = 640) {
  const K = CIDADE.kit, y = 1548;
  let s = '';
  // atendente atrás do balcão
  s += person('viz2', { x: x0 + 270, y: 1385, s: 0.86, t: T, face: -0.3, expr: 'neutral', armL: 14, armR: 14 });
  s += K.contact(L, x0 + 205, y + 4, 420, 34, 0.9);
  s += K.rect(L, x0 + 6, y - 270, 400, 270, '#c9794c', { rx: 10, shade: 'v', tex: 'Grain' });                      // corpo do balcão
  s += K.rect(L, x0 - 14, y - 290, 440, 36, '#f0d6b0', { rx: 10, shade: 'v' });                                     // tampo
  s += K.rect(L, x0 + 40, y - 214, 330, 22, '#ae5f38', { rx: 6, shade: false, edge: false });
  // esteira + caixa registradora (tela âmbar com luz própria)
  s += K.rect(L, x0 + 250, y - 392, 150, 108, '#3a4258', { rx: 12 }) + K.rect(L, x0 + 262, y - 380, 126, 52, '#1a1530', { raw: true, rx: 8, shade: false, edge: false }) + K.text(L, x0 + 325, y - 342, 'R$', 38, '#ffb347', { raw: true });
  s += K.rect(L, x0 + 262, y - 318, 126, 22, '#e6edf6', { rx: 5 });
  s += K.glow(L, x0 + 325, y - 360, 150, 80, 0.5);
  // placa suspensa CAIXA 2
  s += K.rect(L, x0 + 150, y - 760, 12, 300, '#aab6c8', { shade: 'h' }) + K.rect(L, x0 + 30, y - 760, 290, 74, '#e0735a', { rx: 14, shade: 'v' }) + K.text(L, x0 + 175, y - 708, 'CAIXA 2', 44, '#fff3d0');
  return s;
}

// ---------- celular com luz fria ----------
function phone(x, y, T, o = {}) {
  const sh = o.buzz ? Math.sin(T * 90) * 6 : 0, rot = o.buzz ? Math.sin(T * 70) * 4 : 0, k = o.k || 1;
  return `<g transform="translate(${f2(x + sh)} ${f2(y)}) rotate(${f2(rot)}) scale(${k})">
   <ellipse cx="0" cy="-30" rx="210" ry="170" fill="${COLD}" opacity="${o.glow != null ? o.glow : 0.35}"/>
   <rect x="-78" y="-150" width="156" height="300" rx="26" fill="#1a1f2e" stroke="#0e1220" stroke-width="5"/>
   <rect x="-66" y="-136" width="132" height="272" rx="16" fill="${COLD}"/>
   <rect x="-66" y="-136" width="132" height="272" rx="16" fill="#ffffff" opacity="${f2(0.35 + 0.25 * Math.sin(T * 18))}"/>
   <rect x="-44" y="-100" width="88" height="40" rx="10" fill="#5a86c8" opacity=".55"/><rect x="-44" y="-46" width="88" height="14" rx="7" fill="#5a86c8" opacity=".4"/>
   <text y="40" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="30" fill="#3a5a98">HOSPITAL</text>
   ${o.buzz ? [-1, 1].map(sg => `<path d="M ${sg * 100} -60 q ${sg * 24} 40 0 80 M ${sg * 128} -90 q ${sg * 34} 70 0 140" stroke="#ffe2a0" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>`).join('') : ''}</g>`;
}
// luz fria sobre o rosto (de baixo para cima), centrada em (x,y)
const coldLight = (x, y, r, a) => `<defs><radialGradient id="e3cold" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${COLD}" stop-opacity=".75"/><stop offset="1" stop-color="${COLD}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(r)}" ry="${f2(r * 0.8)}" fill="url(#e3cold)" opacity="${f2(a)}"/>`;
// receita/tela em âmbar (plano detalhe)
function receita(T, a) {
  const ln = (t0) => f2(clamp((T - t0) / 0.3));
  const glow = 0.8 + 0.2 * Math.sin(T * 5);
  return `<g opacity="${f2(a)}"><rect x="-1200" y="-800" width="4400" height="3600" fill="#101a38"/>
   <ellipse cx="540" cy="800" rx="760" ry="760" fill="url(#e3glow)" opacity="${f2(0.55 * glow)}"/>
   <g transform="translate(540 800) rotate(-3)"><rect x="-340" y="-400" width="680" height="800" rx="26" fill="#fff6e4" stroke="#c9a37a" stroke-width="6"/>
   <rect x="-340" y="-400" width="680" height="110" rx="26" fill="#f2b04a"/><rect x="-340" y="-330" width="680" height="40" fill="#f2b04a"/>
   <text y="-322" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="58" fill="#7a3b10">RECEITA URGENTE</text>
   ${[0, 1, 2].map(i => `<rect x="-270" y="${-230 + i * 56}" width="${[470, 380, 430][i]}" height="22" rx="11" fill="#e2cdb0"/>`).join('')}
   <rect x="-290" y="-30" width="580" height="330" rx="22" fill="#2a1608" stroke="#ffb347" stroke-width="5"/>
   <text y="40" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="52" fill="#ffd27a" opacity="${ln(44.82)}">PREÇO:</text>
   <text y="120" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="58" fill="#ffb347" opacity="${f2(glow * ln(45.8))}">TODAS AS</text>
   <text y="190" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="58" fill="#ffb347" opacity="${f2(glow * ln(46.5))}">MEMÓRIAS</text>
   <text y="260" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="58" fill="#ffb347" opacity="${f2(glow * ln(47.05))}">COM ELE</text></g></g>`;
}
