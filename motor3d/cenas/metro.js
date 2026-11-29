// Cenário "Metrô" — estação elevada de metrô com 70 m de profundidade: plataforma sob marquise, faixa amarela de segurança EM RELEVO
// (tira + pinos táteis instanciados), colunas estruturais azulejadas, banco, máquina de venda, placas de direção iluminadas, trilhos
// com dormentes e brita, parede de azulejo do lado oposto e, no fundo, a boca do túnel com o FAROL de um trem chegando e luz distante.
// Marquise cobre só a plataforma: o sol (dia/entardecer) entra pelo lado dos trilhos e desenha a borda da sombra; no noite o contraste é
// fluorescente frio-quente x túnel escuro x farol. Convenções: 1 u = 1 m; plataforma ao longo de -Z; trilhos em x > 3,2. ZERO verde.
import * as THREE from 'three';
import * as TX from '../src/texturas.js';
import { fila } from './fundo.js';

export const meta = {
  nome: 'metro', titulo: 'Estação de metrô',
  chao: 0, palco: { x: -0.4, z: 0.0 },
  limites: { x: [-4.4, 2.4], y: [0.08, 4.0], z: [-45, 7] },
  rng: 4242,
  luz: {
    alvo: [0, 0, -20],
    sol: { dia: [0.55, 0.8, 0.3], entardecer: [0.9, 0.3, 0.3], noite: [0.4, 0.6, 0.5] },
    sombra: { meia: 28, mapa: 2048, near: 1, far: 90, normalBias: 0.05, radius: 2 },
    sombraNoite: false, lua: true, hemiK: { dia: 0.7, entardecer: 0.7, noite: 0.9 }, solK: { dia: 1.0, entardecer: 1.0, noite: 1.0 },
    luzMin: 0.9, fog: { near: 34, far: 190 },
    ambiente: { dia: ['#f4ece8', 0.4], entardecer: ['#ffd8c0', 0.36], noite: ['#9a90c8', 0.42] },
  },
};

const ZN = 10, ZF = -62, XB = -5, XE = 3.2, XW = 9.5, YT = -1.1, CAN = 4.2;

export function construir({ scene, kit, L }) {
  const { grad, R, T, Basic, Emis, B, plano, cil, esf, caixaR, halo, feixe } = kit;
  const g = new THREE.Group(); scene.add(g);
  const luzes = {}, K = Math.max(L.K, 0.9);                       // luz fluorescente da estação sempre acesa
  const azulejo = TX.azulejoTex(), concreto = TX.concretoTex(), ferro = T('#2e2438'), aco = T('#9a92a8'), amarelo = '#f0c030';
  const tile = (c) => T(c, { map: azulejo });

  // ------------------------------------------------------------------ plataforma, borda de segurança em relevo, trilhos
  plano(g, XB, XE, ZF, ZN, 0, T('#ffffff', { map: TX.pisoCinzaTex() }), 2.0);
  B(g, XB, XE, -1.2, -0.004, ZF, ZN, T('#8a8498', { map: concreto }), { tile: 1.5, cast: false });                    // corpo da plataforma (face visível pelos trilhos)
  B(g, 2.3, 3.12, 0, 0.022, ZF, ZN, T(amarelo), { cast: false }); B(g, 3.12, XE, 0, 0.03, ZF, ZN, T('#2a2236'), { cast: false });   // tira amarela + meio-fio escuro
  { const dom = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.02, 0.026, 0.026, 8), T('#ffffff'), 6 * 640); dom.receiveShadow = true; dom.castShadow = false;
    const m = new THREE.Matrix4(), c = new THREE.Color(); let k = 0;
    for (let z = ZN - 0.1; z > ZF + 0.1 && k < 6 * 640; z -= 0.1) for (let i = 0; i < 6; i++) { m.makeTranslation(2.42 + i * 0.105, 0.034, z); dom.setMatrixAt(k, m); c.set(amarelo).multiplyScalar(0.9 + R() * 0.14); dom.setColorAt(k++, c); }
    dom.count = k; g.add(dom); }
  // leito dos trilhos (2 vias), brita, dormentes instanciados, trilhos de aço
  plano(g, XE, XW, ZF - 70, ZN, YT, T('#ffffff', { map: TX.britaTex() }), 2.0);
  { const vias = [5.32, 8.38], N = Math.ceil((ZN - ZF + 70) / 0.65), dorm = new THREE.InstancedMesh(new THREE.BoxGeometry(2.5, 0.14, 0.26), T('#6a4a44'), N * 2); dorm.receiveShadow = true; dorm.castShadow = false;
    const m = new THREE.Matrix4(); let k = 0; for (const vx of vias) for (let i = 0; i < N; i++) { m.makeTranslation(vx, YT + 0.07, ZN - i * 0.65); dorm.setMatrixAt(k++, m); } g.add(dorm);
    for (const vx of vias) for (const s of [-1, 1]) { B(g, vx + s * 0.7175 - 0.035, vx + s * 0.7175 + 0.035, YT + 0.14, YT + 0.31, ZF - 70, ZN, aco, { cast: false }); B(g, vx + s * 0.7175 - 0.06, vx + s * 0.7175 + 0.06, YT + 0.14, YT + 0.17, ZF - 70, ZN, ferro, { cast: false }); } }
  // parede oposta (azulejo) + base + pilastras
  B(g, XW, XW + 0.8, YT - 0.1, 6.5, ZF, ZN, tile('#f4ece0'), { tile: 1.2 }); B(g, XW - 0.05, XW + 0.05, YT, 0.2, ZF, ZN, T('#463a56'), { cast: false });
  B(g, XW - 0.05, XW, 1.0, 1.2, ZF, ZN, T('#c8383c'), { cast: false });                                       // friso vermelho
  for (let z = 0; z > ZF; z -= 7) B(g, XW - 0.3, XW, YT, 6.5, z - 0.3, z + 0.3, T('#d8c8b8'));

  // fecha a ponta da estação (atrás da câmera): sem céu aberto colado na tira amarela (borda amarelo x azul vira verde no antialiasing)
  B(g, XB - 0.8, XW + 0.8, YT - 0.1, 6.5, ZN, ZN + 0.8, tile('#f4ece0'), { tile: 1.2 }); B(g, XB, XE, 0, 0.12, ZN - 0.05, ZN, T('#463a56'), { cast: false });
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), Emis(TX.placaTex('SAÍDA', { bg: '#232a58', size: 66, w: 480, h: 120 }), 0.85)); sg.position.set(-1.0, 2.6, ZN - 0.01); sg.rotation.y = Math.PI; g.add(sg); }
  // ------------------------------------------------------------------ parede de fundo da plataforma (azulejo + friso), marquise e vigas
  B(g, XB - 0.8, XB, 0, 5.2, ZF, ZN, tile('#fff6ee'), { tile: 1.2 }); B(g, XB - 0.8, XB + 0.01, 2.4, 5.2, ZF, ZN, T('#d8c8b8', { map: concreto }), { tile: 1.5, cast: false });
  B(g, XB, XB + 0.04, 2.3, 2.42, ZF, ZN, T('#2e3a78'), { cast: false }); B(g, XB, XB + 0.07, 0, 0.12, ZF, ZN, T('#463a56'), { cast: false });
  B(g, XB - 0.8, 2.6, CAN, CAN + 0.22, ZF, ZN, T('#d4ccdc', { map: concreto }), { tile: 2 });                      // laje da marquise
  for (let z = 6; z > ZF; z -= 7) B(g, XB, 2.6, CAN - 0.22, CAN, z - 0.14, z + 0.14, T('#e0d8e8', { map: concreto }), { tile: 1.5 });
  B(g, 2.55, 2.7, CAN - 0.3, CAN + 0.4, ZF, ZN, T('#c8383c'), { cast: false });                                       // calha vermelha na borda
  // colunas estruturais azulejadas
  for (let z = 4; z > ZF + 6; z -= 7) { const c = new THREE.Group(); c.position.set(-2.4, 0, z); g.add(c);
    B(c, -0.28, 0.28, 0, 2.2, -0.28, 0.28, tile('#fff6ee'), { tile: 1.0 }); B(c, -0.3, 0.3, 2.2, 2.28, -0.3, 0.3, T('#2e3a78')); B(c, -0.26, 0.26, 2.28, CAN, -0.26, 0.26, T('#d8c8b8', { map: concreto }), { tile: 1.5 }); B(c, -0.32, 0.32, 0, 0.12, -0.32, 0.32, T('#463a56')); B(c, -0.34, 0.34, CAN - 0.18, CAN, -0.34, 0.34, T('#a8a0b4')); }
  // luminárias fluorescentes (sempre acesas) + pontos de luz
  const fluo = Basic('#fff2dc');
  for (const x of [-3.7, -0.2]) for (let z = 6; z > ZF + 2; z -= 3.5) { B(g, x - 0.7, x + 0.7, CAN - 0.1, CAN - 0.02, z - 0.13, z + 0.13, fluo, { cast: false, recv: false }); B(g, x - 0.76, x + 0.76, CAN - 0.02, CAN, z - 0.17, z + 0.17, T('#6a647a'), { cast: false }); }
  [[-1.8, 3.9, 3], [-1.8, 3.9, -9], [-1.8, 3.9, -22], [-1.8, 3.9, -36]].forEach(([x, y, z], i) => { const p = new THREE.PointLight(0xfff0e0, (i < 2 ? 7 : 5) * K, 14, 2); p.position.set(x, y, z); g.add(p); luzes['fluo' + i] = p; });

  // ------------------------------------------------------------------ placas de direção iluminadas
  const hang = (texW, w, h, x, y, z, rot = 0) => { const s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = rot; g.add(s);
    const m = Emis(texW, 0.9), fl = T('#2e2438'); B(s, -w / 2, w / 2, -h / 2, h / 2, -0.04, 0.04, [fl, fl, fl, fl, m, m], { cast: false });
    for (const dx of [-w / 2 + 0.2, w / 2 - 0.2]) B(s, dx - 0.012, dx + 0.012, h / 2, CAN - y, -0.012, 0.012, ferro, { cast: false }); return s; };
  const dupla = TX.canvasTex(1024, 192, (c, w, h) => { const half = w / 2, face = (x0, bg, txt, seta) => { c.fillStyle = bg; c.fillRect(x0, 0, half, h); c.strokeStyle = '#f0c46a'; c.lineWidth = 8; c.strokeRect(x0 + 10, 10, half - 20, h - 20); c.fillStyle = '#fff6e8'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 70px Fredoka, sans-serif'; c.fillText(txt, x0 + half / 2 + (seta === 'esq' ? 36 : -36), h * 0.42); c.font = '700 34px Fredoka, sans-serif'; c.fillStyle = '#f0c46a'; c.fillText('Linha 2', x0 + half / 2 + (seta === 'esq' ? 36 : -36), h * 0.8);
      const ax = seta === 'esq' ? x0 + 62 : x0 + half - 62, d = seta === 'esq' ? -1 : 1; c.fillStyle = '#f0c46a'; c.beginPath(); c.moveTo(ax + d * 38, h / 2); c.lineTo(ax - d * 6, h / 2 - 44); c.lineTo(ax - d * 6, h / 2 - 16); c.lineTo(ax - d * 40, h / 2 - 16); c.lineTo(ax - d * 40, h / 2 + 16); c.lineTo(ax - d * 6, h / 2 + 16); c.lineTo(ax - d * 6, h / 2 + 44); c.fill(); };
    face(0, '#2e3a78', 'Centro', 'esq'); face(half, '#c8383c', 'Terminal', 'dir'); });
  hang(dupla, 2.6, 0.49, -1.0, 3.35, -8); hang(dupla, 2.6, 0.49, -1.0, 3.35, -29);
  hang(TX.placaTex('PLATAFORMA 1', { bg: '#232a58', size: 62, w: 640, h: 128 }), 1.9, 0.38, -1.0, 3.45, 3.5);
  // placas na parede de fundo: nome da estação + cartazes iluminados
  for (const z of [-4, -17, -31, -45]) { const nm = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.55), Emis(TX.placaTex('CENTRO', { bg: '#2e3a78', sub: 'Linha 2', w: 512, h: 128, size: 62 }), 0.7)); nm.position.set(XB + 0.06, 2.95, z); nm.rotation.y = Math.PI / 2; g.add(nm); }
  const cartaz = (z, cor, txt, sub) => { const s = new THREE.Group(); s.position.set(XB + 0.05, 1.35, z); s.rotation.y = Math.PI / 2; g.add(s); B(s, -0.6, 0.6, -0.9, 0.9, 0, 0.07, T('#2a2236'), { cast: false }); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.7), Emis(TX.placaTex(txt, { bg: cor, sub, w: 330, h: 512, size: 46, borda: '#fff6e8' }), 0.85)); m.position.z = 0.075; s.add(m); };
  cartaz(-12, '#d8584a', 'AVISO', 'Cuidado com o vão'); cartaz(-24, '#e8a03a', 'ACHADOS', 'Fale com a bilheteria'); cartaz(-38, '#8a2e48', 'SEGURANÇA', 'Mantenha-se atrás da faixa');

  // ------------------------------------------------------------------ mobiliário: bancos, máquina de venda, lixeira, extintor
  const banco = (z) => { const b = new THREE.Group(); b.position.set(-4.55, 0, z); g.add(b);
    B(b, -0.22, 0.22, 0.42, 0.47, -1.0, 1.0, T('#d8584a')); B(b, 0.2, 0.25, 0.47, 0.95, -1.0, 1.0, T('#d8584a'));
    for (const dz of [-0.9, 0.9]) { B(b, -0.2, 0.2, 0, 0.42, dz - 0.03, dz + 0.03, aco); B(b, 0.19, 0.23, 0.0, 0.95, dz - 0.03, dz + 0.03, aco); }
    for (const dz of [-0.35, 0.35]) B(b, -0.22, 0.22, 0.47, 0.5, dz - 0.015, dz + 0.015, T('#6a3a3a'), { cast: false }); };
  banco(-3.6); banco(-14.5); banco(-27);
  { const v = new THREE.Group(); v.position.set(-4.5, 0, 2.2); g.add(v); B(v, -0.35, 0.35, 0, 1.85, -0.45, 0.45, T('#c8383c'));
    const lat = TX.canvasTex(256, 384, (c, w, h) => { c.fillStyle = '#1c1220'; c.fillRect(0, 0, w, h); const cols = ['#e8785a', '#f0c46a', '#a83a58', '#2e3a78', '#d8584a', '#f6ecdc', '#e8a03a', '#8a2e48']; for (let r = 0; r < 5; r++) for (let i = 0; i < 5; i++) { c.fillStyle = cols[(r * 3 + i * 5) % cols.length]; c.fillRect(14 + i * 46, 14 + r * 62, 36, 50); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(14 + i * 46, 14 + r * 62, 36, 6); } c.fillStyle = '#fff6e8'; c.font = '700 26px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText('R$ 5', w / 2, h - 18); });
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.35), Emis(lat, 0.8)); fr.position.set(0.352, 1.05, 0); fr.rotation.y = Math.PI / 2; v.add(fr); B(v, 0.34, 0.37, 0.1, 0.34, -0.3, 0.3, T('#2a1a26'), { cast: false }); }
  cil(g, 0.2, 0.17, 0.75, T('#463a56'), -4.6, 0.38, -7.0, 14); cil(g, 0.22, 0.22, 0.05, ferro, -4.6, 0.77, -7.0, 14);
  cil(g, 0.08, 0.08, 0.34, T('#c8382c'), -4.88, 1.3, -9.5, 12); esf(g, 0.08, T('#c8382c'), -4.88, 1.5, -9.5);

  // ------------------------------------------------------------------ o céu e a cidade além da parede oposta
  { const pf = new THREE.Group(); pf.position.set(34, 0, 0); pf.rotation.y = -Math.PI / 2; scene.add(pf);
    fila(kit, L, pf, { corNaTextura: true, n: 11, larg: [7, 12], alt: [14, 32], y0: -1.2, seed: 900, z: 0, x0: -86, prof: 14, acesas: 0.4, jitterZ: 3 }); }

  // ------------------------------------------------------------------ boca do túnel, interior escuro e o trem com FAROL
  const conc = T('#7a7488', { map: concreto }), negro = T('#1a1424');
  B(g, XB - 0.8, 3.6, YT - 0.1, 7, ZF - 1.0, ZF, conc, { tile: 2 }); B(g, 9.3, XW + 0.8, YT - 0.1, 7, ZF - 1.0, ZF, conc, { tile: 2 }); B(g, 3.6, 9.3, 4.7, 7, ZF - 1.0, ZF, conc, { tile: 2 });   // portal com o vão sobre as vias
  B(g, 3.0, 3.6, YT, 7, ZF - 71, ZF - 1.0, negro, { cast: false }); B(g, 9.3, 9.9, YT, 7, ZF - 71, ZF - 1.0, negro, { cast: false }); B(g, 3.6, 9.3, 4.7, 7, ZF - 71, ZF - 1.0, negro, { cast: false }); B(g, 3.0, 9.9, YT, 7, ZF - 72, ZF - 71, negro, { cast: false });
  for (let z = ZF - 8; z > ZF - 66; z -= 8) for (const [x, h] of [[3.6, 3.72], [9.18, 9.3]]) { B(g, x, h, 2.4, 2.65, z, z + 0.3, Basic('#ffb060'), { cast: false, recv: false }); halo(g, (x + h) / 2, 2.5, z + 0.15, 1.8, 0.7, '255,170,90'); }
  { const tr = new THREE.Group(); tr.position.set(5.32, YT + 0.5, ZF - 14); g.add(tr);
    caixaR(tr, 2.8, 3.1, 22, 0.35, T('#d8584a'), 0, 1.5, -11, { seg: 3, cast: false }); B(tr, -1.4, 1.4, 1.0, 1.35, 0.2, 0.3, T('#f6ecdc'), { cast: false });
    B(tr, -1.15, 1.15, 1.6, 2.7, 0.52, 0.58, T('#1c1830'), { cast: false });                                          // para-brisa escuro
    const far = Basic('#fff6d8', { fog: false }); for (const x of [-0.9, 0.9]) { esf(tr, 0.18, far, x, 0.55, 0.45, 1, 1, 0.4); halo(tr, x, 0.55, 0.9, 12, 0.95, '255,244,210'); }
    halo(tr, 0, 1.2, 1.2, 26, 0.5, '255,230,180');
    const sp = new THREE.SpotLight(0xfff0d0, 120, 90, Math.PI / 11, 0.6, 1.2); sp.position.set(0, 0.55, 0.6); sp.target.position.set(0, -0.8, 40); tr.add(sp, sp.target); luzes.farol = sp;
    feixe(tr, [0, 0.55, 0.6], [0, -0.2, 50], 55, 3.6, 0.07, [1.0, 0.92, 0.72]);
    const pl = new THREE.PointLight(0xffe6b0, 6, 25, 2); pl.position.set(0, 1.0, 3); tr.add(pl); }

  return { luzes };
}
