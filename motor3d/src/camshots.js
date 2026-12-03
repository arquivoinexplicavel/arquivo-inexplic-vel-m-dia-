// Câmera guiada por shots (JSON): cortes secos entre shots; dentro do shot, interpola cameraStart → cameraEnd.
// cameraX = { pos:[x,y,z] } (absoluto)  OU  { orbita:{ az, dist, y } } (ao redor do lookAt), mais { fov, roll }.
// lookAt  = { start:[x,y,z], end:[x,y,z], segue:"polo" } — "segue:polo" soma a posição do Polo (offsets).
// ease    = "lin" | "in" | "out" | "inOut" (+ easeExp).
//
// ---- Motor Cinema v2 (tudo opcional; sem estes campos a câmera é a mesma de antes, quadro a quadro) ------------------------------------
// shake    LEGADO  { amp, decaimento }            tranco exponencial no corte (padrão { amp: 0.01, decaimento: 0.2 }).
//          NOVO    { frames: 4..6, amp: 0.05, roll: 1.5, em: 0 }   tremida curta: `frames` quadros a partir de `em` (s, tempo do shot), um
//                  deslocamento aleatório POR QUADRO que decai linearmente (amp em metros, roll em graus). Aceita lista: [{...}, {...}]
//                  para várias tremidas no mesmo shot (ex.: soco aos 1,2 s). Formato novo substitui o tranco exponencial do shot.
// handheld true | { amp: 0.010, fim: 0.025, roll: 0.35 }   micro-flutuação de câmera na mão (m, ondas lentas incomensuráveis, determinística).
//          `fim` > `amp` faz a tensão crescer ao longo do shot (easeInOutCubic).
// whip_pan { em: 0.8, frames: 6, roll: 4, fov: 5, blur: true }   giro rápido entre os DOIS alvos do lookAt (start → end) em `frames` quadros
//          a partir de `em`: antes dele a câmera olha o alvo start, depois o alvo end. A posição continua vindo de cameraStart→cameraEnd.
//          roll/fov = chute de rolagem e de FOV no pico; `blur` (padrão true) pede ao main.js o borrão de movimento por subquadros.
import * as THREE from 'three';
import { easeInOutCubic } from './fluidez.js';

const EASE = {
  lin: (u) => u,
  in: (u, p) => Math.pow(u, p),
  out: (u, p) => 1 - Math.pow(1 - u, p),
  inOut: (u, p) => u < .5 ? Math.pow(2 * u, p) / 2 : 1 - Math.pow(2 * (1 - u), p) / 2,
};
const v3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const L = (a, b, k) => a + (b - a) * k;
const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7 + 17.13) * 43758.5453; return x - Math.floor(x); };
const ond = (t, f1, f2, ph) => Math.sin(2 * Math.PI * f1 * t + ph) + 0.55 * Math.sin(2 * Math.PI * f2 * t + ph * 1.7);

export function shotEm(shots, t) { let s = shots[0]; for (const x of shots) if (t >= x.t0 - 1e-9) s = x; return s; }

// opts.fps (padrão 30) só é usado pela tremida por quadros e pela janela do whip_pan
export function camShot(shot, t, camera, poloPos, opts = {}) {
  const fps = opts.fps || 30;
  const s = t - shot.t0, u = clamp(s / (shot.t1 - shot.t0));
  const k = (EASE[shot.ease || 'inOut'] || EASE.inOut)(u, shot.easeExp || 2);
  // alvo
  const la = shot.lookAt, off = v3(la.start, la.end, la.segue === 'polo' ? u : k);   // com "segue", o offset anda linear com o Polo
  const mundo = (o) => la.segue === 'polo' ? [poloPos.x + o[0], o[1], poloPos.z + o[2]] : o;
  const alvoBase = mundo(off);                                                       // a órbita e o handheld usam este alvo (o whip só vira o olhar)
  let alvo = alvoBase, whip = 0, whipRoll = 0, whipFov = 0;
  const W = shot.whip_pan;
  if (W) {
    const dur = Math.max(3, Math.min(10, W.frames ?? 6)) / fps, w = clamp((s - (W.em ?? 0)) / dur), e = easeInOutCubic(w);
    alvo = v3(mundo(la.start), mundo(la.end), e);
    whip = w > 0 && w < 1 ? Math.sin(Math.PI * w) : 0;                               // 0 → 1 (pico no meio do giro) → 0: velocidade relativa
    whipRoll = (W.roll ?? 4) * whip; whipFov = (W.fov ?? 5) * whip;
  }
  // posição
  const A = shot.cameraStart, B = shot.cameraEnd; let pos;
  if (A.orbita) {
    const az = L(A.orbita.az, B.orbita.az, k) * Math.PI / 180, d = L(A.orbita.dist, B.orbita.dist, k), y = L(A.orbita.y, B.orbita.y, k);
    pos = [alvoBase[0] + d * Math.sin(az), y, alvoBase[2] + d * Math.cos(az)];
  } else pos = v3(A.pos, B.pos, k);
  // tranco de câmera no corte (decai) + respiração. Formato LEGADO preservado byte a byte; formato novo ({frames}) zera o tranco exponencial.
  const novo = Array.isArray(shot.shake) || (shot.shake && shot.shake.frames !== undefined);
  const sh = novo ? { amp: 0, decaimento: 1 } : (shot.shake || { amp: 0.01, decaimento: 0.2 }), e = Math.exp(-s / sh.decaimento) * sh.amp;
  const n1 = Math.sin(t * 61) + 0.6 * Math.sin(t * 97 + 1), n2 = Math.sin(t * 53 + 2) + 0.6 * Math.sin(t * 83), n3 = Math.sin(t * 71 + 4);
  let dx = 0, dy = 0, dz = 0, rollExtra = 0;
  // tremida curta por quadros (4–6): offset aleatório por quadro, decaindo linearmente
  if (novo) {
    const fr = Math.floor(t * fps + 1e-6);
    (Array.isArray(shot.shake) ? shot.shake : [shot.shake]).forEach((sk, i) => {
      if (sk.frames === undefined) return;
      const n = Math.max(4, Math.min(6, Math.round(sk.frames))), q = Math.floor((s - (sk.em ?? 0)) * fps + 1e-6);
      if (q < 0 || q >= n) return;
      const g = 1 - q / n, r = (j) => hash(fr + i * 7.7, j) * 2 - 1, a = (sk.amp ?? 0.05) * g;
      dx += a * r(1); dy += a * r(2); dz += a * 0.6 * r(3); rollExtra += (sk.roll ?? 1.5) * g * r(4);
    });
  }
  // handheld: ondas lentas (sem ruído por quadro), amplitude pode crescer até `fim`
  let hhRoll = 0, jx = 0, jy = 0, jz = 0;
  if (shot.handheld) {
    const H = shot.handheld === true ? {} : shot.handheld, a0 = H.amp ?? 0.01, g = L(a0, H.fim ?? a0, easeInOutCubic(u)), rel = g / 0.01;
    dx += g * ond(t, 0.43, 1.13, 0.3); dy += 0.7 * g * ond(t, 0.51, 1.37, 1.9); dz += 0.6 * g * ond(t, 0.37, 0.93, 4.1);
    hhRoll = (H.roll ?? 0.35) * rel * ond(t, 0.31, 0.83, 2.2);
    jx = 1.2 * g * ond(t, 0.47, 1.21, 0.9); jy = 1.2 * g * ond(t, 0.39, 1.03, 3.3); jz = 1.2 * g * ond(t, 0.53, 0.97, 5.1);   // o olhar também "procura" o alvo
  }
  const resp = shot.limpa ? 0 : 1;   // shot.limpa: câmera de trilho puro (sem respiração de 5–6 mm); o episódio zera também o shake/handheld no JSON
  camera.position.set(pos[0] + e * n1 + resp * 0.006 * Math.sin(t * 2.3) + dx, pos[1] + e * n2 + resp * 0.005 * Math.sin(t * 2.9 + 1) + dy, pos[2] + e * n3 + dz);
  camera.fov = L(A.fov, B.fov, k) + whipFov; camera.updateProjectionMatrix();
  camera.up.set(0, 1, 0); camera.lookAt(alvo[0] + jx, alvo[1] + jy, alvo[2] + jz);
  camera.rotateZ((L(A.roll || 0, B.roll || 0, k) + e * 40 * n3 + hhRoll + rollExtra + whipRoll) * Math.PI / 180);
  return { k, u, s, whip, blur: !!W && W.blur !== false };
}
