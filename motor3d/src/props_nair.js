// Adereços do episódio "O Cheiro da Vó Nair": ficam FORA de cenas/*.js e só aparecem no shot que os liga em `shot.props`.
//   tigela : { x, y, z, esc, mexe }                     tigela de massa amarela + colher (a colher gira se mexe:true)
//   bolo   : { x, y, z, rot, esc } | { modo:'mao', lado, dx, dy }  fatia de bolo de fubá (na mão da vó ou do Polo)
//   bolos  : { x, z, y, n, seed, larg }                 banca com vários bolos (mercado)
//   panelas: { x, y, z, esc }                           panelas penduradas (a janela da loja)
//   farinha: { x0, z0, x1, z1, n, y }                   trilha de farinha no chão
//   nota   : { x, y, z, rot, esc } | { modo:'mao', lado }   nota de R$ 10 (papel coral)
//   cafe   : { x, y, z, vapor }                         xícara de café
// Tudo é função pura do tempo do shot (render determinístico). ZERO verde: creme, amarelo-milho, coral, madeira, latão, aço.
import * as THREE from 'three';
import { maoPos } from './personagens.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const _v = new THREE.Vector3();
function naMao(card, xy, dz = 0.07) { card.group.updateMatrixWorld(true); return card.pivot.localToWorld(_v.set(xy[0], xy[1], dz)).clone(); }
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function criarTigela(kit) {
  const { T, cil } = kit, g = new THREE.Group();
  cil(g, 0.17, 0.11, 0.1, T('#e9d3ad', { pbr: 'esmalte' }), 0, 0.05, 0, 24, { cast: false });         // tigela
  cil(g, 0.155, 0.155, 0.012, T('#ffd470'), 0, 0.098, 0, 24, { cast: false });                      // massa
  const colher = new THREE.Group();
  cil(colher, 0.008, 0.008, 0.24, T('#b98a50'), 0, 0.11, 0, 8, { cast: false });                     // cabo de madeira
  cil(colher, 0.03, 0.02, 0.03, T('#b98a50'), 0, -0.01, 0, 10, { cast: false });                     // concha
  colher.position.y = 0.09; colher.rotation.z = 0.8; g.add(colher); g.userData.colher = colher;
  return g;
}
function criarBolo(kit) {
  const { T, caixaR, B } = kit, g = new THREE.Group();
  caixaR(g, 0.15, 0.07, 0.11, 0.012, T('#f4c04a'), 0, 0.035, 0, { cast: false });                    // fatia de fubá
  caixaR(g, 0.152, 0.012, 0.112, 0.006, T('#e09a2a'), 0, 0.074, 0, { cast: false });                 // casquinha dourada
  caixaR(g, 0.2, 0.012, 0.15, 0.006, T('#f6efe2'), 0, -0.003, 0, { cast: false });                   // guardanapo
  return g;
}
function criarPanela(kit, r, cor) {
  const { T, cil, toro } = kit, g = new THREE.Group();
  cil(g, r, r * 0.92, r * 0.8, T(cor, { pbr: 'metal' }), 0, 0, 0, 20, { cast: false });
  cil(g, r * 0.88, r * 0.88, 0.01, T('#3a2a24'), 0, r * 0.38, 0, 20, { cast: false });
  cil(g, 0.012, 0.012, r * 1.1, T('#2e2622'), r * 1.4, 0.0, 0, 8, { cast: false }).rotation.z = Math.PI / 2;
  return g;
}
function criarNota(kit) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 122; const g = c.getContext('2d');
  g.fillStyle = '#eb9480'; g.beginPath(); g.roundRect(3, 3, 250, 116, 12); g.fill(); g.lineWidth = 5; g.strokeStyle = '#c46a56'; g.stroke();
  g.fillStyle = '#7a2e22'; g.font = '700 54px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('10', 128, 62);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.076), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, fog: false }));
}
function criarXicara(kit) {
  const { T, cil, toro } = kit, g = new THREE.Group();
  cil(g, 0.062, 0.058, 0.008, T('#f2e6d6'), 0, 0.004, 0, 20, { cast: false }); cil(g, 0.042, 0.03, 0.062, T('#f6ecdc'), 0, 0.039, 0, 20, { cast: false });
  cil(g, 0.036, 0.036, 0.004, T('#3a2014'), 0, 0.068, 0, 20, { cast: false }); toro(g, 0.02, 0.006, Math.PI * 1.3, T('#f6ecdc'), 0.047, 0.04, 0, [0, 0, -Math.PI * 0.65], [6, 12]);
  return g;
}

export function criarPropsNair(cena, kit, S) {
  const { T, B, cil } = kit, P = {};
  const add = (o) => { o.visible = false; S.add(o); return o; };
  P.tigela = add(criarTigela(kit)); P.bolo = add(criarBolo(kit)); P.nota = add(criarNota(kit)); P.cafe = add(criarXicara(kit));
  // banca com bolos (mercado): 14 fatias/bolos sobre uma mesa de feira de madeira
  P.bolos = new THREE.Group();
  { const R = mulberry(77); B(P.bolos, -1.6, 1.6, 0.0, 0.8, -0.5, 0.5, T('#a8764a', { pbr: 'madeira' }), { cast: false });
    for (let i = 0; i < 14; i++) { const b = criarBolo(kit); b.position.set(-1.35 + (i % 7) * 0.45, 0.83, -0.25 + Math.floor(i / 7) * 0.5); b.rotation.y = (R() - 0.5) * 0.8; b.scale.setScalar(1.5); P.bolos.add(b); } }
  add(P.bolos);
  // panelas penduradas / empilhadas (janela da loja)
  P.panelas = new THREE.Group();
  [[-0.5, 0.0, 0.18, '#b8bcc8'], [0.0, 0.1, 0.22, '#d9a35a'], [0.5, 0.0, 0.16, '#c4c8d4'], [-0.2, 0.42, 0.14, '#d9a35a'], [0.3, 0.46, 0.18, '#b8bcc8']].forEach(([x, y, r, c], i) => { const p = criarPanela(kit, r, c); p.position.set(x, y, 0); p.rotation.z = 0.2 * (i % 2 ? 1 : -1); P.panelas.add(p); });
  add(P.panelas);
  // trilha de farinha: 40 discos achatados (posições recalculadas no shot)
  P.farinha = new THREE.Group();
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.06, 10), new THREE.MeshBasicMaterial({ color: '#fff4e0', fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.rotation.x = -Math.PI / 2; P.farinha.add(m); }
  add(P.farinha);

  function atualizar(shot, t, st, poloGroup, ctx) {
    const cfg = shot.props || {}, s = t - shot.t0;
    for (const k of Object.keys(P)) P[k].visible = false;
    const ch = cena.chao || 0;
    if (cfg.tigela) { const c = cfg.tigela; P.tigela.visible = true; P.tigela.position.set(c.x, c.y, c.z); P.tigela.scale.setScalar(c.esc ?? 1.4); if (c.mexe) P.tigela.userData.colher.rotation.y = s * 2 * Math.PI * (c.hz ?? 1.6); else P.tigela.userData.colher.rotation.y = 0; }
    if (cfg.bolo) {
      const c = cfg.bolo; P.bolo.visible = true; P.bolo.scale.setScalar(c.esc ?? 1.5); P.bolo.rotation.set(0, c.rot ?? 0, 0);
      if (c.modo === 'mao') {
        const donoVo = c.dono === 'vo', ctxC = donoVo ? ctx.vo : { card: ctx.polo, st }, d = ctxC && ctxC.st && ctxC.st.d;
        if (ctxC && ctxC.card && d) { const lado = c.lado ?? 1, mp = maoPos(d, lado, donoVo ? 1.25 : 1); P.bolo.position.copy(naMao(ctxC.card, [mp[0] + (c.dx ?? 0), mp[1] + (c.dy ?? 0.05)], c.dz ?? 0.1)); }
        P.bolo.rotation.set(-0.2, 0, 0);
      } else P.bolo.position.set(c.x, c.y, c.z);
    }
    if (cfg.bolos) { const c = cfg.bolos; P.bolos.visible = true; P.bolos.position.set(c.x, ch, c.z); P.bolos.rotation.y = c.rot ?? 0; }
    if (cfg.panelas) { const c = cfg.panelas; P.panelas.visible = true; P.panelas.position.set(c.x, c.y, c.z); P.panelas.scale.setScalar(c.esc ?? 1); P.panelas.rotation.y = c.rot ?? 0; }
    if (cfg.farinha) {
      const c = cfg.farinha; P.farinha.visible = true; const R = mulberry(5), n = P.farinha.children.length;
      P.farinha.children.forEach((m, i) => { const u = i / (n - 1); m.position.set(lerp(c.x0, c.x1, u) + (R() - 0.5) * 0.25, (c.y ?? ch) + 0.012, lerp(c.z0, c.z1, u) + (R() - 0.5) * 0.25); m.scale.setScalar(0.4 + R() * 0.5); m.visible = u <= clamp(s / (c.cresce ?? 0.6)) + 0.001; });
    }
    if (cfg.nota) {
      const c = cfg.nota; P.nota.visible = true; P.nota.scale.setScalar(c.esc ?? 1.6);
      if (c.modo === 'mao' && st && st.d && ctx.polo) { const mp = maoPos(st.d, c.lado ?? 1, 1); P.nota.position.copy(naMao(ctx.polo, [mp[0], mp[1] + 0.02], 0.1)); P.nota.rotation.set(-0.3, poloGroup.rotation.y, 0.2); }
      else { P.nota.position.set(c.x, c.y, c.z); P.nota.rotation.set(c.rx ?? -0.9, c.rot ?? 0, 0); }
    }
    if (cfg.cafe) { const c = cfg.cafe; P.cafe.visible = true; P.cafe.position.set(c.x, c.y, c.z); P.cafe.scale.setScalar(c.esc ?? 1.5); }
  }
  return { P, atualizar };
}
