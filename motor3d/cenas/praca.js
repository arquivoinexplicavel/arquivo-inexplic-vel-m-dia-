// Cenário "Praça" — praça/parque 3D. Caminho central de pedra levando ao coreto ao fundo (praça circular, 8 colunas, teto em cúpula),
// bancos de madeira e ferro, postes de luz quente, canteiros, arbustos e árvores VOLUMÉTRICAS (tronco + galhos + copa de 7-10 blobs
// facetados) com folhagem em OCRE, CORAL e VINHO — zero verde — projetando sombra no caminho. Chão de terra ocre com folhas secas.
// Atrás das árvores: prédios da cidade na névoa. Convenções: 1 u = 1 m; o caminho corre ao longo de -Z; coreto em z = -16.
import * as THREE from 'three';
import * as TX from '../src/texturas.js';
import { fila } from './fundo.js';

export const meta = {
  nome: 'praca', titulo: 'Praça do Coreto',
  chao: 0.04, palco: { x: 0.0, z: 0.0 },                      // 0,04 = topo das lajes do caminho
  limites: { x: [-14, 14], y: [0.08, 10], z: [-22, 12] },
  rng: 314,
  luz: {
    alvo: [0, 0.5, -4],
    sol: { dia: [-0.42, 0.8, 0.38], entardecer: [0.8, 0.27, 0.36], noite: [-0.4, 0.62, 0.5] },
    sombra: { meia: 17, mapa: 2048, near: 1, far: 70, normalBias: 0.05, radius: 2.5 },
    sombraNoite: false, lua: true, hemiK: { dia: 0.95, entardecer: 0.95, noite: 1.0 },
    fog: { near: 18, far: 130 },
  },
};

const COPAS = [['#d9704a', '#e8a03a', '#b8486a'], ['#e8a03a', '#d9704a', '#9a3a5a'], ['#b8486a', '#e8a03a', '#d9704a'], ['#9a3a5a', '#d9704a', '#e8a03a'], ['#e8785a', '#f0c46a', '#a83a58']];

export function construir({ scene, kit, L }) {
  const { grad, R, T, Basic, B, plano, cil, esf, cone, tubo, halo } = kit;
  const g = new THREE.Group(); scene.add(g);
  const luzes = {};
  const ferro = T('#2a2236'), ferroC = T('#3a3050'), madeira = TX.madeiraTex();

  // ------------------------------------------------------------------ chão de terra ocre com folhas, caminho de pedra, meio-fio
  plano(g, -90, 90, -90, 40, 0, T('#ffffff', { map: TX.chaoPracaTex() }), 5);
  const pedra = T('#ffffff', { map: TX.pedraTex() });
  B(g, -1.6, 1.6, 0, 0.04, -12, 16, pedra, { tile: 2.4, cast: false });                                       // caminho central
  for (const s of [-1, 1]) B(g, s * 1.6 - (s > 0 ? 0 : 0.14), s * 1.6 + (s > 0 ? 0.14 : 0), 0, 0.09, -12, 16, T('#c8b8c0', { map: TX.concretoTex() }), { tile: 1.2 });
  B(g, -9, 9, 0, 0.04, -8.8, -7.2, pedra, { tile: 2.4, cast: false });                                          // travessa
  // praça circular do coreto
  { const base = cil(g, 6.7, 6.7, 0.1, T('#c8b8c0', { map: TX.concretoTex() }), 0, 0.05, -17, 48); base.castShadow = false;
    const topo = cil(g, 6.4, 6.4, 0.12, T('#ffffff', { map: TX.pedraTex() }), 0, 0.06, -17, 48); topo.material.map.repeat.set(3, 3); topo.castShadow = false; }

  // ------------------------------------------------------------------ coreto (octogonal): base, degraus, 8 colunas, guarda-corpo, cúpula
  { const c = new THREE.Group(); c.position.set(0, 0, -17); g.add(c); const cor = T('#f2e4d0'), vinho = T('#8a2e48'), ocre = T('#e0a040');
    cil(c, 3.5, 3.6, 0.5, T('#d8c8c0'), 0, 0.25, 0, 8); cil(c, 3.3, 3.3, 0.06, T('#e8d8c8', { map: madeira }), 0, 0.53, 0, 8);
    for (let i = 0; i < 3; i++) B(c, -1.2, 1.2, 0.0 + i * 0.17, 0.17 + i * 0.17, 3.6 - i * 0.28 - 0.4, 3.6 - i * 0.28 + 0.2, T('#d8c8c0'));
    const n = 8, rc = 3.05;
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * Math.PI * 2 + Math.PI / n, x = Math.sin(a) * rc, z = Math.cos(a) * rc;
      cil(c, 0.09, 0.11, 2.45, cor, x, 0.56 + 1.225, z, 12); cil(c, 0.15, 0.15, 0.1, ocre, x, 0.6, z, 10); cil(c, 0.15, 0.15, 0.1, ocre, x, 3.0, z, 10);
      // balaústres entre colunas (exceto na entrada: z > 0 central)
      const b = (i + 1.5) / n * Math.PI * 2 + Math.PI / n, mx = (Math.sin(a) + Math.sin(b)) / 2 * rc, mz = (Math.cos(a) + Math.cos(b)) / 2 * rc;
      if (!(mz > 2.2)) { const ang = Math.atan2(Math.sin(b) - Math.sin(a), Math.cos(b) - Math.cos(a)); const rail = new THREE.Group(); rail.position.set(mx, 0.56, mz); rail.rotation.y = Math.PI / 2 - ang; c.add(rail); const len = 2 * rc * Math.sin(Math.PI / n) - 0.2;
        B(rail, -len / 2, len / 2, 0.85, 0.92, -0.04, 0.04, cor); for (let k = 0; k < 8; k++) B(rail, -len / 2 + 0.1 + k * (len - 0.2) / 7 - 0.015, -len / 2 + 0.1 + k * (len - 0.2) / 7 + 0.015, 0.05, 0.85, -0.015, 0.015, cor); }
    }
    cil(c, 3.75, 3.75, 0.16, ocre, 0, 3.12, 0, 8); cil(c, 3.0, 3.75, 0.5, vinho, 0, 3.45, 0, 8);                  // cornija e saia do telhado
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.0, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), vinho); dome.scale.y = 0.75; dome.position.y = 3.7; dome.castShadow = dome.receiveShadow = true; c.add(dome);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const r = B(c, -0.04, 0.04, 0, 2.2, -0.04, 0.04, ocre, { cast: false }); r.position.set(Math.sin(a) * 1.45, 4.95, Math.cos(a) * 1.45); r.rotation.set(Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9); r.rotation.order = 'YXZ'; }
    cil(c, 0.18, 0.18, 0.3, ocre, 0, 5.95, 0, 10); esf(c, 0.2, T('#e8a03a'), 0, 6.2, 0); cone(c, 0.08, 0.5, ocre, 0, 6.55, 0, 8);
    // luzes sob o teto: argola de lâmpadas quentes + ponto de luz
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), Basic(L.lampada())); b.position.set(Math.sin(a) * 2.7, 3.0, Math.cos(a) * 2.7); c.add(b); if (i % 2 === 0) halo(c, Math.sin(a) * 2.7, 3.0, Math.cos(a) * 2.7, 0.9, 0.5 * L.K); }
    const pl = new THREE.PointLight(0xffb468, 7 * L.K, 12, 2); pl.position.set(0, 2.6, 0); c.add(pl); luzes.coreto = pl; }

  // ------------------------------------------------------------------ postes de luz (iguais aos da rua) + bancos
  const poste = (x, z, luzReal, giro = 0) => {
    const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = giro; g.add(p);
    cil(p, 0.2, 0.26, 0.28, ferro, 0, 0.14, 0, 12); cil(p, 0.12, 0.2, 0.3, ferroC, 0, 0.43, 0, 12); cil(p, 0.065, 0.085, 3.0, ferroC, 0, 1.95, 0, 10); cil(p, 0.13, 0.13, 0.06, ferro, 0, 1.0, 0, 12);
    tubo(p, [[0, 3.45, 0], [-0.1, 3.72, 0], [-0.5, 3.78, 0], [-0.72, 3.62, 0]], 0.04, ferroC, 20, false);
    const lan = new THREE.Group(); lan.position.set(-0.75, 0, 0); p.add(lan);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.18, 6), ferro); hat.position.y = 3.78; lan.add(hat);
    const vidro = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.3, 6), Basic(L.lampada())); vidro.position.y = 3.52; lan.add(vidro); cil(lan, 0.17, 0.17, 0.04, ferro, 0, 3.34, 0, 6, { cast: false });
    halo(lan, 0, 3.52, 0, 2.8, 0.6 * L.K);
    if (luzReal) { const pl = new THREE.PointLight(0xffb870, 3.6 * L.K, 9, 2); pl.position.set(-0.75, 3.2, 0); p.add(pl); }
    return p;
  };
  poste(2.35, -1.5, true, 0); poste(-2.35, -5.5, true, Math.PI); poste(2.35, -11.2, false, 0); poste(-2.35, 5.5, false, Math.PI); poste(-2.35, -11.2, false, Math.PI); poste(2.35, 7.5, false, 0);
  { const luz = (L.K > 0.05) ? new THREE.SpotLight(0xffb870, 18 * L.K, 12, Math.PI / 4, 0.7, 2) : null; if (luz) { luz.position.set(1.6, 3.3, -1.5); luz.target.position.set(0.3, 0.5, -1.0); luz.castShadow = true; luz.shadow.mapSize.set(1024, 1024); luz.shadow.bias = -0.0006; luz.shadow.normalBias = 0.03; luz.shadow.camera.near = 0.6; luz.shadow.camera.far = 12; g.add(luz, luz.target); luzes.poste = luz; } }
  const banco = (x, z, ry) => {
    const b = new THREE.Group(); b.position.set(x, 0.04, z); b.rotation.y = ry; g.add(b); const wm = T('#b8643c', { map: madeira });
    for (let i = 0; i < 4; i++) B(b, -0.85, 0.85, 0.42, 0.47, -0.22 + i * 0.145, -0.22 + i * 0.145 + 0.12, wm);
    for (let i = 0; i < 3; i++) B(b, -0.85, 0.85, 0.62 + i * 0.16, 0.7 + i * 0.16, -0.27, -0.23, wm);
    for (const sx of [-0.75, 0.75]) { B(b, sx - 0.03, sx + 0.03, 0, 0.45, -0.2, -0.15, ferro); B(b, sx - 0.03, sx + 0.03, 0, 0.45, 0.28, 0.33, ferro); B(b, sx - 0.03, sx + 0.03, 0.44, 0.5, -0.25, 0.34, ferro); B(b, sx - 0.03, sx + 0.03, 0.45, 1.0, -0.28, -0.24, ferro); }
  };
  banco(-2.55, 3.0, Math.PI / 2); banco(2.55, -3.6, -Math.PI / 2); banco(-2.55, -3.0, Math.PI / 2); banco(2.55, 5.5, -Math.PI / 2); banco(-2.55, -9.8, Math.PI / 2); banco(2.55, -10.5, -Math.PI / 2);
  // lixeira e bebedouro
  cil(g, 0.24, 0.2, 0.7, T('#c8584c'), 2.0, 0.39, 1.8, 14); cil(g, 0.26, 0.26, 0.06, ferro, 2.0, 0.77, 1.8, 14);

  // ------------------------------------------------------------------ árvores volumétricas (tronco cônico + galhos em tubo + copa de blobs facetados)
  const arvore = (x, z, esc, paleta, alt = 3.4) => {
    const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(esc); t.rotation.y = R() * 6.28; g.add(t); const tronco = T('#6a4034');
    cil(t, 0.17, 0.34, alt, tronco, 0, alt / 2, 0, 9); cil(t, 0.5, 0.6, 0.05, T('#4a3248'), 0, 0.02, 0, 12).castShadow = false;
    const n = 7 + ((R() * 4) | 0), cx = [], cy = alt + 1.0;
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + R(), len = 1.2 + R() * 0.8; tubo(t, [[0, alt * 0.7, 0], [Math.cos(a) * len * 0.5, alt * 0.9, Math.sin(a) * len * 0.5], [Math.cos(a) * len, alt * 1.12, Math.sin(a) * len]], 0.07, tronco, 8); }
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 + R() * 0.8, rr = k === 0 ? 0 : 0.9 + R() * 1.1, r = k === 0 ? 1.7 : 0.9 + R() * 0.75;
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), T(paleta[k % paleta.length]));
      m.position.set(Math.cos(a) * rr, cy + (R() - 0.3) * 1.2 + (k === 0 ? 0.6 : 0), Math.sin(a) * rr); m.rotation.set(R() * 3, R() * 3, 0); m.castShadow = m.receiveShadow = true; t.add(m);
    }
  };
  arvore(-5.2, -2.4, 1.35, COPAS[0], 3.6); arvore(5.6, -5.5, 1.3, COPAS[1], 3.4); arvore(-6.5, 4.5, 1.2, COPAS[2]); arvore(6.2, 3.2, 1.15, COPAS[3]); arvore(-5.4, -10.5, 1.3, COPAS[4]); arvore(5.4, -12.2, 1.35, COPAS[0]);
  for (let i = 0; i < 18; i++) { const side = i % 2 ? 1 : -1, x = side * (8 + R() * 18), z = 10 - R() * 44; if (Math.hypot(x, z + 17) < 8.5) continue; arvore(x, z, 1.0 + R() * 0.7, COPAS[i % COPAS.length], 3 + R() * 1.4); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; const x = Math.sin(a) * 9.2, z = -17 + Math.cos(a) * 9.2; if (z > -9) continue; arvore(x, z, 1.1 + R() * 0.3, COPAS[(i + 2) % COPAS.length], 3.2); }
  // arbustos baixos e canteiros de flores (coral / ocre / vinho)
  const arbusto = (x, z, r, cores) => { for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * (0.6 + R() * 0.4), 1), T(cores[k % cores.length])); m.position.set(x + (R() - 0.5) * r * 1.3, r * 0.5, z + (R() - 0.5) * r * 1.3); m.castShadow = m.receiveShadow = true; g.add(m); } };
  for (const [x, z] of [[-3.4, 0.5], [3.5, -2.6], [-3.6, -8.0], [3.7, -8.2], [-3.3, 8.0], [3.4, 9.5]]) arbusto(x, z, 0.65, ['#b8486a', '#d9704a', '#9a3a5a']);
  const canteiro = (x, z, w, d) => { B(g, x - w / 2, x + w / 2, 0, 0.16, z - d / 2, z + d / 2, T('#c8b8c0', { map: TX.concretoTex() }), { tile: 1 }); B(g, x - w / 2 + 0.06, x + w / 2 - 0.06, 0.14, 0.18, z - d / 2 + 0.06, z + d / 2 - 0.06, T('#5a3a38'), { cast: false });
    const cores = ['#e8785a', '#f0c46a', '#a83a58', '#e8a03a', '#d8584a']; for (let i = 0; i < 26; i++) esf(g, 0.07 + R() * 0.04, T(cores[i % 5]), x + (R() - 0.5) * (w - 0.3), 0.3 + R() * 0.12, z + (R() - 0.5) * (d - 0.3)); };
  canteiro(-3.6, 1.8, 1.3, 2.4); canteiro(3.6, 0.6, 1.3, 2.6); canteiro(-3.7, -6.0, 1.2, 2.0); canteiro(3.8, -6.2, 1.2, 2.0);

  // ------------------------------------------------------------------ a cidade atrás das árvores (na névoa)
  const fundo = new THREE.Group(); scene.add(fundo);
  fila(kit, L, fundo, { n: 10, larg: [8, 14], alt: [14, 30], y0: 0, seed: 700, z: -55, x0: -70, prof: 14, acesas: 0.4, jitterZ: 6, corNaTextura: L.dia });
  fila(kit, L, fundo, { n: 8, larg: [10, 16], alt: [34, 62], y0: 0, seed: 800, z: -95, x0: -90, prof: 16, acesas: 0.3, jitterZ: 10, corNaTextura: L.dia });
  return { luzes };
}
