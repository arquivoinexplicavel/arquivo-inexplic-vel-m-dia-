// Fundo urbano compartilhado: prédios com fachada de janelas (acesas conforme o horário) e skyline que vira silhueta na névoa.
// Usado pelo apartamento e pelo café (vistos pela janela), pela praça e pelo beco (atrás das copas/paredes).
// Determinístico (rng do kit) e sem verde: paredes em rosados/ocres/lilases, vidro azul/anil.
import * as THREE from 'three';

export const PALETA = ['#d8a090', '#b8788a', '#c89a6a', '#9a7aa8', '#e0b090', '#a86a7a', '#8a8ac0', '#d0a8a0', '#c0805a'];

// um prédio com a frente voltada para +z (gire o grupo para outras direções). Origem = centro da base da frente.
// corNaTextura: a cor do prédio vai para a PAREDE da textura (material branco) em vez de multiplicar a fachada inteira. Sem isso, vidro azul x
// parede ocre = oliva escuro (G dominante) nas janelas de dia. Padrão false (look do Pacote 1 preservado); o Pacote 2 usa true.
export function predio(kit, L, parent, { x0, x1, y0 = 0, h, z = 0, prof = 12, cor = '#d8a090', seed = 100, acesas = 0.35, parede = '#f2e8ec', lados = true, corNaTextura = false }) {
  const { T, B, TX } = kit, grad = kit.grad;
  const w = x1 - x0, cols = Math.max(2, Math.round(w / 1.7)), rows = Math.max(2, Math.round((h - 0.5) / 2.6));
  const { map, emissiveMap } = TX.fachadaTex(seed, { cols, rows, parede: corNaTextura ? cor : parede, acesas: acesas * L.janelas, vidro: L.vidro, brilho: L.vidroBrilho });
  const front = new THREE.MeshToonMaterial({ color: corNaTextura ? '#ffffff' : cor, gradientMap: grad, map, emissive: 0xffffff, emissiveMap, emissiveIntensity: 1 });
  const side = T(cor), top = T('#6a5a7a');
  B(parent, x0, x1, y0, y0 + h, z - prof, z, [side, side, top, top, front, side], { cast: false, recv: lados });
  B(parent, x0 - 0.08, x1 + 0.08, y0 + h - 0.12, y0 + h + 0.2, z - prof, z + 0.35, T('#efdcc8'), { cast: false });   // platibanda
}

// fila de prédios lado a lado (ex.: do outro lado da rua). opts.virar = rotação Y do conjunto; opts.centro = [cx, cz] (centro da fila)
export function fila(kit, L, parent, { n = 8, larg = [5, 9], alt = [14, 30], y0 = 0, seed = 200, z = 0, x0 = -40, prof = 12, acesas = 0.35, jitterZ = 0.6, corNaTextura = false } = {}) {
  const { R } = kit; let x = x0;
  for (let i = 0; i < n; i++) {
    const w = larg[0] + R() * (larg[1] - larg[0]), h = alt[0] + R() * (alt[1] - alt[0]);
    predio(kit, L, parent, { x0: x, x1: x + w, y0, h, z: z + (R() - 0.5) * jitterZ, prof, cor: PALETA[(seed + i * 5) % PALETA.length], seed: seed + i, acesas, corNaTextura });
    x += w + 0.1 + R() * 0.8;
  }
  return x;
}
