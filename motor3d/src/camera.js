// Câmera cinematográfica 3D: uma única trajetória contínua (spline Hermite/Catmull-Rom) em coordenadas
// orbitais ao redor do Polo — sem corte entre o "dolly lateral" (0–2 s) e o "push-in orbital" (2–5 s).
import * as THREE from 'three';
import { poloEstado } from './polo3d.js';

// spline monotônica-ish: tangentes por diferença finita; começa em movimento (Polo já andando) e termina suave (v=0)
export function spline(t, k) {
  if (t <= k[0][0]) return k[0][1];
  const n = k.length;
  if (t >= k[n - 1][0]) return k[n - 1][1];
  const tan = i => i === n - 1 ? 0 : i === 0 ? (k[1][1] - k[0][1]) / (k[1][0] - k[0][0]) : (k[i + 1][1] - k[i - 1][1]) / (k[i + 1][0] - k[i - 1][0]);
  let i = 0; while (t > k[i + 1][0]) i++;
  const [t0, v0] = k[i], [t1, v1] = k[i + 1], dt = t1 - t0, u = (t - t0) / dt, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * v0 + (u3 - 2 * u2 + u) * dt * tan(i) + (-2 * u3 + 3 * u2) * v1 + (u3 - u2) * dt * tan(i + 1);
}

const KEYS = {
  //            t:   0      1      2     3.2     5
  az:    [[0, -40], [1, -35], [2, -26], [3.2, -6], [5, 15]],     // graus, ao redor do Polo (negativo = câmera à esquerda/atrás dele)
  dist:  [[0, 5.2], [1, 4.8], [2, 4.3], [3.2, 3.55], [5, 2.85]], // distância horizontal ao Polo (push-in)
  camY:  [[0, 0.5], [1, 0.54], [2, 0.64], [3.2, 0.9], [5, 1.12]], // câmera baixa → sobe até o peito
  tgtY:  [[0, 0.92], [2, 1.0], [3.2, 1.06], [5, 1.14]],
  ahead: [[0, 0.85], [1.4, 0.8], [2.1, 0.0], [5, 0.0]],         // mira um pouco à frente enquanto ele anda
  roll:  [[0, -1.4], [2, -0.9], [5, 0.7]],                      // graus (inclinação sutil)
  fov:   [[0, 68], [2, 62], [5, 54]],
};

export function camAt(t, camera) {
  const p = poloEstado(Math.max(0, t - 0.14));          // segue com um pequeno atraso (dolly "orgânico")
  const az = spline(t, KEYS.az) * Math.PI / 180, dist = spline(t, KEYS.dist);
  const fx = p.x + spline(t, KEYS.ahead), fy = spline(t, KEYS.tgtY), fz = p.z;
  // respiração de câmera de mão (determinística, bem pequena)
  const hx = 0.012 * Math.sin(t * 1.7) + 0.006 * Math.sin(t * 5.3), hy = 0.01 * Math.sin(t * 2.1 + 1) + 0.005 * Math.sin(t * 6.1);
  camera.position.set(p.x + dist * Math.sin(az) + hx, spline(t, KEYS.camY) + hy, fz + dist * Math.cos(az));
  camera.fov = spline(t, KEYS.fov); camera.updateProjectionMatrix();
  camera.up.set(0, 1, 0);
  camera.lookAt(fx, fy, fz);
  camera.rotateZ(spline(t, KEYS.roll) * Math.PI / 180);
  return { az, dist };
}
