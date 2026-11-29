// Cenário "Hospital" — quarto de hospital 3D de 5,6 x 6,6 x 2,9 m com paredes de espessura real (câmera livre dentro). Cama hospitalar
// com grades, colchão, coberta azul-clara e travesseiro; suporte de soro com bolsa, bomba e equipo; monitor cardíaco com traçado ÂMBAR e
// números VERMELHOS (nunca verde); cortina divisória azul-clara em trilho; criado-mudo, cadeira de acompanhante, cadeira de rodas, porta
// com visor, painel de gases na cabeceira e janela ampla com a cidade lá fora. Convenções: 1 u = 1 m; janela na parede do fundo (z = -3).
import * as THREE from 'three';
import * as TX from '../src/texturas.js';
import { sala } from './sala.js';
import { fila } from './fundo.js';

export const meta = {
  nome: 'hospital', titulo: 'Quarto 12',
  chao: 0, palco: { x: 0.0, z: -0.4 },
  limites: { x: [-2.5, 2.5], y: [0.08, 2.65], z: [-2.6, 3.35] },
  rng: 1212,
  luz: {
    alvo: [0, 1, 0],
    sol: { dia: [-0.25, 0.7, -0.66], entardecer: [0.45, 0.3, -0.84], noite: [-0.3, 0.5, -0.8] },
    sombra: { meia: 6, mapa: 2048, near: 1, far: 45, normalBias: 0.04 },
    sombraNoite: true, lua: true, hemiK: { dia: 0.55, entardecer: 0.55, noite: 0.8 }, solK: { dia: 1.0, entardecer: 1.0, noite: 1.1 },
    luzMin: 0.8, fog: { near: 40, far: 160 },
    ambiente: { dia: ['#fff6ee', 0.55], entardecer: ['#ffe0c8', 0.45], noite: ['#a0a0d0', 0.42] },
  },
};

const X0 = -2.8, X1 = 2.8, Z0 = -3.0, Z1 = 3.6, H = 2.9;

export function construir({ scene, kit, L }) {
  const { grad, R, T, Basic, Emis, B, plano, cil, esf, toro, tubo, caixaR, halo } = kit;
  const g = new THREE.Group(); scene.add(g);
  const luzes = {}, K = Math.max(L.K, 0.8);
  const branco = T('#f6f2ee'), aco = T('#cfc8dc'), acoEsc = T('#8a8298'), azulC = '#bcd4f2';
  const paredeA = T('#f2e8dc'), paredeF = T('#eee0d2');

  // ------------------------------------------------------------------ casca: vão da janela (fundo) e da porta (esquerda)
  const WX0 = -2.2, WX1 = 0.4, WY0 = 0.9, WY1 = 2.4, DZ0 = 1.0, DZ1 = 2.05, DH = 2.1;
  sala(kit, g, { x0: X0, x1: X1, z0: Z0, z1: Z1, H, mats: { fundo: paredeF, esq: paredeA, dir: paredeA, frente: paredeA, teto: T('#f0eae4') },
    vaos: { fundo: [{ x0: WX0, x1: WX1, y0: WY0, y1: WY1 }], esq: [{ z0: DZ0, z1: DZ1, y0: 0, y1: DH }] }, laje: T('#5a4650') });
  plano(g, X0, X1, Z0, Z1, 0, T('#ffffff', { map: TX.linoleoTex('#e6ddd4') }), 1.2);
  B(g, -0.1, 0.1, 0.0, 0.004, 0.0, Z1, T('#a8c4e8'), { cast: false });                                           // faixa azul guiando do corredor à cama
  // lambri azul-acinzentado + corrimão e rodapé
  const lamb = T('#86a4cc');
  B(g, X0, X0 + 0.03, 0, 1.1, Z0, DZ0, lamb, { cast: false }); B(g, X0, X0 + 0.03, 0, 1.1, DZ1, Z1, lamb, { cast: false }); B(g, X1 - 0.03, X1, 0, 1.1, Z0, Z1, lamb, { cast: false });
  B(g, X0, WX0 - 0.1, 0, 1.1, Z0, Z0 + 0.03, lamb, { cast: false }); B(g, WX1 + 0.1, X1, 0, 1.1, Z0, Z0 + 0.03, lamb, { cast: false }); B(g, X0, X1, 0, 1.1, Z1 - 0.03, Z1, lamb, { cast: false });
  B(g, X1 - 0.07, X1, 1.1, 1.16, Z0, Z1, T('#c8a888'), { cast: false }); B(g, X1 - 0.07, X1, 0.82, 0.88, Z0, Z1, T('#c8a888'), { cast: false });   // corrimões
  // forro: placas com friso e 2 luminárias fluorescentes (acesas em qualquer horário)
  for (let x = X0 + 0.6; x < X1; x += 0.6) B(g, x - 0.008, x + 0.008, H - 0.012, H, Z0, Z1, T('#c8c0b8'), { cast: false, recv: false });
  for (let z = Z0 + 0.6; z < Z1; z += 0.6) B(g, X0, X1, H - 0.012, H, z - 0.008, z + 0.008, T('#c8c0b8'), { cast: false, recv: false });
  const fl = Basic('#fff4e4');
  for (const [x, z] of [[-0.6, -1.2], [0.8, 1.6]]) { B(g, x - 0.6, x + 0.6, H - 0.05, H, z - 0.3, z + 0.3, fl, { cast: false, recv: false });
    const p = new THREE.PointLight(0xfff0e0, 5.5 * K, 9, 2); p.position.set(x, H - 0.4, z); g.add(p); luzes['teto' + x] = p; }

  // ------------------------------------------------------------------ janela ampla com a cidade lá fora
  const SZ = Z0 - 0.12, br = T('#f6f2ee');
  for (const [x0, x1, y0, y1] of [[WX0, WX1, WY0, WY0 + 0.07], [WX0, WX1, WY1 - 0.07, WY1], [WX0, WX0 + 0.07, WY0, WY1], [WX1 - 0.07, WX1, WY0, WY1]]) B(g, x0, x1, y0, y1, SZ - 0.03, SZ + 0.03, br);
  for (const f of [1 / 3, 2 / 3]) { const x = WX0 + (WX1 - WX0) * f; B(g, x - 0.022, x + 0.022, WY0, WY1, SZ - 0.025, SZ + 0.025, br); }
  for (const [a, b] of [[WX0 - 0.1, WX0], [WX1, WX1 + 0.1]]) B(g, a, b, WY0 - 0.1, WY1 + 0.1, Z0 - 0.02, Z0 + 0.025, br, { cast: false }); B(g, WX0, WX1, WY1, WY1 + 0.1, Z0 - 0.02, Z0 + 0.025, br, { cast: false });
  B(g, WX0 - 0.12, WX1 + 0.12, WY0 - 0.04, WY0 + 0.005, Z0 - 0.25, Z0 + 0.18, br);
  const vid = new THREE.Mesh(new THREE.PlaneGeometry(WX1 - WX0 - 0.14, WY1 - WY0 - 0.14), new THREE.MeshBasicMaterial({ color: 0xdce8ff, transparent: true, opacity: 0.07, depthWrite: false })); vid.position.set((WX0 + WX1) / 2, (WY0 + WY1) / 2, SZ); g.add(vid);
  // persiana romana recolhida no topo + trilho
  B(g, WX0 + 0.05, WX1 - 0.05, WY1 - 0.32, WY1 - 0.07, SZ + 0.04, SZ + 0.1, T('#e8dccf'), { cast: false });
  const fora = new THREE.Group(); scene.add(fora);
  fila(kit, L, fora, { corNaTextura: true, n: 9, larg: [6, 11], alt: [13, 26], y0: -12, seed: 1300, z: -24, x0: -44, prof: 12, acesas: 0.4 });
  fila(kit, L, fora, { corNaTextura: true, n: 9, larg: [8, 14], alt: [22, 38], y0: -20, seed: 1400, z: -62, x0: -80, prof: 14, acesas: 0.3, jitterZ: 8 });

  // ------------------------------------------------------------------ cama hospitalar (cabeceira na parede do fundo, x = 1,55)
  { const b = new THREE.Group(); b.position.set(1.55, 0, -1.9); g.add(b); const lat = aco;
    for (const [x, z] of [[-0.42, -0.95], [0.42, -0.95], [-0.42, 0.95], [0.42, 0.95]]) { cil(b, 0.05, 0.05, 0.09, T('#2a2236'), x, 0.05, z, 12); cil(b, 0.022, 0.022, 0.3, lat, x, 0.22, z, 8); }
    B(b, -0.46, 0.46, 0.34, 0.42, -1.0, 1.0, lat); B(b, -0.4, -0.36, 0.1, 0.34, -0.9, 0.9, lat, { cast: false }); B(b, 0.36, 0.4, 0.1, 0.34, -0.9, 0.9, lat, { cast: false });
    caixaR(b, 0.88, 0.16, 1.98, 0.05, T('#e4eaf6'), 0, 0.51, 0, { seg: 3 });                                           // colchão
    caixaR(b, 0.92, 0.05, 1.15, 0.025, T(azulC), 0, 0.615, 0.4, { seg: 3 }); caixaR(b, 0.94, 0.05, 0.2, 0.02, T('#f6f2ee'), 0, 0.64, -0.17, { seg: 2 });   // coberta + dobra do lençol
    caixaR(b, 0.55, 0.12, 0.36, 0.05, T('#faf6f2'), 0, 0.66, -0.74, { rot: [-0.12, 0, 0], seg: 3 });                  // travesseiro
    B(b, -0.5, 0.5, 0.36, 1.18, -1.04, -1.0, T('#e8d8c4', { map: TX.madeiraTex() })); B(b, -0.5, 0.5, 0.36, 0.95, 1.0, 1.04, T('#e8d8c4', { map: TX.madeiraTex() }));   // cabeceira e peseira
    for (const s of [-1, 1]) { B(b, s * 0.5 - 0.012, s * 0.5 + 0.012, 0.9, 0.95, -0.55, 0.45, lat); B(b, s * 0.5 - 0.012, s * 0.5 + 0.012, 0.74, 0.78, -0.55, 0.45, lat); for (let z = -0.5; z <= 0.41; z += 0.3) B(b, s * 0.5 - 0.01, s * 0.5 + 0.01, 0.52, 0.93, z - 0.01, z + 0.01, lat, { cast: false }); }
    // controle de mão pendurado + luzinha
    B(b, 0.5, 0.54, 0.62, 0.78, -0.05, 0.02, T('#c8383c'), { cast: false }); }
  // painel de gases e luz de leitura na cabeceira
  B(g, 1.0, 2.1, 1.32, 1.42, Z0, Z0 + 0.07, T('#d8d0c8')); for (let i = 0; i < 5; i++) { cil(g, 0.035, 0.035, 0.03, T(['#2e3a78', '#e8a03a', '#d8584a', '#f6ecdc', '#2e3a78'][i]), 1.2 + i * 0.18, 1.37, Z0 + 0.085, 14).rotation.x = Math.PI / 2; }
  B(g, 1.3, 1.8, 1.62, 1.68, Z0, Z0 + 0.1, T('#f2ece4')); B(g, 1.4, 1.7, 1.58, 1.62, Z0 + 0.02, Z0 + 0.12, Basic('#ffe8c0'), { cast: false, recv: false });

  // ------------------------------------------------------------------ monitor cardíaco (traçado âmbar / números vermelhos) em braço de parede
  { const m = new THREE.Group(); m.position.set(0.8, 1.55, Z0 + 0.45); g.add(m);
    B(m, -0.01, 0.01, -0.05, 0.05, -0.4, 0.0, aco, { cast: false }); B(m, -0.03, 0.03, -0.07, 0.07, -0.02, 0.02, acoEsc);
    caixaR(m, 0.5, 0.36, 0.1, 0.03, T('#2a2634'), 0, 0, 0.0, { seg: 3 });
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.275), new THREE.MeshBasicMaterial({ map: TX.monitorTex() })); tela.position.set(0, 0.02, 0.054); m.add(tela);
    B(m, -0.2, 0.2, -0.16, -0.14, 0.05, 0.057, Basic('#ff6a4a'), { cast: false, recv: false });                       // faixa de alarme (vermelha)
    halo(m, 0, 0.02, 0.2, 1.1, 0.35, '255,160,60'); const pl = new THREE.PointLight(0xffa850, 0.9, 3, 2); pl.position.set(0, 0, 0.4); m.add(pl);
    tubo(g, [[0.8, 1.38, Z0 + 0.5], [0.95, 1.1, Z0 + 0.6], [1.15, 0.8, Z0 + 0.5], [1.4, 0.72, Z0 + 0.62]], 0.008, T('#2a2634'), 18, false); }

  // ------------------------------------------------------------------ suporte de soro (bolsa, equipo e bomba)
  { const s = new THREE.Group(); s.position.set(0.66, 0, -1.8); g.add(s);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const p = B(s, -0.2, 0.2, 0.05, 0.075, -0.012, 0.012, aco); p.rotation.y = a; esf(s, 0.032, T('#2a2236'), Math.cos(a) * 0.19, 0.035, -Math.sin(a) * 0.19); }
    cil(s, 0.016, 0.016, 1.85, aco, 0, 0.98, 0, 8); cil(s, 0.026, 0.026, 0.12, acoEsc, 0, 1.1, 0, 10); B(s, -0.2, 0.2, 1.88, 1.91, -0.012, 0.012, aco);
    for (const dx of [-0.17, 0.17]) { toro(s, 0.022, 0.006, Math.PI * 1.3, aco, dx, 1.87, 0, [0, 0, 0]); }
    caixaR(s, 0.13, 0.22, 0.035, 0.02, new THREE.MeshToonMaterial({ color: '#ffe4a0', gradientMap: grad, emissive: new THREE.Color('#ffc860'), emissiveIntensity: 0.25 }), -0.17, 1.72, 0.0, { seg: 3 });      // bolsa (âmbar)
    caixaR(s, 0.09, 0.05, 0.036, 0.01, T('#f6f2ee'), -0.17, 1.76, 0.02, { seg: 2 });                                      // rótulo
    cil(s, 0.012, 0.012, 0.1, T('#f2eef6'), -0.17, 1.56, 0, 8);
    caixaR(s, 0.2, 0.15, 0.12, 0.02, T('#f2ece4'), 0.0, 1.3, 0.07, { seg: 3 }); const dsp = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.05), Basic('#ffb020')); dsp.position.set(0, 1.33, 0.135); s.add(dsp);
    tubo(s, [[-0.17, 1.55, 0], [-0.1, 1.42, 0.06], [0.0, 1.25, 0.1], [0.2, 0.95, 0.3], [0.42, 0.8, 0.55]], 0.006, T('#e8eef6'), 24, false); }

  // ------------------------------------------------------------------ cortina divisória azul-clara em trilho (parcialmente aberta)
  { const zc = 0.9; B(g, X0, -0.9, 2.64, 2.69, zc - 0.03, zc + 0.03, aco, { cast: false });
    const n = 18, w = (-1.35 - X0) / n; for (let i = 0; i < n; i++) B(g, X0 + i * w, X0 + (i + 1) * w, 0.4, 2.62, zc - 0.035 + (i % 2) * 0.07, zc + 0.0 + (i % 2) * 0.07, T(i % 2 ? azulC : '#a4c4ec'), { cast: false });
    for (let i = 0; i < 5; i++) B(g, -1.35 + i * 0.09, -1.35 + i * 0.09 + 0.085, 0.4, 2.62, zc - 0.12 + (i % 2) * 0.16, zc + 0.0 + (i % 2) * 0.16, T(i % 2 ? azulC : '#a4c4ec'), { cast: false });   // pregas juntadas na ponta
    for (let x = X0 + 0.1; x < -0.95; x += 0.2) { esf(g, 0.018, aco, x, 2.63, zc, 1, 1, 1, [6, 4]).castShadow = false; } }

  // ------------------------------------------------------------------ criado-mudo, cadeira de acompanhante, cadeira de rodas
  { const c = new THREE.Group(); c.position.set(2.45, 0, -2.6); g.add(c); const mad = T('#c8a888', { map: TX.madeiraTex() });
    B(c, -0.28, 0.28, 0.12, 0.82, -0.28, 0.28, mad); B(c, -0.29, 0.29, 0.8, 0.84, -0.29, 0.29, T('#e8d8c4')); for (const y of [0.28, 0.52]) { B(c, -0.24, 0.24, y, y + 0.2, 0.28, 0.292, T('#d8c4a8'), { cast: false }); esf(c, 0.015, aco, 0, y + 0.1, 0.3); }
    for (const [x, z] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]]) cil(c, 0.02, 0.016, 0.12, aco, x, 0.06, z, 8);
    cil(c, 0.07, 0.06, 0.2, new THREE.MeshToonMaterial({ color: '#d8e8f8', gradientMap: grad, transparent: true, opacity: 0.85 }), -0.12, 0.94, 0, 16); cil(c, 0.04, 0.035, 0.09, T('#f6f2ee'), 0.12, 0.89, 0.1, 12);
    cil(c, 0.05, 0.04, 0.12, T('#2e3a78'), 0.16, 0.9, -0.12, 12); [['#e8785a', 0, 1.02, 0], ['#f0c46a', 0.05, 1.07, 0.02], ['#a83a58', -0.04, 1.05, -0.03], ['#e8a03a', 0.02, 1.1, 0.04]].forEach(([c2, x, y, z]) => esf(c, 0.04, T(c2), 0.16 + x, y, -0.12 + z)); }
  { const k = new THREE.Group(); k.position.set(-1.0, 0, -2.3); k.rotation.y = 0.5; g.add(k); const vin = T('#d8584a');
    caixaR(k, 0.5, 0.08, 0.48, 0.03, vin, 0, 0.45, 0, { seg: 3 }); caixaR(k, 0.5, 0.5, 0.07, 0.03, vin, 0, 0.74, -0.22, { rot: [-0.08, 0, 0], seg: 3 });
    for (const [x, z] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]]) cil(k, 0.016, 0.014, 0.42, aco, x, 0.21, z, 8);
    B(k, -0.26, -0.22, 0.46, 0.66, -0.12, 0.2, aco, { cast: false }); B(k, 0.22, 0.26, 0.46, 0.66, -0.12, 0.2, aco, { cast: false }); }
  { const w = new THREE.Group(); w.position.set(2.05, 0, 1.7); w.rotation.y = -1.2; g.add(w); const aco2 = T('#6a6478');
    for (const s of [-1, 1]) { toro(w, 0.3, 0.018, Math.PI * 2, aco2, s * 0.33, 0.31, -0.05, [0, Math.PI / 2, 0], [6, 24]); cil(w, 0.025, 0.025, 0.06, aco, s * 0.33, 0.31, -0.05, 8).rotation.z = Math.PI / 2; toro(w, 0.07, 0.014, Math.PI * 2, aco2, s * 0.29, 0.07, 0.38, [0, Math.PI / 2, 0], [5, 12]); }
    caixaR(w, 0.5, 0.06, 0.46, 0.02, T('#2e3a78'), 0, 0.52, 0.0, { seg: 3 }); caixaR(w, 0.5, 0.42, 0.05, 0.02, T('#2e3a78'), 0, 0.78, -0.24, { seg: 3 });
    for (const s of [-1, 1]) { B(w, s * 0.26 - 0.012, s * 0.26 + 0.012, 0.52, 0.62, -0.2, 0.2, aco2, { cast: false }); B(w, s * 0.26 - 0.012, s * 0.26 + 0.012, 0.98, 1.05, -0.3, -0.18, aco2, { cast: false }); B(w, s * 0.26 - 0.012, s * 0.26 + 0.012, 0.3, 1.0, -0.26, -0.24, aco2, { cast: false }); } }

  // ------------------------------------------------------------------ porta com visor, placa do quarto, álcool em gel, lixeira de pedal, relógio, quadro branco
  { const pm = T('#e0cdb4', { map: TX.madeiraTex() });
    B(g, X0 + 0.03, X0 + 0.09, 0, DH, DZ0 + 0.02, DZ1 - 0.02, pm); B(g, X0 + 0.09, X0 + 0.11, 0.0, 0.3, DZ0 + 0.02, DZ1 - 0.02, aco, { cast: false });
    B(g, X0 + 0.09, X0 + 0.115, 1.2, 1.85, DZ0 + 0.26, DZ1 - 0.26, Basic(L.noite ? '#ffd9a0' : '#fff0d8'), { cast: false, recv: false });   // visor com a luz do corredor
    for (const [a, b] of [[DZ0 - 0.08, DZ0], [DZ1, DZ1 + 0.08]]) B(g, X0, X0 + 0.04, 0, DH + 0.08, a, b, br, { cast: false }); B(g, X0, X0 + 0.04, DH, DH + 0.08, DZ0 - 0.08, DZ1 + 0.08, br, { cast: false });
    B(g, X0 + 0.11, X0 + 0.16, 1.0, 1.04, DZ1 - 0.28, DZ1 - 0.1, aco, { cast: false });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.12), Emis(TX.placaTex('QUARTO 12', { bg: '#232a58', w: 480, h: 112, size: 56 }), 0.5)); pl.position.set(X0 + 0.04, 1.75, DZ0 - 0.4); pl.rotation.y = Math.PI / 2; g.add(pl);
    caixaR(g, 0.1, 0.22, 0.08, 0.02, T('#f6f2ee'), X0 + 0.08, 1.2, DZ1 + 0.4, { seg: 2 }); B(g, X0 + 0.04, X0 + 0.12, 1.28, 1.31, DZ1 + 0.38, DZ1 + 0.46, T('#2e3a78'), { cast: false });
    cil(g, 0.13, 0.11, 0.38, T('#d8584a'), X0 + 0.25, 0.19, DZ0 - 0.4, 14); cil(g, 0.135, 0.135, 0.03, T('#f6f2ee'), X0 + 0.25, 0.39, DZ0 - 0.4, 14); }
  { const c = new THREE.Group(); c.position.set(X1 - 0.02, 2.2, 0.6); c.rotation.y = -Math.PI / 2; g.add(c);
    cil(c, 0.2, 0.2, 0.04, T('#2a2236'), 0, 0, 0.02, 24).rotation.x = Math.PI / 2;
    const face = TX.canvasTex(128, 128, (x) => { x.fillStyle = '#f6f2ee'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.strokeStyle = '#2a2236'; x.lineWidth = 5; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.beginPath(); x.moveTo(64 + Math.sin(a) * 50, 64 - Math.cos(a) * 50); x.lineTo(64 + Math.sin(a) * 58, 64 - Math.cos(a) * 58); x.stroke(); } x.lineWidth = 6; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.sin(0.5) * 28, 64 - Math.cos(0.5) * 28); x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.sin(3.5) * 42, 64 - Math.cos(3.5) * 42); x.stroke(); });
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.18, 28), new THREE.MeshToonMaterial({ map: face, gradientMap: grad })); f.position.z = 0.045; c.add(f); }
  { const q = new THREE.Group(); q.position.set(X1 - 0.02, 1.7, -1.4); q.rotation.y = -Math.PI / 2; g.add(q); B(q, -0.5, 0.5, -0.3, 0.3, 0, 0.04, T('#d8d0c8'));
    const tx = TX.canvasTex(512, 300, (c, w, h) => { c.fillStyle = '#fbf8f4'; c.fillRect(0, 0, w, h); c.fillStyle = '#2e3a78'; c.font = '700 44px Fredoka, sans-serif'; c.fillText('Paciente: Polo', 28, 60); c.fillStyle = '#c8383c'; c.font = '700 36px Fredoka, sans-serif'; c.fillText('Visitas: 15h às 17h', 28, 130); c.fillStyle = '#2e3a78'; c.fillText('Enfermeira: Ana', 28, 200); c.strokeStyle = '#e8785a'; c.lineWidth = 6; c.beginPath(); c.moveTo(380, 250); c.quadraticCurveTo(430, 200, 480, 250); c.stroke(); });
    const t = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.55), new THREE.MeshToonMaterial({ map: tx, gradientMap: grad })); t.position.z = 0.045; q.add(t); }
  { const p = new THREE.Group(); p.position.set(0.0, 0, 3.5); g.add(p); }
  kit.planta(g, -2.35, 2.9, 1.0, ['#e8a03a', '#d9704a', '#b8486a'], '#8a2e48');
  return { luzes };
}
