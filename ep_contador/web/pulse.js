// O CONTADOR DO EU TE AMO — número no pulso, braço de close, elenco do episódio e HUD.
// Tudo é função pura do tempo. Sem verde em nenhum objeto (chroma key).
const GOLD = '#ffd45a', CYAN = '#7fe9ff';

// ---------- agenda dos contadores (segundos da narração) ----------
const PULSE_POLO = [[0, 3], [26.85, 2], [34.45, 1], [85.1, 0]];    // 3 → 2 "caiu pra dois" · 2 → 1 "caiu pra um" · 1 → 0 no abraço
const PULSE_CLARA = [[0, 3], [70.55, 2], [73.45, 1], [77.2, 0]];   // os três "eu te amo" que ela contou
function numState(sch, T) {
  let i = 0; for (let k = 0; k < sch.length; k++) if (T >= sch[k][0]) i = k;
  return { n: sch[i][1], from: i > 0 ? sch[i - 1][1] : sch[0][1], tt: i > 0 ? T - sch[i][0] : -1 };
}

// ---------- numeral luminoso (origem no centro, ~72 unidades de altura em k=1) ----------
function glowNum(n, o = {}) {
  const k = o.k || 1, g = o.glow == null ? 1 : o.glow, dim = o.dim || 0, pop = o.pop == null ? 1 : o.pop;
  const txt = (ex) => `<text text-anchor="middle" y="36" font-family="Fredoka" font-weight="700" font-size="100" ${ex}>${n}</text>`;
  let s = `<g transform="scale(${f2(k * pop)})">`;
  if (dim < 0.5) {
    const a = g * (1 - dim), br = 0.88 + 0.12 * Math.sin((o.t || 0) * 4.2);
    s += `<circle r="92" fill="${CYAN}" opacity="${f2(0.12 * a * br)}"/><circle r="64" fill="#ffe9a0" opacity="${f2(0.2 * a * br)}"/>`;
    s += txt(`fill="none" stroke="${CYAN}" stroke-width="34" stroke-linejoin="round" opacity="${f2(0.2 * a)}"`);
    s += txt(`fill="none" stroke="#ffe08a" stroke-width="18" stroke-linejoin="round" opacity="${f2(0.5 * a)}"`);
    s += txt(`fill="#fff7d0" stroke="#ffb830" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`);
  } else {
    s += txt(`fill="#8c8f9c" stroke="#555866" stroke-width="5" stroke-linejoin="round" paint-order="stroke" opacity="0.8"`);
  }
  return s + '</g>';
}
// troca de número: o antigo cai e some, o novo estoura com anel de luz
function numSwap(st, o = {}) {
  if (st.tt < 0) return glowNum(st.n, o);
  const tt = st.tt; let s = '';
  if (tt < 0.5) { const q = clamp(tt / 0.4); s += `<g transform="translate(0 ${f2(60 * E.in(q))}) rotate(${f2(14 * q)})" opacity="${f2(1 - q)}">${glowNum(st.from, o)}</g>`; }
  const p = clamp((tt - 0.1) / 0.45);
  s += `<g opacity="${f2(clamp(p * 2.2))}">${glowNum(st.n, Object.assign({}, o, { pop: 0.45 + 0.55 * E.back(p) }))}</g>`;
  const rg = clamp(tt / 0.8);
  if (rg < 1) s += `<circle r="${f2(56 + 150 * E.out(rg))}" fill="none" stroke="${CYAN}" stroke-width="${f2(12 * (1 - rg) + 1)}" opacity="${f2(0.85 * (1 - rg))}" transform="scale(${o.k || 1})"/>`;
  return s;
}
// número que "marca" o pulso numa mão (usar em holdL/holdR do person). side = -1 (esquerda) ou 1 (direita) da tela
const wristTag = (st, o = {}) => `<g transform="translate(${o.dx != null ? o.dx : -46} ${o.dy != null ? o.dy : 22}) scale(${o.k || 0.5})">${numSwap(st, Object.assign({}, o, { k: 1 }))}</g>`;

// ---------- braço de close (punho em pé, luva em cima, manga embaixo) — origem = centro do pulso ----------
// o.num = svg do número · o.pull 0..1 = manga puxada por cima do número · o.hand 'fist' | 'open'
const SLV = {   // cor da manga/pele por cena (close do pulso)
  red:  { sleeve: '#d8584a', sleeveD: '#b03c32', skin: '#f4c4a1' },   // Polo aos 17
  blue: { sleeve: '#6a9ad0', sleeveD: '#4c7ab0', skin: '#f4c4a1' },   // Polo no café (22)
  pink: { sleeve: '#e88aa0', sleeveD: '#c4647e', skin: '#dba67c' },   // pulsos da Clara
};
function wristArm(o = {}) {
  const pull = clamp(o.pull || 0), cuffY = lerp(86, -58, E.inOut(pull)), skin = o.skin || '#f4c4a1', skinD = shade(skin, 0.2), sl = o.sleeve || '#ffc928', slD = o.sleeveD || '#e0a514';
  let s = '';
  s += `<rect x="-64" y="-80" width="128" height="190" rx="34" fill="${skin}" stroke="${OL}" stroke-width="8"/><rect x="-64" y="-80" width="128" height="190" rx="34" fill="url(#pSkin)"/>`;
  s += `<path d="M 34 -68 q 12 70 0 160" stroke="${skinD}" stroke-width="16" opacity="0.45" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M -44 -66 q 4 60 0 140" stroke="#fff" stroke-width="10" opacity="0.22" fill="none" stroke-linecap="round"/>`;
  if (o.num) s += `<g transform="translate(0 6) scale(${o.nk || 1.05})">${o.num}</g>`;
  // mão (cor de pele): punho fechado ou aberta, sobre o pulso
  s += `<g transform="translate(0 -52)">`;
  if (o.hand === 'open') {
    for (const [a_, l] of [[-24, 128], [-8, 146], [8, 140], [24, 118]]) s += `<g transform="translate(0 -26) rotate(${a_})"><rect x="-17" y="${-l}" width="34" height="${l}" rx="17" fill="${skin}" stroke="${OL}" stroke-width="7"/><path d="M -6 ${-l + 22} v 34" stroke="${skinD}" stroke-width="4" opacity="0.5" stroke-linecap="round"/></g>`;
    s += `<g transform="translate(66 -30) rotate(52)"><rect x="-14" y="-82" width="30" height="86" rx="15" fill="${skin}" stroke="${OL}" stroke-width="7"/></g>`;
    s += `<ellipse cx="0" cy="-46" rx="74" ry="58" fill="${skin}" stroke="${OL}" stroke-width="8"/>`;
  } else {
    s += `<path d="M -84 -22 C -108 -112 -96 -196 -40 -222 C 10 -240 72 -216 90 -160 C 104 -108 96 -58 90 -22 Z" fill="${skin}" stroke="${OL}" stroke-width="9"/>`;
    s += `<path d="M -34 -214 q 4 50 -2 100 M 6 -222 q 6 56 0 108 M 44 -206 q 6 48 0 96" stroke="${skinD}" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.8"/>`;
    s += `<path d="M 80 -78 Q 150 -96 140 -146 Q 126 -170 96 -130" fill="${skin}" stroke="${OL}" stroke-width="9" stroke-linejoin="round"/>`;
  }
  s += `<ellipse cx="-40" cy="-170" rx="18" ry="30" fill="#fff" opacity="0.2" transform="rotate(-12 -40 -170)"/></g>`;
  // manga (por cima — cobre o número quando puxada)
  s += `<path d="M -84 ${f2(cuffY + 26)} L -112 760 L 112 760 L 84 ${f2(cuffY + 26)} Z" fill="${sl}" stroke="${OL}" stroke-width="9" stroke-linejoin="round"/>`;
  s += `<path d="M 30 ${f2(cuffY + 40)} Q 52 400 40 760 L 112 760 L 84 ${f2(cuffY + 26)} Z" fill="${slD}" opacity="0.5"/><path d="M -62 ${f2(cuffY + 60)} Q -80 400 -92 760" stroke="#fff" stroke-width="12" opacity="0.2" fill="none" stroke-linecap="round"/>`;
  s += `<rect x="-92" y="${f2(cuffY - 12)}" width="184" height="62" rx="20" fill="${slD}" stroke="${OL}" stroke-width="8"/>`;
  for (let i = -3; i <= 3; i++) s += `<path d="M ${i * 24} ${f2(cuffY - 4)} v 46" stroke="${shade(slD, 0.28)}" stroke-width="3.5" opacity="0.6" stroke-linecap="round"/>`;
  return s;
}

// fundo desfocado de close (bokeh) — cores por clima
function bokehBG(T, a, b, seed = 3, c = '#ffd890') {
  const r = rng(seed); let s = `<defs><linearGradient id="bk${seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="-800" y="-800" width="3600" height="3200" fill="url(#bk${seed})"/>`;
  for (let i = 0; i < 26; i++) { const x = 560 + r() * 800 + Math.sin(T * 0.4 + i) * 6, y = 160 + r() * 1100, rr = 30 + r() * 70; s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(rr)}" fill="${c}" opacity="${f2(0.05 + r() * 0.12)}"/>`; }
  return s;
}

// ---------- elenco do episódio (sem verde) ----------
CAST2.polo17 = Object.assign({}, CAST2.polo, { top: '#d8584a', topD: '#b03c32', topType: 'tee', seed: 21 });                 // 17 anos: camiseta vermelha, sem chapéu
CAST2.polo22 = Object.assign({}, CAST2.polo, { top: '#6a9ad0', topD: '#4c7ab0', topType: 'shirt', tie: null, seed: 22 });     // 22 anos: camisa azul, sem chapéu
CAST2.polo17.hands = CAST2.polo.hands; CAST2.polo22.hands = CAST2.polo.hands;
CAST2.clara = { skin: '#dba67c', top: '#e88aa0', topD: '#c4647e', topType: 'sweater', bottom: '#5a5a8a', shoes: '#8a5a3a', hair: 'long', hairC: '#4a2a1c', blush: 1, ear: '#f2c230', scale: 0.96, w: 1.04, seed: 31 };
CAST2.amigo = { skin: '#c98b5e', top: '#d0704a', topD: '#a8502e', topType: 'tee', pattern: 'pStripeH', bottom: '#3a3a4a', shoes: '#f4f1ea', hair: 'short', hairC: '#1d1a22', stache: null, w: 1.12, seed: 32 };
CAST2.cidadao = { skin: '#e0ac79', top: '#8a6aa8', topD: '#684c88', topType: 'shirt', bottom: '#3a3a4a', shoes: '#2a2228', hair: 'short', hairC: '#3a2018', glasses: '#4a4458', w: 1.1, seed: 33 };

// ---------- ícones ----------
const heartIcon = (k = 1, col = '#ff6a8a') => `<g transform="scale(${k})"><path d="M 0 22 C -44 -6 -30 -48 0 -26 C 30 -48 44 -6 0 22 Z" fill="${col}" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="-14" cy="-16" rx="7" ry="4" fill="#fff" opacity="0.55" transform="rotate(-30 -14 -16)"/></g>`;
// balão de fala com coração (o "eu te amo" saindo da boca). origem = ponta do rabinho
function loveBubble(age, k = 1, flip = 1) {
  if (age < 0 || age > 2.0) return '';
  const pop = E.back(clamp(age / 0.2)), out = 1 - E.in(clamp((age - 1.6) / 0.4)), fl = Math.sin(age * 7) * 3;
  return `<g transform="translate(0 ${f2(fl)}) scale(${f2(k * pop * flip)} ${f2(k * pop)})" opacity="${f2(out)}"><path d="M -70 -150 Q -70 -190 -30 -190 L 40 -190 Q 80 -190 80 -150 Q 80 -112 40 -112 L 8 -112 L -6 -86 L -14 -112 L -30 -112 Q -70 -112 -70 -150 Z" fill="#fff" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/><g transform="translate(6 -150) scale(0.95)">${heartIcon(1)}</g></g>`;
}
// balão "voz travada": pontos e um corte
function mutedBubble(T, k = 1) {
  const b = Math.sin(T * 5) * 3;
  return `<g transform="translate(0 ${f2(b)}) scale(${k})"><path d="M -74 -150 Q -74 -190 -34 -190 L 44 -190 Q 84 -190 84 -150 Q 84 -112 44 -112 L 10 -112 L -8 -86 L -16 -112 L -34 -112 Q -74 -112 -74 -150 Z" fill="#fff" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/><circle cx="-34" cy="-150" r="9" fill="${OL}" opacity="0.7"/><circle cx="4" cy="-150" r="9" fill="${OL}" opacity="0.7"/><circle cx="42" cy="-150" r="9" fill="${OL}" opacity="0.7"/><path d="M -80 -196 L 90 -106" stroke="#c8443c" stroke-width="10" stroke-linecap="round"/></g>`;
}
// partículas de luz subindo (poeira de luz do abajur / vaga-lumes dourados)
function motes(T, x0, y0, w, h, n = 22, seed = 4, c = '#ffe7a0') {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) { const sp = 6 + r() * 10, ph = r() * 100, x = x0 + r() * w + Math.sin(T * 0.7 + ph) * 14, y = y0 + h - (((T * sp + ph * 20) % h)), a = Math.sin(Math.PI * clamp((y0 + h - y) / h)); s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(1.6 + r() * 3.2)}" fill="${c}" opacity="${f2(0.5 * a)}"/>`; }
  return s;
}

// ---------- HUD: o contador do Polo no canto (nunca sobre rostos) ----------
function HUD(T) {
  const st = numState(PULSE_POLO, T);
  return `<g transform="translate(960 214)"><circle r="56" fill="#1e1820" opacity="0.55"/><circle r="56" fill="none" stroke="${GOLD}" stroke-width="5" opacity="0.9"/><circle r="63" fill="none" stroke="${CYAN}" stroke-width="2.5" opacity="0.5"/>
   <g transform="translate(0 -2) scale(0.78)">${numSwap(st, { t: T, k: 1 })}</g>
   <text y="86" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="24" fill="#fff" stroke="#211c26" stroke-width="7" paint-order="stroke" letter-spacing="2">PULSO</text></g>`;
}
