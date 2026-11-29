// Poças reflexivas de verdade (reflexo planar): TODAS as poças de uma cena viram UMA malha só, então o mundo é re-renderizado
// espelhado uma única vez por quadro (câmera virtual refletida no plano do chão + corte oblíquo, como o Reflector do three).
// O Polo (card), os postes, as lâmpadas e as paredes aparecem refletidos no chão molhado. Sem verde: a água é anil-escuro.
import * as THREE from 'three';
import * as TX from '../src/texturas.js';

export function criarPocas(scene, { y, lista, agua = '#171430', res = [540, 960], forca = 0.92, ondulacao = 0.0035 }) {
  // atlas de máscaras: 4 blobs irregulares lado a lado (1024 x 256)
  const mk = TX.pocaMascaraTex; const atlas = TX.canvasTex(1024, 256, (g) => { for (let k = 0; k < 4; k++) g.drawImage(mk(k + 1).image, k * 256, 0); }, { srgb: false, aniso: 4 });
  const pos = [], uv = [], idx = [];
  lista.forEach((p, n) => {
    const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0), hw = p.w / 2, hd = p.d / 2, k = (p.k ?? n) % 4;
    [[-hw, -hd, 0, 0], [hw, -hd, 1, 0], [hw, hd, 1, 1], [-hw, hd, 0, 1]].forEach(([lx, lz, u, v]) => {
      pos.push(p.x + lx * c - lz * s, y, p.z + lx * s + lz * c); uv.push((k + u) / 4, 1 - v);
    });
    const b = n * 4; idx.push(b, b + 2, b + 1, b, b + 3, b + 2);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const rt = new THREE.WebGLRenderTarget(res[0], res[1], { type: THREE.HalfFloatType });
  const texM = new THREE.Matrix4();
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: false,
    uniforms: { tRefl: { value: rt.texture }, mask: { value: atlas }, texM: { value: texM }, agua: { value: new THREE.Color(agua) }, forca: { value: forca }, ond: { value: ondulacao } },
    vertexShader: 'uniform mat4 texM; varying vec2 vUv; varying vec4 vR; void main(){ vUv = uv; vR = texM * vec4(position, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tRefl; uniform sampler2D mask; uniform vec3 agua; uniform float forca; uniform float ond; varying vec2 vUv; varying vec4 vR;
      void main(){
        float m = texture2D(mask, vUv).r; if (m < 0.03) discard;
        vec2 q = vR.xy / vR.w; q += vec2(sin(vUv.y * 24.0 + vUv.x * 11.0), cos(vUv.x * 19.0 - vUv.y * 9.0)) * ond;   // ondulação estática
        vec3 refl = texture2D(tRefl, q).rgb;
        vec3 c = mix(agua, refl, forca);
        gl_FragColor = vec4(c, smoothstep(0.03, 0.55, m) * 0.97);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = 3; mesh.frustumCulled = false; mesh.name = 'pocas'; scene.add(mesh);

  // ---- reflexo planar (matemática do Reflector do three, plano horizontal y = y0)
  const N = new THREE.Vector3(0, 1, 0), P0 = new THREE.Vector3(0, y, 0), camPos = new THREE.Vector3(), view = new THREE.Vector3(), look = new THREE.Vector3(), alvo = new THREE.Vector3();
  const rot = new THREE.Matrix4(), vc = new THREE.PerspectiveCamera(), plano = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4();
  mesh.onBeforeRender = (renderer, sc, camera) => {
    camPos.setFromMatrixPosition(camera.matrixWorld); view.subVectors(P0, camPos); if (view.dot(N) > 0) return;   // câmera abaixo do chão
    view.reflect(N).negate().add(P0);
    rot.extractRotation(camera.matrixWorld); look.set(0, 0, -1).applyMatrix4(rot).add(camPos);
    alvo.subVectors(P0, look).reflect(N).negate().add(P0);
    vc.position.copy(view); vc.up.set(0, 1, 0).applyMatrix4(rot).reflect(N); vc.lookAt(alvo);
    vc.far = camera.far; vc.updateMatrixWorld(); vc.projectionMatrix.copy(camera.projectionMatrix);
    texM.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); texM.multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    plano.setFromNormalAndCoplanarPoint(N, P0).applyMatrix4(vc.matrixWorldInverse);
    clip.set(plano.normal.x, plano.normal.y, plano.normal.z, plano.constant);
    const pm = vc.projectionMatrix, e = pm.elements;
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
