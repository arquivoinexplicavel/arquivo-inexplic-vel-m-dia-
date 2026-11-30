// Espelho de verdade (reflexo planar) para o Pacote 3. Mesma matemática das poças (`poca.js`) mas para um retângulo vertical qualquer:
// o mundo é re-renderizado uma vez por quadro por uma câmera virtual refletida no plano do espelho (corte oblíquo, como o Reflector do three).
// O Polo (card DoubleSide), a cama, o guarda-roupa e a janela aparecem refletidos. Sem verde: tinta azul-lilás, brilho diagonal quente-branco.
//   criarEspelho(scene, { x, y, z, w, h, rotY = 0 (normal = +z girada por rotY), res = [720,1280], tinta = '#dfe4f6', forca = 0.94 })
import * as THREE from 'three';

export function criarEspelho(scene, { x, y, z, w, h, rotY = 0, res = [720, 1280], tinta = '#dfe4f6', forca = 0.94 }) {
  const geo = new THREE.PlaneGeometry(w, h);
  const rt = new THREE.WebGLRenderTarget(res[0], res[1], { type: THREE.HalfFloatType });
  const texM = new THREE.Matrix4();
  const mat = new THREE.ShaderMaterial({
    fog: false, polygonOffset: true, polygonOffsetFactor: -2,
    uniforms: { tRefl: { value: rt.texture }, texM: { value: texM }, tinta: { value: new THREE.Color(tinta) }, forca: { value: forca } },
    vertexShader: 'uniform mat4 texM; varying vec2 vUv; varying vec4 vR; void main(){ vUv = uv; vR = texM * modelMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tRefl; uniform vec3 tinta; uniform float forca; varying vec2 vUv; varying vec4 vR;
      void main(){
        vec3 refl = texture2D(tRefl, vR.xy / vR.w).rgb;
        vec3 c = mix(tinta * 0.55, refl * tinta, forca);
        float e = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
        c *= 0.86 + 0.14 * smoothstep(0.0, 0.07, e);                                      // cantos levemente mais escuros
        float d = vUv.x * 1.1 + vUv.y * 0.9;                                              // dois riscos de brilho diagonais (vidro)
        c += vec3(1.0, 0.97, 0.92) * (smoothstep(0.0, 0.05, 0.07 - abs(d - 0.62)) * 0.07 + smoothstep(0.0, 0.03, 0.035 - abs(d - 0.8)) * 0.05);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.position.set(x, y, z); mesh.rotation.y = rotY; mesh.renderOrder = 1; mesh.name = 'espelho'; mesh.frustumCulled = false; scene.add(mesh); mesh.updateMatrixWorld();

  const N = new THREE.Vector3(Math.sin(rotY), 0, Math.cos(rotY)), P0 = new THREE.Vector3(x, y, z);
  const camPos = new THREE.Vector3(), view = new THREE.Vector3(), look = new THREE.Vector3(), alvo = new THREE.Vector3();
  const rot = new THREE.Matrix4(), vc = new THREE.PerspectiveCamera(), plano = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4();
  mesh.onBeforeRender = (renderer, sc, camera) => {
    camPos.setFromMatrixPosition(camera.matrixWorld); view.subVectors(P0, camPos); if (view.dot(N) > 0) return;   // câmera atrás do espelho
    view.reflect(N).negate().add(P0);
    rot.extractRotation(camera.matrixWorld); look.set(0, 0, -1).applyMatrix4(rot).add(camPos);
    alvo.subVectors(P0, look).reflect(N).negate().add(P0);
    vc.position.copy(view); vc.up.set(0, 1, 0).applyMatrix4(rot).reflect(N); vc.lookAt(alvo);
    vc.far = camera.far; vc.updateMatrixWorld(); vc.projectionMatrix.copy(camera.projectionMatrix);
    texM.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); texM.multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    plano.setFromNormalAndCoplanarPoint(N, P0.clone().addScaledVector(N, 0.004)).applyMatrix4(vc.matrixWorldInverse);   // 4 mm à frente: não corta a própria moldura
    clip.set(plano.normal.x, plano.normal.y, plano.normal.z, plano.constant);
    const e = vc.projectionMatrix.elements;
    q.x = (Math.sign(clip.x) + e[8]) / e[0]; q.y = (Math.sign(clip.y) + e[9]) / e[5]; q.z = -1; q.w = (1 + e[10]) / e[14];
    clip.multiplyScalar(2 / clip.dot(q)); e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
    const rtAnt = renderer.getRenderTarget(), xr = renderer.xr.enabled, sa = renderer.shadowMap.autoUpdate;
    renderer.xr.enabled = false; renderer.shadowMap.autoUpdate = false; mesh.visible = false;
    renderer.setRenderTarget(rt); renderer.state.buffers.depth.setMask(true); if (renderer.autoClear === false) renderer.clear();
    renderer.render(sc, vc);
    mesh.visible = true; renderer.xr.enabled = xr; renderer.shadowMap.autoUpdate = sa; renderer.setRenderTarget(rtAnt);
  };
  return mesh;
}
