// Elenco da série "O Aluguel do Seu Agenor" (motor3d/, Ep. 1 da série em diante): Seu Agenor + figurantes encolhidos de frio.
// Registrado AQUI (CAST2 é global do characters2.js): padrao/ continua intacto. ZERO verde em qualquer cor.
//   shot.agenor     = { x, z, expr, olhar:[lx,ly], braco, cotovelo, lean, rosna, cadeado:{ balanco } }
//   shot.figurantes = [ { cast:'gelo0'..'gelo7', x, z, d:{...opções do person()}, tremor } ]   (cliente do café, etc.)
//   shot.fila       = { x, z0, z1, n, seed, vista:'lado'|'costas'|'frente', face, tremor, tamanho }  (fila de gente com frio no metrô)
const smooth = u => u * u * (3 - 2 * u);
const osc = (hz, t, ph = 0) => Math.sin(2 * Math.PI * hz * t + ph);
const kfAg = (s, ks) => { if (s <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (s <= ks[i][0]) { const u = (s - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]), e = u * u * (3 - 2 * u); return ks[i - 1][1] + (ks[i][1] - ks[i - 1][1]) * e; } return ks[ks.length - 1][1]; };
const K = 1.75 / 462;                                              // M_POR_UNID do polo3d.js (unidade 2D → metros)

export function registrarElenco() {
  // Seu Agenor: homem mais velho, calvo no topo com cabelo grisalho nas laterais (hair:'sides'), camisa social amassada cinza-azulada, calça marrom, sapato escuro.
  // O bigode fino e as sobrancelhas grossas franzidas são desenhados por agenorExtra() (o bigode padrão do person() é um "morsa" largo).
  CAST2.agenor = { skin: '#d6a07c', top: '#b6bcc8', topD: '#8a93a6', topType: 'shirt', bottom: '#5c4a40', shoes: '#2a2020', hair: 'sides', w: 1.16, seed: 31 };
  // 8 figurantes de casaco/capuz (frio): tons quentes e azuis/roxos, NENHUM amarelo (o Polo é o único de moletom amarelo) e nenhum verde.
  const COATS = [['#c8443c', '#a23028'], ['#6a4a9a', '#4e3478'], ['#e0872e', '#b86a1c'], ['#3a5aa0', '#2a4280'], ['#b8506a', '#923a50'], ['#8a5a3a', '#6a4228'], ['#d8c8b0', '#b8a68c'], ['#4a4458', '#322e40']];
  const PELES = ['#f1c08f', '#c98b5e', '#8d5a34', '#e0ac79', '#d9a27a', '#f5d0b0'];
  COATS.forEach(([top, topD], i) => {
    CAST2['gelo' + i] = { skin: PELES[(i * 5 + 1) % 6], top, topD, topType: 'hoodie', bottom: ['#3a3a4a', '#4a4258', '#5a4a3a', '#2c3a58'][i % 4], shoes: '#2a2228',
      hair: ['short', 'cloud', 'cap', 'short', 'long', 'cloud', 'short', 'cap'][i], hairC: ['#1d1a22', '#3a2018', '#1d1a22', '#6a3a24', '#2a1a14', '#8a5a2a', '#1d1a22', '#3a2018'][i],
      blush: 1, w: 1 + ((i * 3) % 5) * 0.035, seed: 40 + i, scale: 0.9 + ((i * 7) % 5) * 0.035, bow: i === 4 ? '#e86a8a' : undefined };
  });
}

// posição da mão (em metros, no espaço local do card: origem no pé, y para cima) a partir dos ângulos do person() — mesma conta do limb2()
export function maoPos(d, lado = 1, w = 1) {
  const a = (lado > 0 ? d.armR : d.armL) ?? 8, b = (lado > 0 ? d.bendR : d.bendL) ?? 12, A = a * Math.PI / 180, B = (a + b) * Math.PI / 180;
  const sx = lado * 46 * w, sy = -228, ex = sx + lado * Math.sin(A) * 58, ey = sy + Math.cos(A) * 58, hx = ex + lado * Math.sin(B) * 52, hy = ey + Math.cos(B) * 52;
  return [hx * K, -hy * K];
}

// Seu Agenor: de frente, carrancudo, braço direito erguido segurando o cadeado novo (o cadeado 3D é adereço: props.js), esquerdo fechado ao lado do corpo.
export function agenorEstado(shot, t) {
  const P = shot.agenor, s = t - shot.t0, ap = P.aparece === undefined ? 1 : smooth(clamp((s - P.aparece) / 0.25));
  const lean = (P.lean ?? 6) * smooth(clamp(s / 0.5)) + 1.5 * osc(0.9, s);
  const bal = osc(P.balancoHz ?? 1.5, s) * (P.balanco ?? 1);                                          // −1..1: o cadeado balança junto com o braço
  const d = { face: P.face ?? 0.1 * osc(0.5, s), lx: P.olhar ? P.olhar[0] : 0.2 * osc(0.3, s), ly: P.olhar ? P.olhar[1] : 0.05, t, expr: P.expr || 'angry', mouth: P.rosna ? 0.12 * Math.abs(osc(4, s)) : 0, blink: 0, hat: 'none',
    armR: (P.braco ?? 84) + 7 * bal, bendR: (P.cotovelo ?? 64) + 10 * osc(P.balancoHz ?? 1.5, s, 1.1) * (P.balanco ?? 1), handR: 'fist', armL: P.armL ?? 12, bendL: P.bendL ?? 22, handL: 'fist',
    headTilt: (P.inclina ?? -3) + 2.2 * osc(0.45, s), tilt: 1.6 * osc(0.6, s) + (P.tilt ?? 2), squash: 0.01 * osc(1.1, s) };
  const st = { x: P.x, z: P.z, view: 'front', yaw: 0, hop: P.hop ?? 0, roll: 0.4 * Math.PI / 180 * osc(0.7, s), sx: 1, sy: 1 + 0.007 * osc(0.5, s), lean: lean * Math.PI / 180, extra: '', macro: false, d, visivel: ap > 0 };
  st.sx = st.sy = 1;                                                                                  // aparece: sem escala (o corte seco do shot já é a "entrada")
  // "O Corre do Polo" Ep. 2 (opt-in; sem estes campos nada muda): P.d = opções do person() por cima (sit, expr, braços…); P.kf = { chave: [[s,v],…] };
  // P.x1/P.z1 = caminha até lá (passo preso à distância, pé não escorrega); P.costas = vista de costas (sem bigode/sobrancelha desenhados por cima).
  if (P.d) Object.assign(d, P.d);
  if (P.kf) for (const k in P.kf) d[k] = kfAg(s, P.kf[k]);
  if (P.x1 !== undefined || P.z1 !== undefined) {
    const dur = (P.anda ?? (shot.t1 - shot.t0)), e = smooth(clamp((s - (P.andaEm ?? 0)) / dur)), x1 = P.x1 ?? P.x, z1 = P.z1 ?? P.z;
    st.x = P.x + (x1 - P.x) * e; st.z = P.z + (z1 - P.z) * e;
    const dist = Math.hypot(st.x - P.x, st.z - P.z), fase = 2 * Math.PI * dist / (P.passo ?? 1.1);
    if (e > 0 && e < 1) { d.walk = fase; d.armL = 18 + 16 * Math.sin(fase); st.hop = 0.012 * Math.abs(Math.sin(fase)); st.roll = 1.2 * Math.PI / 180 * Math.sin(fase); }
  }
  if (P.costas) { d.back = true; d.face = 0; }
  st.extra = P.costas ? '' : agenorExtra(d, t);
  st.mao = maoPos(d, 1, 1.16);
  st.bal = bal;
  return st;
}

// overlay SVG do Agenor em coordenadas do card: bigode fino, sobrancelhas grossas e franzidas, rugas da camisa amassada (mesma transformação de cabeça/tronco do person())
export function agenorExtra(d, t) {
  const H2 = -320, fx = (d.face || 0) * 24, mx = fx * 0.9, my = H2 + 52, breath = Math.sin(t * 2.3 + 31) * 2.2, cx0 = 30, OL = '#1e1820';
  const brow = (k) => {                                                                               // franzida: ponta de dentro desce, de fora sobe
    const x = fx + k * cx0, y = H2 - 8 - 30 + 3;
    return `<path d="M ${(x + k * 22).toFixed(1)} ${y - 8} Q ${(x + k * 4).toFixed(1)} ${y - 2} ${(x - k * 18).toFixed(1)} ${y + 13}" stroke="${OL}" stroke-width="20" fill="none" stroke-linecap="round"/>` +
      `<path d="M ${(x + k * 22).toFixed(1)} ${y - 8} Q ${(x + k * 4).toFixed(1)} ${y - 2} ${(x - k * 18).toFixed(1)} ${y + 13}" stroke="#7a7684" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  };
  const bigode = `<path d="M ${mx - 32} ${my - 6} Q ${mx - 15} ${my - 20} ${mx} ${my - 10} Q ${mx + 15} ${my - 20} ${mx + 32} ${my - 6}" stroke="${OL}" stroke-width="11" fill="none" stroke-linecap="round"/>` +
    `<path d="M ${mx - 32} ${my - 6} Q ${mx - 15} ${my - 20} ${mx} ${my - 10} Q ${mx + 15} ${my - 20} ${mx + 32} ${my - 6}" stroke="#8c8996" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const rugas = [[-52, -226, -30, -214], [30, -228, 52, -212], [-40, -176, -8, -170], [10, -150, 44, -158], [-48, -130, -20, -126], [-4, -214, 10, -190]]
    .map(([a, b, c, e]) => `<path d="M ${a} ${b} Q ${(a + c) / 2} ${(b + e) / 2 + 7} ${c} ${e}" stroke="#7d8698" stroke-width="4.5" fill="none" stroke-linecap="round" opacity="0.75"/>`).join('');
  return `<g transform="rotate(${(d.tilt || 0).toFixed(2)} 0 -100)">${rugas}<g transform="translate(0 ${breath.toFixed(2)}) rotate(${(d.headTilt || 0).toFixed(2)} 0 ${H2 + 70})">${brow(-1)}${brow(1)}${bigode}</g></g>`;
}

// ------------------------------------------------------------------------------------------------ figurantes
// Expande shot.fila e shot.figurantes numa lista de cards {key, cast, d, st}. d = opções do person(); st = estado de colocar() (x, z, hop, roll, lean...).
export function listaFigurantes(shot, t) {
  const out = [], s = t - shot.t0;
  for (const f of shot.figurantes || []) out.push(cartaoFigurante(f, s, t));
  const F = shot.fila;
  if (F) {
    const R = rng(F.seed ?? 7), vista = F.vista || 'lado';
    for (let i = 0; i < F.n; i++) {
      const u = F.n === 1 ? 0 : i / (F.n - 1), jx = (R() - 0.5) * (F.jitterX ?? 0.35), jz = (R() - 0.5) * 0.25;
      const base = { cast: 'gelo' + ((i * 3 + (F.seed ?? 7)) % 8), x: F.x + jx, z: lerp(F.z0, F.z1, u) + jz, tremor: F.tremor ?? 1, fase: R() * 6.28, tamanho: F.tamanho };
      const abraca = { armL: 46, bendL: 128, armR: 46, bendR: 128, handL: 'fist', handR: 'fist', expr: i % 3 === 0 ? 'sad' : 'neutral', tilt: 5 + 2 * R(), headTilt: -5 + 3 * R() };
      let d;
      if (vista === 'lado') d = Object.assign({ side: true, face: F.face ?? -1, walk: null, tilt: 7 + 3 * R(), headTilt: -4, ly: 0.2 }, { expr: 'neutral', armL: 40, armR: 40 });
      else if (vista === 'costas') d = Object.assign({ back: true, face: 0 }, abraca);
      else d = Object.assign({ face: 0 }, abraca);
      out.push(cartaoFigurante(Object.assign(base, { d }), s, t));
    }
  }
  return out;
}
function cartaoFigurante(f, s, t) {
  const tr = f.tremor ?? 0, ph = f.fase ?? 0, shiv = tr * (0.7 + 0.3 * osc(0.9, s, ph));
  const d = Object.assign({ t: 0, blink: 0, mouth: 0, lx: 0, ly: 0 }, f.d || {});               // t fixo: textura desenhada UMA vez (piscar automático congelado); o tremor vem do card (3D)
  const k = JSON.stringify([f.cast, d]);
  return { key: k, cast: f.cast, d, sx: f.tamanho ?? 1,
    st: { x: f.x, z: f.z, view: 'front', yaw: 0, hop: 0.006 * Math.abs(osc(7.3, s, ph)) * tr, roll: (1.6 * osc(8.1, s, ph) + 0.6 * osc(3.3, s, ph + 1)) * shiv * Math.PI / 180, sx: 1, sy: 1 + 0.01 * osc(5.7, s, ph) * tr, lean: 0, macro: false } };
}
