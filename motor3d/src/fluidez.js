// Fluidez do personagem 2D (Motor Cinema v2). Tudo aqui é função pura do tempo (render determinístico) e só roda quando o JSON do
// episódio liga "cinema": { "fluidez": true }. Sem isso o motor se comporta exatamente como antes (Eps. 4 e Ep. 1 da série Agenor).
// NÃO toca em padrao/: o person() continua o mesmo; aqui só mexemos nos números que a atuação entrega a ele.
//
//   easeInOutCubic  → gestos, braços, tronco, início/fim de caminhada
//   easeOutBack     → reações bruscas (susto), entrada de props e de HUD (passa um pouco do alvo e assenta)
//   idle orgânico   → respiração (sin), micro-balanço de cabeça enquanto fala, piscar irregular e assíncrono por personagem
//   squash & stretch→ 3%–5% em impactos/sustos, volume aproximadamente conservado (sx ≈ 1 − 0,6·Δsy)

export const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const easeInOutCubic = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const easeOutCubic = (u) => 1 - Math.pow(1 - clamp01(u), 3);
export const easeOutBack = (u, c1 = 1.70158) => { u = clamp01(u); const c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
export const EASES = { lin: (u) => clamp01(u), inOut: easeInOutCubic, out: easeOutCubic, back: easeOutBack };

// Entrada de HUD / prop com "pop": 0 → (passa de 1 por ~10%) → 1. Use em escala e opacidade (opacidade: clamp01 do resultado).
export const entradaBack = (t, t0, dur = 0.28) => easeOutBack((t - t0) / dur);

const osc = (hz, t, ph = 0) => Math.sin(2 * Math.PI * hz * t + ph);
const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7 + 17.13) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------------------------------------------------------- piscar
// Piscada irregular e ASSÍNCRONA: cada personagem (semente = P.seed do CAST2) sorteia o próprio instante em cada janela de 3,8 s
// (intervalo entre piscadas de 1,2 s a 6,4 s, média 3,8 s) e, de vez em quando (18%), pisca duas vezes seguidas. Duração ≈ 0,15 s.
const SLOT = 3.8, DUR = 0.15;
export function piscada(seed, t) {
  const k0 = Math.floor(t / SLOT);
  let m = 0;
  for (let k = k0 - 1; k <= k0; k++) {
    const ini = k * SLOT + 0.6 + hash(seed, k) * (SLOT - 1.2);
    for (const off of hash(seed, k + 991) < 0.18 ? [0, 0.27] : [0]) {
      const q = (t - ini - off) / DUR;
      if (q > 0 && q < 1) m = Math.max(m, Math.sin(q * Math.PI));
    }
  }
  return m;
}
// Substitui o autoBlink() de padrao/web/lib.js só dentro da página do motor3d (o person() chama autoBlink(d.t, P.seed) pelo escopo global).
// `d.semPiscar` (setado por Polo3D.desenhar em __piscarOff) desliga: reação de olhos arregalados nunca pisca.
export function instalarFluidez() {
  globalThis.autoBlink = (t, seed = 0) => (globalThis.__piscarOff || !Number.isFinite(t)) ? 0 : piscada(seed, t);
}

// ---------------------------------------------------------------------------------------------------------------- squash & stretch
// Impacto: no instante t0 o corpo estica (susto) ou achata (pouso) e assenta com easeOutBack (passa um pouco do repouso e volta).
// amp é limitado a 3%–5% (sutil). Retorna { sx, sy } multiplicativos (1 = repouso).
export function impacto(s, t0, { amp = 0.04, modo = 'susto', dur = 0.4 } = {}) {
  const u = (s - t0) / dur;
  if (u < 0 || u > 1.25) return { sx: 1, sy: 1 };
  const a = Math.max(0.03, Math.min(0.05, amp)) * (modo === 'pouso' ? -1 : 1);
  const v = 1 - easeOutBack(Math.min(1, u));            // 1 → ~−0,1 → 0
  return { sx: 1 - 0.6 * a * v, sy: 1 + a * v };
}

// ---------------------------------------------------------------------------------------------------------------- idle orgânico
// Aplica por cima do estado `st` (já produzido pela atuação): respiração, micro-balanço de cabeça na fala. Não substitui nada que a pose já faça:
// só soma (headTilt/face) e multiplica (sx/sy) com amplitudes pequenas.
//   opts.seed: semente do personagem; opts.fala: 0..1 (voz do narrador/da boca agora); opts.amp: ganho global do idle (padrão 1)
export function idleOrganico(st, t, { seed = 0, fala = 0, amp = 1 } = {}) {
  const ph = seed * 0.9;
  // respiração: mesma frequência do person() (sin(t*2.3+seed) → 0,366 Hz), então o peito sobe junto com o deslocamento do tronco/cabeça
  const resp = Math.sin(t * 2.3 + seed);
  st.sy *= 1 + 0.008 * amp * resp; st.sx *= 1 - 0.0045 * amp * resp;
  if (st.d) {
    // micro-balanço de cabeça: lento sempre (±0,6°) e mais vivo falando (±1,6° em ~1,4 Hz + acento de ~2,3 Hz), com leve giro do rosto
    st.d.headTilt = (st.d.headTilt || 0) + amp * (0.6 * osc(0.23, t, ph) + fala * (1.3 * osc(1.4, t, ph) + 0.5 * osc(2.3, t, ph + 1)));
    st.d.face = (st.d.face || 0) + amp * (0.02 * osc(0.17, t, ph + 2) + fala * 0.04 * osc(0.9, t, ph + 0.5));
  }
  return st;
}

// ---------------------------------------------------------------------------------------------------------------- pose do Polo (pós-processamento da atuação)
// Chamado por poseShot() no modo cinema. `ctx.fala` = janelas de voz [[t0,t1],...] do JSON (como a atuação já usa).
// JSON da pose aceita: "impactos": [{ "t": 0.0, "amp": 0.045, "modo": "susto" | "pouso" }]  (t = segundos do shot)
const voz = (ctx, t) => ctx && ctx.fala ? ctx.fala.reduce((m, [a, b]) => Math.max(m, clamp01((t - a) / 0.06) * clamp01((b - t) / 0.06)), 0) : null;
export function aplicarFluidez(st, shot, t, ctx, seed = 0) {
  const P = shot.pose, s = t - shot.t0;
  const olhosArregalados = P.tipo === 'reacao' || P.tipo === 'calmo' || (shot.face && ['surprised'].includes(shot.face.expr));
  if (st.d) st.d.semPiscar = !!olhosArregalados;
  // reação: o estiramento "à mão" da atuação base (5% fixo) vira squash & stretch com easeOutBack no instante 0
  if (P.tipo === 'reacao') { st.sx = 1; st.sy = 1; }
  const fv = voz(ctx, t), fala = fv === null ? (st.d && st.d.mouth > 0.04 ? 1 : 0) : fv;
  idleOrganico(st, t, { seed, fala: P.tipo === 'reacao' ? 0.4 : fala });
  const lista = P.impactos || (P.tipo === 'reacao' ? [{ t: 0, amp: 0.045, modo: 'susto' }] : []);
  for (const im of lista) { const r = impacto(s, im.t ?? 0, im); st.sx *= r.sx; st.sy *= r.sy; }
  return st;
}
