// Vó Nair (episódio "O Cheiro da Vó Nair"): personagem nova registrada AQUI (CAST2 é global do characters2.js; padrao/ continua intacto).
// Opt-in: só existe se algum shot do JSON tiver `vo`. ZERO verde: pele marrom-clara, vestido coral de bolinhas, avental creme, cabelo grisalho, lenço laranja.
//   shot.vo = { x, z, expr, olhar:[lx,ly], mexe:true|false, mexeHz, face, inclina, armR, bendR, armL, bendL, fala:true, aparece:s }
// `mexe:true` = o braço direito desenha círculos (mexendo a massa: três voltas para a esquerda, uma para a direita).
import { maoPos } from './personagens.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = u => u * u * (3 - 2 * u);
const osc = (hz, t, ph = 0) => Math.sin(2 * Math.PI * hz * t + ph);

export function registrarNair() {
  CAST2.vo = { skin: '#b9764f', top: '#d8607a', topD: '#b8465e', topType: 'dress', pattern: 'pDots', apron: 1, bottom: '#d8607a', shoes: '#6a3a2a',
    hair: 'cloud', hairC: '#d9d5df', bun: 1, glasses: '#d0604a', blush: 1, ear: '#f2c230', w: 1.25, scale: 0.94, seed: 61 };
}

export function voEstado(shot, t) {
  const P = shot.vo, s = t - shot.t0, ap = P.aparece === undefined ? 1 : smooth(clamp((s - P.aparece) / 0.25));
  const w = 2 * Math.PI * (P.mexeHz ?? 1.6), mexe = P.mexe ? 1 : 0, fala = P.fala ? 0.1 * Math.abs(osc(4.2, s)) : 0;
  const d = { face: P.face ?? 0.12 * osc(0.4, s), lx: P.olhar ? P.olhar[0] : 0.15 * osc(0.3, s), ly: P.olhar ? P.olhar[1] : -0.35, t, expr: P.expr || 'happy', mouth: fala, blink: 0, hat: 'none',
    armR: mexe ? 62 + 10 * Math.sin(w * s) : (P.armR ?? 10), bendR: mexe ? 96 + 14 * Math.cos(w * s) : (P.bendR ?? 14), handR: 'fist',
    armL: P.armL ?? 26, bendL: P.bendL ?? 54, handL: 'open',
    headTilt: (P.inclina ?? 2) + 1.5 * osc(0.5, s), tilt: 1.2 * osc(0.6, s), squash: 0.008 * osc(1.1, s) };
  const st = { x: P.x, z: P.z, view: 'front', yaw: 0, hop: 0, roll: 0, sx: 1, sy: 1 + 0.006 * osc(0.5, s), lean: (P.lean ?? 0) * Math.PI / 180, macro: false, d, visivel: ap > 0 };
  st.extra = nairExtra(d, t);
  st.mao = maoPos(d, 1, 1.25);
  return st;
}

// lenço de cabeça (laranja com bolinhas creme) por cima do cabelo, na mesma transformação de cabeça do person()
export function nairExtra(d, t) {
  const H2 = -320, fx = (d.face || 0) * 24, breath = Math.sin(t * 2.3 + 61) * 2.2, OL = '#1e1820', c = '#e8845a', dots = '#fff0d8';
  const x = fx * 0.5;
  const lenco = `<path d="M ${x - 92} ${H2 - 4} C ${x - 100} ${H2 - 124} ${x + 100} ${H2 - 124} ${x + 92} ${H2 - 4} Q ${x + 60} ${H2 - 50} ${x} ${H2 - 56} Q ${x - 60} ${H2 - 50} ${x - 92} ${H2 - 4} Z" fill="${c}" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>` +
    [[-56, -56], [-24, -86], [14, -96], [50, -78], [70, -40], [-2, -66], [-72, -28]].map(([a, b]) => `<circle cx="${x + a}" cy="${H2 + b}" r="6" fill="${dots}"/>`).join('') +
    `<path d="M ${x + 44} ${H2 - 100} q 30 -22 46 -4 q -14 26 -46 4 Z M ${x + 44} ${H2 - 100} q 6 30 30 38 q 8 -26 -30 -38 Z" fill="${c}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>`;
  return `<g transform="rotate(${(d.tilt || 0).toFixed(2)} 0 -100)"><g transform="translate(0 ${breath.toFixed(2)}) rotate(${(d.headTilt || 0).toFixed(2)} 0 ${H2 + 70})">${lenco}</g></g>`;
}
