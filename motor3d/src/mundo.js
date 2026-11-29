// Cenário 3D estilizado (toon / low-poly limpo): rua da cidade ao entardecer (hora azul).
// Convenções: 1 unidade = 1 metro; rua ao longo do eixo X; câmera olha para -Z; fachadas em z≈-5.
// REGRA CRÍTICA: zero verde. Nenhuma cor deste arquivo tem G dominante (auditado em runtime por auditarVerde()).
import * as THREE from 'three';
import * as TX from './texturas.js';

export const FY = 0.15;            // altura da calçada
export const ZF = -5.0;            // plano das fachadas
export const LAMPADA = new THREE.Vector3(1.55, 3.3, -2.35);   // cabeça do poste (luz principal)

export function construirMundo() {
  const scene = new THREE.Scene();
  const grad = TX.gradienteToon();
  const reboco = TX.rebocoTex(), tijolo = TX.tijoloTex(), calcada = TX.calcadaTex(), asfalto = TX.asfaltoTex(), madeira = TX.madeiraTex();
  const T = (color, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: grad }, o));
  const Basic = (color, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color }, o));
  const R = TX.mulberry(1234);

  // ------------------------------------------------------------------ helpers de geometria
  const scaleUV = (geo, w, h, d, tile) => {
    const uv = geo.attributes.uv; const f = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let i = 0; i < uv.count; i++) { const [a, b] = f[(i / 4) | 0]; uv.setXY(i, uv.getX(i) * a / tile, uv.getY(i) * b / tile); }
  };
  // caixa por limites: x0..x1, y0..y1, z0..z1
  const B = (parent, x0, x1, y0, y1, z0, z1, mat, o = {}) => {
    const w = x1 - x0, h = y1 - y0, d = z1 - z0, geo = new THREE.BoxGeometry(w, h, d);
    if (o.tile) scaleUV(geo, w, h, d, o.tile);
    const m = new THREE.Mesh(geo, mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false; parent.add(m); return m;
  };
  const plano = (parent, x0, x1, z0, z1, y, mat, tile) => {   // plano horizontal (olhando para cima)
    const w = x1 - x0, d = z1 - z0, geo = new THREE.PlaneGeometry(w, d); geo.rotateX(-Math.PI / 2);
    if (tile) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * d / tile); }
    const m = new THREE.Mesh(geo, mat); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; parent.add(m); return m;
  };
  const cil = (parent, r0, r1, h, mat, x, y, z, seg = 14) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const esf = (parent, r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

  const mundo = new THREE.Group(); scene.add(mundo);
  const luzes = {};

  // ------------------------------------------------------------------ céu (gradiente de hora azul) + estrelas
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#0e1340') }, mid: { value: new THREE.Color('#34306e') }, hor: { value: new THREE.Color('#a05c86') } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: [
      'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; varying vec3 vP;',
      'void main(){ float h = clamp(vP.y, 0.0, 1.0); vec3 c = mix(hor, mid, smoothstep(0.0, 0.28, h)); c = mix(c, top, smoothstep(0.22, 0.85, h)); gl_FragColor = vec4(c, 1.0);',
      '#include <colorspace_fragment>',
      '}'].join('\n'),
  }));
  scene.add(sky);
  {
    const pos = []; for (let i = 0; i < 260; i++) { const a = R() * Math.PI * 2, e = 0.18 + R() * 0.75, c = Math.cos(e * Math.PI / 2); pos.push(400 * c * Math.cos(a), 400 * Math.sin(e * Math.PI / 2), 400 * c * Math.sin(a)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xece4ff, size: 2.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 })));
  }
  scene.fog = new THREE.Fog(new THREE.Color('#5a4a88'), 6, 46);

  // ------------------------------------------------------------------ materiais base
  const wallTex = (c, o = {}) => T(c, Object.assign({ map: reboco }, o));
  const calM = T('#ffffff', { map: calcada }), asfM = T('#ffffff', { map: asfalto });
  const curbM = T('#cfc6dc'), curbTop = T('#e6dcec');

  // ------------------------------------------------------------------ chão: calçada, meio-fio, asfalto, faixas
  const XL = 70;
  plano(mundo, -XL, XL, ZF, -1.75, FY, calM, 2.2);
  B(mundo, -XL, XL, 0, FY, ZF, -1.75, T('#a79cb8'), { cast: false });                       // massa da calçada (lateral do degrau)
  B(mundo, -XL, XL, 0, FY, -1.75, -1.5, curbM, { tile: 1.5 });                                // meio-fio
  plano(mundo, -XL, XL, -1.75, -1.5, FY + 0.003, T('#efe6f2'));                               // topo claro do meio-fio
  plano(mundo, -XL, XL, -1.5, 16, 0, asfM, 4);
  plano(mundo, -XL, XL, -1.5, -1.05, 0.004, T('#6a6684'));                                    // sarjeta
  for (let x = -66; x < 66; x += 4.4) plano(mundo, x, x + 2.0, 1.75, 1.9, 0.006, Basic('#f4d890'));   // faixa tracejada
  for (const [x, z] of [[-3.3, 1.1], [5.5, 0.3]]) { const m = cil(mundo, 0.42, 0.42, 0.02, T('#78728c'), x, 0.012, z, 24); m.castShadow = false; cil(mundo, 0.3, 0.3, 0.022, T('#6a647e'), x, 0.014, z, 24).castShadow = false; }
  // junta de dilatação / ralo
  for (let i = 0; i < 3; i++) B(mundo, -3 + i * 0.12, -2.9 + i * 0.12, 0.003, 0.012, -1.45, -1.15, T('#4a4468'), { cast: false });

  // ------------------------------------------------------------------ lojas (Padaria e Livraria)
  function loja(c) {
    const g = new THREE.Group(); mundo.add(g);
    const { x0, x1, ax0, ax1, h, zf, zb } = c;
    const zi = zf - 1.15;
    const wallM = wallTex(c.wall), trimM = T(c.trim), baseM = T(c.base, { map: tijolo }), woodM = T(c.wood, { map: madeira });
    // massa do prédio (pilares laterais, verga e andares superiores): a vitrine fica recuada de verdade
    B(g, x0, ax0, FY, 4.5, zb, zf, wallM, { tile: 3 }); B(g, ax1, x1, FY, 4.5, zb, zf, wallM, { tile: 3 });
    B(g, ax0, ax1, 3.35, 4.5, zb, zf, wallM, { tile: 3 });
    B(g, x0, x1, 4.5, h, zb, zf, wallM, { tile: 3 });
    // rodapé de tijolo
    B(g, x0 - 0.02, ax0, FY, 0.95, zf - 0.07, zf, baseM, { tile: 0.9 }); B(g, ax1, x1 + 0.02, FY, 0.95, zf - 0.07, zf, baseM, { tile: 0.9 });
    // cornijas, pilastras e platibanda
    B(g, x0 - 0.12, x1 + 0.12, h - 0.1, h + 0.2, zb, zf + 0.5, trimM);
    B(g, x0 - 0.1, x1 + 0.1, h + 0.2, h + 0.55, zb, zf + 0.2, wallM, { tile: 3 });
    B(g, x0 - 0.06, x1 + 0.06, 4.42, 4.62, zb, zf + 0.22, trimM);
    for (const [a, b] of [[x0, x0 + 0.38], [x1 - 0.38, x1]]) B(g, a, b, FY, h, zf, zf + 0.16, trimM);
    // interior visto pela vitrine: piso, teto e parede do fundo (textura emissiva) + mesa de exposição em 3D
    plano(g, ax0, ax1, zi, zf, FY + 0.002, T(c.piso, { map: madeira }), 1.2);
    B(g, ax0, ax1, 3.3, 3.36, zi, zf, T(c.teto), { cast: false });
    const fundo = new THREE.Mesh(new THREE.PlaneGeometry(ax1 - ax0, 3.2), new THREE.MeshBasicMaterial({ map: c.interior, color: 0xcfc6bf }));
    fundo.position.set((ax0 + ax1) / 2, FY + 1.6, zi); g.add(fundo);
    B(g, ax0 + 0.5, ax1 - 0.5, FY, 0.55, zi + 0.12, zi + 0.7, woodM);                 // balcão
    B(g, ax0 + 0.5, ax1 - 0.5, 0.55, 0.62, zi + 0.08, zi + 0.74, T(c.trim));
    // vitrine: rodapé de madeira, montantes, travessa e vidro
    const wx0 = c.vit[0], wx1 = c.vit[1];
    B(g, wx0, wx1, FY, 0.9, zf - 0.18, zf - 0.04, woodM, { tile: 0.8 });
    B(g, wx0 - 0.08, wx1 + 0.08, 0.9, 0.98, zf - 0.2, zf - 0.02, trimM);
    B(g, wx0 - 0.08, wx1 + 0.08, 3.22, 3.36, zf - 0.2, zf - 0.02, trimM);
    B(g, wx0 - 0.08, wx1 + 0.08, 2.5, 2.57, zf - 0.14, zf - 0.04, trimM);
    const nm = Math.max(2, Math.round((wx1 - wx0) / 1.7));
    for (let i = 0; i <= nm; i++) { const x = wx0 + (wx1 - wx0) * i / nm; B(g, x - 0.045, x + 0.045, 0.9, 3.3, zf - 0.17, zf - 0.04, trimM); }
    const vidro = new THREE.Mesh(new THREE.PlaneGeometry(wx1 - wx0, 2.3), new THREE.MeshBasicMaterial({ color: 0xd8d0ff, transparent: true, opacity: 0.1, depthWrite: false }));
    vidro.position.set((wx0 + wx1) / 2, 2.1, zf - 0.1); g.add(vidro);
    // itens na mesa de exposição
    c.itens(g, wx0 + 0.5, wx1 - 0.5, zi + 0.42);
    // porta recuada
    const [d0, d1] = c.porta, dm = T(c.portaCor, { map: madeira });
    B(g, d0 - 0.1, d1 + 0.1, FY, 2.75, zf - 0.28, zf - 0.04, trimM);
    B(g, d0, d1, FY, 2.65, zf - 0.34, zf - 0.22, dm);
    const pv = new THREE.Mesh(new THREE.PlaneGeometry(d1 - d0 - 0.36, 1.45), Basic('#ffd49a')); pv.position.set((d0 + d1) / 2, 1.78, zf - 0.205); g.add(pv);
    B(g, d1 - 0.22, d1 - 0.16, 1.1, 1.3, zf - 0.4, zf - 0.34, T('#e8c070'), { cast: false });   // maçaneta
    // letreiro (faixa) + cavalete de luz
    const sx0 = c.sign[0], sx1 = c.sign[1];
    const fl = T('#2a1a30'), signM = new THREE.MeshToonMaterial({ map: c.signTex, gradientMap: grad, emissive: 0xffffff, emissiveMap: c.signTex, emissiveIntensity: 0.55 });
    B(g, sx0, sx1, 3.5, 4.38, zf, zf + 0.16, [fl, fl, fl, fl, signM, fl]);
    // toldo 3D listrado com bambolinas arredondadas
    toldo(g, c.toldo);
    // placa de bandeira (perpendicular à fachada) pendurada em braço de ferro
    const bx = c.blade.x; const ferro = T('#2a2236');
    B(g, bx - 0.03, bx + 0.03, 4.05, 4.12, zf, zf + 1.15, ferro); B(g, bx - 0.02, bx + 0.02, 3.2, 4.05, zf + 0.5, zf + 0.54, ferro, { cast: false });
    const bm = new THREE.MeshToonMaterial({ map: c.blade.tex, gradientMap: grad, emissive: 0xffffff, emissiveMap: c.blade.tex, emissiveIntensity: 0.45 }), bs = T(c.trim);
    B(g, bx - 0.05, bx + 0.05, 3.1, 3.95, zf + 0.2, zf + 1.05, [bm, bm, bs, bs, bs, bs]);
    // janelas dos andares de cima (molduras com relevo, floreiras, venezianas)
    c.andares.forEach((y0, fi) => {
      const n = c.janelas; for (let i = 0; i < n; i++) {
        const wx = x0 + 0.38 + (x1 - x0 - 0.76) * (i + 0.5) / n, wy0 = y0, wy1 = y0 + 1.55;
        B(g, wx - 0.64, wx + 0.64, wy0 - 0.06, wy1 + 0.1, zf, zf + 0.1, trimM);
        const acesa = ((fi * 7 + i * 3 + c.seed) % 3) !== 0;
        const gm = acesa ? Basic(c.luzJanela) : T('#2b2f5a', { emissive: 0x161a3a });
        B(g, wx - 0.5, wx + 0.5, wy0, wy1, zf + 0.1, zf + 0.13, gm, { cast: false, recv: false });
        B(g, wx - 0.03, wx + 0.03, wy0, wy1, zf + 0.12, zf + 0.17, trimM); B(g, wx - 0.5, wx + 0.5, wy0 + 0.72, wy0 + 0.78, zf + 0.12, zf + 0.17, trimM);
        B(g, wx - 0.78, wx + 0.78, wy0 - 0.16, wy0 - 0.04, zf, zf + 0.32, trimM);                     // peitoril
        if (i % 2 === 0) { B(g, wx - 0.7, wx + 0.7, wy0 - 0.4, wy0 - 0.16, zf + 0.06, zf + 0.34, T(c.flor.caixa)); for (let k = 0; k < 6; k++) esf(g, 0.11, T(c.flor.cor[k % c.flor.cor.length]), wx - 0.55 + k * 0.22, wy0 - 0.1, zf + 0.2); }
        else { B(g, wx - 0.98, wx - 0.52, wy0 - 0.04, wy1 + 0.06, zf, zf + 0.06, T(c.veneziana)); B(g, wx + 0.52, wx + 0.98, wy0 - 0.04, wy1 + 0.06, zf, zf + 0.06, T(c.veneziana)); }
      }
    });
    // telhado: platibanda, caixa d'água e chaminé (silhueta)
    c.telhado(g, x0, x1, h + 0.55, zb);
    // luz interna quente (sem sombra): mancha de luz saindo pela vitrine na calçada
    const pl = new THREE.PointLight(0xffc27a, c.luzInt, 7, 2); pl.position.set((wx0 + wx1) / 2, 2.4, zi + 0.7); g.add(pl);
    return g;
  }

  function toldo(g, t) {
    const { x0, x1, yTop, yFront, prof, c1, c2, zf } = t;
    const n = Math.round((x1 - x0) / 0.5), sw = (x1 - x0) / n, ang = Math.atan2(yTop - yFront, prof), len = Math.hypot(prof, yTop - yFront);
    const m1 = T(c1), m2 = T(c2);
    for (let i = 0; i < n; i++) {
      const mat = i % 2 ? m2 : m1, x = x0 + sw * (i + 0.5);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.05, len), mat); slab.position.set(x, (yTop + yFront) / 2, zf + prof / 2); slab.rotation.x = ang; slab.castShadow = slab.receiveShadow = true; g.add(slab);
      const sh = new THREE.Shape(); sh.moveTo(-sw / 2, 0); sh.lineTo(sw / 2, 0); sh.lineTo(sw / 2, -0.2); sh.absarc(0, -0.2, sw / 2, 0, Math.PI, true); sh.lineTo(-sw / 2, 0);
      const val = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }), mat); val.position.set(x, yFront + 0.02, zf + prof); val.castShadow = val.receiveShadow = true; g.add(val);
    }
    // laterais (bochechas triangulares) e hastes
    for (const xe of [x0, x1]) {
      const sh = new THREE.Shape(); sh.moveTo(0, yTop); sh.lineTo(prof, yFront); sh.lineTo(0, yFront - 0.02); sh.lineTo(0, yTop);
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }); geo.rotateY(-Math.PI / 2);
      const m = new THREE.Mesh(geo, m1); m.position.set(xe + 0.02, 0, zf); m.castShadow = true; g.add(m);
    }
    const ferro = T('#2a2236');
    for (let i = 0; i <= 4; i++) { const x = x0 + (x1 - x0) * i / 4; const r = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, len + 0.1), ferro); r.position.set(x, (yTop + yFront) / 2 - 0.05, zf + prof / 2); r.rotation.x = ang; g.add(r); }
  }

  const itensPadaria = (g, xa, xb, z) => {
    const cores = ['#c8803c', '#e0a050', '#a4602c', '#d89048'];
    for (let i = 0; i < 16; i++) { const x = xa + (xb - xa) * (i + R() * 0.5) / 16, row = i % 2; esf(g, 0.14, T(cores[(R() * 4) | 0]), x, 0.74 + 0.0, z + (row ? 0.12 : -0.08), 1.3, 0.8, 0.9); }
    for (let i = 0; i < 5; i++) { const x = xa + (xb - xa) * (i + 0.5) / 5; B(g, x - 0.22, x + 0.22, 0.62, 0.7, z - 0.25, z + 0.28, T('#f6e2c8')); esf(g, 0.12, T('#e0a050'), x + 0.06, 0.78, z, 1.5, 0.8, 1); }
    // bolo com cobertura de morango
    cil(g, 0.2, 0.2, 0.12, T('#f6dcdc'), xa + 0.4, 0.76, z + 0.2, 20); cil(g, 0.2, 0.2, 0.04, T('#d84a6a'), xa + 0.4, 0.84, z + 0.2, 20);
  };
  const itensLivraria = (g, xa, xb, z) => {
    const cores = ['#c8443c', '#e8a63a', '#2a3a7a', '#e87a5a', '#f2e4c8', '#8a2a4a', '#5a4a9a'];
    let x = xa; let k = 0;
    while (x < xb - 0.3) { const n = 3 + ((R() * 4) | 0), w = 0.34 + R() * 0.12; for (let i = 0; i < n; i++) { B(g, x - w / 2 + R() * 0.03, x + w / 2, 0.62 + i * 0.07, 0.62 + i * 0.07 + 0.065, z - 0.17, z + 0.17, T(cores[(R() * cores.length) | 0])); } x += w + 0.22 + R() * 0.2; k++; }
    for (let i = 0; i < 6; i++) { const bx = xa + (xb - xa) * (i + 0.5) / 6; if (i % 2) continue; B(g, bx - 0.14, bx + 0.14, 1.1, 1.38, z - 0.2, z + 0.2, T(cores[i % 7])); }
  };

  const telhadoSimples = (tipo) => (g, x0, x1, y, zb) => {
    const m = T('#7a4a5a', { map: tijolo }), c = T('#4a3248');
    if (tipo === 'padaria') { B(g, x0 + 1.2, x0 + 2.0, y, y + 1.7, zb + 1.4, zb + 2.2, m, { tile: 0.6 }); B(g, x0 + 1.1, x0 + 2.1, y + 1.7, y + 1.85, zb + 1.3, zb + 2.3, c); B(g, x1 - 3.0, x1 - 1.0, y, y + 1.5, zb + 1.5, zb + 3.0, T('#8a5a60')); }
    else { cil(g, 0.9, 0.9, 1.2, T('#6a4050'), x0 + 3.0, y + 0.6, zb + 2.2, 16); cil(g, 0.95, 0.0, 0.7, c, x0 + 3.0, y + 1.55, zb + 2.2, 16); B(g, x1 - 2.4, x1 - 1.6, y, y + 1.9, zb + 1.5, zb + 2.3, m, { tile: 0.6 }); }
  };

  const lojaP = loja({
    x0: -9.4, x1: -0.4, ax0: -8.3, ax1: -1.0, vit: [-6.55, -1.08], porta: [-8.0, -6.85], sign: [-8.2, -1.1], h: 7.3, zf: ZF, zb: -12, seed: 1,
    wall: '#eaa68e', trim: '#f8e4ca', base: '#c86a68', wood: '#a65a40', piso: '#d4a074', teto: '#f2d4ac', portaCor: '#9a3c44', veneziana: '#c8504a', luzJanela: '#ffd08a', luzInt: 9,
    interior: TX.interiorPadaria(), itens: itensPadaria, telhado: telhadoSimples('padaria'),
    signTex: TX.letreiroTex('PADARIA', { fundo: '#6a2038', cor: '#ffe9c4', contorno: '#2a0e1c', ornamento: (g, w, h) => { for (const x of [110, w - 110]) { g.fillStyle = '#e0a050'; g.beginPath(); g.ellipse(x, h / 2, 54, 26, 0.4, 0, 7); g.fill(); g.strokeStyle = '#7a3a1c'; g.lineWidth = 5; g.stroke(); for (let q = -1; q <= 1; q++) { g.beginPath(); g.moveTo(x + q * 18 - 8, h / 2 - 16); g.lineTo(x + q * 18 + 8, h / 2 + 14); g.stroke(); } } } }),
    toldo: { x0: -8.55, x1: -0.85, yTop: 3.55, yFront: 2.85, prof: 1.65, c1: '#c2384c', c2: '#f6e6cc', zf: ZF },
    blade: { x: -0.75, tex: TX.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#6a2038'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffe9c4'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#e0a050'; g.beginPath(); g.ellipse(128, 118, 78, 36, -0.5, 0, 7); g.fill(); g.strokeStyle = '#7a3a1c'; g.lineWidth = 7; g.stroke(); for (let q = -1; q <= 1; q++) { g.beginPath(); g.moveTo(128 + q * 26 - 14, 96); g.lineTo(128 + q * 26 + 14, 140); g.stroke(); } g.fillStyle = '#ffe9c4'; g.font = '700 40px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText('PÃO', 128, 214); }) },
    andares: [5.15], janelas: 4, flor: { caixa: '#7a3a44', cor: ['#e8604a', '#f2a03a', '#e8708a'] },
  });

  const lojaL = loja({
    x0: 0.4, x1: 9.8, ax0: 1.0, ax1: 8.4, vit: [1.08, 6.75], porta: [7.1, 8.25], sign: [1.1, 8.3], h: 9.4, zf: ZF, zb: -12, seed: 2,
    wall: '#8c4c78', trim: '#f2dcb4', base: '#5a2e4c', wood: '#7a3a3c', piso: '#8a5a48', teto: '#4a2a52', portaCor: '#c0503c', veneziana: '#d8643c', luzJanela: '#ffc77a', luzInt: 8,
    interior: TX.interiorLivraria(), itens: itensLivraria, telhado: telhadoSimples('livraria'),
    signTex: TX.letreiroTex('LIVRARIA', { fundo: '#232a58', cor: '#f6d27a', contorno: '#0e1230', ornamento: (g, w, h) => { for (const x of [120, w - 120]) { g.fillStyle = '#c8443c'; g.fillRect(x - 40, h / 2 - 28, 36, 56); g.fillStyle = '#f2e4c8'; g.fillRect(x - 2, h / 2 - 28, 36, 56); g.strokeStyle = '#0e1230'; g.lineWidth = 5; g.strokeRect(x - 40, h / 2 - 28, 76, 56); g.beginPath(); g.moveTo(x - 2, h / 2 - 28); g.lineTo(x - 2, h / 2 + 28); g.stroke(); } } }),
    toldo: { x0: 0.85, x1: 8.6, yTop: 3.55, yFront: 2.85, prof: 1.65, c1: '#e0a030', c2: '#6a2a58', zf: ZF },
    blade: { x: 0.95, tex: TX.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#232a58'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f6d27a'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#f2e4c8'; g.beginPath(); g.moveTo(128, 90); g.quadraticCurveTo(80, 70, 40, 84); g.lineTo(40, 168); g.quadraticCurveTo(80, 154, 128, 176); g.quadraticCurveTo(176, 154, 216, 168); g.lineTo(216, 84); g.quadraticCurveTo(176, 70, 128, 90); g.fill(); g.strokeStyle = '#0e1230'; g.lineWidth = 6; g.stroke(); g.beginPath(); g.moveTo(128, 90); g.lineTo(128, 176); g.stroke(); g.fillStyle = '#f6d27a'; g.font = '700 34px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText('LIVROS', 128, 222); }) },
    andares: [5.2, 7.7], janelas: 4, flor: { caixa: '#4a2a52', cor: ['#f2a03a', '#e8708a', '#f6d27a'] },
  });

  // fresta entre as duas lojas (beco escuro com calha)
  B(mundo, -0.4, 0.4, 0, 12, -12, ZF - 0.6, T('#1e1a38'), { cast: false });
  cil(mundo, 0.06, 0.06, 9.4, T('#3a3450'), 0.0, 4.7, ZF - 0.52, 10);

  // ------------------------------------------------------------------ prédios de fundo (fila baixa e skyline na névoa)
  const paleta = ['#d8a090', '#b8788a', '#c89a6a', '#9a7aa8', '#e0b090', '#a86a7a', '#8a8ac0', '#d0a8a0', '#c0805a'];
  function filler(x0, x1, h, cor, seed, z0 = ZF, zb = -14, cols = 0, acesas = 0.35, base = true) {
    const w = x1 - x0, nc = cols || Math.max(2, Math.round(w / 1.8)), nr = Math.max(2, Math.round((h - 3.4) / 2.6));
    const { map, emissiveMap } = TX.fachadaTex(seed, { cols: nc, rows: nr, parede: '#f2e8ec', acesas });
    const front = new THREE.MeshToonMaterial({ color: cor, gradientMap: grad, map, emissive: 0xffffff, emissiveMap, emissiveIntensity: 1 });
    const side = wallTex(cor), top = T('#4a3a58');
    // andares: textura de janelas ocupa só a parte de cima; térreo = loja fechada
    B(mundo, x0, x1, 3.4 + FY, h, zb, z0, [side, side, top, top, front, side]);
    B(mundo, x0, x1, FY, 3.4 + FY, zb, z0 + 0.02, wallTex(cor), { tile: 3 });
    // cortina de enrolar da loja fechada + faixa
    B(mundo, x0 + 0.5, x1 - 0.5, FY, 2.7, z0 - 0.06, z0, T('#5a4866'), { tile: 0.5 });
    for (let y = 0.4; y < 2.6; y += 0.18) B(mundo, x0 + 0.5, x1 - 0.5, y, y + 0.025, z0 - 0.08, z0 - 0.06, T('#3a2c4a'), { cast: false });
    B(mundo, x0 - 0.06, x1 + 0.06, h - 0.12, h + 0.2, zb, z0 + 0.4, T('#efdcc8'));
  }
  const xr = [[-9.4, -1], [0.4, 1]]; // referência
  let x = -9.6; let i = 0;
  while (x > -64) { const w = 4.6 + R() * 3; filler(x - w, x, 8 + R() * 5, paleta[i % paleta.length], 100 + i, ZF + (R() - 0.5) * 0.5); x -= w; i++; }
  x = 9.9; i = 20;
  while (x < 64) { const w = 4.6 + R() * 3; filler(x, x + w, 8 + R() * 5, paleta[i % paleta.length], 100 + i, ZF + (R() - 0.5) * 0.5); x += w; i++; }
  // skyline distante (vira silhueta na névoa)
  for (let k = 0; k < 18; k++) {
    const w = 6 + R() * 8, xx = -80 + k * 9 + R() * 4, h = 16 + R() * 26, zz = -26 - R() * 24;
    const { map, emissiveMap } = TX.fachadaTex(300 + k, { cols: Math.round(w / 1.6), rows: Math.round(h / 2.6), parede: '#d8cce4', acesas: 0.28 });
    const fm = new THREE.MeshToonMaterial({ color: paleta[(k * 5) % paleta.length], gradientMap: grad, map, emissive: 0xffffff, emissiveMap, emissiveIntensity: 1 }), sm = T('#6a5a8a');
    B(mundo, xx, xx + w, 0, h, zz - 14, zz, [sm, sm, sm, sm, fm, sm], { cast: false, recv: false });
  }

  // ------------------------------------------------------------------ poste de luz (luz quente real com sombra)
  const ferro = T('#2a2236'), ferroC = T('#3a3050');
  const px = 2.55, pz = -1.98;
  cil(mundo, 0.2, 0.26, 0.28, ferro, px, FY + 0.14, pz, 12); cil(mundo, 0.12, 0.2, 0.3, ferroC, px, FY + 0.43, pz, 12); cil(mundo, 0.065, 0.085, 3.05, ferroC, px, FY + 1.95, pz, 10);
  cil(mundo, 0.13, 0.13, 0.06, ferro, px, FY + 1.0, pz, 12); cil(mundo, 0.1, 0.1, 0.05, ferro, px, FY + 3.45, pz, 12);
  const arm = new THREE.CatmullRomCurve3([new THREE.Vector3(px, 3.52, pz), new THREE.Vector3(px - 0.15, 3.78, pz - 0.1), new THREE.Vector3(px - 0.6, 3.82, pz - 0.2), new THREE.Vector3(LAMPADA.x + 0.12, 3.62, LAMPADA.z - 0.05)]);
  const braco = new THREE.Mesh(new THREE.TubeGeometry(arm, 24, 0.045, 8), ferroC); braco.castShadow = false; mundo.add(braco);
  // lanterna: chapéu, vidro emissivo, base
  const lan = new THREE.Group(); lan.position.set(LAMPADA.x, 0, LAMPADA.z); mundo.add(lan);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.2, 6), ferro); hat.position.y = 3.62; hat.castShadow = false; lan.add(hat);
  cil(lan, 0.05, 0.05, 0.14, ferro, 0, 3.78, 0, 8).castShadow = false;
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.19, 0.34, 6), Basic('#ffcf86')); glass.position.y = 3.43; lan.add(glass);
  cil(lan, 0.2, 0.2, 0.05, ferro, 0, 3.24, 0, 6).castShadow = false;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.brilhoTex('255,176,96'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.55, fog: false }));
  halo.position.set(LAMPADA.x, 3.45, LAMPADA.z); halo.scale.set(3.2, 3.2, 1); mundo.add(halo);

  const spot = new THREE.SpotLight(0xffc680, 26, 14, Math.PI / 4.6, 0.7, 2);
  spot.position.copy(LAMPADA); spot.target.position.set(0.25, 0.7, -3.1); spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048); spot.shadow.camera.near = 0.6; spot.shadow.camera.far = 14; spot.shadow.bias = -0.0006; spot.shadow.normalBias = 0.025; spot.shadow.radius = 3.5;
  mundo.add(spot, spot.target); luzes.spot = spot;
  const pontual = new THREE.PointLight(0xffb870, 3.5, 7, 2); pontual.position.set(LAMPADA.x, 3.2, LAMPADA.z); mundo.add(pontual); luzes.pontual = pontual;

  // feixe volumétrico: cone aditivo com fade nas bordas (fresnel) e mais forte perto da lanterna
  {
    const comp = 3.9, cone = new THREE.ConeGeometry(2.3, comp, 48, 1, true); cone.translate(0, -comp / 2, 0);
    const pos = cone.attributes.position, ax = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) ax[i] = clamp01(1 + pos.getY(i) / comp);
    cone.setAttribute('ax', new THREE.BufferAttribute(ax, 1)); cone.rotateX(-Math.PI / 2);
    const feixe = new THREE.Mesh(cone, new THREE.ShaderMaterial({
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
      vertexShader: 'attribute float ax; varying vec3 vN; varying vec3 vV; varying float vA; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); vA = ax; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec3 vN; varying vec3 vV; varying float vA; void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = pow(f, 2.2) * (0.02 + 0.24 * vA * vA); gl_FragColor = vec4(vec3(1.0, 0.66, 0.34) * a, 1.0); }',
    }));
    feixe.position.copy(LAMPADA); feixe.lookAt(spot.target.position); mundo.add(feixe);
  }

  // postes distantes (só emissivos + halo; dão ritmo à rua e profundidade)
  for (const xx of [-10.5, -19, 15, 24]) {
    cil(mundo, 0.07, 0.09, 3.6, ferroC, xx, FY + 1.8, -1.98, 8); cil(mundo, 0.2, 0.2, 0.34, Basic('#ffcf86'), xx, FY + 3.7, -1.98, 6);
    const h2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.brilhoTex('255,176,96'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.55 })); h2.position.set(xx, 3.85, -1.98); h2.scale.set(2.6, 2.6, 1); mundo.add(h2);
  }

  // ------------------------------------------------------------------ postes extras + guirlandas + pendentes (paralaxe e bokeh quente)
  const haloM = new THREE.SpriteMaterial({ map: TX.brilhoTex('255,176,96'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.42, fog: false });
  const bulbM = Basic('#ffcf86');
  const bulbo = (x, y, z, r = 0.06, halo = 0.6) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), bulbM); m.position.set(x, y, z); mundo.add(m); const h = new THREE.Sprite(haloM); h.position.set(x, y, z); h.scale.set(halo, halo, 1); mundo.add(h); };
  const posteSimples = (xx, luz) => {
    cil(mundo, 0.2, 0.26, 0.28, ferro, xx, FY + 0.14, -1.98, 12); cil(mundo, 0.12, 0.2, 0.3, ferroC, xx, FY + 0.43, -1.98, 12); cil(mundo, 0.065, 0.085, 3.05, ferroC, xx, FY + 1.95, -1.98, 10);
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(xx, 3.5, -1.98), new THREE.Vector3(xx - 0.1, 3.8, -2.02), new THREE.Vector3(xx - 0.5, 3.85, -2.1), new THREE.Vector3(xx - 0.72, 3.66, -2.14)]);
    const t = new THREE.Mesh(new THREE.TubeGeometry(c, 20, 0.045, 8), ferroC); mundo.add(t);
    const h = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.18, 6), ferro); h.position.set(xx - 0.75, 3.82, -2.14); mundo.add(h);
    const g2 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.3, 6), Basic('#ffcf86')); g2.position.set(xx - 0.75, 3.55, -2.14); mundo.add(g2);
    const hs = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.brilhoTex('255,176,96'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.6, fog: false })); hs.position.set(xx - 0.75, 3.55, -2.14); hs.scale.set(2.6, 2.6, 1); mundo.add(hs);
    if (luz) { const pl = new THREE.PointLight(0xffb870, 2.2, 7, 2); pl.position.set(xx - 0.75, 3.3, -2.14); mundo.add(pl); }
  };
  posteSimples(-5.0, true); posteSimples(7.0, false);
  // guirlanda de lâmpadas entre os postes (catenária)
  const festao = (xa, ya, xb, yb, sag, passo = 0.6) => { const n = Math.max(2, Math.round(Math.abs(xb - xa) / passo)); for (let i = 0; i <= n; i++) { const u = i / n; bulbo(xa + (xb - xa) * u, ya + (yb - ya) * u - sag * 4 * u * (1 - u), -1.98, 0.055, 0.55); } };
  festao(-10.5, 3.8, -5.0, 3.85, 0.4); festao(-5.0, 3.85, 2.55, 3.55, 0.45); festao(2.55, 3.55, 7.0, 3.85, 0.4); festao(7.0, 3.85, 15, 3.8, 0.5);
  // lâmpadas pendentes sob os toldos (viram bokeh quente atrás do Polo no macro)
  [[-2.2, 1.7], [-1.5, 2.2], [-1.05, 1.55], [1.1, 1.75], [1.6, 2.25], [2.1, 1.6], [2.7, 2.05], [3.4, 1.7], [4.2, 2.2]].forEach(([x, y]) => { B(mundo, x - 0.006, x + 0.006, y, 3.3, -4.36, -4.34, ferro, { cast: false, recv: false }); bulbo(x, y, -4.35, 0.075, 0.8); });

  // ------------------------------------------------------------------ mobiliário urbano
  // banco (ripas de madeira + pés de ferro) encostado na Livraria
  { const g = new THREE.Group(); g.position.set(4.7, FY, -4.35); mundo.add(g); const wm = T('#b8643c', { map: madeira });
    for (let i = 0; i < 4; i++) B(g, -0.85, 0.85, 0.42 + 0.0, 0.47, -0.22 + i * 0.145, -0.22 + i * 0.145 + 0.12, wm);
    for (let i = 0; i < 3; i++) B(g, -0.85, 0.85, 0.62 + i * 0.16, 0.7 + i * 0.16, -0.27, -0.23, wm);
    for (const sx of [-0.75, 0.75]) { B(g, sx - 0.03, sx + 0.03, 0, 0.45, -0.2, -0.15, ferro); B(g, sx - 0.03, sx + 0.03, 0, 0.45, 0.28, 0.33, ferro); B(g, sx - 0.03, sx + 0.03, 0.44, 0.5, -0.25, 0.34, ferro); B(g, sx - 0.03, sx + 0.03, 0.45, 1.0, -0.28, -0.24, ferro); } }
  // lixeira, hidrante, balizas
  cil(mundo, 0.24, 0.2, 0.7, T('#c8584c'), 3.3, FY + 0.35, -2.2, 14); cil(mundo, 0.26, 0.26, 0.06, ferro, 3.3, FY + 0.72, -2.2, 14);
  { cil(mundo, 0.13, 0.15, 0.5, T('#c8382c'), 5.9, FY + 0.25, -2.15, 12); cil(mundo, 0.1, 0.1, 0.12, T('#c8382c'), 5.9, FY + 0.56, -2.15, 12); esf(mundo, 0.1, T('#c8382c'), 5.9, FY + 0.66, -2.15); }
  for (const bx of [-8, -6.2, -1.6, 5.4, 7.2]) { cil(mundo, 0.06, 0.06, 0.62, T('#e8a63a'), bx, FY + 0.31, -2.0, 10); cil(mundo, 0.062, 0.062, 0.08, T('#f6efe4'), bx, FY + 0.5, -2.0, 10); }
  // árvores de rua (copa low-poly em coral / ocre / vinho — nunca verde)
  const arvore = (ax, cores, esc = 1) => {
    const g = new THREE.Group(); g.position.set(ax, FY, -2.2); g.scale.setScalar(esc); mundo.add(g);
    cil(g, 0.1, 0.16, 2.6, T('#6a4034'), 0, 1.3, 0, 8);
    cil(g, 0.5, 0.55, 0.06, T('#4a3248'), 0, 0.03, 0, 12);
    [[0, 3.3, 0, 1.15], [0.8, 3.0, 0.3, 0.8], [-0.75, 3.1, -0.2, 0.85], [0.1, 3.95, 0.1, 0.8], [0.0, 2.9, 0.75, 0.7]].forEach(([x, y, z, r], k) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), T(cores[k % cores.length], {  })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m);
    });
  };
  arvore(-6.5, ['#d9704a', '#e8a03a', '#b8486a']); arvore(7.6, ['#e8a03a', '#d9704a', '#9a3a5a'], 1.1); arvore(-16, ['#b8486a', '#e8a03a', '#d9704a'], 1.2);

  // ------------------------------------------------------------------ luzes de ambiente
  const hemi = new THREE.HemisphereLight(0x5a60b8, 0x3a2848, 0.85); scene.add(hemi); luzes.hemi = hemi;
  const lua = new THREE.DirectionalLight(0x7a86d8, 0.55); lua.position.set(-6, 9, 9); lua.target.position.set(0, 1, -3); scene.add(lua, lua.target); luzes.lua = lua;
  const calor = new THREE.PointLight(0xff9e60, 1.3, 10, 2); calor.position.set(-4.0, 1.9, -4.8); scene.add(calor); luzes.calor = calor;   // reflexo da vitrine da Padaria na calçada

  // sombra de contato do Polo (AO falso, soma-se à sombra real)
  const contato = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: TX.sombraTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  contato.rotation.x = -Math.PI / 2; contato.renderOrder = 2; scene.add(contato);

  return { scene, luzes, spot, contato, sky };
}

const clamp01 = v => Math.max(0, Math.min(1, v));

// Auditoria "zero verde": percorre materiais e reporta qualquer cor com matiz verde (G > R e G > B, ou hue 70°–170° saturado).
export function auditarVerde(scene) {
  const ruins = [], c = new THREE.Color(), hsl = {};
  const checa = (nome, col) => { if (!col) return; col.getHSL(hsl, THREE.SRGBColorSpace); const verde = col.g > col.r * 1.02 && col.g > col.b * 1.02; const h = hsl.h * 360; if (verde || (h > 70 && h < 170 && hsl.s > 0.12 && hsl.l > 0.04)) ruins.push(`${nome}: #${col.getHexString()} (h=${h | 0})`); };
  const vistos = new Set();
  scene.traverse(o => {
    for (const m of [].concat(o.material || [])) { if (vistos.has(m)) continue; vistos.add(m); checa(m.type, m.color); checa(m.type + '.emissive', m.emissive); if (m.uniforms) for (const k in m.uniforms) if (m.uniforms[k].value?.isColor) checa('shader.' + k, m.uniforms[k].value); }
    if (o.isLight) checa(o.type, o.color); if (o.isLight && o.groundColor) checa('hemi.ground', o.groundColor);
  });
  if (scene.fog) checa('fog', scene.fog.color);
  return ruins;
}
