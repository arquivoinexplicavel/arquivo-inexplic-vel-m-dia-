// Cenário "Terraço" — cobertura de prédio em 3D: laje de 12 x 10 m texturizada (juntas, manchas, poças reflexivas à noite), mureta/parapeito de 1,15 m em volta,
// CASINHA DA ESCADA no canto direito do fundo (porta de ferro com lâmpada de parede real, janelinha, laje de cobertura) com a CAIXA D'ÁGUA azul em cima,
// TUBULAÇÃO lateral com registro e cotovelos, varal com roupas, 2 condensadores de ar-condicionado, antena e parabólica, cadeiras, vasos, guirlanda de lâmpadas
// sobre o palco e, em volta, o PANORAMA da cidade: 4 fileiras de prédios vizinhos mais baixos (telhados abaixo da mureta) + 2 anéis de arranha-céus
// que sobem acima do horizonte. Muito espaço aberto para ÓRBITA 3D e contra-plongée (céu de nuvens no entardecer, estrelas à noite).
// Convenções: 1 u = 1 m; o chão é o topo da laje (y = 0). Casinha da escada em x 2,6..6, z -5..-2,2. ZERO verde (folhas ocre/coral/vinho; tanque azul fica sobre reboco rosa).
import * as THREE from 'three';
import * as TX from '../src/texturas.js';
import { fila, PALETA } from './fundo.js';
import { criarPocas } from './poca.js';

export const meta = {
  nome: 'terraco', titulo: 'Terraço do prédio',
  chao: 0, palco: { x: -0.6, z: 0.4 },
  limites: { x: [-5.3, 5.3], y: [0.08, 6.5], z: [-4.4, 4.5] },
  rng: 8181,
  luz: {
    alvo: [0, 1, -1],
    sol: { dia: [-0.4, 0.78, 0.5], entardecer: [0.85, 0.26, 0.32], noite: [-0.35, 0.62, 0.45] },
    sombra: { meia: 10, mapa: 2048, near: 1, far: 70, normalBias: 0.05, radius: 2 },
    sombraNoite: true, lua: true, hemiK: { dia: 0.8, entardecer: 0.78, noite: 0.9 }, solK: { dia: 1.0, entardecer: 1.0, noite: 1.1 },
    fog: { near: 30, far: 240 },
  },
};

const X0 = -6, X1 = 6, Z0 = -5, Z1 = 5, HP = 1.15, SX0 = 2.6, SZ1 = -2.2, SH = 2.6;      // parapeito e casinha da escada

export function construir({ scene, kit, L }) {
  const { grad, R, T, Basic, B, plano, cil, esf, toro, tubo, caixaR, halo } = kit;
  const g = new THREE.Group(); scene.add(g);
  const luzes = {}, K = L.K;
  const laje = TX.lajeTex(), concreto = TX.concretoTex(), metal = TX.metalTex(), madeira = TX.madeiraTex();
  const ferro = T('#2e2438'), aco = T('#a8a0b8'), reboco = T('#d9a49c'), cap = T('#e8d8d0');

  // ------------------------------------------------------------------ laje, corpo do prédio e parapeito
  plano(g, X0, X1, Z0, Z1, 0, T('#ffffff', { map: laje }), 2.0);
  B(g, X0 - 0.35, X1 + 0.35, -42, -0.005, Z0 - 0.35, Z1 + 0.35, T('#c89a90', { map: concreto }), { tile: 3, cast: false });                      // corpo do prédio (descendo)
  for (const [a, b, c, d] of [[X0 - 0.3, X1 + 0.3, Z0 - 0.3, Z0], [X0 - 0.3, X1 + 0.3, Z1, Z1 + 0.3], [X0 - 0.3, X0, Z0, Z1], [X1, X1 + 0.3, Z0, Z1]]) { B(g, a, b, 0, HP, c, d, reboco, { tile: 1.5 }); B(g, a - 0.05, b + 0.05, HP, HP + 0.07, c - 0.05, d + 0.05, cap); }
  for (let x = X0 + 1.5; x < X1; x += 3) { B(g, x - 0.1, x + 0.1, 0, HP, Z0 - 0.3, Z0 + 0.02, T('#c88a84'), { cast: false }); B(g, x - 0.1, x + 0.1, 0, HP, Z1 - 0.02, Z1 + 0.3, T('#c88a84'), { cast: false }); }   // pilastras
  B(g, X0 - 0.3, X1 + 0.3, 0.0, 0.1, Z0, Z0 + 0.05, T('#8a6a78'), { cast: false });                                                            // rodapé impermeabilizado
  // ralos, rufos e juntas
  for (const [x, z] of [[-4.2, 2.6], [3.4, 2.0], [-1.0, -3.6]]) { cil(g, 0.13, 0.13, 0.014, T('#3a2e48'), x, 0.007, z, 16, { cast: false }); for (let i = -2; i <= 2; i++) B(g, x + i * 0.04 - 0.008, x + i * 0.04 + 0.008, 0.012, 0.02, z - 0.1, z + 0.1, ferro, { cast: false }); }
  B(g, X0, X1, 0.0, 0.012, 1.8, 1.86, T('#8a7a98'), { cast: false }); B(g, X0, X1, 0.0, 0.012, -2.2, -2.15, T('#8a7a98'), { cast: false });   // rufos/juntas de dilatação

  // ------------------------------------------------------------------ casinha da escada (porta de ferro, lâmpada, janelinha, laje) + CAIXA D'ÁGUA em cima
  { const S = new THREE.Group(); g.add(S);
    B(S, SX0, X1, 0, SH, Z0, SZ1, T('#e3a8a0', { map: concreto }), { tile: 1.6 });                                         // paredes rosadas
    B(S, SX0 - 0.15, X1 + 0.15, SH, SH + 0.2, Z0 - 0.15, SZ1 + 0.2, T('#d8d0dc', { map: concreto }), { tile: 1.5 });        // laje de cobertura com beiral
    B(S, SX0 - 0.02, X1, 0, 0.18, SZ1 - 0.02, SZ1 + 0.02, T('#8a6a78'), { cast: false });
    // porta de ferro com batente, venezianas, trinco e cadeado
    const px = 4.2, pw = 0.95, ph = 2.05, pz = SZ1 + 0.03;
    B(S, px - pw / 2 - 0.1, px + pw / 2 + 0.1, 0, ph + 0.1, pz - 0.0, pz + 0.07, T('#5a3a44'));
    B(S, px - pw / 2, px + pw / 2, 0.0, ph, pz + 0.02, pz + 0.09, T('#7a2e44', { map: metal }));
    for (let i = 0; i < 8; i++) B(S, px - 0.34, px + 0.34, 1.35 + i * 0.07, 1.37 + i * 0.07, pz + 0.09, pz + 0.11, T('#5a1e34'), { cast: false });
    B(S, px + 0.3, px + 0.4, 1.0, 1.04, pz + 0.09, pz + 0.17, T('#d8a84a'), { cast: false }); B(S, px + 0.34, px + 0.4, 0.84, 0.98, pz + 0.09, pz + 0.14, T('#c8c2d4'), { cast: false });
    B(S, px - pw / 2 - 0.4, px - pw / 2 - 0.2, 0.0, 0.07, pz, pz + 0.6, T('#6a4a54'), { cast: false });                                 // degrau
    const lw = 0.35;                                                                                                       // janelinha basculante da escada + luz de dentro
    B(S, 3.1, 3.1 + lw, 1.5, 1.95, SZ1 - 0.0, SZ1 + 0.04, T('#4a3a5a')); { const v = new THREE.Mesh(new THREE.PlaneGeometry(lw - 0.06, 0.39), Basic(L.lampada('#ffd8a0', '#9a90b0'))); v.position.set(3.1 + lw / 2, 1.725, SZ1 + 0.045); S.add(v); }
    // lâmpada de parede (arandela) acima da porta: luz quente REAL
    const lx = px, ly = ph + 0.42, lz = SZ1 + 0.12;
    B(S, lx - 0.06, lx + 0.06, ly - 0.08, ly + 0.08, SZ1, SZ1 + 0.06, ferro); tubo(S, [[lx, ly, SZ1 + 0.05], [lx, ly + 0.04, SZ1 + 0.2], [lx, ly - 0.02, SZ1 + 0.3]], 0.025, ferro, 10, false);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), Basic(L.lampada('#ffe8b0', '#d8c8b0'), { fog: false })); gl.position.set(lx, ly - 0.08, SZ1 + 0.3); S.add(gl);
    halo(S, lx, ly - 0.08, SZ1 + 0.3, 1.8, 0.5 * K, '255,200,120');
    const pl = new THREE.PointLight(0xffb468, 5.5 * K, 10, 2); pl.position.set(lx, ly - 0.1, SZ1 + 0.5); S.add(pl); luzes.escada = pl;
    const sp = new THREE.SpotLight(0xffb468, 14 * K, 11, Math.PI / 3.2, 0.8, 2); sp.position.set(lx, ly - 0.05, SZ1 + 0.3); sp.target.position.set(lx - 0.2, 0, SZ1 + 2.6); sp.castShadow = K > 0.4; sp.shadow.mapSize.set(1024, 1024); sp.shadow.camera.near = 0.2; sp.shadow.camera.far = 11; sp.shadow.bias = -0.0008; sp.shadow.radius = 3; S.add(sp, sp.target); luzes.escadaSpot = sp;
    // caixa d'água azul sobre pedestal de alvenaria, com tampa, cintas, boia e ladeira
    { const tx = 4.5, tz = -3.7, ty = SH + 0.2; B(S, tx - 0.7, tx + 0.7, ty, ty + 0.35, tz - 0.7, tz + 0.7, T('#c8a8a4', { map: concreto }), { tile: 1.2 });
      const azul = T('#3c62bc'); cil(S, 0.95, 0.9, 1.25, azul, tx, ty + 0.35 + 0.625, tz, 28); cil(S, 0.96, 0.96, 0.06, T('#2c4c9c'), tx, ty + 0.35 + 0.2, tz, 28, { cast: false }); cil(S, 0.96, 0.96, 0.06, T('#2c4c9c'), tx, ty + 0.35 + 1.0, tz, 28, { cast: false });
      cil(S, 0.9, 0.7, 0.18, T('#2c4c9c'), tx, ty + 0.35 + 1.34, tz, 28); cil(S, 0.34, 0.34, 0.08, T('#c8c2d4'), tx, ty + 0.35 + 1.47, tz, 18); cil(S, 0.06, 0.06, 0.1, T('#c8c2d4'), tx, ty + 0.35 + 1.56, tz, 10);
      tubo(S, [[tx + 0.9, ty + 0.6, tz], [tx + 1.1, ty + 0.6, tz], [tx + 1.1, ty - 0.1, tz]], 0.04, T('#a8643c'), 12, false);   // saída
      B(S, X1 - 0.12, X1 - 0.07, SH + 0.2, SH + 0.2 + 0.9, -2.7, -2.55, ferro, { cast: false }); }
    // antena de TV (mastro com 5 elementos) e parabólica na laje da casinha
    { const a = new THREE.Group(); a.position.set(3.2, SH + 0.2, -4.4); S.add(a); cil(a, 0.015, 0.015, 2.2, aco, 0, 1.1, 0, 6, { cast: false });
      for (let k = 0; k < 5; k++) B(a, -0.32 + k * 0.01, 0.32 - k * 0.01, 0.9 + k * 0.28, 0.915 + k * 0.28, -0.008, 0.008, aco, { cast: false }); B(a, -0.008, 0.008, 0.9, 2.1, -0.008, 0.008, aco, { cast: false }); }
    { const p = new THREE.Group(); p.position.set(5.4, SH + 0.2, -2.8); p.rotation.set(0, -0.5, 0); S.add(p); cil(p, 0.03, 0.03, 0.5, aco, 0, 0.25, 0, 8, { cast: false });
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.4, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.35), new THREE.MeshToonMaterial({ color: '#e8e0f0', gradientMap: grad, side: THREE.DoubleSide })); d.position.set(0, 0.62, 0); d.rotation.x = -1.2; d.castShadow = true; p.add(d); }
  }

  // ------------------------------------------------------------------ tubulação lateral (parapeito direito) com registro, cotovelos e suportes
  { const px = X1 - 0.12, pipe = T('#a8643c'), azul = T('#4a6ab0');
    const t1 = tubo(g, [[px, 0.42, Z1 - 0.4], [px, 0.42, 1.2], [px, 0.42, -2.0]], 0.045, pipe, 20); tubo(g, [[px, 0.42, -2.0], [px, 0.8, -2.0], [px, 0.8, -2.6]], 0.045, pipe, 10);
    tubo(g, [[px - 0.14, 0.2, 1.6], [px - 0.14, 0.2, 3.5]], 0.03, T('#d8584a'), 10, false); tubo(g, [[px, 0.42, 1.2], [px - 0.14, 0.42, 1.2], [px - 0.14, 0.2, 1.2], [px - 0.14, 0.2, 1.6]], 0.03, T('#d8584a'), 12, false);
    for (const z of [-1.2, 0.4, 2.0, 3.6]) B(g, px - 0.02, px + 0.12, 0.3, 0.46, z - 0.025, z + 0.025, ferro, { cast: false });
    const reg = new THREE.Group(); reg.position.set(px, 0.42, 0.4); g.add(reg); cil(reg, 0.07, 0.07, 0.12, T('#c8a050'), 0, 0, 0, 12).rotation.x = Math.PI / 2; cil(reg, 0.012, 0.012, 0.22, ferro, 0, 0.11, 0, 6, { cast: false }); toro(reg, 0.07, 0.012, Math.PI * 2, T('#c8283c'), 0, 0.22, 0, [Math.PI / 2, 0, 0], [5, 14]);
    for (const z of [-0.6, 1.6]) cil(g, 0.058, 0.058, 0.1, T('#c8a050'), px, 0.42, z, 12).rotation.x = Math.PI / 2; }

  // ------------------------------------------------------------------ varal com roupas (cores quentes + 2 frias bem separadas), cadeiras, mesinha, vasos, balde
  { const y = 2.05, z = -3.7, xa = -5.4, xb = -1.2; for (const x of [xa, xb]) { cil(g, 0.035, 0.04, y + 0.1, T('#6a4a54'), x, (y + 0.1) / 2, z, 8); B(g, x - 0.25, x + 0.25, 0, 0.07, z - 0.25, z + 0.25, T('#8a6a78'), { cast: false }); }
    tubo(g, [[xa, y + 0.02, z], [(xa + xb) / 2, y - 0.09, z], [xb, y + 0.02, z]], 0.006, ferro, 16, false); tubo(g, [[xa, y - 0.2, z], [(xa + xb) / 2, y - 0.3, z], [xb, y - 0.2, z]], 0.006, ferro, 16, false);
    const peca = (x, w, h, cor, yy = 0) => { const sag = (x - (xa + xb) / 2) / ((xb - xa) / 2), by = y + 0.02 - 0.11 * (1 - sag * sag); const m = caixaR(g, w, h, 0.02, 0.012, T(cor), x, by - h / 2 - 0.02 + yy, z + (R() - 0.5) * 0.06, { rot: [0, 0, (R() - 0.5) * 0.06], seg: 2 }); B(g, x - 0.02, x + 0.02, by - 0.045, by + 0.012, z - 0.02, z + 0.02, T('#f6ecdc'), { cast: false }); return m; };
    [[-5.0, 0.55, 0.7, '#d8584a'], [-4.35, 0.45, 0.5, '#f2d8b0'], [-3.8, 0.4, 0.8, '#a83a58'], [-3.2, 0.55, 0.45, '#e8785a'], [-2.6, 0.38, 0.65, '#f6ecdc'], [-2.0, 0.5, 0.55, '#8a2e48'], [-1.55, 0.35, 0.9, '#d8584a']].forEach(([x, w, h, c]) => peca(x, w, h, c));
    for (const [x, w, h, c] of [[-4.7, 0.3, 0.3, '#f2d8b0'], [-2.3, 0.3, 0.3, '#d8584a']]) peca(x, w, h, c, -0.3); }
  for (const [x, z, r, c] of [[3.8, 3.3, 0.5, '#d8584a'], [4.7, 2.5, -0.9, '#e8a03a']]) { const k = new THREE.Group(); k.position.set(x, 0, z); k.rotation.y = r; g.add(k); const col = T(c);   // cadeiras de plástico
    caixaR(k, 0.46, 0.05, 0.44, 0.02, col, 0, 0.44, 0, { seg: 2 }); caixaR(k, 0.46, 0.44, 0.05, 0.02, col, 0, 0.7, -0.2, { rot: [-0.1, 0, 0], seg: 2 }); for (const [px, pz] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]]) cil(k, 0.022, 0.018, 0.44, T('#e8e0f0'), px, 0.22, pz, 8); }
  { const m = new THREE.Group(); m.position.set(4.5, 0, 3.7); g.add(m); cil(m, 0.3, 0.3, 0.03, T('#d8c8b8'), 0, 0.5, 0, 20); cil(m, 0.03, 0.03, 0.5, T('#e8e0f0'), 0, 0.25, 0, 8); cil(m, 0.2, 0.2, 0.02, T('#e8e0f0'), 0, 0.01, 0, 18, { cast: false });
    cil(m, 0.045, 0.04, 0.1, T('#f6ecdc'), 0.08, 0.57, 0.05, 14); cil(m, 0.05, 0.045, 0.14, new THREE.MeshToonMaterial({ color: '#d8e8f8', gradientMap: grad, transparent: true, opacity: 0.85 }), -0.1, 0.59, -0.05, 14); }
  kit.planta(g, -5.3, 4.2, 1.5, ['#e8a03a', '#d9704a', '#9a3a5a']); kit.planta(g, 5.2, 3.6, 1.3, ['#b8486a', '#e8a03a', '#d9704a']); kit.planta(g, -5.4, -0.6, 1.1, ['#d9704a', '#a83a58']);
  cil(g, 0.17, 0.14, 0.3, T('#c8383c'), -3.4, 0.15, 3.9, 14); cil(g, 0.17, 0.17, 0.02, T('#2a2236'), -3.4, 0.3, 3.9, 14);
  // 2 condensadores de ar-condicionado em suporte na mureta esquerda
  for (const z of [-1.8, 0.4]) { const a = new THREE.Group(); a.position.set(X0 + 0.45, 0.0, z); g.add(a); B(a, -0.32, 0.32, 0.0, 0.06, -0.48, 0.48, T('#6a4a54'), { cast: false });
    B(a, -0.27, 0.27, 0.06, 0.66, -0.43, 0.43, T('#efeaf2')); cil(a, 0.2, 0.2, 0.02, T('#2a2236'), 0.27, 0.36, 0, 22).rotation.z = Math.PI / 2; for (let i = 0; i < 4; i++) B(a, 0.275, 0.285, 0.16 + i * 0.1, 0.18 + i * 0.1, -0.3, 0.3, T('#c8c2d4'), { cast: false }); }
  tubo(g, [[X0 + 0.2, 0.6, -1.8], [X0 + 0.15, 0.6, -0.6], [X0 + 0.15, 0.8, 0.4]], 0.02, T('#f2ecf4'), 12, false);

  // ------------------------------------------------------------------ guirlanda de lâmpadas sobre o palco (catenárias) + postes
  const corLamp = ['#ffd8a0', '#ff9a6a', '#ffc060', '#ff8a8a', '#ffe0b8'];
  const guirlanda = (a, b, sag, n) => { const p = [a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - sag, (a[2] + b[2]) / 2], b], c = new THREE.CatmullRomCurve3(p.map(v => new THREE.Vector3(...v)));
    tubo(g, p, 0.006, ferro, 20, false); for (let i = 1; i < n; i++) { const q = c.getPoint(i / n); esf(g, 0.045, Basic(L.lampada(corLamp[i % corLamp.length], '#b8a898'), { fog: false }), q.x, q.y - 0.05, q.z, 1, 1, 1, [8, 6]).castShadow = false; if (i % 2 === 0) halo(g, q.x, q.y - 0.05, q.z, 0.8, 0.5 * K, '255,190,120'); } return c; };
  for (const [x, z, h] of [[-5.8, 4.4, 3.1], [-5.8, -1.0, 3.1], [5.8, 1.6, 3.1]]) { cil(g, 0.03, 0.04, h, ferro, x, h / 2, z, 8); B(g, x - 0.3, x + 0.3, 0, 0.06, z - 0.3, z + 0.3, T('#6a4a54'), { cast: false }); }
  guirlanda([-5.8, 3.1, 4.4], [5.8, 3.1, 1.6], 0.55, 22); guirlanda([-5.8, 3.1, -1.0], [SX0, 2.7, -2.3], 0.45, 18); guirlanda([-5.8, 3.1, 4.4], [-5.8, 3.1, -1.0], 0.3, 10);
  for (const [x, y, z] of [[-1.0, 2.8, 2.9], [-1.2, 2.8, 0.2]]) { const p = new THREE.PointLight(0xffb468, 3.2 * K, 8, 2); p.position.set(x, y, z); g.add(p); }

  // ------------------------------------------------------------------ poças reflexivas na laje (o Polo, a guirlanda e a lâmpada da escada refletem)
  criarPocas(scene, { y: 0.014, agua: '#1c1a3c', forca: 0.82, lista: [
    { x: -0.4, z: 2.4, w: 2.6, d: 1.5, rot: 0.25, k: 0 }, { x: 2.4, z: -0.4, w: 1.9, d: 1.1, rot: -0.35, k: 1 }, { x: -3.6, z: 0.8, w: 1.7, d: 1.0, rot: 0.5, k: 2 }, { x: -1.6, z: -1.2, w: 1.4, d: 0.9, rot: -0.1, k: 3 }, { x: 0.8, z: -3.0, w: 2.0, d: 1.1, rot: 0.1, k: 1 },
  ] });

  // ------------------------------------------------------------------ PANORAMA: vizinhos mais baixos (4 lados) + 2 anéis de arranha-céus acima do horizonte
  const anel = (n, D, ang, o) => { for (let i = 0; i < n; i++) { const gr = new THREE.Group(); gr.rotation.y = ang(i); scene.add(gr); fila(kit, L, gr, Object.assign({ corNaTextura: true, z: -D, prof: 14 }, o, { seed: (o.seed || 100) + i * 31 })); } };
  anel(4, 15, i => i * Math.PI / 2, { n: 3, larg: [7, 10], alt: [19, 28], y0: -26, x0: -13, acesas: 0.45, jitterZ: 2, seed: 8300 });                           // telhados vizinhos abaixo da mureta
  anel(5, 62, i => i * Math.PI * 2 / 5 + 0.3, { n: 8, larg: [8, 14], alt: [26, 58], y0: -36, x0: -50, acesas: 0.38, jitterZ: 6, prof: 16, seed: 8500 });              // skyline: torres acima do horizonte
  anel(6, 112, i => i * Math.PI / 3 + 0.1, { n: 8, larg: [12, 20], alt: [40, 80], y0: -50, x0: -70, acesas: 0.3, jitterZ: 14, prof: 20, seed: 8700 });                // anel distante, perdido na névoa
  return { luzes };
}
