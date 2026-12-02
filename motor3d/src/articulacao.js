// Articulação e reação de corpo inteiro do Polo (opt-in: "cinema": { "articulacao": true } no JSON do episódio; exige motor3d/src/rig2.js).
// Tudo aqui é função pura do tempo (render determinístico) e roda DEPOIS da atuação (atuacao.js) e da fluidez do Cinema v2.
// Sem o bloco o render é idêntico ao de antes. O desenho do Polo não muda: só os números que a atuação entrega ao person() (rig2).
//
//   marcha         andar/correr: fase do passo presa à distância (pé pisa), braço oposto à perna, inclinação ∝ velocidade, voo na corrida
//   eventos        pose.eventos = [{ t, tipo: 'susto' | 'raiva' | 'alegria' | 'tristeza' | 'preocupado', expr?, amp? }]  (t = s do shot)
//                  no instante t a expressão TROCA seco (mesmo quadro) e a reação de corpo entra com easeOutBack (~0,25–0,35 s)
//   micro-tilt     cabeça + tronco inclinam juntos no idle e na fala, com defasagem e easing (nada linear)
import { easeOutBack, easeInOutCubic, clamp01 } from './fluidez.js';

let ARTIC = false;
export function modoArticulacao(on) { ARTIC = !!on; }
export const articulacaoLigada = () => ARTIC;

const osc = (hz, t, ph = 0) => Math.sin(2 * Math.PI * hz * t + ph);
const sm = (u) => { u = clamp01(u); return u * u * (3 - 2 * u); };
const env = (t, a, b, r) => clamp01((t - a) / r) * clamp01((b - t) / r);
const voz = (ctx, t) => ctx && ctx.fala ? ctx.fala.reduce((m, [a, b]) => Math.max(m, env(t, a, b, 0.06)), 0) : null;

// ------------------------------------------------------------------------------------------------------------ reações
// Cada reação devolve ALVOS (valores finais das chaves do person()) e o instante-a-instante `a` (0 → ~1,1 → 1, easeOutBack) que
// interpola da pose-base até o alvo. Chaves aditivas (shrug, headDrop, crouch, tuck) partem de 0.
const DEFAULT_EXPR = { susto: 'surprised', raiva: 'angry', alegria: 'joy', tristeza: 'sad', preocupado: 'worried' };
const DUR = { susto: 0.25, raiva: 0.32, alegria: 0.3, tristeza: 0.35, preocupado: 0.35 };

// salto da alegria: flexão rápida de joelhos (antecipação) → decolagem esticada → pés recolhidos no ar → pouso amortecido → quica nos joelhos
function salto(s) {
  const o = { hop: 0, crouch: 0, tuck: 0, sy: 1, sx: 1, braco: sm((s - 0.1) / 0.22) };
  const T0 = 0.16, T1 = 0.62, T2 = 0.95;
  if (s < T0) { const u = sm(s / T0); o.crouch = u; o.sy = 1 - 0.07 * u; o.sx = 1 + 0.04 * u; o.braco = 0; }
  else if (s < T1) {
    const p = (s - T0) / (T1 - T0); o.hop = 0.24 * 4 * p * (1 - p); o.tuck = Math.min(1, 3 * Math.sin(Math.PI * p));
    const e = 1 - clamp01(p / 0.3); o.sy = 1 + 0.07 * e + 0.015; o.sx = 1 - 0.04 * e;
  } else if (s < T2) {
    const q = (s - T1) / (T2 - T1), v = 1 - easeOutBack(q);   // 1 → ~−0,1 → 0: afunda e passa um pouco do repouso
    o.crouch = 0.9 * v; o.sy = 1 - 0.07 * v; o.sx = 1 + 0.04 * v;
  } else { const k = s - T2; o.crouch = 0.12 * (0.5 + 0.5 * osc(3.2, k, -Math.PI / 2)) * Math.exp(-k * 1.2); }
  return o;
}

// aplica a reação `tipo` (a = envelope 0..~1,1; s = segundos desde o evento) como deltas em `st` (st.d já tem a pose-base)
function reagir(st, tipo, a, s, amp, peso) {
  const d = st.d, A = a * amp * peso, mix = (k, alvo) => { const b0 = d[k] ?? 0; d[k] = b0 + (alvo - b0) * A; };   // A passa de 1 no easeOutBack: extrapola um pouco além do alvo e volta
  const add = (k, v) => { d[k] = (d[k] ?? 0) + v * A; };
  switch (tipo) {
    case 'susto': {
      const imp = Math.exp(-Math.max(0, s - 0.1) * 5) * clamp01(s / 0.06);   // impulso rápido que assenta
      st.sy *= 1 + (0.045 * imp + 0.012 * A) * peso; st.sx *= 1 - (0.027 * imp + 0.007 * A) * peso;   // estica na vertical, volume ~ conservado
      add('shrug', 1.0); add('headDrop', 3); add('tilt', -3);
      mix('armL', 46); mix('armR', 46); mix('bendL', 26); mix('bendR', 26);
      if (peso > 0.5 && a > 0.25) { d.handL = 'open'; d.handR = 'open'; }
      st.hop += 0.045 * imp * peso; st.lean -= 0.07 * A;
      break;
    }
    case 'raiva': {
      st.sy *= 1 - 0.035 * A; st.sx *= 1 + 0.03 * A;                                  // compressão firme
      add('crouch', 0.3); add('shrug', 0.35); add('headDrop', 5);
      if (peso > 0.5) { d.gestoL = d.gestoL || 'punho'; d.gestoR = d.gestoR || 'punho'; d.gestoK = Math.max(d.gestoK || 0, clamp01(a * amp)); }   // punhos fechados à frente, cotovelos para fora (IK do rig 2)
      st.lean += 0.17 * A;                                                             // tronco inclina à frente (pitch do cartão)
      d.tilt = (d.tilt || 0) + 0.8 * osc(22, s) * clamp01(A) * clamp01((s - 0.15) / 0.2) * peso;   // tremor de raiva contida
      break;
    }
    case 'alegria': {
      const z = salto(s), w = peso;
      d.crouch = (d.crouch || 0) + z.crouch * w; d.tuck = (d.tuck || 0) + z.tuck * w; st.hop += z.hop * w;
      st.sy *= 1 + (z.sy - 1) * w; st.sx *= 1 + (z.sx - 1) * w; add('shrug', 0.3);
      const k = z.braco * amp * w; for (const [kk, v] of [['armL', 118], ['armR', 118], ['bendL', 52], ['bendR', 52]]) { const b0 = d[kk] ?? 0; d[kk] = b0 + (v - b0) * Math.min(1, k); }
      if (k > 0.4) { d.handL = 'open'; d.handR = 'open'; }
      d.mouth = Math.max(d.mouth || 0, 0.8 * w);
      break;
    }
    case 'tristeza': case 'preocupado': {
      const f = tipo === 'tristeza' ? 1 : 0.6;
      add('shrug', -0.8 * f); add('headDrop', 8 * f); add('headTilt', 9 * f); add('crouch', 0.1 * f);
      st.sy *= 1 - 0.03 * A * f; st.sx *= 1 + 0.018 * A * f;
      mix('armL', 6); mix('armR', 6); mix('bendL', 22); mix('bendR', 22);
      break;
    }
  }
}

// ------------------------------------------------------------------------------------------------------------ acentos da fala
// "Batidas" de cabeça no começo e a cada ~0,55 s (com jitter determinístico) de cada trecho de fala: 0,22 s de sin² (sem movimento linear)
const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7 + 17.13) * 43758.5453; return x - Math.floor(x); };
function acentos(t, ctx) {
  if (!ctx || !ctx.fala) return 0;
  let m = 0;
  ctx.fala.forEach(([a, b], i) => { for (let tt = a + 0.05, k = 0; tt < b - 0.15; tt += 0.55 + 0.25 * hash(i, k), k++) { const u = (t - tt) / 0.22; if (u > 0 && u < 1) m = Math.max(m, Math.pow(Math.sin(Math.PI * u), 2) * (0.6 + 0.4 * hash(i + 7, k))); } });
  return m;
}

// ------------------------------------------------------------------------------------------------------------ principal
export function aplicarArticulacao(st, shot, t, ctx, seed = 0) {
  const d = st.d; if (!d) return st;
  const P = shot.pose, s = t - shot.t0, ph = seed * 0.9;
  d.rig2 = 1;
  const andar = P.tipo === 'andar', correr = P.tipo === 'correr';

  // ---------------------------------------------------------------- marcha
  if (andar || correr) {
    const corre = andar ? false : P.corre !== false, vista = andar ? 'lado' : (P.vista || 'lado'), fase = d.walk, r = corre ? 1 : 0;
    d.run = r; d.passo = P.passo || (andar ? 0.8 : (corre ? 2.3 : 1.35)); d.squash = 0;
    // voo da corrida: dois pulsos por ciclo, quando as duas pernas estão fora do chão (fase da marcha: u ≈ 0,45 e 0,95)
    const voo = corre ? 0.05 * Math.pow(Math.max(0, Math.cos(2 * (fase - 2 * Math.PI * 0.45))), 1.2) : 0;
    st.hop = voo; st.yaw = 0.03 * Math.sin(fase);
    if (vista === 'lado') {
      d.fwd = P.inclina ?? (corre ? 14 : 3.5); d.tilt = 0.7 * Math.sin(2 * fase + 0.5) * (1 + r);   // tronco acompanha o passo
      d.headTilt = 1.3 * Math.sin(2 * fase - 0.6) * (1 + 0.5 * r); st.roll = (corre ? 0.9 : 0.4) * Math.sin(fase) * Math.PI / 180;
    } else {
      // de frente/de costas: braço oposto à perna, dobra no cotovelo (mão sobe quando o braço vai à frente); tronco desloca sobre a perna de apoio
      const sL = -Math.sin(fase), sR = Math.sin(fase), a0 = corre ? 24 : 14, amp = corre ? 12 : 7;
      const cot = (sv) => Math.max(14, (corre ? 55 : 22) + (corre ? 85 : 30) * sv);
      Object.assign(d, { armL: a0 + amp * sL, armR: a0 + amp * sR, bendL: cot(sL), bendR: cot(sR), handL: 'fist', handR: 'fist' });
      d.tilt = 2.4 * Math.cos(fase) * (1 + 0.4 * r); d.headTilt = -0.5 * d.tilt + 1.2 * Math.sin(fase + 0.9);
      st.roll = (corre ? 1.0 : 0.5) * Math.sin(fase) * Math.PI / 180;
      st.lean = (vista === 'costas' ? -1 : 1) * (corre ? 0.2 : 0.05);                       // inclina o tronco no sentido do movimento (pitch do cartão)
    }
  } else {
    // ---------------------------------------------------------------- micro-tilt de cabeça + tronco (idle e fala)
    const fv = voz(ctx, t), fala = fv === null ? (d.mouth > 0.04 ? 1 : 0) : fv, ac = acentos(t, ctx);
    d.tilt = (d.tilt || 0) + 0.6 * osc(0.31, t, ph) + fala * (0.7 * osc(1.6, t, ph + 0.4) + 0.9 * ac);                   // tronco
    d.headTilt = (d.headTilt || 0) + 1.0 * osc(0.31, t, ph + 0.7) + fala * (1.3 * osc(1.6, t, ph + 1.0) - 2.2 * ac);       // cabeça: mesma onda, defasada (segue o tronco)
  }

  // ---------------------------------------------------------------- eventos: expressão exata na batida + reação de corpo
  const ev = (P.eventos || []).filter(e => e.tipo || e.expr).sort((a, b) => a.t - b.t);
  let ativo = -1; for (let i = 0; i < ev.length; i++) if (s >= ev[i].t - 1e-6) ativo = i;
  if (ativo >= 0) {
    const E = ev[ativo], tipo = E.tipo, ex = E.expr || DEFAULT_EXPR[tipo];
    if (ex) {
      d.expr = ex; if (ex === 'surprised' || ex === 'angry') d.semPiscar = true;   // olhar fixo: susto e raiva não piscam
      if (!/^(neutral|worried|sad|angry|surprised|happy|smug)$/.test(ex)) d.mouth = Math.max(d.mouth || 0, 0.6);
    }
    const se = s - E.t, amp = E.amp ?? 1;
    if (tipo) { const c1 = tipo === 'tristeza' || tipo === 'preocupado' ? 0.9 : 1.70158; reagir(st, tipo, easeOutBack(se / (DUR[tipo] || 0.3), c1), se, amp, 1); }
    // a reação anterior sai em 0,22 s (sem pop de pose)
    if (ativo > 0 && ev[ativo - 1].tipo) { const Ep = ev[ativo - 1], w = 1 - sm(se / 0.22); if (w > 0.001) reagir(st, Ep.tipo, 1, s - Ep.t, Ep.amp ?? 1, w); }
  }
  return st;
}
