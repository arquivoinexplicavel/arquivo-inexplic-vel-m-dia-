/* main.js — compositor: câmera 2D com parallax, atores, FX, desfoque de primeiro plano, luz e legendas. */
(function (G) {
const W = 540, H = 960, FPS = 30;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const E_ = {
  io: u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2,
  out: u => 1 - Math.pow(1 - u, 3), in: u => u * u * u, lin: u => u,
  back: u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); },
};
const tw = (v, u) => Array.isArray(v) ? v[0] + (v[1] - v[0]) * u : v;
let canvas, ctx, K = 1.3333;

function setup(c, k) { canvas = c; K = k; canvas.width = Math.round(W * k); canvas.height = Math.round(H * k); ctx = canvas.getContext('2d'); }

function shotAt(t) { let s = G.SHOTS[0]; for (const x of G.SHOTS) { if (t >= x.t0) s = x; else break; } return s; }

function render(frame) {
  const T = Math.min(frame / FPS, G.TOTAL - 0.001), S = shotAt(T), t = T - S.t0, d = S.d;
  const lin = clamp(t / d, 0, 1), ez = E_[S.ease || 'io'](lin);
  const c = ctx; c.setTransform(K, 0, 0, K, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  const sc = G.CEN.S[S.scene], pal = G.CEN.pal(tw(S.tod, lin));
  const ex = {}; for (const k in (S.extra || {})) ex[k] = tw(S.extra[k], ez);
  // câmera
  const cm = S.cam; let cx = tw([cm[0], cm[3]], ez), cy = tw([cm[1], cm[4]], ez), cz = Math.exp(tw([Math.log(cm[2]), Math.log(cm[5])], ez));
  if (S.shake) { const a = S.shake * (1 - lin * 0.6); cx += a * Math.sin(t * 61) * 2; cy += a * Math.cos(t * 73) * 2; }
  const E = { t: T, tod: pal.tod, pal, cam: { x: cx, y: cy, z: cz }, extra: ex, W, H,
    T: col => RIG.mix(col, pal.tint, pal.ta), ol: col => RIG.mix(RIG.mix(col, '#1a0d20', 0.3), pal.tint, pal.ta) };
  const dutch = S.dutch || 0;
  const withCam = (p, fn, z) => { c.save(); c.translate(W / 2, H / 2); if (dutch) c.rotate(dutch); const zl = z != null ? z : 1 + (cz - 1) * (0.35 + 0.65 * Math.min(p, 1));
    c.scale(zl, zl); c.translate(-(cx * p + (1 - p) * sc.refX), -(cy * p + (1 - p) * 560)); fn(); c.restore(); };
  for (const L of sc.layers) withCam(L.p, () => L.fn(c, E));

  // props (ônibus)
  for (const p of (S.props || [])) {
    withCam(1, () => {
      const x = tw(p.x, ez);
      const drv = p.drv ? (cc) => { const dsp = RIG.CAST.motorista; cc.save(); cc.translate(136, 8); cc.scale(p.drv.flip === false ? 0.55 : -0.55, 0.55);
        RIG.draw(cc, dsp, Object.assign({ view: 'three', t: T, eyes: p.drv.eyes || 'open', mouth: p.drv.mouth || 'flat', talk: !!p.drv.talk, look: p.drv.look || [0, 0], shadow: false, flip: true }, tintFor(E))); cc.restore(); } : null;
      G.CEN.bus(c, E, { x, y: p.y, sc: p.sc }, drv);
    });
  }
  // atores
  withCam(1, () => {
    for (const a of (S.actors || [])) {
      const spec = RIG.CAST[a.k], x = tw(a.x, ez), y = tw(a.y, ez), s = tw(a.s, ez);
      const pz = RIG.pose(a.pose, T);
      const st = Object.assign({ view: a.view, t: T, flip: a.flip, ph: a.k.length, eyes: a.eyes, mouth: a.mouth, brow: a.brow, look: a.look, tear: a.tear, tilt: a.tilt, talk: a.talk }, pz, tintFor(E));
      if (a.tilt != null && pz.tilt == null) st.tilt = a.tilt; if (a.talk) st.talk = true;
      c.save(); c.translate(x, y); c.scale(a.flip ? -s : s, s); RIG.draw(c, spec, st); c.restore();
    }
  });
  // frente do cenário
  for (const L of (sc.front || [])) withCam(1, () => L.fn(c, E));
  // FX
  for (const f of (S.fx || [])) withCam(1, () => fx(c, E, f, S, t, ez));
  // primeiro plano desfocado (parallax forte)
  if (sc.fg) { c.save(); c.filter = 'blur(' + (7 * K).toFixed(1) + 'px)'; c.globalAlpha = 0.85; sc.fg(c, E, W, H); c.restore(); c.filter = 'none'; c.globalAlpha = 1; }
  // luz clara + vinheta
  const P = pal, a1 = 0.2 * (1 - P.night);
  if (a1 > 0.01) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(W * 0.25, H * 0.05, 20, W * 0.25, H * 0.05, H * 0.9); g.addColorStop(0, 'rgba(255,238,190,' + a1 + ')'); g.addColorStop(1, 'rgba(255,238,190,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
  { const g = c.createRadialGradient(W / 2, H * 0.48, H * 0.32, W / 2, H * 0.48, H * 0.78); g.addColorStop(0, 'rgba(15,6,35,0)'); g.addColorStop(1, 'rgba(15,6,35,' + (0.3 + 0.22 * P.night) + ')'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  caption(c, S, t);
}
function tintFor(E) { const P = E.pal; return { tint: { col: RIG.mix(P.tint, '#7A55B0', P.night), amt: P.ta * 0.42 },
  rim: (P.night > 0.3 || P.sun > 0.2) ? { col: P.night > 0.3 ? '#9C90FF' : '#FFF3C8', a: P.night > 0.3 ? 0.85 * P.night : 0.5 * P.sun, dir: -1 } : null }; }

function fx(c, E, f, S, t, ez) {
  if (f.type === 'dust') {
    const bus = S.props[f.bus]; const bx = u => tw(bus.x, E_[S.ease || 'io'](clamp(u, 0, 1)));
    for (let k = 0; k < 12; k++) { const tk = 0.15 + k * 0.17; if (t < tk) continue; const age = t - tk, x = bx(tk / S.d) - 260 * bus.sc / 1.6 - age * 80 - k * 6, y = 830 - age * 18 - (k % 3) * 8, r = 20 + age * 60;
      c.save(); c.globalAlpha = Math.max(0, 0.55 - age * 0.45); c.fillStyle = E.T('#E8DCCB'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); }
  }
  if (f.type === 'equ') {
    const a = S.actors[f.actor], ax = tw(a.x, ez), ay = tw(a.y, ez) - 250 * tw(a.s, ez);
    const items = ['2+2=?', 'x²', 'π', '√9', '?', '%', '÷', '7×8', 'Σ', '?!'];
    for (let i = 0; i < items.length; i++) { const ang = t * 1.6 + i * (Math.PI * 2 / items.length), rx = 105 + 12 * Math.sin(t * 3 + i), ry = 70; const x = ax + Math.cos(ang) * rx, y = ay + Math.sin(ang) * ry - 10; const sc_ = clamp(t * 4 - i * 0.12, 0, 1);
      c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2 + i) * 0.25); c.scale(sc_, sc_); G.CEN.txt(c, items[i], 0, 0, i % 3 === 0 ? 30 : 24, '#FFF6D8', '#2a1208'); c.restore(); }
  }
}

function caption(c, S, t) {
  const ch = S.cap, n = ch.length, i = Math.min(n - 1, Math.floor(t / S.d * n)), start = i * S.d / n, age = t - start;
  let s = ch[i], hl = false; if (s[0] === '*') { hl = true; s = s.slice(1); } s = s.trim();
  const pop = 0.78 + 0.22 * E_.back(clamp(age / 0.16, 0, 1));
  c.save(); c.setTransform(K, 0, 0, K, 0, 0); c.translate(W / 2, 742); c.scale(pop, pop);
  let size = 50; c.font = '800 ' + size + 'px Inter, "DejaVu Sans", sans-serif'; const mw = c.measureText(s).width; if (mw > 480) { size = Math.floor(size * 480 / mw); c.font = '800 ' + size + 'px Inter, "DejaVu Sans", sans-serif'; }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 4; c.lineWidth = size * 0.26; c.strokeStyle = '#2a1208'; c.strokeText(s, 0, 0); c.shadowColor = 'transparent';
  c.fillStyle = hl ? '#FF7A1A' : '#FFFFFF'; c.fillText(s, 0, 0); c.restore();
}

G.APP = { setup, render, FPS, W, H, total: () => G.TOTAL };
})(window);
