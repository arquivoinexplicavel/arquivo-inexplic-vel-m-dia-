// Camada 2D do Ep. 1 da série Seu Agenor por cima do quadro 3D: HUD de saldo/aluguel (topo), vinheta, legendas (1–3 palavras, terço inferior) e pergunta final (topo).
// Determinístico: tudo é função do tempo n/30. Cores só em vermelho/âmbar/dourado/branco/preto — ZERO verde.
const W = 1080, H = 1920, FPS = 30;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const [HUD, LEG] = await Promise.all([fetch('../hud.json').then(r => r.json()), fetch('../work/legendas.json').then(r => r.json())]);
await document.fonts.load('700 100px Fredoka');
const COR = { vermelho: ['#ff4a3c', '255,58,46'], ambar: ['#ffb81f', '255,140,36'], dourado: ['#ffd24a', '255,170,50'], branco: ['#ffffff', '255,255,255'] };
const BRANCO = '#f2f2ff';            // branco levemente azulado: o guarda_verde.py não tinge de rosa o texto (B > G)
const PRETO = '#240a0f';             // contorno "preto" levemente quente (R>G): o ringing do H.264 não vira verde no croma
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = u => u * u * (3 - 2 * u);
const backOut = u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };

function saldoEm(t) {
  const c = HUD.saldo.find(x => t >= x.t0 && t < x.t1) || HUD.saldo[HUD.saldo.length - 1], u = clamp((t - c.t0) / (c.t1 - c.t0));
  if (c.tipo === 'fixo') return { v: c.valor, cor: c.cor, pop: 0, c };
  const n = c.passos || 1, uu = smooth(u), v = Math.round(c.de + (c.ate - c.de) * uu), k = Math.floor(uu * n), tpop = c.t0 + (k / n) * (c.t1 - c.t0);   // pulso a cada degrau (moeda caindo)
  return { v, cor: c.cor, pop: c.passos ? Math.max(0, 1 - (t - tpop) / 0.18) : Math.max(0, 1 - u * 2), c };
}
const aluguelEm = t => HUD.aluguel.find(x => t >= x.t0 && t < x.t1) || HUD.aluguel[HUD.aluguel.length - 1];
const pulsoEm = (t, alvo) => HUD.pulsos.reduce((m, p) => p.alvo === alvo && t >= p.t && t < p.t + 0.7 ? Math.max(m, Math.sin(Math.PI * (t - p.t) / 0.7)) : m, 0);

function vinheta(t) {
  const x = HUD.vinheta.find(v => t >= v.t0 && t < v.t1); if (!x) return;
  const ant = HUD.vinheta.some(y => y !== x && Math.abs(y.t1 - x.t0) < 1e-6), prox = HUD.vinheta.some(y => y !== x && Math.abs(y.t0 - x.t1) < 1e-6);
  const k = (x.t0 === 0 || ant ? 1 : clamp((t - x.t0) / 0.25)) * (prox ? 1 : clamp((x.t1 - t) / 0.25)), p = 0.75 + 0.25 * Math.sin(t * 2 * Math.PI * 1.1);
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.30, W / 2, H / 2, H * 0.70);
  gr.addColorStop(0, `rgba(${COR[x.cor][1]},0)`); gr.addColorStop(1, `rgba(${COR[x.cor][1]},${(x.forca * p * k).toFixed(3)})`);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
const larg = (txt, fs) => { g.font = `700 ${fs}px Fredoka`; return g.measureText(txt).width; };

// HUD: dois layouts — normal (pílula de duas linhas) e compacto (uma linha, a partir da pergunta final) — com cruzamento suave
function desenhaHud(t) {
  const s = saldoEm(t), a = aluguelEm(t), [hexS, rgbS] = COR[s.cor], [hexA, rgbA] = COR[a.cor];
  const pS = pulsoEm(t, 'saldo'), pA = pulsoEm(t, 'aluguel');
  const vira = a.vira ? clamp((t - a.t0) / 0.35) : 1;                                       // aluguel vira FALTAM: gira como um cartaz
  const comp = clamp((t - HUD.compacto_em) / 0.35), norm = 1 - comp;
  const brilho = 26 + 18 * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * (s.cor === 'vermelho' ? 1.4 : 0.8)));
  const saldoTxt = `R$ ${s.v}`, sc = 1 + 0.12 * s.pop + 0.08 * pS;
  if (norm > 0) {                                                                          // ----- normal: 2 linhas, y 140–336
    g.save(); g.globalAlpha = norm; g.translate(W / 2, 238);
    const w = 900, h = 196;
    g.save(); g.shadowColor = 'rgba(36,10,14,0.9)'; g.shadowBlur = 80; g.fillStyle = 'rgba(36,10,14,0.95)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 48); g.fill(); g.restore();
    g.shadowColor = `rgba(${rgbS},0.9)`; g.shadowBlur = brilho; g.fillStyle = 'rgba(20,6,10,0.82)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 48); g.fill();
    g.lineWidth = 7; g.strokeStyle = hexS; g.stroke(); g.shadowBlur = 0; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    const l1 = 'SALDO: ', f1 = 52, f2 = 100, w1 = larg(l1, f1), w2 = larg(saldoTxt, f2 * sc), x0 = -(w1 + w2) / 2;
    g.font = `700 ${f1}px Fredoka`; g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillText(l1, x0, -6);
    g.save(); g.translate(x0 + w1 + w2 / 2, -6); g.scale(sc, sc); g.textAlign = 'center'; g.font = `700 ${f2}px Fredoka`; g.shadowColor = `rgba(${rgbS},0.9)`; g.shadowBlur = brilho * 0.7; g.fillStyle = hexS; g.fillText(saldoTxt, 0, 0); g.restore();
    g.save(); g.translate(0, 62); g.scale(1, Math.max(0.05, Math.abs(Math.cos((1 - vira) * Math.PI / 2))) * (1 + 0.1 * pA)); g.scale(1 + 0.08 * pA, 1);
    g.textAlign = 'center'; g.font = '700 50px Fredoka'; g.shadowColor = `rgba(${rgbA},0.85)`; g.shadowBlur = 16 + 18 * pA; g.fillStyle = hexA; g.fillText(a.texto, 0, 0); g.restore();
    g.restore();
  }
  if (comp > 0) {                                                                          // ----- compacto: 1 linha, y 130–236
    g.save(); g.globalAlpha = comp; g.translate(W / 2, 184);
    const w = 1000, h = 104; g.save(); g.shadowColor = 'rgba(36,10,14,0.9)'; g.shadowBlur = 70; g.fillStyle = 'rgba(36,10,14,0.95)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill(); g.restore(); g.shadowColor = `rgba(${rgbS},0.9)`; g.shadowBlur = brilho * 0.8; g.fillStyle = 'rgba(20,6,10,0.7)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill();
    g.lineWidth = 6; g.strokeStyle = hexS; g.stroke(); g.shadowBlur = 0; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    const fs = 46, parts = [['SALDO: ', 'rgba(255,255,255,0.9)'], [saldoTxt, hexS], ['  |  ', 'rgba(255,255,255,0.6)'], [a.texto, hexA]], tot = parts.reduce((m, p) => m + larg(p[0], fs), 0);
    let x = -tot / 2; for (const [txt, cor] of parts) { g.font = `700 ${fs}px Fredoka`; g.fillStyle = cor; g.fillText(txt, x, 16); x += larg(txt, fs); }
    g.restore();
  }
}
function larguraLinha(ws, fs) { g.font = `700 ${fs}px Fredoka`; return ws.reduce((m, w) => m + g.measureText(w.w).width, 0) + g.measureText(' ').width * (ws.length - 1); }
function desenhaLegenda(t) {
  if (t >= HUD.legendas_ate) return;
  const L = LEG.find(x => t >= x.t0 && t < x.t1); if (!L) return;
  const age = t - L.t0, pop = age < 0.11 ? 0.82 + 0.18 * backOut(age / 0.11) : 1;
  let fs = 96; const maxW = 860; while (larguraLinha(L.palavras, fs) > maxW && fs > 56) fs -= 2;
  g.save(); g.translate(W / 2, 1490); g.scale(pop, pop); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.lineJoin = 'round'; g.miterLimit = 2; g.font = `700 ${fs}px Fredoka`;
  let x = -larguraLinha(L.palavras, fs) / 2; const sp = g.measureText(' ').width;
  for (const w of L.palavras) {
    const wd = g.measureText(w.w).width;
    g.lineWidth = Math.round(fs * 0.2); g.strokeStyle = PRETO; g.strokeText(w.w, x, 0);
    g.fillStyle = w.cor ? COR[w.cor][0] : BRANCO; g.fillText(w.w, x, 0); x += wd + sp;
  }
  g.restore();
}
function desenhaPergunta(t) {
  const P = HUD.pergunta; if (t < P.t0) return;
  const k = smooth(clamp((t - P.t0) / 0.35)), fs = 68, lh = 80; let idx = 0;
  g.save(); g.globalAlpha = k; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.lineJoin = 'round'; g.miterLimit = 2; g.font = `700 ${fs}px Fredoka`;
  const y0 = 336 + (1 - k) * -24;
  P.linhas.forEach((ln, i) => {
    const ws = ln.split(' '), sp = g.measureText(' ').width, tot = ws.reduce((m, w) => m + g.measureText(w).width, 0) + sp * (ws.length - 1); let x = W / 2 - tot / 2;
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
  const t = n / FPS; vinheta(t); desenhaHud(t); desenhaLegenda(t); desenhaPergunta(t);
};
window.pronto = true;
