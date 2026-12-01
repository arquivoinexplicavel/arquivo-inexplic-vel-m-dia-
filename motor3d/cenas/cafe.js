// Cenário "Café" — o café do bairro em 3D. Salão de 8 x 7,5 x 3,2 m: piso xadrez vermelho/branco em 3D (ladrilhos instanciados com
// rejunte), balcão de mármore com vitrine de pães e máquina de café, mesas redondas e cadeiras bentwood com espaço livre no centro para
// câmera circular, luminárias pendentes com luz quente real e uma vitrine de vidro (parede direita) dando para a rua lá fora
// (calçada, árvore, poste, carro estacionado e prédios do outro lado).
// Convenções: 1 u = 1 m; balcão na parede do fundo (z = -4); vitrine/porta na parede direita (x = +4). ZERO verde.
import * as THREE from 'three';
import * as TX from '../src/texturas.js';
import { fila } from './fundo.js';

export const meta = {
  nome: 'cafe', titulo: 'Café do bairro',
  chao: 0, palco: { x: 0.3, z: -0.2 },
  limites: { x: [-3.7, 3.7], y: [0.08, 3.0], z: [-2.9, 3.3] },
  rng: 77,
  luz: {
    alvo: [0, 1, 0],
    sol: { dia: [0.78, 0.6, 0.12], entardecer: [0.9, 0.26, 0.3], noite: [0.7, 0.5, 0.3] },
    sombra: { meia: 9, mapa: 2048, near: 1, far: 50, normalBias: 0.04 },
    sombraNoite: true, lua: true, hemiK: { dia: 0.5, entardecer: 0.55, noite: 0.7 }, solK: { dia: 1.0, entardecer: 1.0, noite: 1.1 },
    luzMin: 0.55, fog: { near: 40, far: 170 },
    ambiente: { dia: ['#fff0e0', 0.55], entardecer: ['#ffd2b8', 0.4], noite: ['#8a7ab8', 0.4] },
  },
};

const X0 = -4, X1 = 4, Z0 = -4, Z1 = 3.5, H = 3.2, ESP = 0.2;

export function construir({ scene, kit, L }) {
  const { grad, R, T, Basic, B, plano, cil, esf, cone, toro, caixaR, halo } = kit;
  const g = new THREE.Group(); scene.add(g);
  const luzes = {}, spots = [];
  const madeira = TX.madeiraTex(), azulejo = TX.azulejoTex();
  const branco = T('#f6ece0'), cobre = T('#c8884a', { pbr: 'metal' }), madEsc = T('#7a4a3a', { map: madeira }), vinho = T('#8a2e48', { map: madeira });
  const paredeBase = T('#e8a878', { pbr: 'parede' }), paredeFundo = T('#d8785c', { pbr: 'parede' });

  // ------------------------------------------------------------------ piso xadrez 3D: rejunte + 16 x 15 ladrilhos instanciados (com leve variação)
  plano(g, X0, X1, Z0, Z1, 0.001, T('#4a2c36'));
  B(g, X0 - ESP, X1 + ESP, -0.3, 0, Z0 - ESP, Z1 + ESP, T('#5a4650'), { cast: false });
  { const nx = 16, nz = 15, t = 0.5, geo = new THREE.BoxGeometry(t - 0.028, 0.034, t - 0.028);
    const inst = new THREE.InstancedMesh(geo, T('#ffffff', { pbr: 'ladrilho' }), nx * nz); inst.receiveShadow = true; inst.castShadow = false;
    const m = new THREE.Matrix4(), c = new THREE.Color(), vermelho = new THREE.Color('#c8383c'), creme = new THREE.Color('#f6ecdc');
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      m.makeTranslation(X0 + (i + 0.5) * t, 0.017, Z0 + (j + 0.5) * t); inst.setMatrixAt(j * nx + i, m);
      c.copy((i + j) % 2 ? creme : vermelho).multiplyScalar(0.94 + R() * 0.1); inst.setColorAt(j * nx + i, c);
    }
    g.add(inst); }

  // ------------------------------------------------------------------ casca
  const pared = (x0, x1, y0, y1, z0, z1, mat, tile = 1) => B(g, x0, x1, y0, y1, z0, z1, mat, { tile });
  pared(X0 - ESP, X1 + ESP, 0, H + 0.2, Z0 - ESP, Z0, paredeFundo);                                              // fundo
  pared(X0 - ESP, X0, 0, H + 0.2, Z0, Z1 + ESP, paredeBase);                                                       // esquerda
  pared(X0 - ESP, X1 + ESP, 0, H + 0.2, Z1, Z1 + ESP, paredeBase);                                                 // frente
  pared(X0, X1, H, H + 0.2, Z0, Z1, T('#f2e0c8', { pbr: 'parede' }), 1.5);                                                            // teto
  // parede direita = vitrine: pilares, peitoril, verga, e vãos de vidro + porta
  const WY0 = 0.55, WY1 = 2.75, GZ0 = -3.2, GZ1 = 1.75, PZ0 = 2.0, PZ1 = 2.95;
  pared(X1, X1 + ESP, 0, H + 0.2, Z0 - ESP, GZ0, paredeBase); pared(X1, X1 + ESP, 0, H + 0.2, GZ1, PZ0, paredeBase); pared(X1, X1 + ESP, 0, H + 0.2, PZ1, Z1 + ESP, paredeBase);
  pared(X1, X1 + ESP, 0, WY0, GZ0, GZ1, vinho, 0.8); pared(X1, X1 + ESP, WY1, H + 0.2, GZ0, GZ1, paredeBase);
  pared(X1, X1 + ESP, 2.35, H + 0.2, PZ0, PZ1, paredeBase);
  const vid = (z0, z1, y0, y1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, y1 - y0), new THREE.MeshBasicMaterial({ color: 0xe4eeff, transparent: true, opacity: 0.07, depthWrite: false })); m.rotation.y = -Math.PI / 2; m.position.set(X1 + 0.1, (y0 + y1) / 2, (z0 + z1) / 2); g.add(m); };
  vid(GZ0, GZ1, WY0, WY1); vid(PZ0, PZ1, 0.05, 2.35);
  const esq = T('#2a1a26', { pbr: 'metal' });                                                                                        // esquadrias escuras
  const mont = (y0, y1, z0, z1, dx = 0.05) => B(g, X1 + 0.05 - dx, X1 + 0.05 + dx, y0, y1, z0, z1, esq);
  for (let z = GZ0; z <= GZ1 + 1e-6; z += (GZ1 - GZ0) / 3) mont(WY0, WY1, z - 0.03, z + 0.03);
  mont(WY0, WY0 + 0.05, GZ0, GZ1); mont(WY1 - 0.05, WY1, GZ0, GZ1); mont(2.0, 2.05, GZ0, GZ1);
  mont(0.0, 2.35, PZ0 - 0.0, PZ0 + 0.06); mont(0.0, 2.35, PZ1 - 0.06, PZ1); mont(2.28, 2.35, PZ0, PZ1); mont(0.0, 0.14, PZ0, PZ1); mont(1.0, 1.05, PZ0, PZ1);
  B(g, X1 - 0.1, X1 + 0.02, 1.0, 1.04, PZ0 + 0.1, PZ0 + 0.46, T('#d8a84a'), { cast: false });                       // puxador
  // sanca/rodapé
  B(g, X0, X1, H - 0.14, H, Z0, Z0 + 0.14, branco, { cast: false }); B(g, X0, X0 + 0.14, H - 0.14, H, Z0, Z1, branco, { cast: false }); B(g, X0, X1, H - 0.14, H, Z1 - 0.14, Z1, branco, { cast: false });
  for (const z of [-3.0, -1.0, 1.0, 3.0]) B(g, X0, X1, H - 0.2, H, z - 0.11, z + 0.11, madEsc, { cast: false });   // vigas de madeira
  // lambri de azulejo branco "metrô" na parede esquerda e atrás do balcão
  B(g, X0, X0 + 0.03, 0, 1.25, Z0, Z1, T('#fff6ee', { map: azulejo }), { tile: 1.0 }); B(g, X0, X0 + 0.06, 1.25, 1.3, Z0, Z1, T('#8a2e48'), { cast: false });
  B(g, X0, X1, 0, 1.45, Z0, Z0 + 0.03, T('#fff6ee', { map: azulejo }), { tile: 1.0 }); B(g, X0, X1, 1.45, 1.5, Z0, Z0 + 0.06, T('#8a2e48'), { cast: false });

  // ------------------------------------------------------------------ rua lá fora (vista pela vitrine)
  const fora = new THREE.Group(); scene.add(fora);
  const calc = T('#ffffff', { map: TX.calcadaTex() }), asf = T('#ffffff', { map: TX.asfaltoTex() });
  plano(fora, X1 + ESP, 7.0, -60, 60, -0.02, calc, 2.2); B(fora, 7.0, 7.25, -0.18, -0.02, -60, 60, T('#cfc6dc'), { cast: false }); plano(fora, 7.25, 14, -60, 60, -0.18, asf, 4);
  for (let z = -56; z < 56; z += 4.4) plano(fora, 10.6, 10.75, z, z + 2.0, -0.17, Basic('#f4d890'));
  B(fora, X1 + ESP, 7.0, -0.3, -0.02, -60, 60, T('#a79cb8'), { cast: false });
  { const pf = new THREE.Group(); pf.position.set(17.5, 0, 0); pf.rotation.y = -Math.PI / 2; fora.add(pf);   // frente dos prédios aponta para -x (para a vitrine)
    fila(kit, L, pf, { n: 12, larg: [6, 11], alt: [11, 22], y0: -0.18, seed: 600, z: 0, x0: -52, prof: 12, acesas: 0.4, jitterZ: 0.5 }); }
  // árvore da calçada (copa volumosa em ocre/coral/vinho) e poste
  { const arv = new THREE.Group(); arv.position.set(5.6, -0.02, -2.4); fora.add(arv);
    cil(arv, 0.1, 0.16, 2.8, T('#6a4034'), 0, 1.4, 0, 8); cil(arv, 0.5, 0.55, 0.06, T('#4a3248'), 0, 0.03, 0, 12);
    [[0, 3.6, 0, 1.25, '#d9704a'], [0.9, 3.2, 0.4, 0.9, '#e8a03a'], [-0.85, 3.3, -0.3, 0.95, '#b8486a'], [0.1, 4.3, 0.1, 0.9, '#e8a03a'], [0.0, 3.1, 0.9, 0.8, '#d9704a']].forEach(([x, y, z, r, c]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), T(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; arv.add(m); });
    const pt = (z) => { const p = new THREE.Group(); p.position.set(6.2, -0.02, z); fora.add(p); const fe = T('#3a3050', { pbr: 'metal' });
      cil(p, 0.22, 0.28, 0.3, T('#2a2236'), 0, 0.15, 0, 12); cil(p, 0.07, 0.09, 3.4, fe, 0, 1.9, 0, 10);
      const vl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.36, 6), Basic(L.lampada())); vl.position.y = 3.75; p.add(vl); cil(p, 0.0, 0.34, 0.2, T('#2a2236'), 0, 4.03, 0, 6); halo(p, 0, 3.75, 0, 2.8, 0.6 * L.K);
      if (L.K > 0.4) { const pl = new THREE.PointLight(0xffb870, 2.0 * L.K, 7, 2); pl.position.set(-0.2, 3.5, 0); p.add(pl); } };
    pt(-6.5); pt(5.0); }
  { // carro estacionado (low-poly arredondado, coral)
    const car = new THREE.Group(); car.position.set(8.9, -0.18, -1.4); fora.add(car); const cor = T('#d8584a'), vidroC = T('#3a3a68'), pneu = T('#2a2236');
    caixaR(car, 1.75, 0.55, 4.2, 0.2, cor, 0, 0.55, 0); caixaR(car, 1.55, 0.5, 2.1, 0.22, cor, 0, 1.05, -0.1); caixaR(car, 1.58, 0.36, 1.9, 0.14, vidroC, 0, 1.08, -0.1);
    for (const [x, z] of [[-0.85, -1.3], [0.85, -1.3], [-0.85, 1.3], [0.85, 1.3]]) { const w = cil(car, 0.34, 0.34, 0.22, pneu, x, 0.34, z, 16); w.rotation.z = Math.PI / 2; }
    for (const x of [-0.6, 0.6]) esf(car, 0.13, Basic(L.lampada('#fff0c0', '#d8d0c0')), x, 0.62, 2.12, 1, 1, 0.5); }
  // toldo listrado externo sobre a vitrine
  { const n = 10, w = 5.6 / n; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, w), T(i % 2 ? '#f6ecdc' : '#c8383c')); m.position.set(X1 + ESP + 0.65, 2.95, GZ0 + w * (i + 0.5) + 0.1); m.rotation.z = 0.18; m.castShadow = true; fora.add(m); } }

  // ------------------------------------------------------------------ balcão de mármore + painel de ripas + banquetas
  const BZ0 = -3.1, BZ1 = -2.35, BX0 = -3.8, BX1 = 2.8;
  B(g, BX0, BX1, 0, 0.98, BZ1 - 0.06, BZ1, vinho, { tile: 0.8 }); for (let x = BX0 + 0.12; x < BX1; x += 0.16) B(g, x, x + 0.025, 0.1, 0.9, BZ1, BZ1 + 0.02, T('#6a1e38'), { cast: false });   // ripas
  B(g, BX0, BX1, 0, 0.98, BZ0, BZ1 - 0.06, T('#5a2236'));
  B(g, BX0 - 0.04, BX1 + 0.04, 0.98, 1.03, BZ0 - 0.04, BZ1 + 0.07, T('#f2e4dc', { pbr: 'marmore' }));                                    // tampo de mármore
  cil(g, 0.025, 0.025, BX1 - BX0, T('#d8a84a', { pbr: 'metal' }), 0, 0.14, BZ1 + 0.1, 8).rotation.z = Math.PI / 2;                      // apoio de pés (latão)
  for (let i = 0; i < 4; i++) { const sx = -2.7 + i * 1.0, sz = -1.8;
    cil(g, 0.025, 0.025, 0.62, T('#cfc6dc'), sx, 0.33, sz, 8); cil(g, 0.2, 0.2, 0.03, T('#cfc6dc'), sx, 0.015, sz, 16); cil(g, 0.18, 0.17, 0.08, T(i % 2 ? '#e8785a' : '#e8a03a'), sx, 0.68, sz, 18); }
  // máquina de café
  { const mx = -2.55, my = 1.03, mz = -2.75, corpo = T('#e8d8c4'), cromo = T('#cfc8dc', { pbr: 'metal' });
    caixaR(g, 0.75, 0.46, 0.5, 0.04, T('#c8383c'), mx, my + 0.23, mz); caixaR(g, 0.7, 0.05, 0.46, 0.02, cromo, mx, my + 0.485, mz);
    for (const dx of [-0.2, 0.2]) { cil(g, 0.045, 0.045, 0.07, cromo, mx + dx, my + 0.16, mz + 0.27, 12); B(g, mx + dx - 0.015, mx + dx + 0.015, my + 0.14, my + 0.16, mz + 0.3, mz + 0.42, T('#2a1a26')); cil(g, 0.035, 0.03, 0.055, T('#f6ecdc'), mx + dx, my + 0.05, mz + 0.33, 12); }
    kit.tubo(g, [[mx + 0.3, my + 0.3, mz + 0.22], [mx + 0.36, my + 0.2, mz + 0.34], [mx + 0.34, my + 0.1, mz + 0.4]], 0.012, cromo, 10);
    for (let i = 0; i < 4; i++) cil(g, 0.04, 0.032, 0.05, corpo, mx - 0.24 + i * 0.16, my + 0.535, mz, 12);                                     // xícaras no topo
    caixaR(g, 0.22, 0.4, 0.22, 0.03, T('#2a1a26'), -1.75, my + 0.2, -2.8); cone(g, 0.1, 0.16, T('#e8d8c4'), -1.75, my + 0.48, -2.8, 12); }   // moedor
  // vitrine de pães sobre o balcão
  { const vx = 0.3, vz = -2.72, vw = 1.7, vd = 0.55, vy = 1.03; const met = T('#cfc8dc', { pbr: 'metal' });
    B(g, vx - vw / 2, vx + vw / 2, vy, vy + 0.05, vz - vd / 2, vz + vd / 2, T('#3a2630'));
    for (const [x, z] of [[-vw / 2, -vd / 2], [vw / 2, -vd / 2], [-vw / 2, vd / 2], [vw / 2, vd / 2]]) B(g, vx + x - 0.02, vx + x + 0.02, vy, vy + 0.62, vz + z - 0.02, vz + z + 0.02, met);
    B(g, vx - vw / 2, vx + vw / 2, vy + 0.6, vy + 0.64, vz - vd / 2, vz + vd / 2, met);
    for (const y of [0.3, 0.45]) { const sh = B(g, vx - vw / 2 + 0.02, vx + vw / 2 - 0.02, vy + y, vy + y + 0.015, vz - vd / 2 + 0.02, vz + vd / 2 - 0.02, T('#f6ecdc')); sh.castShadow = false; }
    const vidroV = new THREE.Mesh(new THREE.BoxGeometry(vw, 0.55, vd), new THREE.MeshBasicMaterial({ color: 0xe4eeff, transparent: true, opacity: 0.07, depthWrite: false })); vidroV.position.set(vx, vy + 0.32, vz); g.add(vidroV);
    const bread = ['#c8803c', '#e0a050', '#a4602c', '#d89048'];
    for (let n = 0; n < 3; n++) { const y = vy + 0.05 + n * 0.15 + (n ? 0.015 : 0);
      for (let i = 0; i < 6; i++) { const x = vx - vw / 2 + 0.2 + i * (vw - 0.4) / 5, k = (i + n) % 4, z = vz + (i % 2 ? 0.08 : -0.08);
        if (k === 0) esf(g, 0.1, T(bread[(i + n) % 4]), x, y + 0.045, z, 1.4, 0.7, 0.9);                                                     // pão
        else if (k === 1) { const c = cil(g, 0.035, 0.035, 0.42, T('#d89048'), x, y + 0.04, z, 8); c.rotation.z = Math.PI / 2; c.rotation.y = 0.3; }  // baguete
        else if (k === 2) toro(g, 0.06, 0.028, Math.PI * 1.3, T('#e0a050'), x, y + 0.04, z, [Math.PI / 2, 0, i]);                              // croissant
        else { toro(g, 0.055, 0.03, Math.PI * 2, T('#e8a060'), x, y + 0.035, z, [Math.PI / 2, 0, 0]); toro(g, 0.055, 0.012, Math.PI * 2, T('#e8708a'), x, y + 0.062, z, [Math.PI / 2, 0, 0]); } }   // rosquinha de glacê rosa
    }
    cil(g, 0.16, 0.16, 0.1, T('#f6dcdc'), vx - 0.4, vy + 0.7, vz, 22); cil(g, 0.16, 0.16, 0.025, T('#d84a6a'), vx - 0.4, vy + 0.76, vz, 22); esf(g, 0.03, T('#a82a4a'), vx - 0.4, vy + 0.8, vz); }   // bolo com cereja em cima
  // caixa registradora e sino
  caixaR(g, 0.34, 0.2, 0.3, 0.03, T('#b8786a'), 2.25, 1.13, -2.75); B(g, 2.1, 2.4, 1.2, 1.4, -2.92, -2.88, T('#2a2236')); cil(g, 0.05, 0.06, 0.04, T('#d8a84a'), 2.55, 1.05, -2.6, 14);

  // ------------------------------------------------------------------ prateleiras atrás do balcão, lousa de cardápio, relógio, plantas
  const potes = ['#e8a03a', '#d8584a', '#8a2e48', '#f0c46a', '#e8785a'];
  for (const y of [1.65, 2.05]) { B(g, -3.9, -1.9, y, y + 0.04, Z0, Z0 + 0.32, madEsc); for (let i = 0; i < 9; i++) { const x = -3.7 + i * 0.22; if (i % 3 === 2) cil(g, 0.06, 0.06, 0.1, T('#f6ecdc'), x, y + 0.09, Z0 + 0.16, 12); else cil(g, 0.06, 0.06, 0.2 + (i % 2) * 0.06, T(potes[(i + (y > 1.8 ? 2 : 0)) % potes.length]), x, y + 0.14, Z0 + 0.16, 12); } }
  { const lousa = new THREE.Group(); lousa.position.set(0.3, 2.45, Z0 + 0.04); g.add(lousa); const w = 0.86, h = 1.075;
    B(lousa, -w / 2 - 0.05, w / 2 + 0.05, -h / 2 - 0.05, h / 2 + 0.05, 0, 0.04, T('#8a5238', { map: madeira }));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: TX.lousaTex(), gradientMap: grad })); f.position.z = 0.045; lousa.add(f); }
  planta_(kit, g, -3.45, -1.0, 1.4, ['#d9704a', '#e8a03a', '#b8486a']); planta_(kit, g, 3.5, 3.0, 1.2, ['#e8a03a', '#9a3a5a']); planta_(kit, g, -3.4, 2.7, 1.0, ['#b8486a', '#e8a03a']);
  // quadros na parede esquerda
  const quadro = (w, h, v, z, y) => { const fr = new THREE.Group(); fr.position.set(X0 + 0.06, y, z); fr.rotation.y = Math.PI / 2; g.add(fr);
    B(fr, -w / 2 - 0.035, w / 2 + 0.035, -h / 2 - 0.035, h / 2 + 0.035, 0, 0.035, T('#3a2630')); B(fr, -w / 2, w / 2, -h / 2, h / 2, 0.035, 0.04, T('#f6ecdc'), { cast: false });
    const a = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, h - 0.12), new THREE.MeshToonMaterial({ map: TX.quadroTex(v), gradientMap: grad })); a.position.z = 0.045; fr.add(a); };
  quadro(0.6, 0.76, 2, -2.2, 2.0); quadro(0.5, 0.5, 0, -1.2, 2.15); quadro(0.44, 0.58, 3, -0.3, 2.0); quadro(0.7, 0.5, 4, 1.0, 2.1);

  // ------------------------------------------------------------------ mesas redondas e cadeiras (centro livre para câmera circular)
  const mesa = (x, z, giro, cores) => {
    const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t);
    cil(t, 0.42, 0.42, 0.04, T('#f2e4dc', { pbr: 'marmore' }), 0, 0.76, 0, 28); cil(t, 0.46, 0.46, 0.025, T('#8a2e48'), 0, 0.735, 0, 28); cil(t, 0.04, 0.04, 0.7, T('#3a2630'), 0, 0.38, 0, 8); cil(t, 0.27, 0.3, 0.03, T('#3a2630'), 0, 0.015, 0, 20);
    cil(t, 0.04, 0.032, 0.07, T('#f6ecdc'), 0.12, 0.815, 0.08, 14); cil(t, 0.07, 0.07, 0.008, T('#f6ecdc'), 0.12, 0.783, 0.08, 14);   // xícara + pires
    cil(t, 0.025, 0.03, 0.09, T('#2e3a78'), -0.14, 0.835, -0.06, 10); esf(t, 0.03, T(cores[0]), -0.14, 0.9, -0.06); esf(t, 0.025, T(cores[1]), -0.12, 0.92, -0.04);   // vasinho com florzinha
    [giro, giro + Math.PI * 0.85].forEach((a, k) => cadeira(t, Math.sin(a) * 0.72, Math.cos(a) * 0.72, a + Math.PI + (k ? 0.12 : -0.1), k ? '#c8383c' : '#e8a03a'));
  };
  const cadeira = (parent, x, z, ry, cor) => {
    const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; parent.add(c); const mad = T('#8a5238', { map: madeira });
    cil(c, 0.22, 0.21, 0.04, T(cor), 0, 0.46, 0, 20); for (const [dx, dz] of [[-0.14, -0.14], [0.14, -0.14], [-0.15, 0.15], [0.15, 0.15]]) { const l = cil(c, 0.016, 0.012, 0.46, mad, dx, 0.23, dz, 6); l.rotation.set(dz * 0.18, 0, -dx * 0.18); }
    toro(c, 0.2, 0.014, Math.PI, mad, 0, 0.64, -0.17, [0, 0, 0], [6, 18]); for (const dx of [-0.2, 0.2]) cil(c, 0.014, 0.014, 0.2, mad, dx, 0.55, -0.17, 6); B(c, -0.17, 0.17, 0.55, 0.61, -0.2, -0.18, mad);
  };
  mesa(-2.55, 1.0, 1.9, ['#e8785a', '#f0c46a']); mesa(2.25, -0.35, -1.3, ['#e8a03a', '#d8584a']); mesa(2.4, 2.0, 0.5, ['#a83a58', '#f0c46a']);

  // ------------------------------------------------------------------ luminárias pendentes (luz quente real) sobre o balcão e as mesas
  const pend = (x, z, y0, cor) => {
    const p = new THREE.Group(); p.position.set(x, y0, z); g.add(p);
    B(p, -0.006, 0.006, 0, H - y0 - 0.0, -0.006, 0.006, T('#2a2236'), { cast: false });
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.24, 0.22, 24, 1, true), new THREE.MeshToonMaterial({ color: cor, gradientMap: grad, side: THREE.DoubleSide, emissive: new THREE.Color('#ffb868'), emissiveIntensity: 0.28 * L.K })); sh.position.y = 0.0; sh.castShadow = false; p.add(sh);
    const bulb = esf(p, 0.055, Basic(L.lampada('#fff0c0', '#d8c8b0')), 0, -0.07, 0, 1, 1, 1, [10, 8]); bulb.castShadow = false;
    halo(p, 0, -0.08, 0, 1.0, 0.6 * L.K);
    const sp = new THREE.SpotLight(0xffb468, 7 * L.K, 7, Math.PI / 3.1, 0.7, 2); sp.position.set(0, -0.1, 0); sp.target.position.set(0, -y0, 0); p.add(sp, sp.target); spots.push(sp);
    return p;
  };
  pend(-2.6, -2.65, 2.5, '#d8584a'); pend(-1.0, -2.65, 2.5, '#e8a03a'); pend(0.6, -2.65, 2.5, '#d8584a'); pend(-2.55, 1.0, 2.35, '#e8a03a'); pend(2.25, -0.35, 2.35, '#8a2e48'); pend(2.4, 2.0, 2.35, '#d8584a'); pend(0.3, 0.9, 2.55, '#f0c46a');
  spots.forEach((s, i) => { luzes['pendente' + i] = s; });
  // dois pontos de luz de preenchimento (sem sombra) para o salão ficar acolhedor sem pagar um mapa de sombra por pendente
  const pl1 = new THREE.PointLight(0xffb468, 3.2 * L.K, 9, 2); pl1.position.set(-1.0, 2.3, -1.2); g.add(pl1); luzes.preenche1 = pl1;
  const pl2 = new THREE.PointLight(0xffb468, 2.4 * L.K, 8, 2); pl2.position.set(1.6, 2.3, 1.8); g.add(pl2); luzes.preenche2 = pl2;
  return { luzes };
}

function planta_(kit, g, x, z, esc, cores) { return kit.planta(g, x, z, esc, cores, '#8a2e48'); }
