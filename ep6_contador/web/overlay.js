// Camada 2D do episódio "O Contador de Palavras" por cima do quadro 3D: contador PALAVRAS (topo, entra com entradaBack()), legendas (1–3 palavras, terço inferior) e pergunta final (topo).
// A vinheta é NATIVA (shot.vinheta, desenhada no 3D, sob esta camada). Determinístico: tudo é função do tempo n/30. Só vermelho/âmbar/dourado/branco/preto: ZERO verde.
import { entradaBack } from '../../motor3d/src/fluidez.js';
const W = 1080, H = 1920, FPS = 30;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const [HUD, LEG] = await Promise.all([fetch('../hud.json').then(r => r.json()), fetch('../work/legendas.json').then(r => r.json())]);
await document.fonts.load('700 100px Fredoka');
const COR = { vermelho: ['#ff4a3c', '255,58,46'], ambar: ['#ffb81f', '255,140,36'], dourado: ['#ffd24a', '255,170,50'], branco: ['#ffffff', '255,255,255'] };
const BRANCO = '#f2f2ff';            // branco levemente azulado: o guarda_verde.py não tinge de rosa o texto (B > G)
const PRETO = '#240a0f';             // contorno "preto" levemente quente (R>G): o ringing do H.264 não vira verde no croma
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = u => u * u * (3 - 2 * u);
const backOut = u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };

// ---------------------------------------------------------------- contador
function contadorEm(t) {
  const c = HUD.contador.find(x => t >= x.t0 && t < x.t1) || HUD.contador[HUD.contador.length - 1];
  if (c.tipo === 'apagado') return { apagado: true, c };
  if (c.tipo === 'fixo') return { v: c.valor, c };
  const u = smooth(clamp((t - c.t0) / (c.t1 - c.t0)));
  return { v: Math.round(c.de + (c.ate - c.de) * u), c };
}
const corDe = v => v > 60 ? 'dourado' : v > 30 ? 'ambar' : 'vermelho';              // cheio = dourado; gastando = âmbar; quase sem palavras = vermelho
const pulsoEm = t => HUD.pulsos.reduce((m, p) => t >= p.t && t < p.t + 0.45 ? Math.max(m, Math.sin(Math.PI * (t - p.t) / 0.45)) : m, 0);
const larg = (txt, fs) => { g.font = `700 ${fs}px Fredoka`; return g.measureText(txt).width; };

function desenhaContador(t) {
  const s = contadorEm(t), apaga = HUD.apaga_em;
  // entradas: 0:00 (gancho), 5,0 s (flashback do dia) — nunca de supetão (entradaBack)
  let ent = 1;
  if (t < 0.4) ent = entradaBack(t, -0.05, 0.35);
  else if (t >= 5.0 && t < 5.4) ent = 0.55 + 0.45 * entradaBack(t, 5.0, 0.4);
  else if (t >= 46.3 && t < 46.7) ent = 1;
  let alpha = clamp(ent * 3);
  if (s.apagado) {
    const k = (t - apaga) / 0.55; if (k > 1) return;                                       // 'O contador zerou.' — pisca seco e apaga
    alpha *= Math.max(0, 1 - k) * (Math.sin(k * 40) > -0.2 ? 1 : 0.15);
  }
  const v = s.apagado ? 0 : s.v, cor = corDe(v), [hex, rgb] = COR[cor];
  const pisca = !s.apagado && s.c.pisca ? 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 2.6)) : 1;
  const pul = s.apagado ? 0 : Math.max(pulsoEm(t), s.c.pulsa ? 0.35 * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 1.1)) : 0);
  const brilho = 24 + 22 * pul + (s.c.pisca ? 14 * (pisca - 0.62) / 0.38 : 0);
  const sc = Math.max(0.001, ent) * (1 + 0.10 * pul), txt = String(v);
  const l1 = 'PALAVRAS: ', f1 = 54, f2 = 104, w1 = larg(l1, f1), w2 = larg(txt.padStart(3, ' ').trim(), f2), wP = 800, hP = 132, x0 = -(w1 + w2) / 2;
  g.save(); g.globalAlpha = alpha * pisca; g.translate(W / 2, 214); g.scale(sc, sc);
  g.save(); g.shadowColor = 'rgba(36,10,14,0.9)'; g.shadowBlur = 70; g.fillStyle = 'rgba(36,10,14,0.95)'; g.beginPath(); g.roundRect(-wP / 2, -hP / 2, wP, hP, 44); g.fill(); g.restore();
  g.shadowColor = `rgba(${rgb},0.9)`; g.shadowBlur = brilho; g.fillStyle = 'rgba(20,6,10,0.82)'; g.beginPath(); g.roundRect(-wP / 2, -hP / 2, wP, hP, 44); g.fill();
  g.lineWidth = 7; g.strokeStyle = hex; g.stroke(); g.shadowBlur = 0; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  g.font = `700 ${f1}px Fredoka`; g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillText(l1, x0, 20);
  g.font = `700 ${f2}px Fredoka`; g.shadowColor = `rgba(${rgb},0.9)`; g.shadowBlur = brilho * 0.8; g.fillStyle = hex; g.fillText(txt, x0 + w1, 36);
  g.restore();
}

// ---------------------------------------------------------------- legendas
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

// ---------------------------------------------------------------- pergunta final (topo, acima do chapéu)
function desenhaPergunta(t) {
  const P = HUD.pergunta; if (t < P.t0) return;
  const e = entradaBack(t, P.t0, 0.4), k = clamp(e * 2), fs = 82, lh = 94;
  g.save(); g.globalAlpha = k; g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.lineJoin = 'round'; g.miterLimit = 2; g.font = `700 ${fs}px Fredoka`;
  P.linhas.forEach((ln, i) => {
    g.save(); g.translate(W / 2, 236 + i * lh); const sc = 0.88 + 0.12 * Math.max(0.001, e); g.scale(sc, sc);
    g.lineWidth = Math.round(fs * 0.2); g.strokeStyle = PRETO; g.strokeText(ln, 0, 0);
    g.fillStyle = P.destaque.includes(ln) ? COR.ambar[0] : BRANCO; g.fillText(ln, 0, 0); g.restore();
  });
  g.restore();
}
window.compor = async (n, src) => {
  const img = new Image(); img.src = src; await img.decode();
  g.clearRect(0, 0, W, H); g.drawImage(img, 0, 0, W, H);
  const t = n / FPS; desenhaContador(t); desenhaLegenda(t); desenhaPergunta(t);
};
window.pronto = true;
