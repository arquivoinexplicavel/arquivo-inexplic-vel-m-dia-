// Visual v3 do motor3d — salto de qualidade visual (luz física, sombras, materiais PBR, atmosfera e integração do Polo 2D).
// OPT-IN: JSON do episódio  "cinema": { "fluidez": true, "tinta": "auto", "ambiente": "auto", "visual": "v3" }
//         (ou ?visual=v3 / VISUAL=v3 no render3d.js para A/B; ?visual=off força o modo antigo). Sem a flag nada daqui roda: render idêntico ao v2.
//
// O QUE ELE FAZ (cada item é aplicado por cena/horário em `aplicarV3`, uma vez por combinação, e é determinístico):
//   1. Tone mapping ACESFilmic + SRGBColorSpace (main.js liga; a exposição calibrada por cena/horário sai daqui: cena.exposicao).
//   2. Sombras reais: sol (dia/entardecer) E lua (noite) projetam; até 2 spots por cena (poste, lampião, pendente) projetam; tudo recebe.
//      PCFShadowMap — no three r187 o PCFSoftShadowMap foi removido (vira PCFShadowMap com aviso) e o PCF atual já é o suave.
//   3. Materiais PBR procedurais (materiais_pbr.js): Toon → Standard + bump + roughness (+ asfalto/calçada molhados à noite).
//   4. Luz de preenchimento coerente com o horário: HemisphereLight reequilibrada (menos "chapado") + IBL do céu (exterior) ou de um
//      "ambiente de sala" quente (interior), via PMREM. As luzes pontuais/spots quentes que já existem nas luminárias continuam.
//   5. Profundidade atmosférica: FogExp2 (densidade derivada da névoa linear antiga × fator por cena/horário).
//   6. Glow: halo aditivo suave nas lâmpadas/janelas acesas (malhas Basic quentes e claras) que ainda não têm halo. Só cores quentes.
//   7. Polo integrado: sombra projetada alinhada à luz dominante (caster que gira — polo3d.js), sombra RECEBIDA por oclusão (raios até o sol:
//      embaixo de toldo/prédio o cartão escurece e esfria), tintagem do Cinema v2 continua valendo, Lambert sem reflexo de ambiente.
// ZERO VERDE: nenhuma cor nova é criada com G dominante (névoa/halo/ambiente derivam de cores já auditadas; auditoria roda de novo no fim).
import * as THREE from 'three';
import { atualizarMateriais } from './materiais_pbr.js';
import { INTERIOR } from './src/cinema.js';
import * as TX from './src/texturas.js';

// ---------------------------------------------------------------- afinação por horário (+ exceções por cena logo abaixo)
//   expo: multiplicador da exposição (ACES);  hemi/amb/sol: fator sobre HemisphereLight / AmbientLight (luz "rebatida") / sol-lua
//   env: intensidade do IBL;  nevoa: fator sobre a densidade;  glow: opacidade do halo;  sombraPolo: tinta (RGB) do cartão em sombra
const HORA = {
  dia:        { solCor: '#ffd49a', solMix: 0.5, expo: 0.62, poloK: 1.12, hemi: 0.5, ceuBranco: 0.3, amb: 0.30, sol: 1.0, env: 0.55, nevoa: 1.0, glow: 0.0,  sombraPolo: [0.58, 0.66, 0.90] },
  entardecer: { expo: 0.62, poloK: 1.12, hemi: 0.5, ceuBranco: 0.3, amb: 0.30, sol: 1.0, env: 0.55, nevoa: 1.0, glow: 0.30, sombraPolo: [0.62, 0.58, 0.86] },
  noite:      { expo: 0.66, poloK: 1.12, hemi: 0.40, ceuBranco: 0.0, amb: 0.30, sol: 1.0, env: 0.55, nevoa: 1.0, glow: 0.38, sombraPolo: [0.70, 0.70, 0.95] },
};
const INT_CLARO = { dia: { amb: 0.12, hemi: 0.22, env: 0.28, expo: 0.66 }, entardecer: { amb: 0.12, hemi: 0.22, env: 0.28, expo: 0.66 }, noite: { amb: 0.12, hemi: 0.22, env: 0.28, expo: 0.66 } };
const QUENTE = { amb: 0.22, ambCor: '#ffbe84', ambMix: 0.6, hemi: 0.22, env: 0.3, expo: 0.74 };   // interior claro: rebatida creme-quente (o v2 era quente; sem isso o ACES cinzenta)
const INT_QUENTE = { dia: QUENTE, entardecer: QUENTE, noite: QUENTE };
const CENA = {
  // café: devolve o calor/saturação do v2 (luz rebatida laranja em vez de branca + menos IBL azulado) mantendo ladrilho brilhante, madeira PBR e vapor
  cafe: { dia: { amb: 0.5, ambCor: '#ff8a3a', ambMix: 0.9, hemi: 0.3, env: 0.4, expo: 0.85, poloK: 1.3 },
          entardecer: { amb: 0.5, ambCor: '#ff8a3a', ambMix: 0.9, hemi: 0.3, env: 0.4, expo: 0.82, poloK: 1.3 },
          noite: { amb: 0.4, ambCor: '#ff8a3a', ambMix: 0.6, hemi: 0.3, env: 0.4, expo: 0.8, poloK: 1.3 } },
  // interiores claros: menos luz ambiente lavada (o que sobra é a luz das luminárias) = sombras com profundidade e mais saturação
  vagao: { dia: { amb: 0.34, ambCor: '#ffd8b0', ambMix: 0.8, hemi: 0.22, env: 0.3, expo: 0.82 }, entardecer: { amb: 0.34, ambCor: '#ffd8b0', ambMix: 0.8, hemi: 0.22, env: 0.3, expo: 0.82 },
           noite: { amb: 0.12, hemi: 0.22, env: 0.28, expo: 0.7 } },   // fluorescente: de dia/entardecer um creme leve (como o v2); à noite fria, sem calor extra
  hospital: INT_QUENTE, mercado: INT_QUENTE, escola: INT_QUENTE,
  beco: { noite: { nevoa: 1.9, glow: 0.45 }, dia: { nevoa: 1.2 }, entardecer: { nevoa: 1.3 } },
  rua:  { noite: { nevoa: 1.1 }, dia: { sol: [-0.62, 0.5, 0.6], solK: 1.9, solMix: 0.65, expo: 0.66, env: 0.4, hemi: 0.42, poloK: 1.12 } },   // sol ~30° e de frente p/ a fachada (luz quente forte nela) com sombra comprida do Polo/poste para trás-direita
};
const cfgDe = (nome, hora) => Object.assign({}, HORA[hora], (CENA[nome] || {})[hora] || {});

const visivel = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const quente = (c) => c.r >= c.g && c.g >= c.b * 0.9;
const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;

// ---------------------------------------------------------------- IBL (PMREM): céu para exteriores, "sala" quente para interiores
function criarAmbienteIBL(renderer, cena, cfg) {
  const S = new THREE.Scene();
  if (INTERIOR.has(cena.nome)) {
    const amb = (cena.meta.luz.ambiente || {})[cena.timeOfDay], base = new THREE.Color(amb ? amb[0] : cena.luz.preset.hemi.ceu);
    if (cfg.ambCor) base.lerp(new THREE.Color(cfg.ambCor), cfg.ambMix ?? 0.5);
    const topo = base.clone().multiplyScalar(1.0), meio = base.clone().multiplyScalar(0.62), chao = base.clone().multiplyScalar(0.30);
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { topo: { value: topo }, meio: { value: meio }, chao: { value: chao } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 topo; uniform vec3 meio; uniform vec3 chao; varying vec3 vP; void main(){ float y = normalize(vP).y; vec3 c = mix(meio, topo, smoothstep(0.0, 0.9, y)); c = mix(c, chao, smoothstep(0.0, -0.6, y)); gl_FragColor = vec4(c, 1.0);\n#include <colorspace_fragment>\n}' });
    S.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 12), m));
  } else {
    S.add(new THREE.Mesh(cena.sky.geometry, cena.sky.material));   // o mesmo domo do céu (gradiente, nuvens toon, sol/lua)
  }
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(S, 0.05, 0.1, 1000);
  pm.dispose();
  cena.scene.environment = rt.texture; cena.scene.environmentIntensity = cfg.env;
  return rt;
}

// ---------------------------------------------------------------- glow (lâmpadas e janelas acesas)
let _brilho = null;
function glow(cena, cfg) {
  if (!(cfg.glow > 0)) return 0;
  const sc = cena.scene; sc.updateMatrixWorld(true);
  const halos = [], tmp = new THREE.Vector3(), box = new THREE.Box3(), sz = new THREE.Vector3(), cands = [];
  sc.traverse((o) => { if (o.isSprite && o.material.blending === THREE.AdditiveBlending) halos.push(o.getWorldPosition(new THREE.Vector3())); });
  sc.traverse((o) => {
    if (!o.isMesh || !o.material || !o.material.isMeshBasicMaterial || o.material.transparent || o.material.map || o.isInstancedMesh || !visivel(o)) return;
    const c = o.material.color; if (lum(c) < 0.55 || !quente(c)) return;
    box.setFromObject(o); box.getSize(sz); const mx = Math.max(sz.x, sz.y, sz.z); if (mx > 2.6 || mx < 0.04) return;
    box.getCenter(tmp); if (halos.some((h) => h.distanceTo(tmp) < 0.7)) return;     // já tem halo da própria cena
    cands.push({ p: tmp.clone(), tam: mx, cor: c });
  });
  cands.sort((a, b) => b.tam - a.tam);
  _brilho = _brilho || TX.brilhoTex('255,190,110');
  let n = 0;
  for (const c of cands.slice(0, 22)) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: _brilho, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: cfg.glow * Math.min(1, 0.55 + cena.luz.K * 0.5), fog: false }));
    s.position.copy(c.p); const e = Math.max(0.55, Math.min(2.6, c.tam * 3.4)); s.scale.set(e, e, 1); s.renderOrder = 4; sc.add(s); n++;
  }
  return n;
}

// ---------------------------------------------------------------- sombras: lua à noite + até 2 spots por cena
function sombras(cena, cfg) {
  const L = cena.luz, sol = L.sol, sb = Object.assign({ meia: 8, mapa: 2048, near: 1, far: 70, bias: -0.0004, normalBias: 0.03, radius: 3 }, (cena.meta.luz || {}).sombra || {});
  if (!sol.castShadow && cfg.sombraLua !== false) {   // lua: o três já deixou o sol configurado, só falta ligar o mapa
    sol.castShadow = true; sol.shadow.mapSize.set(sb.mapa, sb.mapa);
    Object.assign(sol.shadow.camera, { left: -sb.meia, right: sb.meia, top: sb.meia, bottom: -sb.meia, near: sb.near, far: sb.far });
    sol.shadow.camera.updateProjectionMatrix(); sol.shadow.bias = sb.bias; sol.shadow.normalBias = sb.normalBias; sol.shadow.radius = sb.radius;
  }
  const spots = []; cena.scene.traverse((o) => { if (o.isSpotLight && o.intensity > 1) spots.push(o); });
  const palco = new THREE.Vector3(cena.palco.x, cena.chao + 1, cena.palco.z), pos = new THREE.Vector3();
  spots.sort((a, b) => a.getWorldPosition(pos).distanceTo(palco) - b.getWorldPosition(new THREE.Vector3()).distanceTo(palco));
  let com = spots.filter((s) => s.castShadow).length;
  for (const s of spots) { if (com >= 2) break; if (s.castShadow) continue;
    s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; s.shadow.camera.near = 0.25; s.shadow.camera.far = Math.max(6, s.distance || 10); s.shadow.radius = 3; com++; }
  return spots;
}

// luz dominante para a sombra do Polo: spot com sombra perto do palco (poste/lampião/pendente) ou o sol/lua
function luzDominante(cena, spots) {
  const palco = new THREE.Vector3(cena.palco.x, cena.chao + 1, cena.palco.z), p = new THREE.Vector3();
  let melhor = null, dm = 1e9;
  for (const s of spots) { if (!s.castShadow || s.intensity < 4) continue; s.getWorldPosition(p); const d = p.distanceTo(palco); if (d < 8 && d < dm) { dm = d; melhor = p.clone(); } }
  if (melhor) return { tipo: 'ponto', pos: melhor };
  return { tipo: 'dir', dir: cena.luz.dirSol.clone() };
}

// ---------------------------------------------------------------- Polo recebendo sombra: oclusão por raios até o sol (cartão não recebe shadow map: o caster o sombrearia)
function criarOclusor(cena) {
  const rc = new THREE.Raycaster(), occ = [];
  cena.scene.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.cartao || !o.castShadow || !o.material) return;
    const m = o.material; if (m.transparent && m.opacity < 0.5) return; occ.push(o);
  });
  const xs = [-0.28, 0, 0.28], ys = [0.3, 0.9, 1.5], o = new THREE.Vector3();
  return (pos, dir) => {
    let hit = 0; rc.far = 80;
    for (const ox of xs) for (const oy of ys) { o.set(pos.x + ox, pos.y + oy, pos.z).addScaledVector(dir, 0.12); rc.set(o, dir); if (rc.intersectObjects(occ, false).length) hit++; }
    return hit / (xs.length * ys.length);
  };
}

// ---------------------------------------------------------------- ponto de entrada
export function aplicarV3(cena, renderer, ajuste = null) {
  const cfg = Object.assign(cfgDe(cena.nome, cena.timeOfDay), ajuste || {}), sc = cena.scene, L = cena.luz;   // `ajuste`: só para calibrar (?v3p={"expo":0.7,...} / V3P no render3d.js)
  const info = { materiais: 0, glow: 0 };
  // 1) materiais
  info.materiais = atualizarMateriais(sc, { umido: cena.timeOfDay === 'noite' });
  // 2) luz: reequilibra ambiente x direcional (contraste real) — só fatores sobre o que o cenário já definiu
  sc.traverse((o) => {
    if (o.isHemisphereLight) { o.intensity *= cfg.hemi; if (cfg.ceuBranco) o.color.lerp(new THREE.Color(1, 1, 1), cfg.ceuBranco); }   // sombra menos azul-marinho: céu da hemisfera puxado ao branco
    else if (o.isAmbientLight) { o.intensity *= cfg.amb; if (cfg.ambCor) o.color.lerp(new THREE.Color(cfg.ambCor), cfg.ambMix ?? 0.5); }   // luz rebatida mais quente (só R ≥ G ≥ B)
  });
  if (Array.isArray(cfg.sol)) {   // direção do sol própria do v3 (o cenário v2 continua com a dele): move a luz, o alvo da sombra e o disco do céu
    L.dirSol.set(...cfg.sol).normalize(); L.sol.position.copy(L.sol.target.position).addScaledVector(L.dirSol, 30);
    if (L.sky.material.uniforms.solDir) L.sky.material.uniforms.solDir.value.copy(L.dirSol);
  } else L.sol.intensity *= cfg.sol;
  if (cfg.solK) L.sol.intensity *= cfg.solK;
  if (cfg.solCor) L.sol.color.lerp(new THREE.Color(cfg.solCor), cfg.solMix ?? 0.4);   // sol mais quente (só cores com R ≥ G ≥ B)
  // 3) sombras
  const spots = sombras(cena, cfg);
  // 4) névoa exponencial: 50% de névoa na distância média da névoa linear antiga (cor preservada = já auditada)
  if (sc.fog && sc.fog.isFog) {
    const m = (sc.fog.near + sc.fog.far) / 2;
    sc.fog = new THREE.FogExp2(sc.fog.color.getHex(), (Math.sqrt(Math.LN2) / m) * cfg.nevoa);
  }
  // 5) IBL
  cena.v3env = criarAmbienteIBL(renderer, cena, cfg);
  // 6) glow
  info.glow = glow(cena, cfg);
  // 7) exposição calibrada (main.js lê cena.exposicao ao ativar a cena)
  const expoV2 = cena.exposicao; cena.exposicao = expoV2 * cfg.expo;
  // 8) Polo: luz dominante p/ a sombra, oclusão e tinta de sombra
  cena.v3 = { cfg, info, expoPolo: expoV2 * cfg.poloK, luz: luzDominante(cena, spots), ocluir: null, tintaSombra: new THREE.Color(...cfg.sombraPolo), forcaSombra: INTERIOR.has(cena.nome) ? 0.35 : 0.9 };
  return cena.v3;
}

// multiplicador de cor (THREE.Color) do cartão numa posição: 1 = sol pleno; < 1 = em sombra de toldo/prédio (só quando a luz dominante é o sol)
export function sombraNoCartao(cena, pos) {
  const v = cena.v3, um = new THREE.Color(1, 1, 1);
  if (!v || v.luz.tipo !== 'dir' || !cena.luz.sol.castShadow) return um;
  v.ocluir = v.ocluir || criarOclusor(cena);
  const f = v.ocluir(pos, v.luz.dir) * v.forcaSombra;
  return um.lerp(v.tintaSombra, f);
}

// ângulo (yaw) para o caster olhar a luz dominante, a partir da posição do personagem
export function yawDaLuz(cena, pos) {
  const v = cena.v3; if (!v) return null;
  if (v.luz.tipo === 'ponto') return Math.atan2(v.luz.pos.x - pos.x, v.luz.pos.z - pos.z);
  return Math.atan2(v.luz.dir.x, v.luz.dir.z);
}
