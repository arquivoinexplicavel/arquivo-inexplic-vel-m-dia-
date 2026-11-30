// Cenário "Cozinha" — cozinha de família 3D, 5,6 x 6,4 x 2,8 m com paredes de espessura real. Piso de cerâmica quente (areia + losangos terracota),
// mesa de madeira com 4 cadeiras, BULE e XÍCARAS, fruteira, bancada com FOGÃO (4 bocas, forno, panela) + pia + armários, coifa, GELADEIRA com post-its
// (quentes na porta de cima, frios na de baixo, nunca lado a lado: amarelo x azul vira oliva no antialiasing), pendente sobre a mesa e uma JANELA AMPLA
// com a cidade lá fora e FEIXE DE SOL (dia/entardecer) riscando o piso. Palco no meio, entre a bancada e a mesa: dá para circular a câmera.
// Convenções: 1 u = 1 m; x direita, y cima, z para a câmera; janela na parede do fundo (z = -3,2). ZERO verde.
import * as THREE from 'three';
import * as TX from '../src/texturas.js';
import { sala } from './sala.js';
import { fila } from './fundo.js';
import { feixeJanela } from './raio.js';

export const meta = {
  nome: 'cozinha', titulo: 'Cozinha de família',
  chao: 0, palco: { x: -0.35, z: 0.2 },
  limites: { x: [-2.0, 2.5], y: [0.08, 2.65], z: [-2.8, 3.35] },
  rng: 5151,
  luz: {
    alvo: [0, 1, -0.5],
    sol: { dia: [-0.32, 0.7, -0.64], entardecer: [0.7, 0.3, -0.62], noite: [-0.3, 0.5, -0.8] },
    sombra: { meia: 6.5, mapa: 2048, near: 1, far: 45, normalBias: 0.04 },
    sombraNoite: true, lua: true, luzMin: 0.35, hemiK: { dia: 0.5, entardecer: 0.55, noite: 0.8 }, solK: { dia: 1.0, entardecer: 1.0, noite: 1.1 },
    fog: { near: 40, far: 160 },
    ambiente: { dia: ['#fff2e0', 0.62], entardecer: ['#ffd8b8', 0.46], noite: ['#9a88b8', 0.5] },
  },
};

const X0 = -2.8, X1 = 2.8, Z0 = -3.2, Z1 = 3.2, H = 2.8;

export function construir({ scene, kit, L }) {
  const { grad, R, T, Basic, B, plano, cil, esf, toro, tubo, caixaR, halo } = kit;
  const g = new THREE.Group(); scene.add(g);
  const luzes = {}, K = Math.max(L.K, 0.35);
  const madeira = TX.madeiraTex(), azulejo = TX.azulejoTex();
  const branco = T('#f6ece0'), ferro = T('#3a2c3e'), aco = T('#c8c2d4'), mad = T('#b8744a', { map: madeira }), madEsc = T('#7a4a3a'), creme = '#f2e0c4';

  // ------------------------------------------------------------------ casca: janela larga (fundo) e porta (parede direita, perto da câmera)
  const WX0 = -1.3, WX1 = 1.1, WY0 = 1.0, WY1 = 2.4, DZ0 = 1.5, DZ1 = 2.5, DH = 2.1;
  sala(kit, g, { x0: X0, x1: X1, z0: Z0, z1: Z1, H, mats: { fundo: T('#f0d0a8'), esq: T('#f0d0a8'), dir: T('#f0d0a8'), frente: T('#f0d0a8'), teto: T('#f8eee0') },
    vaos: { fundo: [{ x0: WX0, x1: WX1, y0: WY0, y1: WY1 }], dir: [{ z0: DZ0, z1: DZ1, y0: 0, y1: DH }] }, laje: T('#5a4650') });
  plano(g, X0, X1, Z0, Z1, 0, T('#ffffff', { map: TX.ladrilhoQuenteTex() }), 1.2);
  // faixa de azulejo pêssego (meia-parede) nas paredes do fundo e da esquerda + friso + rodapé
  const az = T('#f4b898', { map: azulejo });
  B(g, X0, WX0 - 0.1, 0.9, 1.5, Z0, Z0 + 0.03, az, { tile: 1.0, cast: false }); B(g, WX1 + 0.1, X1, 0.9, 1.5, Z0, Z0 + 0.03, az, { tile: 1.0, cast: false });
  B(g, X0, X0 + 0.03, 0.9, 1.5, Z0, Z1, az, { tile: 1.0, cast: false });
  B(g, X0, X0 + 0.04, 1.5, 1.54, Z0, Z1, T('#d8584a'), { cast: false });
  B(g, X0, X1, H - 0.12, H, Z0, Z0 + 0.1, branco, { cast: false }); B(g, X0, X1, H - 0.12, H, Z1 - 0.1, Z1, branco, { cast: false }); B(g, X0, X0 + 0.1, H - 0.12, H, Z0, Z1, branco, { cast: false }); B(g, X1 - 0.1, X1, H - 0.12, H, Z0, Z1, branco, { cast: false });
  B(g, X0, WX0 - 0.1, 0, 0.1, Z0, Z0 + 0.03, madEsc, { cast: false }); B(g, WX1 + 0.1, X1, 0, 0.1, Z0, Z0 + 0.03, madEsc, { cast: false });
  B(g, X1 - 0.03, X1, 0, 0.1, Z0, DZ0 - 0.09, madEsc, { cast: false }); B(g, X1 - 0.03, X1, 0, 0.1, DZ1 + 0.09, Z1, madEsc, { cast: false });

  // ------------------------------------------------------------------ janela ampla (caixilho, vidro, cortina de bandô) + cidade + feixe de sol
  const SZ = Z0 - 0.12, mont = (x0, x1, y0, y1) => B(g, x0, x1, y0, y1, SZ - 0.03, SZ + 0.03, branco);
  mont(WX0, WX1, WY0, WY0 + 0.07); mont(WX0, WX1, WY1 - 0.07, WY1); mont(WX0, WX0 + 0.07, WY0, WY1); mont(WX1 - 0.07, WX1, WY0, WY1);
  for (const f of [0.33, 0.66]) { const x = WX0 + (WX1 - WX0) * f; B(g, x - 0.022, x + 0.022, WY0, WY1, SZ - 0.025, SZ + 0.025, branco); }
  B(g, WX0, WX1, 1.9, 1.95, SZ - 0.025, SZ + 0.025, branco);
  for (const [a, b] of [[WX0 - 0.1, WX0], [WX1, WX1 + 0.1]]) B(g, a, b, WY0 - 0.1, WY1 + 0.1, Z0 - 0.02, Z0 + 0.025, branco, { cast: false }); B(g, WX0, WX1, WY1, WY1 + 0.1, Z0 - 0.02, Z0 + 0.025, branco, { cast: false });
  B(g, WX0 - 0.12, WX1 + 0.12, WY0 - 0.04, WY0 + 0.005, Z0 - 0.28, Z0 + 0.2, branco);
  { const v = new THREE.Mesh(new THREE.PlaneGeometry(WX1 - WX0 - 0.14, WY1 - WY0 - 0.14), new THREE.MeshBasicMaterial({ color: 0xdce8ff, transparent: true, opacity: 0.07, depthWrite: false })); v.position.set((WX0 + WX1) / 2, (WY0 + WY1) / 2, SZ); g.add(v); }
  { const n = 12, w = (WX1 - WX0 + 0.5) / n; for (let i = 0; i < n; i++) B(g, WX0 - 0.25 + i * w, WX0 - 0.25 + (i + 1) * w, 2.42, 2.64, Z0 + 0.05 + (i % 2) * 0.03, Z0 + 0.09 + (i % 2) * 0.03, T(i % 2 ? '#d8584a' : '#f2d8b0'), { cast: false }); }   // bandô listrado coral/creme
  const fora = new THREE.Group(); scene.add(fora);
  fila(kit, L, fora, { corNaTextura: true, n: 9, larg: [6, 11], alt: [13, 26], y0: -12, seed: 5300, z: -24, x0: -44, prof: 12, acesas: 0.4 });
  fila(kit, L, fora, { corNaTextura: true, n: 9, larg: [8, 14], alt: [22, 38], y0: -20, seed: 5400, z: -62, x0: -80, prof: 14, acesas: 0.3, jitterZ: 8 });
  feixeJanela(kit, g, L, { x0: WX0 + 0.07, x1: WX1 - 0.07, y0: WY0 + 0.07, y1: WY1 - 0.07, z: SZ, forca: L.dia ? 0.11 : 0.15, cor: L.dia ? [1, 0.88, 0.62] : [1, 0.6, 0.32] });

  // ------------------------------------------------------------------ bancada na parede esquerda: armários baixos, tampo, pia, FOGÃO com forno e panela, coifa
  const arm = T('#c8784a', { map: madeira }), armPorta = T('#d8905a'), tampo = T('#f2e8dc'), inox = T('#d8d2e0');
  B(g, X0, X0 + 0.62, 0.1, 0.86, Z0 + 0.0, 0.7, arm); B(g, X0, X0 + 0.66, 0.86, 0.9, Z0, 0.7, tampo);                 // armários + tampo (z -3,2 .. 0,7)
  for (const z of [-2.6, -1.8, -0.2, 0.3]) { B(g, X0 + 0.62, X0 + 0.645, 0.14, 0.82, z, z + 0.48, armPorta, { cast: false }); esf(g, 0.016, T('#d8a84a'), X0 + 0.66, 0.66, z + 0.4); }
  B(g, X0, X0 + 0.62, 0, 0.1, Z0, 0.7, madEsc, { cast: false });
  // pia (cuba de inox + torneira)
  B(g, X0 + 0.1, X0 + 0.52, 0.895, 0.91, -2.65, -1.95, inox); B(g, X0 + 0.14, X0 + 0.48, 0.9, 0.92, -2.6, -2.0, T('#8a8498'), { cast: false });
  tubo(g, [[X0 + 0.12, 0.9, -2.3], [X0 + 0.12, 1.2, -2.3], [X0 + 0.28, 1.3, -2.3], [X0 + 0.38, 1.18, -2.3]], 0.017, inox, 14, false);
  // fogão de 4 bocas: corpo branco, forno com vidro, botões, grelha de ferro e panela com tampa
  { const f = new THREE.Group(); f.position.set(X0 + 0.34, 0, -0.65); g.add(f);
    B(f, -0.34, 0.34, 0.04, 0.9, -0.31, 0.31, T('#f4eee8')); B(f, 0.33, 0.35, 0.18, 0.7, -0.27, 0.27, T('#2a2236'), { cast: false });
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.34), new THREE.MeshToonMaterial({ color: '#2a2236', gradientMap: grad })); gl.rotation.y = Math.PI / 2; gl.position.set(0.352, 0.36, 0); f.add(gl);
    B(f, 0.34, 0.36, 0.64, 0.68, -0.28, 0.28, aco, { cast: false });
    for (let i = 0; i < 4; i++) cil(f, 0.022, 0.022, 0.03, T('#2a2236'), 0.345, 0.8, -0.2 + i * 0.133, 10).rotation.z = Math.PI / 2;
    B(f, -0.32, 0.32, 0.9, 0.915, -0.29, 0.29, T('#d8d2e0'), { cast: false });
    for (const [x, z] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) { toro(f, 0.07, 0.012, Math.PI * 2, T('#2a2236'), x, 0.93, z, [Math.PI / 2, 0, 0], [5, 14]); cil(f, 0.05, 0.05, 0.012, T('#e8785a'), x, 0.92, z, 12, { cast: false }); }
    for (const dz of [-0.14, 0.14]) B(f, -0.3, 0.3, 0.935, 0.95, dz - 0.012, dz + 0.012, T('#2a2236'), { cast: false });
    cil(f, 0.13, 0.13, 0.14, T('#c8383c'), 0.14, 1.0, -0.14, 18); cil(f, 0.135, 0.135, 0.02, T('#a8283c'), 0.14, 1.08, -0.14, 18); esf(f, 0.022, T('#2a2236'), 0.14, 1.12, -0.14); }
  { const c = new THREE.Group(); c.position.set(X0 + 0.22, 0, -0.65); g.add(c);                                          // coifa
    B(c, -0.22, 0.22, 1.9, 2.0, -0.32, 0.32, T('#d8d2e0')); tubo(c, [[0, 2.0, 0], [0, 2.3, 0], [0.05, H - 0.02, 0]], 0.09, T('#c8c2d4'), 10, false);
    B(c, -0.2, 0.2, 1.88, 1.9, -0.3, 0.3, Basic('#fff0d0'), { cast: false, recv: false }); }
  // armários altos + prateleira com temperos, panelas penduradas
  B(g, X0, X0 + 0.34, 1.7, 2.45, Z0, -1.3, arm); B(g, X0, X0 + 0.34, 1.7, 2.45, 0.0, 0.7, arm);
  for (const z of [-3.1, -2.45, 0.02, 0.37]) B(g, X0 + 0.34, X0 + 0.36, 1.74, 2.41, z + (z < -2 ? 0.0 : 0.0), z + 0.32, armPorta, { cast: false });
  B(g, X0, X0 + 0.14, 1.75, 1.79, -1.2, -0.1, madEsc, { cast: false });
  for (let i = 0; i < 8; i++) cil(g, 0.025, 0.022, 0.1 + (i % 3) * 0.02, T(['#d8584a', '#e8a03a', '#f2e4c8', '#a83a58', '#e8785a', '#2e3a78', '#f0c46a', '#8a2e48'][i]), X0 + 0.07, 1.84 + (i % 3) * 0.01, -1.15 + i * 0.12, 10);
  tubo(g, [[X0 + 0.04, 1.62, -0.95], [X0 + 0.04, 1.62, -0.45]], 0.008, ferro, 4, false);
  for (const [z, r, c] of [[-0.9, 0.12, '#c8383c'], [-0.7, 0.1, '#e8a03a'], [-0.5, 0.13, '#8a2e48']]) { cil(g, r, r, 0.015, T(c), X0 + 0.1, 1.46 - r * 0.2, z, 18).rotation.z = Math.PI / 2; }   // panelas penduradas (discos)

  // ------------------------------------------------------------------ geladeira (fundo à direita) com POST-ITS: quentes em cima, frios embaixo
  { const f = new THREE.Group(); f.position.set(2.05, 0, Z0 + 0.4); g.add(f);
    const corpo = B(f, -0.42, 0.42, 0.05, 1.9, -0.36, 0.36, T('#f2eef4')); const pb = new THREE.Group(); f.add(pb); scene.userData.geladeira = { f, corpo, porta: pb, pivo: [-0.415, 0.36] };   // série Seu Agenor: a porta de baixo abre (fechada o render é idêntico) B(f, -0.43, 0.43, 0, 0.05, -0.37, 0.37, ferro, { cast: false });
    B(f, -0.415, 0.415, 1.28, 1.9, 0.36, 0.372, T('#f6f2f6'), { cast: false }); B(pb, -0.415, 0.415, 0.07, 1.25, 0.36, 0.372, T('#f6f2f6'), { cast: false });   // portas
    B(f, -0.43, 0.43, 1.255, 1.275, 0.36, 0.378, ferro, { cast: false });                                                   // vão escuro entre as portas (separa quente/frio)
    B(f, 0.34, 0.37, 1.45, 1.75, 0.372, 0.4, aco, { cast: false }); B(pb, 0.34, 0.37, 0.7, 1.1, 0.372, 0.4, aco, { cast: false });   // puxadores
    const post = (x, y, rot, cor) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), new THREE.MeshToonMaterial({ map: TX.papelTex(cor), gradientMap: grad })); p.position.set(x, y, 0.376); p.rotation.z = rot; (y < 1.25 ? pb : f).add(p); };
    for (const [x, y, r, c] of [[-0.24, 1.78, 0.1, '#f08a6a'], [-0.05, 1.7, -0.08, '#f4a03a'], [-0.2, 1.52, 0.04, '#f4a03a'], [0.1, 1.58, 0.14, '#f08a6a'], [-0.28, 1.38, -0.1, '#f2c070'], [0.0, 1.42, 0.06, '#f08a6a']]) post(x, y, r, c);   // QUENTES (porta de cima)
    for (const [x, y, r, c] of [[-0.22, 1.1, 0.08, '#8ab0f0'], [0.0, 0.98, -0.1, '#b8a0e8'], [-0.18, 0.84, 0.05, '#b8a0e8'], [0.12, 0.88, 0.12, '#8ab0f0'], [-0.3, 0.7, -0.06, '#8ab0f0']]) post(x, y, r, c);   // FRIOS (porta de baixo)
    for (const [x, y, c] of [[0.2, 1.75, '#d8584a'], [-0.35, 1.65, '#2e3a78'], [0.28, 0.6, '#d8584a'], [0.3, 1.5, '#e8a03a']]) { const m = cil(y < 1.25 ? pb : f, 0.018, 0.018, 0.012, T(c), x, y, 0.38, 10, { cast: false }); m.rotation.x = Math.PI / 2; }   // ímãs
    B(f, -0.3, 0.3, 1.9, 1.96, -0.2, 0.2, T('#e8d8c4')); cil(f, 0.12, 0.12, 0.1, T('#d8584a'), -0.15, 2.01, 0, 14); }   // caixa e vaso em cima
  // calendário na parede do fundo
  { const c = new THREE.Group(); c.position.set(1.7, 1.75, Z0 + 0.02); g.add(c); B(c, -0.18, 0.18, -0.24, 0.24, 0, 0.02, T('#f6ece0')); B(c, -0.18, 0.18, 0.12, 0.24, 0.02, 0.025, T('#c8383c'), { cast: false });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) B(c, -0.14 + j * 0.1, -0.07 + j * 0.1, -0.2 + i * 0.07, -0.15 + i * 0.07, 0.02, 0.024, T(['#d8c8b8', '#f0c46a', '#d8c8b8'][j]), { cast: false }); }

  // ------------------------------------------------------------------ MESA de madeira com 4 cadeiras, BULE, XÍCARAS, fruteira e PENDENTE
  const MX = 1.15, MZ = 0.25;
  { const m = new THREE.Group(); m.position.set(MX, 0, MZ); g.add(m);
    B(m, -0.85, 0.85, 0.72, 0.77, -0.5, 0.5, mad); B(m, -0.8, 0.8, 0.66, 0.72, -0.45, 0.45, madEsc);
    for (const [x, z] of [[-0.78, -0.43], [0.78, -0.43], [-0.78, 0.43], [0.78, 0.43]]) { B(m, x - 0.04, x + 0.04, 0, 0.72, z - 0.04, z + 0.04, madEsc); }
    // toalha de pano xadrez no centro (coral/creme) — sem verde
    const xad = T('#ffffff', { map: TX.xadrezTex('#d8584a', '#f6ecdc') }); const tw = B(m, -0.42, 0.42, 0.771, 0.776, -0.5, 0.5, xad, { tile: 0.3, cast: false });
    // bule de cerâmica creme com tampa, bico e alça + 3 xícaras com pires + açucareiro
    const bule = new THREE.Group(); bule.position.set(-0.05, 0.776, 0.0); m.add(bule);
    esf(bule, 0.1, T('#f2e4c8'), 0, 0.1, 0, 1, 0.92, 1); cil(bule, 0.06, 0.09, 0.03, T('#f2e4c8'), 0, 0.2, 0, 16); cil(bule, 0.075, 0.062, 0.025, T('#d8584a'), 0, 0.225, 0, 16); esf(bule, 0.022, T('#d8584a'), 0, 0.255, 0);
    tubo(bule, [[0.08, 0.06, 0], [0.16, 0.1, 0], [0.2, 0.2, 0]], 0.017, T('#f2e4c8'), 10);
    toro(bule, 0.06, 0.012, Math.PI * 1.15, T('#f2e4c8'), -0.095, 0.11, 0, [0, 0, Math.PI * 0.42], [6, 14]);
    for (const [x, z, r] of [[-0.3, 0.2, 0], [0.22, 0.22, 0.4], [0.05, -0.28, -0.3]]) { const c = new THREE.Group(); c.position.set(x, 0.776, z); c.rotation.y = r; m.add(c);
      cil(c, 0.075, 0.06, 0.012, T('#f6ecdc'), 0, 0.006, 0, 18); cil(c, 0.05, 0.036, 0.07, T(['#d8584a', '#2e3a78', '#e8a03a'][(x * 10 | 0) & 1 ? 1 : (z > 0 ? 0 : 2)]), 0, 0.048, 0, 16); toro(c, 0.026, 0.008, Math.PI * 1.2, T('#f6ecdc'), 0.056, 0.05, 0, [0, 0, -Math.PI * 0.6], [5, 10]); }
    { const c = new THREE.Group(); c.position.set(0.35, 0.776, -0.25); m.add(c); cil(c, 0.06, 0.05, 0.06, T('#f6ecdc'), 0, 0.03, 0, 14); cil(c, 0.062, 0.062, 0.015, T('#d8584a'), 0, 0.07, 0, 14); }
    // fruteira (frutas laranja/coral/vinho) e cesto de pão
    { const f = new THREE.Group(); f.position.set(0.5, 0.776, 0.1); m.add(f); cil(f, 0.13, 0.1, 0.07, T('#a85a3c', { map: madeira }), 0, 0.035, 0, 16);
      [[0.0, 0.1, 0.0, '#e8a03a'], [0.07, 0.09, 0.05, '#d8584a'], [-0.06, 0.1, 0.04, '#e8785a'], [0.0, 0.08, -0.07, '#a83a58'], [-0.05, 0.09, -0.05, '#f0c46a']].forEach(([x, y, z, c]) => esf(f, 0.05, T(c), x, y, z)); }
    // 4 cadeiras de madeira com assento coral (2 em cada lado maior), levemente afastadas
    const cad = (x, z, rot, cor) => { const k = new THREE.Group(); k.position.set(x, 0, z); k.rotation.y = rot; m.add(k);
      B(k, -0.22, 0.22, 0.42, 0.47, -0.21, 0.21, T(cor)); for (const [px, pz] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) B(k, px - 0.022, px + 0.022, 0, 0.42, pz - 0.022, pz + 0.022, madEsc);
      B(k, -0.22, 0.22, 0.47, 0.95, 0.19, 0.22, mad); for (const px of [-0.14, 0, 0.14]) B(k, px - 0.015, px + 0.015, 0.5, 0.9, 0.17, 0.2, madEsc, { cast: false }); };
    cad(-0.38, -0.75, Math.PI, '#d8584a'); cad(0.38, -0.75, Math.PI, '#d8584a'); cad(-0.45, 0.8, 0.12, '#e8a03a'); cad(0.4, 0.72, -0.2, '#e8a03a'); }
  { const p = new THREE.Group(); p.position.set(MX, 0, MZ); g.add(p);                                                  // pendente de abajur de pano sobre a mesa
    cil(p, 0.008, 0.008, 1.0, ferro, 0, H - 0.5, 0, 6, { cast: false });
    const sm = new THREE.MeshToonMaterial({ color: '#f4d8b0', gradientMap: grad, side: THREE.DoubleSide, emissive: new THREE.Color('#ffb868'), emissiveIntensity: 0.9 * K });
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.32, 0.24, 28, 1, true), sm); sh.position.y = 1.74; p.add(sh); sh.castShadow = false;
    const bu = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), Basic(L.lampada('#fff0c0', '#d8c8b0'))); bu.position.y = 1.68; p.add(bu); halo(p, 0, 1.68, 0, 1.4, 0.55 * K);
    const pl = new THREE.PointLight(0xffb868, 4.4 * K, 6.5, 2); pl.position.set(0, 1.6, 0); p.add(pl); luzes.pendente = pl;
    const sp = new THREE.SpotLight(0xffb468, 9 * K, 5, Math.PI / 3, 0.7, 2); sp.position.set(0, 1.64, 0); sp.target.position.set(0, 0.7, 0); sp.castShadow = K > 0.4; sp.shadow.mapSize.set(1024, 1024); sp.shadow.camera.near = 0.15; sp.shadow.camera.far = 5; sp.shadow.bias = -0.001; sp.shadow.radius = 3; p.add(sp, sp.target); luzes.pendenteSpot = sp; }

  // ------------------------------------------------------------------ porta (parede direita), relógio, tapete de retalhos (só cores quentes: listra azul ao lado de laranja viraria oliva no antialiasing), vasos
  { const pm = T('#e0b890', { map: madeira });
    B(g, X1 - 0.09, X1 - 0.03, 0, DH, DZ0, DZ1, pm);   // folha cobre o vão inteiro (sem fresta para o céu)
    for (const [za, zb, ya, yb] of [[0.12, 0.42, 1.15, 2.0], [0.55, 0.85, 1.15, 2.0], [0.12, 0.42, 0.15, 1.0], [0.55, 0.85, 0.15, 1.0]]) B(g, X1 - 0.115, X1 - 0.09, ya, yb, DZ0 + 0.02 + za, DZ0 + 0.02 + zb, T('#c89868'), { cast: false });
    for (const [a, b] of [[DZ0 - 0.09, DZ0], [DZ1, DZ1 + 0.09]]) B(g, X1 - 0.035, X1, 0, DH + 0.09, a, b, branco, { cast: false }); B(g, X1 - 0.035, X1, DH, DH + 0.09, DZ0 - 0.09, DZ1 + 0.09, branco, { cast: false });
    esf(g, 0.035, T('#d8a84a'), X1 - 0.15, 1.02, DZ0 + 0.1); }
  { const c = new THREE.Group(); c.position.set(X1 - 0.02, 2.05, 0.4); c.rotation.y = -Math.PI / 2; g.add(c);
    cil(c, 0.22, 0.22, 0.04, T('#3a2630'), 0, 0, 0.02, 26).rotation.x = Math.PI / 2;
    const face = TX.canvasTex(128, 128, (x) => { x.fillStyle = '#f6ecdc'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.strokeStyle = '#2a1a24'; x.lineWidth = 5; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.beginPath(); x.moveTo(64 + Math.sin(a) * 48, 64 - Math.cos(a) * 48); x.lineTo(64 + Math.sin(a) * 58, 64 - Math.cos(a) * 58); x.stroke(); } x.lineWidth = 6; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.sin(2.6) * 28, 64 - Math.cos(2.6) * 28); x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.sin(0.4) * 42, 64 - Math.cos(0.4) * 42); x.stroke(); });
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.2, 28), new THREE.MeshToonMaterial({ map: face, gradientMap: grad })); f.position.z = 0.045; c.add(f); }
  { const tap = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.2), T('#ffffff', { map: TX.listrasTex(['#d8584a', '#f2d8b0', '#a83a58', '#f2d8b0', '#e8a03a', '#f2d8b0', '#8a2e48']) })); tap.rotation.x = -Math.PI / 2; tap.position.set(-0.3, 0.012, 1.4); tap.receiveShadow = true; g.add(tap); }
  kit.planta(g, X0 + 0.5, Z1 - 0.5, 1.1, ['#e8a03a', '#d9704a', '#9a3a5a']);
  { const v = new THREE.Group(); v.position.set(-1.9, 0.9, 0.3); g.add(v); cil(v, 0.07, 0.05, 0.2, T('#2e3a78'), 0, 0.1, 0, 14); [['#e8785a', 0, 0.27, 0], ['#f0c46a', 0.05, 0.23, 0.03], ['#a83a58', -0.05, 0.25, -0.03]].forEach(([c, x, y, z]) => esf(v, 0.05, T(c), x, y, z)); }
  // lixeira de pedal e escorredor
  cil(g, 0.13, 0.11, 0.34, T('#d8584a'), X0 + 0.9, 0.17, 0.5, 14); cil(g, 0.135, 0.135, 0.03, T('#f6f2ee'), X0 + 0.9, 0.35, 0.5, 14);
  return { luzes };
}
