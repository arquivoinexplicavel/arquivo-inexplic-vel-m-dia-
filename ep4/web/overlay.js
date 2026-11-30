// Camada 2D do Ep. 4 por cima do quadro 3D: contador do pai (vermelho → âmbar), vinheta, legendas (1–3 palavras) e pergunta final.
// Determinístico: tudo é função do tempo n/30. Cores só em vermelho/âmbar/branco/preto — ZERO verde.
const W = 1080, H = 1920, FPS = 30;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const [HUD, LEG] = await Promise.all([fetch('../hud.json').then(r => r.json()), fetch('../work/legendas.json').then(r => r.json())]);
await document.fonts.load('700 100px Fredoka');
const COR = { vermelho: ['#ff4a3c', '255,58,46'], ambar: ['#ffb81f', '255,184,31'], branco: ['#ffffff', '255,255,255'] };
// branco levemente azulado: o guarda_verde.py (pré-encode) tinge de rosa qualquer pixel claro com R≈G e G≥B; com B > G ele não encosta no texto
const BRANCO = '#f2f2ff';
// contorno "preto" levemente quente (R>G): o ringing do H.264 nas bordas escuras vizinhas de vermelho/âmbar inverte o croma e deixava o preto puro com G>R (verde no chroma key)
const PRETO = '#240a0f';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = u => u * u * (3 - 2 * u);
const backOut = u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const pad = v => String(v).padStart(2, '0');

function contador(t) {
  const c = HUD.contador.find(x => t >= x.t0 && t < x.t1); if (!c) return null;
  const u = (t - c.t0) / (c.t1 - c.t0); let seg, tdeg = null;                           // seg = segundos totais mostrados em mm:ss (10:00 = 600 s)
  if (c.tipo === 'fixo') seg = c.valor * 60;
  else {
    const dir = c.tipo === 'desce' ? -1 : 1, n = Math.abs(c.ate - c.de);                // n minutos percorridos, relógio corrido (os segundos giram)
    seg = Math.round((c.de + dir * n * u) * 60);
    const k = Math.floor(n * u + 1e-9); tdeg = c.t0 + k / n * (c.t1 - c.t0);               // pulso a cada minuto cheio
  }
  return { c, seg, tdeg, u };
}
function vinheta(t) {
  const x = HUD.vinheta.find(v => t >= v.t0 && t < v.t1); if (!x) return;
  const ant = HUD.vinheta.some(y => y !== x && Math.abs(y.t1 - x.t0) < 1e-6), prox = HUD.vinheta.some(y => y !== x && Math.abs(y.t0 - x.t1) < 1e-6);
  const k = (x.t0 === 0 || ant ? 1 : clamp((t - x.t0) / 0.25)) * (prox ? 1 : clamp((x.t1 - t) / 0.25)), p = 0.75 + 0.25 * Math.sin(t * 2 * Math.PI * 1.3);
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.30, W / 2, H / 2, H * 0.70);
  gr.addColorStop(0, `rgba(${COR[x.cor][1]},0)`); gr.addColorStop(1, `rgba(${COR[x.cor][1]},${(x.forca * p * k).toFixed(3)})`);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function desenhaContador(t) {
  const s = contador(t); if (!s) return;
  const { c, seg, tdeg } = s, [hex, rgb] = COR[c.cor];
  const ant = HUD.contador.some(x => x !== c && Math.abs(x.t1 - c.t0) < 1e-6), prox = HUD.contador.some(x => x !== c && Math.abs(x.t0 - c.t1) < 1e-6);
  const fade = (c.t0 === 0 || ant ? 1 : clamp((t - c.t0) / 0.2)) * (prox ? 1 : clamp((c.t1 - t) / 0.2));   // fade só nas pontas: nas emendas (37,4 s e 52,5 s) o contador não pisca
  // pulso a cada degrau (escala) + brilho respirando
  const pulsoDegrau = tdeg === null ? 0 : Math.max(0, 1 - (t - tdeg) / 0.3);
  const parou = c.parou ? Math.max(0, 1 - Math.abs(t - c.parou - 0.15) / 0.5) : 0;                 // "parou de descer": estouro de brilho
  const sc = 1 + 0.10 * pulsoDegrau + 0.06 * parou, glow = 28 + 22 * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * c.pulso)) + 40 * parou;
  const cx = W / 2, cy = 232, w = 380, h = 176;
  g.save(); g.globalAlpha = fade; g.translate(cx, cy); g.scale(sc, sc);
  g.shadowColor = `rgba(${rgb},0.95)`; g.shadowBlur = glow;
  g.fillStyle = 'rgba(20,6,10,0.66)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 44); g.fill();
  g.lineWidth = 7; g.strokeStyle = hex; g.stroke(); g.shadowBlur = 0;
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = '700 38px Fredoka'; g.fillStyle = 'rgba(255,255,255,0.88)'; g.fillText(HUD.rotulo, 0, -44);
  g.font = '700 118px Fredoka'; g.shadowColor = `rgba(${rgb},0.9)`; g.shadowBlur = glow * 0.6; g.fillStyle = hex; g.fillText(`${pad(Math.floor(seg / 60))}:${pad(seg % 60)}`, 0, 52); g.shadowBlur = 0;
  g.restore();
}
function larguraLinha(ws, fs) { g.font = `700 ${fs}px Fredoka`; return ws.reduce((a, w) => a + g.measureText(w.w).width, 0) + g.measureText(' ').width * (ws.length - 1); }
function desenhaLegenda(t) {
  if (t >= HUD.legendas_ate) return;
  const L = LEG.find(x => t >= x.t0 && t < x.t1); if (!L) return;
  const age = t - L.t0, pop = age < 0.11 ? 0.82 + 0.18 * backOut(age / 0.11) : 1;
  let fs = 96; const maxW = 860; while (larguraLinha(L.palavras, fs) > maxW && fs > 56) fs -= 2;
  g.save(); g.translate(W / 2, 1490); g.scale(pop, pop); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.lineJoin = 'round'; g.miterLimit = 2;
  g.font = `700 ${fs}px Fredoka`;
  let x = -larguraLinha(L.palavras, fs) / 2; const sp = g.measureText(' ').width;
  for (const w of L.palavras) {
    const wd = g.measureText(w.w).width;
    g.lineWidth = Math.round(fs * 0.2); g.strokeStyle = PRETO; g.strokeText(w.w, x, 0);                 // contorno preto grosso
    g.fillStyle = w.cor ? COR[w.cor][0] : BRANCO; g.fillText(w.w, x, 0); x += wd + sp;
  }
  g.restore();
}
function desenhaPergunta(t) {
  const P = HUD.pergunta; if (t < P.t0) return;
  const k = smooth(clamp((t - P.t0) / 0.35)), fs = 72, lh = 84; let idx = 0;
  g.save(); g.globalAlpha = k; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.lineJoin = 'round'; g.miterLimit = 2; g.font = `700 ${fs}px Fredoka`;
  const y0 = 196 + (1 - k) * -24;
  P.linhas.forEach((ln, i) => {
    const ws = ln.split(' '); const sp = g.measureText(' ').width; const tot = ws.reduce((a, w) => a + g.measureText(w).width, 0) + sp * (ws.length - 1);
    let x = W / 2 - tot / 2;
    for (const w of ws) {
      const k2 = idx, wd = g.measureText(w).width, tw = P.palavras_t[idx++] ?? 1e9, fim = P.palavras_t[k2 + 1] ?? tw + 0.6, falando = t >= tw && t < fim, destaque = P.destaque.includes(w);
      g.lineWidth = Math.round(fs * 0.2); g.strokeStyle = PRETO; g.strokeText(w, x, y0 + i * lh);
      g.fillStyle = (falando || destaque) ? COR.ambar[0] : BRANCO; g.fillText(w, x, y0 + i * lh); x += wd + sp;
    }
  });
  g.restore();
}
window.compor = async (n, src) => {
  const img = new Image(); img.src = src; await img.decode();
  g.clearRect(0, 0, W, H); g.drawImage(img, 0, 0, W, H);
  const t = n / FPS; vinheta(t); desenhaContador(t); desenhaLegenda(t); desenhaPergunta(t);
};
window.pronto = true;
