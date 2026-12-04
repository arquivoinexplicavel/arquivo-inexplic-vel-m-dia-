/* cenarios.js — cenários 2D em camadas (parallax), luz por horário, sem verde.
   Mundo: chão dos personagens em y=720. Camadas p: 0 céu, .15 nuvens, .3 fundo, .6 meio, 1 chão/props. */
(function (G) {
const mixc = RIG.mix, GY = 720;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rngf = s => () => ((s = (s * 16807) % 2147483647) / 2147483647);

const PAL = [
  { sky: ['#4FADEF', '#97D7FA', '#E6F6FF'], tint: '#FFF0CC', ta: 0.0, sun: 1, glass: '#9AD3F2' },
  { sky: ['#5B4796', '#EE735C', '#FFC97E'], tint: '#FF9A5E', ta: 0.17, sun: 0.7, glass: '#FFC27A' },
  { sky: ['#050929', '#1D1A5C', '#5A3E96'], tint: '#26307E', ta: 0.5, sun: 0, glass: '#FFD36E' },
];
function pal(tod) {
  tod = clamp(tod, 0, 2); const i = Math.min(1, Math.floor(tod)), f = tod - i, A = PAL[i], B = PAL[i + 1];
  return { sky: A.sky.map((c, k) => mixc(c, B.sky[k], f)), tint: mixc(A.tint, B.tint, f), ta: A.ta + (B.ta - A.ta) * f,
    sun: A.sun + (B.sun - A.sun) * f, glass: mixc(A.glass, B.glass, f), night: clamp(tod - 1, 0, 1), lamp: sm(1.15, 1.85, tod), tod };
}

/* ---------- helpers de desenho ---------- */
function R(c, E, x, y, w, h, col, r, noOl) {
  c.beginPath(); if (r) { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); } else c.rect(x, y, w, h);
  c.fillStyle = E.T(col); c.fill(); if (!noOl) { c.lineWidth = 2.4; c.strokeStyle = E.ol(col); c.lineJoin = 'round'; c.stroke(); }
}
function poly(c, E, pts, col, noOl) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fillStyle = E.T(col); c.fill(); if (!noOl) { c.lineWidth = 2.4; c.strokeStyle = E.ol(col); c.lineJoin = 'round'; c.stroke(); } }
function glow(c, x, y, r, col, a) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = clamp(a, 0, 1); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
function ellp(c, E, x, y, rx, ry, col, noOl) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = E.T(col); c.fill(); if (!noOl) { c.lineWidth = 2.2; c.strokeStyle = E.ol(col); c.stroke(); } }
function txt(c, s, x, y, size, col, ol, align, weight) { c.save(); c.font = (weight || '800') + ' ' + size + 'px Inter, "DejaVu Sans", sans-serif'; c.textAlign = align || 'center'; c.textBaseline = 'middle'; if (ol) { c.lineWidth = size * 0.22; c.lineJoin = 'round'; c.strokeStyle = ol; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); c.restore(); }

function skyLayer(c, E, refX) {
  const P = E.pal, g = c.createLinearGradient(0, -300, 0, 740);
  g.addColorStop(0, P.sky[0]); g.addColorStop(0.55, P.sky[1]); g.addColorStop(1, P.sky[2]);
  c.fillStyle = g; c.fillRect(-3000, -1600, 9000, 2400);
  if (P.sun > 0.01) { glow(c, refX + 190, 150, 340, '#FFF3B5', 0.85 * P.sun); c.fillStyle = '#FFF8D2'; c.globalAlpha = P.sun; c.beginPath(); c.arc(refX + 190, 150, 34, 0, 7); c.fill(); c.globalAlpha = 1; }
  if (P.sun > 0.05) birds(c, E, refX, P.sun);
  if (P.night > 0.02) {
    const r = rngf(7); c.fillStyle = '#FFFFFF';
    for (let i = 0; i < 90; i++) { const x = refX - 700 + r() * 1700, y = -400 + r() * 760, s = 0.8 + r() * 1.8, tw = 0.5 + 0.5 * Math.sin(E.t * (1 + r() * 2) + i); c.globalAlpha = P.night * tw * 0.9; c.fillRect(x, y, s, s); }
    c.globalAlpha = 1;
    glow(c, refX - 170, 130, 230, '#BFC8FF', 0.55 * P.night); c.globalAlpha = P.night; c.fillStyle = '#F3F1E4'; c.beginPath(); c.arc(refX - 170, 130, 46, 0, 7); c.fill();
    c.fillStyle = '#D9D6C6'; for (const [dx, dy, rr_] of [[-14, -8, 9], [12, 10, 7], [-4, 18, 5]]) { c.beginPath(); c.arc(refX - 170 + dx, 130 + dy, rr_, 0, 7); c.fill(); } c.globalAlpha = 1;
  }
}
function raysLayer(c, E, refX) {
  const a = 0.1 * E.pal.sun; if (a < 0.01) return;
  c.save(); c.globalCompositeOperation = 'screen';
  for (let i = 0; i < 7; i++) { const ang = 1.2 + i * 0.16 + Math.sin(E.t * 0.4 + i) * 0.02; const L = 1500; c.globalAlpha = a * (0.6 + 0.4 * Math.sin(E.t * 0.7 + i * 2));
    c.fillStyle = '#FFF2B0'; c.beginPath(); c.moveTo(refX + 190, 150); c.lineTo(refX + 190 + Math.cos(ang) * L - 40, 150 + Math.sin(ang) * L); c.lineTo(refX + 190 + Math.cos(ang + 0.07) * L + 40, 150 + Math.sin(ang + 0.07) * L); c.closePath(); c.fill(); }
  c.restore();
}
function cloudsLayer(c, E, refX) {
  const r = rngf(11); const a = 1 - E.pal.night * 0.85;
  for (let i = 0; i < 9; i++) { const base = -700 + i * 420 + r() * 120, x = ((base + E.t * 5) % 3800) - 500 + refX - 900, y = 10 + r() * 240, s = 0.7 + r() * 0.8;
    c.globalAlpha = 0.92 * a; const col = E.T(E.pal.night > 0.4 ? '#7C74B8' : '#FFFFFF');
    c.fillStyle = col; for (const [dx, dy, rx, ry] of [[0, 0, 70, 28], [-45, 8, 46, 22], [48, 8, 52, 22], [10, -16, 44, 26]]) { c.beginPath(); c.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, 0, 0, 7); c.fill(); } }
  c.globalAlpha = 1;
}
function skyline(c, E, x0, x1, base, seed, cols) {
  const r = rngf(seed); let x = x0;
  while (x < x1) { const w = 90 + r() * 70, h = 150 + r() * 230, col = cols[Math.floor(r() * cols.length)];
    R(c, E, x, base - h, w, h + 40, col, 4);
    const cw = 14, ch = 18; for (let yy = base - h + 16; yy < base - 14; yy += 34) for (let xx = x + 12; xx < x + w - 18; xx += 26) { const lit = E.pal.night > 0.5 && r() < 0.35; c.fillStyle = lit ? '#FFD87A' : E.T(E.pal.night > 0.5 ? '#2A2F6B' : '#FFFFFF'); c.globalAlpha = lit ? 0.9 : 0.45; c.fillRect(xx, yy, cw, ch); c.globalAlpha = 1; } x += w + r() * 8; }
}
function house(c, E, x, base, w, h, col, roof, seed) {
  const r = rngf(seed);
  R(c, E, x, base - h, w, h, col, 5);
  poly(c, E, [[x - 12, base - h + 2], [x + w + 12, base - h + 2], [x + w - 16, base - h - 50], [x + 16, base - h - 50]], roof);
  if (r() < 0.35) { c.strokeStyle = E.ol('#888'); c.lineWidth = 2.5; c.beginPath(); const ax = x + w * 0.7; c.moveTo(ax, base - h - 50); c.lineTo(ax, base - h - 92); c.moveTo(ax - 14, base - h - 84); c.lineTo(ax + 14, base - h - 84); c.moveTo(ax - 10, base - h - 74); c.lineTo(ax + 10, base - h - 74); c.stroke(); } else if (r() < 0.4) { ellp(c, E, x + w * 0.25, base - h - 60, 16, 11, '#E8E8EC'); }
  const n = Math.max(1, Math.floor(w / 95)); const sh = ['#3C78C2', '#F5F0E6', '#E9473B', '#F2C230'][Math.floor(r() * 4)];
  for (let i = 0; i < n; i++) { const wx = x + 16 + i * ((w - 32) / n) + ((w - 32) / n - 44) / 2, wy = base - h + 30;
    const lit = E.pal.night > 0.5 && r() < 0.65;
    R(c, E, wx - 9, wy, 9, 54, sh, 2); R(c, E, wx + 44, wy, 9, 54, sh, 2);
    R(c, E, wx, wy, 44, 54, lit ? '#FFD36E' : E.pal.glass, 3, false);
    if (lit) { c.save(); c.fillStyle = '#FFD36E'; c.fillRect(wx, wy, 44, 54); c.restore(); glow(c, wx + 22, wy + 28, 70, '#FFC864', 0.5); }
    c.strokeStyle = E.ol('#FFFFFF'); c.lineWidth = 2; c.beginPath(); c.moveTo(wx + 22, wy); c.lineTo(wx + 22, wy + 54); c.stroke(); }
  R(c, E, x + w / 2 - 20, base - 80, 40, 80, mixc(col, '#6b3a22', 0.55), 4);
  c.fillStyle = E.T('#F2C230'); c.beginPath(); c.arc(x + w / 2 + 11, base - 40, 3, 0, 7); c.fill();
  if (r() < 0.6) { R(c, E, x + 14, base - h + 86, w - 28, 12, '#C65D3B', 3); for (let i = 0; i < 6; i++) { c.fillStyle = E.T(['#FF6B6B', '#FFB4A2', '#B23A48'][i % 3]); c.beginPath(); c.arc(x + 26 + i * ((w - 52) / 5), base - h + 82, 7, 0, 7); c.fill(); } }
}
function lamp(c, E, x, base, h) {
  R(c, E, x - 4, base - h, 8, h, '#4A4A5C', 3); R(c, E, x - 4, base - h, 34, 7, '#4A4A5C', 3); R(c, E, x + 20, base - h + 4, 24, 12, '#6A6A80', 5);
  const L = E.pal.lamp; if (L > 0.01) { c.save(); c.fillStyle = '#FFE9A0'; c.beginPath(); c.arc(x + 32, base - h + 18, 9, 0, 7); c.fill(); c.restore(); glow(c, x + 32, base - h + 18, 190, '#FFD66E', 0.85 * L * (0.94 + 0.06 * Math.sin(E.t * 13 + x)));
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.22 * L; c.fillStyle = '#FFD66E'; c.beginPath(); c.ellipse(x + 32, base + 22, 140, 20, 0, 0, 7); c.fill(); c.restore(); }
}
function tree(c, E, x, base, s) {
  R(c, E, x - 9 * s, base - 130 * s, 18 * s, 130 * s, '#7A4A2E', 4);
  const cols = ['#E8A33A', '#D9702E', '#B5452F']; const r = rngf(Math.floor(x));
  for (let i = 0; i < 6; i++) ellp(c, E, x + (r() - 0.5) * 120 * s + Math.sin(E.t * 1.5 + i + x) * 3.5, base - 150 * s - r() * 70 * s + Math.cos(E.t * 1.2 + i) * 1.5, 52 * s, 44 * s, cols[i % 3]);
}
function bunting(c, E, x0, x1, y, sag, seed) {
  const cols = ['#E9473B', '#F2C230', '#3C78C2', '#FF8FB0', '#FFFFFF']; const n = Math.floor((x1 - x0) / 40);
  c.strokeStyle = E.ol('#888'); c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, px = x0 + (x1 - x0) * u, py = y + Math.sin(u * Math.PI) * sag; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, px = x0 + (x1 - x0) * u, py = y + Math.sin(u * Math.PI) * sag; const sw = Math.sin(E.t * 2.2 + i * 0.7) * 2.2; poly(c, E, [[px - 14, py + sw], [px + 14, py - sw], [px + sw * 0.6, py + 30]], cols[(i + seed) % 5]); if (E.pal.lamp > 0.2) glow(c, px, py + 8, 38, '#FFD66E', 0.5 * E.pal.lamp); }
}
function stripes(c, E, x, y, w, h, c1, c2, n) { for (let i = 0; i < n; i++) poly(c, E, [[x + i * w / n, y], [x + (i + 1) * w / n, y], [x + (i + 1) * w / n + 6, y + h], [x + i * w / n + 6, y + h]], i % 2 ? c2 : c1, true); c.strokeStyle = E.ol(c1); c.lineWidth = 2.4; c.strokeRect(x, y, w + 6, h); }
function ground(c, E, sidewalkCol, streetCol, x0, x1) {
  R(c, E, x0, 696, x1 - x0, 46, sidewalkCol, 0); R(c, E, x0, 740, x1 - x0, 520, streetCol, 0, true);
  c.fillStyle = E.T(mixc(sidewalkCol, '#000', 0.25)); c.fillRect(x0, 738, x1 - x0, 5);
  c.fillStyle = E.T('#EEE7D2'); for (let x = x0; x < x1; x += 160) c.fillRect(x, 930, 90, 10);
  c.strokeStyle = E.ol(sidewalkCol); c.lineWidth = 1.6; for (let x = x0; x < x1; x += 90) { c.beginPath(); c.moveTo(x, 698); c.lineTo(x - 8, 738); c.stroke(); }
}
function cobbles(c, E, x0, x1) {
  R(c, E, x0, 696, x1 - x0, 600, '#B79F88', 0, true);
  const r = rngf(5); c.lineWidth = 1.8; c.strokeStyle = E.T('#8C7560');
  for (let y = 700; y < 1100; y += 34) for (let x = x0 - ((y / 34) % 2) * 30; x < x1; x += 60) { c.fillStyle = E.T(mixc('#C9B49C', '#8C7560', r() * 0.35)); c.beginPath(); c.roundRect(x + 2, y + 2, 56, 30, 8); c.fill(); c.stroke(); }
}
function pave(c, E, x0, x1) { // piso de praça à noite
  R(c, E, x0, 696, x1 - x0, 600, '#4D4C85', 0, true);
  c.strokeStyle = E.T('#33336A'); c.lineWidth = 2; for (let y = 700; y < 1200; y += 46) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); } for (let x = x0; x < x1; x += 80) { c.beginPath(); c.moveTo(x, 700); c.lineTo(x - 60, 1200); c.stroke(); }
}

/* ---------- props ---------- */
function bus(c, E, p, drawDriver) {
  const sc = p.sc || 1.15; c.save(); c.translate(p.x, p.y); c.scale(sc, sc);
  const body = '#3A6EA5';
  R(c, E, -190, -185, 380, 150, body, 22); R(c, E, -190, -78, 380, 36, '#F4E6C8', 0); R(c, E, -190, -42, 380, 14, '#E8A33A', 0);
  R(c, E, 110, -212, 64, 24, '#F4E6C8', 6); txt(c, 'CENTRO', 142, -200, 14, E.T('#2a160e'), null);
  for (let i = 0; i < 5; i++) R(c, E, -172 + i * 58, -158, 48, 56, E.pal.glass, 6);
  // janela do motorista
  c.save(); c.beginPath(); c.roundRect(98, -166, 76, 74, 10); c.clip(); c.fillStyle = E.T('#3a2a44'); c.fillRect(90, -170, 100, 90);
  if (drawDriver) drawDriver(c);
  c.restore(); c.beginPath(); c.roundRect(98, -166, 76, 74, 10); c.strokeStyle = E.ol(body); c.lineWidth = 3; c.stroke();
  c.save(); c.beginPath(); c.roundRect(98, -166, 76, 74, 10); c.clip(); c.translate(-(p.open || 0) * 80, 0); c.globalAlpha = 0.22; c.fillStyle = '#BFE6FF'; c.fillRect(98, -166, 76, 74); c.globalAlpha = 0.38; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(104, -164); c.lineTo(126, -164); c.lineTo(104, -108); c.closePath(); c.fill(); c.restore();
  for (const wx of [-110, 92]) { c.beginPath(); c.arc(wx, -30, 31, 0, 7); c.fillStyle = E.T('#26262E'); c.fill(); c.lineWidth = 3; c.strokeStyle = E.ol('#26262E'); c.stroke(); c.beginPath(); c.arc(wx, -30, 14, 0, 7); c.fillStyle = E.T('#C9CCD6'); c.fill(); }
  c.fillStyle = E.T('#FFE08A'); c.beginPath(); c.arc(186, -62, 8, 0, 7); c.fill(); if (E.pal.lamp > 0.1) glow(c, 200, -60, 120, '#FFE9A0', 0.8 * E.pal.lamp);
  c.restore();
}


const hsh = RIG.hash;
function birds(c, E, refX, a) {
  c.save(); c.strokeStyle = E.T('#3a2a4a'); c.lineWidth = 3; c.lineCap = 'round'; c.globalAlpha = clamp(a * 1.4, 0, 1);
  for (let k = 0; k < 7; k++) { const x = refX - 1000 + ((E.t * (50 + k * 4) + k * 170) % 2600), y = 70 + (k % 4) * 34 + Math.sin(E.t * 1.3 + k) * 16 - (k > 4 ? 20 : 0), fl = Math.sin(E.t * 9 + k * 1.7) * 0.75, s = 0.8 + (k % 3) * 0.2;
    c.beginPath(); c.moveTo(x - 24 * s, y - 14 * s * fl); c.quadraticCurveTo(x - 10 * s, y - 6 * s * fl - 4, x, y); c.quadraticCurveTo(x + 10 * s, y - 6 * s * fl - 4, x + 24 * s, y - 14 * s * fl); c.stroke(); }
  c.restore();
}
const EX_RUA = [{ k: 'ex1', x0: 200, dir: 1, sp: 34 }, { k: 'ex2', x0: 1400, dir: -1, sp: 28 }, { k: 'ex3', x0: 2500, dir: -1, sp: 40 }, { k: 'ex4', x0: 900, dir: 1, sp: 24 }];
const EX_FEIRA = [{ k: 'ex1', x0: 600, dir: 1, sp: 20 }, { k: 'ex2', x0: 1300, dir: -1, sp: 16 }, { k: 'ex3', x0: 1850, dir: 1, sp: 22 }, { k: 'ex4', x0: 2500, dir: -1, sp: 18 }, { k: 'ex1', x0: 3000, dir: -1, sp: 24 }];
const EX_PRACA = [{ k: 'ex2', x0: 400, dir: 1, sp: 18 }, { k: 'ex4', x0: 1900, dir: -1, sp: 14 }];
function extras(c, E, list) {
  for (const e of list) { const span = 4200, x = (((e.x0 + e.dir * e.sp * E.t) % span) + span) % span - 700;
    c.save(); c.translate(x, 712); c.scale(e.dir * 0.42, 0.42);
    RIG.draw(c, RIG.CAST[e.k], { view: 'side', t: E.t, ph: e.x0 * 0.01, walk: E.t * (e.sp / 34) * 7.5, ex: RIG.EXPR.neutral, lod: 1, shadow: false, tint: { col: E.pal.tint, amt: clamp(E.pal.ta * 0.9 + 0.1, 0, 0.6) } }); c.restore(); }
}
function cars(c, E) {
  const cols = ['#E9473B', '#F2C230', '#3C78C2'];
  for (let k = 0; k < 3; k++) { const dir = k % 2 ? -1 : 1, span = 4800, x = (((k * 1600 + dir * 190 * E.t) % span) + span) % span - 1000, y = 788 + (k % 2) * 14;
    c.save(); c.translate(x, y); c.scale(dir * 0.95, 0.95); R(c, E, -70, -52, 140, 32, cols[k], 12); R(c, E, -38, -78, 76, 30, cols[k], 12); R(c, E, -32, -73, 30, 20, E.pal.glass, 5); R(c, E, 2, -73, 30, 20, E.pal.glass, 5);
    for (const wx of [-42, 42]) { c.beginPath(); c.arc(wx, -18, 15, 0, 7); c.fillStyle = E.T('#26262E'); c.fill(); c.lineWidth = 2; c.strokeStyle = E.ol('#26262E'); c.stroke(); c.beginPath(); c.arc(wx, -18, 6, 0, 7); c.fillStyle = E.T('#C9CCD6'); c.fill(); }
    if (E.pal.lamp > 0.1) glow(c, 70, -36, 90, '#FFE9A0', 0.8 * E.pal.lamp); c.restore(); }
}
function cat(c, E, x, y, s, seed) {
  c.save(); c.translate(x, y); c.scale(s, s); const t = E.t, col = '#E8A33A';
  c.strokeStyle = E.ol(col); c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-18, -10); c.quadraticCurveTo(-46, -8 + Math.sin(t * 1.6 + seed) * 12, -44 + Math.sin(t * 1.6 + seed) * 8, -44 + Math.sin(t * 1.6 + seed + 1) * 6); c.stroke(); c.strokeStyle = E.T(col); c.lineWidth = 3.4; c.stroke();
  ellp(c, E, 0, -14, 24, 17, col); ellp(c, E, 20, -36, 14, 13, col);
  for (const sx of [12, 26]) { poly(c, E, [[sx - 5, -45], [sx, -60 + Math.sin(t * 5 + seed) * (sx > 20 ? 1.5 : 0)], [sx + 6, -45]], col); }
  const bl = ((t + seed * 1.3) % 4.1) < 0.12; c.strokeStyle = E.ol(col); c.lineWidth = 2.2; for (const ex of [15, 25]) { if (bl) { c.beginPath(); c.moveTo(ex - 3, -37); c.lineTo(ex + 3, -37); c.stroke(); } else { c.fillStyle = '#2a160e'; c.beginPath(); c.ellipse(ex, -37, 2.2, 3.4, 0, 0, 7); c.fill(); } }
  c.strokeStyle = E.ol(col); c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-8 + i * 9, -28); c.lineTo(-8 + i * 9, -18); c.stroke(); }
  c.restore();
}
function steam(c, E, x, y) { for (let i = 0; i < 4; i++) { const a = ((E.t * 0.55 + i / 4) % 1); c.save(); c.globalAlpha = 0.32 * (1 - a); c.fillStyle = E.T('#FFFFFF'); c.beginPath(); c.arc(x + Math.sin(E.t * 2 + i) * 8 + i * 12, y - a * 80, 8 + a * 18, 0, 7); c.fill(); c.restore(); } }
function laundry(c, E, x0, x1, y) {
  R(c, E, x0 - 4, y, 8, 712 - y, '#8B5A3A', 2); R(c, E, x1 - 4, y, 8, 712 - y, '#8B5A3A', 2);
  c.strokeStyle = E.ol('#888'); c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y + 6); c.quadraticCurveTo((x0 + x1) / 2, y + 40, x1, y + 6); c.stroke();
  [['#E9473B', 46, 64], ['#3C78C2', 38, 50], ['#F2C230', 50, 60], ['#FF8FB0', 34, 46], ['#FFFFFF', 44, 56]].forEach(([col, w, h], i, a) => { const u = (i + 0.6) / (a.length + 0.2), px = x0 + (x1 - x0) * u, py = y + 6 + Math.sin(u * Math.PI) * 17;
    c.save(); c.translate(px, py); c.rotate(Math.sin(E.t * 1.7 + i * 1.3) * 0.1); R(c, E, -w / 2, 0, w, h, col, 5); c.restore(); });
}
function wires(c, E, x0, x1, y) {
  for (const dy of [0, 22]) { c.strokeStyle = E.ol('#555'); c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y + dy); c.quadraticCurveTo((x0 + x1) / 2, y + dy + 46, x1, y + dy); c.stroke(); }
  [0.3, 0.46, 0.7].forEach((u, i) => { const px = x0 + (x1 - x0) * u, py = y + 92 * u * (1 - u) - 6, hb = Math.sin(E.t * 3 + i * 2) * 2; c.save(); c.translate(px, py); ellp(c, E, 0, 0, 10, 8, '#3a2a4a'); ellp(c, E, 8, -8 + hb, 6, 6, '#3a2a4a'); poly(c, E, [[-8, 2], [-22, 8], [-8, 6]], '#3a2a4a'); c.restore(); });
}
function particles(c, E, W, H, cfg) {
  for (let i = 0; i < cfg.n; i++) { const h1 = hsh(i * 3.1 + (cfg.seed || 0)), h2 = hsh(i * 5.7 + 2), h3 = hsh(i * 7.9 + 4);
    const x = ((((h1 * (W + 200)) + Math.sin(E.t * 1.2 + i) * 26 - E.cam.x * cfg.par) % (W + 200)) + (W + 200)) % (W + 200) - 100, y = ((h2 * (H + 200)) + E.t * cfg.speed * (0.6 + h3 * 0.8)) % (H + 200) - 100;
    c.save(); c.translate(x, y); c.rotate(E.t * (1 + h3 * 3) + i); c.globalAlpha = 0.92; c.fillStyle = cfg.cols[i % cfg.cols.length]; c.beginPath(); c.ellipse(0, 0, cfg.size * (0.6 + h3 * 0.8), cfg.size * (0.3 + h3 * 0.3), 0, 0, 7); c.fill(); c.restore(); }
}
function fireflies(c, E, W, H) {
  const a = E.pal.night; if (a < 0.05) return;
  for (let i = 0; i < 24; i++) { const h1 = hsh(i * 2.3), h2 = hsh(i * 4.1 + 1), h3 = hsh(i * 6.7 + 2);
    const x = (((h1 * W + Math.sin(E.t * 0.4 + i * 2) * 40 - E.cam.x * 0.25 * (0.5 + h3)) % W) + W) % W, y = H * 0.35 + h2 * H * 0.5 + Math.cos(E.t * 0.5 + i) * 30, f = 0.5 + 0.5 * Math.sin(E.t * 2.4 + i * 5);
    glow(c, x, y, 16 + h3 * 8, '#FFE98A', a * f * 0.95); glow(c, x, y, 4, '#FFFFFF', a * f); }
}

/* ---------- cenários ---------- */
const S = {};
S.rua = { refX: 900,
  layers: [
    { p: 0, fn: (c, E) => { skyLayer(c, E, 900); } },
    { p: 0.08, fn: (c, E) => raysLayer(c, E, 900) },
    { p: 0.15, fn: (c, E) => cloudsLayer(c, E, 900) },
    { p: 0.3, fn: (c, E) => skyline(c, E, -900, 3800, 700, 3, ['#B9C8EA', '#E4CFC0', '#D2C2E6', '#EFCFC8']) },
    { p: 0.6, fn: (c, E) => { const r = rngf(21); let x = -600; let i = 0; while (x < 3600) { const w = 150 + r() * 90; house(c, E, x, 712, w, 130 + r() * 70, ['#F4A6A0', '#F6D27A', '#9CC8F0', '#F2B880', '#C9A6E4', '#F7E1C3'][i % 6], ['#C65D3B', '#B5452F', '#D9702E'][i % 3], 100 + i); x += w + 14 + r() * 14; i++; } extras(c, E, EX_RUA); } },
    { p: 1, fn: (c, E) => { ground(c, E, '#D8CFC4', '#6D6E79', -1400, 4200); tree(c, E, 620, 712, 1); tree(c, E, 1760, 712, 1.1); lamp(c, E, 300, 712, 250); lamp(c, E, 1500, 712, 250); lamp(c, E, 2300, 712, 250);
        // ponto de ônibus
        R(c, E, 1090, 520, 8, 192, '#C9CCD6', 3); R(c, E, 1050, 480, 88, 46, '#3A6EA5', 6); txt(c, 'ÔNIBUS', 1094, 503, 15, E.T('#FFFFFF'), null);
        R(c, E, 840, 672, 120, 14, '#8B5A3A', 4); R(c, E, 850, 686, 10, 28, '#4A4A5C', 2); R(c, E, 940, 686, 10, 28, '#4A4A5C', 2); R(c, E, 840, 630, 120, 40, '#A56B45', 4); cars(c, E); cat(c, E, 905, 628, 0.9, 1); wires(c, E, 100, 1000, 300); laundry(c, E, 1560, 2060, 380); } },
  ],
  front: [],
  fg: (c, E, W, H) => { const lf = (x, y, a, s, col) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 90 * s, 28 * s, 0, 0, 7); c.fillStyle = col; c.fill(); c.restore(); };
    const o = -E.cam.x * 0.08; lf(30 + o, 40, 0.5, 1.3, '#D9702E'); lf(110 + o, 20, 0.2, 1.1, '#E8A33A'); lf(60 + o, 110, 0.9, 1.0, '#B5452F'); lf(W - 20, 30, 2.6, 1.2, '#E8A33A'); lf(W - 100, 60, 2.9, 1, '#D9702E'); particles(c, E, W, H, { cols: ['#D9702E', '#E8A33A', '#B5452F'], n: 8, size: 15, speed: 70, par: 0.9, seed: 1 }); },
  fg2: (c, E, W, H) => particles(c, E, W, H, { cols: ['#D9702E', '#E8A33A', '#B5452F', '#F2C230'], n: 20, size: 6, speed: 38, par: 0.25, seed: 5 }) };

S.feira = { refX: 1000,
  layers: [
    { p: 0, fn: (c, E) => skyLayer(c, E, 1000) },
    { p: 0.15, fn: (c, E) => cloudsLayer(c, E, 1000) },
    { p: 0.3, fn: (c, E) => skyline(c, E, -900, 3800, 700, 8, ['#C9B6D8', '#E8C9B8', '#BFC6E8', '#F0D2C4']) },
    { p: 0.6, fn: (c, E) => { const r = rngf(33); let x = -600, i = 0; while (x < 3600) { const w = 160 + r() * 80; house(c, E, x, 712, w, 120 + r() * 60, ['#F2B880', '#F6D27A', '#F4A6A0', '#C9A6E4', '#9CC8F0'][i % 5], ['#B5452F', '#C65D3B'][i % 2], 300 + i); x += w + 10; i++; } extras(c, E, EX_FEIRA); } },
    { p: 1, fn: (c, E) => { cobbles(c, E, -1400, 4200);
        const stall = (x, w, c1, c2, sign) => { R(c, E, x, 380, 8, 340, '#8B5A3A', 2); R(c, E, x + w, 380, 8, 340, '#8B5A3A', 2); stripes(c, E, x - 10, 330, w + 28, 54, c1, c2, 8); R(c, E, x + 8, 470, w - 8, 80, '#F0D9B0', 4); if (sign) txt(c, sign, x + w / 2 + 4, 510, 24, E.T('#B5452F'), null); };
        stall(1000, 250, '#E9473B', '#FFFFFF', 'SANDUÍCHE'); stall(1560, 220, '#F2C230', '#3C78C2', 'FRUTAS'); stall(200, 230, '#3C78C2', '#FFFFFF', 'CALDO'); stall(2150, 230, '#E9473B', '#F2C230', 'DOCES');
        bunting(c, E, 80, 2600, 300, 36, 0);
        R(c, E, 1560, 636, 232, 100, '#3C78C2', 4); R(c, E, 1556, 626, 240, 18, '#F0D9B0', 5);
        for (let i = 0; i < 5; i++) ellp(c, E, 1585 + i * 40, 614, 17, 15, ['#E9473B', '#F2C230', '#E8742E'][i % 3]);
        R(c, E, 200, 636, 232, 100, '#E9473B', 4); R(c, E, 196, 626, 240, 18, '#F0D9B0', 5); R(c, E, 2150, 636, 232, 100, '#F2C230', 4); R(c, E, 2146, 626, 240, 18, '#F0D9B0', 5); cat(c, E, 1650, 618, 0.8, 3); steam(c, E, 1100, 604); } },
  ],
  front: [ { fn: (c, E) => { R(c, E, 996, 636, 262, 100, '#B5452F', 4); R(c, E, 990, 626, 274, 20, '#F0D9B0', 5);
        for (let i = 0; i < 4; i++) { ellp(c, E, 1040 + i * 52, 618, 24, 11, '#E8A33A'); ellp(c, E, 1040 + i * 52, 612, 20, 6, '#F6D27A', true); } } } ],
  fg: (c, E, W, H) => { const o = -E.cam.x * 0.5; const cols = ['#E9473B', '#F2C230', '#3C78C2', '#FF8FB0', '#FFFFFF'];
    c.strokeStyle = '#888'; c.lineWidth = 3; c.beginPath(); c.moveTo(-40, 10); c.quadraticCurveTo(W / 2, 90, W + 40, 10); c.stroke();
    for (let i = -2; i < 16; i++) { const x = ((i * 70 + o) % 1100 + 1100) % 1100 - 70; const u = x / W; const y = 10 + Math.sin(Math.min(1, Math.max(0, u)) * Math.PI) * 38; c.beginPath(); c.moveTo(x - 24, y); c.lineTo(x + 24, y); c.lineTo(x, y + 60); c.closePath(); c.fillStyle = cols[((i % 5) + 5) % 5]; c.fill(); }
    c.fillStyle = '#7A4A2E'; c.fillRect(((o * 1.3) % 900 + 900) % 900 - 100, H - 130, 120, 160); } };

S.praca = { refX: 800,
  layers: [
    { p: 0, fn: (c, E) => skyLayer(c, E, 800) },
    { p: 0.3, fn: (c, E) => skyline(c, E, -900, 3400, 700, 12, ['#2A2F6B', '#352A6B', '#2B3A78']) },
    { p: 0.6, fn: (c, E) => { const r = rngf(44); let x = -600, i = 0; while (x < 3400) { const w = 150 + r() * 80; house(c, E, x, 712, w, 110 + r() * 60, ['#5A5FA8', '#7A5FA8', '#4F78B5'][i % 3], '#3A2F6B', 500 + i); x += w + 14; i++; } extras(c, E, EX_PRACA); } },
    { p: 1, fn: (c, E) => { pave(c, E, -1400, 4200); tree(c, E, 450, 712, 1.1); tree(c, E, 1900, 712, 1);
        lamp(c, E, 300, 712, 260); lamp(c, E, 1300, 712, 260); lamp(c, E, 1800, 712, 260); lamp(c, E, 2400, 712, 260);
        R(c, E, 1500, 668, 150, 14, '#6B4A7A', 4); R(c, E, 1510, 682, 10, 30, '#33336A', 2); R(c, E, 1630, 682, 10, 30, '#33336A', 2); R(c, E, 1500, 625, 150, 40, '#7A5A8A', 4);
        // guichê (fundo)
        R(c, E, 880, 400, 240, 320, '#3F4C8A', 6); R(c, E, 870, 384, 260, 26, '#27376B', 6); txt(c, 'GUICHÊ', 1000, 397, 17, E.T('#FFE08A'), null);
        const g = c.createLinearGradient(0, 430, 0, 650); g.addColorStop(0, '#FFE2A4'); g.addColorStop(1, '#FFC46B'); c.fillStyle = g; c.fillRect(900, 430, 200, 220);
        glow(c, 1000, 540, 260, '#FFD27A', 0.5 + 0.1 * Math.sin(E.t * 3)); } },
  ],
  front: [ { fn: (c, E) => { R(c, E, 886, 600, 228, 56, '#5A6BB5', 4); R(c, E, 1010, 548, 72, 56, '#1E2238', 5); c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.5; c.fillStyle = '#7FD0FF'; c.fillRect(1084, 556, 22, 40); c.restore();
        c.strokeStyle = E.ol('#3F4C8A'); c.lineWidth = 6; c.strokeRect(900, 430, 200, 224); glow(c, 1060, 580, 150, '#8FD6FF', 0.35); } } ],
  fg: (c, E, W, H) => { const x = ((300 - E.cam.x * 1.7) % 1000 + 1000) % 1000 - 100; c.fillStyle = '#26264F'; c.fillRect(x, -10, 46, H + 20); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x + 20, 120, 0, x + 20, 120, 220); g.addColorStop(0, 'rgba(255,214,110,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - 200, -100, 440, 440); c.restore(); } };

S.estrada = { refX: 1000,
  layers: [
    { p: 0, fn: (c, E) => skyLayer(c, E, 1000) },
    { p: 0.3, fn: (c, E) => { skyline(c, E, -900, 3000, 700, 15, ['#262C66', '#31285F', '#2A3A75']);
        // a luzinha lá longe: casinha acesa
        const x = 1350, b = 700, bl = 0.75 + 0.25 * Math.sin(E.t * 3); R(c, E, x, b - 50, 64, 50, '#6B5FA8', 3); poly(c, E, [[x - 6, b - 50], [x + 70, b - 50], [x + 54, b - 78], [x + 10, b - 78]], '#3A2F6B'); c.fillStyle = '#FFE08A'; c.fillRect(x + 22, b - 36, 20, 22); glow(c, x + 32, b - 28, 120, '#FFD66E', 0.95 * bl); glow(c, x + 32, b - 28, 40, '#FFFFFF', 0.8 * bl); } },
    { p: 0.6, fn: (c, E) => { const r = rngf(55); let x = -600, i = 0; while (x < 3400) { const w = 150 + r() * 80; house(c, E, x, 712, w, 110 + r() * 60, ['#5A5FA8', '#7A5FA8', '#4F78B5'][i % 3], '#3A2F6B', 700 + i); x += w + 16; i++; } } },
    { p: 1, fn: (c, E) => { ground(c, E, '#55558F', '#2D2D5A', -1400, 4600); for (let x = 200; x < 3400; x += 520) lamp(c, E, x, 712, 250); tree(c, E, 780, 712, 1); tree(c, E, 2050, 712, 1.05); } },
  ],
  front: [],
  fg: (c, E, W, H) => { for (let k = 0; k < 2; k++) { const x = (((k * 520) - E.cam.x * 1.8) % 1040 + 1040) % 1040 - 80; c.fillStyle = '#1F1F4A'; c.fillRect(x, -10, 38, H + 20); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x + 20, 140, 0, x + 20, 140, 240); g.addColorStop(0, 'rgba(255,214,110,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - 220, -100, 480, 480); c.restore(); } } };

S.casa = { refX: 1100,
  layers: [
    { p: 0, fn: (c, E) => skyLayer(c, E, 1100) },
    { p: 0.3, fn: (c, E) => skyline(c, E, -900, 3400, 700, 19, ['#262C66', '#31285F', '#2A3A75']) },
    { p: 0.6, fn: (c, E) => { const r = rngf(66); let x = -600, i = 0; while (x < 3400) { const w = 150 + r() * 80; if (x > 900 && x < 1900) { x += 200; continue; } house(c, E, x, 712, w, 110 + r() * 60, ['#5A5FA8', '#7A5FA8', '#4F78B5'][i % 3], '#3A2F6B', 900 + i); x += w + 16; i++; } } },
    { p: 1, fn: (c, E) => { ground(c, E, '#55558F', '#2D2D5A', -1400, 4600); lamp(c, E, 700, 712, 250); lamp(c, E, 2050, 712, 250);
        const luz = E.extra.luz == null ? 0 : E.extra.luz;
        // fachada
        R(c, E, 1180, 340, 520, 372, '#E8B7A0', 8); poly(c, E, [[1150, 342], [1730, 342], [1670, 250], [1210, 250]], '#B5452F');
        R(c, E, 1500, 440, 130, 120, luz > 0.5 ? '#FFD36E' : '#5A5FA8', 6); if (luz > 0.5) { c.fillStyle = '#FFD36E'; c.fillRect(1500, 440, 130, 120); glow(c, 1565, 500, 260, '#FFC864', 0.9); }
        c.strokeStyle = E.ol('#E8B7A0'); c.lineWidth = 4; c.beginPath(); c.moveTo(1565, 440); c.lineTo(1565, 560); c.moveTo(1500, 500); c.lineTo(1630, 500); c.stroke();
        R(c, E, 1490, 430, 150, 12, '#F7E8D8', 3); R(c, E, 1490, 560, 150, 14, '#B5452F', 3);
        // porta
        const dx = 1340, dw = 120, dy = 480, dh = 232, open = clamp(E.extra.porta || 0, 0, 1);
        R(c, E, dx - 10, dy - 10, dw + 20, dh + 10, '#F7E8D8', 4);
        const gi = c.createLinearGradient(0, dy, 0, dy + dh); gi.addColorStop(0, '#FFE6A8'); gi.addColorStop(1, '#FFC46B'); c.fillStyle = gi; c.fillRect(dx, dy, dw, dh);
        if (open > 0.02) { glow(c, dx + dw / 2, dy + dh * 0.6, 300, '#FFD27A', 0.8 * open); c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.45 * open; c.fillStyle = '#FFD27A'; c.beginPath(); c.moveTo(dx, dy + dh); c.lineTo(dx + dw, dy + dh); c.lineTo(dx + dw + 180, dy + dh + 160); c.lineTo(dx - 120, dy + dh + 160); c.closePath(); c.fill(); c.restore(); }
        const pw = dw * (1 - open * 0.9); R(c, E, dx, dy, pw, dh, '#B5452F', 4); c.fillStyle = E.T('#F2C230'); c.beginPath(); c.arc(dx + pw - 14, dy + 120, 6, 0, 7); c.fill();
        // bilhete
        if (open < 0.3) { c.save(); c.translate(dx + 36, dy + 70); c.rotate(-0.05); R(c, E, 0, 0, 68, 56, '#FFF6C8', 2); c.fillStyle = '#FFE9A0'; c.fillRect(24, -6, 20, 12); txt(c, 'Já volto.', 34, 26, 12, '#27376B', null, 'center', '700'); txt(c, '— Polo', 34, 44, 9, '#27376B', null, 'center', '600'); c.restore(); }
        R(c, E, dx - 30, 712, dw + 60, 10, '#C9A6E4', 2); R(c, E, dx + 20, 722, 80, 8, '#E8A33A', 2);
        ellp(c, E, 1250, 690, 20, 22, '#B5452F'); ellp(c, E, 1250, 664, 22, 20, '#FF6B6B'); ellp(c, E, 1236, 654, 12, 12, '#FFB4A2'); } },
  ],
  front: [ { fn: (c, E) => { if ((E.extra.luz || 0) > 0.5) { R(c, E, 1490, 560, 150, 16, '#B5452F', 3); R(c, E, 1480, 574, 170, 6, '#8E2F23', 2, true); } } } ],
  fg: (c, E, W, H) => { const lf = (x, y, a, s, col) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 90 * s, 26 * s, 0, 0, 7); c.fillStyle = col; c.fill(); c.restore(); }; const o = -E.cam.x * 0.05; lf(20 + o, H - 20, -0.5, 1.3, '#7A3B5A'); lf(100 + o, H + 10, -0.2, 1.1, '#B5452F'); lf(W - 10, 40, 2.7, 1.2, '#7A3B5A'); } };

S.feira.fg2 = (c, E, W, H) => particles(c, E, W, H, { cols: ['#FF8FB0', '#F2C230', '#FFFFFF', '#E9473B'], n: 22, size: 5, speed: 30, par: 0.3, seed: 9 });
S.praca.fg2 = S.estrada.fg2 = S.casa.fg2 = (c, E, W, H) => fireflies(c, E, W, H);
G.CEN = { S, pal, bus, GY, glow, txt, R, ellp };
})(window);
