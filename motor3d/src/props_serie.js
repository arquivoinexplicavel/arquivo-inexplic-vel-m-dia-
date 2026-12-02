// Adereços da série "O Aluguel do Seu Agenor" (Ep. 1): ficam FORA de cenas/*.js (biblioteca aprovada) e só aparecem no shot que os liga em `shot.props`.
//   quarto  : { aviso:true, porta:0..1|{de,para}, corredor:true, cadeado:{ balanco }, notas:{...} }
//   cozinha : { geladeira:0..1|{de,para}, cafe:true }
//   metro   : { mesaVenda:{ x, z, rot } }
//   qualquer: { notas:{ valores:[10,5,2], lado:1, leque:0.35, carteira:true, glow }, copo:{ lado, x, y } }
// Tudo é função pura do tempo do shot (render determinístico). ZERO verde: papel vermelho, notas coral/roxo/azul/laranja, latão, aço, creme.
import * as THREE from 'three';
import { maoPos } from './personagens.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = u => u * u * (3 - 2 * u);
const lerp = (a, b, k) => a + (b - a) * k;
const _v = new THREE.Vector3();

// ponto local do card (metros, origem no pé) → mundo
function naMao(card, xy, dz = 0.07) { card.group.updateMatrixWorld(true); return card.pivot.localToWorld(_v.set(xy[0], xy[1], dz)).clone(); }

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ------------------------------------------------------------------------------------------------ nota de real (canvas, sem contorno preto)
const NOTAS = { 2: ['#7fa8e6', '#4f78b8', '#2a4a86'], 5: ['#b49cdc', '#8a6ab8', '#5a3a8a'], 10: ['#eb9480', '#c46a56', '#7a2e22'], 20: ['#f2c060', '#c8923a', '#7a5214'], 50: ['#dba462', '#b27a3c', '#6a3e16'], 100: ['#8eb4e0', '#5f86b8', '#2c4a78'] };
export function texNota(v, glow = 0) {
  const [c0, c1, c2] = NOTAS[v];
  return canvasTex(512, 244, (g, w, h) => {
    g.fillStyle = c0; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 22); g.fill();
    g.lineWidth = 8; g.strokeStyle = c1; g.stroke();
    g.lineWidth = 4; g.strokeStyle = c1; g.beginPath(); g.roundRect(24, 24, w - 48, h - 48, 14); g.stroke();
    g.fillStyle = c1; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(w * 0.34, h * 0.52, 70, 80, 0, 0, 7); g.fill(); g.globalAlpha = 1;
    g.fillStyle = c0; g.beginPath(); g.arc(w * 0.34, h * 0.42, 30, 0, 7); g.fill(); g.beginPath(); g.ellipse(w * 0.34, h * 0.74, 48, 28, 0, 0, 7); g.fill();
    g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.font = '700 118px Fredoka'; g.fillStyle = c2; g.fillText(String(v), w - 40, 120);
    g.font = '700 54px Fredoka'; g.fillText('R$', w - 40, h - 40);
    g.font = '700 40px Fredoka'; g.textAlign = 'left'; g.fillText(String(v), 40, 66);
    if (glow > 0) { g.globalAlpha = 0.22 * glow; g.fillStyle = '#fff6c8'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
  });
}

export function criarPropsSerie(cena, kit, S) {
  const { T, Basic, B, cil, esf, toro, caixaR, halo, tubo } = kit, P = {};
  const add = (o) => { o.visible = false; S.add(o); return o; };

  // ---------------------------------------------------------------------------------------------- notas em leque (3D, na mão do Polo) + carteira
  function leque(valores) {
    const g = new THREE.Group(), n = valores.length; g.userData.notas = [];
    valores.forEach((v, i) => {
      const piv = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.143), new THREE.MeshBasicMaterial({ map: texNota(v), side: THREE.DoubleSide, transparent: true, fog: false }));
      m.position.set(0, 0.075, 0); piv.add(m); g.add(piv); g.userData.notas.push({ piv, i, n, mat: m.material, v });
    });
    return g;
  }
  P.notas17 = add(leque([10, 5, 2])); P.notas65 = add(leque([50, 10, 5]));
  { const w = new THREE.Group();                                                  // carteira marrom aberta, atrás das notas
    caixaR(w, 0.27, 0.19, 0.012, 0.01, T('#7a4a2a'), 0, 0.02, -0.02, { cast: false, seg: 3 }); caixaR(w, 0.25, 0.1, 0.012, 0.01, T('#8e5a34'), 0, -0.03, 0.0, { cast: false, seg: 3 });
    B(w, -0.115, 0.115, -0.045, -0.04, 0.005, 0.009, T('#c89a62'), { cast: false });
    P.carteira = add(w); }

  // ---------------------------------------------------------------------------------------------- copo descartável com café (3D) na mão do Polo
  { const c = new THREE.Group();
    cil(c, 0.05, 0.036, 0.1, T('#f6ecdc'), 0, 0.05, 0, 18, { cast: false }); cil(c, 0.0505, 0.0455, 0.035, T('#d8584a'), 0, 0.058, 0, 18, { cast: false });
    cil(c, 0.054, 0.054, 0.012, T('#f2e6d4'), 0, 0.106, 0, 18, { cast: false }); cil(c, 0.046, 0.046, 0.006, T('#3a2014'), 0, 0.103, 0, 18, { cast: false });
    for (let i = 0; i < 3; i++) { const s = esf(c, 0.02 + i * 0.006, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.0, fog: false, depthWrite: false }), 0, 0.14 + i * 0.05, 0); s.castShadow = false; c.userData['vapor' + i] = s; }
    P.copo = add(c); }

  // ---------------------------------------------------------------------------------------------- cadeado novo + molho de chaves (3D; pendurado na mão do Seu Agenor)
  { const c = new THREE.Group(), pend = new THREE.Group(); c.add(pend); pend.position.y = -0.02;
    const aco = T('#b4bccb'), acoE = T('#8a93a4'), lat = T('#dcae4e');
    toro(pend, 0.03, 0.007, Math.PI * 2, lat, 0, -0.03, 0, [0, 0, 0], [8, 22]);                                      // argola de latão no dedo
    tubo(pend, [[0, -0.05, 0], [0.003, -0.095, 0], [0, -0.16, 0]], 0.0085, acoE, 6, false);                          // corrente curta
    toro(pend, 0.036, 0.0095, Math.PI, aco, 0, -0.205, 0, [0, 0, 0], [8, 20]);                                       // haste (grilhão) em arco sobre o corpo
    caixaR(pend, 0.105, 0.088, 0.042, 0.012, aco, 0, -0.245, 0, { cast: false, seg: 3 });                          // corpo
    caixaR(pend, 0.1, 0.012, 0.044, 0.004, acoE, 0, -0.2, 0, { cast: false, seg: 2 }); caixaR(pend, 0.1, 0.012, 0.044, 0.004, acoE, 0, -0.29, 0, { cast: false, seg: 2 });
    cil(pend, 0.012, 0.012, 0.006, T('#2a2430'), 0, -0.245, 0.022, 14, { cast: false }).rotation.x = Math.PI / 2; B(pend, -0.004, 0.004, -0.275, -0.245, 0.0205, 0.0245, T('#2a2430'), { cast: false });   // buraco da chave
    esf(pend, 0.008, T('#e8e8f0'), -0.035, -0.222, 0.023, 1, 1, 0.4, [8, 6]);                                       // brilho do "novo"
    const ring = new THREE.Group(); ring.position.set(0.075, -0.115, 0.0); pend.add(ring);                           // molho de chaves
    toro(ring, 0.026, 0.005, Math.PI * 2, lat, 0, 0, 0, [0, 0, 0], [8, 20]);
    [[-0.35, '#dcae4e'], [0.1, '#b4bccb'], [0.5, '#dcae4e']].forEach(([a, cor]) => { const k = new THREE.Group(); k.rotation.z = a; ring.add(k);
      cil(k, 0.018, 0.018, 0.006, T(cor), 0, -0.05, 0, 16, { cast: false }).rotation.x = Math.PI / 2; B(k, -0.006, 0.006, -0.14, -0.06, -0.003, 0.003, T(cor), { cast: false }); B(k, 0.006, 0.02, -0.14, -0.118, -0.003, 0.003, T(cor), { cast: false }); B(k, 0.006, 0.016, -0.108, -0.092, -0.003, 0.003, T(cor), { cast: false }); });
    c.userData.pend = pend; c.scale.setScalar(1.9); P.cadeado = add(c); }

  // ---------------------------------------------------------------------------------------------- quarto: aviso de despejo, corredor atrás da porta
  const porta = S.userData.porta || null;
  if (cena.nome === 'quarto') {
    const av = new THREE.Group();
    const papel = canvasTex(512, 704, (g, w, h) => {
      g.fillStyle = '#e8402f'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#f4553f'; g.fillRect(0, 0, w, 14); g.fillStyle = '#b8281f'; g.fillRect(0, h - 14, w, 14);
      g.strokeStyle = '#fbe3d8'; g.lineWidth = 8; g.strokeRect(24, 24, w - 48, h - 48);
      g.textAlign = 'center'; g.fillStyle = '#fff4e8';
      g.font = '700 118px Fredoka'; g.fillText('AVISO', w / 2, 170); g.font = '700 84px Fredoka'; g.fillText('DE', w / 2, 262); g.font = '700 122px Fredoka'; g.fillText('DESPEJO', w / 2, 392);
      g.fillStyle = '#7a1410'; g.fillRect(60, 430, w - 120, 6);
      g.fillStyle = '#fff4e8'; g.font = '700 62px Fredoka'; g.fillText('PRAZO: 4 DIAS', w / 2, 516); g.font = '700 70px Fredoka'; g.fillText('R$ 600', w / 2, 604);
      g.fillStyle = '#fbe3d8'; g.globalAlpha = 0.5; for (const y of [640, 658, 676]) g.fillRect(90, y, w - 180, 6);
    });
    const folha = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.852), new THREE.MeshToonMaterial({ map: papel, gradientMap: kit.grad, side: THREE.DoubleSide, emissive: new THREE.Color('#ff3a28'), emissiveMap: papel, emissiveIntensity: 0.32 }));
    folha.rotation.z = 0.035; av.add(folha);
    for (const [x, y, r] of [[-0.3, 0.41, 0.5], [0.3, 0.41, -0.5], [-0.3, -0.41, -0.4], [0.3, -0.41, 0.4]]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.04), new THREE.MeshBasicMaterial({ color: '#efe2c8', transparent: true, opacity: 0.88, fog: false })); t.position.set(x, y, 0.004); t.rotation.z = r; av.add(t); }
    av.rotation.y = Math.PI / 2; av.position.set(-2.5 + 0.126, 1.42, 1.825);                                         // na face de dentro da porta (x = X0 + 0,126), centro do vão em z
    if (porta) { porta.grupo.add(av); P.avisoGrupo = av; } else add(av);
    // corredor atrás da porta (fora do quarto): piso, teto, fundo e laterais; luz de corredor quente-neutra para o Seu Agenor
    const co = new THREE.Group(), pr = T('#d9c8b8'), pe = T('#a8988c'), pt = T('#efe4d6');
    B(co, -8.0, -2.55, -0.06, 0.0, 0.2, 4.4, T('#8a6a5a'), { cast: false }); B(co, -8.0, -2.55, 2.7, 2.76, 0.2, 4.4, pt, { cast: false });
    B(co, -8.06, -8.0, 0, 2.76, 0.2, 4.4, pr, { cast: false }); B(co, -8.0, -2.55, 0, 2.76, 0.14, 0.2, pr, { cast: false }); B(co, -8.0, -2.55, 0, 2.76, 4.4, 4.46, pr, { cast: false });
    B(co, -8.0, -2.55, 0, 0.12, 0.2, 0.24, pe, { cast: false });
    const lc = new THREE.PointLight(0xffe2bc, 0, 12, 1.5); lc.position.set(-4.0, 2.3, 1.85); co.add(lc); co.userData.luz = lc;
    const lp = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.22), Basic('#fff1d8', { fog: false })); lp.position.set(-4.0, 2.72, 1.85); co.add(lp);
    P.corredor = add(co);
  }

  // ---------------------------------------------------------------------------------------------- cozinha: geladeira aberta (interior + itens) e kit do café
  const gel = S.userData.geladeira || null;
  if (cena.nome === 'cozinha' && gel) {
    const oco = new THREE.Group(), br = T('#f2eef4'), inn = T('#8ea3c0'), prat = T('#bccbe0');
    B(oco, -0.42, 0.42, 1.25, 1.9, -0.36, 0.36, br); B(oco, -0.43, 0.43, 0, 0.05, -0.37, 0.37, T('#6a6470'), { cast: false });
    B(oco, -0.42, 0.42, 0.05, 0.12, -0.36, 0.36, inn); B(oco, -0.42, 0.42, 0.12, 1.25, -0.36, -0.29, inn); B(oco, -0.42, -0.365, 0.12, 1.25, -0.36, 0.36, br); B(oco, 0.365, 0.42, 0.12, 1.25, -0.36, 0.36, br);
    B(oco, -0.365, 0.365, 0.12, 1.25, -0.29, -0.285, T('#7f94b4'), { cast: false });
    for (const y of [0.52, 0.9]) B(oco, -0.365, 0.365, y, y + 0.022, -0.29, 0.34, prat, { cast: false });               // prateleiras de vidro
    B(oco, -0.365, 0.365, 0.12, 0.34, 0.12, 0.35, T('#e6eef8'), { cast: false });                                      // gaveta de legumes (vazia)
    const gar = new THREE.Group(); gar.position.set(0.16, 0.922, 0.02); oco.add(gar);                                 // garrafa de água (azul + tampa branca)
    cil(gar, 0.052, 0.052, 0.27, T('#7fb0ee'), 0, 0.135, 0, 18); cil(gar, 0.024, 0.052, 0.05, T('#7fb0ee'), 0, 0.295, 0, 18); cil(gar, 0.027, 0.027, 0.03, T('#f6f2f6'), 0, 0.335, 0, 14); esf(gar, 0.003, T('#ffffff'), 0, 0.1, 0.05, 1, 1, 1, [4, 4]);
    cil(gar, 0.047, 0.047, 0.17, T('#b4d4fa'), 0, 0.09, 0, 18, { cast: false });                                       // nível da água
    const bu = new THREE.Group(); bu.position.set(-0.12, 0.542, 0.0); oco.add(bu);                                     // bule de café (resto escuro no fundo), tampa coral
    esf(bu, 0.1, T('#e8785a'), 0, 0.1, 0, 1, 0.92, 1); cil(bu, 0.06, 0.09, 0.03, T('#e8785a'), 0, 0.2, 0, 16); cil(bu, 0.075, 0.062, 0.025, T('#f6ecd4'), 0, 0.225, 0, 16); esf(bu, 0.022, T('#f6ecd4'), 0, 0.255, 0);
    tubo(bu, [[0.08, 0.06, 0], [0.16, 0.1, 0], [0.2, 0.2, 0]], 0.017, T('#e8785a'), 10); toro(bu, 0.06, 0.012, Math.PI * 1.15, T('#e8785a'), -0.095, 0.11, 0, [0, 0, Math.PI * 0.42], [6, 14]);
    const lz = new THREE.PointLight(0xfff4ee, 0, 4.2, 1.9); lz.position.set(0, 0.8, 0.3); oco.add(lz); oco.userData.luz = lz;
    const lf = new THREE.PointLight(0xfff4ee, 0, 5, 1.9); lf.position.set(0, 0.9, 0.9); oco.add(lf); oco.userData.luzF = lf;
    oco.visible = false; gel.f.add(oco); P.oco = oco;
    const mesa = { x: 1.15, z: 0.25 }, ck = new THREE.Group(); ck.position.set(mesa.x, 0.776, mesa.z);
    { const pac = new THREE.Group(); pac.position.set(-0.6, 0, 0.12); pac.rotation.y = 0.4; ck.add(pac);                // pacote de pó de café (papel marrom, rótulo creme, faixa coral)
      caixaR(pac, 0.13, 0.19, 0.07, 0.012, T('#6a3a24'), 0, 0.095, 0, { seg: 3 }); caixaR(pac, 0.118, 0.07, 0.003, 0.002, T('#f2e4c8'), 0, 0.105, 0.036, { cast: false, seg: 2 }); caixaR(pac, 0.13, 0.022, 0.071, 0.004, T('#d8584a'), 0, 0.165, 0, { cast: false, seg: 2 });
      esf(pac, 0.016, T('#6a3a24'), 0, 0.116, 0.04, 1.2, 0.7, 0.2, [8, 6]); }
    { const ac = new THREE.Group(); ac.position.set(-0.64, 0, -0.18); ck.add(ac);                                      // pote de açúcar (branco, tampa azul-ardósia)
      cil(ac, 0.065, 0.06, 0.15, T('#f6f2f6'), 0, 0.075, 0, 18); cil(ac, 0.068, 0.068, 0.025, T('#4a5aa0'), 0, 0.162, 0, 18); esf(ac, 0.016, T('#4a5aa0'), 0, 0.186, 0); }
    for (const [x, z, n] of [[-0.38, -0.32, 7], [-0.5, -0.42, 5]]) { const pi = new THREE.Group(); pi.position.set(x, 0, z); ck.add(pi);   // pilhas de copinhos descartáveis
      for (let i = 0; i < n; i++) cil(pi, 0.04 + i * 0.0006, 0.028, 0.06, T(i % 2 ? '#f6ecdc' : '#efe2cc'), 0, 0.03 + i * 0.016, 0, 16, { cast: false }); cil(pi, 0.0418, 0.0418, 0.006, T('#d8584a'), 0, 0.03 + n * 0.016 + 0.01, 0, 16, { cast: false }); }
    P.cafe = add(ck);
  }

  // ---------------------------------------------------------------------------------------------- metrô: mesinha de venda do café
  if (cena.nome === 'metro') {
    const m = new THREE.Group(); const pano = T('#d8584a'), pano2 = T('#f6ecdc'), perna = T('#6a4a3a');
    B(m, -0.6, 0.6, 0.76, 0.8, -0.3, 0.3, T('#c8a078')); for (const [x, z] of [[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]]) B(m, x - 0.02, x + 0.02, 0, 0.76, z - 0.02, z + 0.02, perna, { cast: false });
    B(m, -0.64, 0.64, 0.5, 0.8, 0.3, 0.325, pano, { cast: false }); for (let i = -3; i <= 3; i++) B(m, i * 0.17 - 0.05, i * 0.17 + 0.05, 0.5, 0.8, 0.3, 0.326, pano2, { cast: false });   // toalha frontal listrada
    { const t = new THREE.Group(); t.position.set(0.5, 0.8, -0.05); m.add(t);                                         // garrafa térmica grande vermelha
      cil(t, 0.09, 0.09, 0.34, T('#c8383c'), 0, 0.17, 0, 22); cil(t, 0.092, 0.092, 0.03, T('#b4bccb'), 0, 0.355, 0, 22); cil(t, 0.04, 0.04, 0.05, T('#8a93a4'), 0, 0.395, 0, 14); esf(t, 0.012, T('#8a93a4'), 0.1, 0.25, 0); }
    for (const [x, z, n] of [[0.05, -0.08, 8], [0.18, 0.06, 6], [-0.08, 0.1, 5]]) { const pi = new THREE.Group(); pi.position.set(x, 0.8, z); m.add(pi);
      for (let i = 0; i < n; i++) cil(pi, 0.04 + i * 0.0006, 0.028, 0.06, T(i % 2 ? '#f6ecdc' : '#efe2cc'), 0, 0.03 + i * 0.016, 0, 16, { cast: false }); }
    { const a = new THREE.Group(); a.position.set(-0.5, 0.8, 0.0); m.add(a); cil(a, 0.065, 0.06, 0.15, T('#f6f2f6'), 0, 0.075, 0, 18); cil(a, 0.068, 0.068, 0.025, T('#4a5aa0'), 0, 0.162, 0, 18); }
    { const l = new THREE.Group(); l.position.set(0.52, 0.8, 0.1); m.add(l); cil(l, 0.07, 0.07, 0.07, T('#b4bccb'), 0, 0.035, 0, 18); for (let i = 0; i < 4; i++) cil(l, 0.019, 0.019, 0.004, T('#e8b84a'), -0.03 + i * 0.02, 0.074 + (i % 2) * 0.004, (i % 2) * 0.02 - 0.01, 12, { cast: false }); }
    const placa = canvasTex(512, 200, (g, w, h) => { g.fillStyle = '#f6ecdc'; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 26); g.fill(); g.lineWidth = 10; g.strokeStyle = '#d8584a'; g.stroke();
      g.textAlign = 'center'; g.fillStyle = '#b8281f'; g.font = '700 96px Fredoka'; g.fillText('CAFÉ', w / 2 - 6, 104); g.font = '700 54px Fredoka'; g.fillStyle = '#7a3a24'; g.fillText('QUENTINHO', w / 2, 168); });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.242), new THREE.MeshBasicMaterial({ map: placa, fog: false, side: THREE.DoubleSide })); sg.position.set(0.0, 0.64, 0.345); sg.scale.setScalar(0.8); m.add(sg);   // placa na frente da toalha (abaixo da linha do rosto do Polo)
    P.mesaVenda = add(m);
  }

  // ------------------------------------------------------------------------------------------------ atualiza o que o shot pede
  const aplicaPorta = (cfg, u, dur) => {
    if (!porta) return 0;
    const ab = cfg.porta ?? 0, k = typeof ab === 'number' ? ab : lerp(ab.de, ab.para, smooth(clamp(ab.ease === 'rapido' ? u * 2 : u))), th = k * (cfg.portaAng ?? 1.45), [px, pz] = porta.pivo, g = porta.grupo;
    g.rotation.y = th; g.position.set(px - (px * Math.cos(th) + pz * Math.sin(th)), 0, pz - (-px * Math.sin(th) + pz * Math.cos(th)));
    return k;
  };
  function atualizar(shot, t, st, poloGroup, ctx = {}) {
    const cfg = shot.props || {}, s = t - shot.t0, dur = shot.t1 - shot.t0, u = clamp(s / dur);
    for (const k of ['notas17', 'notas65', 'carteira', 'copo', 'cadeado', 'corredor', 'cafe', 'mesaVenda']) if (P[k]) P[k].visible = false;
    if (P.avisoGrupo) P.avisoGrupo.visible = !!cfg.aviso;
    if (porta && cena.nome === 'quarto') { const k = aplicaPorta(cfg, u, dur); if (P.corredor) { P.corredor.visible = !!cfg.corredor || k > 0.02; P.corredor.userData.luz.intensity = (cfg.corredorLuz ?? 7) * smooth(clamp(k * 2.5 + (cfg.corredor ? 1 : 0))); } }
    if (P.cafe && cfg.cafe) P.cafe.visible = true;
    if (P.mesaVenda && cfg.mesaVenda) { const m = cfg.mesaVenda; P.mesaVenda.visible = true; P.mesaVenda.position.set(m.x, 0, m.z); P.mesaVenda.rotation.y = m.rot ?? 0; }
    if (gel && P.oco) {
      const ab = cfg.geladeira ?? 0, k = typeof ab === 'number' ? ab : lerp(ab.de, ab.para, smooth(clamp(u))), th = -k * (cfg.geladeiraAng ?? 1.75), [px, pz] = gel.pivo, g = gel.porta;
      g.rotation.y = th; g.position.set(px - (px * Math.cos(th) + pz * Math.sin(th)), 0, pz - (-px * Math.sin(th) + pz * Math.cos(th)));
      gel.corpo.visible = k < 0.01; P.oco.visible = k >= 0.01; P.oco.userData.luz.intensity = 0.7 * smooth(clamp(k * 3)); P.oco.userData.luzF.intensity = 0.3 * smooth(clamp(k * 3));
    }
    // ---- notas (R$) na mão do Polo
    const N = cfg.notas;
    if (N && ctx.polo) {
      const g = N.total === 65 ? P.notas65 : P.notas17, lado = N.lado ?? 1, w = naMao(ctx.polo, [(st.mao ? st.mao[0] : maoPos(st.d, lado, 1)[0]) + (N.dx ?? 0), (st.mao ? st.mao[1] : maoPos(st.d, lado, 1)[1]) + (N.dy ?? 0.02)], N.dz ?? 0.09);
      g.visible = true; g.position.copy(w); g.rotation.order = 'YXZ'; g.rotation.set(N.pitch ?? -0.15, ctx.polo.group.rotation.y, (N.rot ?? 0) + 0.04 * Math.sin(t * 2.2)); g.scale.setScalar(N.esc ?? 1);
      const abre = smooth(clamp((s - (N.t0 ?? 0)) / (N.abre ?? 0.5))), L = N.leque ?? 0.4;
      for (const nn of g.userData.notas) { nn.piv.rotation.z = (nn.i - (nn.n - 1) / 2) * L * abre * -1; nn.piv.position.z = nn.i * 0.002; }
      if (N.carteira && P.carteira) { P.carteira.visible = true; P.carteira.position.copy(w).add(new THREE.Vector3(0, -0.01, 0)); P.carteira.rotation.set(N.pitch ?? -0.15, ctx.polo.group.rotation.y, N.rot ?? 0); P.carteira.scale.setScalar(N.esc ?? 1); }
    }
    // ---- copo de café na mão do Polo
    const C = cfg.copo;
    if (C && ctx.polo) {
      const lado = C.lado ?? 1, mp = maoPos(st.d, lado, 1), w = naMao(ctx.polo, [mp[0] + (C.dx ?? 0), mp[1] + (C.dy ?? 0.0)], C.dz ?? 0.09), c = P.copo;
      c.visible = true; c.position.copy(w); c.rotation.set(0, ctx.polo.group.rotation.y, 0); c.scale.setScalar(C.esc ?? 1.5);
      for (let i = 0; i < 3; i++) { const sp = c.userData['vapor' + i], ph = (t * 0.8 + i / 3) % 1; sp.position.set(0.012 * Math.sin(ph * 9 + i), 0.12 + ph * 0.16, 0); sp.material.opacity = 0.55 * Math.sin(Math.PI * ph); sp.scale.setScalar(0.6 + ph); }
    }
    // ---- cadeado do Seu Agenor
    const D = cfg.cadeado;
    if (D && ctx.agenor) {
      const a = ctx.agenor, c = P.cadeado, w = naMao(a.card, a.st.mao, D.dz ?? 0.06);
      c.visible = true; c.position.copy(w); c.rotation.order = 'YXZ'; c.rotation.set(0, a.card.group.rotation.y, -0.5 * (a.st.bal ?? 0) * (D.balanco ?? 1) + 0.08);
      c.userData.pend.rotation.z = 0.28 * Math.sin(t * 2 * Math.PI * 1.9 + 0.8) * (D.balanco ?? 1); c.scale.setScalar(D.esc ?? 1.9);
    }
  }
  return { P, atualizar };
}
