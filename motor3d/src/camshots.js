// Câmera guiada por shots (JSON): cortes secos entre shots; dentro do shot, interpola cameraStart → cameraEnd.
// cameraX = { pos:[x,y,z] } (absoluto)  OU  { orbita:{ az, dist, y } } (ao redor do lookAt), mais { fov, roll }.
// lookAt  = { start:[x,y,z], end:[x,y,z], segue:"polo" } — "segue:polo" soma a posição do Polo (offsets).
// ease    = "lin" | "in" | "out" | "inOut" (+ easeExp). shake = { amp, decaimento } (tranco no corte).
import * as THREE from 'three';

const EASE = {
  lin: (u) => u,
  in: (u, p) => Math.pow(u, p),
  out: (u, p) => 1 - Math.pow(1 - u, p),
  inOut: (u, p) => u < .5 ? Math.pow(2 * u, p) / 2 : 1 - Math.pow(2 * (1 - u), p) / 2,
};
const v3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const L = (a, b, k) => a + (b - a) * k;

export function shotEm(shots, t) { let s = shots[0]; for (const x of shots) if (t >= x.t0 - 1e-9) s = x; return s; }

export function camShot(shot, t, camera, poloPos) {
  const s = t - shot.t0, u = clamp(s / (shot.t1 - shot.t0));
  const k = (EASE[shot.ease || 'inOut'] || EASE.inOut)(u, shot.easeExp || 2);
  // alvo
  const la = shot.lookAt, off = v3(la.start, la.end, la.segue === 'polo' ? u : k);   // com "segue", o offset anda linear com o Polo
  const alvo = la.segue === 'polo' ? [poloPos.x + off[0], off[1], poloPos.z + off[2]] : off;
  // posição
  const A = shot.cameraStart, B = shot.cameraEnd; let pos;
  if (A.orbita) {
    const az = L(A.orbita.az, B.orbita.az, k) * Math.PI / 180, d = L(A.orbita.dist, B.orbita.dist, k), y = L(A.orbita.y, B.orbita.y, k);
    pos = [alvo[0] + d * Math.sin(az), y, alvo[2] + d * Math.cos(az)];
  } else pos = v3(A.pos, B.pos, k);
  // tranco de câmera no corte (decai) + respiração
  const sh = shot.shake || { amp: 0.01, decaimento: 0.2 }, e = Math.exp(-s / sh.decaimento) * sh.amp;
  const n1 = Math.sin(t * 61) + 0.6 * Math.sin(t * 97 + 1), n2 = Math.sin(t * 53 + 2) + 0.6 * Math.sin(t * 83), n3 = Math.sin(t * 71 + 4);
  camera.position.set(pos[0] + e * n1 + 0.006 * Math.sin(t * 2.3), pos[1] + e * n2 + 0.005 * Math.sin(t * 2.9 + 1), pos[2] + e * n3);
  camera.fov = L(A.fov, B.fov, k); camera.updateProjectionMatrix();
  camera.up.set(0, 1, 0); camera.lookAt(alvo[0], alvo[1], alvo[2]);
  camera.rotateZ((L(A.roll || 0, B.roll || 0, k) + e * 40 * n3) * Math.PI / 180);
  return { k, u, s };
}
