// Camada 2D do Ep. 6 (Eu Não Tenho Inimigos): kinetic type no topo (0–2,5 s), legendas (1–3 palavras, terço inferior), pergunta final (topo, acima do chapéu). SEM placar.
// Determinístico: função do tempo n/30. Cores: branco/amarelo/vermelho/âmbar/dourado. ZERO verde.
const W = 1080, H = 1920, FPS = 30;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const [HUD, LEG] = await Promise.all([fetch('../work/hud.json').then(r => r.json()), fetch('../work/legendas.json').then(r => r.json())]);
await document.fonts.load('700 100px Fredoka');
const COR = { vermelho: ['#ff4a3c', '255,58,46'], ambar: ['#ffb81f', '255,140,36'], dourado: ['#ffd24a', '255,170,50'], amarelo: ['#ffe03a', '255,210,40'], branco: ['#ffffff', '255,255,255'] };
const BRANCO = '#f2f2ff', PRETO = '#240a0f';       // branco levemente azulado (B>G) e preto quente (R>G): nada vira verde no croma do H.264
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = u => u * u * (3 - 2 * u);
const backOut = u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const larguraLinha = (ws, fs) => { g.font = `700 ${fs}px Fredoka`; return ws.reduce((m, w) => m + g.measureText(w.w).width, 0) + g.measureText(' ').width * (ws.length - 1); };

// KINETIC TYPE: 1 palavra por vez, topo (y ~ 300), fonte bold gigante, contorno preto grosso, easeOutBack seco (0,14 s) + micro-pulso
function desenhaKinetic(t) {
  const K = HUD.kinetic.find(k => t >= k.t0 && t < k.t1); if (!K) return;   // 1ª palavra já inteira no frame 0:00 (thumbnail com texto)
  const age = t - K.t0 + (K.t0 === 0 ? 0.14 : 0), u = clamp(age / 0.14), s = 0.35 + 0.65 * backOut(u), sai = clamp((K.t1 - t) / 0.06), a = Math.min(1, u * 3) * sai;
  let fs = 250; while (larguraLinha([{ w: K.txt }], fs) > 940 && fs > 90) fs -= 4;
  g.save(); g.globalAlpha = a; g.translate(W / 2, 330); g.rotate((K.txt === 'ERRADO' ? -3 : 2) * Math.PI / 180 * (1 - u * 0.5)); g.scale(s, s);
  g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.lineJoin = 'round'; g.miterLimit = 2; g.font = `700 ${fs}px Fredoka`;
  g.lineWidth = Math.round(fs * 0.17); g.strokeStyle = PRETO; g.strokeText(K.txt, 0, 0);
  g.shadowColor = `rgba(${COR[K.cor][1]},0.7)`; g.shadowBlur = 24; g.fillStyle = K.cor === 'branco' ? BRANCO : COR[K.cor][0]; g.fillText(K.txt, 0, 0);
  g.restore();
}
function desenhaLegenda(t) {
  const L = LEG.find(x => t >= x.t0 && t < x.t1); if (!L) return;
  const age = t - L.t0, pop = age < 0.11 ? 0.82 + 0.18 * backOut(age / 0.11) : 1;
  let fs = 96; const maxW = 860; while (larguraLinha(L.palavras, fs) > maxW && fs > 56) fs -= 2;
  g.save(); g.translate(W / 2, 1490); g.scale(pop, pop); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.lineJoin = 'round'; g.miterLimit = 2; g.font = `700 ${fs}px Fredoka`;
  let x = -larguraLinha(L.palavras, fs) / 2; const sp = g.measureText(' ').width;
  for (const w of L.palavras) {
    const wd = g.measureText(w.w).width; g.lineWidth = Math.round(fs * 0.2); g.strokeStyle = PRETO; g.strokeText(w.w, x, 0);
    g.fillStyle = w.cor ? COR[w.cor][0] : BRANCO; g.fillText(w.w, x, 0); x += wd + sp;
  }
  g.restore();
}
function desenhaPergunta(t) {
  const P = HUD.pergunta; if (t < P.t0) return;
  const age = t - P.t0, u = clamp(age / 0.3), k = smooth(clamp(age / 0.3)), esc = 0.8 + 0.2 * backOut(u), fs = 84, lh = 96;
  g.save(); g.globalAlpha = k; g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.lineJoin = 'round'; g.miterLimit = 2; g.font = `700 ${fs}px Fredoka`;
  g.translate(W / 2, 250); g.scale(esc, esc);
  P.linhas.forEach((ln, i) => {
    const dest = P.destaque.some(d => ln.includes(d)); g.lineWidth = Math.round(fs * 0.2); g.strokeStyle = PRETO; g.strokeText(ln, 0, i * lh);
    g.fillStyle = dest ? COR.ambar[0] : BRANCO; g.fillText(ln, 0, i * lh);
  });
  g.restore();
}
window.compor = async (n, src) => {
  const img = new Image(); img.src = src; await img.decode();
  g.clearRect(0, 0, W, H); g.drawImage(img, 0, 0, W, H);
  const t = n / FPS; desenhaKinetic(t); desenhaLegenda(t); desenhaPergunta(t);
};
window.pronto = true;
