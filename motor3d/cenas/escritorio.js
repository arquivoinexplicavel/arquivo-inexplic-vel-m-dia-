// Cenário "Escritório" — sala de investigação do Polo, 6,4 x 6,6 x 3 m (paredes com espessura real). Mesa de madeira com luminária
// articulada FUNCIONAL (SpotLight com sombra + feixe visível: cone quente real à noite), cadeira giratória, quadro de cortiça com notas,
// fotos e FIOS VERMELHOS ligando as pistas, arquivo metálico, estante, cabideiro, globo, telefone de disco, lupa e uma janela com
// PERSIANA que risca o piso com listras de luz/sombra reais. Convenções: 1 u = 1 m; quadro de pistas na parede do fundo (z = -3,2).
import * as THREE from 'three';
import * as TX from '../src/texturas.js';
import { sala } from './sala.js';
import { fila } from './fundo.js';

export const meta = {
  nome: 'escritorio', titulo: 'Sala de investigação',
  chao: 0, palco: { x: -0.9, z: -0.2 },
  limites: { x: [-2.9, 2.9], y: [0.08, 2.75], z: [-2.9, 3.1] },
  rng: 1947,
  luz: {
    alvo: [0, 1, 0],
    sol: { dia: [0.82, 0.52, 0.1], entardecer: [0.92, 0.28, 0.12], noite: [0.75, 0.5, 0.15] },
    sombra: { meia: 6.5, mapa: 2048, near: 1, far: 45, normalBias: 0.03, bias: -0.0003 },
    sombraNoite: true, lua: true, hemiK: { dia: 0.5, entardecer: 0.55, noite: 0.85 }, solK: { dia: 1.0, entardecer: 1.0, noite: 1.3 },
    fog: { near: 40, far: 160 },
    ambiente: { dia: ['#ffeedd', 0.5], entardecer: ['#ffd0b0', 0.42], noite: ['#8a7ab8', 0.5] },
  },
};

const X0 = -3.2, X1 = 3.2, Z0 = -3.2, Z1 = 3.4, H = 3.0;

export function construir({ scene, kit, L }) {
  const { grad, R, T, Basic, Emis, B, plano, cil, esf, toro, tubo, caixaR, halo, feixe } = kit;
  const g = new THREE.Group(); scene.add(g);
  const luzes = {}, K = L.K;
  const madeira = TX.madeiraTex(), papel = TX.papelParedeTex();
  const madEsc = T('#6a3c2c', { map: madeira }), madMed = T('#9a5a3c', { map: madeira }), aco = T('#cfc8dc'), ferro = T('#2e2438');

  // ------------------------------------------------------------------ casca: papel de parede vinho, lambri de madeira, janela (direita) e porta (esquerda)
  const WZ0 = -1.8, WZ1 = 1.2, WY0 = 0.9, WY1 = 2.5, DZ0 = 1.7, DZ1 = 2.7, DH = 2.15;
  sala(kit, g, { x0: X0, x1: X1, z0: Z0, z1: Z1, H, mats: { fundo: T('#7a3448', { map: papel }), esq: T('#6e2e40', { map: papel }), dir: T('#6e2e40', { map: papel }), frente: T('#6e2e40', { map: papel }), teto: T('#e8d8c4') },
    vaos: { dir: [{ z0: WZ0, z1: WZ1, y0: WY0, y1: WY1 }], esq: [{ z0: DZ0, z1: DZ1, y0: 0, y1: DH }] }, laje: T('#4a3a40') });
  plano(g, X0, X1, Z0, Z1, 0, T('#ffffff', { map: TX.tabuasTex([112, 66, 44]) }), 1.2);
  const lamb = T('#5a3426', { map: madeira });
  B(g, X0, X0 + 0.04, 0, 1.0, Z0, DZ0, lamb, { cast: false }); B(g, X0, X0 + 0.04, 0, 1.0, DZ1, Z1, lamb, { cast: false }); B(g, X0, X1, 0, 1.0, Z0, Z0 + 0.04, lamb, { cast: false }); B(g, X0, X1, 0, 1.0, Z1 - 0.04, Z1, lamb, { cast: false });
  B(g, X1 - 0.04, X1, 0, 1.0, Z0, WZ0, lamb, { cast: false }); B(g, X1 - 0.04, X1, 0, 0.9, WZ0, WZ1, lamb, { cast: false }); B(g, X1 - 0.04, X1, 0, 1.0, WZ1, Z1, lamb, { cast: false });
  for (const [a, b, c, d, rx, rz] of [[X0, X0 + 0.07, Z0, DZ0, 1, 0], [X0, X0 + 0.07, DZ1, Z1, 1, 0]]) B(g, a, b, 1.0, 1.06, c, d, madMed, { cast: false });
  B(g, X0, X1, 1.0, 1.06, Z0, Z0 + 0.07, madMed, { cast: false }); B(g, X1 - 0.07, X1, 1.0, 1.06, WZ1, Z1, madMed, { cast: false }); B(g, X1 - 0.07, X1, 1.0, 1.06, Z0, WZ0, madMed, { cast: false });
  B(g, X0, X1, H - 0.14, H, Z0, Z0 + 0.14, T('#f2e4d0'), { cast: false }); B(g, X0, X0 + 0.14, H - 0.14, H, Z0, Z1, T('#f2e4d0'), { cast: false }); B(g, X1 - 0.14, X1, H - 0.14, H, Z0, Z1, T('#f2e4d0'), { cast: false });
  for (const z of [-1.8, 0.2, 2.2]) B(g, X0, X1, H - 0.18, H, z - 0.1, z + 0.1, madEsc, { cast: false });

  // ------------------------------------------------------------------ janela com persiana (lâminas que projetam listras de sombra reais) + cidade lá fora
  const wm = T('#f2e8dc');
  for (const [z0, z1, y0, y1] of [[WZ0, WZ1, WY0, WY0 + 0.08], [WZ0, WZ1, WY1 - 0.08, WY1]]) B(g, X1, X1 + 0.2, y0, y1, z0, z1, wm);
  for (const z of [WZ0, WZ1]) B(g, X1, X1 + 0.2, WY0, WY1, z - (z === WZ0 ? 0 : 0.08), z + (z === WZ0 ? 0.08 : 0), wm);
  B(g, X1 + 0.07, X1 + 0.13, WY0, WY1, (WZ0 + WZ1) / 2 - 0.025, (WZ0 + WZ1) / 2 + 0.025, wm);
  for (const [a, b] of [[WZ0 - 0.1, WZ0], [WZ1, WZ1 + 0.1]]) B(g, X1 - 0.03, X1, WY0 - 0.1, WY1 + 0.1, a, b, wm, { cast: false }); B(g, X1 - 0.03, X1, WY1, WY1 + 0.1, WZ0 - 0.1, WZ1 + 0.1, wm, { cast: false }); B(g, X1 - 0.15, X1, WY0 - 0.05, WY0, WZ0 - 0.12, WZ1 + 0.12, wm);
  const vid = new THREE.Mesh(new THREE.PlaneGeometry(WZ1 - WZ0 - 0.16, WY1 - WY0 - 0.16), new THREE.MeshBasicMaterial({ color: 0xdce8ff, transparent: true, opacity: 0.07, depthWrite: false })); vid.rotation.y = -Math.PI / 2; vid.position.set(X1 + 0.1, (WY0 + WY1) / 2, (WZ0 + WZ1) / 2); g.add(vid);
  { const sl = new THREE.MeshToonMaterial({ color: '#e8dccf', gradientMap: grad, side: THREE.DoubleSide });
    for (let y = WY0 + 0.1; y < WY1 - 0.08; y += 0.085) { const lam = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.012, WZ1 - WZ0 - 0.1), sl); lam.position.set(X1 - 0.12, y, (WZ0 + WZ1) / 2); lam.rotation.z = -0.62; lam.castShadow = lam.receiveShadow = true; g.add(lam); }
    B(g, X1 - 0.2, X1 - 0.05, WY1 - 0.1, WY1 - 0.02, WZ0 + 0.02, WZ1 - 0.02, T('#c8b8a8')); for (const z of [WZ0 + 0.3, WZ1 - 0.3]) B(g, X1 - 0.13, X1 - 0.125, WY0 + 0.05, WY1 - 0.1, z - 0.004, z + 0.004, T('#a89888'), { cast: false }); }
  const fora = new THREE.Group(); scene.add(fora); { const pf = new THREE.Group(); pf.position.set(24, 0, 0); pf.rotation.y = -Math.PI / 2; fora.add(pf); fila(kit, L, pf, { corNaTextura: true, n: 9, larg: [6, 11], alt: [10, 24], y0: -8, seed: 1500, z: 0, x0: -44, prof: 12, acesas: 0.45 }); }

  // ------------------------------------------------------------------ mesa de madeira + cadeira giratória + tapete
  const tap = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.95), T('#ffffff', { map: TX.tapeteTex() })); tap.rotation.x = -Math.PI / 2; tap.position.set(0, 0.012, -0.5); tap.receiveShadow = true; g.add(tap);
  const DX = -0.2, DZ = -1.35, DY = 0.76;
  B(g, DX - 1.0, DX + 1.0, DY - 0.05, DY, DZ - 0.45, DZ + 0.45, madMed, { tile: 0.9 }); B(g, DX - 1.04, DX + 1.04, DY, DY + 0.012, DZ - 0.47, DZ + 0.47, T('#3a2c30'), { cast: false });   // tampo + bordas
  for (const s of [-1, 1]) { const x0 = s < 0 ? DX - 0.98 : DX + 0.6, x1 = s < 0 ? DX - 0.6 : DX + 0.98, cx = (x0 + x1) / 2;
    B(g, x0, x1, 0.05, DY - 0.05, DZ - 0.4, DZ + 0.4, madEsc); B(g, x0 - 0.01, x1 + 0.01, 0, 0.05, DZ - 0.41, DZ + 0.41, T('#3a2218'), { cast: false });
    for (let i = 0; i < 3; i++) { const y0 = 0.09 + i * 0.2; B(g, x0 + 0.02, x1 - 0.02, y0, y0 + 0.18, DZ + 0.4, DZ + 0.415, T('#7a4a34', { map: madeira }), { cast: false }); esf(g, 0.016, T('#d8a84a'), cx, y0 + 0.09, DZ + 0.43); } }
  B(g, DX - 0.78, DX + 0.78, 0.2, 0.72, DZ - 0.42, DZ - 0.4, madEsc, { cast: false });
  B(g, DX - 0.78, DX + 0.78, 0.5, 0.55, DZ - 0.38, DZ + 0.2, madEsc, { cast: false });
  // objetos sobre a mesa: mata-borrão de couro, papéis, pasta, lupa, telefone de disco, caneca, porta-canetas
  caixaR(g, 0.75, 0.012, 0.48, 0.005, T('#3a2630'), DX - 0.1, DY + 0.018, DZ + 0.05, { seg: 1 });
  [[-0.35, 0.0, 0.18, '#f6ecdc', 0.1], [-0.2, 0.06, 0.2, '#fbf4e8', -0.15], [0.05, 0.02, 0.2, '#f0e4cc', 0.25]].forEach(([dx, dz, w, c, ry], i) => { const p = B(g, -w / 2, w / 2, 0, 0.004 + i * 0.002, -0.14, 0.14, T(c), { cast: false }); p.position.set(DX + dx - 0.1, DY + 0.026 + i * 0.003, DZ + dz + 0.05); p.rotation.y = ry; });
  { const p = B(g, -0.17, 0.17, 0, 0.012, -0.12, 0.12, T('#e0b878'), { cast: false }); p.position.set(DX + 0.18, DY + 0.034, DZ + 0.12); p.rotation.y = -0.15; const q = B(g, -0.16, 0.16, 0, 0.003, -0.11, 0.11, T('#f6ecdc'), { cast: false }); q.position.set(DX + 0.2, DY + 0.05, DZ + 0.13); q.rotation.y = -0.1; }
  toro(g, 0.055, 0.008, Math.PI * 2, T('#2a2236'), DX - 0.45, DY + 0.045, DZ + 0.28, [Math.PI / 2, 0, 0], [6, 20]); cil(g, 0.052, 0.052, 0.005, new THREE.MeshToonMaterial({ color: '#cfe0ff', gradientMap: grad, transparent: true, opacity: 0.45 }), DX - 0.45, DY + 0.045, DZ + 0.28, 20).castShadow = false; B(g, DX - 0.4, DX - 0.15, DY + 0.036, DY + 0.05, DZ + 0.3, DZ + 0.318, T('#2a2236'), { cast: false });
  { const t = new THREE.Group(); t.position.set(DX + 0.55, DY, DZ - 0.15); g.add(t); caixaR(t, 0.24, 0.1, 0.2, 0.03, T('#2a2236'), 0, 0.06, 0, { seg: 3 }); cil(t, 0.07, 0.07, 0.02, T('#cfc8dc'), 0, 0.12, 0, 18); cil(t, 0.012, 0.012, 0.2, T('#2a2236'), -0.11, 0.1, 0.06, 6).rotation.z = Math.PI / 2; }
  cil(g, 0.04, 0.035, 0.09, T('#f6ecdc'), DX - 0.7, DY + 0.045, DZ - 0.2, 14); cil(g, 0.04, 0.04, 0.1, T('#8a2e48'), DX - 0.75, DY + 0.05, DZ - 0.05, 12);
  for (const [dx, dz, c] of [[0.0, 0.0, '#c8383c'], [0.012, 0.01, '#2e3a78'], [-0.01, 0.012, '#e8a03a']]) { const l = cil(g, 0.004, 0.004, 0.14, T(c), DX - 0.75 + dx, DY + 0.14, DZ - 0.05 + dz, 5); l.rotation.z = (dx || 0.02) * 6; }
  // luminária de mesa articulada (FUNCIONAL): base, dois braços, cabeça em cone com lâmpada; SpotLight + feixe
  { const lx = DX + 0.78, lz = DZ - 0.28, ouro = T('#e8a03a'), joint = [lx - 0.14, DY + 0.42, lz + 0.1], head = [lx - 0.42, DY + 0.5, lz + 0.42], tgt = [lx - 0.62, DY + 0.01, lz + 0.62];
    cil(g, 0.09, 0.1, 0.03, ferro, lx, DY + 0.015, lz, 20); cil(g, 0.02, 0.02, 0.06, ferro, lx, DY + 0.06, lz, 10);
    kit.tubo(g, [[lx, DY + 0.07, lz], [lx - 0.02, DY + 0.24, lz + 0.03], joint], 0.012, ouro, 12); kit.tubo(g, [joint, [joint[0] - 0.14, joint[1] + 0.12, joint[2] + 0.16], [head[0] + 0.06, head[1] + 0.07, head[2] - 0.05]], 0.011, ouro, 14);
    esf(g, 0.022, ouro, joint[0], joint[1], joint[2]);
    const cab = new THREE.Group(); cab.position.set(...head); cab.lookAt(...tgt); cab.rotateX(Math.PI / 2); g.add(cab);                                   // eixo Y do cone aponta para a mesa
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.13, 0.14, 24, 1, true), new THREE.MeshToonMaterial({ color: '#e8a03a', gradientMap: grad, side: THREE.DoubleSide, emissive: new THREE.Color('#ffb060'), emissiveIntensity: 0.25 * K })); cone.position.y = -0.0; cone.castShadow = false; cab.add(cone);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), Basic(L.lampada('#fff0c0', '#d8c8b0'))); bulb.position.y = -0.05; cab.add(bulb); halo(cab, 0, -0.05, 0, 0.9, 0.6 * K);
    const hp = new THREE.Vector3(head[0], head[1] - 0.04, head[2]);
    const sp = new THREE.SpotLight(0xffb468, 14 * K, 6, Math.PI / 4.2, 0.6, 2); sp.position.copy(hp); sp.target.position.set(...tgt); sp.castShadow = K > 0.2; sp.shadow.mapSize.set(1024, 1024); sp.shadow.camera.near = 0.1; sp.shadow.camera.far = 6; sp.shadow.bias = -0.0008; sp.shadow.normalBias = 0.02; sp.shadow.radius = 3; g.add(sp, sp.target); luzes.mesa = sp;
    const gl = new THREE.PointLight(0xffa860, 1.8 * K, 5, 2); gl.position.set(head[0], head[1] + 0.1, head[2]); g.add(gl);
    if (K > 0.05) feixe(g, [hp.x, hp.y, hp.z], tgt, 0.95, 0.42, 0.22 * K, [1.0, 0.66, 0.34]); }
  // cadeira giratória (couro vinho)
  { const c = new THREE.Group(); c.position.set(DX + 0.1, 0, DZ - 0.95); c.rotation.y = 0.35; g.add(c); const co = T('#8a2e48');
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const p = B(c, -0.27, 0.0, 0.07, 0.1, -0.015, 0.015, ferro); p.rotation.y = a; p.position.set(Math.cos(a) * 0.14, 0, -Math.sin(a) * 0.14); p.position.y = 0; const w = cil(c, 0.03, 0.03, 0.03, ferro, Math.cos(a) * 0.27, 0.035, -Math.sin(a) * 0.27, 8); w.rotation.x = Math.PI / 2; }
    cil(c, 0.03, 0.03, 0.38, aco, 0, 0.27, 0, 10); caixaR(c, 0.5, 0.1, 0.5, 0.04, co, 0, 0.5, 0, { seg: 3 }); caixaR(c, 0.5, 0.62, 0.1, 0.05, co, 0, 0.86, -0.25, { rot: [-0.14, 0, 0], seg: 3 });
    for (const s of [-1, 1]) { B(c, s * 0.27 - 0.02, s * 0.27 + 0.02, 0.56, 0.7, -0.16, 0.16, ferro, { cast: false }); caixaR(c, 0.06, 0.04, 0.3, 0.015, co, s * 0.27, 0.71, 0, { seg: 2 }); } }

  // ------------------------------------------------------------------ quadro de cortiça com notas, fotos, pinos e FIOS VERMELHOS ligando as pistas
  { const bx = DX, by = 1.98, bz = Z0 + 0.04, bw = 2.4, bh = 1.35; const q = new THREE.Group(); q.position.set(bx, by, bz); g.add(q);
    B(q, -bw / 2 - 0.06, bw / 2 + 0.06, -bh / 2 - 0.06, bh / 2 + 0.06, 0, 0.05, madEsc); const cork = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshToonMaterial({ map: TX.corticaTex(), gradientMap: grad })); cork.position.z = 0.052; q.add(cork);
    const pts = []; const notaC = ['#f0d050', '#f2a0b8', '#f0a050', '#a8c8f0', '#f6ecdc'];
    const prender = (x, y, c = '#c8283a') => { esf(q, 0.014, T(c), x, y, 0.09, 1, 1, 0.7, [8, 6]); pts.push([x, y]); };
    for (let i = 0; i < 9; i++) { const x = -bw / 2 + 0.22 + (i % 5) * 0.46 + (R() - 0.5) * 0.1, y = (i < 5 ? 0.3 : -0.3) + (R() - 0.5) * 0.18, w = 0.2 + R() * 0.06, h = w * (0.9 + R() * 0.2);
      if (i % 3 === 1) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.21), new THREE.MeshToonMaterial({ map: TX.fotoTex(i + 1), gradientMap: grad })); f.position.set(x, y, 0.062); f.rotation.z = (R() - 0.5) * 0.3; q.add(f); }
      else { const n = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: TX.papelTex(notaC[i % notaC.length]), gradientMap: grad })); n.position.set(x, y, 0.062); n.rotation.z = (R() - 0.5) * 0.25; q.add(n); }
      prender(x, y + 0.09); }
    prender(0.0, 0.0, '#f0c46a'); prender(-0.55, 0.05, '#2e3a78'); prender(0.62, -0.05, '#f0c46a');
    const fio = (a, b) => { const A = new THREE.Vector3(a[0], a[1], 0.095), Bv = new THREE.Vector3(b[0], b[1], 0.095), d = Bv.clone().sub(A), len = d.length(), m = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, len, 5), T('#c8283a')); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; q.add(m); };
    [[0, 3], [3, 5], [5, 1], [1, 6], [6, 9], [9, 4], [4, 7], [7, 2], [2, 10], [10, 8], [0, 9], [3, 10], [6, 11]].forEach(([a, b]) => { if (pts[a] && pts[b]) fio(pts[a], pts[b]); }); }

  // ------------------------------------------------------------------ arquivo metálico, estante com livros, cabideiro, globo, lixeira, relógio, porta com vidro fosco
  { const a = new THREE.Group(); a.position.set(-2.55, 0, Z0 + 0.4); g.add(a); const cinza = T('#8a96b0');
    B(a, -0.26, 0.26, 0.04, 1.35, -0.3, 0.3, cinza); B(a, -0.28, 0.28, 1.35, 1.38, -0.32, 0.32, T('#a8b4cc')); for (let i = 0; i < 4; i++) { const y = 0.08 + i * 0.32; B(a, -0.24, 0.24, y, y + 0.29, 0.3, 0.315, T('#9ca8c2'), { cast: false }); B(a, -0.08, 0.08, y + 0.2, y + 0.24, 0.315, 0.33, aco, { cast: false }); B(a, -0.1, 0.1, y + 0.1, y + 0.17, 0.318, 0.322, T('#f6ecdc'), { cast: false }); }
    for (let i = 0; i < 5; i++) B(a, -0.2 + i * 0.07, -0.16 + i * 0.07, 1.38, 1.38 + 0.22 + (i % 2) * 0.05, -0.18, 0.18, T(['#e0b878', '#d8584a', '#2e3a78', '#e0b878', '#a83a58'][i])); }
  { const a = new THREE.Group(); a.position.set(-1.95, 0, Z0 + 0.4); g.add(a); B(a, -0.26, 0.26, 0.04, 0.85, -0.3, 0.3, T('#7a86a8')); for (let i = 0; i < 2; i++) { const y = 0.08 + i * 0.38; B(a, -0.24, 0.24, y, y + 0.35, 0.3, 0.315, T('#8a96b8'), { cast: false }); B(a, -0.08, 0.08, y + 0.22, y + 0.26, 0.315, 0.33, aco, { cast: false }); } }
  { const e = new THREE.Group(); e.position.set(X0 + 0.19, 0, -0.9); g.add(e); const wd = T('#6a3c2c', { map: madeira }); const cores = ['#c8443c', '#e8a63a', '#2a3a7a', '#e87a5a', '#f2e4c8', '#8a2a4a', '#5a4a9a', '#f0c46a', '#a85a3a'];
    B(e, -0.19, 0.19, 0, 2.1, -1.0, -0.96, wd); B(e, -0.19, 0.19, 0, 2.1, 0.96, 1.0, wd); B(e, -0.19, -0.15, 0, 2.1, -1.0, 1.0, wd); for (const y of [0.0, 0.5, 0.95, 1.4, 1.85, 2.1]) B(e, -0.19, 0.19, y, y + 0.04, -1.0, 1.0, wd);
    for (const y of [0.04, 0.54, 0.99, 1.44, 1.89]) { let z = -0.92; while (z < 0.9) { const w = 0.03 + R() * 0.035, h = 0.3 + R() * 0.12; if (R() < 0.08) { z += 0.12; continue; } B(e, -0.15, 0.13, y, y + h, z, z + w, T(cores[(R() * cores.length) | 0]), { cast: false }); z += w + 0.004; } }
    kit.caixaR(e, 0.2, 0.12, 0.3, 0.02, T('#c89a68'), 0.0, 0.97, 0.0, { rot: [0, 0.3, 0] }); }
  { const c = new THREE.Group(); c.position.set(2.7, 0, Z0 + 0.45); g.add(c); cil(c, 0.2, 0.22, 0.04, ferro, 0, 0.02, 0, 16); cil(c, 0.025, 0.025, 1.75, T('#6a3c2c'), 0, 0.9, 0, 10);
    for (const [a2, y] of [[0.4, 1.7], [2.2, 1.7], [3.9, 1.7], [5.4, 1.7]]) { const h = cil(c, 0.01, 0.01, 0.2, T('#d8a84a'), Math.cos(a2) * 0.1, y + 0.04, Math.sin(a2) * 0.1, 6); h.rotation.set(Math.sin(a2) * 0.9, 0, -Math.cos(a2) * 0.9); }
    caixaR(c, 0.42, 0.95, 0.2, 0.08, T('#b08858'), 0.02, 1.15, 0.12, { rot: [0.05, 0, 0.04] });                                   // sobretudo bege pendurado
    cil(c, 0.2, 0.2, 0.015, T('#8a2e48'), 0.0, 1.8, -0.02, 20); cil(c, 0.11, 0.12, 0.13, T('#8a2e48'), 0.0, 1.87, -0.02, 18); cil(c, 0.115, 0.115, 0.03, T('#2a1a26'), 0.0, 1.85, -0.02, 18); }
  { const gb = new THREE.Group(); gb.position.set(-2.55, 0, 1.0); g.add(gb); cil(gb, 0.15, 0.17, 0.04, ferro, 0, 0.02, 0, 16); cil(gb, 0.02, 0.02, 0.5, T('#c8a060'), 0, 0.27, 0, 8);
    const tx = TX.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#2e3a78'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8a03a'; for (const [x, y, rx, ry] of [[50, 50, 30, 22], [110, 76, 22, 28], [170, 44, 34, 18], [215, 80, 20, 16], [20, 95, 14, 12]]) { c.beginPath(); c.ellipse(x, y, rx, ry, 0.3, 0, 7); c.fill(); } c.fillStyle = '#d8584a'; c.beginPath(); c.ellipse(140, 100, 18, 10, 0, 0, 7); c.fill(); });
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), new THREE.MeshToonMaterial({ map: tx, gradientMap: grad })); s.position.y = 0.72; s.rotation.z = 0.4; s.castShadow = true; gb.add(s); toro(gb, 0.22, 0.008, Math.PI * 1.4, T('#c8a060'), 0, 0.72, 0, [0, Math.PI / 2, 0.4], [6, 24]); }
  { const b = cil(g, 0.17, 0.14, 0.34, T('#463a56'), 1.2, 0.17, -2.5, 16); for (const [dx, dz, y] of [[0.0, 0.0, 0.4], [0.1, 0.05, 0.36], [-0.08, 0.08, 0.38]]) esf(g, 0.065, T('#f0e6d4'), 1.2 + dx, y, -2.5 + dz, 1, 0.9, 1, [7, 5]); }
  { const c = new THREE.Group(); c.position.set(2.2, 2.25, Z0 + 0.03); g.add(c); cil(c, 0.22, 0.22, 0.05, T('#3a2630'), 0, 0, 0.025, 28).rotation.x = Math.PI / 2;
    const face = TX.canvasTex(128, 128, (x) => { x.fillStyle = '#f6ecdc'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.strokeStyle = '#2a1a24'; x.lineWidth = 5; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.beginPath(); x.moveTo(64 + Math.sin(a) * 50, 64 - Math.cos(a) * 50); x.lineTo(64 + Math.sin(a) * 58, 64 - Math.cos(a) * 58); x.stroke(); } x.lineWidth = 6; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.sin(-1.1) * 28, 64 - Math.cos(-1.1) * 28); x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.sin(0.4) * 42, 64 - Math.cos(0.4) * 42); x.stroke(); });
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.2, 28), new THREE.MeshToonMaterial({ map: face, gradientMap: grad })); f.position.z = 0.055; c.add(f); }
  { const pm = T('#7a4a34', { map: madeira });
    B(g, X0 + 0.03, X0 + 0.09, 0, DH, DZ0 + 0.02, DZ1 - 0.02, pm); B(g, X0 + 0.09, X0 + 0.11, 0.9, 1.9, DZ0 + 0.14, DZ1 - 0.14, Basic(L.noite ? '#cfae8a' : '#f0e6d8'), { cast: false, recv: false });
    for (const [a, b] of [[DZ0 - 0.09, DZ0], [DZ1, DZ1 + 0.09]]) B(g, X0, X0 + 0.04, 0, DH + 0.09, a, b, T('#5a3426'), { cast: false }); B(g, X0, X0 + 0.04, DH, DH + 0.09, DZ0 - 0.09, DZ1 + 0.09, T('#5a3426'), { cast: false }); esf(g, 0.035, T('#d8a84a'), X0 + 0.15, 1.0, DZ1 - 0.12); }
  // lustre simples no centro do teto (luz de enchimento quente)
  // (luz de enchimento quente no teto, sem peça visível)
  const pl = new THREE.PointLight(0xffc888, 3.2 * (0.35 + 0.65 * K), 9, 2); pl.position.set(0, H - 0.7, 0.8); g.add(pl); luzes.teto = pl;
  return { luzes };
}
