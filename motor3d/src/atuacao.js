// Atuação do Polo guiada por shot (JSON): pose.tipo = "andar" | "heroi" | "reacao".
// Tudo é função pura do tempo local do shot (s, em segundos) — render determinístico.
// Retorna o mesmo formato de poloEstado(): posição no mundo, vista (side/front), opções do person(), e extras 3D.
import { easeInOutCubic, aplicarFluidez, idleOrganico } from './fluidez.js';
// Motor Cinema v2: com "cinema.fluidez" no JSON do episódio, smoothstep vira easeInOutCubic (gestos/braços/tronco/start-stop de caminhada) e
// poseShot() passa por aplicarFluidez() (idle orgânico, squash & stretch, piscar assíncrono). Desligado = comportamento antigo, quadro a quadro igual.
const smoothLeg = u => u * u * (3 - 2 * u);
let smooth = smoothLeg, CINEMA = false;
export function modoCinema(on) { CINEMA = !!on; smooth = on ? easeInOutCubic : smoothLeg; }
const env = (t, a, b, r = 0.07) => clamp((t - a) / r) * clamp((b - t) / r);
const osc = (hz, t, ph = 0) => Math.sin(2 * Math.PI * hz * t + ph);
// Boca na narração: ctx.fala = [[t0,t1],...] (trechos em que a voz do usuário está falando, medidos do próprio áudio).
// voz(ctx,t) = 0..1 com rampa curta; sil(t) = abre/fecha tipo sílaba. Sem ctx.fala, cada pose usa as janelas fixas do protótipo.
const voz = (ctx, t) => ctx && ctx.fala ? ctx.fala.reduce((m, [a, b]) => Math.max(m, env(t, a, b, 0.05)), 0) : null;
const sil = (t) => Math.abs(Math.sin(t * 11.3 + 0.8 * Math.sin(t * 3.1))) * (0.55 + 0.45 * Math.pow(Math.sin(t * 2.7 + 1), 2));
const boca = (ctx, t, modo, padrao) => { const v = voz(ctx, t); if (modo === 'fechada') return 0; return v === null ? padrao : clamp(v * (0.3 + 0.7 * sil(t))); };

// luva preta com polegar por cima da BOCA (opt-in: face.maoBoca): entra pela direita em ~0,4 s e fica tapando a boca ("sua boca simplesmente trava").
// O person() desenha a mão atrás da cabeça (a mão real fica ao lado da bochecha); esta sobreposição fecha o gesto. Coordenadas da cabeça: centro (0,-320), boca ≈ (0,-290).
function maoBoca(s) {
  const OL = '#0b080e', e = smooth(clamp(s / 0.4)), dx = 70 * (1 - e), a = clamp(s / 0.12), tr = 1.6 * Math.sin(s * 23) * Math.min(1, e);   // tremidinha de quem trava
  return `<g transform="translate(${f2(30 + dx + tr)} -276) scale(0.7)" opacity="${f2(a)}"><ellipse cx="-40" cy="-4" rx="13" ry="19" transform="rotate(-18 -40 -4)" fill="#17121c" stroke="${OL}" stroke-width="6"/>`
    + `<path d="M -50 6 C -56 -22 -30 -38 6 -36 C 40 -40 66 -26 62 4 C 60 30 30 40 0 38 C -28 38 -46 28 -50 6 Z" fill="#17121c" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>`
    + `<path d="M -26 -26 C -20 -12 -20 4 -26 14 M -4 -32 C 2 -16 2 8 -4 22 M 18 -32 C 24 -16 24 6 18 22" stroke="#3a3044" stroke-width="5" stroke-linecap="round" fill="none"/></g>`;
}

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

export function poseShot(shot, tGlobal, ctx) {
  const st = poseBase(shot, tGlobal, ctx);
  return CINEMA ? aplicarFluidez(st, shot, tGlobal, ctx, (globalThis.CAST2 && CAST2[shot.pose.id || 'polo'] && CAST2[shot.pose.id || 'polo'].seed) || 0) : st;
}

function poseBase(shot, tGlobal, ctx) {
  const s = tGlobal - shot.t0, dur = shot.t1 - shot.t0, u = clamp(s / dur);
  const P = shot.pose, F = shot.face || {};
  const st = { x: P.x ?? P.x0 ?? 0, z: P.z ?? -3.1, view: 'front', yaw: 0, hop: 0, roll: 0, sx: 1, sy: 1, lean: 0, d: null, extra: '', macro: !!P.macro };

  if (P.tipo === 'andar') {
    // anda em linha reta a velocidade constante; fase do passo presa à distância (pé não escorrega)
    const x = lerp(P.x0, P.x1, (CINEMA && P.ease === 'inOut') ? easeInOutCubic(u) : u), dist = Math.abs(x - P.x0), passo = P.passo || 0.8;   // cinema: pose.ease:"inOut" = arranca e freia (a fase do passo segue a distância: o pé não escorrega)
    const fase = (P.fase0 || 0) + 2 * Math.PI * dist / passo;
    st.x = x; st.view = 'side';
    st.d = { side: true, face: 1, walk: fase, t: tGlobal, expr: F.expr || 'neutral', mouth: 0, ly: F.olhar ? F.olhar[1] : -0.1, lx: F.olhar ? F.olhar[0] : 0,
      tilt: P.inclina ?? 4, headTilt: 3.6 * Math.sin(fase + 0.9), squash: 0.018 * Math.sin(2 * fase) };
    st.roll = 1.6 * Math.sin(fase) * Math.PI / 180; st.yaw = 0.07 * Math.sin(fase); st.hop = 0.012 * Math.abs(Math.sin(fase));
    return st;
  }

  if (P.tipo === 'heroi') {
    // parado sob o poste, de frente: inclina o tronco para a câmera (pitch 3D do card + tilt 2D), gesticula, fala, pisca
    const D = Math.max(2, dur), sk = s * 2 / D;                                                     // coreografia de 2 s esticada para a duração do shot
    const lean = (P.leanMax ?? 16) * smooth(clamp((s - 0.1) / 0.4)) + 3 * osc(1.1, s);          // "inclina o tronco" rápido e segura
    st.lean = lean * Math.PI / 180;
    st.sy = 1 + 0.045 * env(s, 0.05, 0.5, 0.2); st.sx = 1 - 0.025 * env(s, 0.05, 0.5, 0.2);
    const fala = env(sk, 0.15, 0.95, 0.05) + env(sk, 1.08, 1.9, 0.05);
    const gest = env(s, 0.1, D, 0.2);
    const armR = kf(sk, [[0, 40], [0.22, 64], [0.5, 150], [0.8, 142], [1.05, 108], [1.4, 126], [1.7, 98], [2.0, 112]]) + 11 * osc(2.1, s) * gest;
    const bendR = kf(sk, [[0, 20], [0.5, 12], [1.05, 40], [1.7, 34]]) + 12 * osc(2.1, s, 1.2) * gest;
    const armL = kf(sk, [[0, 14], [0.5, 56], [1.2, 40], [1.8, 70], [2.0, 64]]) + 7 * osc(1.4, s, 0.6) * gest;
    const bendL = 22 + 12 * osc(1.4, s, 2) * gest;
    const aponta = sk > 0.45 && sk < 1.0;
    const blink = 0;                                                                              // só o piscar automático do person() (0,14 s a cada ~3 s)
    st.d = { face: 0.1 * osc(0.6, s), lx: F.olhar ? F.olhar[0] : 0.2 * osc(0.4, s), ly: F.olhar ? F.olhar[1] : -0.05, t: tGlobal, expr: F.expr || 'happy',
      mouth: boca(ctx, tGlobal, P.boca, clamp(fala * (0.15 + 0.95 * sil(s)))), blink, headTilt: 2.4 * osc(0.8, s) - 4 * env(sk, 0.45, 0.8, 0.15) + 3,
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

  if (P.tipo === 'correr') {
    // anda/corre de (x0,z0) a (x1,z1); vista = 'lado' (side), 'frente' (vem para a câmera) ou 'costas' (foge da câmera).
    // A fase do passo é presa à distância percorrida (o pé não escorrega). corre:false = caminhada rápida.
    const ue = P.ease === 'out' ? 1 - Math.pow(1 - u, 1.6) : P.ease === 'inOut' ? smooth(u) : u;
    const x = lerp(P.x0, P.x1, ue), z = lerp(P.z0 ?? st.z, P.z1 ?? st.z, ue);
    const dist = Math.hypot(x - P.x0, z - (P.z0 ?? st.z)), corre = P.corre !== false, passo = P.passo || (corre ? 2.3 : 1.35);
    const fase = (P.fase0 || 0) + 2 * Math.PI * dist / passo, vista = P.vista || 'lado';
    const mouth = P.boca === 'voz' ? boca(ctx, tGlobal, 'voz', 0) : 0;                     // boca fechada correndo: de lado a boca aberta vira uma mancha escura que parece BARBA (o Polo não tem barba)
    st.x = x; st.z = z;
    const base = { t: tGlobal, expr: vista === 'lado' ? 'neutral' : (F.expr || (corre ? 'worried' : 'neutral')), mouth, walk: fase, blink: 0 };   // de lado só 'neutral': 'worried' desenha uma mancha escura no queixo que parece barba
    if (vista === 'lado') {
      st.view = 'side';
      st.d = Object.assign(base, { side: true, face: P.sentido ?? (Math.sign(P.x1 - P.x0) || 1), run: corre ? 1 : 0, ly: F.olhar ? F.olhar[1] : -0.05, lx: F.olhar ? F.olhar[0] : 0,
        tilt: P.inclina ?? (corre ? 9 : 4), headTilt: 3.6 * Math.sin(fase + 0.9), squash: 0.02 * Math.sin(2 * fase) });
      st.roll = (corre ? 2.4 : 1.6) * Math.sin(fase) * Math.PI / 180; st.yaw = 0.07 * Math.sin(fase); st.hop = (corre ? 0.05 : 0.012) * Math.abs(Math.sin(fase));
    } else {
      const a = (corre ? 38 : 22), bnd = corre ? 70 : 20;
      st.view = vista === 'costas' ? 'back' : 'front';
      st.d = Object.assign(base, { back: vista === 'costas', face: 0, armL: 36 + a * Math.sin(fase), armR: 36 - a * Math.sin(fase), bendL: bnd, bendR: bnd, handL: 'fist', handR: 'fist',
        tilt: P.inclina ?? (corre ? 5 : 2) * Math.sin(fase * 0.5), headTilt: 3 * Math.sin(fase + 0.9), squash: 0.02 * Math.sin(2 * fase), lx: 0, ly: -0.05 });
      st.roll = (corre ? 2.2 : 1.2) * Math.sin(fase) * Math.PI / 180; st.hop = (corre ? 0.05 : 0.012) * Math.abs(Math.sin(fase));
    }
    return st;
  }

  if (P.tipo === 'recusa') {
    // sentado à mesa (vista de frente, `sit`): o telefone toca, ele olha, perde a paciência e RECUSA — cabeça balança que não, palma aberta empurrando
    const D = Math.max(2, dur), sk = s * 2 / D, toque = P.toque ?? 0.55, rec = env(s, toque, dur, 0.15);
    st.view = 'front';
    const shake = Math.sin(2 * Math.PI * 1.9 * (s - toque)) * rec;
    st.d = { sit: 1, sitH: P.sitH ?? 145, face: 0.55 * shake, lx: 0.6 * shake, ly: s < toque ? 0.55 : -0.05, t: tGlobal,
      expr: s < toque ? 'neutral' : (F.expr || 'angry'), mouth: Math.min(0.3, boca(ctx, tGlobal, P.boca, 0)), blink: 0,   // até 0,3: boca aberta maior que 0,35 mostra os dentes (um sorriso largo que não combina com impaciência)
      armR: kf(s, [[0, 10], [toque, 12], [toque + 0.35, 108], [toque + 0.7, 132], [Math.max(toque + 0.8, dur), 118]]) + 12 * osc(2.4, s) * rec,
      bendR: 34 + 12 * osc(2.4, s, 1.1) * rec, handR: 'open', armL: 18 + 8 * Math.abs(osc(3.1, s)) * rec, bendL: 40, handL: 'fist',
      headTilt: -3 * rec + 2 * osc(0.7, s), tilt: 1.5 * osc(0.9, s) * rec };
    st.sy = 1 + 0.02 * env(s, toque, toque + 0.5, 0.1);
    return st;
  }

  if (P.tipo === 'calmo') {
    // encerramento: do peito para cima, parado e reflexivo, olhando para a câmera; respiração, piscadas lentas, cabeça levemente inclinada
    const blink = [[0.9, 1.05], [2.3, 2.45]].reduce((m, [a, b]) => Math.max(m, s > a && s < b ? Math.sin((s - a) / (b - a) * Math.PI) : 0), 0);
    st.view = 'front';
    st.d = { face: 0.08 * osc(0.3, s), lx: 0.05 * osc(0.2, s), ly: -0.02, t: tGlobal, expr: F.expr || 'neutral', mouth: Math.min(0.3, 0.6 * boca(ctx, tGlobal, P.boca, 0)), blink,
      armL: 8, armR: 8, headTilt: (P.inclinaCabeca ?? -3) + 2 * osc(0.35, s), tilt: 0.8 * osc(0.4, s), squash: 0.008 * osc(0.45, s) };
    st.sy = 1 + 0.006 * osc(0.45, s);
    return st;
  }

  if (P.tipo === 'abraco') {
    // de COSTAS para a câmera: anda até o pai sentado (chegaEm) e o abraça — braços abrem e fecham, tronco inclina para o pai, cabeça pousa
    const chega = P.chegaEm ?? 0, ua = chega > 0 ? smooth(clamp(s / chega)) : 1;
    st.x = lerp(P.x0 ?? P.x, P.x, ua); st.z = lerp(P.z0 ?? P.z, P.z, ua); st.view = 'back';
    const dist = Math.hypot(st.x - (P.x0 ?? P.x), st.z - (P.z0 ?? P.z)), fase = 2 * Math.PI * dist / (P.passo || 1.1);
    const e = P.fixo ? 1 : smooth(clamp((s - chega) / (P.abracaEm ?? 0.5)));
    const andando = s < chega ? 1 : 0;
    st.d = { back: true, face: 0, t: tGlobal, expr: 'sad', mouth: 0, blink: 0, walk: andando ? fase : null,
      armL: lerp(26, 74, e) + 3 * osc(0.9, s) * e, armR: lerp(26, 74, e) - 3 * osc(0.9, s, 1) * e, bendL: lerp(26, 150, e), bendR: lerp(26, 150, e), handL: e > 0.5 ? 'open' : 'fist', handR: e > 0.5 ? 'open' : 'fist',
      headTilt: lerp(0, -13, e) + 1.2 * osc(0.6, s) * e + 1.6 * osc(0.45, s), tilt: 1.2 * osc(0.5, s) * e + 0.8 * osc(0.7, s) };
    st.lean = -lerp(0, P.inclina ?? 14, e) * Math.PI / 180;
    st.sy = 1 - 0.025 * e; st.hop = andando ? 0.02 * Math.abs(Math.sin(fase)) : 0;
    return st;
  }
  if (P.tipo === 'livre') {
    // Série Seu Agenor: pose descrita pelo JSON. pose.d = opções do person() (armR, bendR, handR, expr…); pose.kf = { chave: [[s,valor],…] } interpolado no tempo LOCAL do shot;
    // pose.osc = { chave: [amplitude, Hz, fase] } somado por cima; pose.lean = inclinação do tronco (graus); pose.vista = 'frente' (padrão) | 'lado' | 'costas'; pose.boca = 'voz' sincroniza a boca com a narração.
    const vista = P.vista || 'frente';
    st.view = vista === 'lado' ? 'side' : vista === 'costas' ? 'back' : 'front';
    const d = Object.assign({ face: 0.08 * osc(0.5, s), lx: F.olhar ? F.olhar[0] : 0.1 * osc(0.3, s), ly: F.olhar ? F.olhar[1] : -0.03, t: tGlobal, expr: F.expr || 'neutral', mouth: P.boca === 'voz' ? Math.min(P.bocaMax ?? (['happy', 'joy', 'laugh', 'smug'].includes(F.expr) ? 0.6 : 0.28), boca(ctx, tGlobal, 'voz', 0)) : 0, blink: 0,
      headTilt: 1.6 * osc(0.6, s), tilt: 0.8 * osc(0.45, s), squash: 0.008 * osc(0.9, s) }, P.d || {});
    if (vista === 'lado') Object.assign(d, { side: true }); if (vista === 'costas') Object.assign(d, { back: true });
    for (const k in (P.kf || {})) d[k] = kf(s, P.kf[k]);
    for (const k in (P.osc || {})) { const [a, hz, ph = 0] = P.osc[k]; d[k] = (d[k] ?? 0) + a * osc(hz, s, ph); }
    st.d = d; st.lean = (P.lean || 0) * smooth(clamp(s / (P.leanEm ?? 0.45))) * Math.PI / 180; st.sy = 1 + 0.006 * osc(0.45, s); st.roll = 0.4 * Math.PI / 180 * osc(0.6, s);
    if (P.ox !== undefined) { const e = clamp(s / dur); st.x = lerp(P.x ?? 0, P.ox, e); } if (P.oz !== undefined) { const e = clamp(s / dur); st.z = lerp(P.z ?? -3.1, P.oz, e); }
    if (F.suor) st.extra = gotaSuor(s, 1.15);
    if (F.maoBoca) st.extra = (st.extra || '') + maoBoca(s);
    return st;
  }
  throw new Error('pose desconhecida: ' + P.tipo);
}


// Segundo card: o pai do Polo, SENTADO no sofá (vista de frente com `sit`). Calmo e cansado; no abraço levanta os braços e chora de leve.
export function paiEstado(shot, tGlobal) {
  const st = paiBase(shot, tGlobal);
  return CINEMA ? idleOrganico(st, tGlobal, { seed: (globalThis.CAST2 && CAST2.pai && CAST2.pai.seed) || 0, amp: 0.8 }) : st;
}
function paiBase(shot, tGlobal) {
  const P = shot.pai, s = tGlobal - shot.t0;
  const ab = P.abracaEm === undefined ? 0 : smooth(clamp((s - P.abracaEm) / 0.5));
  const olha = P.olhar || [-0.7, 0.05];
  return { x: P.x, z: P.z, view: 'front', yaw: 0, hop: 0, roll: 0, sx: 1, sy: 1 + 0.006 * osc(0.45, s), lean: 0, extra: '', macro: false,
    d: { sit: 1, sitH: P.sitH ?? 140, face: lerp(-0.25, 0.1, ab), lx: lerp(olha[0], 0, ab), ly: lerp(olha[1], 0.05, ab), t: tGlobal, expr: ab > 0.4 ? (P.exprAbraco || 'happy') : (P.expr || 'sad'),
      mouth: 0, blink: 0, headTilt: lerp(-4, 9, ab) + 1.4 * osc(0.35, s), armL: lerp(8, 68, ab), armR: lerp(8, 68, ab), bendL: lerp(12, 160, ab), bendR: lerp(12, 160, ab),
      handL: 'open', handR: 'open', tears: ab > 0.5 ? 1 : 0, tilt: 0.8 * osc(0.4, s) } };
}
