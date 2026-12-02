// Camada 2D do Ep. 2 de "O Corre do Polo" por cima do quadro 3D: placar (topo, entra com entradaBack() do motor), legendas (1–3 palavras, terço inferior)
// e card final (tela preta + texto branco). Determinístico: tudo é função do tempo n/30. ZERO verde (vermelho/âmbar/dourado/branco/preto).
// O placar só aparece nos shots com "hud": true em motor3d/shots/corre_ep2.json (planos abertos/médios e viradas de valor); some seco no corte para macro/close.
import { entradaBack, clamp01 } from '../../motor3d/src/fluidez.js';
const W = 1080, H = 1920, FPS = 30;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const [HUD, LEG, EP] = await Promise.all([fetch('../hud.json').then(r => r.json()), fetch('../work/legendas.json').then(r => r.json()), fetch('../../motor3d/shots/corre_ep2.json').then(r => r.json())]);
await document.fonts.load('700 100px Fredoka');
const COR = { vermelho: ['#ff4a3c', '255,58,46'], ambar: ['#ffb81f', '255,140,36'], dourado: ['#ffd24a', '255,170,50'], branco: ['#ffffff', '255,255,255'] };
const BRANCO = '#f2f2ff', PRETO = '#240a0f';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = u => u * u * (3 - 2 * u);
const backOut = u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const shotEm = t => EP.shots.find(s => t >= s.t0 && t < s.t1) || EP.shots[EP.shots.length - 1];
// início do trecho contínuo de placar visível (para a entrada com easeOutBack a cada reaparição)
function inicioHud(t) { let i = EP.shots.indexOf(shotEm(t)); if (!EP.shots[i].hud) return null; while (i > 0 && EP.shots[i - 1].hud) i--; return EP.shots[i].t0; }

function saldoEm(t) {
  const c = HUD.saldo.find(x => t >= x.t0 && t < x.t1) || HUD.saldo[HUD.saldo.length - 1], u = clamp((t - c.t0) / (c.t1 - c.t0));
  if (c.tipo === 'fixo') return { v: c.valor, cor: c.cor, pop: 0 };
  const n = c.passos || 1, uu = smooth(u), v = Math.round(c.de + (c.ate - c.de) * uu), k = Math.floor(uu * n), tpop = c.t0 + (k / n) * (c.t1 - c.t0);
  return { v, cor: c.cor, pop: Math.max(0, 1 - (t - tpop) / 0.18) };
}
const direitaEm = t => HUD.direita.find(x => t >= x.t0 && t < x.t1) || HUD.direita[HUD.direita.length - 1];
const pulsoEm = (t, alvo) => HUD.pulsos.reduce((m, p) => p.alvo === alvo && t >= p.t && t < p.t + 0.7 ? Math.max(m, Math.sin(Math.PI * (t - p.t) / 0.7)) : m, 0);
const larg = (txt, fs) => { g.font = `700 ${fs}px Fredoka`; return g.measureText(txt).width; };

function desenhaPlacar(t) {
  const t0 = inicioHud(t); if (t0 === null) return;
  const e = entradaBack(t, t0, 0.3), a = clamp01((t - t0) / 0.12);                 // escala com easeOutBack (passa ~10% e assenta), opacidade clamp01
  const s = saldoEm(t), d = direitaEm(t), [hexS, rgbS] = COR[s.cor], [hexD, rgbD] = COR[d.cor];
  const pS = pulsoEm(t, 'saldo'), pD = pulsoEm(t, 'direita'), vira = d.vira ? clamp((t - d.t0) / 0.35) : 1;
  const brilho = 22 + 16 * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 0.9));
  let fs = 54; const partes = () => [['SALDO: ', 'rgba(255,255,255,0.92)', 1], [`R$ ${s.v}`, hexS, 1 + 0.14 * s.pop + 0.1 * pS], ['  |  ', 'rgba(255,255,255,0.55)', 1], [d.texto, hexD, 1 + 0.1 * pD]];
  const tot = () => partes().reduce((m, p) => m + larg(p[0], fs), 0);
  while (tot() > 930 && fs > 34) fs -= 2;
  const w = tot() + 90, h = 112;
  g.save(); g.globalAlpha = a; g.translate(W / 2, 200); g.scale(e, e);
  g.save(); g.shadowColor = 'rgba(36,10,14,0.9)'; g.shadowBlur = 70; g.fillStyle = 'rgba(36,10,14,0.95)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 44); g.fill(); g.restore();
  g.shadowColor = `rgba(${rgbS},0.9)`; g.shadowBlur = brilho; g.fillStyle = 'rgba(20,6,10,0.8)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 44); g.fill();
  g.lineWidth = 6; g.strokeStyle = hexS; g.stroke(); g.shadowBlur = 0; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  let x = -tot() / 2;
  partes().forEach(([txt, cor, sc], i) => {
    const wd = larg(txt, fs); g.save(); g.translate(x + wd / 2, 18);
    if (i === 3) g.scale(1, Math.max(0.05, Math.abs(Math.cos((1 - vira) * Math.PI / 2))));
    g.scale(sc, sc); g.textAlign = 'center'; g.font = `700 ${fs}px Fredoka`;
    if (i === 1 || i === 3) { g.shadowColor = `rgba(${i === 1 ? rgbS : rgbD},0.85)`; g.shadowBlur = 14 + 20 * (i === 1 ? pS : pD); }
    g.fillStyle = cor; g.fillText(txt, 0, 0); g.restore(); x += wd;
  });
  g.restore();
}
function larguraLinha(ws, fs) { g.font = `700 ${fs}px Fredoka`; return ws.reduce((m, w) => m + g.measureText(w.w).width, 0) + g.measureText(' ').width * (ws.length - 1); }
function desenhaLegenda(t) {
  if (t >= HUD.card.t0) return;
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
function desenhaCard(t) {
  const C = HUD.card; if (t < C.t0) return false;
  g.fillStyle = '#000000'; g.fillRect(0, 0, W, H);                                  // corte seco: preto puro
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#ffffff';
  g.font = '700 92px Fredoka'; g.fillText(C.texto[0], W / 2, H / 2 - 30);
  g.font = '700 76px Fredoka'; g.fillText(C.texto[1], W / 2, H / 2 + 70);
  return true;
}
window.compor = async (n, src) => {
  const t = n / FPS; g.clearRect(0, 0, W, H);
  if (desenhaCard(t)) return;
  const img = new Image(); img.src = src; await img.decode(); g.drawImage(img, 0, 0, W, H);
  desenhaPlacar(t); desenhaLegenda(t);
};
window.pronto = true;
