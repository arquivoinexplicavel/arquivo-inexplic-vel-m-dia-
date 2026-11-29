// Motor 3D — protótipo "Rua do Polo". Expõe window.renderFrame(n) (determinístico) para o render quadro a quadro.
import * as THREE from 'three';
import { construirMundo, auditarVerde, FY, LAMPADA } from './mundo.js';
import { Polo3D, poloEstado, ATO } from './polo3d.js';
import { camAt } from './camera.js';

const FPS = 30, W = +(new URLSearchParams(location.search).get('w') || 1080), H = Math.round(W * 16 / 9);
await document.fonts.load('700 100px Fredoka');

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping;   // comprime só os realces: luz quente não estoura R+G (evita verde-limão no 4:2:0)
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

const { scene, spot, contato } = construirMundo();
const polo = await Polo3D.criar();
scene.add(polo.group);
const camera = new THREE.PerspectiveCamera(58, W / H, 0.2, 900);

const ruins = auditarVerde(scene);
const stats = { svg: [], render: [] };

// card do Polo no mundo: billboard cilíndrico "suave" (acompanha 82 % do giro da câmera) + flip de papel + pulinho
async function poseia(t) {
  const st = poloEstado(t);
  camAt(t, camera); camera.updateMatrixWorld();
  const t0 = performance.now();
  await polo.desenhar(st.d);
  stats.svg.push(performance.now() - t0);

  const g = polo.group;
  g.position.set(st.x, FY + st.hop, st.z);
  const yawCam = Math.atan2(camera.position.x - st.x, camera.position.z - st.z);
  g.rotation.set(0, yawCam * 0.82 + st.yaw, 0);
  polo.pivot.rotation.set(0, 0, st.roll);
  polo.pivot.scale.set(st.sx, st.sy, 1);

  // sombra de contato (cresce/some com o pulo)
  const k = 1 - Math.min(0.45, st.hop * 1.6);
  contato.position.set(st.x - 0.05, FY + 0.004, st.z + 0.03); contato.scale.set(0.95 * k, 0.5 * k, 1);
  // o cone de luz acompanha o Polo (aponta para o peito dele quando ele para)
  spot.target.position.set(THREE.MathUtils.lerp(st.x, ATO.xStop, 0.7) + 0.1, 0.75, st.z);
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
  w: W, h: H, verde: ruins, renderer: renderer.getContext().getParameter(renderer.getContext().VERSION),
  gpu: (() => { const e = renderer.getContext().getExtension('WEBGL_debug_renderer_info'); return e ? renderer.getContext().getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; })(),
  info: { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures }, stats,
});
window.pronto = true;
