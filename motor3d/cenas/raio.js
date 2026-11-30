// Feixe de sol através de uma janela (volume aditivo): prisma do retângulo da janela até o piso, ao longo da direção real do sol (L.dirSol),
// com fade ao longo do comprimento e suavização nas bordas (mesmo truque do feixe do kit). Só dia/entardecer (a lua não desenha feixe).
//   feixeJanela(kit, parent, L, { x0, x1, y0, y1, z, pisoY = 0, forca = 0.14, cor = [1, 0.84, 0.56], max = 7 })
// A janela fica no plano z = const (parede do fundo); a luz anda em -dirSol. Se o sol estiver baixo demais, o prisma é cortado em `max` m.
import * as THREE from 'three';

export function feixeJanela(kit, parent, L, { x0, x1, y0, y1, z, pisoY = 0, forca = 0.14, cor = [1, 0.84, 0.56], max = 7 }) {
  if (L.noite || L.dirSol.y < 0.08) return null;
  const d = L.dirSol.clone().multiplyScalar(-1), c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => new THREE.Vector3(x, y, z));
  const fim = c.map(p => { const t = Math.min(max, (p.y - pisoY) / L.dirSol.y); return p.clone().addScaledVector(d, t); });
  const pos = [], fade = [], idx = [];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, b = pos.length / 3;
    for (const p of [c[i], c[j], fim[j], fim[i]]) pos.push(p.x, p.y, p.z); fade.push(1, 1, 0, 0); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('fd', new THREE.Float32BufferAttribute(fade, 1)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
    uniforms: { forca: { value: forca }, cor: { value: new THREE.Vector3(...cor) } },
    vertexShader: 'attribute float fd; varying vec3 vN; varying vec3 vV; varying float vF; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); vF = fd; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float forca; uniform vec3 cor; varying vec3 vN; varying vec3 vV; varying float vF; void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = (0.25 + pow(f, 1.6)) * forca * pow(vF, 1.3); gl_FragColor = vec4(cor * a, 1.0); }',
  }));
  m.renderOrder = 4; m.frustumCulled = false; parent.add(m); return m;
}
