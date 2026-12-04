/* main.js v2 — compositor: câmera 2D com parallax, punch-in, mão tremida, whip-pan, atores com inércia,
   FX (poeira, equações, linhas de velocidade, rajada), desfoque de primeiro plano, luz, vinheta e legendas. */
(function (G) {
const W = 540, H = 960, FPS = 30;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const E_ = {
  io: u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2,
  out: u => 1 - Math.pow(1 - u, 3), in: u => u * u * u, lin: u => u,
  back: u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); },
};
const tw = (v, u) => Array.isArray(v) ? v[0] + (v[1] - v[0]) * u : v;
let canvas, ctx, buf, bctx, K = 1.3333;

function setup(cv, k) {
  canvas = cv; K = k; canvas.width = Math.round(W * k); canvas.height = Math.round(H * k); ctx = canvas.getContext('2d');
  buf = document.createElement('canvas'); buf.width = canvas.width; buf.height = canvas.height; bctx = buf.getContext('2d');
}
function shotAt(t) { let s = G.SHOTS[0]; for (const x of G.SHOTS) { if (t >= x.t0) s = x; else break; } return s; }
const hsh = RIG.hash;

function tintFor(E) { const P = E.pal; return { tint: { col: RIG.mix(P.tint, '#7A55B0', P.night), amt: P.ta * 0.42 },
  rim: (P.night > 0.3 || P.sun > 0.2) ? { col: P.night > 0.3 ? '#9C90FF' : '#FFF3C8', a: P.night > 0.3 ? 0.85 * P.night : 0.5 * P.sun, dir: -1 } : null }; }

function render(frame) {
  const T = Math.min(frame / FPS, G.TOTAL - 0.001), S = shotAt(T), t = T - S.t0, d = S.d;
  const lin = clamp(t / d, 0, 1);
  const rg = S.range || [0, 1], easeB = E_[S.ease || 'io'];
  const ubAt = tt => easeB(rg[0] + (rg[1] - rg[0]) * clamp(tt / d, 0, 1));
  const ub = ubAt(t), ezc = E_[S.camEase || 'io'](lin);
  const whipT = S.whip || 0, whipping = whipT > 0 && t < whipT;
  const real = ctx, c = whipping ? bctx : real;
  c.setTransform(K, 0, 0, K, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  const sc = G.CEN.S[S.scene], pal = G.CEN.pal(tw(S.tod, ub));
  const ex = {}; for (const k in (S.extra || {})) ex[k] = tw(S.extra[k], ub);
  const cm = S.cam; let cx = tw([cm[0], cm[3]], ezc), cy = tw([cm[1], cm[4]], ezc), cz = Math.exp(tw([Math.log(cm[2]), Math.log(cm[5])], ezc));
  // punch-in no corte + mão tremida + shake do plano
  cz *= 1 + (S.punch == null ? 0.07 : S.punch) * Math.exp(-t * 13);
  const hh = S.hand == null ? 1 : S.hand; cx += hh * (1.7 * Math.sin(T * 1.9) + 0.8 * Math.sin(T * 4.3 + 1)) / cz * 2; cy += hh * (1.3 * Math.cos(T * 1.5) + 0.7 * Math.sin(T * 5.1)) / cz * 2;
  if (S.shake) { const a = S.shake * (1 - lin * 0.6); cx += a * Math.sin(t * 61) * 2; cy += a * Math.cos(t * 73) * 2; }
  if (whipping) { const u = t / whipT; cx += (S.whipDir || 1) * (1 - u) * (1 - u) * 520 / cz; }
  const E = { t: T, tod: pal.tod, pal, cam: { x: cx, y: cy, z: cz }, extra: ex, W, H,
    T: col => RIG.mix(col, pal.tint, pal.ta), ol: col => RIG.mix(RIG.mix(col, '#1a0d20', 0.3), pal.tint, pal.ta) };
  const dutch = (S.dutch || 0) + (S.roll ? S.roll * Math.sin(T * 0.8) : 0);
  const withCam = (p, fn) => { c.save(); c.translate(W / 2, H / 2); if (dutch) c.rotate(dutch); const zl = 1 + (cz - 1) * (0.35 + 0.65 * Math.min(p, 1));
    c.scale(zl, zl); c.translate(-(cx * p + (1 - p) * sc.refX), -(cy * p + (1 - p) * 560)); fn(); c.restore(); };
  for (const L of sc.layers) withCam(L.p, () => L.fn(c, E));

  const tf = tintFor(E);
  // props (ônibus)
  for (const p of (S.props || [])) withCam(1, () => {
    const x = tw(p.x, ub), op = p.drv ? tw(p.drv.open || 0, ub) : 0;
    const drv = p.drv ? (cc) => { cc.save(); cc.translate(136 + op * 6, 8); cc.scale(p.drv.flip === false ? 0.55 : -0.55, 0.55);
      const mood = p.drv.mood || 'neutral';
      RIG.draw(cc, RIG.CAST.motorista, Object.assign({ view: 'three', t: T, ex: RIG.expr(mood), talk: !!p.drv.talk, look: p.drv.look || [0, 0], shadow: false, flip: true, lean: p.drv.lean || 0 }, tf)); cc.restore(); } : null;
    G.CEN.bus(c, E, { x, y: p.y, sc: p.sc, open: op }, drv);
  });
  // atores
  withCam(1, () => {
    (S.actors || []).forEach((a, ai) => {
      const spec = RIG.CAST[a.k], xf = tt => tw(a.x, ubAt(tt)), x = xf(t), vx = (xf(t + 0.04) - xf(t - 0.04)) / 0.08;
      const y = tw(a.y, ub), s = tw(a.s, ub), pz = RIG.pose(a.pose, T);
      const mood = a.mood || 'neutral'; const mt = a.mt || [d * 0.12, d * 0.12 + 0.22];
      const mu = Array.isArray(mood) ? E_.out(clamp((t - mt[0]) / (mt[1] - mt[0]), 0, 1)) : 0;
      const exr = Array.isArray(mood) ? RIG.expr(mood[0], mood[1], mu) : RIG.expr(mood, mood, 0);
      const st = Object.assign({ view: a.view, t: T, flip: a.flip, ph: a.k.length + ai * 1.7, ex: exr, look: a.look, tear: a.tear, sweat: a.sweat, vx, inhale: a.inhale ? tw(a.inhale, ub) : 0 }, pz, tf);
      if (a.tilt != null) st.tilt = a.tilt + (pz.tilt || 0); if (a.talk) st.talk = true; if (a.lean != null) st.lean = (st.lean || 0) + a.lean;
      if (a.react) { st.rt = t - a.react[0]; st.ramp = a.react[1]; }
      c.save(); c.translate(x, y); c.scale(a.flip ? -s : s, s); RIG.draw(c, spec, st); c.restore();
    });
  });
  for (const L of (sc.front || [])) withCam(1, () => L.fn(c, E));
  for (const f of (S.fx || [])) withCam(1, () => fx(c, E, f, S, t, ub, ubAt));
  if (sc.fg) { c.save(); c.filter = 'blur(' + (7 * K).toFixed(1) + 'px)'; c.globalAlpha = 0.85; sc.fg(c, E, W, H); c.restore(); c.filter = 'none'; c.globalAlpha = 1; }
  if (sc.fg2) { c.save(); sc.fg2(c, E, W, H); c.restore(); }
  for (const f of (S.fx || [])) if (f.type === 'speed') speed(c, f, T, S);
  // luz clara + vinheta
  const P = pal, a1 = 0.2 * (1 - P.night);
  if (a1 > 0.01) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(W * 0.25, H * 0.05, 20, W * 0.25, H * 0.05, H * 0.9); g.addColorStop(0, 'rgba(255,238,190,' + a1 + ')'); g.addColorStop(1, 'rgba(255,238,190,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
  { const g = c.createRadialGradient(W / 2, H * 0.48, H * 0.32, W / 2, H * 0.48, H * 0.78); g.addColorStop(0, 'rgba(15,6,35,0)'); g.addColorStop(1, 'rgba(15,6,35,' + (0.3 + 0.22 * P.night) + ')'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  if (S.flash && t < 0.1) { c.save(); c.globalAlpha = S.flash * (1 - t / 0.1); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.restore(); }
  if (whipping) { const u = t / whipT; real.setTransform(1, 0, 0, 1, 0, 0); real.fillStyle = '#000'; real.fillRect(0, 0, canvas.width, canvas.height); real.filter = 'blur(' + (16 * K * (1 - u)).toFixed(1) + 'px)'; real.drawImage(buf, 0, 0); real.filter = 'none'; }
  real.setTransform(K, 0, 0, K, 0, 0);
  caption(real, S, t);
}

function speed(c, f, T, S) {
  c.save(); c.globalCompositeOperation = 'screen'; c.lineCap = 'round';
  for (let i = 0; i < 11; i++) { const y = H * (0.12 + 0.62 * hsh(i * 3.7)), L = 120 + 200 * hsh(i * 1.9), v = 1500 + 900 * hsh(i * 5.3); const dir = f.dir || -1;
    const x = ((dir * (T * v + i * 230)) % (W + 500) + W + 500) % (W + 500) - 250; c.globalAlpha = 0.2 + 0.15 * hsh(i * 2.2); c.strokeStyle = '#fff'; c.lineWidth = 2 + 3 * hsh(i * 9.1); c.beginPath(); c.moveTo(x, y); c.lineTo(x - dir * L, y); c.stroke(); }
  c.restore();
}
function fx(c, E, f, S, t, ub, ubAt) {
  if (f.type === 'dust') {
    const bus = S.props[f.bus]; const bx = u => tw(bus.x, ubAt(u * S.d));
    for (let k = 0; k < 12; k++) { const tk = 0.12 + k * 0.1; if (t < tk) continue; const age = t - tk, x = bx(tk / S.d) - 260 - age * 80 - k * 6, y = 830 - age * 18 - (k % 3) * 8, r = 20 + age * 60;
      c.save(); c.globalAlpha = Math.max(0, 0.55 - age * 0.45); c.fillStyle = E.T('#E8DCCB'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); }
  }
  if (f.type === 'equ') {
    const a = S.actors[f.actor], ax = tw(a.x, ub), ay = tw(a.y, ub) - 250 * tw(a.s, ub);
    const items = ['2+2=?', 'x²', 'π', '√9', '?', '%', '÷', '7×8', 'Σ', '?!'];
    for (let i = 0; i < items.length; i++) { const ang = t * 1.8 + i * (Math.PI * 2 / items.length), rx = 105 + 12 * Math.sin(t * 3 + i), ry = 70; const x = ax + Math.cos(ang) * rx, y = ay + Math.sin(ang) * ry - 10; const sc_ = clamp((t - (f.t0 || 0)) * 5 - i * 0.1, 0, 1);
      c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2 + i) * 0.25); c.scale(sc_, sc_); G.CEN.txt(c, items[i], 0, 0, i % 3 === 0 ? 30 : 24, '#FFF6D8', '#2a1208'); c.restore(); }
  }
  if (f.type === 'burst') {
    const a = S.actors[f.actor || 0], ax = tw(a.x, ub), ay = tw(a.y, ub) - 235 * tw(a.s, ub), tt = t - (f.t0 || 0); if (tt < 0 || tt > 0.35) return; const u = tt / 0.35;
    c.save(); c.translate(ax, ay); c.strokeStyle = f.col || '#FFF3B0'; c.lineCap = 'round'; c.globalAlpha = 1 - u; for (let i = 0; i < 14; i++) { const ang = i * Math.PI * 2 / 14 + 0.2, r0 = 90 + 120 * u, r1 = r0 + 46 * (1 - u); c.lineWidth = 6 * (1 - u) + 1; c.beginPath(); c.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0); c.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1); c.stroke(); } c.restore();
  }
  if (f.type === 'sparkle') {
    const a = S.actors[f.actor || 0], ax = tw(a.x, ub), ay = tw(a.y, ub) - 240 * tw(a.s, ub);
    for (let i = 0; i < 6; i++) { const ph = (t * 1.6 + i / 6) % 1, ang = i * 1.05 + 0.4, r = 70 + 70 * ph; c.save(); c.translate(ax + Math.cos(ang) * r, ay + Math.sin(ang) * r * 0.8); c.globalAlpha = 1 - ph; c.rotate(ph * 3); c.fillStyle = '#FFF3B0'; const s = 9 * (1 - ph * 0.5); c.beginPath(); for (let k = 0; k < 8; k++) { const rr_ = k % 2 ? s * 0.35 : s; c.lineTo(Math.cos(k * Math.PI / 4) * rr_, Math.sin(k * Math.PI / 4) * rr_); } c.closePath(); c.fill(); c.restore(); }
  }
}

function caption(c, S, t) {
  const ch = S.cap; if (!ch || !ch.length) return; const n = ch.length, i = Math.min(n - 1, Math.floor(t / S.d * n)), start = i * S.d / n, age = t - start;
  let s = ch[i], hl = false; if (s[0] === '*') { hl = true; s = s.slice(1); } s = s.trim();
  const pop = 0.7 + 0.3 * E_.back(clamp(age / 0.14, 0, 1)), rot = (hsh(S.t0 * 3 + i) - 0.5) * 0.05 * (1 - clamp(age / 0.2, 0, 1) * 0.6);
  c.save(); c.setTransform(K, 0, 0, K, 0, 0); c.translate(W / 2, 742); c.rotate(rot); c.scale(pop, pop);
  let size = 52; c.font = '800 ' + size + 'px Inter, "DejaVu Sans", sans-serif'; const mw = c.measureText(s).width; if (mw > 480) { size = Math.floor(size * 480 / mw); c.font = '800 ' + size + 'px Inter, "DejaVu Sans", sans-serif'; }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 4; c.lineWidth = size * 0.26; c.strokeStyle = '#2a1208'; c.strokeText(s, 0, 0); c.shadowColor = 'transparent';
  c.fillStyle = hl ? '#FF7A1A' : '#FFFFFF'; c.fillText(s, 0, 0); c.restore();
}

G.APP = { setup, render, FPS, W, H };
})(window);
