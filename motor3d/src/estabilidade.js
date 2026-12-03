// Estabilidade do chão (opt-in, "estabilizarChao": true no JSON do episódio): caixas com o TOPO coplanar (ex.: praça — a travessa e o caminho central, ambos em y = 0,04)
// disputam o mesmo depth e o chão "pisca" (z-fighting) conforme a câmera se mexe. Aqui o menor dos dois desce 3 mm: o maior vence sempre, a emenda some e o desenho não muda.
// Só mexe em BoxGeometry sem rotação, opacos; roda 1x por cenário, antes do 1º quadro. Devolve a lista de ajustes (para o QA).
import * as THREE from 'three';

export function estabilizarChao(scene, passo = 0.003) {
  scene.updateMatrixWorld(true);
  const caixas = [], bb = new THREE.Box3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  scene.traverse((o) => {
    if (!o.isMesh || o.geometry.type !== 'BoxGeometry') return;
    const m = [].concat(o.material)[0]; if (!m || m.transparent || m.opacity < 1) return;
    o.matrixWorld.decompose(p, q, s); if (Math.abs(q.x) + Math.abs(q.y) + Math.abs(q.z) > 1e-6 || Math.abs(s.x - 1) + Math.abs(s.y - 1) + Math.abs(s.z - 1) > 1e-6) return;
    bb.setFromObject(o); if (bb.max.y > 0.6) return;     // só o que é "chão" (lajes, canteiros, bases)
    caixas.push({ o, x0: bb.min.x, x1: bb.max.x, z0: bb.min.z, z1: bb.max.z, top: bb.max.y, area: (bb.max.x - bb.min.x) * (bb.max.z - bb.min.z) });
  });
  const ajustes = [], baixados = new Set();
  for (let i = 0; i < caixas.length; i++) for (let j = i + 1; j < caixas.length; j++) {
    const a = caixas[i], b = caixas[j];
    if (Math.abs(a.top - b.top) > 0.0015) continue;
    const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), oz = Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0);
    if (ox <= 1e-3 || oz <= 1e-3) continue;
    const menor = a.area <= b.area ? a : b;
    if (baixados.has(menor)) continue;
    baixados.add(menor); menor.o.position.y -= passo * (1 + ajustes.length % 3);   // 3, 6 ou 9 mm: nunca dois no mesmo nível
    ajustes.push({ top: +menor.top.toFixed(3), sobreposicao: [+ox.toFixed(2), +oz.toFixed(2)], x: [+menor.x0.toFixed(2), +menor.x1.toFixed(2)], z: [+menor.z0.toFixed(2), +menor.z1.toFixed(2)] });
  }
  return ajustes;
}
