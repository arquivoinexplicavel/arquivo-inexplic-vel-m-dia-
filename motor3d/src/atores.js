// Atores de episódio (ep. "O Ciclope da Praça"): personagens EXTRAS no mesmo mundo 3D, cada um com o seu card, atuação e boca presa à própria fala.
//   shot.atores = [ { id, x, z, pose, face, d, voz, visivel } ]
//     id      = chave do CAST2 ('ciclope' | 'cara' | 'gelo0'..'gelo7' | qualquer outro já registrado)
//     pose    = o MESMO formato do shot.pose do Polo (tipo: 'livre' | 'correr' | 'andar' | 'heroi' ...; x/z/x0/x1/z0/z1, d, kf, osc, lean, vista, boca:'voz', eventos)
//     face    = { expr, olhar }  (como shot.face)
//     d       = opções do person() somadas POR CIMA da pose (hat:'panela', holdR:panelaProp(), sit, sitH ...)
//     voz     = 'P' | 'C' | 'Y'  quem fala (janelas em CFG.falas): a boca só mexe nas falas dele
//     nome    = rótulo para a zona livre / QA
// A atuação passa pelo MESMO poseShot() do Polo (fluidez do Cinema v2 e Rig 2 valem para todos), com um sub-shot montado aqui.
import { poseShot } from './atuacao.js';

// alturas (m) de chapéu/rosto(olhos)/queixo de cada card, para a zona livre e o QA de enquadramento (Polo = 1,75 m; ciclope = scale 1,9)
export const ALTURAS = {
  ciclope: { chapeu: 2.76, rosto: 2.26, queixo: 1.7 },
  cara: { chapeu: 1.8, rosto: 1.24, queixo: 0.92 },
  polo: { chapeu: 1.74, rosto: 1.24, queixo: 0.92 },
  padrao: { chapeu: 1.62, rosto: 1.24, queixo: 0.92 },
};
export const alturasDe = (id) => ALTURAS[id] || ALTURAS.padrao;
// alturas do rosto no estado atual: sentado (d.sit) o corpo sobe/desce (sitH+12−110 unidades do Polo × escala do personagem)
export function alturasEstado(id, d) {
  const a = alturasDe(id), M = 1.75 / 462, esc = (globalThis.CAST2 && CAST2[id] && CAST2[id].scale) || 1;
  const dy = d && d.sit ? (((d.sitH ?? 84) + 12 - 110) * (d.sit || 0) * M * esc) : 0;
  const topo = id === 'cara' && d && d.hat === 'none' ? 1.55 : a.chapeu;   // sem a panela o topo da cabeça do Cara cai (medido no SVG: 1,53 m)
  return { chapeu: topo + dy, rosto: a.rosto + dy, queixo: a.queixo + dy };
}
// opções de card por personagem: o ciclope tem 2,8 m (caixa maior e mais textura); figurantes menos textura
export function opcoesCard(id) {
  if (id === 'ciclope') return { id, defaults: { hat: 'none' }, box: { x0: -320, y0: -790, w: 640, h: 815 }, px: 2.6, k: 1.9 };
  if (id === 'cara') return { id, defaults: { hat: 'panela' } };
  return { id, defaults: { hat: 'none' }, px: 1.8 };
}

export function atoresEstado(shot, t, CFG) {
  const out = [];
  for (const A of shot.atores || []) {
    if (A.visivel === false) continue;
    const pose = Object.assign({ id: A.id, x: A.x, z: A.z }, A.pose || { tipo: 'livre' });
    if (pose.x === undefined) pose.x = A.x ?? 0;
    if (pose.z === undefined) pose.z = A.z ?? 0;
    const sub = { t0: shot.t0, t1: shot.t1, pose, face: A.face || {} };
    const fala = CFG && CFG.falas && A.voz ? CFG.falas[A.voz] : null;
    const st = poseShot(sub, t, { fala: fala || [] });
    if (A.d && st.d) Object.assign(st.d, A.d);
    if (A.dKf && st.d) for (const k in A.dKf) st.d[k] = interp(t - shot.t0, A.dKf[k]);   // chaves do person() animadas no tempo do shot: [[s, valor], ...]
    // objetos na mão por nome (o JSON não carrega funções): holdR/holdL = 'panela' -> panelaProp(holdRot)
    if (st.d && globalThis.panelaProp) for (const m of ['holdR', 'holdL']) if (st.d[m] === 'panela') st.d[m] = panelaProp(st.d.holdRot || 0);
    out.push({ id: A.id, nome: A.nome || A.id, st, esc: A.esc ?? 1 });
  }
  return out;
}
const interp = (s, pts) => { if (s <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (s <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i], u = (s - a) / (b - a || 1); return va + (vb - va) * (u * u * (3 - 2 * u)); } return pts[pts.length - 1][1]; };
