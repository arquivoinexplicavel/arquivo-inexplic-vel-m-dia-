// Motor 3D — Cidade do Polo 3D. Expõe window.renderFrame(n) (determinístico) para o render quadro a quadro.
//   index.html                                → teste original de 5 s (Rua à noite, roteiro fixo em polo3d.js/camera.js)
//   index.html?teste=rickclips                → teste de 6 s guiado por shots/rickclips.json (3 cortes, câmera agressiva)
//   index.html?teste=previews/cafe&hora=noite → qualquer shots/*.json, com cena/horário trocados por query (?cena=&hora=)
// O JSON de shots manda em tudo: { cena, timeOfDay, fps, duracao, shots:[{ t0,t1, cena?, timeOfDay?, cameraStart, cameraEnd, lookAt, pose, face, ... }] }.
// Um shot pode trocar de cena/horário (corte entre locais). pose.x / pose.z omitidos = palco da cena (cena.palco).
import * as THREE from 'three';
import { criarCena3D, auditarVerde } from '../cenas/index.js';
import { Polo3D, poloEstado, ATO } from './polo3d.js';
import { camAt } from './camera.js';
import { poseShot, paiEstado, modoCinema } from './atuacao.js';
import { registrarElenco, agenorEstado, listaFigurantes } from './personagens.js';
import { criarProps } from './props.js';
import { camShot, shotEm } from './camshots.js';
import { instalarFluidez } from './fluidez.js';
import { modoArticulacao } from './articulacao.js';
import { resolverTinta, aplicarTinta, criarVinheta, forcaVinheta } from './cinema.js';
import { criarAmbiente } from './ambiente.js';
import { checarZonaLivre } from './zonalivre.js';
import { aplicarV3, sombraNoCartao, yawDaLuz } from '../visual_v3.js';
import { Bloom } from './anime.js';
import { registrarElencoMercado } from './personagens_mercado.js';
import { criarExtrasMercado } from './extras_mercado.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1080), H = Math.round(W * 16 / 9);
const CFG = Q.get('teste') ? await (await fetch(`./shots/${Q.get('teste')}.json`)).json() : null;
const FPS = CFG ? CFG.fps : 30;
// Motor Cinema v2: bloco "cinema" no JSON do episódio liga os recursos (ver motor3d/LEIAME.md). Sem o bloco, tudo roda como antes (quadro a quadro igual).
//   "cinema": { "fluidez": true, "tinta": "auto", "ambiente": "auto" }   (vinheta, shake, handheld, whip_pan, tint e ambiente também funcionam por shot)
const CIN = CFG && CFG.cinema ? CFG.cinema : null;
if (CIN && CIN.fluidez) { instalarFluidez(); modoCinema(true); }
// Rig 2 (articulação real, reações de corpo inteiro): "cinema": { "articulacao": true }. Exige rig2.js carregado no index.html; ?articulacao=off desliga (A/B com o mesmo JSON).
if (CIN && CIN.articulacao && Q.get('articulacao') !== 'off') { if (!person.__rig2) throw new Error('motor3d: cinema.articulacao exige motor3d/src/rig2.js'); modoArticulacao(true); }
// Visual v3 (luz física, sombras, PBR, névoa, glow; ver motor3d/visual_v3.js): "cinema": { "visual": "v3" } no JSON. ?visual=v3 liga, ?visual=off desliga (A/B com o mesmo JSON).
const V3 = Q.get('visual') === 'off' ? false : (Q.get('visual') === 'v3' || !!(CIN && CIN.visual === 'v3'));
Polo3D.modoV3 = V3;
// Estilo ANIME (opt-in): "cinema": { "anime": { "cel": {sombra,rim,...}, "bloom": {forca,limiar,raios,cor} } } — cel-shading (1 sombra dura) + rim light dourada no cartão e soft bloom em tela cheia (src/anime.js).
// "estabilizarChao": true = sombra de contato 2 cm acima do piso (sem z-fighting) e plano próximo mais perto. "v3p": {...} no JSON = o mesmo ajuste do ?v3p=.
const AN = CIN && CIN.anime ? CIN.anime : null, ESTAB = !!(CIN && CIN.estabilizarChao);
if (AN) Polo3D.anime = Object.assign({}, AN.cel || {});
const CENA_PADRAO = Q.get('cena') || CFG?.cena || 'rua', HORA_PADRAO = Q.get('hora') || CFG?.timeOfDay || 'noite';
await document.fonts.load('700 100px Fredoka');

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = V3 ? THREE.ACESFilmicToneMapping : THREE.NeutralToneMapping;   // v2: Neutral comprime só os realces (luz quente não estoura R+G = sem verde-limão no 4:2:0); v3: ACES filmic (a exposição calibrada vem de visual_v3.js)
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

// cenas sob demanda (cache por nome+horário): um mesmo episódio pode cortar entre locais
const cenas = new Map(), ruins = [];
function obterCena(nome, hora) {
  const k = nome + '/' + hora; if (cenas.has(k)) return cenas.get(k);
  const c = criarCena3D(nome, hora, { v3: V3 }); cenas.set(k, c);
  for (const v of c.verde) ruins.push(`${k}: ${v}`);
  if (CFG) { c.props = criarProps(c); for (const v of auditarVerde(c.scene)) if (!c.verde.includes(v)) ruins.push(`${k} (adereços): ${v}`); }   // adereços do episódio entram na auditoria de verde
  if (CIN && CIN.ambiente) c.amb = criarAmbiente(c, CIN.ambiente);   // movimento secundário (vapor, partículas, túnel): objetos nascem na 1ª vez que o shot pede e passam pela auditoria abaixo
  if (V3) { aplicarV3(c, renderer, Q.get('v3p') ? JSON.parse(Q.get('v3p')) : (CIN && CIN.v3p) || null); for (const v of auditarVerde(c.scene)) if (!c.verde.includes(v)) ruins.push(`${k} (v3): ${v}`); }   // materiais PBR, sombras, névoa exp., IBL, glow; audita verde de novo
  return c;
}
const cena0 = obterCena(CENA_PADRAO, HORA_PADRAO);
const polo = await Polo3D.criar({ emissivo: CFG ? cena0.emissivoPolo : 0.08 });   // corpo inteiro, 3 px/unid.
// macro: só o rosto (chapéu + cabeça + gola) em 7 px/unid. para o push-in a ~1 m não ficar borrado
const BOX_MACRO = AN ? { x0: -170, y0: -500, w: 340, h: 370 } : { x0: -150, y0: -475, w: 300, h: 265 };   // anime: peito pra cima inteiro em 7 px/unid.
const poloMacro = CFG ? await Polo3D.criar({ box: BOX_MACRO, px: 7, sombra: false, emissivo: cena0.emissivoPolo }) : null;
// o pai do Polo (Ep. 4): personagem novo registrado aqui, sem tocar em padrao/ (CAST2 é global do characters2.js). Sem verde: pele, camisa terracota, cabelo grisalho.
CAST2.pai = { skin: '#d9a27a', top: '#b8683f', topD: '#94502c', topType: 'shirt', bottom: '#4a4258', shoes: '#3a2a20', hair: 'sides', hairC: '#cfc9c0', stache: '#cfc9c0', w: 1.14, seed: 21 };
const pai = CFG && CFG.shots.some(x => x.pai) ? await Polo3D.criar({ id: 'pai', defaults: { hat: 'none' }, sombra: true, emissivo: cena0.emissivoPolo }) : null;
// série Seu Agenor: Seu Agenor (card próprio), figurantes de frio (pool de cards desenhados UMA vez) — só são criados se o JSON usar
registrarElenco();
const agenor = CFG && CFG.shots.some(x => x.agenor) ? await Polo3D.criar({ id: 'agenor', defaults: { hat: 'none' }, sombra: true, emissivo: cena0.emissivoPolo }) : null;
const usaFig = !!(CFG && CFG.shots.some(x => x.fila || x.figurantes)), pool = new Map();
// ATORES (rig2 completo, qualquer elenco do CAST2): shot.atores = [{ cast, slot?, x?, z?, pose:{tipo,...}, face:{expr}, fala:[[t0,t1],..], baixa?, principal? }]
// Cada ator tem a mesma atuação do Polo (poseShot: livre/andar/heroi/reacao/calmo, rig2, eventos), cartão próprio (3 px/unid.; `baixa` = 1,6), overlay macro de 7 px/unid. sob demanda e sombra de contato.
registrarElencoMercado();
const atoresPool = new Map(), usaAtores = !!(CFG && CFG.shots.some(x => x.atores));
async function cartaoAtor(chave, cast, cena, baixa) {
  let c = atoresPool.get(chave);
  if (!c) {
    const p = await Polo3D.criar({ id: cast, defaults: { hat: 'none' }, px: baixa ? 1.6 : 3, sombra: true, emissivo: cena.emissivoPolo });
    const contato = new THREE.Mesh(cena.contato.geometry, cena.contato.material); contato.rotation.x = -Math.PI / 2; contato.renderOrder = 2; cena.scene.add(contato);
    c = { p, pm: null, contato, baixa: !!baixa }; atoresPool.set(chave, c);
  }
  if (c.p.group.parent !== cena.scene) cena.scene.add(c.p.group);
  return c;
}
async function macroAtor(c, cast, cena) {
  if (!c.pm) { c.pm = await Polo3D.criar({ id: cast, defaults: { hat: 'none' }, box: BOX_MACRO, px: 7, sombra: false, emissivo: cena.emissivoPolo }); }
  if (c.pm.group.parent !== cena.scene) cena.scene.add(c.pm.group);
  return c.pm;
}
// extras do cenário (porta de saída, feixes de sol, halo de luz atrás do personagem): só quando o JSON pede "extras":"mercado"
const extrasCenas = new Map();
async function cartaoFig(chave, cast, cena) {
  let c = pool.get(chave);
  if (!c) { const p = await Polo3D.criar({ id: cast, defaults: { hat: 'none' }, px: 1.6, sombra: true, emissivo: cena.emissivoPolo }); c = { p, key: null }; pool.set(chave, c); }
  if (c.p.group.parent !== cena.scene) cena.scene.add(c.p.group);
  return c;
}
const fill = new THREE.PointLight(0xffb070, 0, 9, 2);   // preenchimento quente (só no macro)
const camera = new THREE.PerspectiveCamera(58, W / H, ESTAB ? 0.12 : 0.2, 900);
const stats = { svg: [], render: [] };
let ULT = null;   // último shot/estado/câmera calculados (borrão do whip_pan, vinheta e zona livre usam)
const todosCartoes = () => [polo, poloMacro, pai, agenor, ...[...pool.values()].map(c => c.p), ...[...atoresPool.values()].flatMap(c => [c.p, c.pm])].filter(Boolean);
const cartoes = () => todosCartoes().map(c => c.mesh.material);
const tintasAuditadas = new Set();
let cenaAtiva = null;

function ativar(cena) {
  if (cenaAtiva === cena) return;
  cenaAtiva = cena; const S = cena.scene;
  S.add(polo.group, fill); if (pai) S.add(pai.group); if (agenor) S.add(agenor.group); if (poloMacro) { S.add(poloMacro.group); poloMacro.group.visible = false; }
  renderer.toneMappingExposure = cena.exposicao;
  if (V3 && cena.v3) for (const c of todosCartoes()) c.exposicaoV3(cena.v3.expoPolo);   // Polo: Neutral próprio na exposição do v2 (não passa pelo ACES)
  const e = CFG ? cena.emissivoPolo : 0.08;
  polo.mesh.material.emissiveIntensity = e; if (poloMacro) poloMacro.mesh.material.emissiveIntensity = e; if (pai) pai.mesh.material.emissiveIntensity = e; if (agenor) agenor.mesh.material.emissiveIntensity = e;
}

function colocar(p, st, cena) {
  const g = p.group;
  g.position.set(st.x, cena.chao + st.hop, st.z);
  const yawCam = Math.atan2(camera.position.x - st.x, camera.position.z - st.z);
  g.rotation.set(0, yawCam * 0.82 + st.yaw, 0);                 // billboard "suave": 82 % do giro da câmera
  if (V3 && p.caster && cena.v3) { const yl = yawDaLuz(cena, g.position); if (yl !== null) p.caster.rotation.y = yl - g.rotation.y; }   // v3: o caster da sombra olha a luz dominante (sombra = silhueta cheia, alinhada ao sol/poste)
  p.pivot.rotation.set(st.lean || 0, 0, st.roll);               // lean = inclinar o tronco para a câmera (pitch 3D)
  p.pivot.scale.set(st.sx, st.sy, 1);
}

const shot_atual = (t) => shotEm(CFG.shots, t);
// direção (unitária, em coordenadas de tela, y para baixo) que aponta PARA a luz dominante: projeção do sol nos eixos da câmera. Alimenta o cel-shading/rim do cartão.
const _r = new THREE.Vector3(), _u = new THREE.Vector3();
function luzNaTela(cena) {
  if (!AN || !cena.luz || !cena.luz.dirSol) return null;
  const e = camera.matrixWorld.elements; _r.set(e[0], e[1], e[2]); _u.set(e[4], e[5], e[6]);
  let x = cena.luz.dirSol.dot(_r), y = -cena.luz.dirSol.dot(_u); const n = Math.hypot(x, y);
  if (n < 0.25) { x = -0.7; y = -0.7; } else { x /= n; y /= n; }                // sol quase no eixo da câmera (contraluz/frontal): luz por cima à esquerda
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}
async function poseia(t) {
  let st, cena = cena0;
  if (CFG) {
    const shot = shotEm(CFG.shots, t);
    cena = obterCena(Q.get('cena') || shot.cena || CENA_PADRAO, Q.get('hora') || shot.timeOfDay || HORA_PADRAO); ativar(cena);
    if (shot.pose.x === undefined && shot.pose.x0 === undefined) shot.pose.x = cena.palco.x;   // omitido = palco da cena
    if (shot.pose.z === undefined) shot.pose.z = cena.palco.z;
    st = poseShot(shot, t, { fala: CFG.fala });
    ULT = { shot, t, st, cam: camShot(shot, t, camera, st, { fps: FPS }) }; camera.updateMatrixWorld();
    polo.group.visible = !shot.semPolo; poloMacro.group.visible = !!st.macro && !shot.semPolo;
    fill.intensity = shot.luzFill || 0; fill.color.set(shot.luzFillCor || '#ffb070'); fill.position.set(camera.position.x + 0.25, camera.position.y + 0.2, camera.position.z + 0.1);
    if (cena.spot) cena.spot.target.position.set(0.8, 0.7, -3.0);   // rua: o cone fica no ponto do poste, o Polo entra e sai dele
  } else {
    ativar(cena);
    st = poloEstado(t); camAt(t, camera); camera.updateMatrixWorld();
    cena.spot.target.position.set(THREE.MathUtils.lerp(st.x, ATO.xStop, 0.7) + 0.1, 0.75, st.z);
  }
  const t0 = performance.now();
  const luzT = luzNaTela(cena);
  if (st.macro) {
    // macro: corpo inteiro (3 px/unid.) + overlay só do rosto em 7 px/unid., 3 cm à frente do card do corpo
    await polo.desenhar(st.d, '', luzT); colocar(polo, st, cena);
    await poloMacro.desenhar(st.d, st.extra || '', luzT); colocar(poloMacro, st, cena); poloMacro.mesh.position.z = 0.03;
  } else { await polo.desenhar(st.d, st.extra || '', luzT); colocar(polo, st, cena); }
  if (CFG && pai) {
    if (cenaAtiva === cena && shot_atual(t).pai) { const ps = paiEstado(shot_atual(t), t); pai.group.visible = true; await pai.desenhar(ps.d); colocar(pai, ps, cena); }
    else pai.group.visible = false;
  }
  let ctxAg = null;
  if (CFG && agenor) {
    const sh = shot_atual(t);
    if (cenaAtiva === cena && sh.agenor) { const ag = agenorEstado(sh, t); agenor.group.visible = ag.visivel; await agenor.desenhar(ag.d, ag.extra); colocar(agenor, ag, cena); ctxAg = { card: agenor, st: ag }; }
    else agenor.group.visible = false;
  }
  if (usaFig) {
    for (const c of pool.values()) c.p.group.visible = false;
    const sh = shot_atual(t), usados = new Map();
    if (cenaAtiva === cena && (sh.fila || sh.figurantes)) for (const f of listaFigurantes(sh, t)) {
      const n = usados.get(f.cast) || 0; usados.set(f.cast, n + 1);
      const c = await cartaoFig(f.cast + '#' + n, f.cast, cena);
      if (c.key !== f.key) { await c.p.desenhar(f.d); c.key = f.key; }
      c.p.mesh.material.emissiveIntensity = cena.emissivoPolo; c.p.group.visible = true;
      colocar(c.p, Object.assign({}, f.st, { sx: f.sx, sy: f.st.sy * f.sx }), cena);
    }
  }
  if (usaAtores) {
    for (const c of atoresPool.values()) { c.p.group.visible = false; if (c.pm) c.pm.group.visible = false; c.contato.visible = false; }
    const sh = shot_atual(t);
    if (cenaAtiva === cena && sh.atores) for (let i = 0; i < sh.atores.length; i++) {
      const a = sh.atores[i], slot = a.slot || a.cast, c = await cartaoAtor(slot, a.cast, cena, a.baixa);
      const pseudo = { t0: sh.t0, t1: sh.t1, pose: Object.assign({ x: cena.palco.x, z: cena.palco.z }, a.pose, { id: a.cast }), face: a.face || {} };
      if (a.x !== undefined) pseudo.pose.x = a.x; if (a.z !== undefined) pseudo.pose.z = a.z;
      const sa = poseShot(pseudo, t, { fala: a.fala || [] });
      sa.d.castId = a.cast;
      if (V3 && cena.v3) c.p.exposicaoV3(cena.v3.expoPolo);
      c.p.nome = a.cast; c.p.group.visible = true; c.p.principal = a.principal !== false;
      await c.p.desenhar(sa.d, sa.extra || '', luzT); colocar(c.p, sa, cena);
      if (sa.macro) { const pm = await macroAtor(c, a.cast, cena); if (V3 && cena.v3) pm.exposicaoV3(cena.v3.expoPolo); pm.nome = a.cast; pm.group.visible = true; await pm.desenhar(sa.d, sa.extra || '', luzT); colocar(pm, sa, cena); pm.mesh.position.z = 0.03; }
      const k = 1 - Math.min(0.45, sa.hop * 1.6); c.contato.visible = true; c.contato.position.set(sa.x - 0.05, cena.chao + (ESTAB ? 0.02 + 0.002 * i : 0.004), sa.z + 0.03); c.contato.scale.set(0.95 * k, 0.5 * k, 1);
    }
  }
  if (CIN) {
    // tintagem do cartão (luz ambiente) + movimento secundário do cenário; depois audita verde nos materiais/objetos novos (1x por combinação)
    const sh = shot_atual(t), cor = resolverTinta(sh.tint, CIN.tinta, cena.nome, cena.timeOfDay);
    aplicarTinta(cartoes(), cor);
    if (cena.amb) cena.amb(sh, t);
    const chave = `${cena.nome}/${cena.timeOfDay}/${cor ? cor.getHexString() : '-'}/${cena.amb ? 'a' + (sh.ambiente ? JSON.stringify(sh.ambiente).length : 0) : '-'}`;
    if (!tintasAuditadas.has(chave)) { tintasAuditadas.add(chave); for (const v of auditarVerde(cena.scene)) if (!cena.verde.includes(v) && !ruins.includes(`${chave}: ${v}`)) ruins.push(`${chave}: ${v}`); }
  }
  if (V3 && cena.v3) {
    // v3: o cartão recebe sombra por oclusão (raios até o sol): sob toldo/prédio escurece e esfria; soma-se à tintagem do Cinema v2
    if (!CIN) aplicarTinta(cartoes(), null);
    for (const c of todosCartoes()) {
      if (!c || !c.group.visible) continue;
      const mul = sombraNoCartao(cena, c.group.position); c.mesh.material.color.multiply(mul); c.mesh.material.emissive.multiply(mul);
    }
  }
  if (CFG && cena.props) cena.props.atualizar(shot_atual(t), t, st, polo.group, { polo, agenor: ctxAg, cinema: !!(CIN && CIN.fluidez) });
  if (CFG && CFG.extras === 'mercado' && cena.nome === 'mercado') {
    let E = extrasCenas.get(cena); if (!E) { E = criarExtrasMercado(cena); extrasCenas.set(cena, E); for (const v of auditarVerde(cena.scene)) if (!cena.verde.includes(v)) ruins.push(`extras ${v}`); }
    E.atualizar(shot_atual(t), t, [...atoresPool.values()].filter(c => c.p.group.visible).map(c => ({ cast: c.p.nome, pos: c.p.group.position })));
  }
  stats.svg.push(performance.now() - t0);
  const k = 1 - Math.min(0.45, st.hop * 1.6);
  cena.contato.position.set(st.x - 0.05, cena.chao + (ESTAB ? 0.02 : 0.004), st.z + 0.03); cena.contato.scale.set(0.95 * k, 0.5 * k, 1);
  return cena;
}

// Borrão de movimento do whip_pan: média de N subquadros dentro do obturador (só nos quadros do giro); depois uma tela cheia devolve o resultado ao canvas WebGL
let acc = null;
function renderBlur(cena, U) {
  const N = 6 + Math.round(10 * U.cam.whip), obt = 0.55 / FPS;   // mais subquadros no pico do giro (≈1° entre cópias) para virar borrão e não múltipla exposição
  if (!acc) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.NoColorSpace;   // bytes já em sRGB: devolve sem converter
    const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: tex } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ gl_FragColor = texture2D(map, vUv); }', depthTest: false, depthWrite: false });
    const sc = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); q.frustumCulled = false; sc.add(q);
    acc = { c, ctx: c.getContext('2d'), tex, sc, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  }
  for (let i = 0; i < N; i++) {
    camShot(U.shot, U.t + (i / (N - 1) - 0.5) * obt, camera, U.st, { fps: FPS }); camera.updateMatrixWorld();
    renderer.render(cena.scene, camera);
    acc.ctx.globalAlpha = 1 / (i + 1); acc.ctx.drawImage(renderer.domElement, 0, 0);
  }
  acc.tex.needsUpdate = true; renderer.render(acc.sc, acc.cam);
}
let vig = null, bloomObj = null, bq = null;
function aplicarBloom(cfg) {
  bloomObj = bloomObj || new Bloom(W, H); const out = bloomObj.aplicar(renderer.domElement, cfg);
  if (!bq) {
    const tex = new THREE.CanvasTexture(out); tex.colorSpace = THREE.NoColorSpace;
    const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: tex } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ gl_FragColor = texture2D(map, vUv); }', depthTest: false, depthWrite: false });
    const sc = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); q.frustumCulled = false; sc.add(q);
    bq = { tex, sc, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  }
  bq.tex.needsUpdate = true; renderer.autoClear = true; renderer.render(bq.sc, bq.cam);
}
window.renderFrame = async (n) => {
  const cena = await poseia(n / FPS);
  const t0 = performance.now();
  if (CIN && ULT && ULT.cam.whip > 0.02 && ULT.cam.blur) renderBlur(cena, ULT); else renderer.render(cena.scene, camera);
  if (CIN && ULT && ULT.shot.vinheta) {
    const v = forcaVinheta(ULT.shot.vinheta, ULT.t - ULT.shot.t0, ULT.shot.t1 - ULT.shot.t0);
    if (v && v.forca > 0.002) { vig = vig || criarVinheta(W, H); vig.mat.uniforms.forca.value = v.forca; vig.mat.uniforms.raio.value = v.raio; renderer.autoClear = false; renderer.render(vig.scene, vig.cam); renderer.autoClear = true; }
  }
  if (AN && AN.bloom && CFG) aplicarBloom(Object.assign({}, AN.bloom, ULT && ULT.shot.bloom ? (typeof ULT.shot.bloom === 'object' ? ULT.shot.bloom : { forca: AN.bloom.forca * ULT.shot.bloom }) : {}));
  renderer.getContext().finish();
  stats.render.push(performance.now() - t0);
  return n;
};
window.motorInfo = () => ({
  w: W, h: H, verde: ruins, cena: cenaAtiva && `${cenaAtiva.nome}/${cenaAtiva.timeOfDay}`, frames: CFG ? Math.round(CFG.duracao * FPS) : 150,
  gpu: (() => { const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; })(),
  info: { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures }, stats,
});
// Zona livre (tools/zona_livre.js): posiciona o quadro em t e checa rosto tampado / primeiro plano sobre o HUD
window.zonaLivre = async (t) => {
  const cena = await poseia(t), cards = [polo, agenor, ...[...atoresPool.values()].map(c => c.p)].filter(c => c && c.group.visible);
  const r = checarZonaLivre(cena.scene, camera, cards.map(c => ({ nome: c === polo ? 'polo' : c === agenor ? 'agenor' : (c.nome || '?'), x: c.group.position.x, y: c.group.position.y, z: c.group.position.z })));
  // rosto inteiro dentro do quadro: cabeça (centro a 1,21 m, raio 0,32 m + cabelo/chapéu até 1,75 m) projetada; "cortado" = parte dentro e parte fora das bordas
  r.cortado = [];
  const E = camera.matrixWorld.elements, dir = new THREE.Vector3(E[0], E[1], E[2]), up = new THREE.Vector3(E[4], E[5], E[6]);
  for (const c of cards) {
    const base = c.group.position, ctr = new THREE.Vector3(base.x, base.y + 1.21, base.z);
    const pts = [ctr.clone().addScaledVector(dir, 0.34), ctr.clone().addScaledVector(dir, -0.34), ctr.clone().addScaledVector(up, 0.38), ctr.clone().addScaledVector(up, -0.3), ctr.clone().addScaledVector(up, 0.5).addScaledVector(dir, 0.2), ctr.clone().addScaledVector(up, 0.5).addScaledVector(dir, -0.2)].map(p => p.project(camera));
    const fora = pts.filter(p => Math.abs(p.x) > 0.985 || p.y > 0.985 || p.y < -0.985 || p.z > 1).length;
    if (fora > 0 && fora < pts.length) r.cortado.push({ quem: c === polo ? 'polo' : (c.nome || '?'), fora, de: pts.length });
  }
  return Object.assign({ t, shot: ULT && ULT.shot.id, cena: `${cena.nome}/${cena.timeOfDay}` }, r);
};
window.__cena = () => cenaAtiva; window.__camera = camera;   // depuração (Playwright): inspeciona adereços e câmera
window.pronto = true;
