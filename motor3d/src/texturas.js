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
export const rebocoTex = () => canvasTex(256, 256, (g, w, h) => {
  const r = mulberry(3);
  g.fillStyle = '#f4f2f6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,80,110' : '255,255,255'},${0.025 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 5, 1 + r() * 3, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(80,70,100,0.06)'; g.lineWidth = 1; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.quadraticCurveTo(x + r() * 40 - 20, y + 20, x + r() * 30 - 15, y + 50); g.stroke(); }
}, { repeat: true });

export const tijoloTex = () => canvasTex(256, 128, (g, w, h) => {
  const r = mulberry(8); g.fillStyle = '#f2e8ea'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(70,40,60,0.28)'; g.lineWidth = 2;
  for (let y = 0; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let row = 0; row < 4; row++) for (let x = (row % 2) * 32; x <= w; x += 64) { g.beginPath(); g.moveTo(x, row * 32); g.lineTo(x, row * 32 + 32); g.stroke(); }
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '60,30,50'},${0.03 + r() * 0.07})`; g.fillRect(r() * w, r() * h, 6 + r() * 20, 3 + r() * 10); }
}, { repeat: true });

// calçada: lajotas em "junta amarrada"
export const calcadaTex = () => canvasTex(512, 512, (g, w, h) => {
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

export const asfaltoTex = () => canvasTex(512, 512, (g, w, h) => {
  const r = mulberry(5); g.fillStyle = '#9a96ac'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) { const v = 120 + r() * 90 | 0; g.fillStyle = `rgba(${v},${v - 4},${v + 14},${0.12 + r() * 0.25})`; g.fillRect(r() * w, r() * h, 1 + r() * 2.2, 1 + r() * 2.2); }
  for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(40,36,60,0.35)'; g.lineWidth = 1.5; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += r() * 50 - 25; y += 14 + r() * 28; g.lineTo(x, y); } g.stroke(); }
}, { repeat: true });

// madeira (banco, portas)
export const madeiraTex = () => canvasTex(128, 128, (g, w, h) => {
  const r = mulberry(11); g.fillStyle = '#f0e0d4'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(90,50,40,${0.08 + r() * 0.12})`; g.lineWidth = 1 + r() * 1.5; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + r() * 6 - 3, w * .6, y + r() * 6 - 3, w, y + r() * 4 - 2); g.stroke(); }
}, { repeat: true });

// textura de fachada de prédio de fundo: grade de janelas (map) + janelas acesas (emissiveMap)
export function fachadaTex(seed, { cols, rows, parede = '#f2e8ec', acesas = 0.35 }) {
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
        g.fillStyle = '#2b2f5a'; g.fillRect(x, y, ww, hh);
        g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(x, y, ww * 0.35, hh);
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
