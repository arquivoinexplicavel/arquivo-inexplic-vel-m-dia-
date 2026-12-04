/* rig.js v2 — personagens 2D soltos: perfil, 3/4 e costas (sem vista frontal).
   Expressão contínua, piscar, olhar com sacadas, fala por sílabas, tecido com inércia, squash & stretch, pé que pisa.
   Origem = pés no chão, y negativo = pra cima. ~300 u de altura. */
(function (G) {
const OL = '#2a160e';
const hex = c => { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); };
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const fo = (c, fill, lw) => { c.fillStyle = fill; c.fill(); c.lineWidth = lw || 3.5; c.strokeStyle = OL; c.lineJoin = 'round'; c.stroke(); };
const ell = (c, x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2); };
function limb(c, pts, w, col, ow) { c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.strokeStyle = OL; c.lineWidth = w + (ow || 7); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
function seg(c, a, b, w, col) { c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }

/* ---------- elenco ---------- */
const CAST = {
  polo:     { skin: '#D9A06F', top: '#FFC928', pants: '#3F6FB5', shoe: '#F6F3EC', glove: '#1b1b1f', thumb: true, hood: true, pocket: true, note: true, brow: 10, R: 58 },
  motorista:{ skin: '#8E5B3B', top: '#F4F4F2', pants: '#33404F', shoe: '#2b2b2f', hat: 'cap', hatC: '#2F5FA8', mustache: '#2a160e', brow: 6, R: 56, badge: true, collar: '#2F5FA8', buttons: true },
  vendedor: { skin: '#B97B4E', top: '#E9473B', pants: '#4A3A33', shoe: '#2b2b2f', hat: 'chef', apron: '#FFFFFF', mustache: '#2a160e', brow: 7, R: 56, neck: '#F2C230' },
  senhora:  { skin: '#94603F', top: '#8E6BBF', pants: '#8E6BBF', dress: '#8E6BBF', dots: '#F6EDF9', shoe: '#C9A6E4', hat: 'bun', hairC: '#CFCAD3', glasses: true, brow: 4, browC: '#8a8590', R: 54, shawl: '#E9B7D6' },
  fiscal:   { skin: '#E2B38C', top: '#9CC4EA', pants: '#2C3A5A', shoe: '#2b2b2f', hat: 'hair', hairC: '#2a160e', glasses: true, vest: '#27376B', badge: true, brow: 6, R: 56, tie: '#C23B3B', lanyard: true, collar: '#FFFFFF' },
  // figurantes (LOD baixo)
  ex1: { skin: '#B07A52', top: '#E9473B', pants: '#3D4F7A', shoe: '#2b2b2f', hat: 'hair', hairC: '#2a160e', brow: 5, R: 54 },
  ex2: { skin: '#8E5B3B', top: '#3C78C2', pants: '#4A3A33', shoe: '#F6F3EC', hat: 'cap', hatC: '#F2C230', brow: 5, R: 54 },
  ex3: { skin: '#E2B38C', top: '#F2C230', pants: '#7A5FA8', shoe: '#2b2b2f', hat: 'bun', hairC: '#3a2a22', dress: '#F2C230', brow: 4, R: 52 },
  ex4: { skin: '#C48A5C', top: '#C9A6E4', pants: '#2C3A5A', shoe: '#2b2b2f', hat: 'hair', hairC: '#3a2a22', brow: 5, R: 54 },
};

/* ---------- expressões (contínuas) ---------- */
const EXPR = {
  neutral:  { eo: 1.0, pu: 1.0, br: 0, ba: 0, mo: 0, mc: 0.3, mw: 1, sm: 0, te: 0, bl: 0 },
  happy:    { eo: 0.85, pu: 1.05, br: 0.35, ba: -0.2, mo: 0.4, mc: 1, mw: 1.25, sm: 0, te: 1, bl: 0.7 },
  sad:      { eo: 0.85, pu: 1.15, br: 0.1, ba: -1, mo: 0, mc: -0.9, mw: 0.8, sm: 0, te: 0, bl: 0 },
  angry:    { eo: 0.8, pu: 0.8, br: -0.5, ba: 1, mo: 0.15, mc: -0.7, mw: 1, sm: 0, te: 1, bl: 0 },
  shock:    { eo: 1.4, pu: 0.5, br: 1, ba: -0.1, mo: 0.8, mc: 0, mw: 0.7, sm: 0, te: 0, bl: 0 },
  shout:    { eo: 1.1, pu: 0.75, br: 0.5, ba: 0.7, mo: 1, mc: -0.1, mw: 1.25, sm: 0, te: 1, bl: 0 },
  tired:    { eo: 0.45, pu: 1, br: -0.1, ba: -0.3, mo: 0, mc: -0.2, mw: 0.9, sm: 0, te: 0, bl: 0 },
  dead:     { eo: 0.55, pu: 1, br: 0.05, ba: 0.2, mo: 0, mc: 0, mw: 0.9, sm: 0, te: 0, bl: 0 },
  worry:    { eo: 1.1, pu: 1, br: 0.6, ba: -0.8, mo: 0.15, mc: -0.4, mw: 0.85, sm: 0, te: 0, bl: 0 },
  smirk:    { eo: 0.8, pu: 1, br: 0.2, ba: 0.4, mo: 0, mc: 0.7, mw: 1, sm: 1, te: 0, bl: 0 },
  confused: { eo: 1.15, pu: 0.9, br: 0.5, ba: -0.5, mo: 0.1, mc: -0.2, mw: 0.9, sm: 0.4, te: 0, bl: 0 },
  panic:    { eo: 1.3, pu: 0.6, br: 0.8, ba: -0.7, mo: 0.7, mc: -0.3, mw: 1, sm: 0, te: 1, bl: 0 },
  joy:      { eo: 0.7, pu: 1.1, br: 0.5, ba: -0.3, mo: 0.8, mc: 1, mw: 1.4, sm: 0, te: 1, bl: 0.8 },
};
function expr(a, b, u) { const A = EXPR[a] || EXPR.neutral, B = EXPR[b == null ? a : b] || A; const o = {}; for (const k in A) o[k] = A[k] + (B[k] - A[k]) * (u || 0); return o; }

/* ---------- poses ---------- */
function pose(name, t) {
  const s = Math.sin, o = {};
  switch (name) {
    case 'walk':  o.walk = t * 7.5; break;
    case 'run':   o.walk = t * 12.5; o.run = true; o.lean = 0.26; break;
    case 'idle':  o.armN = [0.09 + 0.04 * s(t * 1.7), 0.18 + 0.05 * s(t * 2.3)]; o.armF = [0.06 + 0.03 * s(t * 1.9 + 1), 0.12]; break;
    case 'talk':  o.talk = true; o.armN = [0.85 + 0.32 * s(t * 3.1) + 0.14 * s(t * 7.3), 1.0 + 0.3 * s(t * 3.1 + 1.2)]; o.armF = [0.15 + 0.08 * s(t * 2.2), 0.3]; break;
    case 'gest':  o.talk = true; o.armN = [1.2 + 0.55 * s(t * 8), 0.8 + 0.3 * s(t * 8 + 1)]; o.armF = [1.0 + 0.55 * s(t * 8 + 2.2), 0.8 + 0.3 * s(t * 8 + 3)]; break;
    case 'point': o.armN = [1.5, 0.08]; o.armF = [0.12, 0.1]; break;
    case 'pointUp': o.armN = [1.95 + 0.05 * s(t * 3), 0.05]; o.armF = [0.1, 0.1]; break;
    case 'pant':  o.lean = 0.5 + 0.05 * s(t * 14); o.tilt = 0.2; o.armN = [0.45 + 0.04 * s(t * 14), 0.1]; o.armF = [0.4, 0.1]; break;
    case 'sad':   o.lean = 0.14; o.tilt = 0.28; o.armN = [0.05, 0.1]; o.armF = [0.02, 0.1]; break;
    case 'shock': o.armN = [2.5, 0.25]; o.armF = [2.3, 0.3]; o.lean = -0.1; break;
    case 'shout': o.talk = true; o.armN = [2.3 + 0.2 * s(t * 10), 0.3]; o.armF = [2.1 + 0.2 * s(t * 10 + 1), 0.3]; o.lean = -0.05; break;
    case 'noway': o.armN = [1.9, 0.9 + 0.4 * s(t * 11)]; o.armF = [0.1, 0.1]; break;
    case 'wave':  o.armN = [2.3 + 0.1 * s(t * 4), 0.45 * s(t * 9)]; o.armF = [0.08, 0.1]; break;
    case 'sit':   o.sit = true; o.lean = 0.2; o.tilt = 0.18; o.armN = [0.9, 1.0]; o.armF = [0.7, 1.1]; break;
    case 'reach': o.armN = [1.75, 0.3]; o.armF = [0.1, 0.1]; break;
    case 'dead':  o.armN = [0.05 + 0.02 * s(t * 1.5), 0.06]; o.armF = [0.03, 0.05]; break;
    case 'type':  o.armN = [0.9, 1.1 + 0.18 * s(t * 18)]; o.armF = [0.9, 1.1 + 0.18 * s(t * 18 + 2)]; break;
    case 'shrug': o.armN = [0.9, 0.9]; o.armF = [0.9, 0.9]; o.tilt = 0.08; break;
    case 'think': o.armN = [1.5, 2.4]; o.armF = [0.2, 0.2]; o.tilt = -0.1; break;
    default: break;
  }
  return o;
}

/* ---------- desenho ---------- */
function draw(c, spec, st) {
  const view = st.view || 'side', t = st.t || 0, ph = st.ph || 0;
  const side = view === 'side', back = view === 'back', lod = st.lod || 0;
  const R = spec.R || 56, tint = st.tint, sgn = st.flip ? -1 : 1;
  const C = col => tint ? mix(col, tint.col, tint.amt) : col;
  const skin = C(spec.skin), skinD = C(mix(spec.skin, '#7a3d20', 0.35)), top = C(spec.top), topD = C(mix(spec.top, '#000000', 0.2)), topL = C(mix(spec.top, '#ffffff', 0.3));
  const jeans = C(spec.pants), jeansL = C(mix(spec.pants, '#ffffff', 0.25)), shoeC = C(spec.shoe || '#F6F3EC'), gloveC = C(spec.glove || spec.skin);
  const ex = st.ex || EXPR.neutral;
  const hsx = side ? 1 : (back ? 0.25 : 0.42);
  const walk = st.walk == null ? null : st.walk, run = !!st.run, sit = !!st.sit;
  const vxl = (st.vx || 0) * sgn; // velocidade "pra frente" local
  let lean = (st.lean || 0) + clamp(vxl * 0.00035, -0.12, 0.12);
  // reação (susto/recuo): impulso amortecido
  if (st.rt != null && st.rt > 0 && st.ramp) { lean += st.ramp * Math.exp(-6 * st.rt) * Math.cos(16 * st.rt); }
  const env = (() => { if (!st.talk) return 0; const syl = Math.pow(Math.abs(Math.sin((t * 4.4 + ph * 0.37) * Math.PI)), 0.8); const gate = clamp(Math.sin((t * 0.85 + ph * 0.21) * Math.PI * 2) * 2.4 + 0.9, 0, 1); return syl * gate; })();
  const idleSway = Math.sin(t * 0.9 + ph) * 2.2;
  const bob = walk != null ? -3 * Math.abs(Math.sin(walk)) * (run ? 1.8 : 1) : Math.sin(t * 2.2 + ph) * 1.2;
  const sqY = walk != null ? 1 + (run ? 0.045 : 0.022) * Math.cos(2 * walk) : 1 + 0.01 * Math.sin(t * 2.2 + ph);
  const hipY = -88;
  const hemLag = clamp(-vxl * 0.03, -12, 12) + (walk != null ? Math.sin(walk * 2) * 2 : Math.sin(t * 1.6 + ph) * 0.8);

  c.save();
  if (st.shadow !== false) { c.save(); c.fillStyle = 'rgba(30,15,40,0.28)'; ell(c, 0, 3, sit ? 70 : 46, 9); c.fill(); c.restore(); }
  c.scale(1 / Math.sqrt(sqY), sqY);

  /* ----- pernas ----- */
  const legPts = (lx, p) => {
    const L1 = 44, L2 = 36;
    if (sit) { const hip = [lx, -30]; const knee = [lx + 46 * hsx, -34]; return [hip, knee, [knee[0] + 4 * hsx, -9]]; }
    const hip = [lx, hipY + bob * 0.6];
    if (p == null) { const w = Math.sin(t * 0.9 + ph) * 0.02; return [hip, [hip[0] + L1 * w, hip[1] + L1], [hip[0] + L1 * w, hip[1] + L1 + L2]]; }
    const a = (run ? 0.95 : 0.62) * Math.sin(p);
    const bend = (run ? 1.25 : 0.9) * Math.max(0, Math.cos(p));
    const knee = [hip[0] + L1 * Math.sin(a) * hsx, hip[1] + L1 * Math.cos(a)];
    const b = a - bend;
    return [hip, knee, [knee[0] + L2 * Math.sin(b) * hsx, knee[1] + L2 * Math.cos(b)]];
  };
  const drawShoe = (f, p, dark) => {
    const col = dark ? mix(shoeC, '#000000', 0.12) : shoeC;
    c.save(); c.translate(f[0], f[1]);
    if (side && p != null && !sit) c.rotate(-0.38 * Math.sin(p) * (run ? 1.3 : 1));
    if (side) {
      rr(c, -12, -7, 42, 17, 8); fo(c, col, 3.2);
      c.fillStyle = C('#8f8a7e'); rr(c, -11, 5, 40, 5, 2.5); c.fill();                       // sola
      c.fillStyle = C(mix(shoeC, '#9bb6e8', 0.55)); rr(c, 14, -3, 15, 9, 4); c.fill();       // biqueira
      c.strokeStyle = OL; c.lineWidth = 1.6; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(3 + i * 4, -7); c.lineTo(6 + i * 4, -2); c.stroke(); } // cadarço
      if (!lod) { c.strokeStyle = C('#3F6FB5'); c.lineWidth = 2.4; c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(6, 4, 17, 1); c.stroke(); }
    } else if (back) { rr(c, -14, -8, 28, 17, 8); fo(c, col, 3.2); c.fillStyle = C('#8f8a7e'); rr(c, -13, 5, 26, 5, 2.5); c.fill(); }
    else { rr(c, -10, -7, 37, 17, 8); fo(c, col, 3.2); c.fillStyle = C('#8f8a7e'); rr(c, -9, 5, 35, 5, 2.5); c.fill(); c.fillStyle = C(mix(shoeC, '#9bb6e8', 0.55)); rr(c, 12, -3, 13, 8, 4); c.fill(); }
    c.restore();
  };
  const jeanLeg = (pts, w, dark) => {
    const col = dark ? mix(jeans, '#000000', 0.16) : jeans;
    limb(c, pts, w, col);
    if (spec.dress) return;
    const [h, k, f] = pts;
    const d = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
    const d2 = d(k, f);
    seg(c, [f[0] - d2[0] * 15, f[1] - d2[1] * 15], [f[0] - d2[0] * 5, f[1] - d2[1] * 5], w + 3, dark ? mix(jeansL, '#000', 0.15) : jeansL); // bainha
    if (!lod) {
      c.save(); c.strokeStyle = C(mix(spec.pants, '#ffffff', 0.35)); c.lineWidth = 1.4; c.setLineDash([4, 4]);
      const nx = -d2[1] * w * 0.3, ny = d2[0] * w * 0.3; c.beginPath(); c.moveTo(h[0] + nx, h[1] + ny); c.lineTo(k[0] + nx, k[1] + ny); c.lineTo(f[0] - d2[0] * 16 + nx, f[1] - d2[1] * 16 + ny); c.stroke(); c.setLineDash([]);
      c.strokeStyle = C(mix(spec.pants, '#000', 0.3)); c.lineWidth = 2; c.beginPath(); c.moveTo(k[0] - 7, k[1] - 3); c.quadraticCurveTo(k[0], k[1] + 2, k[0] + 7, k[1] - 3); c.stroke(); c.restore(); // vinco do joelho
    }
  };
  const lxN = side ? 2 : (back ? -17 : -15), lxF = side ? -2 : 17;
  const pN = walk, pF = walk == null ? null : walk + Math.PI;
  const lF = legPts(lxF, pF), lN = legPts(lxN, pN), legW = spec.dress ? 20 : 27;
  if (spec.dress) { limb(c, lF, legW, C('#6B4733')); drawShoe(lF[2], pF, true); limb(c, lN, legW, C('#6B4733')); drawShoe(lN[2], pN, false); }
  else { jeanLeg(lF, legW, true); drawShoe(lF[2], pF, true); jeanLeg(lN, legW, false); drawShoe(lN[2], pN, false); }

  /* ----- tronco ----- */
  c.save();
  if (sit) c.translate(0, 58);
  c.translate(idleSway * 0.5, bob);
  c.translate(0, hipY); c.rotate(lean); c.translate(0, -hipY);
  const breath = 1 + 0.012 * Math.sin(t * 2.2 + ph) + (st.inhale || 0) * 0.05;
  const tw = side ? 60 : (back ? 78 : 74);
  const shadeSide = sgn; // lado sombreado em coordenadas locais (luz vinda da esquerda da tela)
  const torsoPath = () => { rr(c, -tw / 2, -174, tw, 92, 26); };
  const dressed = !!spec.dress;

  if (dressed) { c.beginPath(); const w = side ? 28 : 40; c.moveTo(-w + 6, -100); c.lineTo(w - 6, -100); c.lineTo(w + 10 + hemLag * 0.3, -46); c.lineTo(-w - 10 + hemLag * 0.3, -46); c.closePath(); fo(c, C(spec.dress), 3.5);
    if (spec.dots && !lod) { c.save(); c.clip(); c.fillStyle = C(spec.dots); for (let y = -98; y < -46; y += 13) for (let x = -50 + ((y / 13) & 1) * 7; x < 50; x += 14) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); } c.restore(); } }

  // braço de trás
  const sh = side ? { n: [6, -160], f: [-4, -162] } : (back ? { n: [-36, -160], f: [36, -160] } : { n: [-33, -160], f: [33, -160] });
  const swing = (p) => [-(run ? 1.05 : 0.7) * Math.sin(p), 0.35 + (run ? 0.9 : 0) + 0.15 * Math.max(0, Math.cos(p))];
  const armN = st.armN || (walk != null ? swing(walk) : [0.08, 0.15]);
  const armF = st.armF || (walk != null ? swing(walk + Math.PI) : [0.05, 0.1]);
  const arm = (s0, ang, dark) => {
    const e = [s0[0] + 38 * Math.sin(ang[0]), s0[1] + 38 * Math.cos(ang[0])];
    const hnd = [e[0] + 34 * Math.sin(ang[0] + ang[1]), e[1] + 34 * Math.cos(ang[0] + ang[1])];
    limb(c, [s0, e, hnd], 19, dark ? topD : top);
    if (spec.hood) { const dx = hnd[0] - e[0], dy = hnd[1] - e[1], l = Math.hypot(dx, dy) || 1; seg(c, [hnd[0] - dx / l * 11, hnd[1] - dy / l * 11], [hnd[0] - dx / l * 3, hnd[1] - dy / l * 3], 21, dark ? mix(topD, '#000', .12) : topD); } // punho de ribana
    if (!lod && spec.hood) { c.strokeStyle = C(mix(spec.top, '#000', .28)); c.lineWidth = 1.8; c.beginPath(); c.moveTo(e[0] - 6, e[1] - 2); c.quadraticCurveTo(e[0], e[1] + 5, e[0] + 6, e[1] - 2); c.stroke(); } // dobra do cotovelo
    const gc = dark ? mix(gloveC, '#000000', 0.15) : gloveC;
    c.beginPath(); c.arc(hnd[0], hnd[1], 11.5, 0, 7); fo(c, gc, 3);
    if (spec.thumb) { const aa = ang[0] + ang[1]; c.beginPath(); c.arc(hnd[0] + 8 * Math.cos(aa), hnd[1] - 5 + 3 * Math.sin(aa), 5.5, 0, 7); fo(c, gc, 2.5); }
    else if (!lod) { c.strokeStyle = skinD; c.lineWidth = 1.6; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(hnd[0] + i * 4, hnd[1] + 3); c.lineTo(hnd[0] + i * 4, hnd[1] + 9); c.stroke(); } }
  };
  arm(sh.f, armF, true);

  const g = c.createLinearGradient(-tw / 2, 0, tw / 2, 0);
  const gl = shadeSide > 0 ? [topL, top, topD] : [topD, top, topL];
  g.addColorStop(0, gl[0]); g.addColorStop(0.5, gl[1]); g.addColorStop(1, gl[2]);
  torsoPath(); fo(c, g, 3.6);
  c.save(); torsoPath(); c.clip();
  // ombra lateral + brilho de ombro
  c.fillStyle = 'rgba(40,10,50,0.13)'; c.fillRect(shadeSide > 0 ? tw * 0.12 : -tw / 2, -176, tw * 0.4, 96);
  if (!lod) { c.globalAlpha = 0.22; c.fillStyle = '#fff'; ell(c, -shadeSide * tw * 0.22, -158, 10, 20); c.fill(); c.globalAlpha = 1; }
  if (spec.vest) { c.fillStyle = C(spec.vest); c.fillRect(-tw / 2, -176, tw, 96); if (!back) { c.fillStyle = C(spec.top); c.beginPath(); c.moveTo(-9, -176); c.lineTo(9, -176); c.lineTo(0, -140); c.closePath(); c.fill(); } }
  if (spec.apron && !back) { c.fillStyle = C(spec.apron); rr(c, -tw / 2 + 6, -150, tw - 12, 70, 12); c.fill(); c.strokeStyle = OL; c.lineWidth = 2.6; c.stroke(); if (!lod) { c.strokeStyle = C('#d6cdbf'); c.lineWidth = 1.8; rr(c, -12 * hsx * 1.2, -132, 24 * Math.max(hsx, .6) + 8, 20, 4); c.stroke(); } }
  if (spec.dots && !dressed && !lod) { c.fillStyle = C(spec.dots); for (let y = -170; y < -84; y += 14) for (let x = -40; x < 40; x += 14) { c.beginPath(); c.arc(x + ((y / 14) & 1) * 7, y, 2.6, 0, 7); c.fill(); } }
  if (!lod) { // dobras
    c.strokeStyle = C(mix(spec.top, '#000', 0.22)); c.lineWidth = 2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-tw * 0.3, -104); c.quadraticCurveTo(-tw * 0.1, -98 + (lean * 20), tw * 0.1, -104); c.stroke();
    c.beginPath(); c.moveTo(-tw * 0.28, -118); c.quadraticCurveTo(-tw * 0.16, -113, -tw * 0.04, -119); c.stroke();
  }
  c.restore();
  if (spec.hood) {
    // barra de ribana com inércia
    c.save(); c.translate(hemLag * 0.5, 0); rr(c, -tw / 2 + 1, -92, tw - 2, 13, 6); c.fillStyle = topD; c.fill(); c.lineWidth = 2.5; c.strokeStyle = OL; c.stroke();
    if (!lod) { c.strokeStyle = C(mix(spec.top, '#000', .35)); c.lineWidth = 1.3; for (let x = -tw / 2 + 7; x < tw / 2 - 4; x += 6) { c.beginPath(); c.moveTo(x, -90); c.lineTo(x, -81); c.stroke(); } }
    c.restore();
    if (spec.pocket && !back) {
      c.save(); c.translate(hemLag * 0.35, 0);
      if (side) rr(c, 4, -134, 27, 32, 9); else rr(c, -25, -132, 50, 34, 11);
      c.fillStyle = topD; c.fill(); c.lineWidth = 2.5; c.strokeStyle = OL; c.stroke();
      c.strokeStyle = C(mix(spec.top, '#000', .4)); c.lineWidth = 1.6; c.beginPath(); if (side) { c.moveTo(8, -128); c.lineTo(8, -108); } else { c.moveTo(-16, -126); c.quadraticCurveTo(0, -120, 16, -126); } c.stroke();
      c.restore();
    }
    // gola/capuz
    c.beginPath(); ell(c, back ? 0 : (side ? -2 : 0), -176, side ? 22 : tw * 0.4, side ? 10 : 12); fo(c, topD, 3);
    if (back) { c.beginPath(); ell(c, 0, -168 + Math.sin(t * 2 + ph) * 0.8, 33, 23); fo(c, C(mix(spec.top, '#000000', 0.1)), 3.4); c.strokeStyle = OL; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -148); c.lineTo(0, -92); c.stroke(); }
    // cordões do capuz (pêndulo)
    if (!back) {
      const sw = clamp(-vxl * 0.0016, -0.5, 0.5) + (walk != null ? Math.sin(walk * 2 + 1) * 0.12 : Math.sin(t * 1.7 + ph) * 0.05);
      const cord = (x0) => { const len = 38; const ex2 = x0 + Math.sin(sw) * len, ey = -172 + Math.cos(sw) * len; c.strokeStyle = C('#F2F2F0'); c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, -172); c.quadraticCurveTo(x0 + Math.sin(sw) * len * 0.3 + 3, -172 + len * 0.55, ex2, ey); c.stroke(); c.beginPath(); c.arc(ex2, ey + 2, 2.8, 0, 7); c.fillStyle = C('#2a2a2a'); c.fill(); };
      if (side) cord(10); else { cord(-9); cord(9); }
    }
    if (spec.note && !back) { c.save(); c.translate(side ? 19 : 6, -134); c.rotate(-0.25 + Math.sin(t * 2) * 0.03); rr(c, -9, -6, 18, 11, 2); fo(c, C('#D8584B'), 2.4); if (!lod) { c.fillStyle = C('#FFE6E0'); c.font = '800 7px Inter, sans-serif'; c.textAlign = 'center'; c.fillText('10', 0, 2); } c.restore(); }
  }
  if (spec.collar && !back) { c.fillStyle = C(spec.collar); c.beginPath(); c.moveTo(-14, -176); c.lineTo(0, -160); c.lineTo(14, -176); c.lineTo(8, -178); c.lineTo(0, -168); c.lineTo(-8, -178); c.closePath(); c.fill(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke(); }
  if (spec.neck && !back) { c.beginPath(); c.moveTo(-16, -174); c.lineTo(16, -174); c.lineTo(0, -150); c.closePath(); fo(c, C(spec.neck), 2.6); }
  if (spec.tie && !back) { c.beginPath(); c.moveTo(-5, -168); c.lineTo(5, -168); c.lineTo(8, -130); c.lineTo(0, -122); c.lineTo(-8, -130); c.closePath(); fo(c, C(spec.tie), 2.6); }
  if (spec.buttons && !back && !lod) { c.fillStyle = C('#d8d2c4'); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(side ? 22 : 0, -150 + i * 20, 2.6, 0, 7); c.fill(); } }
  if (spec.shawl && !back) { c.beginPath(); c.moveTo(-tw / 2, -168); c.quadraticCurveTo(0, -140, tw / 2, -168); c.lineTo(tw / 2 - 6, -150); c.quadraticCurveTo(0, -122, -tw / 2 + 6, -150); c.closePath(); fo(c, C(spec.shawl), 3); }
  if (spec.lanyard && !back) { c.strokeStyle = C('#E9473B'); c.lineWidth = 2.6; c.beginPath(); c.moveTo(-10, -176); c.lineTo(0, -128); c.lineTo(10, -176); c.stroke(); rr(c, -7, -128, 14, 18, 2); fo(c, C('#fff'), 2.2); }
  if (spec.badge && !back && !spec.lanyard) { c.beginPath(); c.arc(side ? 20 : -18, -146, 6, 0, 7); fo(c, C('#F2C230'), 2.4); }
  arm(sh.n, armN, false);

  /* ----- cabeça ----- */
  c.save();
  const lag = -lean * 0.55 + Math.sin(t * 1.3 + ph) * 0.02 + env * 0.03 * Math.sin(t * 8.8);
  c.translate(0, -182); c.rotate((st.tilt || 0) + lag); c.translate(0, 182);
  const hx = (side ? 5 : (back ? 0 : 3)) + Math.sin(t * 1.1 + ph) * 1.2, hy = -240 + bob * 0.5 + env * 2;
  c.translate(hx, hy);
  // sombra do queixo no tronco já "dentro" da cabeça: elipse escura atrás
  c.save(); c.globalAlpha = 0.18; c.fillStyle = '#000'; ell(c, 0, R * 0.95, R * 0.7, 10); c.fill(); c.restore();
  const yaw = side ? 1.42 : (back ? 3.14 : 0.66);
  const feat = th => { const a = yaw + th; return { x: R * 0.93 * Math.sin(a), w: Math.cos(a) }; };
  const earF = feat(-1.55);
  const earDraw = (x, w) => { ell(c, x, 4, 9 * w + 3, 13); fo(c, skin, 3); if (!lod) { ell(c, x, 5, 4 * w + 1, 7); c.strokeStyle = skinD; c.lineWidth = 1.8; c.stroke(); } };
  if (!side) { if (back) { for (const s of [-1, 1]) earDraw(s * (R - 1), 0.6); } else if (earF.w > 0.1) earDraw(earF.x - 2, earF.w); }
  const hg = c.createRadialGradient(-sgn * R * 0.35, -R * 0.4, 4, 0, 0, R * 1.1);
  hg.addColorStop(0, C(mix(spec.skin, '#FFFFFF', 0.2))); hg.addColorStop(0.6, skin); hg.addColorStop(1, skinD);
  c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); fo(c, hg, 4);
  if (st.rim) { const dir = st.rim.dir * (st.flip ? -1 : 1); c.save(); c.beginPath(); c.lineCap = 'round'; const a0 = dir < 0 ? Math.PI * 0.62 : -Math.PI * 0.38, a1 = dir < 0 ? Math.PI * 1.38 : Math.PI * 0.38; c.arc(0, 0, R - 3.5, a0, a1); c.strokeStyle = st.rim.col; c.globalAlpha = st.rim.a; c.lineWidth = 4.5; c.stroke(); c.restore(); }
  if (side) earDraw(earF.x - 2, 1);
  if (!spec.hat && !back) { c.save(); c.globalAlpha = 0.28; c.fillStyle = '#fff'; ell(c, -sgn * R * 0.38, -R * 0.58, 13, 7); c.fill(); c.restore(); }

  if (!back) {
    const nose = feat(0);
    if (nose.w > 0.08) { c.beginPath(); c.arc(nose.x + (side ? 3 : 0), 11, side ? 8 : 6.5, 0, 7); fo(c, skin, 3.2); if (!lod) { c.strokeStyle = skinD; c.lineWidth = 1.6; c.beginPath(); c.arc(nose.x + (side ? 5 : 2), 14, 3, 0.2, 2.2); c.stroke(); } }
    // olhar com sacadas
    const sk = Math.floor(t * 1.6 + ph * 3), look0 = st.look || [0, 0];
    const look = [look0[0] + (hash(sk) - 0.5) * 0.45, look0[1] + (hash(sk + 7) - 0.5) * 0.3];
    // piscar
    const tt = t + ph * 1.7, k = Math.floor(tt / 3.3), dt = (tt % 3.3) - (hash(k) * 2.3 + 0.3);
    let blink = 0; if (dt > 0 && dt < 0.15) blink = Math.sin(dt / 0.15 * Math.PI); else if (hash(k + 9) > 0.78 && dt > 0.27 && dt < 0.42) blink = Math.sin((dt - 0.27) / 0.15 * Math.PI);
    const eo = Math.max(0.04, ex.eo * (1 - 0.96 * blink));
    const bw = spec.brow || 5, browC = spec.browC || OL;
    let eIdx = 0;
    for (const th of [-0.45, 0.45]) {
      const f = feat(th); eIdx++;
      if (f.w <= 0.1) continue;
      const ew = Math.max(0.38, f.w), exx = f.x, ey = -6;
      const rx = 12.5 * ew * (0.9 + 0.12 * ex.eo), ry = 17 * eo;
      if (eo < 0.16) { c.beginPath(); c.moveTo(exx - 10 * ew, ey); c.quadraticCurveTo(exx, ey + 5, exx + 10 * ew, ey); c.lineWidth = 4; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke(); }
      else {
        ell(c, exx, ey, rx, ry); fo(c, '#FFFFFF', 3);
        c.save(); ell(c, exx, ey, rx, ry); c.clip();
        const pr = 7.2 * ex.pu, px = exx + (look[0] * 3.6 + 2.5 * f.w) * ew, py = ey + look[1] * 4;
        ell(c, px, py, pr * ew + 0.8, pr + 2); c.fillStyle = '#2a140f'; c.fill();
        ell(c, px, py + 1.5, pr * ew * 0.55 + 0.4, pr * 0.6); c.fillStyle = C('#6b3a22'); c.fill();
        ell(c, px, py, pr * ew * 0.4 + 0.3, pr * 0.5); c.fillStyle = '#0d0605'; c.fill();
        c.fillStyle = '#fff'; ell(c, px - 2 * ew, py - 3.5, 2.1, 2.1); c.fill(); ell(c, px + 2.5 * ew, py + 3, 1.1, 1.1); c.fill();
        if (ex.eo < 0.75) { c.fillStyle = skin; c.fillRect(exx - 14, ey - 20, 28, 20 - (ry * 1.1) + (ey - ey)); } // pálpebra caindo
        c.restore();
        c.lineWidth = 3.2; c.strokeStyle = OL; c.beginPath(); c.moveTo(exx - rx, ey - ry * 0.15); c.quadraticCurveTo(exx, ey - ry * 1.18, exx + rx, ey - ry * 0.15); c.stroke(); // linha da pálpebra superior
      }
      // sobrancelha com arco, inclinação e levantamento contínuos
      const inner = eIdx === 1 ? 1 : -1, by = -29 - ex.br * 9 - (ex.eo - 1) * 5, ds = ex.ba * 7 * Math.min(1, ew + 0.2), asym = eIdx === 2 ? ex.sm * -4 : 0;
      c.beginPath(); c.moveTo(exx - inner * 12.5 * ew, by - ds + asym); c.quadraticCurveTo(exx, by - 4.5 + asym * 0.5, exx + inner * 12.5 * ew, by + ds + asym);
      c.lineWidth = bw; c.lineCap = 'round'; c.strokeStyle = browC; c.stroke();
      if (ex.bl > 0.05 && !lod) { c.save(); c.globalAlpha = 0.35 * ex.bl; c.fillStyle = '#E8564E'; ell(c, exx - inner * 3, 20, 10 * ew + 2, 6); c.fill(); c.restore(); }
      if (st.tear && ex.ba < -0.4) { const ty = ((t * 34 + eIdx * 9) % 46); c.beginPath(); c.moveTo(exx, 8 + ty - 8); c.quadraticCurveTo(exx + 7, 8 + ty + 4, exx, 8 + ty + 8); c.quadraticCurveTo(exx - 7, 8 + ty + 4, exx, 8 + ty - 8); fo(c, '#8FD3FF', 2); }
    }
    if (st.sweat) { const sy = (t * 18) % 30; c.beginPath(); c.moveTo(R * 0.55, -R * 0.55 + sy); c.quadraticCurveTo(R * 0.55 + 7, -R * 0.55 + sy + 12, R * 0.55, -R * 0.55 + sy + 18); c.quadraticCurveTo(R * 0.55 - 7, -R * 0.55 + sy + 12, R * 0.55, -R * 0.55 + sy); fo(c, '#BFE6FF', 2); }
    // boca contínua
    const mf = feat(-0.2);
    if (mf.w > 0.05) {
      const mw = 27 * Math.max(mf.w, 0.42) * ex.mw, my = 28;
      const mx = Math.min(mf.x, Math.sqrt(Math.max(0, R * R - my * my)) - mw * 0.5 - 3);
      if (spec.mustache) { const nf = feat(-0.05); const mxx = Math.min(nf.x, mx + 4); const mwid = 19 * Math.max(nf.w, 0.5) + 4; c.fillStyle = spec.mustache; c.beginPath(); c.moveTo(mxx - mwid, my - 6); c.quadraticCurveTo(mxx - mwid * 0.4, my - 16, mxx, my - 10); c.quadraticCurveTo(mxx + mwid * 0.4, my - 16, mxx + mwid, my - 6); c.quadraticCurveTo(mxx + mwid * 0.5, my - 1, mxx, my - 7); c.quadraticCurveTo(mxx - mwid * 0.5, my - 1, mxx - mwid, my - 6); c.fill(); }
      const open = st.talk ? clamp(env * (0.5 + 0.5 * Math.max(ex.mo, 0.5)), 0, 1) : ex.mo;
      const cy0 = my - ex.mc * 6, sm = ex.sm * 5;
      c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 3.6; c.strokeStyle = OL;
      if (open < 0.07) { c.beginPath(); c.moveTo(mx - mw / 2, cy0 + sm); c.quadraticCurveTo(mx, my + ex.mc * 8 + 1, mx + mw / 2, cy0 - sm); c.stroke(); }
      else {
        const dp = 4 + 17 * open;
        c.beginPath(); c.moveTo(mx - mw / 2, cy0 + sm); c.quadraticCurveTo(mx, my - 2 + ex.mc * 3, mx + mw / 2, cy0 - sm); c.quadraticCurveTo(mx + mw * 0.1, my + dp + ex.mc * 5, mx - mw / 2, cy0 + sm); c.closePath();
        c.fillStyle = '#4b1713'; c.fill();
        c.save(); c.clip();
        if (ex.te > 0.3 && open > 0.25) { c.fillStyle = '#fff'; c.fillRect(mx - mw / 2, my - 4, mw, 5 + open * 2); }
        c.fillStyle = '#E0675F'; ell(c, mx, my + dp * 0.85, mw * 0.3, dp * 0.35); c.fill(); c.restore();
        c.stroke();
      }
    }
    if (spec.glasses) {
      c.lineWidth = 3.2; c.strokeStyle = '#3a2a2a'; const pts = [];
      for (const th of [-0.45, 0.45]) { const f = feat(th); if (f.w <= 0.1) continue; const ew = Math.max(0.38, f.w); ell(c, f.x, -6, 15 * ew + 2, 17); c.stroke(); c.save(); c.globalAlpha = 0.22; ell(c, f.x, -6, 15 * ew + 2, 17); c.fillStyle = '#cfe8ff'; c.fill(); c.globalAlpha = 0.5; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(f.x - 7 * ew, -14); c.lineTo(f.x - 2 * ew, -19); c.stroke(); c.restore(); }
      const a = feat(-0.45), b = feat(0.45); if (a.w > 0.1 && b.w > 0.1) { c.beginPath(); c.moveTo(a.x + 15 * Math.max(.38, a.w), -8); c.lineTo(b.x - 15 * Math.max(.38, b.w), -8); c.stroke(); }
    }
  }
  /* cabelo / chapéus */
  const hat = spec.hat, hc = C(spec.hatC || '#fff'), hr = C(spec.hairC || '#2a160e');
  if (hat === 'cap') {
    c.beginPath(); c.arc(0, -4, R + 3, Math.PI * 1.04, Math.PI * 1.96); c.closePath(); fo(c, hc, 3.6);
    c.strokeStyle = OL; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, -R - 1); c.lineTo(0, -R * 0.55); c.stroke();
    if (side) { rr(c, R * 0.5, -32, 40, 12, 6); fo(c, hc, 3.2); } else if (!back) { ell(c, R * 0.58, -20, 38, 10); fo(c, hc, 3.2); }
    if (!back && !lod) { c.beginPath(); c.arc(side ? R * 0.35 : R * 0.2, -R * 0.62, 6, 0, 7); fo(c, C('#F2C230'), 2); }
  } else if (hat === 'chef') {
    rr(c, -44, -R - 46, 88, 56, 24); fo(c, C('#FFFFFF'), 3.6);
    c.strokeStyle = C('#d9d2c4'); c.lineWidth = 2; for (const x of [-18, 0, 18]) { c.beginPath(); c.moveTo(x, -R - 38); c.quadraticCurveTo(x + 4, -R - 20, x, -R - 2); c.stroke(); }
    rr(c, -R * 0.9, -R + 6, R * 1.8, 17, 7); fo(c, C('#F4F4F4'), 3.4);
  } else if (hat === 'bun') {
    c.beginPath(); c.arc(0, -4, R + 3, Math.PI * 1.0, Math.PI * 2.0); c.closePath(); fo(c, hr, 3.6);
    c.beginPath(); c.arc(back ? 0 : -R * 0.55, -R - 4, 20, 0, 7); fo(c, hr, 3.4);
    if (!lod) { c.strokeStyle = C('#9a94a2'); c.lineWidth = 1.6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-R * 0.4 + i * 12, -R + 4); c.quadraticCurveTo(-R * 0.3 + i * 12, -R * 0.78, -R * 0.1 + i * 14, -R * 0.7); c.stroke(); } seg(c, [back ? -6 : -R * 0.55 - 8, -R - 14], [back ? 6 : -R * 0.55 + 10, -R + 4], 3, C('#E9B7D6')); }
  } else if (hat === 'hair') {
    c.beginPath(); c.arc(0, -6, R + 3, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); fo(c, hr, 3.6);
    if (!lod) { c.strokeStyle = C(mix(spec.hairC || '#2a160e', '#ffffff', 0.25)); c.lineWidth = 1.8; c.beginPath(); c.moveTo(-R * 0.5, -R * 0.82); c.quadraticCurveTo(0, -R * 1.02, R * 0.5, -R * 0.82); c.stroke(); }
  }
  c.restore(); // cabeça
  c.restore(); // tronco
  c.restore(); // squash
}

G.RIG = { draw, pose, expr, EXPR, CAST, mix, OL, hash };
})(typeof window !== 'undefined' ? window : globalThis);
