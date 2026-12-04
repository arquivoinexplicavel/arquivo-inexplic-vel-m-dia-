// Camada 2D do Ep. 6 por cima do quadro 3D: título de conflito, contador de pistas, barra do sol, legendas (1–3 palavras) e pergunta final.
// Determinístico: tudo é função do tempo n/30. Cores só em vermelho/âmbar/branco/preto — ZERO verde.
const W = 1080, H = 1920, FPS = 30;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const [HUD, LEG] = await Promise.all([fetch('../hud.json').then(r => r.json()), fetch('../work/legendas.json').then(r => r.json())]);
await document.fonts.load('700 100px Fredoka');
const COR = { laranja: ['#ff9a3c', '255,154,60'], vermelho: ['#ff4a3c', '255,58,46'], ambar: ['#ffb81f', '255,184,31'], branco: ['#ffffff', '255,255,255'] };
// branco levemente azulado: o guarda_verde.py (pré-encode) tinge de rosa qualquer pixel claro com R≈G e G≥B; com B > G ele não encosta no texto
const BRANCO = '#f2f2ff';
// contorno "preto" levemente quente (R>G): o ringing do H.264 nas bordas escuras vizinhas de vermelho/âmbar inverte o croma e deixava o preto puro com G>R (verde no chroma key)
const PRETO = '#240a0f';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = u => u * u * (3 - 2 * u);
const backOut = u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const pad = v => String(v).padStart(2, '0');

const CX = W / 2, CY = 232;
function caixa(t, w, h, hex, rgb, glow, sc = 1, y = CY) { g.save(); g.translate(CX, y); g.scale(sc, sc); g.shadowColor = `rgba(${rgb},0.95)`; g.shadowBlur = glow; g.fillStyle = 'rgba(20,10,6,0.66)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill(); g.lineWidth = 7; g.strokeStyle = hex; g.stroke(); g.shadowBlur = 0; return () => g.restore(); }
function titulo(t) {
  const T = HUD.titulo; if (t < T.t0 || t >= T.t1) return;
  const k = clamp((t - T.t0) / 0.2) * clamp((T.t1 - t) / 0.25), s = 0.9 + 0.1 * backOut(clamp((t - T.t0) / 0.3));
  g.save(); g.globalAlpha = k; g.translate(CX, 250); g.scale(s, s); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.miterLimit = 2; g.font = '700 92px Fredoka';
  T.linhas.forEach((ln, i) => { g.lineWidth = 18; g.strokeStyle = PRETO; g.strokeText(ln, 0, i * 104); g.fillStyle = i === 1 ? COR.laranja[0] : BRANCO; g.fillText(ln, 0, i * 104); });
  g.restore();
}
function pistas(t) {
  const P = HUD.pistas; if (t < P.t0 || t >= P.t1) return;
  const n = P.marcos.filter(m => t >= m).length, ult = n ? P.marcos[n - 1] : P.t0, pulso = clamp((t - ult) / 0.45), sc = n && pulso < 1 ? 1 + 0.16 * (1 - pulso) * (1 + Math.sin(pulso * 9) * 0.3) : 1;
  const fade = clamp((t - P.t0) / 0.25) * clamp((P.t1 - t) / 0.25), [hex, rgb] = COR.laranja, glow = 22 + 18 * (0.5 + 0.5 * Math.sin(t * 6)) * (n ? 1 : 0.3) + 40 * (1 - pulso) * (n ? 1 : 0);
  g.save(); g.globalAlpha = fade; const fim = caixa(t, 420, 130, hex, rgb, glow, sc, 190);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '700 34px Fredoka'; g.fillStyle = 'rgba(255,255,255,0.88)'; g.fillText(P.rotulo, 0, -22);
  g.font = '700 82px Fredoka'; g.shadowColor = `rgba(${rgb},0.9)`; g.shadowBlur = glow * 0.5; g.fillStyle = hex; g.fillText(`${n}/${P.total}`, 0, 52); g.shadowBlur = 0; fim(); g.restore();
}
function sol(t) {
  const S = HUD.sol; if (t < S.t0 || t >= S.t1) return;
  const u = clamp((t - S.t0) / (S.zera - S.t0)), fade = clamp((t - S.t0) / 0.3) * clamp((S.t1 - t) / 0.3), restante = 1 - smooth(u);
  const cor = restante > 0.35 ? COR.ambar : COR.vermelho, [hex, rgb] = cor, w = 420, h = 30, y = (HUD.pistas && t >= HUD.pistas.t0 && t < HUD.pistas.t1) ? 300 : 232, vazio = t >= S.zera ? 0.5 + 0.5 * Math.sin(t * 10) : 1;
  g.save(); g.globalAlpha = fade * (t >= S.zera ? 0.5 + 0.5 * vazio : 1); g.translate(CX, y);
  g.shadowColor = `rgba(${rgb},0.9)`; g.shadowBlur = 16; g.fillStyle = 'rgba(20,10,6,0.66)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 15); g.fill(); g.lineWidth = 5; g.strokeStyle = hex; g.stroke(); g.shadowBlur = 0;
  if (restante > 0.01) { g.fillStyle = hex; g.beginPath(); g.roundRect(-w / 2 + 6, -h / 2 + 6, (w - 12) * restante, h - 12, 9); g.fill(); }
  g.beginPath(); g.arc(-w / 2 - 34, 0, 16, 0, Math.PI * 2); g.fillStyle = hex; g.fill();                                     // ícone do sol
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(-w / 2 - 34 + Math.cos(a) * 22, Math.sin(a) * 22); g.lineTo(-w / 2 - 34 + Math.cos(a) * 29, Math.sin(a) * 29); g.lineWidth = 4; g.strokeStyle = hex; g.stroke(); }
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
  const t = n / FPS; titulo(t); pistas(t); sol(t); desenhaLegenda(t); desenhaPergunta(t);
};
window.pronto = true;
