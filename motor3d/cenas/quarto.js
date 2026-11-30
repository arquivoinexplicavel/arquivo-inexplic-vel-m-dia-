// Cenário "Quarto" — o quarto do Polo em 3D, 5 x 6,2 x 2,7 m com paredes de espessura real (a câmera circula dentro). Cama de verdade (estrado,
// colchão, coberta vinho com dobra, 2 travesseiros), criado-mudo com DESPERTADOR DIGITAL (7 segmentos vermelho/âmbar) e ABAJUR FUNCIONAL (SpotLight
// com sombra + ponto de luz + feixe — acende com `L.K`), ESPELHO RETANGULAR DE VERDADE (reflexo planar: o Polo, a cama e o quarto aparecem nele),
// guarda-roupa de 3 portas, janela com a cidade lá fora (feixe de sol de dia/entardecer, lua à noite), cortinas, tapete, quadro, estante e plantas.
// Parede do fundo (z = -3): cama | criado-mudo | ESPELHO | janela. O palco fica a ~1,4 m do espelho: espaço livre para push-in no rosto/espelho.
// Convenções: 1 u = 1 m; x direita, y cima, z para a câmera. ZERO verde (folhas ocre/coral/vinho, LEDs vermelho/âmbar).
import * as THREE from 'three';
import * as TX from '../src/texturas.js';
import { sala } from './sala.js';
import { fila } from './fundo.js';
import { criarEspelho } from './espelho.js';
import { feixeJanela } from './raio.js';

export const meta = {
  nome: 'quarto', titulo: 'Quarto do Polo',
  chao: 0, palco: { x: 0.5, z: -1.5 },
  limites: { x: [-2.3, 2.3], y: [0.08, 2.55], z: [-2.6, 3.0] },
  rng: 3131,
  luz: {
    alvo: [0, 1, -0.5],
    sol: { dia: [0.38, 0.72, -0.58], entardecer: [0.82, 0.3, -0.46], noite: [-0.3, 0.5, -0.8] },
    sombra: { meia: 6.5, mapa: 2048, near: 1, far: 45, normalBias: 0.04 },
    sombraNoite: true, lua: true, hemiK: { dia: 0.5, entardecer: 0.5, noite: 0.82 }, solK: { dia: 1.0, entardecer: 1.0, noite: 1.1 },
    fog: { near: 40, far: 160 },
    ambiente: { dia: ['#fff0e6', 0.6], entardecer: ['#ffd6c0', 0.42], noite: ['#8a7ab8', 0.58] },
  },
};

const X0 = -2.5, X1 = 2.5, Z0 = -3.0, Z1 = 3.2, H = 2.7;

export function construir({ scene, kit, L }) {
  const { grad, R, T, Basic, B, plano, cil, esf, toro, caixaR, halo, feixe } = kit;
  const g = new THREE.Group(); scene.add(g);
  const luzes = {};
  const papel = TX.papelParedeTex(), tabuas = TX.tabuasTex(), madeira = TX.madeiraTex();
  const branco = T('#f6ece0'), madEsc = T('#7a4a3a'), madMed = T('#a86848', { map: madeira });

  // ------------------------------------------------------------------ casca: vãos da janela (fundo, à direita) e da porta (esquerda)
  const WX0 = 1.25, WX1 = 2.35, WY0 = 0.95, WY1 = 2.25, DZ0 = 1.35, DZ1 = 2.3, DH = 2.1;
  sala(kit, g, { x0: X0, x1: X1, z0: Z0, z1: Z1, H, mats: { fundo: T('#d9b0c4', { map: papel }), esq: T('#e6c2b4', { map: papel }), dir: T('#e6c2b4', { map: papel }), frente: T('#e6c2b4', { map: papel }), teto: branco },
    vaos: { fundo: [{ x0: WX0, x1: WX1, y0: WY0, y1: WY1 }], esq: [{ z0: DZ0, z1: DZ1, y0: 0, y1: DH }] }, laje: T('#5a4650') });
  plano(g, X0, X1, Z0, Z1, 0, T('#ffffff', { map: tabuas }), 1.2);
  // sanca de gesso, rodapé (sem rodapé nos vãos) e viga de madeira
  B(g, X0, X1, H - 0.12, H, Z0, Z0 + 0.12, branco, { cast: false }); B(g, X1 - 0.12, X1, H - 0.12, H, Z0, Z1, branco, { cast: false }); B(g, X0, X0 + 0.12, H - 0.12, H, Z0, Z1, branco, { cast: false }); B(g, X0, X1, H - 0.12, H, Z1 - 0.12, Z1, branco, { cast: false });
  for (const [a, b] of [[X0, 0.0], [0.97, WX0 - 0.1], [WX1 + 0.1, X1]]) B(g, a, b, 0, 0.11, Z0, Z0 + 0.03, branco, { cast: false });
  B(g, X1 - 0.03, X1, 0, 0.11, Z0, Z1, branco, { cast: false }); B(g, X0, X0 + 0.03, 0, 0.11, Z0, DZ0 - 0.09, branco, { cast: false }); B(g, X0, X0 + 0.03, 0, 0.11, DZ1 + 0.09, Z1, branco, { cast: false });
  B(g, X0, X1, H - 0.16, H, 0.9, 1.1, madEsc, { cast: false });
  // luminária de teto (apagada: o quarto vive da luz do abajur e da janela) + canopla
  cil(g, 0.015, 0.015, 0.3, T('#2a2236'), 0, H - 0.15, 0.2, 8, { cast: false }); esf(g, 0.16, T('#f2e4d4', { transparent: true, opacity: 0.95 }), 0, H - 0.4, 0.2, 1, 0.9, 1);

  // ------------------------------------------------------------------ janela (caixilho, vidro, cortinas, peitoril) + a cidade lá fora + feixe de sol
  const SZ = Z0 - 0.12, mont = (x0, x1, y0, y1) => B(g, x0, x1, y0, y1, SZ - 0.03, SZ + 0.03, branco);
  mont(WX0, WX1, WY0, WY0 + 0.07); mont(WX0, WX1, WY1 - 0.07, WY1); mont(WX0, WX0 + 0.07, WY0, WY1); mont(WX1 - 0.07, WX1, WY0, WY1);
  { const x = (WX0 + WX1) / 2; B(g, x - 0.022, x + 0.022, WY0, WY1, SZ - 0.025, SZ + 0.025, branco); B(g, WX0, WX1, 1.65, 1.7, SZ - 0.025, SZ + 0.025, branco); }
  for (const [a, b] of [[WX0 - 0.1, WX0], [WX1, WX1 + 0.1]]) B(g, a, b, WY0 - 0.1, WY1 + 0.1, Z0 - 0.02, Z0 + 0.025, branco, { cast: false }); B(g, WX0, WX1, WY1, WY1 + 0.1, Z0 - 0.02, Z0 + 0.025, branco, { cast: false });
  B(g, WX0 - 0.12, WX1 + 0.12, WY0 - 0.04, WY0 + 0.005, Z0 - 0.28, Z0 + 0.18, branco);
  { const v = new THREE.Mesh(new THREE.PlaneGeometry(WX1 - WX0 - 0.14, WY1 - WY0 - 0.14), new THREE.MeshBasicMaterial({ color: 0xdce8ff, transparent: true, opacity: 0.07, depthWrite: false })); v.position.set((WX0 + WX1) / 2, (WY0 + WY1) / 2, SZ); g.add(v); }
  const cort = (xa, xb) => { const n = 6, w = (xb - xa) / n; for (let i = 0; i < n; i++) B(g, xa + i * w, xa + (i + 1) * w, 0.12, 2.5, Z0 + 0.06 + (i % 2) * 0.05, Z0 + 0.11 + (i % 2) * 0.05, T(i % 2 ? '#d8785a' : '#b8584a'), { cast: false }); };
  cort(WX0 - 0.5, WX0 - 0.1); cort(WX1 + 0.1, WX1 + 0.5);                        // a da direita encosta na parede lateral (WX1 + 0.5 = X1)
  B(g, WX0 - 0.6, X1, 2.5, 2.54, Z0 + 0.04, Z0 + 0.16, madEsc, { cast: false });
  const fora = new THREE.Group(); scene.add(fora);
  fila(kit, L, fora, { corNaTextura: true, n: 9, larg: [6, 11], alt: [13, 26], y0: -12, seed: 3300, z: -24, x0: -44, prof: 12, acesas: 0.45 });
  fila(kit, L, fora, { corNaTextura: true, n: 9, larg: [8, 14], alt: [22, 38], y0: -20, seed: 3400, z: -62, x0: -80, prof: 14, acesas: 0.3, jitterZ: 8 });
  feixeJanela(kit, g, L, { x0: WX0 + 0.07, x1: WX1 - 0.07, y0: WY0 + 0.07, y1: WY1 - 0.07, z: SZ, forca: L.dia ? 0.1 : 0.14, cor: L.dia ? [1, 0.88, 0.64] : [1, 0.62, 0.34] });

  // ------------------------------------------------------------------ o ESPELHO: retângulo 0,9 x 1,75 com moldura de madeira, reflexo real
  const MX0 = 0.1, MX1 = 0.95, MY0 = 0.2, MY1 = 1.95, MZ = Z0 + 0.028;
  B(g, MX0 - 0.05, MX1 + 0.05, MY0 - 0.05, MY0, Z0, MZ + 0.012, madEsc); B(g, MX0 - 0.05, MX1 + 0.05, MY1, MY1 + 0.05, Z0, MZ + 0.012, madEsc);
  B(g, MX0 - 0.05, MX0, MY0, MY1, Z0, MZ + 0.012, madEsc); B(g, MX1, MX1 + 0.05, MY0, MY1, Z0, MZ + 0.012, madEsc);
  B(g, MX0, MX1, MY0, MY1, Z0, MZ - 0.002, T('#2a2236'), { cast: false });                       // fundo do espelho (cobre o papel de parede)
  criarEspelho(scene, { x: (MX0 + MX1) / 2, y: (MY0 + MY1) / 2, z: MZ, w: MX1 - MX0, h: MY1 - MY0, rotY: 0 });

  // ------------------------------------------------------------------ cama (cabeceira na parede do fundo, à esquerda)
  const BX = -1.55, BZ0 = Z0, BZ1 = BZ0 + 2.1;
  { const b = new THREE.Group(); b.position.set(BX, 0, (BZ0 + BZ1) / 2); g.add(b);
    B(b, -0.76, 0.76, 0.16, 0.34, -1.05, 1.05, madMed);                                           // estrado
    for (const [x, z] of [[-0.7, -0.98], [0.7, -0.98], [-0.7, 0.98], [0.7, 0.98]]) B(b, x - 0.05, x + 0.05, 0, 0.16, z - 0.05, z + 0.05, madEsc);
    B(b, -0.8, 0.8, 0.16, 1.15, -1.1, -1.02, madMed); B(b, -0.8, 0.8, 0.16, 0.6, 1.02, 1.1, madMed);   // cabeceira alta e peseira
    for (let i = 0; i < 5; i++) B(b, -0.7 + i * 0.35, -0.66 + i * 0.35, 0.74, 1.05, -1.1, -1.07, madEsc, { cast: false });   // ripas da cabeceira
    caixaR(b, 1.46, 0.2, 2.0, 0.06, T('#f2e8dc'), 0, 0.44, 0, { seg: 3 });                         // colchão
    caixaR(b, 1.5, 0.1, 1.42, 0.05, T('#a83a58'), 0, 0.58, 0.28, { seg: 3 });                        // coberta vinho
    caixaR(b, 1.52, 0.115, 0.34, 0.05, T('#f2d8c0'), 0, 0.585, -0.5, { seg: 3 });                    // dobra do lençol
    caixaR(b, 1.5, 0.04, 1.4, 0.02, T('#e8785a'), 0, 0.64, 0.3, { seg: 2 }).scale.set(0.35, 1, 1);   // faixa coral no meio
    for (const x of [-0.36, 0.36]) caixaR(b, 0.6, 0.13, 0.4, 0.06, T(x < 0 ? '#faf4ec' : '#f0c8b0'), x, 0.66, -0.76, { rot: [-0.14, 0, x * -0.1], seg: 3 });   // travesseiros
    caixaR(b, 0.4, 0.1, 0.3, 0.04, T('#2e3a78'), 0.05, 0.7, -0.45, { rot: [-0.3, 0.4, 0], seg: 3 });   // almofada azul
  }
  // tênis brancos do Polo ao pé da cama (com os cadarços soltos) e as meias
  for (const [x, z, r] of [[-0.75, -0.6, 0.5], [-0.45, -0.4, -0.3]]) { const t = new THREE.Group(); t.position.set(x, 0, z); t.rotation.y = r; g.add(t);
    caixaR(t, 0.12, 0.07, 0.3, 0.03, T('#f6f2ee'), 0, 0.045, 0, { seg: 3 }); caixaR(t, 0.11, 0.1, 0.13, 0.04, T('#f6f2ee'), 0, 0.1, 0.08, { seg: 3 }); B(t, -0.065, 0.065, 0, 0.022, -0.15, 0.15, T('#c8c0cc'), { cast: false }); }

  // ------------------------------------------------------------------ criado-mudo + DESPERTADOR DIGITAL + ABAJUR funcional
  const NX = -0.42, NZ = -2.72, TY = 0.58;
  { const n = new THREE.Group(); n.position.set(NX, 0, NZ); g.add(n);
    B(n, -0.3, 0.3, TY - 0.04, TY + 0.02, -0.28, 0.28, madMed); B(n, -0.27, 0.27, 0.1, TY - 0.04, -0.25, 0.25, T('#c8805a', { map: madeira }));
    B(n, -0.23, 0.23, 0.33, 0.5, 0.25, 0.262, T('#d8946a'), { cast: false }); B(n, -0.23, 0.23, 0.12, 0.3, 0.25, 0.262, T('#d8946a'), { cast: false });
    esf(n, 0.018, T('#d8a84a'), 0, 0.42, 0.275); esf(n, 0.018, T('#d8a84a'), 0, 0.21, 0.275);
    for (const [x, z] of [[-0.24, -0.22], [0.24, -0.22], [-0.24, 0.22], [0.24, 0.22]]) cil(n, 0.026, 0.02, 0.12, madEsc, x, 0.06, z, 8);
  }
  // despertador: corpo escuro, mostrador de 7 segmentos (vermelho + dois pontos âmbar), halo e luz vermelha pequena
  { const c = new THREE.Group(); c.position.set(NX + 0.17, TY + 0.02, NZ + 0.02); c.rotation.y = 0.18; g.add(c);
    caixaR(c, 0.2, 0.1, 0.075, 0.025, T('#3a1c22'), 0, 0.05, 0, { seg: 3 }); B(c, -0.085, -0.06, 0, 0.012, -0.03, 0.03, T('#2a2236'), { cast: false }); B(c, 0.06, 0.085, 0, 0.012, -0.03, 0.03, T('#2a2236'), { cast: false });
    const mt = new THREE.MeshBasicMaterial({ map: TX.despertadorTex('03:07'), toneMapped: false }); const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.08), mt); tela.position.set(0, 0.055, 0.039); c.add(tela);
    halo(c, 0, 0.06, 0.1, 0.5, 0.34, '255,90,50'); const pl = new THREE.PointLight(0xff4a2a, 0.5, 2.2, 2); pl.position.set(0, 0.1, 0.25); c.add(pl); luzes.despertador = pl;
    cil(c, 0.012, 0.012, 0.02, T('#c8a060'), 0, 0.108, 0, 8); }
  // abajur
  const AX = NX - 0.15, AZ = NZ - 0.04, AY = TY + 0.02;
  { const ab = new THREE.Group(); ab.position.set(AX, AY, AZ); g.add(ab); const bodyM = T('#e8785a');
    esf(ab, 0.1, bodyM, 0, 0.12, 0, 1, 1.15, 1); cil(ab, 0.03, 0.05, 0.08, bodyM, 0, 0.26, 0, 12); cil(ab, 0.011, 0.011, 0.22, T('#c8a060'), 0, 0.42, 0, 8);
    const shadeM = new THREE.MeshToonMaterial({ color: '#f4dcc0', gradientMap: grad, side: THREE.DoubleSide, emissive: new THREE.Color('#ffb868'), emissiveIntensity: 0.9 * L.K });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 0.27, 28, 1, true), shadeM); shade.position.y = 0.56; shade.castShadow = false; ab.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), Basic(L.lampada('#fff0c0', '#d8c8b0'))); bulb.position.y = 0.48; ab.add(bulb);
    halo(ab, 0, 0.5, 0, 1.05, 0.6 * L.K); }
  { const wpos = new THREE.Vector3(AX, AY + 0.48, AZ);
    const spot = new THREE.SpotLight(0xffb468, 12 * L.K, 7, Math.PI / 2.4, 0.75, 2); spot.position.copy(wpos); spot.target.position.set(AX + 0.05, 0, AZ + 0.35);
    spot.castShadow = L.K > 0.2; spot.shadow.mapSize.set(1024, 1024); spot.shadow.camera.near = 0.15; spot.shadow.camera.far = 7; spot.shadow.bias = -0.0008; spot.shadow.normalBias = 0.02; spot.shadow.radius = 3;
    g.add(spot, spot.target); luzes.abajur = spot;
    const glow = new THREE.PointLight(0xffa860, 2.8 * L.K, 6, 2); glow.position.copy(wpos).add(new THREE.Vector3(0.05, 0.1, 0.25)); g.add(glow); luzes.glow = glow;
    if (L.K > 0.05) feixe(g, [AX, AY + 0.42, AZ], [AX + 0.05, 0, AZ + 0.35], 1.0, 0.62, 0.2 * L.K, [1.0, 0.66, 0.34]); }
  // livro, copo d'água e óculos na mesinha
  B(g, NX + 0.02, NX + 0.2, TY + 0.02, TY + 0.05, NZ + 0.14, NZ + 0.27, T('#2e3a78')); B(g, NX + 0.03, NX + 0.19, TY + 0.05, TY + 0.075, NZ + 0.15, NZ + 0.26, T('#f2d8b0'));
  cil(g, 0.035, 0.03, 0.1, new THREE.MeshToonMaterial({ color: '#d8e8f8', gradientMap: grad, transparent: true, opacity: 0.8 }), NX - 0.25, TY + 0.07, NZ + 0.15, 14);

  // ------------------------------------------------------------------ guarda-roupa de 3 portas na parede direita (com o chapéu do Polo no topo)
  { const w = new THREE.Group(); w.position.set(X1 - 0.31, 0, 0.3); g.add(w); const pm = T('#b8643c', { map: madeira }), pm2 = T('#a05832');
    B(w, -0.31, 0.31, 0.06, 2.35, -0.95, 0.95, pm);
    for (let i = 0; i < 3; i++) { const z0 = -0.95 + i * 0.6333, z1 = z0 + 0.6333; B(w, -0.34, -0.31, 0.12, 2.28, z0 + 0.015, z1 - 0.015, pm2); B(w, -0.345, -0.335, 0.28, 2.12, z0 + 0.07, z1 - 0.07, T('#c8784a'), { cast: false });
      B(w, -0.37, -0.34, 1.0, 1.35, z0 + (i === 1 ? 0.07 : 0.52), z0 + (i === 1 ? 0.09 : 0.54), T('#d8a84a'), { cast: false }); }
    B(w, -0.34, 0.31, 2.35, 2.42, -1.0, 1.0, pm2); B(w, -0.31, 0.31, 0, 0.06, -0.9, 0.9, madEsc);
    // chapéu fedora (aba + copa + fita vermelha) sobre o guarda-roupa
    const ch = new THREE.Group(); ch.position.set(0.0, 2.42, 0.4); ch.rotation.set(0.0, 0.5, 0.06); w.add(ch);
    cil(ch, 0.24, 0.24, 0.02, T('#2a1a2e'), 0, 0.01, 0, 24); cil(ch, 0.13, 0.15, 0.17, T('#2a1a2e'), 0, 0.105, 0, 20); cil(ch, 0.152, 0.152, 0.03, T('#a8283c'), 0, 0.045, 0, 20); }

  // ------------------------------------------------------------------ porta (parede esquerda), quadro e estante sobre a cama, tapete, plantas
  { const pm = T('#a86848', { map: madeira }), pm2 = T('#8a5238');
    const pg = new THREE.Group(); g.add(pg); scene.userData.porta = { grupo: pg, pivo: [X0 + 0.06, DZ0] };   // folha + almofadas + maçaneta num grupo (série Seu Agenor: a porta abre); fechada o render é idêntico
    B(pg, X0 + 0.03, X0 + 0.09, 0, DH, DZ0, DZ1, pm);   // a folha cobre o vão INTEIRO: uma fresta de 2 cm mostrava o céu e virava oliva ao lado do amarelo (varredura ampla)
    for (const [za, zb, ya, yb] of [[0.1, 0.4, 1.15, 2.0], [0.55, 0.85, 1.15, 2.0], [0.1, 0.4, 0.15, 1.0], [0.55, 0.85, 1.0 - 0.85, 1.0]]) B(pg, X0 + 0.09, X0 + 0.115, ya, yb, DZ0 + 0.02 + za, DZ0 + 0.02 + zb, pm2, { cast: false });
    for (const [a, b] of [[DZ0 - 0.09, DZ0], [DZ1, DZ1 + 0.09]]) B(g, X0, X0 + 0.035, 0, DH + 0.09, a, b, branco, { cast: false }); B(g, X0, X0 + 0.035, DH, DH + 0.09, DZ0 - 0.09, DZ1 + 0.09, branco, { cast: false });
    esf(pg, 0.035, T('#d8a84a'), X0 + 0.15, 1.02, DZ1 - 0.1); B(pg, X0 + 0.11, X0 + 0.15, 1.0, 1.04, DZ1 - 0.1, DZ1 - 0.28, T('#d8a84a'), { cast: false }); }
  { const q = new THREE.Group(); q.position.set(X0 + 0.0, 1.62, -0.1); q.rotation.y = Math.PI / 2; g.add(q); B(q, -0.34, 0.34, -0.42, 0.42, 0, 0.035, T('#3a2630'));
    const art = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.76), new THREE.MeshToonMaterial({ map: TX.quadroTex(2), gradientMap: grad })); art.position.z = 0.04; q.add(art); }
  { const p = new THREE.Group(); p.position.set(X0 + 0.14, 1.5, -1.9); g.add(p); B(p, -0.1, 0.1, -0.02, 0.02, -0.55, 0.55, madMed);
    const cores = ['#c8443c', '#e8a63a', '#2a3a7a', '#e87a5a', '#8a2a4a', '#f2e4c8']; let z = -0.5; for (let i = 0; i < 9; i++) { const w = 0.04 + R() * 0.03, h = 0.2 + R() * 0.08; B(p, -0.07, 0.05, 0.02, 0.02 + h, z, z + w, T(cores[i % cores.length]), { cast: false }); z += w + 0.004; }
    cil(p, 0.05, 0.04, 0.1, T('#d8584a'), 0.0, 0.07, 0.42, 12); [['#e8a03a', 0, 0.16, 0], ['#a83a58', 0.04, 0.12, 0.03]].forEach(([c, x, y, zz]) => esf(p, 0.045, T(c), x, 0.07 + y, 0.42 + zz)); }
  { const tap = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.4), T('#ffffff', { map: TX.tapeteTex() })); tap.rotation.x = -Math.PI / 2; tap.position.set(0.5, 0.012, -0.4); tap.receiveShadow = true; g.add(tap); }
  kit.planta(g, 2.05, 2.6, 1.3, ['#e8a03a', '#d9704a', '#9a3a5a']); kit.planta(g, -2.15, 2.9, 1.0, ['#b8486a', '#e8a03a']);
  // cadeira com o moletom amarelo jogado (sem nada azul encostado nele: amarelo x azul vira oliva no antialiasing)
  { const k = new THREE.Group(); k.position.set(-1.9, 0, 1.0); k.rotation.y = 0.9; g.add(k); const mad = T('#8a5238', { map: madeira });
    B(k, -0.22, 0.22, 0.42, 0.46, -0.22, 0.22, mad); for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) B(k, x - 0.02, x + 0.02, 0, 0.42, z - 0.02, z + 0.02, mad);
    B(k, -0.22, 0.22, 0.46, 0.92, -0.22, -0.19, mad, {}); caixaR(k, 0.4, 0.07, 0.34, 0.03, T('#ffc928'), 0.0, 0.5, 0.0, { rot: [0, 0.2, 0], seg: 3 }); caixaR(k, 0.36, 0.36, 0.07, 0.03, T('#ffc928'), 0.0, 0.7, -0.19, { rot: [0.04, 0, 0], seg: 3 }); }
  return { luzes };
}
