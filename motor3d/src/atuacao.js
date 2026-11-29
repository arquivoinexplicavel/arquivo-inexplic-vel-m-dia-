// Atuação do Polo guiada por shot (JSON): pose.tipo = "andar" | "heroi" | "reacao".
// Tudo é função pura do tempo local do shot (s, em segundos) — render determinístico.
// Retorna o mesmo formato de poloEstado(): posição no mundo, vista (side/front), opções do person(), e extras 3D.
const smooth = u => u * u * (3 - 2 * u);
const env = (t, a, b, r = 0.07) => clamp((t - a) / r) * clamp((b - t) / r);
const osc = (hz, t, ph = 0) => Math.sin(2 * Math.PI * hz * t + ph);

// gota de suor cartunesca (desenhada por cima do Polo, em coordenadas 2D da cabeça: centro (0,-320), r=84)
function gotaSuor(s, k) {
  const OL = '#1e1820';
  const drop = (x, y, sc, a) => `<g transform="translate(${f2(x)} ${f2(y)}) scale(${f2(sc)})" opacity="${f2(a)}"><path d="M 0 -26 C 14 -6 18 8 0 18 C -18 8 -14 -6 0 -26 Z" fill="#8fc4ff" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><path d="M -6 -2 q -2 8 4 12" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/></g>`;
  // gota grande escorrendo na têmpora direita + respingos
  const y = -362 + 70 * smooth(clamp(s / 0.9)), grow = 0.8 + 0.4 * clamp(s / 0.9);
  let g = drop(96, y, grow * k, clamp(1.4 - (s % 0.9) * 0.3));
  const y2 = -380 + 60 * smooth(clamp(((s + 0.45) % 0.9) / 0.9));
  g += drop(-100, y2, 0.55 * k, 0.9);
  g += `<path d="M 118 -330 l 14 -8 M 120 -310 l 18 0 M 118 -290 l 14 8" stroke="${OL}" stroke-width="5" stroke-linecap="round" opacity="${f2(0.5 + 0.5 * Math.sin(s * 14))}"/>`;
  return g;
}

export function poseShot(shot, tGlobal) {
  const s = tGlobal - shot.t0, dur = shot.t1 - shot.t0, u = clamp(s / dur);
  const P = shot.pose, F = shot.face || {};
  const st = { x: P.x ?? P.x0 ?? 0, z: P.z ?? -3.1, view: 'front', yaw: 0, hop: 0, roll: 0, sx: 1, sy: 1, lean: 0, d: null, extra: '', macro: !!P.macro };

  if (P.tipo === 'andar') {
    // anda em linha reta a velocidade constante; fase do passo presa à distância (pé não escorrega)
    const x = lerp(P.x0, P.x1, u), dist = Math.abs(x - P.x0), passo = P.passo || 0.8;
    const fase = (P.fase0 || 0) + 2 * Math.PI * dist / passo;
    st.x = x; st.view = 'side';
    st.d = { side: true, face: 1, walk: fase, t: tGlobal, expr: F.expr || 'neutral', mouth: 0, ly: F.olhar ? F.olhar[1] : -0.1, lx: F.olhar ? F.olhar[0] : 0,
      tilt: P.inclina ?? 4, headTilt: 3.6 * Math.sin(fase + 0.9), squash: 0.018 * Math.sin(2 * fase) };
    st.roll = 1.6 * Math.sin(fase) * Math.PI / 180; st.yaw = 0.07 * Math.sin(fase); st.hop = 0.012 * Math.abs(Math.sin(fase));
    return st;
  }

  if (P.tipo === 'heroi') {
    // parado sob o poste, de frente: inclina o tronco para a câmera (pitch 3D do card + tilt 2D), gesticula, fala, pisca
    const lean = (P.leanMax ?? 16) * smooth(clamp((s - 0.1) / 0.4)) + 3 * osc(1.1, s);          // "inclina o tronco" rápido e segura
    st.lean = lean * Math.PI / 180;
    st.sy = 1 + 0.045 * env(s, 0.05, 0.5, 0.2); st.sx = 1 - 0.025 * env(s, 0.05, 0.5, 0.2);
    const fala = env(s, 0.15, 0.95, 0.05) + env(s, 1.08, 1.9, 0.05);
    const sil = Math.abs(Math.sin(s * 11.3 + 0.8 * Math.sin(s * 3.1))) * (0.55 + 0.45 * Math.pow(Math.sin(s * 2.7 + 1), 2));
    const gest = env(s, 0.1, 2.0, 0.2);
    const armR = kf(s, [[0, 40], [0.22, 64], [0.5, 150], [0.8, 142], [1.05, 108], [1.4, 126], [1.7, 98], [2.0, 112]]) + 11 * osc(2.1, s) * gest;
    const bendR = kf(s, [[0, 20], [0.5, 12], [1.05, 40], [1.7, 34]]) + 12 * osc(2.1, s, 1.2) * gest;
    const armL = kf(s, [[0, 14], [0.5, 56], [1.2, 40], [1.8, 70], [2.0, 64]]) + 7 * osc(1.4, s, 0.6) * gest;
    const bendL = 22 + 12 * osc(1.4, s, 2) * gest;
    const aponta = s > 0.45 && s < 1.0;
    const blink = [[0.78, 0.92], [1.5, 1.64]].reduce((m, [a, b]) => Math.max(m, s > a && s < b ? Math.sin((s - a) / (b - a) * Math.PI) : 0), 0);
    st.d = { face: 0.1 * osc(0.6, s), lx: F.olhar ? F.olhar[0] : 0.2 * osc(0.4, s), ly: F.olhar ? F.olhar[1] : -0.05, t: tGlobal, expr: F.expr || 'happy',
      mouth: clamp(fala * (0.15 + 0.95 * sil)), blink, headTilt: 2.4 * osc(0.8, s) - 4 * env(s, 0.45, 0.8, 0.15) + 3,
      armL, bendL, armR, bendR, handR: aponta ? 'point' : 'open', handL: 'open', tilt: 6 * smooth(clamp(s / 0.45)) + 1.5 * osc(1.9, s), squash: 0.012 * osc(2.1, s) * gest };
    st.roll = 0.5 * Math.PI / 180 * osc(0.7, s);
    return st;
  }

  if (P.tipo === 'reacao') {
    // macro no rosto: olhos arregalados, sobrancelhas no alto, boca em "o" tremendo, gota de suor, tremor de susto
    const tremor = Math.exp(-s * 1.2) * 1.0 + 0.25;                       // choque inicial que vai assentando
    const jit = Math.sin(s * 47) * 0.6 + Math.sin(s * 31 + 1) * 0.4;
    st.sy = 1 + 0.05 * env(s, 0.0, 0.35, 0.1); st.sx = 1 - 0.03 * env(s, 0.0, 0.35, 0.1);
    st.hop = 0.015 * jit * tremor;
    st.d = { face: 0.05 * jit * tremor, lx: 0.7 * Math.sign(Math.sin(s * 9)) * (Math.abs(Math.sin(s * 9)) > 0.2 ? 1 : 0.2), ly: -0.15,
      t: 1.0 + 0.8 * Math.sin(s * 3),      // t fora das janelas do piscar automático do person(): olhos ficam arregalados
      expr: F.expr || 'surprised', mouth: 0.55 + 0.35 * Math.abs(Math.sin(s * 13)), blink: 0,
      headTilt: 3.2 * jit * tremor + 2.5 * smooth(clamp(s / 1.4)), armL: 8, armR: 8, tilt: 1.2 * jit * tremor };
    st.roll = 0.6 * Math.PI / 180 * jit * tremor;
    if (F.suor) st.extra = gotaSuor(s, 1.15);
    return st;
  }
  throw new Error('pose desconhecida: ' + P.tipo);
}
