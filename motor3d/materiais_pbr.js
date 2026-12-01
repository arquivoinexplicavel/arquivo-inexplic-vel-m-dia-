// Materiais PBR procedurais do Visual v3 (motor3d). Tudo gerado em <canvas> (sem arquivo de imagem), com CACHE por tipo/variante:
// cada textura de bump/roughness nasce uma vez por página e é reaproveitada por todos os materiais e cenários (peso de render ≈ 0).
//
// COMO FUNCIONA
//   Os cenários continuam sendo construídos com MeshToonMaterial (kit.T). No modo v3, `atualizarMateriais(scene, ctx)` percorre a cena e troca
//   cada MeshToonMaterial por um MeshStandardMaterial equivalente (mesma cor, mesmo map, mesmo emissivo) + bumpMap + roughnessMap + metalness.
//   O TIPO de superfície vem de (1) `material.userData.pbr` (dica explícita: kit.T(cor, { pbr: 'metal' })), ou (2) `material.map.userData.pbr`
//   (as texturas de src/texturas.js são marcadas: asfalto, calcada, madeira, tijolo...). Sem tipo = plástico fosco (rough .78, sem bump).
//   Vidro: MeshBasicMaterial claro e quase transparente vira vidro PBR (rough .05, reflete o ambiente).
//   ZERO VERDE: nada aqui muda a matiz da cor-base; bump/roughness são mapas em tons de cinza (dados, não cor).
//
// TIPOS (dica `pbr`): asfalto, calcada, paralelepipedo, terra, madeira, tijolo, parede (reboco), concreto, piso, ceramica, ladrilho, azulejo,
//                    marmore, metal, esmalte, agua, vidro.  Para um tipo novo: acrescente em PERFIL e em GERADORES.
import * as THREE from 'three';
import { canvasTex, mulberry } from './src/texturas.js';

// roughness base (multiplica o roughnessMap, que já guarda a variação), metalness, bump (escala), reflexo do ambiente
// o bump do three é por derivada de tela (dFdx): textura magnificada com poucos níveis de diferença por pixel quase não aparece; BUMP_K compensa
const BUMP_K = 3.5;
const PERFIL = {
  padrao:         { rough: 0.78, metal: 0.0, env: 0.6 },
  asfalto:        { rough: 1, metal: 0.0, bump: 2.2, env: 0.9, mapa: 'asfalto' },
  calcada:        { rough: 1, metal: 0.0, bump: 2.4, env: 0.7, mapa: 'calcada' },
  paralelepipedo: { rough: 1, metal: 0.0, bump: 3.2, env: 1.2, mapa: 'paralelepipedo' },
  terra:          { rough: 1, metal: 0.0, bump: 1.6, env: 0.4, mapa: 'terra' },
  madeira:        { rough: 1, metal: 0.0, bump: 1.8, env: 0.8, mapa: 'madeira' },
  tijolo:         { rough: 1, metal: 0.0, bump: 3.0, env: 0.5, mapa: 'tijolo' },
  parede:         { rough: 1, metal: 0.0, bump: 1.3, env: 0.4, mapa: 'parede', mundo: 2.0 },
  reboco:         { rough: 1, metal: 0.0, bump: 1.3, env: 0.4, mapa: 'parede' },
  concreto:       { rough: 1, metal: 0.0, bump: 1.8, env: 0.4, mapa: 'concreto' },
  piso:           { rough: 1, metal: 0.0, bump: 1.4, env: 0.9, mapa: 'piso' },
  ceramica:       { rough: 1, metal: 0.0, bump: 1.6, env: 1.1, mapa: 'ceramica' },
  ladrilho:       { rough: 1, metal: 0.0, bump: 1.6, env: 1.2, mapa: 'ladrilho' },
  azulejo:        { rough: 1, metal: 0.0, bump: 1.6, env: 1.2, mapa: 'azulejo' },
  marmore:        { rough: 1, metal: 0.0, bump: 0.6, env: 1.5, mapa: 'marmore', mundo: 1.2 },
  metal:          { rough: 1, metal: 0.82, bump: 0.8, env: 1.6, mapa: 'metal', mundo: 0.5 },
  esmalte:        { rough: 0.38, metal: 0.12, env: 1.2 },
  agua:           { rough: 0.08, metal: 0.0, env: 1.8 },
  vidro:          { rough: 0.04, metal: 0.0, env: 2.4 },
};

// ------------------------------------------------------------------------------------------------ texturas de bump/roughness (cache)
const _cache = new Map();
const cinza = (v) => { v = Math.max(0, Math.min(255, v | 0)); return `rgb(${v},${v},${v})`; };
const dado = (w, h, desenho) => canvasTex(w, h, desenho, { repeat: true, srgb: false, aniso: 8 });   // dado (não é cor): sem conversão sRGB

// pontinhos de granulação: n retângulos pequenos entre lo..hi de cinza
function granulo(g, r, w, h, n, tam, lo, hi, alfa) {
  for (let i = 0; i < n; i++) { g.fillStyle = cinza(lo + r() * (hi - lo)); g.globalAlpha = alfa * (0.5 + r() * 0.5); g.fillRect(r() * w, r() * h, 1 + r() * tam, 1 + r() * tam); }
  g.globalAlpha = 1;
}
// manchas macias (variação de brilho/rugosidade em escala média)
function manchas(g, r, w, h, n, rMin, rMax, lo, hi, alfa, blur = 5) {
  g.filter = `blur(${blur}px)`;
  for (let i = 0; i < n; i++) { g.fillStyle = cinza(lo + r() * (hi - lo)); g.globalAlpha = alfa; g.beginPath(); g.ellipse(r() * w, r() * h, rMin + r() * (rMax - rMin), rMin + r() * (rMax - rMin) * 0.7, r() * 3, 0, 7); g.fill(); }
  g.filter = 'none'; g.globalAlpha = 1;
}
// ladrilhos/tijolos em fileiras (com junta): bw × bh, deslocamento por fileira; bump = ladrilho alto, junta baixa
function fileiras(g, r, w, h, bw, bh, desloc, { junta = 3, alto = [150, 205], baixo = 55, rough = [200, 240], roughJunta = 255, domo = false } = {}) {
  for (let row = 0; row * bh < h + bh; row++) for (let col = -1; col * bw < w + bw; col++) {
    const x = col * bw + (row % 2) * desloc, y = row * bh, v = alto[0] + r() * (alto[1] - alto[0]);
    g.fillStyle = cinza(v);
    if (domo) { const gr = g.createRadialGradient(x + bw / 2, y + bh / 2, 2, x + bw / 2, y + bh / 2, bw * 0.62); gr.addColorStop(0, cinza(v + 40)); gr.addColorStop(1, cinza(v - 60)); g.fillStyle = gr; }
    g.fillRect(x + junta / 2, y + junta / 2, bw - junta, bh - junta);
  }
}

const GERADORES = {
  // ---- asfalto: granulação áspera, pedrinhas e trincas; "umido" abre poças rugosidade-baixa (reflexo de luz quente à noite)
  asfalto(umido) {
    const w = 256, h = 256, rb = mulberry(501), rr = mulberry(502);
    const bump = dado(w, h, (g) => { g.fillStyle = cinza(120); g.fillRect(0, 0, w, h); granulo(g, rb, w, h, 9000, 2, 40, 210, 0.55);
      for (let i = 0; i < 380; i++) { g.fillStyle = cinza(170 + rb() * 70); g.globalAlpha = 0.7; g.beginPath(); g.ellipse(rb() * w, rb() * h, 0.8 + rb() * 2, 0.8 + rb() * 1.6, rb() * 3, 0, 7); g.fill(); } g.globalAlpha = 1;
      g.strokeStyle = cinza(25); g.lineWidth = 1.4; for (let i = 0; i < 4; i++) { g.beginPath(); let x = rb() * w, y = rb() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rb() * 40 - 20; y += 12 + rb() * 24; g.lineTo(x, y); } g.stroke(); } });
    const rough = dado(w, h, (g) => { g.fillStyle = cinza(umido ? 215 : 238); g.fillRect(0, 0, w, h); granulo(g, rr, w, h, 5000, 2, 190, 255, 0.5);
      manchas(g, rr, w, h, umido ? 16 : 5, 18, umido ? 60 : 36, umido ? 25 : 150, umido ? 85 : 200, umido ? 0.85 : 0.5, 7); });
    return { bump, rough };
  },
  // ---- calçada: lajotas 128×64 em junta amarrada (mesma grade da textura de cor)
  calcada(umido) {
    const w = 512, h = 512, rb = mulberry(511), rr = mulberry(512);
    const bump = dado(w, h, (g) => { g.fillStyle = cinza(50); g.fillRect(0, 0, w, h); fileiras(g, rb, w, h, 128, 64, 64, { junta: 6, alto: [150, 195] }); granulo(g, rb, w, h, 5000, 2, 90, 220, 0.35); });
    const rough = dado(w, h, (g) => { g.fillStyle = cinza(255); g.fillRect(0, 0, w, h); fileiras(g, rr, w, h, 128, 64, 64, { junta: 6, alto: [umido ? 175 : 205, umido ? 215 : 240] }); manchas(g, rr, w, h, umido ? 10 : 4, 30, 80, umido ? 120 : 180, 220, 0.5, 8); granulo(g, rr, w, h, 3000, 2, 150, 255, 0.3); });
    return { bump, rough };
  },
  // ---- paralelepípedo molhado: cada pedra é uma cúpula brilhante, a junta é áspera
  paralelepipedo(umido) {
    const w = 512, h = 512, rb = mulberry(521), rr = mulberry(522), n = 8, s = w / n;
    const desenhar = (g, r, claro, base, gap) => { g.fillStyle = cinza(gap); g.fillRect(0, 0, w, h);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * s + (j % 2) * s * 0.5 + (r() - 0.5) * 4, y = j * s + (r() - 0.5) * 4; const v = base + r() * 40;
        const gr = g.createRadialGradient(x + s / 2, y + s / 2, 3, x + s / 2, y + s / 2, s * 0.58); gr.addColorStop(0, cinza(v + claro)); gr.addColorStop(1, cinza(v - claro * 0.9));
        g.fillStyle = gr; g.beginPath(); g.roundRect(x + 3, y + 3, s - 6, s - 6, 12); g.fill(); } };
    const bump = dado(w, h, (g) => { desenhar(g, rb, 55, 130, 25); granulo(g, rb, w, h, 3000, 2, 70, 200, 0.3); });
    const rough = dado(w, h, (g) => { desenhar(g, rr, 0, umido ? 70 : 140, 255); manchas(g, rr, w, h, 14, 20, 70, 20, 130, 0.5, 6); });
    return { bump, rough };
  },
  terra() {
    const w = 256, h = 256, rb = mulberry(531), rr = mulberry(532);
    return { bump: dado(w, h, (g) => { g.fillStyle = cinza(125); g.fillRect(0, 0, w, h); granulo(g, rb, w, h, 7000, 3, 50, 210, 0.5); manchas(g, rb, w, h, 40, 6, 24, 90, 170, 0.3, 3); }),
      rough: dado(w, h, (g) => { g.fillStyle = cinza(240); g.fillRect(0, 0, w, h); granulo(g, rr, w, h, 3000, 3, 190, 255, 0.5); }) };
  },
  // ---- madeira: veios longos (bump) e brilho desigual (rough varia em faixas); `tabuas` (textura 512) ganha emendas de tábua
  madeira(umido, tex) {
    const w = 256, h = 256, rb = mulberry(541), rr = mulberry(542), tabuas = !!(tex && tex.image && tex.image.height >= 512);
    const veios = (g, r, lo, hi, n) => { for (let i = 0; i < n; i++) { g.strokeStyle = cinza(lo + r() * (hi - lo)); g.globalAlpha = 0.25 + r() * 0.5; g.lineWidth = 0.8 + r() * 2.4; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + r() * 10 - 5, w * 0.6, y + r() * 10 - 5, w, y + r() * 8 - 4); g.stroke(); } g.globalAlpha = 1; };
    const emenda = (g, v) => { if (!tabuas) return; g.fillStyle = cinza(v); for (let k = 0; k < 4; k++) g.fillRect(0, k * h / 4 - 1, w, 3); };
    return { bump: dado(w, h, (g) => { g.fillStyle = cinza(135); g.fillRect(0, 0, w, h); veios(g, rb, 40, 200, 90); granulo(g, rb, w, h, 1500, 2, 80, 190, 0.25); emenda(g, 20); }),
      rough: dado(w, h, (g) => { g.fillStyle = cinza(150); g.fillRect(0, 0, w, h); veios(g, rr, 95, 230, 60); manchas(g, rr, w, h, 12, 20, 70, 95, 200, 0.35, 8); emenda(g, 250); }) };
  },
  // ---- tijolo: tijolos individuais em relevo, junta funda; rugosidade alta com leve variação
  tijolo(umido, tex) {
    const w = 256, h = 256, rb = mulberry(551), rr = mulberry(552), larg = tex && tex.image && tex.image.width >= 512, bw = larg ? 80 : 64, bh = 32;   // beco = 512 px (tijolos de 80), rua = 256 px (de 64)
    const W = larg ? 512 : 256, H = larg ? 512 : 128;
    return { bump: dado(W, H, (g) => { g.fillStyle = cinza(40); g.fillRect(0, 0, W, H); fileiras(g, rb, W, H, bw, bh, bw / 2, { junta: 4, alto: [140, 210] }); granulo(g, rb, W, H, larg ? 6000 : 2500, 2, 80, 230, 0.4); }),
      rough: dado(W, H, (g) => { g.fillStyle = cinza(255); g.fillRect(0, 0, W, H); fileiras(g, rr, W, H, bw, bh, bw / 2, { junta: 4, alto: [190, 235] }); manchas(g, rr, W, H, 10, 12, 40, 150, 230, 0.4, 5); }) };
  },
  // ---- reboco: micro-relevo sutil (nunca cor lisa); serve de parede/teto em escala de mundo
  parede() {
    const w = 256, h = 256, rb = mulberry(561), rr = mulberry(562);
    return { bump: dado(w, h, (g) => { g.fillStyle = cinza(128); g.fillRect(0, 0, w, h); manchas(g, rb, w, h, 160, 3, 14, 60, 200, 0.12, 2); granulo(g, rb, w, h, 5000, 2, 60, 200, 0.35);
        for (let i = 0; i < 5; i++) { g.strokeStyle = cinza(60); g.globalAlpha = 0.4; g.lineWidth = 1; g.beginPath(); const x = rb() * w, y = rb() * h; g.moveTo(x, y); g.quadraticCurveTo(x + rb() * 40 - 20, y + 25, x + rb() * 30 - 15, y + 55); g.stroke(); } g.globalAlpha = 1; }),
      rough: dado(w, h, (g) => { g.fillStyle = cinza(235); g.fillRect(0, 0, w, h); manchas(g, rr, w, h, 30, 10, 40, 160, 255, 0.35, 6); granulo(g, rr, w, h, 2000, 2, 200, 255, 0.4); }) };
  },
  concreto() {
    const w = 256, h = 256, rb = mulberry(571), rr = mulberry(572);
    return { bump: dado(w, h, (g) => { g.fillStyle = cinza(128); g.fillRect(0, 0, w, h); granulo(g, rb, w, h, 6000, 3, 50, 210, 0.45); manchas(g, rb, w, h, 50, 4, 20, 70, 190, 0.2, 3); for (let i = 0; i < 60; i++) { g.fillStyle = cinza(30); g.globalAlpha = 0.7; g.beginPath(); g.arc(rb() * w, rb() * h, 0.8 + rb() * 1.8, 0, 7); g.fill(); } g.globalAlpha = 1; }),
      rough: dado(w, h, (g) => { g.fillStyle = cinza(240); g.fillRect(0, 0, w, h); manchas(g, rr, w, h, 24, 12, 50, 170, 255, 0.4, 6); }) };
  },
  // ---- piso de placas (4×4) e cerâmica (2×2): junta áspera, placa lisa e lustrosa
  piso() { return placas(4, 512, 581, 150, 0.55); },
  ceramica() { return placas(2, 512, 591, 175, 0.28); },
  // ladrilho solto (UV 0..1 = 1 ladrilho): borda com chanfro e rejunte; centro lustroso
  ladrilho() {
    const w = 128, h = 128, rb = mulberry(601);
    return { bump: dado(w, h, (g) => { g.fillStyle = cinza(40); g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, cinza(215)); gr.addColorStop(1, cinza(185)); g.fillStyle = gr; g.fillRect(5, 5, w - 10, h - 10); granulo(g, rb, w, h, 300, 2, 150, 220, 0.25); }),
      rough: dado(w, h, (g) => { g.fillStyle = cinza(255); g.fillRect(0, 0, w, h); g.fillStyle = cinza(58); g.fillRect(5, 5, w - 10, h - 10); manchas(g, rb, w, h, 5, 10, 30, 40, 130, 0.35, 5); }) };
  },
  // azulejo "metrô" 64×32 em fileiras defasadas: placa vitrificada, rejunte áspero
  azulejo() {
    const w = 256, h = 256, rb = mulberry(611), rr = mulberry(612);
    return { bump: dado(w, h, (g) => { g.fillStyle = cinza(45); g.fillRect(0, 0, w, h); fileiras(g, rb, w, h, 64, 32, 32, { junta: 3, alto: [190, 215] }); }),
      rough: dado(w, h, (g) => { g.fillStyle = cinza(255); g.fillRect(0, 0, w, h); fileiras(g, rr, w, h, 64, 32, 32, { junta: 3, alto: [48, 78] }); manchas(g, rr, w, h, 6, 20, 50, 40, 110, 0.3, 6); }) };
  },
  // mármore: veios finos em relevo mínimo, polido (rugosidade baixa com nuvens)
  marmore() {
    const w = 256, h = 256, rb = mulberry(621), rr = mulberry(622);
    const veio = (g, r, ctx, lo, hi) => { for (let i = 0; i < 14; i++) { g.strokeStyle = cinza(lo + r() * (hi - lo)); g.globalAlpha = 0.35 + r() * 0.4; g.lineWidth = 0.6 + r() * 1.8; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += r() * 50 - 15; y += r() * 40 - 20; g.lineTo(x, y); } g.stroke(); } g.globalAlpha = 1; };
    return { bump: dado(w, h, (g) => { g.fillStyle = cinza(135); g.fillRect(0, 0, w, h); veio(g, rb, 0, 70, 120); manchas(g, rb, w, h, 18, 20, 70, 110, 160, 0.2, 8); }),
      rough: dado(w, h, (g) => { g.fillStyle = cinza(52); g.fillRect(0, 0, w, h); manchas(g, rr, w, h, 20, 20, 70, 30, 110, 0.4, 10); veio(g, rr, 0, 80, 140); }) };
  },
  // metal: escovado (linhas horizontais) com brilho desigual
  metal() {
    const w = 128, h = 128, rb = mulberry(631), rr = mulberry(632);
    const risco = (g, r, lo, hi, n) => { for (let i = 0; i < n; i++) { g.fillStyle = cinza(lo + r() * (hi - lo)); g.globalAlpha = 0.5; g.fillRect(0, r() * h, w, 0.7 + r() * 1.3); } g.globalAlpha = 1; };
    return { bump: dado(w, h, (g) => { g.fillStyle = cinza(128); g.fillRect(0, 0, w, h); risco(g, rb, 60, 200, 120); granulo(g, rb, w, h, 200, 2, 80, 190, 0.3); }),
      rough: dado(w, h, (g) => { g.fillStyle = cinza(95); g.fillRect(0, 0, w, h); risco(g, rr, 50, 170, 80); manchas(g, rr, w, h, 6, 12, 40, 120, 210, 0.4, 5); }) };
  },
};
function placas(n, S, seed, alto, roughPlaca) {
  const rb = mulberry(seed), rr = mulberry(seed + 1), s = S / n;
  return { bump: dado(S, S, (g) => { g.fillStyle = cinza(45); g.fillRect(0, 0, S, S); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { g.fillStyle = cinza(alto + rb() * 30); g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); } granulo(g, rb, S, S, 2500, 2, 100, 220, 0.25); }),
    rough: dado(S, S, (g) => { g.fillStyle = cinza(255); g.fillRect(0, 0, S, S); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { g.fillStyle = cinza(roughPlaca * 255 + rr() * 30); g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); } manchas(g, rr, S, S, 14, 20, 70, 60, 170, 0.3, 8); }) };
}

// bump + roughness de um tipo (cache). `umido` só muda asfalto/calçada/paralelepípedo (ver GERADORES). `tex` = textura de cor original (pista de tamanho/layout).
export function texturaPBR(tipo, { umido = false, tex = null } = {}) {
  const gen = GERADORES[(PERFIL[tipo] || {}).mapa];
  if (!gen) return null;
  const chave = `${PERFIL[tipo].mapa}|${umido ? 'u' : 's'}|${tex && tex.image ? tex.image.width + 'x' + tex.image.height : '-'}`;
  if (!_cache.has(chave)) _cache.set(chave, gen(umido, tex));
  return _cache.get(chave);
}

// ------------------------------------------------------------------------------------------------ conversão de materiais
const _mat = new WeakMap();   // material original → material PBR (os meshes que dividiam um material continuam dividindo)
const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;

// UV em escala de mundo para caixas/planos SEM textura de cor (reboco, mármore, metal): `tile` = metros por repetição
function uvMundo(geo, tile) {
  if (geo.userData.uvMundo || !geo.parameters) return;
  const p = geo.parameters, uv = geo.attributes.uv; if (!uv) return;
  for (let i = 0; i < uv.count; i++) if (uv.getX(i) > 1.01 || uv.getY(i) > 1.01) { geo.userData.uvMundo = true; return; }   // UV já ladrilhado pelo cenário (kit.B com tile): mantém
  if (geo.type === 'BoxGeometry' && (p.widthSegments || 1) === 1 && (p.heightSegments || 1) === 1 && (p.depthSegments || 1) === 1) {
    const w = p.width, h = p.height, d = p.depth, f = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let i = 0; i < uv.count; i++) { const [a, b] = f[(i / 4) | 0]; uv.setXY(i, uv.getX(i) * a / tile, uv.getY(i) * b / tile); }
  } else if (geo.type === 'PlaneGeometry') {
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * p.width / tile, uv.getY(i) * p.height / tile);
  } else return;
  uv.needsUpdate = true; geo.userData.uvMundo = true;
}

function converter(m, mesh, ctx) {
  if (_mat.has(m)) return _mat.get(m);
  let alvo = m;
  let tipo = (m.userData && m.userData.pbr) || (m.map && m.map.userData && m.map.userData.pbr) || null;
  // superfície grande e lisa (parede/piso/teto pintados, ≥ 2,5 m) sem dica nem textura: ganha o micro-relevo de reboco ("nunca cor 100% lisa")
  if (!tipo && m.isMeshToonMaterial && !m.map && !m.transparent && m.emissiveIntensity < 0.2 && ctx.maior && (ctx.maior.get(m) || 0) >= 2.5) tipo = 'parede';
  if (m.isMeshToonMaterial) {
    const P = PERFIL[tipo] || PERFIL.padrao;
    const s = new THREE.MeshStandardMaterial({ color: m.color, map: m.map, emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity,
      side: m.side, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, vertexColors: m.vertexColors, fog: m.fog, depthWrite: m.depthWrite,
      polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits, flatShading: false,
      roughness: P.rough, metalness: P.metal, envMapIntensity: P.env });
    s.name = m.name; s.userData = Object.assign({}, m.userData, { pbrTipo: tipo || 'padrao' });
    const umido = tipo === 'paralelepipedo' || (ctx.umido && (tipo === 'asfalto' || tipo === 'calcada'));
    const T = P.mapa ? texturaPBR(tipo, { umido, tex: m.map }) : null;
    if (T) {
      s.bumpMap = T.bump; s.bumpScale = P.bump * BUMP_K; s.roughnessMap = T.rough; s.roughness = 1;
      if (!m.map && P.mundo && mesh) uvMundo(mesh.geometry, P.mundo);   // sem textura de cor: o relevo ganha escala de mundo
      if (!m.map && !P.mundo && mesh && tipo === 'ladrilho') { /* ladrilho: UV 0..1 = 1 ladrilho (instâncias) */ }
    }
    alvo = s;
  } else if (m.isMeshBasicMaterial && m.transparent && !m.map && m.opacity <= 0.3 && m.blending === THREE.NormalBlending && lum(m.color) > 0.6) {
    // vitrines/janelas: plano de vidro claro e quase invisível → vidro PBR (rough .05): reflete o céu/ambiente em vez de "plástico transparente"
    const P = PERFIL.vidro;
    alvo = new THREE.MeshStandardMaterial({ color: m.color, transparent: true, opacity: Math.max(0.16, m.opacity * 2), depthWrite: false, side: m.side, fog: m.fog, roughness: P.rough, metalness: 0.0, envMapIntensity: P.env });
    alvo.userData.pbrTipo = 'vidro';
  }
  _mat.set(m, alvo); return alvo;
}

// percorre a cena e troca os materiais. ctx: { umido: boolean (asfalto/calçada molhados) }. Idempotente (pode rodar de novo depois dos adereços).
export function atualizarMateriais(scene, ctx = {}) {
  let n = 0;
  const maior = ctx.maior = new Map();   // maior dimensão (m) de cada material liso
  scene.traverse((o) => {
    if (!o.isMesh || o.userData.cartao || Array.isArray(o.material) || !o.material.isMeshToonMaterial || o.material.map || (o.material.userData && o.material.userData.pbr)) return;
    const p = o.geometry.parameters; if (!p) return;
    const e = Math.max(p.width || 0, p.height || 0, p.depth || 0) * Math.max(o.scale.x, o.scale.y, o.scale.z);
    maior.set(o.material, Math.max(maior.get(o.material) || 0, e));
  });
  scene.traverse((o) => {
    if (!o.isMesh || o.userData.cartao) return;                       // cartões dos personagens (Polo 2D) ficam intactos: o estilo 2D é sagrado
    if (Array.isArray(o.material)) { o.material = o.material.map((m) => converter(m, o, ctx)); n++; return; }
    const novo = converter(o.material, o, ctx);
    if (novo !== o.material) { o.material = novo; n++; }
  });
  return n;
}

export const tiposPBR = () => Object.keys(PERFIL);
export const _limparCachePBR = () => { _cache.clear(); };
