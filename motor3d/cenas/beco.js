// Cenário "Beco" — corredor de 4,8 m de largura por 30 m de comprimento (paredes de 12 m) com profundidade real para câmera livre.
// Paredes de TIJOLO com textura (umidade, fuligem, argamassa), escada de incêndio, tubulações, ar-condicionado, varal com roupas,
// latões e caixotes, luminárias de parede com luz quente REAL (SpotLight com sombra + halo + feixe), POÇAS REFLEXIVAS no chão
// (reflexo planar de verdade: o Polo, os postes e as paredes aparecem refletidos) e, ao fundo, uma porta de ferro com FRESTA de luz
// vazando para o chão. Convenções: 1 u = 1 m; o beco corre ao longo de -Z; câmera entra por +Z. ZERO verde.
import * as THREE from 'three';
import * as TX from '../src/texturas.js';
import { criarPocas } from './poca.js';

export const meta = {
  nome: 'beco', titulo: 'O beco da porta de luz',
  chao: 0, palco: { x: 0.0, z: 0.0 },
  limites: { x: [-2.0, 2.0], y: [0.08, 7], z: [-20, 7] },
  rng: 666,
  luz: {
    alvo: [0, 2, -6],
    sol: { dia: [-0.3, 0.9, 0.25], entardecer: [0.78, 0.42, 0.3], noite: [-0.3, 0.6, 0.5] },
    sombra: { meia: 16, mapa: 2048, near: 1, far: 60, normalBias: 0.05 },
    sombraNoite: false, lua: true, hemiK: { dia: 0.7, entardecer: 0.55, noite: 0.7 }, solK: { dia: 1.0, entardecer: 1.0, noite: 1.0 },
    fog: { near: 10, far: 70 },
    ambiente: { dia: ['#ffe8d8', 0.32], entardecer: ['#ffc8a8', 0.26], noite: ['#7a70b0', 0.3] },
  },
};

const BX = 2.4, ZF = -26, ZN = 12, HP = 12;

export function construir({ scene, kit, L }) {
  const { grad, R, T, Basic, B, plano, painel, cil, esf, tubo, caixaR, halo, feixe } = kit;
  const g = new THREE.Group(); scene.add(g);
  const luzes = {};
  const tijolo = TX.tijoloBecoTex(), metal = TX.metalTex(), madeira = TX.madeiraTex();
  const ferro = T('#2e2438', { pbr: 'metal' }), ferroC = T('#463a56', { pbr: 'metal' });

  // ------------------------------------------------------------------ piso de paralelepípedo molhado + sarjeta central + bueiro
  plano(g, -BX, BX, ZF, ZN, 0, T('#ffffff', { map: TX.paralelepipedoTex() }), 2.0);
  B(g, -0.14, 0.14, 0.0, 0.006, ZF, ZN, T('#6a5c7a'), { cast: false });                                       // calha central
  for (let i = 0; i < 6; i++) B(g, -0.2 + i * 0.07, -0.16 + i * 0.07, 0.0, 0.012, -4.6, -3.9, T('#1e1a2a'), { cast: false });   // grade do bueiro
  B(g, -0.32, 0.32, 0.0, 0.01, -4.65, -3.85, T('#2a2438'), { cast: false });

  // ------------------------------------------------------------------ paredes de tijolo (espessura real) + fundo + plinto + cornija
  const par = T('#ffffff', { map: tijolo });
  B(g, -BX - 0.8, -BX, 0, HP, ZF, ZN, par, { tile: 2.6 }); B(g, BX, BX + 0.8, 0, HP, ZF, ZN, par, { tile: 2.6 });
  B(g, -BX, BX, 0, HP + 1, ZF - 0.8, ZF, par, { tile: 2.6 });                                                  // parede do fundo (com a porta)
  for (const s of [-1, 1]) { const x0 = s > 0 ? BX - 0.05 : -BX, x1 = s > 0 ? BX : -BX + 0.05;
    B(g, x0 - (s > 0 ? 0 : 0.1), x1 + (s > 0 ? 0.1 : 0), 0, 0.5, ZF, ZN, T('#5a4a5a', { map: TX.concretoTex() }), { tile: 1.2, cast: false });          // plinto de cimento
    B(g, s * BX - (s > 0 ? 0.25 : 0), s * BX + (s > 0 ? 0 : 0.25), HP - 0.5, HP, ZF, ZN, T('#8a5a58'), { cast: false }); }                              // cornija

  // ------------------------------------------------------------------ porta de ferro ao fundo, com fresta de luz vazando
  { const px = 0.0, pw = 1.3, ph = 2.3, zp = ZF + 0.0, luz = L.K;
    B(g, px - pw / 2 - 0.12, px + pw / 2 + 0.12, 0, ph + 0.14, zp - 0.02, zp + 0.1, T('#5a3a44'));             // batente / ombreira
    B(g, px - pw / 2, px + pw / 2, 0.0, ph, zp + 0.04, zp + 0.1, T('#7a2e44', { map: metal }));                // folha da porta
    for (let i = 1; i < 4; i++) B(g, px - pw / 2 + 0.06, px + pw / 2 - 0.06, i * ph / 4 - 0.01, i * ph / 4 + 0.01, zp + 0.1, zp + 0.115, T('#5a1e34'), { cast: false });
    for (const [x, y] of [[-0.45, 0.4], [0.45, 0.4], [-0.45, 1.9], [0.45, 1.9]]) esf(g, 0.03, T('#d8a84a'), px + x, y, zp + 0.12);
    B(g, px + pw / 2 - 0.2, px + pw / 2 - 0.14, 1.0, 1.04, zp + 0.1, zp + 0.22, T('#d8a84a'), { cast: false });   // maçaneta
    // fresta de luz: faixa emissiva em volta da folha (a luz de dentro), o mais forte onde a porta não encosta
    const lm = Basic(L.lampada('#ffe0a0', '#e8c890'), { fog: false }); const g1 = 0.03;
    B(g, px - pw / 2 - g1, px - pw / 2, 0.0, ph, zp + 0.1, zp + 0.108, lm, { cast: false, recv: false }); B(g, px + pw / 2, px + pw / 2 + g1, 0.0, ph, zp + 0.1, zp + 0.108, lm, { cast: false, recv: false });
    B(g, px - pw / 2, px + pw / 2, ph, ph + g1, zp + 0.1, zp + 0.108, lm, { cast: false, recv: false }); B(g, px - pw / 2, px + pw / 2, 0.0, 0.025, zp + 0.1, zp + 0.108, lm, { cast: false, recv: false });
    halo(g, 0, 0.9, zp + 0.5, 4.2, 0.35 + 0.2 * luz, '255,200,120');
    // luz que escapa pela fresta: feixe pelo chão (trapézio aditivo) + ponto de luz + spot rasteiro
    const trap = new THREE.Shape(); trap.moveTo(-0.7, 0); trap.lineTo(0.7, 0); trap.lineTo(2.2, 8); trap.lineTo(-2.2, 8); trap.lineTo(-0.7, 0);
    const gtex = TX.canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,190,110,1)'); gr.addColorStop(0.35, 'rgba(255,170,90,0.4)'); gr.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }, { srgb: true });
    const tg = new THREE.ShapeGeometry(trap); const uv = tg.attributes.uv; const pp = tg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + pp.getX(i) / 4.4, pp.getY(i) / 8);
    tg.rotateX(Math.PI / 2); const man = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ map: gtex, side: THREE.DoubleSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55 + 0.25 * luz, fog: false }));
    man.position.set(px, 0.018, zp + 0.12); man.renderOrder = 2; g.add(man);
    const pl = new THREE.PointLight(0xffb060, 3.2 + 1.5 * luz, 14, 2); pl.position.set(0, 1.0, zp + 1.2); g.add(pl); luzes.porta = pl;
    const spd = new THREE.SpotLight(0xffb060, 8 + 6 * luz, 18, Math.PI / 5, 0.9, 2); spd.position.set(0, 0.7, zp + 0.3); spd.target.position.set(0, 0.0, zp + 7); g.add(spd, spd.target); luzes.portaSpot = spd;
    // lampião sobre a porta
    lampadaParede(0, ph + 0.7, zp + 0.1, 0, false); }

  // ------------------------------------------------------------------ luminárias de parede (luz quente real)
  function lampadaParede(x, y, z, lado, real = true) {
    const p = new THREE.Group(); p.position.set(x, y, z); g.add(p); const sx = lado === 0 ? 1 : -lado;   // lado: -1 parede esquerda, 1 parede direita, 0 parede do fundo
    p.rotation.y = lado === 0 ? 0 : (lado > 0 ? -Math.PI / 2 : Math.PI / 2);
    B(p, -0.06, 0.06, -0.12, 0.12, -0.02, 0.03, ferro); tubo(p, [[0, 0, 0.03], [0, 0.08, 0.3], [0, 0.0, 0.45]], 0.03, ferroC, 12, false);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.26, 0.2, 20, 1, true), new THREE.MeshToonMaterial({ color: '#d8584a', gradientMap: grad, side: THREE.DoubleSide, emissive: new THREE.Color('#ffb060'), emissiveIntensity: 0.3 * L.K })); sh.position.set(0, -0.08, 0.5); sh.castShadow = false; p.add(sh);
    const b = esf(p, 0.05, Basic(L.lampada('#fff0c0', '#d8c8b0')), 0, -0.14, 0.5, 1, 1, 1, [10, 8]); b.castShadow = false;
    halo(p, 0, -0.14, 0.5, 1.6, 0.7 * L.K);
    if (real && L.K > 0.05) {
      const wpos = new THREE.Vector3(); p.updateMatrixWorld(true); wpos.set(0, -0.16, 0.5).applyMatrix4(p.matrixWorld);
      const tgt = new THREE.Vector3(0, -2.6, 1.1).applyMatrix4(p.matrixWorld);
      const sp = new THREE.SpotLight(0xffb060, 16 * L.K, 12, Math.PI / 3.4, 0.7, 2); sp.position.copy(wpos); sp.target.position.copy(tgt); sp.castShadow = luzesComSombra++ < 2;
      if (sp.castShadow) { sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.0006; sp.shadow.normalBias = 0.03; sp.shadow.camera.near = 0.2; sp.shadow.camera.far = 12; sp.shadow.radius = 3; }
      g.add(sp, sp.target); luzes['parede' + luzesComSombra] = sp;
      feixe(g, [wpos.x, wpos.y, wpos.z], [tgt.x, tgt.y, tgt.z], wpos.distanceTo(tgt), 1.5, 0.12 * L.K);
    }
    return p;
  }
  let luzesComSombra = 0;
  lampadaParede(BX, 3.5, -1.4, 1); lampadaParede(-BX, 3.5, -6.5, -1); lampadaParede(BX, 3.5, -11.5, 1); lampadaParede(-BX, 3.5, -16.5, -1); lampadaParede(BX, 3.4, 3.0, 1, false);

  // ------------------------------------------------------------------ escada de incêndio (parede esquerda), com plataformas, degraus e guarda-corpo
  { const e = new THREE.Group(); e.position.set(-BX, 0, 0); g.add(e);
    for (const [y, z0, z1] of [[3.1, -9.5, -6.5], [6.2, -9.5, -6.5], [9.3, -9.5, -6.5]]) {
      B(e, 0, 1.15, y, y + 0.06, z0, z1, ferro); B(e, 1.08, 1.15, y + 0.06, y + 1.0, z0, z1, ferro, { cast: false }); B(e, 0.0, 1.15, y + 0.95, y + 1.0, z0, z0 + 0.05, ferro, { cast: false }); B(e, 0, 1.15, y + 0.95, y + 1.0, z1 - 0.05, z1, ferro, { cast: false });
      for (let z = z0 + 0.12; z < z1; z += 0.2) B(e, 1.0, 1.1, y + 0.06, y + 0.95, z - 0.012, z + 0.012, ferro, { cast: false });
      for (let z = z0; z <= z1; z += 0.5) B(e, 0.01, 1.12, y - 0.06, y, z, z + 0.03, ferroC, { cast: false }); }
    // escada diagonal simples ligando o chão à 1ª plataforma (degraus em fila)
    for (let i = 0; i < 14; i++) B(e, 0.1, 1.0, 0.5 + i * 0.19, 0.55 + i * 0.19, -6.5 + 0.0 + 1.0 + i * 0.2, -6.5 + 1.0 + i * 0.2 + 0.18, ferro); }

  // ------------------------------------------------------------------ janelas gradeadas com venezianas e floreiras (algumas acesas)
  const janela = (lado, z, y, acesa) => {
    const w = new THREE.Group(); w.position.set(lado * BX, y, z); w.rotation.y = lado > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(w);
    B(w, -0.5, 0.5, 0, 1.4, 0, 0.06, T('#e8d0c0'), { cast: false }); B(w, -0.4, 0.4, 0.1, 1.3, 0.06, 0.08, acesa ? Basic(L.lampada('#ffcf86', '#3a3258')) : T('#2b2f5a', { emissive: 0x161a3a }), { cast: false, recv: false });
    for (let i = 0; i < 5; i++) B(w, -0.4 + i * 0.2 - 0.012, -0.4 + i * 0.2 + 0.012, 0.1, 1.3, 0.08, 0.1, ferro, { cast: false }); B(w, -0.4, 0.4, 0.7, 0.72, 0.08, 0.1, ferro, { cast: false });
    B(w, -0.62, -0.42, 0.05, 1.35, 0.0, 0.05, T('#c8504a')); B(w, 0.42, 0.62, 0.05, 1.35, 0.0, 0.05, T('#c8504a')); B(w, -0.55, 0.55, -0.06, 0.0, 0.0, 0.22, T('#e8d0c0'));
    if (acesa && L.K > 0.2) { const pl = new THREE.PointLight(0xffb468, 1.6 * L.K, 5, 2); pl.position.set(0, 0.7, 0.5); w.add(pl); }
  };
  [[-1, -1.5, 2.2, false], [-1, -12.0, 2.0, true], [-1, -16, 6.5, false], [1, -2.5, 6.4, true], [1, -6.0, 2.3, false], [1, -11.5, 2.3, true], [1, -15, 6.6, false], [-1, 0.0, 6.4, true], [-1, 2.8, 2.2, false], [1, 5.5, 2.2, true], [-1, -14.5, 9.8, false], [1, -9.5, 9.4, true]].forEach(a => janela(...a));

  // ------------------------------------------------------------------ tubulações (descidas e horizontais), ar-condicionado, caixa de luz
  const cano = (x, z, y0, y1, r = 0.07, cor = '#8a6a6e') => { cil(g, r, r, y1 - y0, T(cor, { map: metal }), x, (y0 + y1) / 2, z, 10); for (let y = y0 + 0.6; y < y1; y += 1.6) B(g, x - r - 0.02, x + r + 0.02, y, y + 0.05, z - r - 0.02, z + r + 0.02, ferro, { cast: false }); };
  for (const [s, z] of [[-1, -4.9], [1, -7.0], [-1, -10.3], [1, -13.8], [-1, 3.5]]) cano(s * (BX - 0.1), z, 0.2, HP - 0.4);
  { const c = cil(g, 0.06, 0.06, 4.5, T('#9a7a7e', { map: metal }), -BX + 0.1, 8.2, -4.3, 10); c.rotation.x = Math.PI / 2; const c2 = cil(g, 0.05, 0.05, 3.4, T('#8a6a6e', { map: metal }), BX - 0.1, 5.1, -4.3, 10); c2.rotation.x = Math.PI / 2; }
  for (const [s, z, y] of [[1, -4.5, 4.6], [-1, -12, 5.0], [1, -9.8, 8.0]]) { const a = new THREE.Group(); a.position.set(s * BX, y, z); a.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(a);
    caixaR(a, 0.9, 0.5, 0.35, 0.04, T('#e8dccf'), 0, 0, 0.18); cil(a, 0.2, 0.2, 0.04, T('#463a56'), 0, 0, 0.37, 18).rotation.x = Math.PI / 2; for (let k = 0; k < 4; k++) B(a, -0.4, 0.4, -0.2 + k * 0.1, -0.18 + k * 0.1, 0.35, 0.37, T('#8a7a8a'), { cast: false });
    kit.tubo(a, [[0.3, -0.25, 0.1], [0.3, -0.7, 0.02], [0.3, -1.2, 0.02]], 0.025, T('#cfc8dc'), 10, false); }
  B(g, BX - 0.18, BX, 1.2, 2.2, 0.6, 1.4, T('#6a6a78', { map: metal })); B(g, BX - 0.2, BX - 0.18, 1.3, 2.1, 0.7, 1.3, T('#4a4a58'), { cast: false });   // quadro de luz

  // ------------------------------------------------------------------ varal atravessando o beco, com roupas coloridas, e bandeirinhas
  { const y = 5.4, z = -5.2; kit.tubo(g, [[-BX, y + 0.2, z], [-1.2, y - 0.08, z + 0.02], [0.0, y - 0.22, z], [1.2, y - 0.08, z - 0.02], [BX, y + 0.15, z]], 0.008, T('#2a2236'), 20, false);
    const cores = ['#e8785a', '#f0c46a', '#8a2e48', '#f6ecdc', '#2e3a78', '#d8584a'];
    for (let i = 0; i < 6; i++) { const u = (i + 0.7) / 6.8, x = -BX + u * 2 * BX, yy = y + 0.2 - Math.sin(u * Math.PI) * 0.4 - (1 - Math.abs(1 - 2 * u)) * 0.0; const cam = new THREE.Mesh(new THREE.PlaneGeometry(0.34 + (i % 3) * 0.06, 0.5 + (i % 2) * 0.15), new THREE.MeshToonMaterial({ color: cores[i], gradientMap: grad, side: THREE.DoubleSide })); cam.position.set(x, yy - 0.3, z); cam.rotation.set(0, 0.15 * Math.sin(i * 2.3), 0.05 * Math.sin(i * 1.7)); cam.castShadow = true; g.add(cam); }
    const z2 = -11.5, y2 = 6.8; kit.tubo(g, [[-BX, y2 + 0.2, z2], [0, y2 - 0.35, z2], [BX, y2 + 0.2, z2]], 0.008, T('#2a2236'), 16, false);
    for (let i = 0; i < 14; i++) { const u = (i + 0.5) / 14, x = -BX + u * 2 * BX, yy = y2 + 0.2 - Math.sin(u * Math.PI) * 0.55; const f = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 3), T(cores[i % cores.length])); f.position.set(x, yy - 0.12, z2); f.rotation.set(0, 0, Math.PI); g.add(f); } }

  // ------------------------------------------------------------------ latões, caixotes, sacos, caixas de papelão, bicicleta de ferro velha
  const latao = (x, z, cor, tampa = true) => { const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t); const m = T(cor, { map: metal });
    cil(t, 0.34, 0.3, 0.9, m, 0, 0.45, 0, 20); for (const y of [0.18, 0.5, 0.82]) cil(t, 0.355, 0.355, 0.04, T('#2e2438'), 0, y, 0, 20, { cast: false });
    if (tampa) { const tp = cil(t, 0.37, 0.36, 0.05, m, 0, 0.93, 0, 20); tp.rotation.z = 0.0; esf(t, 0.05, ferro, 0, 0.99, 0); } else { cil(t, 0.3, 0.3, 0.02, T('#1e1a28'), 0, 0.9, 0, 20); }
    return t; };
  latao(1.75, -2.6, '#c8584c'); latao(1.55, -3.35, '#4a5a8a'); latao(1.85, -4.1, '#8a4a5a', false); latao(-1.8, -9.9, '#4a5a8a'); latao(-1.7, -10.6, '#c8584c', false);
  for (const [x, y, z, ry] of [[-1.7, 0.0, -2.0, 0.2], [-1.75, 0.0, -2.6, -0.1], [-1.7, 0.3, -2.3, 0.35]]) caixaR(g, 0.55, 0.3, 0.38, 0.02, T('#b87a48', { map: madeira }), x, y + 0.15, z, { rot: [0, ry, 0], seg: 2 });
  for (const [x, z, s] of [[1.7, -6.3, 1], [1.4, -6.7, 0.8], [-1.6, -6.0, 1.1]]) { const sk = esf(g, 0.3 * s, T('#3a3048'), x, 0.24 * s, z, 1, 0.8, 1); esf(g, 0.08 * s, T('#3a3048'), x, 0.5 * s, z); sk.rotation.y = z; }
  for (const [x, z, ry] of [[-1.55, -13.8, 0.4], [-1.7, -13.2, -0.2]]) { caixaR(g, 0.6, 0.45, 0.5, 0.015, T('#c89a68'), x, 0.225, z, { rot: [0, ry, 0], seg: 2 }); }
  // poste de cano com placa de rua e hidrante (profundidade na parede direita)
  cil(g, 0.13, 0.15, 0.55, T('#c8382c'), 1.95, 0.28, 3.6, 12); cil(g, 0.1, 0.1, 0.1, T('#c8382c'), 1.95, 0.6, 3.6, 12); esf(g, 0.1, T('#c8382c'), 1.95, 0.7, 3.6);

  // ------------------------------------------------------------------ poças reflexivas (reflexo planar real) — uma malha só
  criarPocas(scene, { y: 0.014, agua: '#161230', forca: 0.9, lista: [
    { x: 0.15, z: 0.65, w: 2.3, d: 1.5, rot: 0.2, k: 0 }, { x: -0.9, z: -2.4, w: 1.6, d: 1.0, rot: -0.3, k: 1 }, { x: 0.8, z: -5.6, w: 1.9, d: 1.2, rot: 0.4, k: 2 },
    { x: -0.3, z: -9.0, w: 2.2, d: 1.4, rot: 0.1, k: 3 }, { x: 0.6, z: -13.0, w: 2.4, d: 1.5, rot: -0.2, k: 1 }, { x: -0.4, z: -17.0, w: 2.8, d: 1.6, rot: 0.3, k: 0 },
    { x: 0.0, z: -21.0, w: 3.2, d: 1.6, rot: 0.0, k: 2 }, { x: 0.3, z: 4.4, w: 1.8, d: 1.2, rot: -0.4, k: 3 },
  ] });

  // ------------------------------------------------------------------ cobertura do alto: platibandas, caixa d'água, antenas e fios (silhueta contra o céu)
  for (const s of [-1, 1]) { B(g, s * BX - 0.5 * (s > 0 ? 0 : 1) , s * BX + (s > 0 ? 0.5 : 0), HP, HP + 0.35, ZF, ZN, T('#7a4a52'), { cast: false });
    for (let z = -22; z < 8; z += 7.5 + R() * 3) { const hh = 1.0 + R() * 1.6; B(g, s * (BX + 0.2) - 0.35, s * (BX + 0.2) + 0.35, HP, HP + hh, z, z + 0.9, T('#6a4a58', { map: tijolo }), { tile: 1.2, cast: false }); } }
  { const cx = 0.0; cil(g, 0.9, 0.9, 1.3, T('#7a5a62', { map: madeira }), BX + 0.35, HP + 1.3, -10.5, 14, { cast: false }); const antena = new THREE.Group(); antena.position.set(-BX - 0.3, HP, -15); g.add(antena); B(antena, -0.015, 0.015, 0, 3, -0.015, 0.015, ferro, { cast: false }); for (let k = 0; k < 4; k++) B(antena, -0.5 + 0.0, 0.5, 0.8 + k * 0.5, 0.82 + k * 0.5, -0.01, 0.01, ferro, { cast: false }); }
  return { luzes };
}
