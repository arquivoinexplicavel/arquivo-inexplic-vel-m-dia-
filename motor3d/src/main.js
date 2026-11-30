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
import { poseShot, paiEstado } from './atuacao.js';
import { registrarElenco, agenorEstado, listaFigurantes } from './personagens.js';
import { criarProps } from './props.js';
import { camShot, shotEm } from './camshots.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1080), H = Math.round(W * 16 / 9);
const CFG = Q.get('teste') ? await (await fetch(`./shots/${Q.get('teste')}.json`)).json() : null;
const FPS = CFG ? CFG.fps : 30;
const CENA_PADRAO = Q.get('cena') || CFG?.cena || 'rua', HORA_PADRAO = Q.get('hora') || CFG?.timeOfDay || 'noite';
await document.fonts.load('700 100px Fredoka');

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;   // comprime só os realces: luz quente não estoura R+G (evita verde-limão no 4:2:0)
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

// cenas sob demanda (cache por nome+horário): um mesmo episódio pode cortar entre locais
const cenas = new Map(), ruins = [];
function obterCena(nome, hora) {
  const k = nome + '/' + hora; if (cenas.has(k)) return cenas.get(k);
  const c = criarCena3D(nome, hora); cenas.set(k, c);
  for (const v of c.verde) ruins.push(`${k}: ${v}`);
  if (CFG) { c.props = criarProps(c); for (const v of auditarVerde(c.scene)) if (!c.verde.includes(v)) ruins.push(`${k} (adereços): ${v}`); }   // adereços do episódio entram na auditoria de verde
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
const fill = new THREE.PointLight(0xffb070, 0, 9, 2);   // preenchimento quente (só no macro)
const camera = new THREE.PerspectiveCamera(58, W / H, 0.2, 900);
const stats = { svg: [], render: [] };
let cenaAtiva = null;

function ativar(cena) {
  if (cenaAtiva === cena) return;
  cenaAtiva = cena; const S = cena.scene;
  S.add(polo.group, fill); if (pai) S.add(pai.group); if (agenor) S.add(agenor.group); if (poloMacro) { S.add(poloMacro.group); poloMacro.group.visible = false; }
  renderer.toneMappingExposure = cena.exposicao;
  const e = CFG ? cena.emissivoPolo : 0.08;
  polo.mesh.material.emissiveIntensity = e; if (poloMacro) poloMacro.mesh.material.emissiveIntensity = e; if (pai) pai.mesh.material.emissiveIntensity = e; if (agenor) agenor.mesh.material.emissiveIntensity = e;
}

function colocar(p, st, cena) {
  const g = p.group;
  g.position.set(st.x, cena.chao + st.hop, st.z);
  const yawCam = Math.atan2(camera.position.x - st.x, camera.position.z - st.z);
  g.rotation.set(0, yawCam * 0.82 + st.yaw, 0);                 // billboard "suave": 82 % do giro da câmera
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
    camShot(shot, t, camera, st); camera.updateMatrixWorld();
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
  if (CFG && cena.props) cena.props.atualizar(shot_atual(t), t, st, polo.group, { polo, agenor: ctxAg });
  stats.svg.push(performance.now() - t0);
  const k = 1 - Math.min(0.45, st.hop * 1.6);
  cena.contato.position.set(st.x - 0.05, cena.chao + 0.004, st.z + 0.03); cena.contato.scale.set(0.95 * k, 0.5 * k, 1);
  return cena;
}

window.renderFrame = async (n) => {
  const cena = await poseia(n / FPS);
  const t0 = performance.now();
  renderer.render(cena.scene, camera);
  renderer.getContext().finish();
  stats.render.push(performance.now() - t0);
  return n;
};
window.motorInfo = () => ({
  w: W, h: H, verde: ruins, cena: cenaAtiva && `${cenaAtiva.nome}/${cenaAtiva.timeOfDay}`, frames: CFG ? Math.round(CFG.duracao * FPS) : 150,
  gpu: (() => { const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; })(),
  info: { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures }, stats,
});
window.__cena = () => cenaAtiva; window.__camera = camera;   // depuração (Playwright): inspeciona adereços e câmera
window.pronto = true;
