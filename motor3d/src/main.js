// Motor 3D — protótipo "Rua do Polo". Expõe window.renderFrame(n) (determinístico) para o render quadro a quadro.
//   index.html                  → teste original de 5 s (roteiro fixo em polo3d.js/camera.js)
//   index.html?teste=rickclips  → teste de 6 s guiado por shots/rickclips.json (3 cortes, câmera agressiva)
import * as THREE from 'three';
import { construirMundo, auditarVerde, FY } from './mundo.js';
import { Polo3D, poloEstado, ATO } from './polo3d.js';
import { camAt } from './camera.js';
import { poseShot } from './atuacao.js';
import { camShot, shotEm } from './camshots.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1080), H = Math.round(W * 16 / 9);
const CFG = Q.get('teste') ? await (await fetch(`./shots/${Q.get('teste')}.json`)).json() : null;
const FPS = CFG ? CFG.fps : 30;
await document.fonts.load('700 100px Fredoka');

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;   // comprime só os realces: luz quente não estoura R+G (evita verde-limão no 4:2:0)
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

const { scene, spot, contato } = construirMundo();
const polo = await Polo3D.criar({ emissivo: CFG ? 0.26 : 0.08 });   // corpo inteiro, 3 px/unid.
scene.add(polo.group);
// macro: só o rosto (chapéu + cabeça + gola) em 7 px/unid. para o push-in a ~1 m não ficar borrado
const poloMacro = CFG ? await Polo3D.criar({ box: { x0: -150, y0: -475, w: 300, h: 265 }, px: 7, sombra: false, emissivo: 0.26 }) : null;
if (poloMacro) { scene.add(poloMacro.group); poloMacro.group.visible = false; }
const fill = new THREE.PointLight(0xffb070, 0, 9, 2); scene.add(fill);   // preenchimento quente (só no macro)
const camera = new THREE.PerspectiveCamera(58, W / H, 0.2, 900);

const ruins = auditarVerde(scene);
const stats = { svg: [], render: [] };

function colocar(p, st) {
  const g = p.group;
  g.position.set(st.x, FY + st.hop, st.z);
  const yawCam = Math.atan2(camera.position.x - st.x, camera.position.z - st.z);
  g.rotation.set(0, yawCam * 0.82 + st.yaw, 0);                 // billboard "suave": 82 % do giro da câmera
  p.pivot.rotation.set(st.lean || 0, 0, st.roll);               // lean = inclinar o tronco para a câmera (pitch 3D)
  p.pivot.scale.set(st.sx, st.sy, 1);
}

async function poseia(t) {
  let st;
  if (CFG) {
    const shot = shotEm(CFG.shots, t);
    st = poseShot(shot, t);
    camShot(shot, t, camera, st); camera.updateMatrixWorld();
    polo.group.visible = true; poloMacro.group.visible = !!st.macro;
    fill.intensity = shot.luzFill || 0; fill.position.set(camera.position.x + 0.25, camera.position.y + 0.2, camera.position.z + 0.1);
    spot.target.position.set(0.8, 0.7, -3.0);                    // o cone fica no ponto do poste, o Polo entra e sai dele
  } else {
    st = poloEstado(t); camAt(t, camera); camera.updateMatrixWorld();
    spot.target.position.set(THREE.MathUtils.lerp(st.x, ATO.xStop, 0.7) + 0.1, 0.75, st.z);
  }
  const t0 = performance.now();
  if (st.macro) {
    // macro: corpo inteiro (3 px/unid.) + overlay só do rosto em 7 px/unid., 3 cm à frente do card do corpo
    await polo.desenhar(st.d); colocar(polo, st);
    await poloMacro.desenhar(st.d, st.extra || ''); colocar(poloMacro, st); poloMacro.mesh.position.z = 0.03;
  } else { await polo.desenhar(st.d, st.extra || ''); colocar(polo, st); }
  stats.svg.push(performance.now() - t0);
  const k = 1 - Math.min(0.45, st.hop * 1.6);
  contato.position.set(st.x - 0.05, FY + 0.004, st.z + 0.03); contato.scale.set(0.95 * k, 0.5 * k, 1);
  return st;
}

window.renderFrame = async (n) => {
  await poseia(n / FPS);
  const t0 = performance.now();
  renderer.render(scene, camera);
  renderer.getContext().finish();
  stats.render.push(performance.now() - t0);
  return n;
};
window.motorInfo = () => ({
  w: W, h: H, verde: ruins, frames: CFG ? Math.round(CFG.duracao * FPS) : 150,
  gpu: (() => { const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; })(),
  info: { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures }, stats,
});
window.pronto = true;
