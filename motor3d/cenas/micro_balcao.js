// MICRO-CENÁRIO de exemplo — "guichê" (balcão de atendimento) para 1–2 ângulos de UM shot. Modelo do padrão leve descrito em motor3d/LEIAME.md
// (seção "Micro-cenários"): sala() + kit + dicas `pbr` + 1 luz com sombra, ~40 linhas, os 3 horários de graça (iluminacao.js + Visual v3).
// Convenções: 1 u = 1 m; atendente atrás do balcão em z = -1.2; câmera/Polo no lado +z. ZERO verde (paleta ocre/vinho/creme).
import * as THREE from 'three';
import * as TX from '../src/texturas.js';
import { sala } from './sala.js';

export const meta = {
  nome: 'micro_balcao', titulo: 'Guichê (micro-cenário de exemplo)', micro: true,
  chao: 0, palco: { x: 0.0, z: 0.9 },
  limites: { x: [-2.3, 2.3], y: [0.1, 2.6], z: [-1.0, 2.3] },
  rng: 4501,
  luz: {
    alvo: [0, 1, 0], sol: { dia: [0.6, 0.7, 0.5], entardecer: [0.9, 0.3, 0.4], noite: [0.5, 0.6, 0.6] },
    sombra: { meia: 5, mapa: 1024, near: 1, far: 30, normalBias: 0.03 }, hemiK: 0.6, luzMin: 0.7, lua: true,
    ambiente: { dia: ['#fff0e0', 0.5], entardecer: ['#ffd2b8', 0.4], noite: ['#8a7ab8', 0.35] },
  },
};

export function construir({ scene, kit, L }) {
  const { T, B, cil, esf, halo } = kit, g = new THREE.Group(); scene.add(g);
  const madeira = TX.madeiraTex(), tabuas = TX.tabuasTex(), luzes = {};
  // casca: 5 x 4 x 2,8 m (a parede do fundo é a do guichê; uma janela alta à direita deixa o sol entrar)
  sala(kit, g, { x0: -2.5, x1: 2.5, z0: -2.0, z1: 2.5, H: 2.8,
    mats: { fundo: T('#d8785c', { pbr: 'parede' }), esq: T('#e8a878', { pbr: 'parede' }), dir: T('#e8a878', { pbr: 'parede' }), frente: T('#e8a878', { pbr: 'parede' }), teto: T('#f2e0c8', { pbr: 'parede' }) },
    vaos: { dir: [{ z0: 0.2, z1: 1.8, y0: 1.2, y1: 2.5 }] } });
  B(g, -2.5, 2.5, 0, 0.02, -2.0, 2.5, T('#ffffff', { map: tabuas }), { tile: 1.6, cast: false });                  // piso de tábuas (PBR: veio + brilho desigual)
  // balcão de madeira com tampo de mármore e vidro de proteção
  B(g, -1.9, 1.9, 0, 1.0, -1.35, -1.05, T('#7a4a3a', { map: madeira }), { tile: 0.8 });
  B(g, -1.95, 1.95, 1.0, 1.05, -1.4, -0.95, T('#f2e4dc', { pbr: 'marmore' }));
  const vid = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.8), new THREE.MeshBasicMaterial({ color: 0xe4eeff, transparent: true, opacity: 0.08, depthWrite: false })); vid.position.set(0, 1.45, -1.0); g.add(vid);   // vira vidro PBR no v3
  for (const x of [-1.1, 1.1]) B(g, x - 0.02, x + 0.02, 1.05, 1.85, -1.02, -0.98, T('#cfc6dc', { pbr: 'metal' }));
  // sinaleira e carimbo (pistas de escala e foco)
  cil(g, 0.05, 0.05, 0.02, T('#d8a84a', { pbr: 'metal' }), 0.6, 1.065, -1.1, 14); esf(g, 0.04, T('#c8383c', { pbr: 'esmalte' }), 0.6, 1.1, -1.1);
  // lâmpada pendente com SpotLight (sombra real) + halo: a "luz de cena" deste micro-set
  const pend = new THREE.Group(); pend.position.set(0, 2.45, 0.3); g.add(pend);
  cil(pend, 0.006, 0.006, 0.35, T('#2a2236'), 0, 0.17, 0, 6);
  cil(pend, 0.07, 0.22, 0.2, T('#d8584a', { pbr: 'esmalte', emissive: new THREE.Color('#ffb868'), emissiveIntensity: 0.25 * L.K }), 0, -0.02, 0, 22, { aberto: true });
  esf(pend, 0.05, kit.Basic(L.lampada('#fff0c0', '#d8c8b0')), 0, -0.08, 0, 1, 1, 1, [10, 8]).castShadow = false; halo(pend, 0, -0.08, 0, 1.2, 0.6 * L.K);
  const sp = new THREE.SpotLight(0xffb468, 14 * L.K, 8, Math.PI / 3, 0.7, 2); sp.position.set(0, 2.4, 0.3); sp.target.position.set(0, 0, 0.3);
  sp.castShadow = L.K > 0.2; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.0006; sp.shadow.normalBias = 0.03; sp.shadow.camera.near = 0.3; sp.shadow.camera.far = 8;
  g.add(sp, sp.target); luzes.pendente = sp;
  return { luzes };
}
