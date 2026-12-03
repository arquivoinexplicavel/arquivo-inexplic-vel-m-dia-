// Camada 2D do ep. "O Ciclope da Praça" por cima do quadro 3D: vinheta quente, legendas (1–3 palavras) e pergunta final acima do chapéu.
// Sem placar fixo (pedido do usuário). Determinístico: tudo é função do tempo n/30. Cores só em branco/âmbar/preto quente — ZERO verde.
const W = 1080, H = 1920, FPS = 30;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const LEG = await fetch('../work/legendas.json').then(r => r.json());
await document.fonts.load('700 100px Fredoka');
const AMBAR = '#ffb81f';
const BRANCO = '#f2f2ff';      // levemente azulado: o guarda_verde.py (pré-encode) tinge de rosa branco com R≈G e G≥B
const PRETO = '#240a0f';       // preto quente (R>G): o ringing do H.264 não inverte o croma para verde nas bordas
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = u => u * u * (3 - 2 * u);
const backOut = u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };

// vinheta quente (marrom-avermelhada), mais forte nos closes emocionais do Cara (s38–s45) e no encerramento; entra/sai em 0,25 s nas pontas
const VIN = [
  { t0: 0, t1: 73.28, forca: 0.20 },
  { t0: 73.28, t1: 87.75, forca: 0.34 },      // o Cara tira a panela, chora e senta
  { t0: 87.75, t1: 104.42, forca: 0.26 },
  { t0: 104.42, t1: 1e9, forca: 0.30 },       // final: Polo + pergunta
];
function vinheta(t) {
  const x = VIN.find(v => t >= v.t0 && t < v.t1); if (!x) return;
  const ant = VIN.some(y => y !== x && Math.abs(y.t1 - x.t0) < 1e-6), prox = VIN.some(y => y !== x && Math.abs(y.t0 - x.t1) < 1e-6);
  const k = (x.t0 === 0 || ant ? 1 : clamp((t - x.t0) / 0.25)) * (prox ? 1 : 1);
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.30, W / 2, H / 2, H * 0.70);
  gr.addColorStop(0, 'rgba(48,14,18,0)'); gr.addColorStop(1, `rgba(48,14,18,${(x.forca * k).toFixed(3)})`);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function larguraLinha(ws, fs) { g.font = `700 ${fs}px Fredoka`; return ws.reduce((a, w) => a + g.measureText(w.w).width, 0) + g.measureText(' ').width * (ws.length - 1); }
function desenhaLegenda(t) {
  const L = LEG.find(x => t >= x.t0 && t < x.t1); if (!L) return;
  const age = t - L.t0, pop = age < 0.11 ? 0.82 + 0.18 * backOut(age / 0.11) : 1;
  let fs = 96; const maxW = 860; while (larguraLinha(L.palavras, fs) > maxW && fs > 56) fs -= 2;
  g.save(); g.translate(W / 2, 1490); g.scale(pop, pop); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.lineJoin = 'round'; g.miterLimit = 2;
  g.font = `700 ${fs}px Fredoka`;
  let x = -larguraLinha(L.palavras, fs) / 2; const sp = g.measureText(' ').width;
  for (const w of L.palavras) {
    const wd = g.measureText(w.w).width;
    g.lineWidth = Math.round(fs * 0.2); g.strokeStyle = PRETO; g.strokeText(w.w, x, 0);
    g.fillStyle = w.cor === 'ambar' ? AMBAR : BRANCO; g.fillText(w.w, x, 0); x += wd + sp;
  }
  g.restore();
}
// pergunta final no topo, acima do chapéu do Polo (o chapéu começa em y ≈ 520 no s54): entra com easeOutBack em 0,45 s a partir de 104,42 s
const PERG = { t0: 104.42, linhas: [[['QUAL ', 0], ["'MONSTRO'", 1]], [['VOCÊ ANDA BRIGANDO HOJE?', 0]]] };   // [texto, destaque âmbar]
function desenhaPergunta(t) {
  if (t < PERG.t0) return;
  const u = clamp((t - PERG.t0) / 0.45), sc = 0.8 + 0.2 * backOut(u), op = smooth(clamp((t - PERG.t0) / 0.2));
  g.save(); g.globalAlpha = op; g.translate(W / 2, 224); g.scale(sc, sc); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.lineJoin = 'round'; g.miterLimit = 2;
  PERG.linhas.forEach((ln, i) => {
    const fs = i === 0 ? 96 : 64, y = i * 100; g.font = `700 ${fs}px Fredoka`;
    let x = -ln.reduce((a, [tx]) => a + g.measureText(tx).width, 0) / 2;
    for (const [tx, dest] of ln) {
      g.lineWidth = Math.round(fs * 0.2); g.strokeStyle = PRETO; g.strokeText(tx, x, y);
      g.fillStyle = dest ? AMBAR : BRANCO; g.fillText(tx, x, y); x += g.measureText(tx).width;
    }
  });
  g.restore();
}
window.compor = async (n, src) => {
  const img = new Image(); img.src = src; await img.decode();
  g.clearRect(0, 0, W, H); g.drawImage(img, 0, 0, W, H);
  const t = n / FPS; vinheta(t); desenhaLegenda(t); desenhaPergunta(t);
};
window.pronto = true;
