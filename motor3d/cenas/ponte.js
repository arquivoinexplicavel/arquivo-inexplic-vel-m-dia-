// Cenário "Ponte" — ponte urbana em 3D com ~130 m de profundidade para câmera livre: CALÇADA DE PEDRA de 4,8 m (placas desencontradas, borda de granito),
// GUARDA-CORPO metálico (corrimão, travessa, ~900 balaústres instanciados) do lado do rio, meio-fio e PISTA de asfalto com 2 faixas e carros do outro lado,
// PÓRTICOS de aço vermelho a cada 24 m com CABOS de suspensão e pendurais (perspectiva forte), 12 POSTES de luz quente em fila (arminho curvo, luminária, halo; os
// mais próximos com luz real + sombra), treliça sob o tabuleiro e, lá embaixo, o RIO: água translúcida por cima da margem ESPELHADA (reflexo sutil dos prédios e
// do skyline) + POÇAS REFLEXIVAS na calçada (reflexo planar de verdade: o Polo e os postes aparecem no chão molhado). Duas margens com prédios (fundo e atrás da câmera).
// Convenções: 1 u = 1 m; a ponte corre ao longo de -Z (câmera entra por +Z); rio em y = -9; tabuleiro em y = 0; o rio corre ao longo de X. ZERO verde.
import * as THREE from 'three';
import * as TX from '../src/texturas.js';
import { fila } from './fundo.js';
import { criarPocas } from './poca.js';

export const meta = {
  nome: 'ponte', titulo: 'A ponte',
  chao: 0, palco: { x: 0.1, z: 0.0 },
  limites: { x: [-2.2, 2.3], y: [0.08, 6.0], z: [-42, 6] },
  rng: 9292,
  luz: {
    alvo: [0, 1, -10],
    sol: { dia: [-0.35, 0.8, 0.45], entardecer: [0.85, 0.26, 0.14], noite: [-0.3, 0.55, 0.5] },
    sombra: { meia: 15, mapa: 2048, near: 1, far: 70, normalBias: 0.05, radius: 2 },
    sombraNoite: true, lua: true, hemiK: { dia: 0.75, entardecer: 0.72, noite: 0.85 }, solK: { dia: 1.0, entardecer: 1.0, noite: 1.1 },
    fog: { near: 22, far: 210 },
  },
};

const XL = -10.6, XR = 2.7, ZN = 14, ZF = -132, RIO0 = -104, RIO1 = 12, YA = -9, SB = -2.3;     // tabuleiro x XL..XR; rio entre z RIO0 e RIO1

export function construir({ scene, kit, L }) {
  const { grad, R, T, Basic, B, plano, cil, esf, toro, tubo, caixaR, halo, feixe } = kit;
  const g = new THREE.Group(); scene.add(g);
  const luzes = {}, K = L.K;
  const concreto = TX.concretoTex(), ferro = T('#2e2438'), aco = T('#4a3e5c'), vermelho = T('#b8403a'), pedra = TX.calcadaPonteTex();
  const cA = L.noite ? '#202858' : L.entardecer ? '#8a5a98' : '#4a6cb8';

  // ------------------------------------------------------------------ tabuleiro: calçada de pedra, meio-fio, pista com faixas, barreira
  plano(g, SB, XR, ZF, ZN, 0, T('#ffffff', { map: pedra }), 2.0);
  B(g, SB - 0.14, SB, 0, 0.14, ZF, ZN, T('#c8bcc8', { map: concreto }), { tile: 1.5, cast: false });                                 // meio-fio
  B(g, XR - 0.28, XR, 0.0, 0.03, ZF, ZN, T('#a898a8', { map: concreto }), { tile: 1.5, cast: false });                                // faixa de granito junto ao guarda-corpo
  for (let z = ZN - 2; z > ZF; z -= 4) B(g, SB + 0.04, XR - 0.28, 0.0, 0.006, z - 0.02, z, T('#5a4c6a'), { cast: false });             // juntas de dilatação
  plano(g, XL, SB - 0.14, ZF, ZN, 0.0, T('#7e7a96', { map: TX.asfaltoTex() }), 3.0);
  { const n = Math.floor((ZN - ZF) / 4.5), dash = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.01, 2.2), T('#f2e4d0'), n); const m = new THREE.Matrix4(); for (let i = 0; i < n; i++) { m.makeTranslation((XL + SB) / 2 - 0.14, 0.006, ZN - 1 - i * 4.5); dash.setMatrixAt(i, m); } dash.receiveShadow = true; g.add(dash);
    B(g, SB - 0.4, SB - 0.34, 0.0, 0.01, ZF, ZN, T('#f2e4d0'), { cast: false }); }
  B(g, XL - 0.4, XL, 0, 0.9, ZF, ZN, T('#b8a8b8', { map: concreto }), { tile: 1.2 }); B(g, XL - 0.45, XL + 0.05, 0.9, 1.0, ZF, ZN, ferro);       // barreira de concreto do lado esquerdo
  B(g, XL - 0.4, XR + 0.4, -0.9, 0, RIO0, RIO1, T('#8a7c96', { map: concreto }), { tile: 2, cast: false });                              // viga sob o tabuleiro (só sobre o rio)
  // treliça lateral sob o guarda-corpo (vista olhando para baixo): banzos + diagonais
  for (const [x0, x1] of [[XR, XR + 0.4], [XL - 0.4, XL]]) { B(g, x0, x1, -2.2, -2.0, RIO0, RIO1, aco, { cast: false }); B(g, x0, x1, -0.9, -0.8, RIO0, RIO1, aco, { cast: false });
    for (let z = RIO1; z - 4 >= RIO0; z -= 4) { const i = Math.round((RIO1 - z) / 4), z1 = z - 4, ya = i % 2 ? -2.1 : -0.85, yb = i % 2 ? -0.85 : -2.1, l = Math.hypot(4, yb - ya);
      const d = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 - 0.2, 0.07, l), aco); d.position.set((x0 + x1) / 2, (ya + yb) / 2, (z + z1) / 2); d.rotation.x = -Math.atan2(yb - ya, z1 - z); g.add(d); } }

  // ------------------------------------------------------------------ guarda-corpo metálico (lado do rio): corrimão, travessa, poste a cada 2,4 m, balaústres instanciados
  { const x = XR - 0.1;
    B(g, x - 0.05, x + 0.05, 1.08, 1.16, ZF, ZN, aco); B(g, x - 0.03, x + 0.03, 0.5, 0.55, ZF, ZN, aco, { cast: false }); B(g, x - 0.04, x + 0.04, 0.0, 0.14, ZF, ZN, T('#6a5c7a', { map: concreto }), { cast: false });
    for (let z = ZN - 1; z > ZF; z -= 2.4) { B(g, x - 0.07, x + 0.07, 0.0, 1.12, z - 0.07, z + 0.07, vermelho); esf(g, 0.075, vermelho, x, 1.2, z, 1, 1, 1, [10, 8]); }
    const N = Math.floor((ZN - ZF) / 0.14), bal = new THREE.InstancedMesh(new THREE.BoxGeometry(0.022, 0.9, 0.022), aco, N); bal.castShadow = true; bal.receiveShadow = true; const m = new THREE.Matrix4();
    for (let i = 0; i < N; i++) { m.makeTranslation(x, 0.58, ZN - i * 0.14); bal.setMatrixAt(i, m); } g.add(bal); }

  // ------------------------------------------------------------------ pórticos de aço vermelho + cabos de suspensão com pendurais
  const PORT = [-6, -30, -54, -78], PH = 9.6, XC = [XR + 0.2, XL - 0.3];
  const brace = (x, y0, y1, z, dx) => { const l = Math.hypot(dx, y1 - y0), b = B(g, -0.07, 0.07, -l / 2, l / 2, z - 0.07, z + 0.07, vermelho, {}); b.position.set(x + dx / 2, (y0 + y1) / 2, z); b.rotation.z = Math.atan2(dx, y1 - y0) * -1; };
  for (const z of PORT) { for (const x of XC) { B(g, x - 0.22, x + 0.22, 0, PH, z - 0.22, z + 0.22, vermelho); B(g, x - 0.3, x + 0.3, 0, 0.3, z - 0.3, z + 0.3, T('#7a2e34')); }
    B(g, XC[1] - 0.3, XC[0] + 0.3, PH - 0.35, PH, z - 0.26, z + 0.26, vermelho); B(g, XC[1], XC[0], PH - 1.9, PH - 1.75, z - 0.12, z + 0.12, vermelho);
    brace(XC[0], PH - 1.75, PH - 0.35, z, -1.6); brace(XC[1], PH - 1.75, PH - 0.35, z, 1.6);
    for (const x of XC) { esf(g, 0.3, vermelho, x, PH + 0.12, z, 1, 1, 1, [12, 8]); } }
  const cabo = (x, za, zb) => { const zm = (za + zb) / 2, h = Math.abs(zb - za) / 2, y = (z) => 1.9 + (PH - 1.9) * Math.pow((z - zm) / h, 2), pts = [];
    for (let z = za; z >= zb - 1e-6; z -= 1.5) pts.push([x, y(z), z]); tubo(g, pts, 0.04, ferro, pts.length * 2, false);
    for (let z = za - 2.4; z > zb + 1.2; z -= 2.4) cil(g, 0.012, 0.012, y(z) - 1.15, aco, x, 1.15 + (y(z) - 1.15) / 2, z, 5, { cast: false }); };
  for (const x of XC) for (let i = 0; i < PORT.length - 1; i++) cabo(x, PORT[i], PORT[i + 1]);
  for (const x of XC) { tubo(g, [[x, PH, PORT[0]], [x, 5.2, PORT[0] + 9], [x, 1.2, ZN - 0.5]], 0.04, ferro, 20, false); tubo(g, [[x, PH, PORT[3]], [x, 5.2, PORT[3] - 9], [x, 1.2, PORT[3] - 22]], 0.04, ferro, 20, false); }

  // ------------------------------------------------------------------ postes de luz quente em fila (arminho curvo sobre a calçada); 4 com luz real, o resto emissivo + halo
  const lampadas = []; let reais = 0;
  const poste = (z, lado) => { const xp = lado > 0 ? XR - 0.4 : SB - 0.1, xl = lado > 0 ? 0.9 : -4.0, h = 5.4;
    cil(g, 0.07, 0.1, h, ferro, xp, h / 2, z, 10); cil(g, 0.13, 0.13, 0.5, T('#3e3250'), xp, 0.25, z, 10); toro(g, 0.07, 0.012, Math.PI * 2, ferro, xp, 0.5, z, [Math.PI / 2, 0, 0], [5, 12]);
    tubo(g, [[xp, h - 0.1, z], [xp + (xl - xp) * 0.12, h + 0.45, z], [xp + (xl - xp) * 0.65, h + 0.55, z], [xl, h + 0.15, z]], 0.035, ferro, 20, false);
    const cab = cil(g, 0.26, 0.15, 0.2, T('#4a3e5c'), xl, h + 0.1, z, 12, { cast: false }); const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), Basic(L.lampada('#ffe0a8', '#b8a898'), { fog: false })); bulbo.position.set(xl, h - 0.08, z); g.add(bulbo);
    halo(g, xl, h - 0.08, z, 3.6, 0.5 * K, '255,196,120'); lampadas.push([xl, h - 0.08, z]);
    if (K > 0.05 && lado > 0 && reais < 4) { reais++; const pl = new THREE.PointLight(0xffb868, 9 * K, 17, 2); pl.position.set(xl, h - 0.4, z); g.add(pl); luzes['poste' + reais] = pl;
      if (reais === 1) { const sp = new THREE.SpotLight(0xffb468, 36 * K, 20, Math.PI / 4.5, 0.85, 1.6); sp.position.set(xl, h - 0.2, z); sp.target.position.set(0.3, 0, z + 0.4); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.camera.near = 0.5; sp.shadow.camera.far = 20; sp.shadow.bias = -0.0008; sp.shadow.radius = 3; g.add(sp, sp.target); luzes.spot = sp; } } };
  for (let z = -1.5, i = 0; z > -118; z -= 9.5, i++) { poste(z, 1); if (i % 2 === 0) poste(z - 4.5, -1); }
  if (K > 0.05) feixe(g, [0.9, 5.3, -1.5], [0.4, 0, -1.2], 5.4, 1.6, 0.09 * K, [1.0, 0.7, 0.4]);

  // ------------------------------------------------------------------ carros na pista (corpo, cabine, rodas, faróis/lanternas)
  const carro = (x, z, cor, rot = 0) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = rot; g.add(c);
    caixaR(c, 1.8, 0.62, 4.3, 0.22, T(cor), 0, 0.62, 0, { seg: 3 }); caixaR(c, 1.58, 0.5, 2.2, 0.2, T(cor), 0, 1.1, 0.1, { seg: 3 });
    B(c, -0.79, 0.79, 0.95, 1.3, -0.82, -0.8, T('#2a2440'), { cast: false }); B(c, -0.79, 0.79, 0.95, 1.3, 1.0, 1.02, T('#2a2440'), { cast: false });
    for (const [wx, wz] of [[-0.88, -1.4], [0.88, -1.4], [-0.88, 1.4], [0.88, 1.4]]) { const w = cil(c, 0.34, 0.34, 0.24, T('#1e1828'), wx, 0.34, wz, 14); w.rotation.z = Math.PI / 2; }
    for (const s of [-1, 1]) { B(c, s * 0.62 - 0.17, s * 0.62 + 0.17, 0.62, 0.74, 2.14, 2.2, Basic(L.lampada('#fff0d0', '#d8d0c8'), { fog: false }), { cast: false, recv: false }); B(c, s * 0.62 - 0.15, s * 0.62 + 0.15, 0.7, 0.8, -2.2, -2.14, Basic(L.noite ? '#ff3a2a' : '#c8383c', { fog: false }), { cast: false, recv: false });
      if (L.K > 0.3) { halo(c, s * 0.62, 0.7, 2.4, 1.6, 0.4, '255,236,190'); halo(c, s * 0.62, 0.75, -2.4, 1.1, 0.35, '255,70,50'); } } return c; };
  carro(-4.4, -3.5, '#d8584a', 0); carro(-8.5, -17, '#3a5ab0', 0); carro(-4.4, -38, '#f0dcc4', 0); carro(-8.5, -62, '#a83a58', 0);

  // ------------------------------------------------------------------ margens (prédios, cais de pedra, terra) construídas uma vez e CLONADAS espelhadas sob a água
  const margens = new THREE.Group();
  { const cais = T('#8a7c96', { map: concreto }), terra = T('#b8a8a0', { map: concreto });
    B(margens, -320, 320, YA - 0.1, 0.0, RIO0 - 1, RIO0, cais, { tile: 3, cast: false }); B(margens, -320, 320, YA - 0.1, 0.0, RIO1, RIO1 + 1, cais, { tile: 3, cast: false });
    plano(margens, -320, 320, ZF - 90, RIO0, -0.04, terra, 4.0); plano(margens, -320, 320, RIO1, 80, -0.04, terra, 4.0);
    const rows = [[-0.04, -138, 0, { n: 15, larg: [8, 14], alt: [18, 46], x0: -110, seed: 9400, prof: 16, acesas: 0.42 }], [-0.04, -196, 0, { n: 12, larg: [12, 20], alt: [40, 90], x0: -130, seed: 9500, prof: 22, acesas: 0.3, jitterZ: 14 }],
      [-0.04, 34, Math.PI, { n: 15, larg: [8, 14], alt: [20, 50], x0: -110, seed: 9600, prof: 16, acesas: 0.42 }], [-0.04, 90, Math.PI, { n: 12, larg: [12, 20], alt: [40, 90], x0: -130, seed: 9700, prof: 22, acesas: 0.3, jitterZ: 14 }]];
    for (const [y0, z, rot, o] of rows) { const gr = new THREE.Group(); gr.rotation.y = rot; margens.add(gr); fila(kit, L, gr, Object.assign({ corNaTextura: true, y0, z: rot ? -z : z }, o)); }
    // postes e árvores da margem de longe (silhuetas para o olho cruzar)
    for (let x = -60; x < 60; x += 13) { const a = new THREE.Group(); a.position.set(x + R() * 3, -0.04, RIO0 - 6); margens.add(a); cil(a, 0.12, 0.16, 7, T('#3a3050'), 0, 3.5, 0, 6, { cast: false }); halo(a, 0, 7.1, 0, 4, 0.55 * K, '255,196,120'); const l = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), Basic(L.lampada('#ffe0a8', '#b8a898'), { fog: false })); l.position.y = 7; a.add(l); } }
  scene.add(margens);
  const espelho = margens.clone(true); espelho.scale.y = -1; espelho.position.y = 2 * YA; espelho.name = 'margem_espelhada'; scene.add(espelho);                  // espelho em y = YA
  // rio: plano translúcido por cima da margem espelhada
  { const tex = TX.aguaTex(cA); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(70, 30);
    const rio = new THREE.Mesh(new THREE.PlaneGeometry(640, RIO1 - RIO0), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: L.noite ? 0.8 : 0.74, depthWrite: false })); rio.rotation.x = -Math.PI / 2; rio.position.set(0, YA, (RIO0 + RIO1) / 2); rio.renderOrder = 1; scene.add(rio);
    // pilares da ponte afundados na água (vistos olhando por cima do guarda-corpo)
    for (const z of [-36, -72]) for (const x of [-9.6, 1.8]) { B(g, x - 0.8, x + 0.8, YA - 1, -0.9, z - 1.2, z + 1.2, T('#8a7c96', { map: concreto }), { tile: 2, cast: false }); B(g, x - 1.0, x + 1.0, -2.4, -0.9, z - 1.4, z + 1.4, T('#9a8ca6', { map: concreto }), { tile: 2, cast: false }); } }

  // ------------------------------------------------------------------ poças reflexivas na calçada (o Polo, os postes e os pórticos aparecem refletidos)
  criarPocas(scene, { y: 0.016, agua: L.noite ? '#161230' : '#40508a', forca: 0.9, lista: [
    { x: 0.4, z: 0.9, w: 2.2, d: 1.4, rot: 0.2, k: 0 }, { x: -0.9, z: -2.8, w: 1.7, d: 1.0, rot: -0.3, k: 1 }, { x: 1.2, z: -5.4, w: 1.9, d: 1.2, rot: 0.4, k: 2 }, { x: -0.6, z: -9.0, w: 2.2, d: 1.3, rot: 0.1, k: 3 },
    { x: 0.8, z: -13.0, w: 2.2, d: 1.3, rot: -0.2, k: 1 }, { x: -0.3, z: -17.6, w: 2.6, d: 1.5, rot: 0.3, k: 0 }, { x: 1.0, z: -22.0, w: 2.6, d: 1.4, rot: 0.0, k: 2 }, { x: -0.5, z: -27.0, w: 2.8, d: 1.5, rot: 0.2, k: 3 }, { x: 0.3, z: 4.4, w: 1.7, d: 1.1, rot: -0.4, k: 3 },
  ] });
  // banco de pedra e lixeira na calçada
  { const b = new THREE.Group(); b.position.set(1.7, 0, 3.2); g.add(b); B(b, -0.25, 0.25, 0.4, 0.46, -0.9, 0.9, T('#c8a898', { map: concreto })); for (const z of [-0.7, 0.7]) B(b, -0.22, 0.22, 0.0, 0.4, z - 0.07, z + 0.07, T('#a88a8a', { map: concreto })); B(b, 0.2, 0.25, 0.46, 0.9, -0.9, 0.9, T('#a8283c')); }
  cil(g, 0.2, 0.17, 0.75, T('#463a56'), 2.15, 0.38, -3.2, 14); cil(g, 0.22, 0.22, 0.05, ferro, 2.15, 0.77, -3.2, 14);
  return { luzes };
}
