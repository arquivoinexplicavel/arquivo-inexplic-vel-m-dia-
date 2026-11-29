// Cenário "Apartamento" — a sala do Polo em 3D. Sala de 7 x 6,6 x 2,8 m com paredes de espessura real (a câmera pode circular dentro),
// piso de tábuas, tapete, sofá com almofadas, mesinha com abajur FUNCIONAL, porta, quadros, estante, plantas e uma janela ampla
// com batente fundo, sacada com floreiras e a cidade lá fora (prédios com janelas + árvore + poste).
//   dia: sol entra pela janela e desenha a sombra do caixilho no tapete | entardecer: sol baixo atravessa a sala toda
//   noite: lua azul pela janela + cone de luz quente real do abajur (SpotLight com sombra + ponto de luz + feixe visível)
// Convenções: 1 u = 1 m; x direita, y cima, z para a câmera; janela na parede do fundo (z = -3). ZERO verde (plantas em ocre/coral/vinho).
import * as THREE from 'three';
import * as TX from '../src/texturas.js';
import { predio, fila, PALETA } from './fundo.js';

export const meta = {
  nome: 'apartamento', titulo: 'Sala do Polo',
  chao: 0, palco: { x: 0.2, z: 0.0 },
  limites: { x: [-3.3, 3.3], y: [0.08, 2.65], z: [-2.7, 3.4] },
  rng: 2024,
  luz: {
    alvo: [0, 1, 0],
    sol: { dia: [-0.3, 0.7, -0.65], entardecer: [0.5, 0.3, -0.82], noite: [-0.3, 0.5, -0.8] },
    sombra: { meia: 6.5, mapa: 2048, near: 1, far: 45, normalBias: 0.04 },
    sombraNoite: true, lua: true, hemiK: { dia: 0.5, entardecer: 0.55, noite: 0.85 }, solK: { dia: 1.0, entardecer: 1.0, noite: 1.2 },
    fog: { near: 40, far: 160 },
    ambiente: { dia: ['#fff0e0', 0.6], entardecer: ['#ffd2b8', 0.42], noite: ['#8a7ab8', 0.62] },
  },
};

const X0 = -3.5, X1 = 3.5, Z0 = -3.0, Z1 = 3.6, H = 2.8, ESP = 0.2;

export function construir({ scene, kit, L }) {
  const { grad, R, T, Basic, B, plano, painel, cil, esf, toro, caixaR, halo, feixe } = kit;
  const g = new THREE.Group(); scene.add(g);
  const luzes = {};
  const papel = TX.papelParedeTex(), tabuas = TX.tabuasTex(), concreto = TX.concretoTex();
  const parede = T('#e6bda4', { map: papel }), paredeFundo = T('#dba08c', { map: papel }), branco = T('#f6ece0'), madeiraEsc = T('#7a4a3a');
  const rodape = T('#f2e4d4');

  // ------------------------------------------------------------------ casca: piso, paredes com vãos (janela e porta), teto
  plano(g, X0, X1, Z0, Z1, 0, T('#ffffff', { map: tabuas }), 1.2);
  B(g, X0 - ESP, X1 + ESP, -0.3, 0, Z0 - ESP, Z1 + ESP, T('#5a4650'), { cast: false });                 // laje
  const WX0 = -2.6, WX1 = 0.4, WY0 = 0.85, WY1 = 2.35;                                                   // janela (vão)
  B(g, X0 - ESP, WX0, 0, H + 0.2, Z0 - ESP, Z0, paredeFundo, { tile: 1 });                                // parede do fundo: 4 peças em volta do vão
  B(g, WX1, X1 + ESP, 0, H + 0.2, Z0 - ESP, Z0, paredeFundo, { tile: 1 });
  B(g, WX0, WX1, 0, WY0, Z0 - ESP, Z0, paredeFundo, { tile: 1 });
  B(g, WX0, WX1, WY1, H + 0.2, Z0 - ESP, Z0, paredeFundo, { tile: 1 });
  const DZ0 = -2.2, DZ1 = -1.25, DH = 2.1;                                                               // porta (vão na parede esquerda)
  B(g, X0 - ESP, X0, 0, H + 0.2, Z0, DZ0, parede, { tile: 1 }); B(g, X0 - ESP, X0, 0, H + 0.2, DZ1, Z1 + ESP, parede, { tile: 1 }); B(g, X0 - ESP, X0, DH, H + 0.2, DZ0, DZ1, parede, { tile: 1 });
  B(g, X1, X1 + ESP, 0, H + 0.2, Z0, Z1 + ESP, parede, { tile: 1 });                                      // parede direita
  B(g, X0 - ESP, X1 + ESP, 0, H + 0.2, Z1, Z1 + ESP, parede, { tile: 1 });                                // parede da frente (a câmera fica sempre aquém dela)
  B(g, X0, X1, H, H + 0.2, Z0, Z1 + ESP, T('#f6ece0'), { tile: 1.5 });                                    // teto
  for (const z of [-1.6, 0.4, 2.4]) B(g, X0, X1, H - 0.16, H, z - 0.1, z + 0.1, madeiraEsc, { cast: false });   // vigas de madeira no teto
  // sanca de gesso e rodapé (sem rodapé nos vãos)
  B(g, X0, X1, H - 0.12, H, Z0, Z0 + 0.12, branco, { cast: false }); B(g, X1 - 0.12, X1, H - 0.12, H, Z0, Z1, branco, { cast: false }); B(g, X0, X0 + 0.12, H - 0.12, H, Z0, Z1, branco, { cast: false }); B(g, X0, X1, H - 0.12, H, Z1 - 0.12, Z1, branco, { cast: false });
  for (const [a, b] of [[X0, WX0 - 0.1], [WX1 + 0.1, X1]]) B(g, a, b, 0, 0.11, Z0, Z0 + 0.03, rodape, { cast: false });
  B(g, X1 - 0.03, X1, 0, 0.11, Z0, Z1, rodape, { cast: false });
  B(g, X0, X0 + 0.03, 0, 0.11, Z0, DZ0 - 0.09, rodape, { cast: false }); B(g, X0, X0 + 0.03, 0, 0.11, DZ1 + 0.09, Z1, rodape, { cast: false });

  // ------------------------------------------------------------------ janela ampla (batente fundo, caixilho, vidro, cortinas, peitoril) + sacada
  const mont = (x0, x1, y0, y1, z0, z1) => B(g, x0, x1, y0, y1, z0, z1, branco);
  const SZ = Z0 - 0.14;                                                                                  // plano do caixilho, no meio da espessura do vão
  mont(WX0, WX1, WY0, WY0 + 0.07, SZ - 0.03, SZ + 0.03); mont(WX0, WX1, WY1 - 0.07, WY1, SZ - 0.03, SZ + 0.03);
  mont(WX0, WX0 + 0.07, WY0, WY1, SZ - 0.03, SZ + 0.03); mont(WX1 - 0.07, WX1, WY0, WY1, SZ - 0.03, SZ + 0.03);
  for (const f of [1 / 3, 2 / 3]) { const x = WX0 + (WX1 - WX0) * f; mont(x - 0.025, x + 0.025, WY0, WY1, SZ - 0.025, SZ + 0.025); }
  mont(WX0, WX1, 1.78, 1.83, SZ - 0.025, SZ + 0.025);
  for (const [a, b] of [[WX0 - 0.1, WX0], [WX1, WX1 + 0.1]]) B(g, a, b, WY0 - 0.1, WY1 + 0.1, Z0 - 0.02, Z0 + 0.025, branco, { cast: false });      // guarnição
  B(g, WX0, WX1, WY1, WY1 + 0.1, Z0 - 0.02, Z0 + 0.025, branco, { cast: false });
  B(g, WX0 - 0.14, WX1 + 0.14, WY0 - 0.04, WY0 + 0.005, Z0 - 0.3, Z0 + 0.2, branco);                    // peitoril (interno e externo)
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(WX1 - WX0 - 0.14, WY1 - WY0 - 0.14), new THREE.MeshBasicMaterial({ color: 0xdce8ff, transparent: true, opacity: 0.07, depthWrite: false }));
  vidro.position.set((WX0 + WX1) / 2, (WY0 + WY1) / 2, SZ); g.add(vidro);
  // cortinas (pregas) nas duas laterais do vão
  const cort = (xa, xb, cor) => { const n = 7, w = (xb - xa) / n; for (let i = 0; i < n; i++) B(g, xa + i * w, xa + (i + 1) * w, 0.1, 2.62, Z0 + 0.06 + (i % 2) * 0.05, Z0 + 0.11 + (i % 2) * 0.05, T(i % 2 ? cor[0] : cor[1]), { cast: false }); };
  cort(WX0 - 0.55, WX0 - 0.1, ['#a8405a', '#8a2e48']); cort(WX1 + 0.1, WX1 + 0.55, ['#a8405a', '#8a2e48']);
  B(g, WX0 - 0.7, WX1 + 0.7, 2.62, 2.66, Z0 + 0.04, Z0 + 0.16, madeiraEsc, { cast: false });
  // sacada: laje, guarda-corpo de ferro com balaústres, floreiras (flores coral/vinho/ocre — nunca verde)
  const ferro = T('#3a2c3e');
  B(g, WX0 - 0.5, WX1 + 0.5, -0.16, 0, Z0 - 1.5, Z0 - ESP, T('#d6ccd8', { map: concreto }), { tile: 1.2 });
  const BZ = Z0 - 1.45;
  B(g, WX0 - 0.5, WX1 + 0.5, 0.95, 1.01, BZ - 0.04, BZ + 0.04, ferro); B(g, WX0 - 0.5, WX1 + 0.5, 0.08, 0.13, BZ - 0.03, BZ + 0.03, ferro);
  for (let x = WX0 - 0.5; x <= WX1 + 0.5 + 1e-6; x += 0.14) B(g, x - 0.012, x + 0.012, 0.13, 0.95, BZ - 0.012, BZ + 0.012, ferro);
  for (const x of [WX0 - 0.5, WX1 + 0.5]) B(g, x - 0.03, x + 0.03, 0, 1.01, BZ - 0.03, Z0 - ESP, ferro);
  const vaso = (x, z, cor, flores) => { cil(g, 0.17, 0.12, 0.26, T(cor), x, 0.13, z, 14); cil(g, 0.15, 0.15, 0.02, T('#4a3030'), x, 0.265, z, 14); flores.forEach((c, k) => { const a = k * 2.4; esf(g, 0.075, T(c), x + Math.cos(a) * 0.09, 0.36 + (k % 3) * 0.05, z + Math.sin(a) * 0.09); }); };
  vaso(-2.2, Z0 - 0.75, '#d8584a', ['#e8a03a', '#f0c46a', '#a83a58', '#e8785a', '#f0c46a']); vaso(-1.1, Z0 - 0.7, '#8a2e48', ['#e8785a', '#f2a03a', '#e8708a', '#a83a58']); vaso(-0.3, Z0 - 0.78, '#e8a03a', ['#a83a58', '#e8785a', '#f0c46a', '#d8584a']);

  // ------------------------------------------------------------------ a cidade lá fora (profundidade real vista pela janela)
  const fora = new THREE.Group(); scene.add(fora);
  fila(kit, L, fora, { n: 9, larg: [6, 11], alt: [13, 24], y0: -14, seed: 400, z: -26, x0: -44, prof: 12, acesas: 0.4 });          // fila do outro lado da rua
  fila(kit, L, fora, { n: 9, larg: [8, 14], alt: [20, 36], y0: -20, seed: 500, z: -62, x0: -80, prof: 14, acesas: 0.3, jitterZ: 8 });   // skyline distante na névoa
  { // árvore da rua (copa volumosa: ocre/coral/vinho) e poste, para o olho ter o que cruzar na paralaxe
    const arv = new THREE.Group(); arv.position.set(-9.5, -9, -13.5); fora.add(arv);
    cil(arv, 0.18, 0.28, 11.5, T('#6a4034'), 0, 5.75, 0, 8, { cast: false });
    [[0, 12.6, 0, 3.2, '#d9704a'], [2.4, 11.4, 0.8, 2.3, '#e8a03a'], [-2.3, 11.6, -0.4, 2.4, '#b8486a'], [0.4, 14.4, 0.3, 2.2, '#e8a03a'], [0.2, 11.0, 2.3, 2.0, '#d9704a'], [-1.2, 13.4, 1.5, 1.8, '#9a3a5a']].forEach(([x, y, z, r, c]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), T(c)); m.position.set(x, y, z); arv.add(m); });
    const poste = new THREE.Group(); poste.position.set(2.8, -9, -11); fora.add(poste);
    cil(poste, 0.1, 0.14, 11.0, T('#3a3050'), 0, 5.5, 0, 8, { cast: false }); const lampOut = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.55, 6), Basic(L.lampada())); lampOut.position.y = 11.1; poste.add(lampOut);
    halo(poste, 0, 11.1, 0, 5, 0.55 * L.K);
  }

  // ------------------------------------------------------------------ tapete
  const tap = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.25), T('#ffffff', { map: TX.tapeteTex() })); tap.rotation.x = -Math.PI / 2; tap.position.set(1.35, 0.012, -0.85); tap.receiveShadow = true; g.add(tap);

  // ------------------------------------------------------------------ sofá (3 lugares) com almofadas
  const sofa = new THREE.Group(); sofa.position.set(1.95, 0, -2.52); g.add(sofa);
  { const tec = T('#8a3a4c'), tec2 = T('#9c4a5c'), pe = T('#6a3a2c'), SW = 2.3, D = 0.95;
    for (const [x, z] of [[-1.05, -0.38], [1.05, -0.38], [-1.05, 0.38], [1.05, 0.38]]) cil(sofa, 0.04, 0.028, 0.15, pe, x, 0.075, z, 10);
    caixaR(sofa, SW, 0.27, D, 0.05, tec, 0, 0.275, 0);
    for (const s of [-1, 1]) caixaR(sofa, 0.22, 0.52, D, 0.09, tec, s * (SW / 2 - 0.11), 0.42, 0);                       // braços
    caixaR(sofa, SW - 0.44, 0.52, 0.2, 0.08, tec, 0, 0.42, -D / 2 + 0.1);                                               // encosto
    const cw = (SW - 0.44) / 3 - 0.015;
    for (let i = 0; i < 3; i++) { const x = (i - 1) * (cw + 0.015); caixaR(sofa, cw, 0.17, D - 0.24, 0.06, tec2, x, 0.5, 0.1); caixaR(sofa, cw, 0.42, 0.17, 0.07, tec2, x, 0.74, -D / 2 + 0.28, { rot: [-0.17, 0, 0] }); }
    caixaR(sofa, 0.44, 0.42, 0.13, 0.07, T('#e8785a'), -0.78, 0.8, -0.1, { rot: [-0.3, 0.42, 0.16] });
    caixaR(sofa, 0.4, 0.4, 0.13, 0.07, T('#e8a03a'), 0.55, 0.78, -0.12, { rot: [-0.3, -0.36, -0.12] });
    caixaR(sofa, 0.4, 0.4, 0.13, 0.07, T('#2e3a78'), 0.8, 0.7, 0.0, { rot: [-0.62, -0.2, 0.28] });
    // manta dobrada no braço
    caixaR(sofa, 0.3, 0.07, 0.8, 0.03, T('#f2d8b0'), -1.08, 0.72, 0.02, { rot: [0, 0, 0.06] });
  }

  // ------------------------------------------------------------------ mesinha lateral + abajur funcional
  const mx = 0.28, mz = -2.68, TY = 0.52;
  cil(g, 0.27, 0.27, 0.04, T('#a65a40'), mx, TY, mz, 24); cil(g, 0.045, 0.045, 0.46, T('#8a4a34'), mx, TY / 2, mz, 10); cil(g, 0.21, 0.23, 0.035, T('#8a4a34'), mx, 0.02, mz, 20);
  const ab = new THREE.Group(); ab.position.set(mx, TY + 0.02, mz); g.add(ab);
  const bodyM = T('#e8785a');
  esf(ab, 0.11, bodyM, 0, 0.14, 0, 1, 1.2, 1); cil(ab, 0.03, 0.05, 0.1, bodyM, 0, 0.3, 0, 12); cil(ab, 0.012, 0.012, 0.3, T('#c8a060'), 0, 0.5, 0, 8);
  const shadeM = new THREE.MeshToonMaterial({ color: '#f4dcc0', gradientMap: grad, side: THREE.DoubleSide, emissive: new THREE.Color('#ffb868'), emissiveIntensity: 0.9 * L.K });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 0.3, 28, 1, true), shadeM); shade.position.y = 0.66; shade.castShadow = false; ab.add(shade);   // abajur NÃO bloqueia a própria luz
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), Basic(L.lampada('#fff0c0', '#d8c8b0'))); bulb.position.y = 0.56; ab.add(bulb);
  halo(ab, 0, 0.58, 0, 1.15, 0.6 * L.K);
  // luz real: cone para baixo (com sombra), brilho ambiente (sobe pela parede/teto) e feixe visível
  const wpos = new THREE.Vector3(mx, TY + 0.02 + 0.56, mz);
  const spot = new THREE.SpotLight(0xffb468, 12 * L.K, 7, Math.PI / 2.5, 0.75, 2); spot.position.copy(wpos); spot.target.position.set(mx + 0.02, 0, mz + 0.1);
  spot.castShadow = L.K > 0.2; spot.shadow.mapSize.set(1024, 1024); spot.shadow.camera.near = 0.15; spot.shadow.camera.far = 7; spot.shadow.bias = -0.0008; spot.shadow.normalBias = 0.02; spot.shadow.radius = 3;
  g.add(spot, spot.target); luzes.abajur = spot;
  const glow = new THREE.PointLight(0xffa860, 2.6 * L.K, 6, 2); glow.position.copy(wpos).add(new THREE.Vector3(0, 0.1, 0.05)); g.add(glow); luzes.glow = glow;
  if (L.K > 0.05) feixe(g, [mx, TY + 0.02 + 0.5, mz], [mx + 0.02, 0, mz + 0.1], 1.05, 0.62, 0.2 * L.K, [1.0, 0.66, 0.34]);
  // livros e caneca na mesinha
  B(g, mx - 0.22, mx - 0.04, TY + 0.02, TY + 0.06, mz + 0.02, mz + 0.2, T('#2e3a78'), {}); B(g, mx - 0.21, mx - 0.05, TY + 0.06, TY + 0.1, mz + 0.03, mz + 0.19, T('#f0c46a'));
  cil(g, 0.04, 0.035, 0.08, T('#f6ecdc'), mx + 0.14, TY + 0.06, mz + 0.14, 14);

  // ------------------------------------------------------------------ mesa de centro baixa (em cima do tapete) com revista e vaso
  const cx = 1.9, cz = -1.0;
  caixaR(g, 1.15, 0.05, 0.6, 0.02, T('#b8643c'), cx, 0.4, cz, { seg: 2 });
  for (const [dx, dz] of [[-0.5, -0.24], [0.5, -0.24], [-0.5, 0.24], [0.5, 0.24]]) cil(g, 0.028, 0.02, 0.38, T('#6a3a2c'), cx + dx, 0.19, cz + dz, 8);
  B(g, cx - 0.3, cx + 0.1, 0.425, 0.44, cz - 0.1, cz + 0.16, T('#e8a03a')); B(g, cx - 0.28, cx + 0.08, 0.44, 0.452, cz - 0.08, cz + 0.14, T('#f6ecdc'));
  cil(g, 0.07, 0.05, 0.16, T('#2e3a78'), cx + 0.35, 0.5, cz - 0.05, 14);
  for (const [dx, dy, dz, c] of [[0, 0.17, 0, '#e8785a'], [0.06, 0.14, 0.05, '#f0c46a'], [-0.06, 0.15, -0.04, '#a83a58']]) esf(g, 0.05, T(c), cx + 0.35 + dx, 0.58 + dy, cz - 0.05 + dz);

  // ------------------------------------------------------------------ porta (parede esquerda) com almofadas, guarnição e maçaneta
  const pm = T('#a86848', { map: TX.madeiraTex() }), pm2 = T('#8a5238');
  const porta = new THREE.Group(); g.add(porta); scene.userData.porta = { grupo: porta, pivo: [X0 + 0.06, DZ0 + 0.02] };   // folha + almofadas + maçaneta: o Ep. 4 pode abrir a porta (gira em torno da dobradiça); fechada = render idêntico
  B(porta, X0 + 0.03, X0 + 0.09, 0, DH, DZ0 + 0.02, DZ1 - 0.02, pm);
  for (const [za, zb, ya, yb] of [[0.1, 0.4, 1.15, 2.0], [0.55, 0.85, 1.15, 2.0], [0.1, 0.4, 0.15, 1.0], [0.55, 0.85, 0.15, 1.0]]) B(porta, X0 + 0.09, X0 + 0.115, ya, yb, DZ0 + 0.02 + za, DZ0 + 0.02 + zb, pm2, { cast: false });
  for (const [a, b] of [[DZ0 - 0.09, DZ0], [DZ1, DZ1 + 0.09]]) B(g, X0, X0 + 0.035, 0, DH + 0.09, a, b, branco, { cast: false }); B(g, X0, X0 + 0.035, DH, DH + 0.09, DZ0 - 0.09, DZ1 + 0.09, branco, { cast: false });
  esf(porta, 0.035, T('#d8a84a'), X0 + 0.15, 1.02, DZ1 - 0.1); B(porta, X0 + 0.11, X0 + 0.15, 1.0, 1.04, DZ1 - 0.1, DZ1 - 0.28, T('#d8a84a'), { cast: false });
  // capacho
  B(g, X0 + 0.04, X0 + 0.72, 0.003, 0.02, DZ0 + 0.1, DZ1 - 0.1, T('#b8486a'), { cast: false });

  // ------------------------------------------------------------------ quadros (parede do fundo e parede direita), relógio
  const quadro = (parent, w, h, v, x, y, z, rotY) => {
    const fr = new THREE.Group(); fr.position.set(x, y, z); fr.rotation.y = rotY; parent.add(fr);
    B(fr, -w / 2 - 0.035, w / 2 + 0.035, -h / 2 - 0.035, h / 2 + 0.035, 0, 0.035, T('#3a2630'));
    B(fr, -w / 2, w / 2, -h / 2, h / 2, 0.035, 0.04, T('#f6ecdc'), { cast: false });
    const art = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, h - 0.12), new THREE.MeshToonMaterial({ map: TX.quadroTex(v), gradientMap: grad })); art.position.z = 0.045; fr.add(art);
  };
  quadro(g, 0.5, 0.64, 0, 1.2, 1.7, Z0 + 0.0, 0); quadro(g, 0.42, 0.42, 1, 1.85, 1.95, Z0, 0); quadro(g, 0.46, 0.6, 2, 2.55, 1.72, Z0, 0); quadro(g, 0.34, 0.44, 3, 3.0, 1.95, Z0, 0);
  quadro(g, 0.6, 0.45, 4, X1, 1.75, -0.4, -Math.PI / 2); quadro(g, 0.4, 0.55, 1, X1, 1.7, -1.35, -Math.PI / 2);
  { const cc = new THREE.Group(); cc.position.set(X1 - 0.02, 2.05, 1.1); cc.rotation.y = -Math.PI / 2; g.add(cc);
    const face = TX.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#f6ecdc'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.strokeStyle = '#2a1a24'; c.lineWidth = 8; c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.lineWidth = i % 3 ? 4 : 8; c.beginPath(); c.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); c.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112); c.stroke(); } c.lineCap = 'round'; c.lineWidth = 10; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(2.1) * 56, 128 - Math.cos(2.1) * 56); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(0.35) * 84, 128 - Math.cos(0.35) * 84); c.stroke(); c.fillStyle = '#d8584a'; c.beginPath(); c.arc(128, 128, 9, 0, 7); c.fill(); });
    cil(cc, 0.26, 0.26, 0.05, T('#3a2630'), 0, 0, 0.025, 28).rotation.x = Math.PI / 2;
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.235, 32), new THREE.MeshToonMaterial({ map: face, gradientMap: grad })); f.position.z = 0.055; cc.add(f); }

  // ------------------------------------------------------------------ estante baixa na parede direita, com livros e vaso
  { const e = new THREE.Group(); e.position.set(X1 - 0.19, 0, 0.55); g.add(e); const wd = T('#8a5238', { map: TX.madeiraTex() });
    B(e, -0.19, 0.19, 0, 1.55, -0.62, -0.58, wd); B(e, -0.19, 0.19, 0, 1.55, 0.58, 0.62, wd); B(e, 0.17, 0.19, 0, 1.55, -0.62, 0.62, wd);
    for (const y of [0.0, 0.45, 0.9, 1.35, 1.55]) B(e, -0.19, 0.19, y, y + 0.04, -0.62, 0.62, wd);
    const cores = ['#c8443c', '#e8a63a', '#2a3a7a', '#e87a5a', '#f2e4c8', '#8a2a4a', '#5a4a9a', '#f0c46a'];
    for (const y of [0.04, 0.49, 0.94]) { let z = -0.55; while (z < 0.5) { const w = 0.035 + R() * 0.03, h = 0.26 + R() * 0.12; B(e, -0.16, 0.12, y, y + h, z, z + w, T(cores[(R() * cores.length) | 0]), { cast: false }); z += w + 0.004; if (R() < 0.12) z += 0.2; } }
    cil(e, 0.07, 0.05, 0.2, T('#d8584a'), 0, 1.65, 0.3, 14); for (const [dx, dy, dz, c] of [[0, 0.17, 0, '#e8a03a'], [0.05, 0.12, 0.05, '#a83a58'], [-0.05, 0.14, -0.04, '#f0c46a']]) esf(e, 0.055, T(c), dx, 1.75 + dy, 0.3 + dz); }

  // ------------------------------------------------------------------ plantas de vaso (folhas ocre/coral/vinho)
  const planta = (x, z, esc, cores) => kit.planta(g, x, z, esc, cores);
  planta(-3.1, -2.5, 1.5, ['#d9704a', '#e8a03a', '#b8486a']); planta(-3.15, -0.5, 1.0, ['#b8486a', '#e8a03a']); planta(3.0, 2.4, 1.3, ['#e8a03a', '#d9704a', '#9a3a5a']);

  return { luzes };
}
