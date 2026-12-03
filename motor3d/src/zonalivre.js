// Checagem de ZONA LIVRE (Motor Cinema v2): a câmera já está posicionada no quadro `t`; verifica se
//   1) algum objeto de CENÁRIO/ADEREÇO fica entre a câmera e o rosto/chapéu do personagem (raio câmera → rosto);
//   2) algum objeto de PRIMEIRO PLANO (mais perto que `dPrimeiro` metros da câmera) cobre as zonas do HUD: contador/título (terço superior)
//      e legenda (terço inferior);
//   3) o rosto cai dentro de uma zona de HUD (legenda em cima do rosto, contador em cima do chapéu).
// É uma checagem barata por raios (não é oclusão exata), pensada para rodar a cada ~0,4 s de cada shot (tools/zona_livre.js) e como aviso
// no render. Ignora: cartões de personagem, sprites, pontos, linhas e qualquer material transparente (vidro, halo, vapor, sombra de contato).
import * as THREE from 'three';

const rc = new THREE.Raycaster(), _o = new THREE.Vector3(), _d = new THREE.Vector3(), _p = new THREE.Vector3();
export const ZONAS_HUD = {
  topo: { x: [-0.85, 0.85], y: [0.38, 0.92] },       // contador / título (NDC: y +1 = topo)
  legenda: { x: [-0.85, 0.85], y: [-0.82, -0.33] },   // legenda de 1–3 palavras (terço inferior)
};

function obstaculos(scene) {
  const lista = [];
  scene.traverse((o) => {
    if (!o.isMesh || o.userData.cartao) return;
    for (let p = o; p; p = p.parent) if (!p.visible) return;
    const m = [].concat(o.material)[0];
    if (!m || m.transparent || m.opacity < 1 || m.side === THREE.BackSide) return;   // vidro, halo, vapor, sombra de contato e o domo do céu
    lista.push(o);
  });
  return lista;
}

// `rostos`: [{ nome, x, y, z }] pé do personagem no mundo (y = chão); os pontos de rosto/chapéu saem da altura 1,75 m do Polo.
export function checarZonaLivre(scene, camera, rostos, { dPrimeiro = 1.0, limiteHud = 0.3, grade = [7, 5] } = {}) {
  scene.updateMatrixWorld(true); camera.updateMatrixWorld(); camera.updateProjectionMatrix();   // sem render antes, meshes recém-criados/movidos ainda têm matrixWorld antigo (raios errados)
  const obs = obstaculos(scene), res = { tampado: [], hud: {}, rostoNaZona: [] };
  _o.setFromMatrixPosition(camera.matrixWorld);
  rc.camera = camera;
  for (const r of rostos) {
    // chapéu (topo), rosto (olhos) e queixo: três pontos
    for (const [nome, h] of (r.alt ? [['chapéu', r.alt.chapeu], ['rosto', r.alt.rosto], ['queixo', r.alt.queixo]] : [['chapéu', 1.7], ['rosto', 1.5], ['queixo', 1.34]])) {   // r.alt = alturas reais do cartão (episódios com atores de alturas diferentes)
      _p.set(r.x, r.y + h, r.z); _d.copy(_p).sub(_o); const dist = _d.length(); _d.normalize();
      rc.set(_o, _d); rc.near = 0.05; rc.far = Math.max(0.06, dist - 0.12);
      const hit = rc.intersectObjects(obs, false)[0];
      if (hit) res.tampado.push({ quem: r.nome, ponto: nome, objeto: hit.object.name || hit.object.parent?.name || hit.object.geometry?.type, dist: +hit.distance.toFixed(2), noRosto: +dist.toFixed(2), em: hit.point.toArray().map(v => +v.toFixed(2)), mat: [].concat(hit.object.material)[0].type + '#' + [].concat(hit.object.material)[0].color?.getHexString() });
    }
    // o rosto está sob alguma zona de HUD?
    _p.set(r.x, r.y + (r.alt ? r.alt.rosto : 1.5), r.z).project(camera);
    for (const [nome, z] of Object.entries(ZONAS_HUD)) if (_p.x > z.x[0] && _p.x < z.x[1] && _p.y > z.y[0] && _p.y < z.y[1] && _p.z < 1) res.rostoNaZona.push({ quem: r.nome, zona: nome, ndc: [+_p.x.toFixed(2), +_p.y.toFixed(2)] });
  }
  // primeiro plano sobre o HUD
  for (const [nome, z] of Object.entries(ZONAS_HUD)) {
    let n = 0, tot = 0, perto = null;
    for (let i = 0; i < grade[0]; i++) for (let j = 0; j < grade[1]; j++) {
      const x = z.x[0] + (z.x[1] - z.x[0]) * (i + 0.5) / grade[0], y = z.y[0] + (z.y[1] - z.y[0]) * (j + 0.5) / grade[1];
      rc.setFromCamera({ x, y }, camera); rc.near = 0.05; rc.far = dPrimeiro;
      tot++; const hit = rc.intersectObjects(obs, false)[0];
      if (hit) { n++; perto = perto || { objeto: hit.object.name || hit.object.parent?.name || hit.object.geometry?.type, dist: +hit.distance.toFixed(2) }; }
    }
    res.hud[nome] = { cobertura: +(n / tot).toFixed(2), exemplo: perto };
  }
  res.ok = !res.tampado.length && Object.values(res.hud).every(h => h.cobertura <= limiteHud);
  return res;
}
