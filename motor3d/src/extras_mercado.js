// Extras do cenário "mercado" para o episódio da calma (opt-in: "extras":"mercado" no JSON). Tudo âmbar/quente (R ≥ G ≥ B), zero verde.
//  - porta de saída (parede da frente, z = 6, eixo do corredor; vidro com luz dourada de fora) -> E.porta = {x,z}
//  - cestinha vermelha: shot.cesta = {modo:'mao',quem,dx,y} | {modo:'chao',x,z}
//  - feixes de sol do entardecer entrando pelas janelas altas da parede esquerda (aditivos, leve oscilação) -> shot.feixes (0..1.5, padrão 0.6)
//  - halo de luz quente atrás do ator indicado -> shot.halo = { quem:'calmo', k:0..1.5 } ou número (vale para 'calmo')
//  - motas de poeira/luz flutuando -> shot.motas (0..1) em volta do ator do halo
// Determinístico (sem Math.random).
import * as THREE from 'three';

const mul = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function gradTex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

export const PORTA = { x: 0, z: 5.96, largura: 1.7 };

export function criarExtrasMercado(cena) {
  const g = new THREE.Group(); g.name = 'extras_mercado'; cena.scene.add(g);
  // ---------------------------------------------------------------- porta (parede da FRENTE, z = 6, no eixo do corredor): vidro com luz dourada de fora
  const ferro = new THREE.MeshToonMaterial({ color: '#4a3a46' });
  const luzFora = new THREE.MeshBasicMaterial({ map: gradTex(4, 64, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff3dc'); gr.addColorStop(1, '#ffd49a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), side: THREE.DoubleSide });
  const Z = PORTA.z, x0 = PORTA.x - PORTA.largura / 2, x1 = PORTA.x + PORTA.largura / 2;
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(PORTA.largura, 2.35), luzFora); vidro.position.set(PORTA.x, 1.18, Z); g.add(vidro);
  const barra = (w, h, dx, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), ferro); m.position.set(dx, y, Z - 0.04); m.castShadow = false; g.add(m); };
  barra(0.07, 2.42, x0, 1.21); barra(0.07, 2.42, x1, 1.21); barra(PORTA.largura + 0.07, 0.07, PORTA.x, 2.4); barra(0.04, 2.35, PORTA.x, 1.18);
  const luzPorta = new THREE.PointLight(0xffd8a0, 4.0, 8, 2); luzPorta.position.set(PORTA.x, 1.6, Z - 0.7); g.add(luzPorta);
  // ---------------------------------------------------------------- cestinha (vermelha, sem verde): na mão do ator ou no chão
  const cesta = new THREE.Group(); cesta.visible = false; g.add(cesta);
  const cm = new THREE.MeshToonMaterial({ color: "#c8404a" }), cd = new THREE.MeshToonMaterial({ color: '#8a2630' });
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.26), cm); corpo.position.y = 0.1; cesta.add(corpo);
  const borda = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.3), cd); borda.position.y = 0.2; cesta.add(borda);
  const alca = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.012, 6, 16, Math.PI), cd); alca.position.y = 0.2; cesta.add(alca);
  // ---------------------------------------------------------------- feixes de sol
  const feixeTex = gradTex(8, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,214,150,0.95)'); gr.addColorStop(0.55, 'rgba(255,196,120,0.38)'); gr.addColorStop(1, 'rgba(255,184,100,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const feixes = [];
  const d = (cena.luz && cena.luz.dirSol ? cena.luz.dirSol.clone().multiplyScalar(-1) : new THREE.Vector3(0.9, -0.3, -0.28)).normalize().multiplyScalar(9.5);   // direção real do sol (v3p pode mudá-la)
  [-6.6, -3.6, -0.6, 2.4].forEach((zj, i) => {
    for (const [ya, yb] of [[3.58, 3.58], [2.72, 2.72]]) {
      const A = new THREE.Vector3(-5.95, ya, zj + 0.05), B = new THREE.Vector3(-5.95, yb, zj + 1.55);
      const pos = new Float32Array([A.x, A.y, A.z, B.x, B.y, B.z, B.x + d.x, B.y + d.y, B.z + d.z, A.x + d.x, A.y + d.y, A.z + d.z]);
      const uv = new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]);
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex([0, 1, 2, 0, 2, 3]);
      const mat = new THREE.MeshBasicMaterial({ map: feixeTex, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 3; g.add(m); feixes.push({ mat, i });
    }
  });
  // ---------------------------------------------------------------- halo atrás do ator + motas
  const haloTex = gradTex(128, 128, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,230,170,1)'); gr.addColorStop(0.35, 'rgba(255,196,110,0.55)'); gr.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true }));
  halo.scale.set(3.6, 3.6, 1); halo.renderOrder = 1; halo.visible = false; g.add(halo);
  const R = mul(77), N = 70, mp = new Float32Array(N * 3), base = [];
  for (let i = 0; i < N; i++) base.push([(R() - 0.5) * 3.2, R() * 2.6, (R() - 0.5) * 2.4, R() * 6.28, 0.2 + R() * 0.4]);
  const mgeo = new THREE.BufferGeometry(); mgeo.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const motaTex = gradTex(32, 32, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const motas = new THREE.Points(mgeo, new THREE.PointsMaterial({ map: motaTex, size: 0.09, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
  motas.frustumCulled = false; motas.visible = false; motas.renderOrder = 4; g.add(motas);

  return {
    porta: PORTA, group: g,
    atualizar(shot, t, atores) {
      const fk = shot.feixes === undefined ? 0.6 : +shot.feixes;
      for (const f of feixes) f.mat.opacity = Math.max(0, 0.1 * fk * (0.85 + 0.15 * Math.sin(t * 0.9 + f.i * 1.7)));
      const h = shot.halo === undefined ? null : (typeof shot.halo === 'number' ? { quem: 'calmo', k: shot.halo } : shot.halo);
      const alvo = h && atores.find(a => a.cast === (h.quem || 'calmo'));
      if (alvo && h.k > 0) {
        halo.visible = true; halo.position.set(alvo.pos.x, alvo.pos.y + 1.35, alvo.pos.z - 0.55); halo.material.opacity = Math.min(1, 0.75 * h.k);
        halo.scale.setScalar(3.4 + 0.15 * Math.sin(t * 1.3));
      } else halo.visible = false;
      // cestinha: shot.cesta = { modo:'mao', quem:'surtado' } (acompanha a mão) | { modo:'chao', x, z } | ausente = escondida
      const C = shot.cesta;
      if (C) {
        const a = atores.find(q => q.cast === (C.quem || 'surtado_r')), caiu = C.queda !== undefined && t >= C.queda, u = caiu ? Math.min(1, (t - C.queda) / 0.28) : 0;
        if (C.modo === 'chao' || (caiu && C.x !== undefined)) { cesta.visible = true; cesta.position.set(C.x, 0.02 + (C.y ?? 0.4) * (1 - u * u) * (caiu ? 1 : 0), C.z); cesta.rotation.set(0, 0.35, 0); }
        else if (a) { cesta.visible = true; cesta.position.set(a.pos.x + (C.dx ?? -0.55), C.y ?? 0.3, a.pos.z + 0.12); cesta.rotation.set(0, 0, 0); } else cesta.visible = false;
      } else cesta.visible = false;
      const mk = shot.motas || 0;
      if (alvo && mk > 0) {
        motas.visible = true; motas.material.opacity = Math.min(1, 0.85 * mk);
        for (let i = 0; i < N; i++) { const b = base[i]; mp[i * 3] = alvo.pos.x + b[0] + 0.12 * Math.sin(t * b[4] + b[3]); mp[i * 3 + 1] = (b[1] + t * 0.08 * b[4] * 3) % 2.8 + 0.1; mp[i * 3 + 2] = alvo.pos.z + b[2] + 0.1 * Math.cos(t * b[4] + b[3]); }
        mgeo.attributes.position.needsUpdate = true;
      } else motas.visible = false;
    },
  };
}
