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
import { atoresEstado, opcoesCard, alturasEstado, alturasDe } from './atores.js';
import { estabilizarChao } from './estabilidade.js';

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
  if (CFG && CFG.estabilizarChao) { (window.__estab = window.__estab || {})[k] = estabilizarChao(c.scene); }   // topos coplanares do chão: o menor desce alguns mm (sem z-fighting)
  if (CIN && CIN.ambiente) c.amb = criarAmbiente(c, CIN.ambiente);   // movimento secundário (vapor, partículas, túnel): objetos nascem na 1ª vez que o shot pede e passam pela auditoria abaixo
  if (V3) { aplicarV3(c, renderer, Q.get('v3p') ? JSON.parse(Q.get('v3p')) : null); for (const v of auditarVerde(c.scene)) if (!c.verde.includes(v)) ruins.push(`${k} (v3): ${v}`); }   // materiais PBR, sombras, névoa exp., IBL, glow; audita verde de novo
  return c;
}
const cena0 = obterCena(CENA_PADRAO, HORA_PADRAO);
const polo = await Polo3D.criar({ emissivo: CFG ? cena0.emissivoPolo : 0.08 });   // corpo inteiro, 3 px/unid.
// macro: só o rosto (chapéu + cabeça + gola) em 7 px/unid. para o push-in a ~1 m não ficar borrado
const poloMacro = CFG ? await Polo3D.criar({ box: { x0: -150, y0: -475, w: 300, h: 265 }, px: 7, sombra: false, emissivo: cena0.emissivoPolo }) : null;
// o pai do Polo (Ep. 4): personagem novo registrado aqui, sem tocar em padrao/ (CAST2 é global do characters2.js). Sem verde: pele, camisa terracota, cabelo grisalho.
CAST2.pai = { skin: '#d9a27a', top: '#b8683f', topD: '#94502c', topType: 'shirt', bottom: '#4a4258', shoes: '#3a2a20', hair: 'sides', hairC: '#cfc9c0', stache: '#cfc9c0', w: 1.14, seed: 21 };
const pai = CFG && CFG.shots.some(x => x.pai) ? await Polo3D.criar({ id: 'pai', defaults: { hat: 'none' }, sombra: true, emissivo: cena0.emissivoPolo }) : null;
// série Seu Agenor: Seu Agenor (card próprio), figurantes de frio (pool de cards desenhados UMA vez) — só são criados se o JSON usar
registrarElenco();
const agenor = CFG && CFG.shots.some(x => x.agenor) ? await Polo3D.criar({ id: 'agenor', defaults: { hat: 'none' }, sombra: true, emissivo: cena0.emissivoPolo }) : null;
const usaFig = !!(CFG && CFG.shots.some(x => x.fila || x.figurantes)), pool = new Map();
async function cartaoFig(chave, cast, cena) {
  let c = pool.get(chave);
  if (!c) { const p = await Polo3D.criar({ id: cast, defaults: { hat: 'none' }, px: 1.6, sombra: true, emissivo: cena.emissivoPolo }); c = { p, key: null }; pool.set(chave, c); }
  if (c.p.group.parent !== cena.scene) cena.scene.add(c.p.group);
  return c;
}
// Atores de episódio (ex.: Ciclope da Praça): shot.atores = [{ id, x, z, pose, face, d, voz }] — cada id vira UM card (criado uma vez), com atuação, boca e sombra de contato próprias (ver atores.js)
const ATORES = !!(CFG && CFG.shots.some(x => x.atores)), atoresCards = new Map();
if (ATORES) for (const id of new Set(CFG.shots.flatMap(x => (x.atores || []).map(a => a.id)))) atoresCards.set(id, await Polo3D.criar(Object.assign(opcoesCard(id), { emissivo: cena0.emissivoPolo })));
const fill = new THREE.PointLight(0xffb070, 0, 9, 2);   // preenchimento quente (só no macro)
const camera = new THREE.PerspectiveCamera(58, W / H, 0.2, 900);
const stats = { svg: [], render: [] };
let ULT = null, ATORES_ULT = [];   // último shot/estado/câmera calculados (borrão do whip_pan, vinheta e zona livre usam)
const cartoes = () => [polo, poloMacro, pai, agenor, ...[...pool.values()].map(c => c.p), ...atoresCards.values()].filter(Boolean).map(c => c.mesh.material);
const tintasAuditadas = new Set();
let cenaAtiva = null;

function ativar(cena) {
  if (cenaAtiva === cena) return;
  cenaAtiva = cena; const S = cena.scene;
  S.add(polo.group, fill); if (pai) S.add(pai.group); if (agenor) S.add(agenor.group); if (poloMacro) { S.add(poloMacro.group); poloMacro.group.visible = false; }
  renderer.toneMappingExposure = cena.exposicao;
  if (V3 && cena.v3) for (const c of [polo, poloMacro, pai, agenor, ...[...pool.values()].map(x => x.p), ...atoresCards.values()]) if (c) c.exposicaoV3(cena.v3.expoPolo);   // Polo: Neutral próprio na exposição do v2 (não passa pelo ACES)
  const e = CFG ? cena.emissivoPolo : 0.08;
  polo.mesh.material.emissiveIntensity = e; if (poloMacro) poloMacro.mesh.material.emissiveIntensity = e; if (pai) pai.mesh.material.emissiveIntensity = e; if (agenor) agenor.mesh.material.emissiveIntensity = e;
  for (const c of atoresCards.values()) c.mesh.material.emissiveIntensity = e;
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
  if (st.macro) {
    // macro: corpo inteiro (3 px/unid.) + overlay só do rosto em 7 px/unid., 3 cm à frente do card do corpo
    await polo.desenhar(st.d); colocar(polo, st, cena);
    await poloMacro.desenhar(st.d, st.extra || ''); colocar(poloMacro, st, cena); poloMacro.mesh.position.z = 0.03;
  } else { await polo.desenhar(st.d, st.extra || ''); colocar(polo, st, cena); }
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
  let atoresLista = [];
  for (const m of Object.values(cena.contatosAtor || {})) m.visible = false;
  if (ATORES) {
    for (const c of atoresCards.values()) c.group.visible = false;
    if (cenaAtiva === cena) {
      atoresLista = atoresEstado(shot_atual(t), t, CFG);
      for (const A of atoresLista) {
        const c = atoresCards.get(A.id); if (c.group.parent !== cena.scene) cena.scene.add(c.group);
        c.group.visible = true; await c.desenhar(A.st.d, A.st.extra || ''); colocar(c, A.st, cena);
        // sombra de contato própria (clone da do Polo), 2 cm acima do chão: sem z-fight com laje/caminho
        cena.contatosAtor = cena.contatosAtor || {}; let m = cena.contatosAtor[A.id]; if (!m) { m = cena.contato.clone(); cena.scene.add(m); cena.contatosAtor[A.id] = m; }
        const kk = opcoesCard(A.id).k || 1; m.visible = true; m.position.set(A.st.x - 0.05 * kk, cena.chao + 0.02, A.st.z + 0.03 * kk); m.scale.set(0.95 * kk, 0.5 * kk, 1);
      }
    }
  }
  ATORES_ULT = atoresLista;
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
    for (const c of [polo, poloMacro, pai, agenor, ...[...pool.values()].map(x => x.p), ...atoresCards.values()]) {
      if (!c || !c.group.visible) continue;
      const mul = sombraNoCartao(cena, c.group.position); c.mesh.material.color.multiply(mul); c.mesh.material.emissive.multiply(mul);
    }
  }
  if (CFG && cena.props) cena.props.atualizar(shot_atual(t), t, st, polo.group, { polo, agenor: ctxAg, cinema: !!(CIN && CIN.fluidez) });
  stats.svg.push(performance.now() - t0);
  const k = 1 - Math.min(0.45, st.hop * 1.6);
  cena.contato.position.set(st.x - 0.05, cena.chao + (ATORES ? 0.02 : 0.004), st.z + 0.03); cena.contato.scale.set(0.95 * k, 0.5 * k, 1);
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
let vig = null;
window.renderFrame = async (n) => {
  const cena = await poseia(n / FPS);
  const t0 = performance.now();
  if (CIN && ULT && ULT.cam.whip > 0.02 && ULT.cam.blur) renderBlur(cena, ULT); else renderer.render(cena.scene, camera);
  if (CIN && ULT && ULT.shot.vinheta) {
    const v = forcaVinheta(ULT.shot.vinheta, ULT.t - ULT.shot.t0, ULT.shot.t1 - ULT.shot.t0);
    if (v && v.forca > 0.002) { vig = vig || criarVinheta(W, H); vig.mat.uniforms.forca.value = v.forca; vig.mat.uniforms.raio.value = v.raio; renderer.autoClear = false; renderer.render(vig.scene, vig.cam); renderer.autoClear = true; }
  }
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
  const cena = await poseia(t), cards = [polo, agenor].filter(c => c && c.group.visible);
  const alvos = cards.map(c => ({ nome: c === polo ? 'polo' : 'agenor', x: c.group.position.x, y: c.group.position.y, z: c.group.position.z, alt: ATORES && c === polo ? alturasEstado('polo', ULT && ULT.st && ULT.st.d) : undefined }));
  for (const A of ATORES_ULT) { const g = atoresCards.get(A.id).group; alvos.push({ nome: A.nome, x: g.position.x, y: g.position.y, z: g.position.z, alt: alturasEstado(A.id, A.st.d) }); }
  const r = checarZonaLivre(cena.scene, camera, alvos);
  return Object.assign({ t, shot: ULT && ULT.shot.id, cena: `${cena.nome}/${cena.timeOfDay}` }, r);
};
// QA de câmera por geometria (tools/qa_ciclope.js): pitch, FOV e a projeção (NDC) do chapéu, olhos, queixo e orelhas de cada personagem visível
window.qaFrame = async (t) => {
  const cena = await poseia(t); camera.updateMatrixWorld(); const P = new THREE.Vector3(), dir = new THREE.Vector3(); camera.getWorldDirection(dir);
  const dr = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).normalize();   // direita da câmera (orelhas = ± raio da cabeça no plano do cartão)
  const proj = (x, y, z) => { P.set(x, y, z).project(camera); return [+P.x.toFixed(3), +P.y.toFixed(3), +P.z.toFixed(3)]; };
  const quem = [];
  const add = (nome, g, alt, raio) => { const p = g.position, o = (k) => proj(p.x + dr.x * k, p.y + alt.rosto, p.z + dr.z * k);
    quem.push({ nome, pos: p.toArray().map(v => +v.toFixed(2)), dist: +camera.position.distanceTo(p).toFixed(2), chapeu: proj(p.x, p.y + alt.chapeu, p.z), olhos: proj(p.x, p.y + alt.rosto, p.z), queixo: proj(p.x, p.y + alt.queixo, p.z), orelhaE: o(-raio), orelhaD: o(raio), pe: proj(p.x, p.y, p.z), peito: proj(p.x, p.y + (alt.rosto + alt.queixo) / 2 - 0.35, p.z) }); };
  if (polo.group.visible) add('polo', polo.group, alturasEstado('polo', ULT.st.d), 0.33);
  for (const A of ATORES_ULT) add(A.nome, atoresCards.get(A.id).group, alturasEstado(A.id, A.st.d), A.id === 'ciclope' ? 0.55 : A.id === 'cara' && A.st.d.hat !== 'none' ? 0.4 : 0.33);
  return { t, shot: ULT.shot.id, cena: `${cena.nome}/${cena.timeOfDay}`, cam: camera.position.toArray().map(v => +v.toFixed(3)), pitch: +(Math.asin(dir.y) * 180 / Math.PI).toFixed(2), fov: +camera.fov.toFixed(1), roll: ULT.shot.cameraStart.roll || 0, quem };
};
window.__cena = () => cenaAtiva; window.__camera = camera;   // depuração (Playwright): inspeciona adereços e câmera
window.pronto = true;
