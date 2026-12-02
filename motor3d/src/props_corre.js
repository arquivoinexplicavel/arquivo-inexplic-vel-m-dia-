// Adereços de "O Corre do Polo" — Ep. 2 "A Humilhação no Café" (motor3d/). Ficam FORA de cenas/*.js (biblioteca aprovada) e só NASCEM quando o
// JSON do episódio pede ("propsCorre": true no topo): sem a flag nada é criado e o render dos outros episódios não muda.
// Cada adereço só aparece no shot que o liga em `shot.props.corre`:
//   mesa       : true | { x, z }                          mesa do meio (mármore) + 2 cadeiras bentwood, sob o pendente central do café
//   bandeja    : { xicara:true, treme:0..1, cafe:true }  bandeja redonda presa à MÃO DIREITA do Polo (alvo do gesto 'bandeja' do Rig 2)
//   xicaraMesa : { de:[x,y,z], t0, dur } | true          xícara pousando na mesa do meio (ou parada nela); vapor quente
//   xicaras    : [[x,y,z], ...]                          xícaras fumegando em qualquer superfície (balcão, máquina)
//   notasBalcao: { valores:[50,10], x, y, z, rot }      notas deitadas numa superfície (a diária de R$ 60)
//   leque      : { valores:[100,20,5], ... }             notas em leque na mão do Polo (mesmos campos de props_serie.notas)
//   nota       : { de:'agenor'|[x,y,z], para:[x,z], t0, dur, rot }  nota de R$ 5 AMASSADA caindo/pousada no piso
//   portaCafe  : 0..1 | { de, para, t0, dur }            folha de vidro da porta do café abrindo para dentro (dobradiça em z = 2,95)
//   carro      : { x, z, rot, farol:1, motorista:true }  carro preto de faróis acesos (beco à noite)
// Tudo é função pura do tempo do shot (render determinístico). ZERO verde: latão, cobre, creme, vinho, preto-arroxeado, branco-quente.
import * as THREE from 'three';
import { criarKit } from '../cenas/kit.js';
import { texNota } from './props_serie.js';
import { maoPos } from './personagens.js';
import { entradaBack } from './fluidez.js';

const K = 1.75 / 462;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = u => u * u * (3 - 2 * u);
const lerp = (a, b, k) => a + (b - a) * k;
const _v = new THREE.Vector3();
const naMao = (card, xy, dz = 0.09) => { card.group.updateMatrixWorld(true); return card.pivot.localToWorld(_v.set(xy[0], xy[1], dz)).clone(); };
const MESA = { x: 0.3, z: 0.9 };

export function criarPropsCorre(cena) {
  const kit = criarKit(9191), { T, Basic, B, cil, esf, toro, caixaR, halo } = kit, S = cena.scene, P = {};
  const add = (o) => { o.visible = false; S.add(o); return o; };
  const blob = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,248,240,1)'); r.addColorStop(0.5, 'rgba(255,246,236,0.45)'); r.addColorStop(1, 'rgba(255,244,232,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const vaporMat = () => new THREE.SpriteMaterial({ map: blob, color: '#fff6ee', transparent: true, opacity: 0, fog: false, depthWrite: false });

  // ---------------------------------------------------------------------------------------------- xícara com pires e vapor (3 fios)
  function xicara(vapor = true) {
    const g = new THREE.Group();
    cil(g, 0.068, 0.062, 0.009, T('#f2e6d6'), 0, 0.0045, 0, 22, { cast: false });
    cil(g, 0.045, 0.032, 0.066, T('#f6ecdc', { pbr: 'esmalte' }), 0, 0.042, 0, 22);
    cil(g, 0.039, 0.039, 0.004, T('#3a2014'), 0, 0.072, 0, 20, { cast: false });
    cil(g, 0.0455, 0.0455, 0.012, T('#8a2e48'), 0, 0.062, 0, 22, { cast: false });                 // faixa vinho (louça da casa)
    toro(g, 0.021, 0.0065, Math.PI * 1.3, T('#f6ecdc'), 0.05, 0.044, 0, [0, 0, -Math.PI * 0.65], [6, 12]);
    g.userData.vapor = [];
    if (vapor) for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(vaporMat()); s.position.set(0, 0.1, 0); g.add(s); g.userData.vapor.push(s); }   // fios de vapor: sprites de borda macia (nada de bolinhas)
    return g;
  }
  const animaVapor = (x, t, k = 1) => x.userData.vapor.forEach((sp, i) => { const ph = (t * 0.55 + i / 6) % 1; sp.position.set(0.02 * Math.sin(ph * 7 + i * 1.7), 0.08 + ph * 0.22, 0.008 * Math.cos(ph * 5 + i)); sp.material.opacity = 0.32 * k * Math.sin(Math.PI * ph) * (1 - 0.4 * ph); sp.scale.set(0.035 + 0.07 * ph, 0.05 + 0.09 * ph, 1); });

  // ---------------------------------------------------------------------------------------------- mesa do meio + 2 cadeiras (mesmo desenho das mesas do cafe.js)
  if (cena.nome === 'cafe') {
    const t = new THREE.Group(), madeira = kit.TX.madeiraTex();
    cil(t, 0.46, 0.46, 0.04, T('#f2e4dc', { pbr: 'marmore' }), 0, 0.76, 0, 30); cil(t, 0.5, 0.5, 0.025, T('#8a2e48'), 0, 0.735, 0, 30);
    cil(t, 0.04, 0.04, 0.7, T('#3a2630', { pbr: 'metal' }), 0, 0.38, 0, 8); cil(t, 0.28, 0.31, 0.03, T('#3a2630', { pbr: 'metal' }), 0, 0.015, 0, 20);
    cil(t, 0.025, 0.03, 0.09, T('#2e3a78'), -0.18, 0.835, 0.1, 10); esf(t, 0.03, T('#e8785a'), -0.18, 0.9, 0.1); esf(t, 0.025, T('#f0c46a'), -0.16, 0.92, 0.12);   // vasinho
    const cadeira = (x, z, ry, cor) => {
      const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; t.add(c); const mad = T('#8a5238', { map: madeira });
      cil(c, 0.22, 0.21, 0.04, T(cor), 0, 0.46, 0, 20); for (const [dx, dz] of [[-0.14, -0.14], [0.14, -0.14], [-0.15, 0.15], [0.15, 0.15]]) { const l = cil(c, 0.016, 0.012, 0.46, mad, dx, 0.23, dz, 6); l.rotation.set(dz * 0.18, 0, -dx * 0.18); }
      toro(c, 0.2, 0.014, Math.PI, mad, 0, 0.64, -0.17, [0, 0, 0], [6, 18]); for (const dx of [-0.2, 0.2]) cil(c, 0.014, 0.014, 0.2, mad, dx, 0.55, -0.17, 6); B(c, -0.17, 0.17, 0.55, 0.61, -0.2, -0.18, mad);
    };
    cadeira(0, -0.62, 0, '#c8383c');            // a do Seu Agenor (encosto para -z: ele senta de frente para +z, para a porta)
    // só a cadeira do Seu Agenor: uma 2ª cadeira atravessava o Polo ou os closes baixos do Agenor (checado com zona_livre.js e nos previews)
    P.mesa = add(t);
    P.xicaraMesa = add(xicara(true));
    P.xicaras = add(new THREE.Group()); P.xicaras.userData.lista = [];
    for (let i = 0; i < 4; i++) { const x = xicara(true); P.xicaras.add(x); P.xicaras.userData.lista.push(x); }

    // ---- porta de vidro do café (parede direita x = 4, vão z 2,0..2,95, altura 2,35): folha que abre para dentro
    const porta = new THREE.Group(), folha = new THREE.Group(); porta.position.set(4.0, 0, 2.95); porta.add(folha);
    const esq = T('#2a1a26', { pbr: 'metal' }), L = 0.95, Hp = 2.3;
    B(folha, -0.035, 0.035, 0, Hp, -L, -L + 0.07, esq); B(folha, -0.035, 0.035, 0, Hp, -0.07, 0, esq);
    B(folha, -0.035, 0.035, Hp - 0.08, Hp, -L, 0, esq); B(folha, -0.035, 0.035, 0, 0.16, -L, 0, esq); B(folha, -0.035, 0.035, 1.0, 1.06, -L, 0, esq);
    for (const y of [[0.16, 1.0], [1.06, Hp - 0.08]]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.14, y[1] - y[0]), new THREE.MeshBasicMaterial({ color: 0xf4eeff, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide })); v.rotation.y = Math.PI / 2; v.position.set(0, (y[0] + y[1]) / 2, -L / 2); folha.add(v); }
    B(folha, -0.11, -0.035, 0.98, 1.08, -L + 0.12, -L + 0.5, T('#d8a84a', { pbr: 'metal' }), { cast: false });            // puxador de latão (dentro)
    { const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.16), new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#f6ecdc'; g.beginPath(); g.roundRect(4, 4, 248, 88, 18); g.fill(); g.lineWidth = 6; g.strokeStyle = '#8a2e48'; g.stroke(); g.fillStyle = '#8a2e48'; g.font = '700 52px Fredoka'; g.textAlign = 'center'; g.fillText('ABERTO', 128, 66); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })(), side: THREE.DoubleSide, fog: false }));
      pl.rotation.y = -Math.PI / 2; pl.position.set(-0.04, 1.55, -L / 2); folha.add(pl); }
    P.portaCafe = add(porta);
    // peças fixas do cenário que ficam DENTRO do vão (vidro, travessas, puxador): somem enquanto a folha nova está em cena
    P.vaoFixo = [];
    const bb = new THREE.Box3();
    S.updateMatrixWorld(true);
    S.traverse(o => { if (!o.isMesh || o === porta || porta.getObjectById(o.id)) return; bb.setFromObject(o);
      if (bb.min.x > 3.8 && bb.max.x < 4.2 && bb.min.z > 2.03 && bb.max.z < 2.93 && bb.max.y < 2.32) P.vaoFixo.push(o); });
  }

  // ---------------------------------------------------------------------------------------------- bandeja redonda (cobre) com xícara
  { const g = new THREE.Group();
    cil(g, 0.19, 0.19, 0.012, T('#c8884a', { pbr: 'metal' }), 0, 0, 0, 32); toro(g, 0.19, 0.01, Math.PI * 2, T('#b87a3e', { pbr: 'metal' }), 0, 0.008, 0, [Math.PI / 2, 0, 0], [6, 32]);
    const x = xicara(true); x.position.set(0.02, 0.007, 0.02); g.add(x); g.userData.xic = x;
    P.bandeja = add(g); }

  // ---------------------------------------------------------------------------------------------- notas (deitadas, leque na mão) e a nota de R$ 5 amassada
  const notaPlana = (v) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.143), new THREE.MeshToonMaterial({ map: texNota(v), gradientMap: kit.grad, side: THREE.DoubleSide })); m.castShadow = false; m.receiveShadow = true; return m; };
  P.notasBalcao = add(new THREE.Group());
  P.leque = add(new THREE.Group()); P.leque.userData.cache = {};
  { const geo = new THREE.PlaneGeometry(0.3, 0.143, 14, 7), p = geo.attributes.position, R = kit.R;
    const sulcos = [[0.3, 1.0, 0.02], [-0.4, 0.6, -0.018], [0.9, -0.3, 0.014], [-0.2, -1.0, -0.012]];      // dobras: retas na nota (direção, intensidade)
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); let z = 0;
      for (const [a, b, h] of sulcos) z += h * Math.max(0, 1 - Math.abs(a * x * 6 + b * y * 9 - 0.2) * 1.6);
      z += (R() - 0.5) * 0.006 + 0.012 * Math.sin(x * 21 + y * 13);
      p.setXYZ(i, x * (0.86 + 0.06 * Math.sin(y * 30)), y * 0.84, z); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ map: texNota(5), gradientMap: kit.grad, side: THREE.DoubleSide })); m.castShadow = true; m.receiveShadow = true;
    const g = new THREE.Group(); g.add(m); P.nota = add(g); }

  // ---------------------------------------------------------------------------------------------- carro preto de faróis acesos (beco)
  if (cena.nome === 'beco') {
    const c = new THREE.Group(), cor = T('#221c2a', { pbr: 'esmalte' }), vid = T('#120e18', { pbr: 'vidro' }), pneu = T('#16121c');
    caixaR(c, 1.8, 0.62, 4.3, 0.22, cor, 0, 0.62, 0, { seg: 3 }); caixaR(c, 1.58, 0.52, 2.2, 0.2, cor, 0, 1.12, -0.15, { seg: 3 });
    caixaR(c, 1.6, 0.4, 2.05, 0.16, vid, 0, 1.15, -0.15, { seg: 3 });
    for (const [wx, wz] of [[-0.88, -1.4], [0.88, -1.4], [-0.88, 1.4], [0.88, 1.4]]) { const w = cil(c, 0.34, 0.34, 0.24, pneu, wx, 0.34, wz, 16); w.rotation.z = Math.PI / 2; cil(c, 0.17, 0.17, 0.25, T('#6a6478', { pbr: 'metal' }), wx, 0.34, wz, 12).rotation.z = Math.PI / 2; }
    B(c, -0.7, 0.7, 0.42, 0.5, 2.12, 2.18, T('#4a4458', { pbr: 'metal' }), { cast: false });                                  // grade
    c.userData.farois = [];
    for (const s of [-1, 1]) {
      const f = B(c, s * 0.62 - 0.17, s * 0.62 + 0.17, 0.62, 0.75, 2.13, 2.2, Basic('#fff8ee', { fog: false }), { cast: false, recv: false });
      B(c, s * 0.62 - 0.15, s * 0.62 + 0.15, 0.7, 0.8, -2.2, -2.13, Basic('#ff3a2a', { fog: false }), { cast: false, recv: false });
      c.userData.farois.push(halo(c, s * 0.62, 0.68, 2.3, 1.7, 0.6, '255,240,216'), halo(c, s * 0.62, 0.68, 2.25, 0.6, 0.85, '255,250,240')); halo(c, s * 0.62, 0.75, -2.3, 1.0, 0.4, '255,70,50');
    }
    const sp = new THREE.SpotLight(0xfff0dc, 0, 22, Math.PI / 5.5, 0.55, 1.4); sp.position.set(0, 0.7, 2.25); sp.target.position.set(0, 0.0, 12); c.add(sp, sp.target); c.userData.spot = sp;
    // motorista: silhueta escura no banco + brilho âmbar do painel por baixo (o rosto não aparece)
    const mot = new THREE.Group(); mot.position.set(-0.38, 0, 0.15); c.add(mot);
    esf(mot, 0.13, T('#0e0a12'), 0, 1.22, 0, 1, 1.15, 1); caixaR(mot, 0.42, 0.34, 0.28, 0.1, T('#0e0a12'), 0, 0.98, -0.02); esf(mot, 0.14, T('#0e0a12'), 0, 1.36, -0.02, 1.1, 0.35, 1.1);   // cabeça, ombros, chapéu
    B(c, -0.75, 0.0, 0.9, 0.93, 0.62, 0.72, Basic('#ff9a4a', { fog: false }), { cast: false, recv: false }); halo(c, -0.38, 0.95, 0.72, 0.8, 0.5, '255,150,70');
    c.userData.mot = mot;
    P.carro = add(c);
  }

  // ------------------------------------------------------------------------------------------------ atualiza o que o shot pede
  function atualizar(shot, t, st, ctx = {}) {
    const cfg = (shot.props && shot.props.corre) || {}, s = t - shot.t0, dur = shot.t1 - shot.t0;
    for (const k of Object.keys(P)) if (P[k] && P[k].isObject3D) P[k].visible = false;
    if (P.vaoFixo) for (const o of P.vaoFixo) o.visible = cfg.portaCafe === undefined;

    if (P.mesa && cfg.mesa) { const m = cfg.mesa === true ? MESA : cfg.mesa; P.mesa.visible = true; P.mesa.position.set(m.x ?? MESA.x, 0, m.z ?? MESA.z); }
    if (P.xicaraMesa && cfg.xicaraMesa) {
      const X = cfg.xicaraMesa === true ? {} : cfg.xicaraMesa, alvo = [X.x ?? MESA.x + 0.16, 0.782, X.z ?? MESA.z + 0.18], x = P.xicaraMesa; x.visible = true;
      if (X.de) { const e = smooth(clamp((s - (X.t0 ?? 0)) / (X.dur ?? 0.8))), ee = 1 - Math.pow(1 - e, 3);
        x.position.set(lerp(X.de[0], alvo[0], ee), lerp(X.de[1], alvo[1], ee) + 0.025 * Math.sin(Math.PI * e), lerp(X.de[2], alvo[2], ee));
        x.rotation.set(0.05 * Math.sin(s * 23) * (1 - e) * (X.treme ?? 0), 0.4, 0.05 * Math.sin(s * 19) * (1 - e) * (X.treme ?? 0));
        if (e >= 1) { const q = s - (X.t0 ?? 0) - (X.dur ?? 0.8); x.position.y = alvo[1] + Math.max(0, 0.004 * Math.sin(q * 30) * Math.exp(-q * 9)); }
      } else { x.position.set(...alvo); x.rotation.set(0, 0.4, 0); }
      animaVapor(x, t, X.vapor ?? 1);
    }
    if (P.xicaras && cfg.xicaras) { P.xicaras.visible = true; P.xicaras.userData.lista.forEach((x, i) => { const p = cfg.xicaras[i]; x.visible = !!p; if (p) { x.position.set(p[0], p[1], p[2]); x.rotation.y = 0.5 + i * 1.3; animaVapor(x, t + i * 0.37); } }); }

    if (P.portaCafe && cfg.portaCafe !== undefined) {
      const ab = cfg.portaCafe, k = typeof ab === 'number' ? ab : lerp(ab.de, ab.para, smooth(clamp((s - (ab.t0 ?? 0)) / (ab.dur ?? 0.6))));
      P.portaCafe.visible = true; P.portaCafe.children[0].rotation.y = -k * 1.35;          // gira para dentro (−x) em volta da dobradiça (z = 2,95)
    }

    const Bd = cfg.bandeja;
    if (Bd && ctx.polo) {
      const d = st.d || {}, kk = clamp(d.gestoK ?? 1), rest = maoPos(d, 1, 1), alvo = [34 * K, 150 * K];
      const hx = lerp(rest[0], alvo[0], kk) + (Bd.dx ?? 0.03), hy = lerp(rest[1], alvo[1], kk) + (Bd.dy ?? 0.0);
      const tr = (Bd.treme ?? 0) * (Bd.tremeEm !== undefined ? smooth(clamp((s - Bd.tremeEm) / 0.25)) : 1), j1 = Math.sin(t * 53) + 0.6 * Math.sin(t * 37 + 1), j2 = Math.sin(t * 47 + 2) + 0.5 * Math.sin(t * 29);
      const g = P.bandeja; g.visible = true; g.position.copy(naMao(ctx.polo, [hx, hy + 0.004 * tr * j1], Bd.dz ?? 0.12)); g.rotation.order = 'YXZ';
      g.rotation.set(0.04 + 0.035 * tr * j2, ctx.polo.group.rotation.y, 0.03 * tr * j1); g.scale.setScalar(Bd.esc ?? 1);
      const x = g.userData.xic; x.visible = Bd.xicara !== false; x.rotation.z = 0.06 * tr * j2; animaVapor(x, t, Bd.cafe === false ? 0 : 1);
    }
    if (cfg.notasBalcao) {
      const N = cfg.notasBalcao, g = P.notasBalcao, chave = (N.valores || [50, 10]).join('+');
      if (g.userData.chave !== chave) { while (g.children.length) g.remove(g.children[0]); (N.valores || [50, 10]).forEach((v, i) => { const m = notaPlana(v); m.rotation.set(-Math.PI / 2, 0, 0.25 - i * 0.42); m.position.set(i * 0.09, 0.002 + i * 0.0015, i * 0.05); g.add(m); }); g.userData.chave = chave; }
      g.visible = true; g.position.set(N.x, N.y, N.z); g.rotation.y = N.rot ?? 0; g.scale.setScalar(Math.max(0.001, N.pop === false ? 1 : entradaBack(s, N.t0 ?? 0, 0.3)) * (N.esc ?? 1));
    }
    const Lq = cfg.leque;
    if (Lq && ctx.polo) {
      const g = P.leque, chave = (Lq.valores || [100, 20, 5]).join('+');
      if (g.userData.chave !== chave) { while (g.children.length) g.remove(g.children[0]); g.userData.notas = (Lq.valores || [100, 20, 5]).map((v, i, a) => { const piv = new THREE.Group(), m = notaPlana(v); m.position.y = 0.075; piv.add(m); g.add(piv); return { piv, i, n: a.length }; }); g.userData.chave = chave; }
      const lado = Lq.lado ?? 1, mp = maoPos(st.d, lado, 1), w = naMao(ctx.polo, [mp[0] + (Lq.dx ?? 0), mp[1] + (Lq.dy ?? 0.03)], Lq.dz ?? 0.09);
      g.visible = true; g.position.copy(w); g.rotation.order = 'YXZ'; g.rotation.set(Lq.pitch ?? -0.15, ctx.polo.group.rotation.y, (Lq.rot ?? 0) + 0.04 * Math.sin(t * 2.2));
      const abre = smooth(clamp((s - (Lq.t0 ?? 0)) / (Lq.abre ?? 0.5))), Lk = Lq.leque ?? 0.36;
      for (const nn of g.userData.notas) { nn.piv.rotation.z = -(nn.i - (nn.n - 1) / 2) * Lk * abre; nn.piv.position.z = nn.i * 0.002; }
      g.scale.setScalar(Math.max(0.001, entradaBack(s, Lq.t0 ?? 0, 0.3)) * (Lq.esc ?? 1));
    }
    const Nt = cfg.nota;
    if (Nt) {
      const g = P.nota, para = [Nt.para[0], 0.036, Nt.para[1]], t0 = Nt.t0 ?? 0, D = Nt.dur ?? 0.7, e = clamp((s - t0) / D);
      let de = Nt.de;
      if (de === 'agenor' && ctx.agenor) de = naMao(ctx.agenor.card, ctx.agenor.st.mao, 0.08).toArray();
      g.visible = s >= t0 || !de;
      if (de && e < 1) {
        const x = lerp(de[0], para[0], e), z = lerp(de[2], para[2], e), y = lerp(de[1], para[1], e * e) + 0.25 * Math.sin(Math.PI * e) * (Nt.arco ?? 1);
        g.position.set(x, y, z); g.rotation.order = 'XYZ'; g.rotation.set(-Math.PI / 2 * e + 2.2 * (1 - e) * Math.sin(s * 9), (Nt.rot ?? 0.7) * e + 3.0 * (1 - e) * s, 1.4 * (1 - e) * Math.sin(s * 7));
      } else {
        const q = de ? s - t0 - D : 1, pulo = 0.03 * Math.abs(Math.sin(q * 14)) * Math.exp(-q * 10);
        g.position.set(para[0], para[1] + pulo, para[2]); g.rotation.order = 'XYZ'; g.rotation.set(-Math.PI / 2 + 0.08, Nt.rot ?? 0.7, 0.05);
      }
      g.scale.setScalar(Nt.esc ?? 1);
    }
    if (P.carro && cfg.carro) {
      const C = cfg.carro, c = P.carro; c.visible = true; c.position.set(C.x ?? 0.5, 0, C.z ?? -13); c.rotation.y = C.rot ?? 0;
      const f = (C.farol ?? 1) * (1 + 0.04 * Math.sin(t * 3.1)); c.userData.spot.intensity = 18 * f; c.userData.farois.forEach(h => { h.material.opacity = (h.scale.x > 1 ? 0.6 : 0.85) * Math.min(1, f); });
      c.userData.mot.visible = C.motorista !== false;
    }
  }
  return { P, atualizar };
}
