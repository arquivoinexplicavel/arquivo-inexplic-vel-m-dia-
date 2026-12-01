// Cenário "Vagão" — interior de um vagão de metrô em 3D: 4,2 m de largura x 15 m de comprimento x 2,6 m de altura (largo de propósito: o corredor livre
// tem ±1,6 m, dá para a câmera dar uma órbita completa em volta do Polo sem bater nas paredes). Bancos laterais coloridos (2 cores), BARRAS verticais
// de inox, 2 trilhos de teto com ALÇAS penduradas, 2 PORTAS duplas metálicas por lado (batente, folhas, vedação de borracha), LETREIRO LED âmbar acima de
// cada porta, faixa do mapa da linha, placas, luminárias fluorescentes (sempre acesas) e JANELAS: de dia/entardecer mostram a cidade passando
// (prédios com janelas acesas conforme a hora); à noite mostram o TÚNEL iluminado (parede escura, cabos, lâmpadas em riscos de velocidade).
// Convenções: 1 u = 1 m; o vagão corre ao longo de Z; portas em z = ±(2,8..4,4). ZERO verde (LED âmbar/vermelho, bancos coral/vinho/azul, sem amarelo).
import * as THREE from 'three';
import * as TX from '../src/texturas.js';
import { sala } from './sala.js';
import { fila } from './fundo.js';

export const meta = {
  nome: 'vagao', titulo: 'Vagão da Linha 2',
  chao: 0, palco: { x: 0.0, z: 0.3 },
  limites: { x: [-1.55, 1.55], y: [0.08, 2.5], z: [-5.6, 5.6] },
  rng: 7070,
  luz: {
    alvo: [0, 1, 0],
    sol: { dia: [0.62, 0.62, 0.3], entardecer: [0.9, 0.26, 0.2], noite: [0.4, 0.6, 0.5] },
    sombra: { meia: 9, mapa: 2048, near: 1, far: 60, normalBias: 0.05, radius: 2 },
    sombraNoite: false, lua: false, luzMin: 0.9, hemiK: { dia: 0.7, entardecer: 0.7, noite: 0.9 }, solK: { dia: 1.0, entardecer: 1.0, noite: 1.0 },
    fog: { near: 40, far: 190 },
    ambiente: { dia: ['#f6eee8', 0.46], entardecer: ['#ffdcc4', 0.4], noite: ['#a09ac8', 0.44] },
  },
};

const X0 = -2.1, X1 = 2.1, Z0 = -7.5, Z1 = 7.5, H = 2.6;
const JANELAS = [[-7.0, -5.2], [-2.2, -0.4], [0.4, 2.2], [5.2, 7.0]], PORTAS = [[-4.4, -2.8], [2.8, 4.4]], BANCOS = [[-7.35, -4.65], [-2.55, 2.55], [4.65, 7.35]];

export function construir({ scene, kit, L }) {
  const { grad, R, T, Basic, Emis, B, plano, painel, cil, esf, toro, tubo, caixaR, halo } = kit;
  const g = new THREE.Group(); scene.add(g);
  const luzes = {}, K = Math.max(L.K, 0.9);
  const concreto = TX.concretoTex(), inox = T('#c8c4d4'), inoxEsc = T('#8a849a'), ferro = T('#2e2438');
  const cream = '#ece0cf', rosa = T('#b8706a'), cinza = T('#b8b0c4');

  // ------------------------------------------------------------------ casca: janelas e portas nas duas laterais; porta de passagem nas duas pontas
  const WY0 = 0.95, WY1 = 1.95, DY = 2.05;
  const lado = [...JANELAS.map(([a, b]) => ({ z0: a, z1: b, y0: WY0, y1: WY1 })), ...PORTAS.map(([a, b]) => ({ z0: a, z1: b, y0: 0, y1: DY }))];
  const ponta = [{ x0: -0.55, x1: 0.55, y0: 0, y1: 2.0 }];
  sala(kit, g, { x0: X0, x1: X1, z0: Z0, z1: Z1, H, topo: 0.25, mats: { fundo: T(cream), frente: T(cream), esq: T(cream), dir: T(cream), teto: T('#f6f0ea') }, vaos: { esq: lado, dir: lado, fundo: ponta, frente: ponta }, laje: T('#3a3448') });
  plano(g, X0, X1, Z0, Z1, 0, T('#ffffff', { map: TX.pisoVagaoTex() }), 1.2);
  B(g, -0.02, 0.02, 0, 0.006, Z0, Z1, T('#d8584a'), { cast: false });                                             // faixa coral central no piso
  // lambri rosa-antigo abaixo das janelas (nas pontas dos bancos) e friso superior
  for (const s of [-1, 1]) { const xa = s > 0 ? X1 - 0.04 : X0, xb = s > 0 ? X1 : X0 + 0.04;
    for (const [a, b] of [[Z0, -4.4], [-2.8, 2.8], [4.4, Z1]]) { B(g, xa, xb, 0, WY0, a, b, rosa, { cast: false }); B(g, xa, xb, WY0, WY0 + 0.04, a, b, T('#8a2e48'), { cast: false }); }   // lambri rosa-antigo + friso (sem os vãos das portas)
    for (const [a, b] of JANELAS) { B(g, xa - (s > 0 ? 0.08 : 0), xb + (s > 0 ? 0 : 0.08), WY0 - 0.04, WY0 + 0.01, a - 0.04, b + 0.04, inoxEsc, { cast: false }); }   // peitoril
    for (const [a, b] of JANELAS) { for (const [y0, y1] of [[WY0, WY0 + 0.05], [WY1 - 0.05, WY1]]) B(g, xa - (s > 0 ? 0.01 : 0), xb + (s > 0 ? 0 : 0.01), y0, y1, a - 0.03, b + 0.03, ferro, { cast: false });
      B(g, xa, xb, WY0, WY1, a - 0.04, a + 0.03, ferro, { cast: false }); B(g, xa, xb, WY0, WY1, b - 0.03, b + 0.04, ferro, { cast: false });
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(b - a, WY1 - WY0), new THREE.MeshBasicMaterial({ color: 0xdce8ff, transparent: true, opacity: 0.06, depthWrite: false })); gl.position.set(s * (X1 + 0.1), (WY0 + WY1) / 2, (a + b) / 2); gl.rotation.y = Math.PI / 2; g.add(gl); } }
  // forro de acabamento: laterais curvas (chanfro) e calhas de luz
  B(g, X0, X0 + 0.22, H - 0.18, H, Z0, Z1, T('#d8d0dc'), { cast: false, recv: false }); B(g, X1 - 0.22, X1, H - 0.18, H, Z0, Z1, T('#d8d0dc'), { cast: false, recv: false });
  const fluo = Basic('#fff2dc');
  for (const x of [-0.58, 0.58]) { for (let z = Z0 + 0.5; z < Z1 - 1; z += 1.7) B(g, x - 0.1, x + 0.1, H - 0.025, H, z, z + 1.4, fluo, { cast: false, recv: false }); B(g, x - 0.13, x + 0.13, H - 0.012, H, Z0, Z1, T('#c8c0d0'), { cast: false, recv: false }); }
  [-5.5, -1.8, 1.8, 5.5].forEach((z, i) => { const p = new THREE.PointLight(0xfff0e0, 7 * K, 12, 2); p.position.set(0, H - 0.35, z); g.add(p); luzes['fluo' + i] = p; });

  // ------------------------------------------------------------------ bancos laterais (coral/vinho + 2 assentos preferenciais azuis nas pontas) e divisórias
  for (const s of [-1, 1]) for (const [za, zb] of BANCOS) {
    const n = Math.round((zb - za) / 0.58), w = (zb - za) / n, xc = s * (X1 - 0.26);
    B(g, xc - 0.26, xc + 0.26, 0.1, 0.4, za, zb, T('#4a3a4c')); B(g, s > 0 ? X1 - 0.52 : X0 + 0.5, s > 0 ? X1 - 0.5 : X0 + 0.52, 0.06, 0.4, za, zb, T('#2e2438'), { cast: false });
    for (let i = 0; i < n; i++) { const z = za + (i + 0.5) * w, pref = (za < -7 && i === 0) || (zb > 7 && i === n - 1), cor = pref ? '#2e3a78' : (i % 2 ? '#d8584a' : '#a8283c');
      caixaR(g, 0.5, 0.1, w - 0.03, 0.04, T(cor), xc, 0.45, z, { seg: 2 });
      caixaR(g, 0.1, 0.4, w - 0.03, 0.04, T(cor), s * (X1 - 0.07), 0.72, z, { rot: [0, 0, -s * 0.12], seg: 2 }); }
  }
  // divisórias de acrílico (vidro leve) + barras nas pontas dos bancos
  const acr = new THREE.MeshToonMaterial({ color: '#dce8f8', gradientMap: grad, transparent: true, opacity: 0.22, depthWrite: false });
  for (const s of [-1, 1]) for (const [za, zb] of BANCOS) for (const z of [za, zb]) if (Math.abs(z) < 7.3) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.8, 0.5), acr); m.position.set(s * (X1 - 0.5), 0.8, z); g.add(m);
    cil(g, 0.022, 0.022, H, inox, s * (X1 - 0.5), H / 2, z, 10, { cast: true }); }

  // ------------------------------------------------------------------ portas duplas: batente, folhas metálicas, vedação, visor, barras
  for (const s of [-1, 1]) for (const [za, zb] of PORTAS) {
    const xa = s > 0 ? X1 - 0.12 : X0 + 0.02, xb = xa + 0.1, zm = (za + zb) / 2;
    for (const z of [za, zb - 0.07]) B(g, xa, xb, 0, DY, z, z + 0.07, T('#6a6478'));                              // jambas
    B(g, xa, xb, DY - 0.07, DY + 0.1, za, zb, T('#6a6478'));                                                      // verga
    for (const [a, b] of [[za + 0.07, zm - 0.015], [zm + 0.015, zb - 0.07]]) { B(g, xa + 0.02, xb - 0.02, 0.03, 0.95, a, b, cinza); B(g, xa + 0.02, xb - 0.02, 0.95, 1.0, a, b, T('#8a849a'), { cast: false });   // folhas: faixa metálica abaixo + moldura
      B(g, xa + 0.03, xb - 0.03, 1.0, DY - 0.07, a, a + 0.04, cinza, { cast: false }); B(g, xa + 0.03, xb - 0.03, 1.0, DY - 0.07, b - 0.04, b, cinza, { cast: false }); B(g, xa + 0.03, xb - 0.03, DY - 0.11, DY - 0.07, a, b, cinza, { cast: false }); }
    B(g, xa + 0.02, xb - 0.02, 0, DY - 0.07, zm - 0.015, zm + 0.015, T('#2e2438'), { cast: false });             // vedação de borracha central
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(zb - za - 0.14, DY - 0.07 - 1.0), new THREE.MeshBasicMaterial({ color: 0xdce8ff, transparent: true, opacity: 0.06, depthWrite: false })); gl.position.set(s * (X1 + 0.02), 1.5, zm); gl.rotation.y = Math.PI / 2; g.add(gl);
    const sx = s > 0 ? X1 - 0.07 : X0 + 0.07;
    B(g, sx - 0.05, sx + 0.05, 0.02, 0.05, za, zb, T('#2a2236'), { cast: false });                              // soleira
    // letreiro LED âmbar acima da porta e placa de linha
    const led = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.225), Emis(TX.letreiroLedTex('PRÓXIMA: CENTRO'), 0.95)); led.position.set(s * (X1 - 0.12), 2.33, zm); led.rotation.y = -s * Math.PI / 2; g.add(led);
    B(g, s * (X1 - 0.11) - 0.012, s * (X1 - 0.11) + 0.012, 2.2, 2.46, zm - 0.7, zm + 0.7, ferro, { cast: false }); halo(g, s * (X1 - 0.5), 2.33, zm, 1.7, 0.38, '255,170,60');
    const lp = new THREE.PointLight(0xffa828, 0.8, 2.6, 2); lp.position.set(s * (X1 - 0.5), 2.3, zm); g.add(lp);
    for (const z of [za - 0.12, zb + 0.12]) cil(g, 0.02, 0.02, H, inox, s * (X1 - 0.55), H / 2, z, 10);   // barras verticais ao lado do vão da porta
  }

  // ------------------------------------------------------------------ barras de apoio centrais, trilhos de teto e alças
  for (const z of [-3.6, 3.6]) { cil(g, 0.025, 0.025, H, inox, 0, H / 2, z, 12); toro(g, 0.07, 0.012, Math.PI * 2, inox, 0, 0.02, z, [Math.PI / 2, 0, 0], [5, 12]); }
  for (const x of [-0.82, 0.82]) { const bar = cil(g, 0.018, 0.018, Z1 - Z0 - 1.0, inox, x, 2.3, 0, 10); bar.rotation.x = Math.PI / 2;
    for (let z = -6.5; z <= 6.5; z += 2.6) cil(g, 0.012, 0.012, H - 2.3, inoxEsc, x, 2.3 + (H - 2.3) / 2, z, 6, { cast: false });
    for (let z = -6.8; z <= 6.8; z += 0.72) { const a = new THREE.Group(); a.position.set(x, 2.3, z); g.add(a);
      tubo(a, [[0, 0, 0], [0, -0.1, 0.0], [0, -0.17, 0]], 0.009, T('#6a3a48'), 6, false);
      toro(a, 0.06, 0.013, Math.PI * 2, T(Math.round((z + 6.8) / 0.72) % 3 === 0 ? '#a8283c' : '#d8584a'), 0, -0.25, 0, [0, Math.PI / 2, 0], [6, 16]); } }

  // ------------------------------------------------------------------ pontas do vagão: porta de passagem, placas, extintor, mapa da linha, cartazes
  for (const [z, d] of [[Z0, 1], [Z1, -1]]) {
    for (const x of [-0.55, 0.55]) B(g, x - 0.04, x + 0.04, 0, 2.06, z + d * 0.01 - 0.1, z + d * 0.01 + 0.1, T('#6a6478'));
    B(g, -0.59, 0.59, 2.0, 2.1, z - 0.1, z + 0.1, T('#6a6478')); B(g, -0.5, 0.5, 0, 0.9, z - 0.04 + d * 0.0, z + 0.04, cinza);
    { const vz = z - d * 1.4; B(g, -0.62, 0.62, 0, 2.1, vz - 0.05, vz + 0.05, T('#241c38'), { cast: false }); halo(g, 0, 1.3, vz + d * 0.4, 2.4, 0.18, '255,200,150'); }   // vestíbulo escuro além da porta
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.2), Emis(TX.placaTex('PRIORIDADE', { bg: '#2e3a78', size: 40, w: 460, h: 200 }), 0.55)); pl.position.set(0.9, 1.9, z + d * 0.01); pl.rotation.y = d > 0 ? 0 : Math.PI; g.add(pl);
    cil(g, 0.08, 0.08, 0.34, T('#c8382c'), -0.95, 1.0, z + d * 0.12, 12); cil(g, 0.025, 0.025, 0.1, T('#2a2236'), -0.95, 1.2, z + d * 0.12, 8); B(g, -1.1, -0.8, 0.7, 1.35, z + (d > 0 ? 0.0 : -0.02), z + (d > 0 ? 0.02 : 0.0), T('#f6ecdc'), { cast: false });
  }
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.375), new THREE.MeshToonMaterial({ map: TX.mapaLinhaTex(), gradientMap: grad })); m.position.set(X0 + 0.05, 2.28, 0); m.rotation.y = Math.PI / 2; g.add(m); B(g, X0 + 0.02, X0 + 0.05, 2.07, 2.5, -1.6, 1.6, ferro, { cast: false }); }
  for (const [z, txt, bg, s] of [[-6.1, 'CUIDADO COM O VÃO', '#a8283c', -1], [6.1, 'SEGURE FIRME', '#2e3a78', 1], [-1.3, 'LINHA 2', '#d8584a', 1], [1.3, 'SEM PRESSA', '#8a2e48', -1]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.34), Emis(TX.placaTex(txt, { bg, size: 38, w: 540, h: 204 }), 0.35)); p.position.set(s * (X1 - 0.12), 2.2, z); p.rotation.y = -s * Math.PI / 2; g.add(p); }

  // ------------------------------------------------------------------ lá fora: cidade (dia/entardecer) ou túnel iluminado (noite)
  if (L.noite) {
    const negro = T('#3a2e58', { map: concreto }), cabo = T('#5a4a72');
    const tun = scene.userData.tunel = { luzes: [], nervuras: [], z0: -56, z1: 56 };   // Motor Cinema v2 (src/ambiente.js): lâmpadas, halos e nervuras do túnel, para "correr" nas janelas. Só guarda referências: a cena parada é idêntica.
    for (const s of [-1, 1]) { const xw = s * 3.1;
      B(g, xw, xw + s * 0.8, -1.2, 4.5, -60, 60, negro, { tile: 2.5, cast: false });
      for (const y of [0.85, 1.25, 1.65]) { const t = cil(g, 0.05, 0.05, 120, cabo, s * 3.04, y, 0, 8, { cast: false }); t.rotation.x = Math.PI / 2; }
      B(g, s * 3.04 - 0.01, s * 3.04 + 0.01, 1.4, 1.5, -60, 60, T('#c8b8d8'), { cast: false });                              // faixa clara pintada na parede (dá leitura de velocidade)
      for (let z = -56; z < 56; z += 1.5 + R() * 2.6) { const len = 1.4 + R() * 3.4, y = 1.88 + (R() - 0.5) * 0.12;          // lâmpadas viram riscos de velocidade (na faixa visível pela janela)
        const lamp = B(g, s * 3.0 - 0.025, s * 3.0 + 0.025, y, y + 0.09, z, z + len, Basic(L.lampada('#ffe4b0', '#ffe4b0'), { fog: false }), { cast: false, recv: false }); tun.luzes.push({ o: lamp, z0: lamp.position.z }); if (R() < 0.4) { const hl = halo(g, s * 2.95, y, z + len / 2, 1.5, 0.5, '255,190,110'); tun.luzes.push({ o: hl, z0: hl.position.z }); } }
      for (let z = -56; z < 56; z += 7) { const nv = B(g, xw - 0.0, xw + s * 0.06, 0.2, 3.6, z, z + 0.25, T('#4a3e68'), { cast: false }); tun.nervuras.push({ o: nv, z0: nv.position.z }); }      // nervuras do túnel
      B(g, xw, xw + s * 0.02, 0.0, 0.07, -60, 60, Basic('#ff6a4a'), { cast: false, recv: false });                          // luz de sinalização rente ao piso
    }
    B(g, -3.2, 3.2, 3.9, 4.5, -60, 60, negro, { tile: 2.5, cast: false }); B(g, -3.2, 3.2, -1.2, -0.5, -60, 60, T('#1c162c'), { cast: false });
  } else {
    for (const s of [-1, 1]) { const pf = new THREE.Group(); pf.position.set(s * 24, 0, 0); pf.rotation.y = -s * Math.PI / 2; scene.add(pf);
      fila(kit, L, pf, { corNaTextura: true, n: 11, larg: [7, 12], alt: [14, 30], y0: -13, seed: s > 0 ? 7100 : 7200, z: 0, x0: -70, prof: 14, acesas: 0.4, jitterZ: 3 });
      const pf2 = new THREE.Group(); pf2.position.set(s * 62, 0, 0); pf2.rotation.y = -s * Math.PI / 2; scene.add(pf2);
      fila(kit, L, pf2, { corNaTextura: true, n: 9, larg: [9, 15], alt: [24, 40], y0: -24, seed: s > 0 ? 7300 : 7400, z: 0, x0: -78, prof: 14, acesas: 0.3, jitterZ: 8 }); }
    // viaduto: parede baixa do lado de fora, para o olho ter o que cruzar
    for (const s of [-1, 1]) B(g, s * 3.0, s * 3.25, -1.5, 0.55, -60, 60, T('#8a8498', { map: concreto }), { tile: 1.5, cast: false });
  }
  return { luzes };
}
