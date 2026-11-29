// Cenário "Mercado" — supermercado de 12 x 14 x 4 m. NADA de túnel estreito: corredor central de 3 m, corredores laterais de 2 m e
// salão aberto na frente. Gôndolas com volume real (5 prateleiras, cabeceiras de oferta) cheias de produtos 3D instanciados
// (garrafas, caixas, pacotes, latas e potes em vermelho, laranja, amarelo, azul, roxo, rosa — ZERO verde), prateleiras de parede,
// geladeiras iluminadas ao fundo, frente de caixa com esteiras, carrinhos, bancas de frutas (laranja/tomate/limão/ameixa) e placas de
// setor penduradas no teto. Janelas altas na parede esquerda deixam o sol desenhar faixas no piso. Convenções: 1 u = 1 m; fundo em z = -8.
import * as THREE from 'three';
import * as TX from '../src/texturas.js';
import { sala } from './sala.js';

export const meta = {
  nome: 'mercado', titulo: 'Mercado do bairro',
  chao: 0, palco: { x: 0.0, z: 0.3 },
  limites: { x: [-5.5, 5.5], y: [0.08, 3.6], z: [-7.0, 5.4] },
  rng: 2025,
  luz: {
    alvo: [0, 1, -1],
    sol: { dia: [-0.8, 0.55, 0.15], entardecer: [-0.9, 0.3, 0.28], noite: [-0.6, 0.55, 0.3] },
    sombra: { meia: 9, mapa: 2048, near: 1, far: 40, normalBias: 0.04 },
    sombraNoite: false, lua: true, hemiK: { dia: 0.35, entardecer: 0.35, noite: 0.45 }, solK: { dia: 1.0, entardecer: 1.0, noite: 0.9 },
    luzMin: 1.0, fog: { near: 40, far: 160 },
    ambiente: { dia: ['#fff6ee', 0.62], entardecer: ['#ffe6d0', 0.56], noite: ['#d0cce8', 0.55] },
  },
};

const X0 = -6, X1 = 6, Z0 = -8, Z1 = 6, H = 4.0;
// grupos de cor: amarelo ao lado de azul mistura em OLIVA (verde) no antialiasing; por isso cada prateleira usa só um grupo
const QUENTES = ['#d8383c', '#e8a03a', '#f0c46a', '#e8785a', '#a83a58', '#e87a9a', '#c8681c', '#f08a28', '#8a5a38', '#f6ecdc'];
const FRIAS = ['#2e5aa8', '#7a3a8a', '#3a4a98', '#a83a58', '#d8383c', '#f6ecdc'];
const PALETA = ['#d8383c', '#e8a03a', '#f0c46a', '#2e5aa8', '#7a3a8a', '#e8785a', '#f6ecdc', '#a83a58', '#e87a9a', '#3a4a98', '#c8681c', '#8a5a38', '#f08a28'];

export function construir({ scene, kit, L }) {
  const { grad, R, T, Basic, Emis, B, plano, cil, esf, tubo, caixaR, halo } = kit;
  const g = new THREE.Group(); scene.add(g);
  const luzes = {}, K = 1;
  const aco = T('#cfc8dc'), acoEsc = T('#6a6478'), ferro = T('#2e2438');

  // ------------------------------------------------------------------ casca (janelas altas na parede esquerda), piso xadrez bege, forro
  const jan = [-6.6, -3.6, -0.6, 2.4].map(z => ({ z0: z, z1: z + 1.6, y0: 2.7, y1: 3.6 }));
  sala(kit, g, { x0: X0, x1: X1, z0: Z0, z1: Z1, H, mats: { fundo: T('#efe0cf'), esq: T('#f0dfc9'), dir: T('#f0dfc9'), frente: T('#efe0cf'), teto: T('#f6f0e8') }, vaos: { esq: jan }, laje: T('#5a4650') });
  plano(g, X0, X1, Z0, Z1, 0, T('#ffffff', { map: TX.xadrezTex('#e2cca8', '#f3e8d4') }), 1.2);
  for (const z of jan) { const zc = (z.z0 + z.z1) / 2; for (const [y0, y1] of [[2.7, 2.76], [3.54, 3.6]]) B(g, X0 - 0.02, X0 + 0.04, y0, y1, z.z0, z.z1, T('#f6f2ee'), { cast: false }); for (const q of [z.z0, zc, z.z1]) B(g, X0 - 0.02, X0 + 0.04, 2.7, 3.6, q - 0.02, q + 0.02, T('#f6f2ee')); }
  B(g, X0, X0 + 0.04, 0, 0.12, Z0, Z1, T('#8a5a48'), { cast: false }); B(g, X1 - 0.04, X1, 0, 0.12, Z0, Z1, T('#8a5a48'), { cast: false }); B(g, X0, X1, 0, 0.12, Z0, Z0 + 0.04, T('#8a5a48'), { cast: false });
  const fluo = Basic('#fff4e4');
  for (const x of [-4.2, -1.4, 1.4, 4.2]) for (let z = Z0 + 1.2; z < Z1; z += 3.2) { B(g, x - 0.1, x + 0.1, H - 0.05, H, z - 1.1, z + 1.1, fluo, { cast: false, recv: false }); B(g, x - 0.15, x + 0.15, H - 0.03, H, z - 1.15, z + 1.15, T('#8a8298'), { cast: false }); }
  for (const [x, z] of [[-3, -4.5], [3, -4.5], [-3, 1.5], [3, 1.5], [0, -1.5]]) { const p = new THREE.PointLight(0xfff0e0, 6.5 * K, 12, 2); p.position.set(x, H - 0.5, z); g.add(p); luzes['teto' + x + z] = p; }

  // ------------------------------------------------------------------ geladeiras iluminadas ao fundo (frente de vidro com produtos)
  const interior = (seed) => TX.canvasTex(256, 384, (c, w, h) => { const r = TX.mulberry(seed); const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f4f8ff'); gr.addColorStop(1, '#dce6fa'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    for (let s = 0; s < 5; s++) { const y = 20 + s * 72; c.fillStyle = '#b8c4dc'; c.fillRect(0, y + 52, w, 7); let x = 8; while (x < w - 20) { const bw = 20 + r() * 12, bh = 30 + r() * 18, k = r(); const grp = s % 3 === 2 ? FRIAS : QUENTES; c.fillStyle = grp[(r() * grp.length) | 0]; if (k < 0.5) c.fillRect(x, y + 52 - bh, bw, bh); else { c.beginPath(); c.roundRect(x, y + 52 - bh, bw, bh, 5); c.fill(); } c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x + 3, y + 52 - bh + 4, 4, bh - 8); c.fillStyle = 'rgba(255,255,255,.65)'; c.fillRect(x, y + 52 - bh * 0.7, bw, 6); x += bw + 3; } } });
  for (let i = 0; i < 6; i++) { const x = -5.1 + i * 2.04, f = new THREE.Group(); f.position.set(x, 0, Z0 + 0.5); g.add(f);
    B(f, -0.97, 0.97, 0, 2.35, -0.5, 0.45, T('#2a2634')); const tela = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.05), new THREE.MeshBasicMaterial({ map: interior(100 + i) })); tela.position.set(0, 1.2, 0.455); f.add(tela);
    const vid = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.05), new THREE.MeshBasicMaterial({ color: 0xe4eeff, transparent: true, opacity: 0.08, depthWrite: false })); vid.position.set(0, 1.2, 0.5); f.add(vid);
    for (const dx of [-0.9, 0, 0.9]) B(f, dx - 0.02, dx + 0.02, 0.17, 2.25, 0.45, 0.5, aco, { cast: false }); B(f, -0.97, 0.97, 0.1, 0.17, 0.45, 0.52, acoEsc); B(f, -0.97, 0.97, 2.22, 2.35, 0.45, 0.52, T('#c8383c'));
    B(f, -0.4, 0.4, 2.0, 2.04, 0.5, 0.56, Basic('#eaf0ff'), { cast: false, recv: false }); }
  for (const x of [-3.0, 0, 3.0]) { const p = new THREE.PointLight(0xe8f0ff, 4.2 * K, 8, 2); p.position.set(x, 1.6, Z0 + 1.4); g.add(p); luzes['fria' + x] = p; }

  // ------------------------------------------------------------------ gôndolas + prateleiras de parede, com produtos instanciados
  const tipos = { garrafa: new THREE.CylinderGeometry(0.04, 0.04, 0.28, 10), caixa: new THREE.BoxGeometry(0.12, 0.2, 0.07), pacote: new THREE.BoxGeometry(0.17, 0.23, 0.05), lata: new THREE.CylinderGeometry(0.034, 0.034, 0.115, 10), pote: new THREE.CylinderGeometry(0.055, 0.045, 0.085, 10), caixaG: new THREE.BoxGeometry(0.2, 0.28, 0.1) };
  const alt = { garrafa: 0.28, caixa: 0.2, pacote: 0.23, lata: 0.115, pote: 0.085, caixaG: 0.28 }, larg = { garrafa: 0.085, caixa: 0.125, pacote: 0.175, lata: 0.072, pote: 0.11, caixaG: 0.205 };
  const lote = {}; for (const k in tipos) lote[k] = [];
  const NIV = [0.26, 0.66, 1.06, 1.46, 1.86], ORDEM = ['caixaG', 'garrafa', 'pacote', 'caixa', 'lata', 'pote'];
  const prateleira = (x, y, z0, z1, lado, tipo, fileiras = 2, esp = 0.14, grp = QUENTES) => {
    const a = larg[tipo] * 1.12, pk = () => grp[(R() * grp.length) | 0]; let c1 = pk(), c2 = pk();
    for (let z = z0 + 0.1; z < z1 - 0.1; z += a) { if (R() < 0.22) { c1 = pk(); if (R() < 0.5) c2 = pk(); }
      for (let f = 0; f < fileiras; f++) lote[tipo].push({ x: x + lado * (0.1 + f * esp), y: y + alt[tipo] / 2, z: z + (R() - 0.5) * 0.01, ry: (R() - 0.5) * 0.12, c: R() < 0.8 ? c1 : c2 }); }
  };
  const gondola = (cx, z0, z1, k) => {
    B(g, cx - 0.52, cx + 0.52, 0, 0.12, z0, z1, T('#463a56')); B(g, cx - 0.025, cx + 0.025, 0.1, 2.12, z0, z1, T('#a89cb4'));
    for (const y of NIV) B(g, cx - 0.5, cx + 0.5, y - 0.03, y, z0, z1, T('#f2e8dc'));
    for (const z of [z0 + 0.02, z1 - 0.02]) B(g, cx - 0.52, cx + 0.52, 0.1, 2.12, z - 0.02, z + 0.02, T('#a89cb4'), { cast: false });
    B(g, cx - 0.5, cx + 0.5, 2.1, 2.22, z0, z1, T(['#d8584a', '#e8a03a', '#2e3a78', '#8a2e48'][k % 4]));
    for (const lado of [-1, 1]) NIV.forEach((y, n) => { prateleira(cx, y, z0, z1, lado, ORDEM[(n + k + (lado > 0 ? 2 : 0)) % ORDEM.length], 2, 0.15, (n + k + (lado > 0 ? 1 : 0)) % 3 === 2 ? FRIAS : QUENTES); B(g, cx + lado * 0.5 - 0.005, cx + lado * 0.5 + 0.005, y - 0.045, y + 0.0, z0, z1, T('#f6f2ee'), { cast: false }); });
  };
  [[-4.6, 0], [-2.0, 1], [2.0, 2], [4.6, 3]].forEach(([cx, k]) => gondola(cx, -6.4, -0.6, k));
  for (const lado of [1, -1]) { const x = lado > 0 ? X0 + 0.46 : X1 - 0.46;                                          // prateleiras de parede (uma face só)
    B(g, x - 0.01 * lado - 0.22, x + 0.22, 0, 2.1, Z0 + 1.2, -0.6, T('#a89cb4'), { cast: false });
    for (const y of NIV) B(g, x - 0.22, x + 0.22, y - 0.03, y, Z0 + 1.2, -0.6, T('#f2e8dc')); NIV.forEach((y, n) => prateleira(x, y, Z0 + 1.2, -0.6, -lado * -1 === 1 ? 1 : -1, ORDEM[(n + (lado > 0 ? 1 : 4)) % ORDEM.length], 1, 0.14, (n + (lado > 0 ? 1 : 0)) % 3 === 2 ? FRIAS : QUENTES)); }
  for (const k in tipos) { const L2 = lote[k]; if (!L2.length) continue; const im = new THREE.InstancedMesh(tipos[k], T('#ffffff'), L2.length); im.castShadow = true; im.receiveShadow = true;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), sc = new THREE.Vector3(1, 1, 1);
    L2.forEach((it, i) => { e.set(0, it.ry, 0); q.setFromEuler(e); m.compose(new THREE.Vector3(it.x, it.y, it.z), q, sc); im.setMatrixAt(i, m); c.set(it.c).multiplyScalar(0.9 + R() * 0.16); im.setColorAt(i, c); }); g.add(im); }
  // cabeceiras de oferta (pilhas de latas coloridas) na frente das gôndolas
  for (const [cx, cor] of [[-4.6, '#d8584a'], [-2.0, '#e8a03a'], [2.0, '#2e3a78'], [4.6, '#8a2e48']]) { B(g, cx - 0.52, cx + 0.52, 0, 0.5, -0.58, -0.2, T('#463a56')); B(g, cx - 0.5, cx + 0.5, 0.5, 0.56, -0.6, -0.18, T('#f2e8dc'));
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) cil(g, 0.058, 0.058, 0.18, T((cx === 2.0 ? FRIAS : QUENTES)[(r * 3 + i * 2) % (cx === 2.0 ? FRIAS : QUENTES).length]), cx - 0.3 + i * 0.12 + r * 0.06, 0.65 + r * 0.19, -0.4, 10);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.34), Emis(TX.placaTex('OFERTA', { bg: cor, size: 62, w: 400, h: 150, borda: '#fff6e8' }), 0.6)); pl.position.set(cx, 0.28, -0.195); g.add(pl); }
  // placas de setor penduradas no teto
  const setor = (cx, texto, bg) => { const s = new THREE.Group(); s.position.set(cx, 3.2, -0.6); g.add(s); const m = Emis(TX.placaTex(texto, { bg, size: 52, w: 512, h: 128, borda: '#fff6e8' }), 0.75), fl = T('#2a2236'); B(s, -0.9, 0.9, -0.23, 0.23, -0.03, 0.03, [fl, fl, fl, fl, m, m], { cast: false }); for (const dx of [-0.7, 0.7]) B(s, dx - 0.01, dx + 0.01, 0.23, H - 3.2, -0.01, 0.01, ferro, { cast: false }); };
  setor(-4.6, 'MERCEARIA', '#c8383c'); setor(-2.0, 'BEBIDAS', '#232a58'); setor(2.0, 'BISCOITOS', '#c8681c'); setor(4.6, 'LIMPEZA', '#7a3a8a');
  { const s = new THREE.Group(); s.position.set(0, 3.1, Z0 + 0.35); g.add(s); const m = Emis(TX.placaTex('LATICÍNIOS  •  FRIOS', { bg: '#2e3a78', size: 70, w: 900, h: 130, borda: '#f0c46a' }), 0.8); B(s, -2.4, 2.4, -0.3, 0.3, -0.03, 0.03, [ferro, ferro, ferro, ferro, m, m], { cast: false }); }

  // ------------------------------------------------------------------ bancas de frutas (laranja, tomate, limão, ameixa, pêssego — sem verde)
  const banca = (x, z, ry) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); const mad = T('#b8784a', { map: TX.madeiraTex() });
    B(b, -1.1, 1.1, 0, 0.55, -0.4, 0.4, mad); B(b, -1.1, 1.1, 0.55, 0.62, -0.42, 0.42, T('#d8a878'));
    const crates = [['#f08a28', -0.8], ['#d8383c', -0.27], ['#f0d040', 0.27], ['#7a3a8a', 0.8]];
    for (const [cor, dx] of crates) { B(b, dx - 0.24, dx + 0.24, 0.62, 0.74, -0.34, 0.34, T('#c8985a'), { cast: false }); const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 10, 8), T('#ffffff'), 34); const m = new THREE.Matrix4(), c = new THREE.Color(); let n = 0;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { if (n >= 34) break; m.makeTranslation(dx - 0.19 + i * 0.125 + (j % 2) * 0.04, 0.78 + (i + j) % 2 * 0.04, -0.28 + j * 0.115); inst.setMatrixAt(n, m); c.set(cor).multiplyScalar(0.88 + R() * 0.2); inst.setColorAt(n++, c); }
      inst.count = n; inst.castShadow = true; b.add(inst); }
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), Emis(TX.placaTex('FRUTAS • R$ 6/kg', { bg: '#c8681c', size: 44, w: 520, h: 130, borda: '#fff6e8' }), 0.5)); sg.position.set(0, 1.12, -0.38); b.add(sg); B(b, -0.5, 0.5, 0.9, 1.3, -0.4, -0.37, T('#6a4a38'), { cast: false });
  };
  banca(-4.3, 1.1, 0.0); banca(4.3, 1.1, 0.0);

  // ------------------------------------------------------------------ frente de caixa: 3 esteiras, balcões, registradoras e placas numeradas
  const wire = TX.canvasTex(64, 64, (c, w, h) => { c.strokeStyle = '#d8d0e4'; c.lineWidth = 5; c.strokeRect(0, 0, w, h); }, { repeat: true });
  const caixa = (x, n) => { const z0 = 1.9, z1 = 5.0; const b = new THREE.Group(); b.position.set(x, 0, 0); g.add(b);
    B(b, -0.34, 0.3, 0.0, 0.12, z0, z1, ferro); B(b, -0.32, 0.28, 0.12, 0.8, z0 + 0.1, z1 - 0.1, T('#f2e8dc')); B(b, -0.3, 0.26, 0.8, 0.85, z0, z1, T('#26202e'));
    B(b, -0.36, -0.3, 0.8, 0.95, z0, z1, aco); B(b, 0.26, 0.32, 0.8, 0.95, z0, z1, aco);
    B(b, 0.32, 1.1, 0, 0.95, z0 + 0.9, z1, T('#d8584a')); B(b, 0.3, 1.12, 0.95, 0.99, z0 + 0.88, z1 + 0.02, T('#e8dccf'));
    caixaR(b, 0.38, 0.1, 0.3, 0.03, T('#2a2634'), 0.72, 1.05, z0 + 1.5, { seg: 2 }); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.16), Basic('#ffb020')); sc.position.set(0.72, 1.22, z0 + 1.62); sc.rotation.x = -0.35; b.add(sc);
    B(b, 0.6, 0.84, 1.1, 1.28, z0 + 1.5, z0 + 1.52, T('#2a2634'), { cast: false }); caixaR(b, 0.14, 0.04, 0.1, 0.01, T('#f6f2ee'), 0.98, 1.02, z0 + 1.9, { seg: 2 });
    const sg = new THREE.Group(); sg.position.set(0.0, 3.0, z0 - 0.05); b.add(sg); const m = Emis(TX.placaTex('CAIXA ' + n, { bg: '#c8383c', size: 58, w: 360, h: 140, borda: '#fff6e8' }), 0.9); B(sg, -0.5, 0.5, -0.2, 0.2, -0.03, 0.03, [ferro, ferro, ferro, ferro, m, m], { cast: false }); B(sg, -0.01, 0.01, 0.2, H - 3.0, -0.01, 0.01, ferro, { cast: false });
    for (let i = 0; i < 4; i++) caixaR(b, 0.16 + (i % 2) * 0.06, 0.12 + (i % 3) * 0.06, 0.14, 0.02, T(PALETA[(i * 3 + n * 2) % PALETA.length]), -0.02, 0.91 + (0.12 + (i % 3) * 0.06) / 2, z0 + 0.5 + i * 0.5, { rot: [0, i * 0.4, 0], seg: 2 });
    // banquinho do operador
    cil(b, 0.18, 0.18, 0.05, T('#2e3a78'), 0.72, 0.68, z0 + 2.2, 14); cil(b, 0.025, 0.025, 0.62, aco, 0.72, 0.34, z0 + 2.2, 8); cil(b, 0.2, 0.2, 0.03, acoEsc, 0.72, 0.015, z0 + 2.2, 14); };
  caixa(-4.4, 1); caixa(-2.6, 2); caixa(2.4, 3);
  // carrinhos de compras (cesto em aramado) e pilha de cestas
  const carrinho = (x, z, ry) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); const wm = new THREE.MeshToonMaterial({ map: wire, alphaTest: 0.4, side: THREE.DoubleSide, gradientMap: grad, color: '#d8d0e4' }); wm.map.repeat.set(3, 2);
    const lados = [[0.52, 0.34, 0, 0.0, 0.3], [0.52, 0.34, 0, 0.0, -0.3]]; for (const [w, h, , , dz] of lados) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wm); p.position.set(0, 0.62, dz); c.add(p); }
    for (const dx of [-0.26, 0.26]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.34), wm); p.rotation.y = Math.PI / 2; p.position.set(dx, 0.62, 0); c.add(p); }
    B(c, -0.26, 0.26, 0.44, 0.46, -0.3, 0.3, aco, { cast: false }); B(c, -0.26, 0.26, 0.2, 0.22, -0.3, 0.3, aco, { cast: false });
    B(c, -0.28, 0.28, 0.78, 0.82, -0.34, -0.3, T('#d8584a')); for (const [x2, z2] of [[-0.22, -0.28], [0.22, -0.28], [-0.22, 0.28], [0.22, 0.28]]) { cil(c, 0.04, 0.04, 0.03, ferro, x2, 0.04, z2, 10).rotation.z = Math.PI / 2; B(c, x2 - 0.01, x2 + 0.01, 0.06, 0.45, z2 - 0.01, z2 + 0.01, aco, { cast: false }); } };
  carrinho(-5.3, 5.2, 0.15); carrinho(-5.3, 4.7, 0.05); carrinho(4.9, 5.0, -0.2);
  return { luzes };
}
