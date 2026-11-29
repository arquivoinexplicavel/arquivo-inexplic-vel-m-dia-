// Cenário "Escola" — sala de aula ampla (9,2 x 8,8 x 3,3 m — nada de corredor estreito). Quadro-negro em ARDÓSIA AZUL-MARINHO com giz,
// mesa do professor, 4 fileiras x 4 carteiras 3D proporcionais com cadeiras coloridas, relógio, faixa do alfabeto, mural de desenhos,
// estante baixa e janelas laterais (parede direita) por onde o sol entra e risca o piso e as carteiras com a sombra do caixilho.
// Convenções: 1 u = 1 m; quadro na parede do fundo (z = -4,2); janelas na parede direita; porta na esquerda. ZERO verde.
import * as THREE from 'three';
import * as TX from '../src/texturas.js';
import { sala } from './sala.js';
import { fila } from './fundo.js';

export const meta = {
  nome: 'escola', titulo: 'Sala de aula',
  chao: 0, palco: { x: 0.8, z: 0.0 },
  limites: { x: [-4.2, 4.2], y: [0.08, 3.1], z: [-3.6, 4.35] },
  rng: 1808,
  luz: {
    alvo: [0, 1, 0],
    sol: { dia: [0.85, 0.55, 0.12], entardecer: [0.92, 0.27, 0.2], noite: [0.7, 0.5, 0.25] },
    sombra: { meia: 8, mapa: 2048, near: 1, far: 45, normalBias: 0.04 },
    sombraNoite: true, lua: true, hemiK: { dia: 0.45, entardecer: 0.5, noite: 0.7 }, solK: { dia: 1.0, entardecer: 1.0, noite: 1.1 },
    luzMin: 0.85, fog: { near: 40, far: 170 },
    ambiente: { dia: ['#fff2e4', 0.5], entardecer: ['#ffdcc0', 0.42], noite: ['#a8a4d8', 0.5] },
  },
};

const X0 = -4.6, X1 = 4.6, Z0 = -4.2, Z1 = 4.6, H = 3.3;
const COR = ['#e8785a', '#2e3a78', '#e8a03a', '#8a2e48'];

export function construir({ scene, kit, L }) {
  const { grad, R, T, Basic, Emis, B, plano, cil, esf, caixaR, halo } = kit;
  const g = new THREE.Group(); scene.add(g);
  const luzes = {}, K = Math.max(L.K, 0.85);
  const madeira = TX.madeiraTex(), aco = T('#cfc8dc'), acoEsc = T('#6a6478'), tampoM = T('#d8a868', { map: madeira });

  // ------------------------------------------------------------------ casca: janelas (direita), porta (esquerda), piso xadrez bege, lambri ocre
  const jan = [[-3.5, -1.6], [-0.8, 1.1], [1.9, 3.8]].map(([a, b]) => ({ z0: a, z1: b, y0: 0.95, y1: 2.85 }));
  const DZ0 = 2.4, DZ1 = 3.5, DH = 2.2;
  sala(kit, g, { x0: X0, x1: X1, z0: Z0, z1: Z1, H, mats: { fundo: T('#ecdcc4'), esq: T('#f0e4d0'), dir: T('#f0e4d0'), frente: T('#f0e4d0'), teto: T('#f6f0e8') }, vaos: { dir: jan, esq: [{ z0: DZ0, z1: DZ1, y0: 0, y1: DH }] }, laje: T('#5a4650') });
  plano(g, X0, X1, Z0, Z1, 0, T('#ffffff', { map: TX.xadrezTex('#d8b88e', '#e8cfa8') }), 1.2);
  const ocre = T('#d8a860');
  B(g, X0, X0 + 0.03, 0, 1.0, Z0, DZ0, ocre, { cast: false }); B(g, X0, X0 + 0.03, 0, 1.0, DZ1, Z1, ocre, { cast: false }); B(g, X0, X1, 0, 1.0, Z0, Z0 + 0.03, ocre, { cast: false }); B(g, X0, X1, 0, 1.0, Z1 - 0.03, Z1, ocre, { cast: false });
  B(g, X1 - 0.03, X1, 0, 0.95, Z0, Z1, ocre, { cast: false }); for (const [a, b] of [[Z0, -3.5], [-1.6, -0.8], [1.1, 1.9], [3.8, Z1]]) B(g, X1 - 0.03, X1, 0.95, 1.0, a, b, ocre, { cast: false });
  B(g, X0, X0 + 0.05, 1.0, 1.05, Z0, Z1, T('#8a2e48'), { cast: false }); B(g, X0, X1, 1.0, 1.05, Z0, Z0 + 0.05, T('#8a2e48'), { cast: false }); B(g, X0, X1, 1.0, 1.05, Z1 - 0.05, Z1, T('#8a2e48'), { cast: false });
  B(g, X0, X1, H - 0.12, H, Z0, Z0 + 0.12, T('#f6f2ee'), { cast: false }); B(g, X0, X0 + 0.12, H - 0.12, H, Z0, Z1, T('#f6f2ee'), { cast: false }); B(g, X1 - 0.12, X1, H - 0.12, H, Z0, Z1, T('#f6f2ee'), { cast: false });
  // forro com luminárias fluorescentes (acesas em qualquer horário) + pontos de luz
  const fluo = Basic('#fff4e4');
  for (const x of [-2.6, 0, 2.6]) for (const z of [-2.6, -0.2, 2.2]) { B(g, x - 0.6, x + 0.6, H - 0.05, H, z - 0.09, z + 0.09, fluo, { cast: false, recv: false }); B(g, x - 0.64, x + 0.64, H - 0.03, H, z - 0.13, z + 0.13, T('#8a8298'), { cast: false }); }
  for (const [x, z] of [[-2.6, -2.0], [2.6, -2.0], [-2.6, 2.0], [2.6, 2.0], [0, 0]]) { const p = new THREE.PointLight(0xfff0e0, 6 * K, 11, 2); p.position.set(x, H - 0.5, z); g.add(p); luzes['teto' + x + z] = p; }

  // ------------------------------------------------------------------ janelas laterais (caixilhos que projetam sombra) + cidade e árvore lá fora
  const br = T('#f6f2ee');
  for (const j of jan) { const zc = (j.z0 + j.z1) / 2;
    B(g, X1, X1 + 0.2, j.y0, j.y0 + 0.08, j.z0, j.z1, br); B(g, X1, X1 + 0.2, j.y1 - 0.08, j.y1, j.z0, j.z1, br); B(g, X1, X1 + 0.2, j.y0, j.y1, j.z0, j.z0 + 0.07, br); B(g, X1, X1 + 0.2, j.y0, j.y1, j.z1 - 0.07, j.z1, br);
    B(g, X1 + 0.08, X1 + 0.13, j.y0, j.y1, zc - 0.025, zc + 0.025, br); B(g, X1 + 0.08, X1 + 0.13, 1.9, 1.95, j.z0, j.z1, br);
    B(g, X1 - 0.14, X1, j.y0 - 0.05, j.y0, j.z0 - 0.1, j.z1 + 0.1, br);
    const v = new THREE.Mesh(new THREE.PlaneGeometry(j.z1 - j.z0 - 0.14, j.y1 - j.y0 - 0.16), new THREE.MeshBasicMaterial({ color: 0xdce8ff, transparent: true, opacity: 0.07, depthWrite: false })); v.rotation.y = -Math.PI / 2; v.position.set(X1 + 0.1, (j.y0 + j.y1) / 2, zc); g.add(v);
    B(g, X1 - 0.1, X1 - 0.02, j.y1 - 0.25, j.y1 - 0.05, j.z0 + 0.05, j.z1 - 0.05, T('#d84a5a'), { cast: false }); }                                   // cortina-cortininha vermelha no topo
  { const pf = new THREE.Group(); pf.position.set(30, 0, 0); pf.rotation.y = -Math.PI / 2; scene.add(pf); fila(kit, L, pf, { corNaTextura: true, n: 10, larg: [6, 11], alt: [10, 26], y0: -6, seed: 1900, z: 0, x0: -52, prof: 12, acesas: 0.4 }); }
  { const arv = new THREE.Group(); arv.position.set(10, -6, 1.5); scene.add(arv); cil(arv, 0.2, 0.32, 8.5, T('#6a4034'), 0, 4.25, 0, 8, { cast: false });
    [[0, 9.8, 0, 2.6, '#d9704a'], [2.0, 8.8, 0.8, 1.9, '#e8a03a'], [-2.0, 9.0, -0.6, 2.0, '#b8486a'], [0.3, 11.2, 0.3, 1.8, '#e8a03a'], [0.2, 8.6, 2.2, 1.6, '#d9704a']].forEach(([x, y, z, r, c]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), T(c)); m.position.set(x, y, z); m.castShadow = true; arv.add(m); }); }

  // ------------------------------------------------------------------ quadro-negro azul-marinho com giz, moldura, calha de giz, apagador, relógio e faixa do alfabeto
  { const q = new THREE.Group(); q.position.set(0, 1.62, Z0 + 0.04); g.add(q); const bw = 4.2, bh = 1.47;
    B(q, -bw / 2 - 0.08, bw / 2 + 0.08, -bh / 2 - 0.08, bh / 2 + 0.08, 0, 0.05, T('#8a5238', { map: madeira })); const f = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshToonMaterial({ map: TX.quadroNegroTex(), gradientMap: grad })); f.position.z = 0.052; q.add(f);
    B(q, -bw / 2 - 0.08, bw / 2 + 0.08, -bh / 2 - 0.14, -bh / 2 - 0.06, 0, 0.14, T('#8a5238', { map: madeira })); for (const [dx, c] of [[-0.6, '#f6ecdc'], [-0.5, '#f0c46a'], [-0.42, '#e8785a']]) { const gz = cil(q, 0.008, 0.008, 0.08, T(c), dx, -bh / 2 - 0.045, 0.08, 6); gz.rotation.z = Math.PI / 2; }
    B(q, 0.8, 1.0, -bh / 2 - 0.06, -bh / 2 - 0.02, 0.04, 0.12, T('#2e3a78'), { cast: false }); }
  { const c = new THREE.Group(); c.position.set(0, 2.9, Z0 + 0.03); g.add(c); cil(c, 0.22, 0.22, 0.05, T('#3a2630'), 0, 0, 0.025, 28).rotation.x = Math.PI / 2;
    const face = TX.canvasTex(128, 128, (x) => { x.fillStyle = '#f6ecdc'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.strokeStyle = '#2a1a24'; x.lineWidth = 5; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.beginPath(); x.moveTo(64 + Math.sin(a) * 50, 64 - Math.cos(a) * 50); x.lineTo(64 + Math.sin(a) * 58, 64 - Math.cos(a) * 58); x.stroke(); } x.lineWidth = 6; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.sin(2.6) * 28, 64 - Math.cos(2.6) * 28); x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.sin(0.1) * 42, 64 - Math.cos(0.1) * 42); x.stroke(); x.fillStyle = '#d8584a'; x.beginPath(); x.arc(64, 64, 5, 0, 7); x.fill(); });
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.2, 28), new THREE.MeshToonMaterial({ map: face, gradientMap: grad })); f.position.z = 0.055; c.add(f); }
  { const abc = TX.canvasTex(1024, 72, (c, w, h) => { c.fillStyle = '#fbf4e8'; c.fillRect(0, 0, w, h); const cores = ['#e8785a', '#2e3a78', '#e8a03a', '#8a2e48', '#d8584a']; c.font = '700 54px Fredoka, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const L2 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; for (let i = 0; i < 26; i++) { c.fillStyle = cores[i % cores.length]; c.fillText(L2[i], 20 + i * 38.4, h / 2 + 3); } });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.25), new THREE.MeshToonMaterial({ map: abc, gradientMap: grad })); f.position.set(0, 2.62, Z0 + 0.035); g.add(f); }

  // ------------------------------------------------------------------ mesa do professor (canto esquerdo da frente) + cadeira
  { const t = new THREE.Group(); t.position.set(-3.1, 0, -3.3); g.add(t); const mad = T('#9a5a3c', { map: madeira });
    B(t, -0.8, 0.8, 0.7, 0.76, -0.4, 0.4, mad); for (const s of [-1, 1]) { B(t, s * 0.78 - (s > 0 ? 0.38 : 0), s * 0.78 + (s > 0 ? 0 : 0.38), 0.04, 0.7, -0.38, 0.38, T('#7a4a34', { map: madeira })); }
    B(t, -0.4, 0.4, 0.3, 0.7, -0.38, -0.34, T('#7a4a34', { map: madeira }), { cast: false });
    esf(t, 0.06, T('#d8383c'), -0.4, 0.82, 0.1); cil(t, 0.012, 0.012, 0.04, T('#6a4034'), -0.4, 0.9, 0.1, 5);                               // maçã
    for (let i = 0; i < 4; i++) caixaR(t, 0.3 - i * 0.02, 0.04, 0.22, 0.01, T(['#2e3a78', '#d8584a', '#e8a03a', '#8a2e48'][i]), 0.4, 0.78 + i * 0.045, 0.0, { rot: [0, i * 0.15 - 0.2, 0], seg: 1 });
    cil(t, 0.045, 0.04, 0.1, T('#e8785a'), -0.1, 0.81, -0.2, 12); for (const [dx, c] of [[0, '#f0c46a'], [0.02, '#2e3a78'], [-0.02, '#d8584a']]) { const l = cil(t, 0.004, 0.004, 0.14, T(c), -0.1 + dx, 0.9, -0.2, 5); l.rotation.z = dx * 8; }
    cil(t, 0.06, 0.07, 0.04, T('#d8a84a'), 0.6, 0.78, 0.2, 14); cil(t, 0.012, 0.012, 0.05, aco, 0.6, 0.83, 0.2, 6);                                    // sininho
    const ch = new THREE.Group(); ch.position.set(0, 0, -0.95); t.add(ch); caixaR(ch, 0.5, 0.06, 0.48, 0.02, T('#8a2e48'), 0, 0.46, 0, { seg: 2 }); caixaR(ch, 0.5, 0.5, 0.06, 0.02, T('#8a2e48'), 0, 0.78, -0.22, { seg: 2 }); for (const [x, z] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]]) cil(ch, 0.016, 0.014, 0.44, aco, x, 0.22, z, 8); }
  // globo na mesa
  { const gb = new THREE.Group(); gb.position.set(-3.55, 0.76, -3.45); g.add(gb); cil(gb, 0.07, 0.08, 0.02, T('#2a2236'), 0, 0.01, 0, 14);
    const tx = TX.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#2e3a78'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8a03a'; for (const [x, y, rx, ry] of [[50, 50, 30, 22], [110, 76, 22, 28], [170, 44, 34, 18], [215, 80, 20, 16]]) { c.beginPath(); c.ellipse(x, y, rx, ry, 0.3, 0, 7); c.fill(); } });
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 14), new THREE.MeshToonMaterial({ map: tx, gradientMap: grad })); s.position.y = 0.2; s.castShadow = true; gb.add(s); }

  // ------------------------------------------------------------------ carteiras (4 fileiras x 4 colunas) com cadeiras coloridas e materiais
  const carteira = (x, z, k) => {
    const c = new THREE.Group(); c.position.set(x, 0, z); g.add(c);
    B(c, -0.32, 0.32, 0.7, 0.74, -0.23, 0.23, tampoM); B(c, -0.33, 0.33, 0.68, 0.7, -0.24, 0.24, T('#8a5a38'), { cast: false });                                  // tampo + borda
    for (const [dx, dz] of [[-0.29, -0.2], [0.29, -0.2], [-0.29, 0.2], [0.29, 0.2]]) cil(c, 0.016, 0.014, 0.68, acoEsc, dx, 0.34, dz, 6);
    B(c, -0.28, 0.28, 0.36, 0.39, -0.2, 0.2, T('#b8884e'), { cast: false });
    const cor = COR[k % 4]; const ch = new THREE.Group(); ch.position.set(0, 0, 0.56); c.add(ch);
    caixaR(ch, 0.38, 0.05, 0.38, 0.02, T(cor), 0, 0.44, 0, { seg: 2 }); caixaR(ch, 0.38, 0.26, 0.04, 0.02, T(cor), 0, 0.64, 0.2, { rot: [0.08, 0, 0], seg: 2 });
    for (const [dx, dz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) cil(ch, 0.014, 0.012, 0.42, acoEsc, dx, 0.21, dz, 6);
    B(ch, -0.17, -0.15, 0.46, 0.76, 0.18, 0.2, acoEsc, { cast: false }); B(ch, 0.15, 0.17, 0.46, 0.76, 0.18, 0.2, acoEsc, { cast: false });
    if (k % 3 !== 1) caixaR(c, 0.22, 0.015, 0.16, 0.005, T(['#f6ecdc', '#e8a03a', '#d8584a', '#2e3a78'][(k + 1) % 4]), (k % 2 ? 0.1 : -0.12), 0.7435 + 0.012, 0.0, { rot: [0, (k % 5) * 0.12 - 0.2, 0], seg: 1 });
    if (k % 3 === 0) cil(c, 0.005, 0.005, 0.15, T('#d8584a'), 0.2, 0.752, 0.1, 5).rotation.z = Math.PI / 2;
    if (k % 4 === 2) caixaR(ch, 0.3, 0.38, 0.12, 0.05, T(COR[(k + 2) % 4]), 0.0, 0.67, 0.31, { seg: 2 });                                                             // mochila na cadeira
  };
  let kk = 0; for (const cx of [-3.1, -1.6, 1.6, 3.1]) for (const cz of [-1.9, -0.4, 1.1, 2.6]) carteira(cx, cz, kk++);

  // ------------------------------------------------------------------ parede esquerda: mural de desenhos, mapa, estante baixa com livros; porta
  { const m = new THREE.Group(); m.position.set(X0 + 0.04, 1.75, -1.3); m.rotation.y = Math.PI / 2; g.add(m); B(m, -1.1, 1.1, -0.6, 0.6, 0, 0.04, T('#a87848', { map: TX.corticaTex() }));
    const cp = ['#f0c46a', '#e8785a', '#a8c8f0', '#f2a0b8', '#f6ecdc', '#e8a03a'];
    for (let i = 0; i < 9; i++) { const x = -0.85 + (i % 4) * 0.56 + (R() - 0.5) * 0.1, y = i < 4 ? 0.25 : (i < 8 ? -0.25 : 0.0); const d = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.4), new THREE.MeshToonMaterial({ map: TX.quadroTex(i), gradientMap: grad })); d.position.set(i === 8 ? 0.95 : x, i === 8 ? 0.0 : y, 0.045); d.rotation.z = (R() - 0.5) * 0.2; m.add(d); esf(m, 0.012, T(cp[i % 6]), (i === 8 ? 0.95 : x), (i === 8 ? 0.0 : y) + 0.19, 0.06, 1, 1, 0.6, [6, 4]); } }
  { const e = new THREE.Group(); e.position.set(X0 + 0.22, 0, 0.9); g.add(e); const wd = T('#b8784a', { map: madeira }); const cores = ['#c8443c', '#e8a63a', '#2a3a7a', '#e87a5a', '#f2e4c8', '#8a2a4a', '#5a4a9a', '#f0c46a'];
    B(e, -0.2, 0.2, 0, 0.9, -1.2, -1.16, wd); B(e, -0.2, 0.2, 0, 0.9, 1.16, 1.2, wd); B(e, -0.2, -0.16, 0, 0.9, -1.2, 1.2, wd); for (const y of [0, 0.42, 0.86]) B(e, -0.2, 0.2, y, y + 0.04, -1.2, 1.2, wd);
    for (const y of [0.04, 0.46]) { let z = -1.1; while (z < 1.1) { const w = 0.03 + R() * 0.035, h = 0.22 + R() * 0.12; B(e, -0.16, 0.14, y, y + h, z, z + w, T(cores[(R() * cores.length) | 0]), { cast: false }); z += w + 0.004; if (R() < 0.1) z += 0.15; } }
    for (const [dz, c] of [[-0.8, '#e8785a'], [-0.5, '#2e3a78'], [-0.2, '#e8a03a']]) caixaR(e, 0.14, 0.14, 0.14, 0.03, T(c), 0.0, 0.93, dz, { rot: [0, dz, 0], seg: 2 }); }
  { const pm = T('#a87848', { map: madeira }); B(g, X0 + 0.03, X0 + 0.09, 0, DH, DZ0 + 0.02, DZ1 - 0.02, pm); B(g, X0 + 0.09, X0 + 0.11, 1.0, 1.9, DZ0 + 0.18, DZ1 - 0.18, Basic(L.noite ? '#d8b890' : '#f4ead8'), { cast: false, recv: false });
    for (const [a, b] of [[DZ0 - 0.09, DZ0], [DZ1, DZ1 + 0.09]]) B(g, X0, X0 + 0.04, 0, DH + 0.09, a, b, T('#f6f2ee'), { cast: false }); B(g, X0, X0 + 0.04, DH, DH + 0.09, DZ0 - 0.09, DZ1 + 0.09, T('#f6f2ee'), { cast: false }); esf(g, 0.035, T('#d8a84a'), X0 + 0.15, 1.02, DZ1 - 0.14); }
  // bandeirinhas coloridas de uma ponta à outra do teto (festa junina — sem verde)
  { const cores = ['#e8785a', '#f0c46a', '#2e3a78', '#8a2e48', '#e8a03a', '#d8584a']; for (const z of [-2.2, 3.1]) { kit.tubo(g, [[X0, H - 0.1, z], [0, H - 0.5, z], [X1, H - 0.1, z]], 0.006, T('#2a2236'), 20, false);
    for (let i = 0; i < 24; i++) { const u = (i + 0.5) / 24, x = X0 + u * (X1 - X0), y = H - 0.1 - Math.sin(u * Math.PI) * 0.4; const f = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 3), T(cores[i % cores.length])); f.position.set(x, y - 0.1, z); f.rotation.z = Math.PI; f.castShadow = false; g.add(f); } } }
  return { luzes };
}
