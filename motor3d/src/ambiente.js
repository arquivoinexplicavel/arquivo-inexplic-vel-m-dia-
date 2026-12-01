// Movimento secundário reutilizável (Motor Cinema v2): o mundo 3D respira por trás do personagem. ZERO VERDE e função pura do tempo.
//   vapor      fio de vapor subindo de xícaras (cenário `cafe`: as 3 xícaras das mesas; fontes custom em qualquer cena)
//   particulas poeira/partículas de luz discretas (qualquer cenário), aditivas e quentes, cintilando devagar
//   tunel      luzes e nervuras do túnel correndo nas janelas do `vagao` (à noite; as lâmpadas já existem na cena: aqui só andam em z)
// Como ligar (JSON do episódio):  "cinema": { "ambiente": "auto" }   → cafe: vapor + partículas; vagao (noite): túnel.
//   Por shot:  "ambiente": { "vapor": true, "particulas": { "n": 40, "cor": "#ffe6bf" }, "tunel": { "vel": 11 } }  (false desliga o automático)
//   vapor: true | { fontes: [[x,y,z],...], n: 7, altura: 0.3, vida: 2.6, op: 0.3 };  particulas: true | { n, cor, tam, op, centro:[x,y,z], meia:[x,y,z] }
//   tunel: true | { vel: 11 (m/s), sentido: 1, forcar: false (true = também de dia/entardecer) }
import * as THREE from 'three';

const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7 + 17.13) * 43758.5453; return x - Math.floor(x); };
const frac = (v) => v - Math.floor(v);

let _blob = null;
function blobTex() {   // mancha macia branco-quente (centro opaco → borda transparente)
  if (_blob) return _blob;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  _blob = new THREE.CanvasTexture(c); _blob.colorSpace = THREE.SRGBColorSpace; return _blob;
}

// fontes de vapor padrão por cenário (mundo): topo das xícaras
const FONTES = { cafe: [[-2.43, 0.85, 1.08], [2.37, 0.85, -0.27], [2.52, 0.85, 2.08]] };
const AUTO = { cafe: { vapor: true, particulas: true }, vagao: { tunel: true } };

export function criarAmbiente(cena, modo) {
  const S = cena.scene, A = { vapor: null, part: null };
  const obj = (v, pad) => v === true ? Object.assign({}, pad) : Object.assign({}, pad, v);

  function montarVapor(cfg) {
    const fontes = cfg.fontes || FONTES[cena.nome] || [], g = new THREE.Group(), wisps = [];
    fontes.forEach((p, i) => {
      for (let j = 0; j < cfg.n; j++) {
        const m = new THREE.SpriteMaterial({ map: blobTex(), color: 0xfff4e8, transparent: true, depthWrite: false, opacity: 0, fog: false });
        const sp = new THREE.Sprite(m); sp.renderOrder = 4; g.add(sp);
        wisps.push({ sp, m, p, fase: j / cfg.n + hash(i, j) * 0.07, a: hash(i * 3 + 1, j), b: hash(i * 5 + 2, j) });
      }
    });
    S.add(g); return { g, wisps, cfg };
  }
  function atualizarVapor(V, t) {
    const { altura, vida, op } = V.cfg;
    for (const w of V.wisps) {
      const q = frac(t / vida + w.fase), b = Math.sin(Math.PI * q);
      w.m.opacity = op * Math.pow(b, 1.3) * (1 - 0.35 * q);                                          // entra e some suave
      const sway = 0.016 * (0.5 + q) * Math.sin(2 * Math.PI * (q * 1.4 + w.a * 3)), swz = 0.012 * (0.5 + q) * Math.cos(2 * Math.PI * (q * 1.1 + w.b * 3));
      w.sp.position.set(w.p[0] + (w.a - 0.5) * 0.02 + sway, w.p[1] + 0.01 + q * altura, w.p[2] + (w.b - 0.5) * 0.02 + swz);
      const e = 0.04 + q * 0.08;
      w.sp.scale.set(e * 0.75, e * 1.5, 1);                                                          // fio fino e alto, abre ao subir
    }
  }

  function montarParticulas(cfg) {
    const c = cfg.centro || [cena.palco.x, 1.3, cena.palco.z], m = cfg.meia || [2.2, 1.1, 2.2], n = cfg.n, pos = new Float32Array(n * 3), cor = new Float32Array(n * 3);
    const lim = cena.limites, clampR = (v, r) => r ? Math.max(r[0], Math.min(r[1], v)) : v;
    const base = [];
    for (let i = 0; i < n; i++) base.push([clampR(c[0] + (hash(i, 1) * 2 - 1) * m[0], lim && lim.x), clampR(c[1] + (hash(i, 2) * 2 - 1) * m[1], lim && lim.y), clampR(c[2] + (hash(i, 3) * 2 - 1) * m[2], lim && lim.z)]);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    const mat = new THREE.PointsMaterial({ size: cfg.tam, sizeAttenuation: true, map: blobTex(), color: new THREE.Color(cfg.cor), vertexColors: true, transparent: true, opacity: cfg.op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 5; S.add(pts);
    return { pts, base, pos, cor, geo, cfg, m, c };
  }
  function atualizarParticulas(P, t) {
    const { base, pos, cor, m, c } = P, n = base.length;
    for (let i = 0; i < n; i++) {
      const b = base[i], f = 0.05 + 0.05 * hash(i, 4);                                               // sobe devagar (m/s), embrulha na altura do volume
      const y0 = c[1] - m[1], H = 2 * m[1], y = y0 + ((((b[1] - y0) + f * t) % H) + H) % H;
      pos[i * 3] = b[0] + 0.06 * Math.sin(t * (0.3 + 0.2 * hash(i, 5)) + i); pos[i * 3 + 1] = y; pos[i * 3 + 2] = b[2] + 0.06 * Math.cos(t * (0.25 + 0.2 * hash(i, 6)) + i * 1.7);
      const tw = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t * (0.7 + 0.9 * hash(i, 7)) + hash(i, 8) * 6.28), 2);   // cintila devagar (quase some e volta)
      cor[i * 3] = cor[i * 3 + 1] = cor[i * 3 + 2] = tw;
    }
    P.geo.attributes.position.needsUpdate = true; P.geo.attributes.color.needsUpdate = true;
  }

  // rastros de luz à altura da janela (y 1,05–1,85): as lâmpadas originais do vagão ficam coladas no topo do vidro (y ≈ 1,9), então aqui entram
  // riscos âmbar/coral extras, mais baixos, que cruzam a janela correndo junto. Criados na 1ª vez que o túnel liga; sempre quentes (R > G > B).
  function montarRastros(T) {
    const mats = [new THREE.MeshBasicMaterial({ color: 0xffd9a0, fog: false }), new THREE.MeshBasicMaterial({ color: 0xff9a70, fog: false })], g = new THREE.Group(), span = T.z1 - T.z0;
    for (const side of [-1, 1]) for (let i = 0; i < 26; i++) {
      const len = 0.7 + hash(i, 31 + side) * 2.6, y = 1.05 + hash(i, 32 + side) * 0.8, th = 0.045 + hash(i, 33 + side) * 0.04, z0 = T.z0 + hash(i, 34 + side) * span;
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, th, len), mats[hash(i, 35 + side) < 0.7 ? 0 : 1]); m.position.set(side * 2.99, y, z0); g.add(m);
      T.rastros.push({ o: m, z0 });
    }
    S.add(g); return g;
  }
  function atualizarTunel(T, cfg, t, ativo) {
    const vel = ativo ? (cfg.vel ?? 11) * (cfg.sentido ?? 1) : 0, span = T.z1 - T.z0;
    if (ativo && !T.rastros) { T.rastros = []; T.gr = montarRastros(T); }
    if (T.gr) T.gr.visible = ativo;
    for (const it of [...T.luzes, ...T.nervuras, ...(T.rastros || [])]) { const z = ativo ? (((it.z0 - vel * t - T.z0) % span) + span) % span + T.z0 : it.z0; it.o.position.z = z; }
  }

  // shot.ambiente (+ automático por cenário se cinema.ambiente === "auto"). Chamado a cada quadro, só mexe no que a cena tem.
  return function atualizar(shot, t) {
    const spec = shot.ambiente, auto = modo === 'auto' && spec !== false ? (AUTO[cena.nome] || {}) : {};
    const cfg = Object.assign({}, auto, spec && typeof spec === 'object' ? spec : {});
    // vapor
    if (cfg.vapor && !A.vapor) A.vapor = montarVapor(obj(cfg.vapor, { n: 7, altura: 0.3, vida: 2.6, op: 0.42 }));
    if (A.vapor) { A.vapor.g.visible = !!cfg.vapor; if (cfg.vapor) atualizarVapor(A.vapor, t); }
    // partículas de luz
    if (cfg.particulas && !A.part) A.part = montarParticulas(obj(cfg.particulas, { n: 40, tam: 0.022, op: 0.7, cor: cena.timeOfDay === 'noite' ? '#ffd9a0' : '#fff0d0' }));
    if (A.part) { A.part.pts.visible = !!cfg.particulas; if (cfg.particulas) atualizarParticulas(A.part, t); }
    // túnel do vagão (a cena guarda as referências em scene.userData.tunel)
    const T = S.userData.tunel;
    if (T) { const tc = obj(cfg.tunel || {}, {}); atualizarTunel(T, tc, t, !!cfg.tunel && (cena.timeOfDay === 'noite' || tc.forcar)); }
  };
}
