// Kit de construção compartilhado por todos os cenários 3D (Cidade do Polo 3D).
// 1 unidade = 1 metro. Tudo aqui é determinístico (RNG com semente) e SEM VERDE.
// Cada cenário chama criarKit(seed) uma vez e usa os helpers (caixa, plano, cilindro, esfera, caixa arredondada, halo, bulbo...).
import * as THREE from 'three';
import * as TX from '../src/texturas.js';

export const clamp01 = v => Math.max(0, Math.min(1, v));
export const lerpCor = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), clamp01(k)).getHexString();

let _grad = null;
export const gradToon = () => (_grad = _grad || TX.gradienteToon());

export function criarKit(seed = 1) {
  const grad = gradToon();
  const R = TX.mulberry(seed);
  // o.pbr = dica de superfície para o Visual v3 ('metal' | 'marmore' | 'parede' | 'ladrilho' | 'esmalte' | ...; ver materiais_pbr.js). Fica em material.userData e NÃO muda nada no modo v2.
  const T = (color, o = {}) => { const { pbr, ...resto } = o; const m = new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: grad }, resto)); if (pbr) m.userData.pbr = pbr; return m; };
  const Basic = (color, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color }, o));
  const Emis = (map, k = 0.55) => new THREE.MeshToonMaterial({ map, gradientMap: grad, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: k });

  const scaleUV = (geo, w, h, d, tile) => {
    const uv = geo.attributes.uv; const f = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let i = 0; i < uv.count; i++) { const [a, b] = f[(i / 4) | 0]; uv.setXY(i, uv.getX(i) * a / tile, uv.getY(i) * b / tile); }
  };
  // caixa por limites: x0..x1, y0..y1, z0..z1 (o.tile = metros por repetição da textura)
  const B = (parent, x0, x1, y0, y1, z0, z1, mat, o = {}) => {
    const w = x1 - x0, h = y1 - y0, d = z1 - z0, geo = new THREE.BoxGeometry(w, h, d);
    if (o.tile) scaleUV(geo, w, h, d, o.tile);
    const m = new THREE.Mesh(geo, mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false; parent.add(m); return m;
  };
  // plano horizontal (olhando para cima) em y
  const plano = (parent, x0, x1, z0, z1, y, mat, tile) => {
    const w = x1 - x0, d = z1 - z0, geo = new THREE.PlaneGeometry(w, d); geo.rotateX(-Math.PI / 2);
    if (tile) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * d / tile); }
    const m = new THREE.Mesh(geo, mat); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; parent.add(m); return m;
  };
  // plano vertical: normal para +z (rot Y para outras paredes), centro (x,y,z), largura w, altura h
  const painel = (parent, w, h, mat, x, y, z, rotY = 0, o = {}) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = rotY;
    m.castShadow = !!o.cast; m.receiveShadow = o.recv !== false; parent.add(m); return m;
  };
  const cil = (parent, r0, r1, h, mat, x, y, z, seg = 14, o = {}) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg, 1, !!o.aberto), mat); m.position.set(x, y, z);
    m.castShadow = o.cast !== false; m.receiveShadow = true; parent.add(m); return m;
  };
  const esf = (parent, r, mat, x, y, z, sx = 1, sy = 1, sz = 1, seg = [14, 10]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg[0], seg[1]), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz);
    m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  const cone = (parent, r, h, mat, x, y, z, seg = 12) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const tubo = (parent, pts, r, mat, seg = 24, cast = true) => {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, seg, r, 8), mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
  };
  const toro = (parent, R_, r, arco, mat, x, y, z, rot = [0, 0, 0], seg = [8, 20]) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(R_, r, seg[0], seg[1], arco), mat); m.position.set(x, y, z); m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  // caixa com cantos arredondados (sofá, almofadas, pães...). Normais analíticas = visual macio no toon.
  const caixaR = (parent, w, h, d, r, mat, x, y, z, o = {}) => {
    const seg = o.seg || 4, geo = new THREE.BoxGeometry(w, h, d, seg, seg, seg), p = geo.attributes.position, n = geo.attributes.normal;
    const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r, v = new THREE.Vector3(), inn = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); inn.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z)));
      v.sub(inn); if (v.lengthSq() > 1e-10) { v.normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r); }
      p.setXYZ(i, inn.x + v.x, inn.y + v.y, inn.z + v.z);
    }
    if (o.tile) scaleUV(geo, w, h, d, o.tile);
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o.rot) m.rotation.set(...o.rot);
    m.castShadow = o.cast !== false; m.receiveShadow = true; parent.add(m); return m;
  };
  // brilho aditivo (halo de lâmpada) e lâmpada emissiva
  const haloMat = (op = 0.5, cor = '255,176,96') => new THREE.SpriteMaterial({ map: TX.brilhoTex(cor), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: op, fog: false });
  const halo = (parent, x, y, z, tam, op = 0.5, cor) => { const s = new THREE.Sprite(haloMat(op, cor)); s.position.set(x, y, z); s.scale.set(tam, tam, 1); parent.add(s); return s; };
  // cone de luz visível (feixe aditivo com fade nas bordas), de (x,y,z) apontando para alvo; ang = abertura (rad), comp = comprimento
  const feixe = (parent, de, alvo, comp, raioFim, forca = 0.2, cor = [1.0, 0.66, 0.34]) => {
    const g = new THREE.ConeGeometry(raioFim, comp, 40, 1, true); g.translate(0, -comp / 2, 0);
    const pos = g.attributes.position, ax = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) ax[i] = clamp01(1 + pos.getY(i) / comp);
    g.setAttribute('ax', new THREE.BufferAttribute(ax, 1)); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
      uniforms: { forca: { value: forca }, cor: { value: new THREE.Vector3(...cor) } },
      vertexShader: 'attribute float ax; varying vec3 vN; varying vec3 vV; varying float vA; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); vA = ax; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform float forca; uniform vec3 cor; varying vec3 vN; varying vec3 vV; varying float vA; void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = pow(f, 2.2) * (0.02 * forca * 5.0 + forca * vA * vA); gl_FragColor = vec4(cor * a, 1.0); }',
    }));
    m.position.set(...de); m.lookAt(...alvo); parent.add(m); return m;
  };
  // planta de vaso: vaso coral, hastes finas e folhas em elipsoide (cores do chamador: ocre/coral/vinho — nunca verde)
  const planta = (parent, x, z, esc, cores, vasoCor = '#d8584a') => {
    const p = new THREE.Group(); p.position.set(x, 0, z); p.scale.setScalar(esc); parent.add(p);
    cil(p, 0.22, 0.15, 0.4, T(vasoCor), 0, 0.2, 0, 16); cil(p, 0.2, 0.2, 0.03, T('#4a3030'), 0, 0.395, 0, 16);
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2 + R(), len = 0.6 + R() * 0.5, tilt = 0.25 + R() * 0.5;
      const tip = [Math.cos(a) * len * Math.sin(tilt), 0.4 + len * Math.cos(tilt), Math.sin(a) * len * Math.sin(tilt)];
      tubo(p, [[0, 0.4, 0], [tip[0] * 0.5, 0.4 + (tip[1] - 0.4) * 0.6, tip[2] * 0.5], tip], 0.012, T('#6a3a30'), 8, false);
      const leaf = esf(p, 0.14, T(cores[i % cores.length]), tip[0], tip[1], tip[2], 1.5, 0.35, 0.9); leaf.rotation.y = -a; leaf.rotation.z = (R() - 0.5) * 0.8;
    }
    return p;
  };
  return { THREE, TX, planta, grad, R, T, Basic, Emis, B, plano, painel, cil, esf, cone, tubo, toro, caixaR, halo, haloMat, feixe, scaleUV };
}

// Auditoria "zero verde" em runtime: materiais, emissivos, uniforms de shader, luzes e névoa.
export function auditarVerde(scene) {
  const ruins = [], hsl = {};
  const checa = (nome, col) => {
    if (!col) return; col.getHSL(hsl, THREE.SRGBColorSpace);
    const verde = col.g > col.r * 1.02 && col.g > col.b * 1.02, h = hsl.h * 360;
    if (verde || (h > 70 && h < 170 && hsl.s > 0.12 && hsl.l > 0.04)) ruins.push(`${nome}: #${col.getHexString()} (h=${h | 0})`);
  };
  const vistos = new Set();
  scene.traverse(o => {
    for (const m of [].concat(o.material || [])) {
      if (vistos.has(m)) continue; vistos.add(m);
      checa(m.type, m.color); checa(m.type + '.emissive', m.emissive);
      if (m.uniforms) for (const k in m.uniforms) { const v = m.uniforms[k].value; if (v?.isColor) checa('shader.' + k, v); }
    }
    if (o.isLight) { checa(o.type, o.color); if (o.groundColor) checa('hemi.ground', o.groundColor); }
  });
  if (scene.fog) checa('fog', scene.fog.color);
  return ruins;
}
