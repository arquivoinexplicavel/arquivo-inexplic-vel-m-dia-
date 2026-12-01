// Texturas procedurais (canvas) do cenário 3D. Paleta sem verde: nada aqui tem G dominante.
import * as THREE from 'three';

export const mulberry = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export function canvasTex(w, h, draw, { repeat = false, srgb = true, aniso = 8 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso;
  return t;
}

// gradiente de 4 degraus para o visual toon
export function gradienteToon() {
  const g = new THREE.DataTexture(new Uint8Array([62, 128, 196, 255]), 4, 1, THREE.RedFormat);
  g.minFilter = g.magFilter = THREE.NearestFilter; g.generateMipmaps = false; g.needsUpdate = true;
  return g;
}

// reboco: cinza claro com manchas sutis (multiplica a cor do material)
const _rebocoTex = () => canvasTex(256, 256, (g, w, h) => {
  const r = mulberry(3);
  g.fillStyle = '#f4f2f6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,80,110' : '255,255,255'},${0.025 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 5, 1 + r() * 3, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(80,70,100,0.06)'; g.lineWidth = 1; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.quadraticCurveTo(x + r() * 40 - 20, y + 20, x + r() * 30 - 15, y + 50); g.stroke(); }
}, { repeat: true });

const _tijoloTex = () => canvasTex(256, 128, (g, w, h) => {
  const r = mulberry(8); g.fillStyle = '#f2e8ea'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(70,40,60,0.28)'; g.lineWidth = 2;
  for (let y = 0; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let row = 0; row < 4; row++) for (let x = (row % 2) * 32; x <= w; x += 64) { g.beginPath(); g.moveTo(x, row * 32); g.lineTo(x, row * 32 + 32); g.stroke(); }
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '60,30,50'},${0.03 + r() * 0.07})`; g.fillRect(r() * w, r() * h, 6 + r() * 20, 3 + r() * 10); }
}, { repeat: true });

// calçada: lajotas em "junta amarrada"
const _calcadaTex = () => canvasTex(512, 512, (g, w, h) => {
  const r = mulberry(21); g.fillStyle = '#d9d2e2'; g.fillRect(0, 0, w, h);
  const bw = 128, bh = 64;
  for (let row = 0; row < h / bh; row++) for (let col = -1; col < w / bw + 1; col++) {
    const x = col * bw + (row % 2) * bw / 2, y = row * bh;
    const v = 0.9 + r() * 0.14; g.fillStyle = `rgb(${217 * v | 0},${210 * v | 0},${226 * v | 0})`; g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
    g.fillStyle = `rgba(255,255,255,${r() * 0.1})`; g.fillRect(x + 3, y + 3, bw - 6, 5);
  }
  g.strokeStyle = 'rgba(60,50,85,0.5)'; g.lineWidth = 3;
  for (let row = 0; row <= h / bh; row++) { g.beginPath(); g.moveTo(0, row * bh); g.lineTo(w, row * bh); g.stroke(); }
  for (let row = 0; row < h / bh; row++) for (let col = -1; col < w / bw + 1; col++) { const x = col * bw + (row % 2) * bw / 2; g.beginPath(); g.moveTo(x, row * bh); g.lineTo(x, row * bh + bh); g.stroke(); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '70,60,95' : '255,255,255'},${0.04 + r() * 0.06})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
}, { repeat: true });

const _asfaltoTex = () => canvasTex(512, 512, (g, w, h) => {
  const r = mulberry(5); g.fillStyle = '#9a96ac'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) { const v = 120 + r() * 90 | 0; g.fillStyle = `rgba(${v},${v - 4},${v + 14},${0.12 + r() * 0.25})`; g.fillRect(r() * w, r() * h, 1 + r() * 2.2, 1 + r() * 2.2); }
  for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(40,36,60,0.35)'; g.lineWidth = 1.5; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += r() * 50 - 25; y += 14 + r() * 28; g.lineTo(x, y); } g.stroke(); }
}, { repeat: true });

// madeira (banco, portas)
const _madeiraTex = () => canvasTex(128, 128, (g, w, h) => {
  const r = mulberry(11); g.fillStyle = '#f0e0d4'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(90,50,40,${0.08 + r() * 0.12})`; g.lineWidth = 1 + r() * 1.5; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + r() * 6 - 3, w * .6, y + r() * 6 - 3, w, y + r() * 4 - 2); g.stroke(); }
}, { repeat: true });

// textura de fachada de prédio de fundo: grade de janelas (map) + janelas acesas (emissiveMap)
export function fachadaTex(seed, { cols, rows, parede = '#f2e8ec', acesas = 0.35, vidro = '#2b2f5a', brilho = 0.1 }) {
  const W = 512, H = Math.round(512 * rows / cols * 0.9) | 0;
  const luz = ['#ffd28a', '#ffc070', '#ffe2a8', '#f6b27a'];
  const mk = (emissive) => canvasTex(W, Math.max(H, 256), (g, w, h) => {
    const r = mulberry(seed);
    g.fillStyle = emissive ? '#000' : parede; g.fillRect(0, 0, w, h);
    const cw = w / cols, rh = h / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const lit = r() < acesas, cor = luz[(r() * luz.length) | 0];
      const x = i * cw + cw * 0.22, y = j * rh + rh * 0.2, ww = cw * 0.56, hh = rh * 0.6;
      if (!emissive) {
        g.fillStyle = 'rgba(70,50,80,0.5)'; g.fillRect(x - 4, y - 4, ww + 8, hh + 8);
        g.fillStyle = '#e8dcea'; g.fillRect(x - 2, y + hh + 2, ww + 4, 6);
        g.fillStyle = vidro; g.fillRect(x, y, ww, hh);
        g.fillStyle = `rgba(255,255,255,${brilho})`; g.fillRect(x, y, ww * 0.35, hh);
        g.fillStyle = 'rgba(40,40,80,0.8)'; g.fillRect(x + ww / 2 - 1.5, y, 3, hh);
      } else if (lit) { g.fillStyle = cor; g.fillRect(x, y, ww, hh); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + ww / 2 - 1.5, y, 3, hh); }
    }
  }, { aniso: 4 });
  return { map: mk(false), emissiveMap: mk(true) };
}

// letreiro: texto Fredoka com contorno, para a faixa da loja
export function letreiroTex(texto, { fundo, cor = '#fff2d8', contorno = '#2a1020', w = 1024, h = 192, ornamento = null }) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = fundo; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,230,190,0.55)'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28);
    g.font = '700 118px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = contorno; g.strokeText(texto, w / 2, h / 2 + 6);
    g.fillStyle = cor; g.fillText(texto, w / 2, h / 2 + 6);
    if (ornamento) ornamento(g, w, h);
  });
}

// miolo da padaria (parede do fundo, vista pela vitrine)
export const interiorPadaria = () => canvasTex(1024, 512, (g, w, h) => {
  const r = mulberry(31);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffd9a0'); gr.addColorStop(1, '#f0a868'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // prateleiras de madeira com pães
  for (let s = 0; s < 3; s++) {
    const y = 150 + s * 110; g.fillStyle = '#8a4a34'; g.fillRect(40, y, w - 80, 14);
    for (let x = 70; x < w - 90; x += 38 + r() * 24) {
      const k = r(); const pw = 28 + r() * 22, ph = 16 + r() * 10;
      g.fillStyle = k < 0.4 ? '#c8803c' : k < 0.75 ? '#e0a050' : '#a4602c';
      g.beginPath(); g.ellipse(x, y - ph / 2, pw / 2, ph / 2, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(90,40,20,0.5)'; g.lineWidth = 2; for (let q = -1; q <= 1; q++) { g.beginPath(); g.moveTo(x + q * 8 - 3, y - ph + 3); g.lineTo(x + q * 8 + 3, y - 4); g.stroke(); }
    }
  }
  // lousa de cardápio
  g.fillStyle = '#3a2038'; g.fillRect(380, 20, 270, 100); g.strokeStyle = '#8a4a34'; g.lineWidth = 8; g.strokeRect(380, 20, 270, 100);
  g.fillStyle = '#ffe9c8'; g.font = '700 30px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText('PÃO QUENTE', 515, 62); g.font = '700 22px Fredoka, sans-serif'; g.fillText('todo dia  •  R$ 10', 515, 98);
  // luminárias pendentes
  for (const x of [170, 800]) { g.fillStyle = '#6a2c3c'; g.fillRect(x - 1, 0, 3, 36); g.fillStyle = '#ffeab0'; g.beginPath(); g.arc(x, 56, 22, 0, 7); g.fill(); const rg = g.createRadialGradient(x, 56, 4, x, 56, 90); rg.addColorStop(0, 'rgba(255,230,160,0.8)'); rg.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = rg; g.fillRect(x - 90, 0, 180, 150); }
});

// miolo da livraria: estantes cheias de lombadas
export const interiorLivraria = () => canvasTex(1024, 512, (g, w, h) => {
  const r = mulberry(47);
  g.fillStyle = '#4a2a52'; g.fillRect(0, 0, w, h);
  const lom = ['#c8443c', '#e8a63a', '#2a3a7a', '#e87a5a', '#f2e4c8', '#8a2a4a', '#d8905a', '#5a4a9a', '#b8584c', '#f0c070'];
  for (let s = 0; s < 4; s++) {
    const y = 20 + s * 120;
    let x = 28; while (x < w - 36) {
      const bw = 10 + r() * 16, bh = 70 + r() * 36, inclina = r() < 0.07;
      g.save(); g.translate(x, y + 106); if (inclina) g.rotate(-0.18);
      g.fillStyle = lom[(r() * lom.length) | 0]; g.fillRect(0, -bh, bw, bh);
      g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(2, -bh + 10, bw - 4, 4); g.fillRect(2, -bh + 22, bw - 4, 2);
      g.restore(); x += bw + 1.5;
    }
    g.fillStyle = '#2c1830'; g.fillRect(14, y + 106, w - 28, 12);
  }
  for (const x of [250, 760]) { const rg = g.createRadialGradient(x, 70, 6, x, 70, 150); rg.addColorStop(0, 'rgba(255,224,150,0.85)'); rg.addColorStop(1, 'rgba(255,224,150,0)'); g.fillStyle = rg; g.fillRect(x - 150, 0, 300, 260); }
});

export const brilhoTex = (cor = '255,210,130') => canvasTex(128, 128, (g, w, h) => {
  const rg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  rg.addColorStop(0, `rgba(${cor},1)`); rg.addColorStop(0.25, `rgba(${cor},0.55)`); rg.addColorStop(1, `rgba(${cor},0)`);
  g.fillStyle = rg; g.fillRect(0, 0, w, h);
});

export const sombraTex = () => canvasTex(128, 128, (g, w, h) => {
  const rg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  rg.addColorStop(0, 'rgba(18,12,40,0.62)'); rg.addColorStop(0.55, 'rgba(18,12,40,0.3)'); rg.addColorStop(1, 'rgba(18,12,40,0)');
  g.fillStyle = rg; g.fillRect(0, 0, w, h);
}, { srgb: false });

// =====================================================================================================
// Texturas do Pacote 1 (apartamento, café, praça, beco). Nenhuma tem G dominante: marrons, ocres, corais, vinhos, azuis.
// =====================================================================================================
const cl = v => Math.max(0, Math.min(255, v | 0));

// piso de tábuas de madeira (4 tábuas por repetição, emendas desencontradas, veios e nós). Cobre 1,2 m com tile 1.2.
const _tabuasTex = (base = [176, 112, 70]) => canvasTex(512, 512, (g, w, h) => {
  const r = mulberry(17), n = 4, ph = h / n;
  for (let row = 0; row < n; row++) {
    let x = -r() * 200;
    while (x < w) {
      const lw = 150 + r() * 210, v = 0.82 + r() * 0.3;
      g.fillStyle = `rgb(${cl(base[0] * v)},${cl(base[1] * v)},${cl(base[2] * v)})`; g.fillRect(x, row * ph, lw, ph);
      for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(70,34,22,${0.07 + r() * 0.13})`; g.lineWidth = 1 + r() * 1.6; const y = row * ph + 4 + r() * (ph - 8); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + lw * .3, y + r() * 5 - 2.5, x + lw * .65, y + r() * 5 - 2.5, x + lw, y + r() * 3 - 1.5); g.stroke(); }
      if (r() < 0.35) { const kx = x + 20 + r() * (lw - 40), ky = row * ph + ph * (0.3 + r() * 0.4); g.strokeStyle = 'rgba(70,34,22,0.35)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(kx, ky, 7, 3.5, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(kx, ky, 3, 1.5, 0, 0, 7); g.stroke(); }
      g.fillStyle = 'rgba(30,14,10,0.55)'; g.fillRect(x, row * ph, 2.5, ph);       // emenda
      g.fillStyle = 'rgba(255,230,200,0.10)'; g.fillRect(x + 2.5, row * ph, lw, 3);  // brilho do chanfro
      x += lw;
    }
    g.fillStyle = 'rgba(30,14,10,0.6)'; g.fillRect(0, row * ph, w, 2.5);
  }
}, { repeat: true });

// tapete: fundo vinho, medalhão ocre/coral, borda com cenefa e franja (usar em plano 1:1 e mapa não repetido)
export const tapeteTex = () => canvasTex(512, 384, (g, w, h) => {
  const r = mulberry(61);
  g.fillStyle = '#e8d6c4'; g.fillRect(0, 0, w, h);                                 // franja (borda externa)
  for (let x = 6; x < w; x += 10) { g.strokeStyle = 'rgba(120,80,60,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 22); g.moveTo(x, h); g.lineTo(x, h - 22); g.stroke(); }
  g.fillStyle = '#8a2e48'; g.fillRect(0, 22, w, h - 44);
  g.strokeStyle = '#f0c46a'; g.lineWidth = 6; g.strokeRect(16, 38, w - 32, h - 76);
  g.strokeStyle = '#e8785a'; g.lineWidth = 3; g.strokeRect(28, 50, w - 56, h - 100);
  for (let x = 40; x < w - 40; x += 28) for (const y of [64, h - 64]) { g.fillStyle = '#f0c46a'; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 8, y); g.lineTo(x, y + 8); g.lineTo(x - 8, y); g.fill(); }
  g.fillStyle = '#5e1c34'; g.beginPath(); g.ellipse(w / 2, h / 2, 130, 70, 0, 0, 7); g.fill();
  g.fillStyle = '#e8785a'; g.beginPath(); g.ellipse(w / 2, h / 2, 100, 50, 0, 0, 7); g.fill();
  g.fillStyle = '#f0c46a'; g.beginPath(); g.ellipse(w / 2, h / 2, 62, 28, 0, 0, 7); g.fill();
  g.fillStyle = '#8a2e48'; g.beginPath(); g.ellipse(w / 2, h / 2, 26, 12, 0, 0, 7); g.fill();
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,235,210' : '40,10,20'},${0.04 + r() * 0.07})`; g.fillRect(r() * w, 22 + r() * (h - 44), 1 + r() * 2, 1 + r() * 2); }
});

// xadrez vermelho/branco do café (2 x 2 casas por repetição; cada casa com variação sutil)
const _xadrezTex = (c1 = '#c8383c', c2 = '#f6ecdc') => canvasTex(256, 256, (g, w, h) => {
  const r = mulberry(5);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
    g.fillStyle = (i + j) % 2 ? c2 : c1; g.fillRect(i * 128, j * 128, 128, 128);
    for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '60,20,30'},${0.03 + r() * 0.06})`; g.fillRect(i * 128 + r() * 128, j * 128 + r() * 128, 2 + r() * 8, 2 + r() * 5); }
    g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 4); g.fillRect(i * 128 + 3, j * 128 + 3, 4, 122);
  }
  g.strokeStyle = 'rgba(70,30,40,0.5)'; g.lineWidth = 4; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); }
}, { repeat: true });

// papel de parede com listras finas e damasco discreto (multiplica a cor da parede; base clara)
const _papelParedeTex = () => canvasTex(256, 256, (g, w, h) => {
  const r = mulberry(73); g.fillStyle = '#faf2ee'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(120,60,70,0.09)'; g.fillRect(x, 0, 14, h); }
  for (let y = 16; y < h; y += 64) for (let x = 16; x < w; x += 64) { g.fillStyle = 'rgba(120,60,70,0.10)'; g.beginPath(); g.ellipse(x + ((y / 64) % 2) * 32, y, 5, 8, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '90,50,60'},${0.02 + r() * 0.04})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
}, { repeat: true });

// quadros de parede: arte abstrata quente (variante 0..4), sem texto
export const quadroTex = (v = 0) => canvasTex(256, 320, (g, w, h) => {
  const pal = [['#f0c46a', '#e8785a', '#8a2e48', '#2a2a5a', '#f6ecdc'], ['#2a2a5a', '#f0c46a', '#d8584a', '#f6ecdc', '#7a3a58'], ['#f6ecdc', '#c8484c', '#e8a03a', '#4a3a7a', '#8a2e48'], ['#e8a03a', '#f6ecdc', '#2a3a7a', '#d8584a', '#6a2a48'], ['#d8584a', '#f0c46a', '#f6ecdc', '#3a2a5a', '#e8785a']][v % 5];
  g.fillStyle = pal[4 % pal.length]; g.fillRect(0, 0, w, h);
  g.fillStyle = pal[0]; g.fillRect(0, h * 0.58, w, h * 0.42);
  g.fillStyle = pal[1]; g.beginPath(); g.arc(w * (0.35 + 0.1 * (v % 3)), h * 0.34, 62, 0, 7); g.fill();
  g.fillStyle = pal[2]; g.beginPath(); g.moveTo(0, h * 0.7); g.quadraticCurveTo(w * .35, h * (0.46 + 0.04 * v), w * .7, h * .7); g.quadraticCurveTo(w * .85, h * .78, w, h * .66); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = pal[3]; g.fillRect(w * 0.62, h * 0.12, 26, 96); g.fillRect(w * 0.7, h * 0.2, 22, 70);
}, { aniso: 4 });

// lousa de cardápio do café (giz sobre ardósia azul-escura)
export const lousaTex = () => canvasTex(512, 640, (g, w, h) => {
  const r = mulberry(88); g.fillStyle = '#2a2a48'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2 + r() * 30, 1 + r() * 3); }
  g.textAlign = 'center'; g.fillStyle = '#f6ecdc'; g.strokeStyle = '#f0c46a'; g.lineWidth = 4; g.strokeRect(18, 18, w - 36, h - 36);
  g.font = '700 84px Fredoka, sans-serif'; g.fillText('CAFÉ', w / 2, 118);
  g.font = '700 30px Fredoka, sans-serif'; g.fillStyle = '#f0c46a';
  [['Expresso', 'R$ 6'], ['Pão na chapa', 'R$ 8'], ['Bolo do dia', 'R$ 10'], ['Café com leite', 'R$ 7']].forEach(([a, b], i) => { const y = 200 + i * 82; g.textAlign = 'left'; g.fillStyle = '#f6ecdc'; g.fillText(a, 52, y); g.textAlign = 'right'; g.fillStyle = '#f0c46a'; g.fillText(b, w - 52, y); g.strokeStyle = 'rgba(246,236,220,.35)'; g.setLineDash([3, 7]); g.lineWidth = 2; g.beginPath(); g.moveTo(52, y + 16); g.lineTo(w - 52, y + 16); g.stroke(); g.setLineDash([]); });
  g.fillStyle = '#e8785a'; g.beginPath(); g.ellipse(w / 2, 560, 52, 22, 0, 0, 7); g.fill(); g.fillStyle = '#2a2a48'; g.beginPath(); g.ellipse(w / 2, 560, 26, 9, 0, 0, 7); g.fill();
});

// pedra do caminho da praça (lajes irregulares, cantos desgastados, juntas escuras)
const _pedraTex = () => canvasTex(512, 512, (g, w, h) => {
  const r = mulberry(29); g.fillStyle = '#6a5a6e'; g.fillRect(0, 0, w, h);
  const cols = [[206, 188, 190], [198, 168, 160], [214, 196, 178], [186, 170, 184], [220, 190, 170]];
  let y = 0; while (y < h) { const rh = 90 + r() * 50; let x = -r() * 120; while (x < w) { const rw = 110 + r() * 110, c = cols[(r() * cols.length) | 0], v = 0.9 + r() * 0.16;
    g.fillStyle = `rgb(${cl(c[0] * v)},${cl(c[1] * v)},${cl(c[2] * v)})`; g.beginPath(); g.roundRect(x + 3, y + 3, rw - 6, rh - 6, 10); g.fill();
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 8, y + 6, rw - 20, 4);
    for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '80,60,80'},${0.04 + r() * 0.07})`; g.fillRect(x + 6 + r() * (rw - 12), y + 6 + r() * (rh - 12), 1 + r() * 3, 1 + r() * 3); }
    x += rw; } y += rh; }
}, { repeat: true });

// chão da praça: terra ocre com folhas secas (coral, vinho, ocre) — o "gramado" sem verde
const _chaoPracaTex = () => canvasTex(512, 512, (g, w, h) => {
  const r = mulberry(37); g.fillStyle = '#c89a68'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1800; i++) { const v = r(); g.fillStyle = v < 0.4 ? `rgba(150,100,70,${0.08 + r() * 0.12})` : v < 0.8 ? `rgba(230,190,130,${0.08 + r() * 0.12})` : `rgba(110,70,60,${0.08 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 9, 1 + r() * 5, r() * 3, 0, 7); g.fill(); }
  const fol = ['#d8584a', '#e8a03a', '#a83a58', '#e8785a', '#f0c46a', '#8a2e48'];
  for (let i = 0; i < 330; i++) { g.save(); g.translate(r() * w, r() * h); g.rotate(r() * 6.3); g.fillStyle = fol[(r() * fol.length) | 0]; g.globalAlpha = 0.55 + r() * 0.4; g.beginPath(); g.ellipse(0, 0, 4 + r() * 5, 2 + r() * 2.5, 0, 0, 7); g.fill(); g.restore(); }
}, { repeat: true });

// tijolo aparente do beco: tijolos individuais vinho/telha/ocre, argamassa suja, manchas de umidade e fuligem
const _tijoloBecoTex = () => canvasTex(512, 512, (g, w, h) => {
  const r = mulberry(53); g.fillStyle = '#6a5260'; g.fillRect(0, 0, w, h);
  const cols = [[168, 82, 70], [150, 66, 62], [186, 104, 80], [132, 60, 66], [176, 92, 74], [158, 74, 84]];
  const bh = 32, bw = 80;
  for (let row = 0; row < h / bh; row++) for (let col = -1; col < w / bw + 1; col++) {
    const x = col * bw + (row % 2) * bw / 2, y = row * bh, c = cols[(r() * cols.length) | 0], v = 0.82 + r() * 0.3;
    g.fillStyle = `rgb(${cl(c[0] * v)},${cl(c[1] * v)},${cl(c[2] * v)})`; g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
    g.fillStyle = 'rgba(255,220,190,0.10)'; g.fillRect(x + 2, y + 2, bw - 4, 3);
    for (let k = 0; k < 7; k++) { g.fillStyle = `rgba(${r() < .5 ? '40,20,30' : '255,230,200'},${0.05 + r() * 0.1})`; g.fillRect(x + 4 + r() * (bw - 12), y + 4 + r() * (bh - 10), 2 + r() * 10, 1 + r() * 4); }
  }
  for (let i = 0; i < 9; i++) { const x = r() * w, gr = g.createLinearGradient(x, 0, x + 10, h * (0.3 + r() * 0.6)); gr.addColorStop(0, 'rgba(30,16,36,0.35)'); gr.addColorStop(1, 'rgba(30,16,36,0)'); g.fillStyle = gr; g.fillRect(x - 6 - r() * 18, 0, 30 + r() * 30, h); }   // escorrido de umidade
  const gb = g.createLinearGradient(0, h * 0.7, 0, h); gb.addColorStop(0, 'rgba(30,16,36,0)'); gb.addColorStop(1, 'rgba(30,16,36,0.4)'); g.fillStyle = gb; g.fillRect(0, h * 0.7, w, h * 0.3);
}, { repeat: true });

// paralelepípedo molhado (piso do beco)
const _paralelepipedoTex = () => canvasTex(512, 512, (g, w, h) => {
  const r = mulberry(91); g.fillStyle = '#3a3450'; g.fillRect(0, 0, w, h);
  const n = 8, s = w / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i * s + (j % 2) * s * 0.5 + (r() - .5) * 4, y = j * s + (r() - .5) * 4, v = 0.7 + r() * 0.5;
    g.fillStyle = `rgb(${cl(158 * v)},${cl(144 * v)},${cl(170 * v)})`; g.beginPath(); g.roundRect(x + 3, y + 3, s - 6, s - 6, 11); g.fill();
    g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.roundRect(x + 8, y + 7, s - 22, s * 0.3, 7); g.fill();
    for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(20,10,30,${0.08 + r() * 0.1})`; g.fillRect(x + 6 + r() * (s - 18), y + 6 + r() * (s - 18), 3 + r() * 6, 2 + r() * 4); }
  }
}, { repeat: true });

// máscara de poça (alpha): blob irregular com borda suave. Usar como alphaMap/uniform no shader da poça
export const pocaMascaraTex = (seed = 1) => canvasTex(256, 256, (g, w, h) => {
  const r = mulberry(seed * 13 + 7); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  const n = 7, pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rad = 62 + r() * 40; pts.push([w / 2 + Math.cos(a) * rad * 1.15, h / 2 + Math.sin(a) * rad * 0.82]); }
  g.filter = 'blur(10px)'; g.fillStyle = '#fff'; g.beginPath();
  pts.forEach((p, i) => { const q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (i === 0) g.moveTo((pts[n - 1][0] + p[0]) / 2, (pts[n - 1][1] + p[1]) / 2); g.quadraticCurveTo(p[0], p[1], mx, my); });
  g.fill(); g.filter = 'none';
}, { srgb: false });

// azulejo branco "metrô" (parede do café), multiplica a cor
const _azulejoTex = () => canvasTex(256, 256, (g, w, h) => {
  const r = mulberry(14); g.fillStyle = '#d8c8c0'; g.fillRect(0, 0, w, h);
  const bw = 64, bh = 32;
  for (let row = 0; row < h / bh; row++) for (let col = -1; col < w / bw + 1; col++) {
    const x = col * bw + (row % 2) * bw / 2, y = row * bh, v = 0.94 + r() * 0.08;
    g.fillStyle = `rgb(${cl(250 * v)},${cl(242 * v)},${cl(236 * v)})`; g.beginPath(); g.roundRect(x + 1.5, y + 1.5, bw - 3, bh - 3, 4); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x + 4, y + 4, bw - 14, 3);
  }
}, { repeat: true });

// concreto/reboco sujo (chão de calçada, topo de muro): tom frio com manchas
const _concretoTex = () => canvasTex(256, 256, (g, w, h) => {
  const r = mulberry(66); g.fillStyle = '#d6d0dc'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < .5 ? '80,70,100' : '255,255,255'},${0.03 + r() * 0.06})`; g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 6, 1 + r() * 4, r() * 3, 0, 7); g.fill(); }
}, { repeat: true });

// metal ondulado/chapa para latões e portas (multiplica a cor)
const _metalTex = () => canvasTex(128, 128, (g, w, h) => {
  const r = mulberry(99); g.fillStyle = '#e6e0ec'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 16) { const gr = g.createLinearGradient(0, y, 0, y + 16); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(0.5, 'rgba(60,50,80,.18)'); gr.addColorStop(1, 'rgba(255,255,255,.0)'); g.fillStyle = gr; g.fillRect(0, y, w, 16); }
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(${r() < .5 ? '120,60,50' : '40,30,60'},${0.05 + r() * 0.1})`; g.fillRect(r() * w, r() * h, 1 + r() * 8, 1 + r() * 3); }
}, { repeat: true });

// roupa no varal / bandeirinhas (listras coloridas), multiplica
export const listrasTex = (cores) => canvasTex(128, 64, (g, w, h) => { const n = cores.length; cores.forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / n, 0, w / n + 1, h); }); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 0, w, 6); }, { repeat: true });

// =====================================================================================================
// Texturas do Pacote 2 (metrô, hospital, mercado, escritório, escola). Sem G dominante.
// =====================================================================================================
// placa/letreiro genérico: fundo + texto Fredoka + seta opcional ('esq' | 'dir')
export const placaTex = (texto, { bg = '#2e3a78', fg = '#fff6e8', w = 512, h = 128, seta = null, borda = '#f0c46a', sub = null, size = 0 } = {}) => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = borda; g.lineWidth = Math.max(4, h / 22); g.strokeRect(h / 12, h / 12, w - h / 6, h - h / 6);
  g.fillStyle = fg; g.textBaseline = 'middle'; g.textAlign = 'center';
  const fs = size || (sub ? h * 0.42 : h * 0.5); g.font = `700 ${fs}px Fredoka, sans-serif`;
  const off = seta ? h * 0.35 * (seta === 'esq' ? 1 : -1) : 0;
  g.fillText(texto, w / 2 + off, sub ? h * 0.37 : h / 2 + 3);
  if (sub) { g.font = `700 ${h * 0.24}px Fredoka, sans-serif`; g.fillStyle = borda; g.fillText(sub, w / 2 + off, h * 0.75); }
  if (seta) { const x = seta === 'esq' ? h * 0.42 : w - h * 0.42, d = seta === 'esq' ? -1 : 1; g.fillStyle = borda; g.beginPath(); g.moveTo(x + d * h * 0.26, h / 2); g.lineTo(x - d * h * 0.1, h / 2 - h * 0.28); g.lineTo(x - d * h * 0.1, h / 2 - h * 0.1); g.lineTo(x - d * h * 0.3, h / 2 - h * 0.1); g.lineTo(x - d * h * 0.3, h / 2 + h * 0.1); g.lineTo(x - d * h * 0.1, h / 2 + h * 0.1); g.lineTo(x - d * h * 0.1, h / 2 + h * 0.28); g.fill(); }
});

// piso de plataforma / saguão: lajotas cinza-azuladas largas com rejunte
const _pisoCinzaTex = () => canvasTex(512, 512, (g, w, h) => {
  const r = mulberry(41); g.fillStyle = '#6a6478'; g.fillRect(0, 0, w, h); const n = 4, s = w / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = 0.92 + r() * 0.14; g.fillStyle = `rgb(${cl(206 * v)},${cl(200 * v)},${cl(214 * v)})`; g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '70,60,90'},${0.05 + r() * 0.07})`; g.beginPath(); g.ellipse(i * s + 10 + r() * (s - 20), j * s + 10 + r() * (s - 20), 4 + r() * 12, 3 + r() * 8, r() * 3, 0, 7); g.fill(); } }
}, { repeat: true });

// brita / leito dos trilhos
const _britaTex = () => canvasTex(256, 256, (g, w, h) => {
  const r = mulberry(52); g.fillStyle = '#4a4254'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) { const v = 70 + r() * 110 | 0; g.fillStyle = `rgba(${v + 14},${v},${v + 18},${0.4 + r() * 0.5})`; g.beginPath(); g.ellipse(r() * w, r() * h, 1.5 + r() * 4, 1 + r() * 3, r() * 3, 0, 7); g.fill(); }
}, { repeat: true });

// linóleo de hospital/escola: salpicado claro (cor-base multiplicada pelo material)
const _linoleoTex = (c = '#e9e1da') => canvasTex(256, 256, (g, w, h) => {
  const r = mulberry(23); g.fillStyle = c; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '120,100,110'},${0.05 + r() * 0.09})`; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3); }
  g.strokeStyle = 'rgba(90,70,90,0.28)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
}, { repeat: true });

// cortiça (quadro de pistas)
export const corticaTex = () => canvasTex(512, 320, (g, w, h) => {
  const r = mulberry(35); g.fillStyle = '#c89560'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const v = r(); g.fillStyle = v < 0.5 ? `rgba(120,76,44,${0.12 + r() * 0.2})` : `rgba(240,200,150,${0.1 + r() * 0.2})`; g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3, r() * 3, 0, 7); g.fill(); }
}, { repeat: false });

// tela de monitor cardíaco: traçado ÂMBAR, números VERMELHOS (nunca verde), fundo quase preto
export const monitorTex = () => canvasTex(256, 160, (g, w, h) => {
  g.fillStyle = '#140a10'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,176,32,0.12)'; g.lineWidth = 1;
  for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  const trace = (y0, amp, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); for (let x = 0; x < 170; x++) { const ph = (x % 42) / 42; let y = 0; if (ph > 0.12 && ph < 0.2) y = -amp * 0.18 * Math.sin((ph - 0.12) / 0.08 * Math.PI); else if (ph > 0.3 && ph < 0.34) y = amp * 0.22; else if (ph >= 0.34 && ph < 0.4) y = -amp * Math.sin((ph - 0.34) / 0.06 * Math.PI) * 1.0; else if (ph >= 0.4 && ph < 0.44) y = amp * 0.35 * Math.sin((ph - 0.4) / 0.04 * Math.PI); else if (ph > 0.55 && ph < 0.7) y = -amp * 0.28 * Math.sin((ph - 0.55) / 0.15 * Math.PI); x ? g.lineTo(x, y0 + y) : g.moveTo(x, y0 + y); } g.stroke(); };
  trace(44, 30, '#ffb020', 3); trace(104, 18, '#ff6a4a', 2.5);
  g.fillStyle = '#ffb020'; g.font = '700 14px Fredoka, sans-serif'; g.textAlign = 'left'; g.fillText('ECG', 6, 14); g.fillStyle = '#ff6a4a'; g.fillText('SpO2', 6, 78);
  g.fillStyle = '#ff4a3a'; g.font = '700 46px Fredoka, sans-serif'; g.textAlign = 'right'; g.fillText('72', w - 8, 52); g.font = '700 13px Fredoka, sans-serif'; g.fillText('bpm', w - 8, 70);
  g.fillStyle = '#ffb020'; g.font = '700 38px Fredoka, sans-serif'; g.fillText('97', w - 8, 118); g.font = '700 12px Fredoka, sans-serif'; g.fillText('%', w - 8, 134);
}, { aniso: 4 });

// quadro-negro de sala de aula (ARDÓSIA AZUL-MARINHO, giz branco/amarelo/coral — nunca verde)
export const quadroNegroTex = () => canvasTex(1024, 360, (g, w, h) => {
  const r = mulberry(76); g.fillStyle = '#232a44'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.045})`; g.fillRect(r() * w, r() * h, 3 + r() * 60, 1 + r() * 4); }
  g.fillStyle = 'rgba(255,255,255,.05)'; g.beginPath(); g.ellipse(300, 170, 220, 90, 0.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(760, 240, 190, 70, -0.1, 0, 7); g.fill();     // rastros de apagador
  g.textAlign = 'left'; g.fillStyle = '#f6ecdc'; g.font = '700 74px Fredoka, sans-serif'; g.fillText('AULA DE HOJE', 60, 100);
  g.fillStyle = '#f0c46a'; g.font = '700 60px Fredoka, sans-serif'; g.fillText('12 + 8 = 20', 60, 190); g.fillStyle = '#f6ecdc'; g.fillText('7 x 6 = 42', 60, 270);
  g.strokeStyle = '#e8785a'; g.lineWidth = 7; g.lineJoin = 'round'; const hx = 790, hy = 250; g.beginPath(); g.moveTo(hx - 90, hy); g.lineTo(hx - 90, hy - 90); g.lineTo(hx, hy - 160); g.lineTo(hx + 90, hy - 90); g.lineTo(hx + 90, hy); g.closePath(); g.stroke();
  g.strokeRect(hx - 22, hy - 70, 44, 70); g.strokeRect(hx + 36, hy - 75, 36, 34); g.fillStyle = '#e8785a'; g.font = '700 38px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText('CASA', hx, hy + 50);
});

// capa de livro / pasta de arquivo / foto de mural (retângulo colorido com detalhe), multiplica
export const papelTex = (cor = '#f6ecdc') => canvasTex(64, 64, (g, w, h) => { g.fillStyle = cor; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(40,30,50,.35)'; for (let y = 12; y < h - 8; y += 9) g.fillRect(8, y, w - 16 - ((y * 7) % 18), 2.5); });

// mural de fotos do mural de pistas: "foto" escura com silhueta
export const fotoTex = (seed = 1) => canvasTex(64, 80, (g, w, h) => {
  const r = mulberry(seed * 11); g.fillStyle = '#f6ecdc'; g.fillRect(0, 0, w, h); g.fillStyle = ['#3a3050', '#6a3a48', '#2e3a60', '#7a5a48'][seed % 4]; g.fillRect(5, 5, w - 10, h - 22);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(w / 2, 26 + r() * 6, 11, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2, 52, 18, 14, 0, 0, 7); g.fill();
});

// =====================================================================================================
// Texturas do Pacote 3 (quarto, cozinha, vagão, terraço, ponte). Sem G dominante: areia, terracota, cinza-lilás, âmbar, vermelho, anil.
// =====================================================================================================
// piso de cerâmica quente da cozinha: ladrilhos areia com losango terracota nos cantos e rejunte escuro (2 x 2 ladrilhos por repetição)
const _ladrilhoQuenteTex = () => canvasTex(512, 512, (g, w, h) => {
  const r = mulberry(61); g.fillStyle = '#9a6e4e'; g.fillRect(0, 0, w, h); const s = w / 2;
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
    const v = 0.93 + r() * 0.1, x = i * s, y = j * s;
    g.fillStyle = `rgb(${cl(236 * v)},${cl(204 * v)},${cl(160 * v)})`; g.fillRect(x + 4, y + 4, s - 8, s - 8);
    g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 6, y + 6, s - 12, 5); g.fillRect(x + 6, y + 6, 5, s - 12);
    g.fillStyle = `rgba(190,100,64,.92)`; for (const [cx, cy] of [[x + 4, y + 4], [x + s - 4, y + 4], [x + 4, y + s - 4], [x + s - 4, y + s - 4]]) { g.beginPath(); g.moveTo(cx, cy - 26); g.lineTo(cx + 26, cy); g.lineTo(cx, cy + 26); g.lineTo(cx - 26, cy); g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(190,100,64,.55)'; g.beginPath(); g.moveTo(x + s / 2, y + s / 2 - 34); g.lineTo(x + s / 2 + 34, y + s / 2); g.lineTo(x + s / 2, y + s / 2 + 34); g.lineTo(x + s / 2 - 34, y + s / 2); g.closePath(); g.fill();
    for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '120,70,50'},${0.04 + r() * 0.07})`; g.fillRect(x + 8 + r() * (s - 16), y + 8 + r() * (s - 16), 1 + r() * 4, 1 + r() * 3); }
  }
}, { repeat: true });

// piso de borracha do vagão: cinza-lilás com nervuras longitudinais antiderrapantes e leve desgaste
const _pisoVagaoTex = () => canvasTex(256, 256, (g, w, h) => {
  const r = mulberry(73); g.fillStyle = '#7e7894'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 8) { g.fillStyle = 'rgba(30,24,50,.34)'; g.fillRect(x, 0, 2.5, h); g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x + 4, 0, 1.5, h); }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '40,30,60'},${0.04 + r() * 0.07})`; g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 8, 1 + r() * 4, r() * 3, 0, 7); g.fill(); }
}, { repeat: true });

// laje de cobertura: concreto cinza-lilás com juntas de dilatação, manchas de umidade e remendos escuros
const _lajeTex = () => canvasTex(512, 512, (g, w, h) => {
  const r = mulberry(83); g.fillStyle = '#d2ccd8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() < .5 ? '110,96,126' : '255,255,255'},${0.05 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * w, r() * h, 12 + r() * 60, 8 + r() * 36, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r() < .5 ? '70,60,92' : '255,255,255'},${0.04 + r() * 0.08})`; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3); }
  g.strokeStyle = 'rgba(58,48,82,.55)'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4); g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
  g.strokeStyle = 'rgba(58,48,82,.35)'; g.lineWidth = 1.6; for (let i = 0; i < 4; i++) { g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += r() * 40 - 20; y += r() * 40 - 20; g.lineTo(x, y); } g.stroke(); }
}, { repeat: true });

// calçada de pedra da ponte: placas de pedra clara (lilás/rosada) com fileiras desencontradas e faixa de rejunte
const _calcadaPonteTex = () => canvasTex(512, 512, (g, w, h) => {
  const r = mulberry(91); g.fillStyle = '#6e6078'; g.fillRect(0, 0, w, h);
  const cols = [[212, 196, 204], [202, 184, 196], [220, 204, 200], [196, 184, 206], [214, 192, 190]];
  let y = 0; while (y < h) { const rh = 64 + ((r() * 3) | 0) * 16; let x = -r() * 90;
    while (x < w) { const rw = 90 + r() * 90, c = cols[(r() * cols.length) | 0], v = 0.92 + r() * 0.12;
      g.fillStyle = `rgb(${cl(c[0] * v)},${cl(c[1] * v)},${cl(c[2] * v)})`; g.fillRect(x + 2.5, y + 2.5, rw - 5, rh - 5);
      g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 4, y + 4, rw - 10, 4);
      for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '80,64,90'},${0.04 + r() * 0.07})`; g.fillRect(x + 5 + r() * (rw - 10), y + 5 + r() * (rh - 10), 1 + r() * 3, 1 + r() * 3); }
      x += rw; } y += rh; }
}, { repeat: true });

// despertador digital: 4 dígitos de 7 segmentos em VERMELHO-âmbar (nunca verde) sobre fundo quase preto
export const despertadorTex = (hhmm = '03:07') => canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = '#16060a'; g.fillRect(0, 0, w, h);
  const seg = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  const dig = (x, y, d, wd, ht, t) => { const on = seg[d], hh = (ht - 3 * t) / 2;
    const rect = { a: [x + t, y, wd - 2 * t, t], g: [x + t, y + t + hh, wd - 2 * t, t], d: [x + t, y + 2 * (t + hh), wd - 2 * t, t], f: [x, y + t, t, hh], b: [x + wd - t, y + t, t, hh], e: [x, y + 2 * t + hh, t, hh], c: [x + wd - t, y + 2 * t + hh, t, hh] };
    for (const k of 'abcdefg') { g.fillStyle = on.includes(k) ? '#ff4a28' : 'rgba(255,74,40,.07)'; g.fillRect(...rect[k]); } };
  const ds = hhmm.replace(':', '').split('').map(Number), wd = 40, ht = 76, t = 8, gap = 12, x0 = (w - (4 * wd + 3 * gap + 22)) / 2;
  let x = x0; ds.forEach((d, i) => { dig(x, 26, d, wd, ht, t); x += wd + gap + (i === 1 ? 22 : 0); });
  g.fillStyle = '#ff9a28'; g.fillRect(x0 + 2 * wd + gap + 8, 50, 8, 8); g.fillRect(x0 + 2 * wd + gap + 8, 80, 8, 8);   // dois pontos âmbar
  g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(0, 0, w, 14);
});

// letreiro LED (vagão): matriz de pontos âmbar sobre preto — mostra o texto como fonte pontilhada
export const letreiroLedTex = (texto, { w = 768, h = 128, cor = '#ffa828' } = {}) => canvasTex(w, h, (g) => {
  g.fillStyle = '#12080c'; g.fillRect(0, 0, w, h); g.fillStyle = cor; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = `700 ${h * 0.56}px Fredoka, sans-serif`; g.fillText(texto, w / 2, h / 2 + 3);
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.55)'; for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 1.6, h); for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 1.6);
  g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#12080c'; g.fillRect(0, 0, w, h);
});

// faixa do mapa da linha (vagão): linha coral com estações, destino em destaque (azul e coral — sem verde)
export const mapaLinhaTex = () => canvasTex(1024, 128, (g, w, h) => {
  g.fillStyle = '#f6ecdc'; g.fillRect(0, 0, w, h); g.fillStyle = '#2e3a78'; g.fillRect(0, 0, w, 14);
  g.fillStyle = '#d8584a'; g.fillRect(40, h / 2 - 7, w - 80, 14);
  const nomes = ['Terminal', 'Praça', 'Mercado', 'Centro', 'Hospital', 'Escola', 'Casa'];
  nomes.forEach((n, i) => { const x = 90 + i * (w - 180) / (nomes.length - 1), fim = i === nomes.length - 1;
    g.fillStyle = '#f6ecdc'; g.beginPath(); g.arc(x, h / 2, 17, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = fim ? '#2e3a78' : '#a8283c'; g.stroke();
    g.fillStyle = fim ? '#2e3a78' : '#3a2630'; g.font = `700 ${fim ? 25 : 22}px Fredoka, sans-serif`; g.textAlign = 'center'; g.fillText(n, x, h / 2 + (i % 2 ? 58 : -26)); });
});

// água do rio: base anil/lilás conforme o horário + ondas e riscos de brilho (a margem espelhada aparece por baixo desta camada translúcida)
const _aguaTex = (base = '#242a58') => canvasTex(512, 512, (g, w, h) => {
  const r = mulberry(97); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const y = r() * h, x = r() * w, l = 20 + r() * 90; g.strokeStyle = `rgba(${r() < .5 ? '190,196,246' : '30,24,70'},${0.08 + r() * 0.14})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * .3, y - 2, x + l * .6, y + 2, x + l, y); g.stroke(); }
}, { repeat: true });

// ---- Visual v3: marca cada textura procedural com o TIPO de superfície (texture.userData.pbr). Não altera pixel nenhum:
// motor3d/materiais_pbr.js lê a marca para escolher bump/roughness/metalness. Sem o modo v3 a marca é ignorada (render idêntico).
const _marcar = (tipo, tex) => { tex.userData.pbr = tipo; return tex; };
export const asfaltoTex = (...a) => _marcar('asfalto', _asfaltoTex(...a));
export const calcadaTex = (...a) => _marcar('calcada', _calcadaTex(...a));
export const calcadaPonteTex = (...a) => _marcar('calcada', _calcadaPonteTex(...a));
export const pedraTex = (...a) => _marcar('calcada', _pedraTex(...a));
export const chaoPracaTex = (...a) => _marcar('terra', _chaoPracaTex(...a));
export const paralelepipedoTex = (...a) => _marcar('paralelepipedo', _paralelepipedoTex(...a));
export const madeiraTex = (...a) => _marcar('madeira', _madeiraTex(...a));
export const tabuasTex = (...a) => _marcar('madeira', _tabuasTex(...a));
export const tijoloTex = (...a) => _marcar('tijolo', _tijoloTex(...a));
export const tijoloBecoTex = (...a) => _marcar('tijolo', _tijoloBecoTex(...a));
export const rebocoTex = (...a) => _marcar('reboco', _rebocoTex(...a));
export const concretoTex = (...a) => _marcar('concreto', _concretoTex(...a));
export const lajeTex = (...a) => _marcar('concreto', _lajeTex(...a));
export const britaTex = (...a) => _marcar('concreto', _britaTex(...a));
export const pisoCinzaTex = (...a) => _marcar('piso', _pisoCinzaTex(...a));
export const linoleoTex = (...a) => _marcar('piso', _linoleoTex(...a));
export const pisoVagaoTex = (...a) => _marcar('piso', _pisoVagaoTex(...a));
export const ladrilhoQuenteTex = (...a) => _marcar('ceramica', _ladrilhoQuenteTex(...a));
export const xadrezTex = (...a) => _marcar('ceramica', _xadrezTex(...a));
export const azulejoTex = (...a) => _marcar('azulejo', _azulejoTex(...a));
export const metalTex = (...a) => _marcar('metal', _metalTex(...a));
export const aguaTex = (...a) => _marcar('agua', _aguaTex(...a));
export const papelParedeTex = (...a) => _marcar('reboco', _papelParedeTex(...a));
