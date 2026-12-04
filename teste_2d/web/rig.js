/* rig.js — personagens 2D soltos: perfil, 3/4 e costas. Canvas 2D, sem rig frontal.
   Origem = pés no chão, y negativo = pra cima. Personagem ~300 u de altura. */
(function (G) {
const OL = '#2a160e';
const hex = c => { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); };
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function fo(c, fill, lw) { c.fillStyle = fill; c.fill(); c.lineWidth = lw || 3.5; c.strokeStyle = OL; c.lineJoin = 'round'; c.stroke(); }
function limb(c, pts, w, col) {
  c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.strokeStyle = OL; c.lineWidth = w + 7; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
}
function ell(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2); }

/* ---------- elenco (cores originais; sem verde) ---------- */
const CAST = {
  polo:     { skin: '#D9A06F', top: '#FFC928', pants: '#3F6FB5', shoe: '#F6F3EC', glove: '#1b1b1f', thumb: true, hood: true, pocket: true, note: true, brow: 10, R: 58 },
  motorista:{ skin: '#8E5B3B', top: '#F2F2F0', pants: '#33404F', shoe: '#2b2b2f', hat: 'cap', hatC: '#2F5FA8', mustache: '#2a160e', brow: 6, R: 56, badge: true },
  vendedor: { skin: '#B97B4E', top: '#E9473B', pants: '#4A3A33', shoe: '#2b2b2f', hat: 'chef', apron: '#FFFFFF', mustache: '#2a160e', brow: 7, R: 56 },
  senhora:  { skin: '#94603F', top: '#8E6BBF', pants: '#8E6BBF', dress: '#8E6BBF', shoe: '#C9A6E4', hat: 'bun', hairC: '#CFCAD3', glasses: true, brow: 4, browC: '#8a8590', R: 54 },
  fiscal:   { skin: '#E2B38C', top: '#9CC4EA', pants: '#2C3A5A', shoe: '#2b2b2f', hat: 'hair', hairC: '#2a160e', glasses: true, vest: '#27376B', badge: true, brow: 6, R: 56 },
};

/* ---------- poses: devolvem parâmetros animados por tempo ---------- */
function pose(name, t) {
  const s = Math.sin, o = {};
  switch (name) {
    case 'walk':  o.walk = t * 7.5; break;
    case 'run':   o.walk = t * 12; o.run = true; o.lean = 0.28; break;
    case 'idle':  o.armN = [0.08 + 0.03 * s(t * 2), 0.15]; o.armF = [0.05, 0.1]; break;
    case 'talk':  o.talk = true; o.armN = [0.9 + 0.4 * s(t * 5), 1.0 + 0.4 * s(t * 5 + 1)]; o.armF = [0.15, 0.25]; break;
    case 'gest':  o.talk = true; o.armN = [1.25 + 0.6 * s(t * 9), 0.8]; o.armF = [1.0 + 0.6 * s(t * 9 + 2), 0.8]; break;
    case 'point': o.armN = [1.5, 0.08]; o.armF = [0.1, 0.1]; break;
    case 'pointUp': o.armN = [1.95, 0.05]; o.armF = [0.1, 0.1]; break;
    case 'pant':  o.lean = 0.5 + 0.04 * s(t * 14); o.tilt = 0.2; o.armN = [0.45, 0.1]; o.armF = [0.4, 0.1]; break;
    case 'sad':   o.lean = 0.14; o.tilt = 0.28; o.armN = [0.05, 0.1]; o.armF = [0.02, 0.1]; break;
    case 'shock': o.armN = [2.5, 0.25]; o.armF = [2.3, 0.3]; o.lean = -0.1; break;
    case 'shout': o.talk = true; o.armN = [2.3 + 0.2 * s(t * 10), 0.3]; o.armF = [2.1 + 0.2 * s(t * 10 + 1), 0.3]; o.lean = -0.05; break;
    case 'noway': o.armN = [1.9, 0.9 + 0.35 * s(t * 11)]; o.armF = [0.1, 0.1]; break;
    case 'sit':   o.sit = true; o.lean = 0.2; o.tilt = 0.18; o.armN = [0.9, 1.0]; o.armF = [0.7, 1.1]; break;
    case 'reach': o.armN = [1.75, 0.3]; o.armF = [0.1, 0.1]; break;
    case 'dead':  o.armN = [0.04, 0.05]; o.armF = [0.03, 0.05]; break;
    case 'type':  o.armN = [0.9, 1.1 + 0.15 * s(t * 18)]; o.armF = [0.9, 1.1 + 0.15 * s(t * 18 + 2)]; break;
    default: break;
  }
  return o;
}

/* ---------- desenho ---------- */
function draw(c, spec, st) {
  const view = st.view || 'side', t = st.t || 0;
  const tint = st.tint;
  const C = col => tint ? mix(col, tint.col, tint.amt) : col;
  const side = view === 'side', back = view === 'back';
  const R = spec.R || 56;
  const skin = C(spec.skin), top = C(spec.top), topD = C(mix(spec.top, '#000000', 0.2));
  const jeans = C(spec.pants), shoeC = C(spec.shoe || '#F6F3EC'), gloveC = C(spec.glove || spec.skin);
  const hsx = side ? 1 : (back ? 0.25 : 0.42);
  const walk = st.walk == null ? null : st.walk, run = !!st.run, sit = !!st.sit;
  const lean = st.lean || 0, tilt = st.tilt || 0;
  const bob = walk != null ? -3 * Math.abs(Math.sin(walk)) * (run ? 1.8 : 1) : Math.sin(t * 2.2) * 1.3;
  const hipY = -88;

  // sombra de contato
  if (st.shadow !== false) { c.save(); c.fillStyle = 'rgba(30,15,40,0.26)'; ell(c, 0, 3, sit ? 70 : 46, 9); c.fill(); c.restore(); }

  /* pernas */
  const legPts = (lx, ph) => {
    const L1 = 44, L2 = 36;
    if (sit) { const hip = [lx, -30]; const knee = [lx + 46 * hsx, -34]; return [hip, knee, [knee[0] + 4 * hsx, -9]]; }
    const hip = [lx, hipY + bob * 0.6];
    if (ph == null) return [hip, [hip[0], hip[1] + L1], [hip[0], hip[1] + L1 + L2]];
    const a = (run ? 0.95 : 0.62) * Math.sin(ph);
    const bend = (run ? 1.25 : 0.9) * Math.max(0, Math.cos(ph));
    const knee = [hip[0] + L1 * Math.sin(a) * hsx, hip[1] + L1 * Math.cos(a)];
    const b = a - bend;
    return [hip, knee, [knee[0] + L2 * Math.sin(b) * hsx, knee[1] + L2 * Math.cos(b)]];
  };
  const shoeAt = (f, dark) => {
    const col = dark ? mix(shoeC, '#000000', 0.12) : shoeC;
    if (side) rr(c, f[0] - 12, f[1] - 6, 42, 16, 8);
    else if (back) rr(c, f[0] - 14, f[1] - 8, 28, 17, 8);
    else rr(c, f[0] - 10, f[1] - 6, 36, 16, 8);
    fo(c, col, 3.2);
    c.save(); c.fillStyle = C('#D8D2C4');
    if (side) rr(c, f[0] - 10, f[1] + 5, 38, 4, 2); else if (back) rr(c, f[0] - 12, f[1] + 5, 24, 4, 2); else rr(c, f[0] - 8, f[1] + 5, 32, 4, 2);
    c.fill(); c.restore();
  };
  const lxN = side ? 2 : (back ? -17 : -15), lxF = side ? -2 : (back ? 17 : 17);
  const pN = walk == null ? null : walk, pF = walk == null ? null : walk + Math.PI;
  const lF = legPts(lxF, pF), lN = legPts(lxN, pN);
  const dressed = !!spec.dress;
  const legW = dressed ? 20 : 27;
  limb(c, lF, legW, dressed ? C('#6B4733') : mix(jeans, '#000000', 0.15)); shoeAt(lF[2], true);
  limb(c, lN, legW, dressed ? C('#6B4733') : jeans); shoeAt(lN[2], false);

  c.save();
  if (sit) c.translate(0, 58);
  c.translate(0, bob);
  c.translate(0, hipY); c.rotate(lean); c.translate(0, -hipY);

  if (dressed) { c.beginPath(); const w = side ? 28 : 40; c.moveTo(-w + 6, -100); c.lineTo(w - 6, -100); c.lineTo(w + 8, -46); c.lineTo(-w - 8, -46); c.closePath(); fo(c, C(spec.dress), 3.5); }

  /* braços */
  const sh = side ? { n: [6, -160], f: [-4, -162] } : (back ? { n: [-36, -160], f: [36, -160] } : { n: [-33, -160], f: [33, -160] });
  const swing = (ph, k) => [-(run ? 1.05 : 0.7) * Math.sin(ph) * k, 0.35 + (run ? 0.9 : 0)];
  const armN = st.armN || (walk != null ? swing(walk, 1) : [0.08, 0.15]);
  const armF = st.armF || (walk != null ? swing(walk + Math.PI, 1) : [0.05, 0.1]);
  const arm = (s0, ang, dark) => {
    const e = [s0[0] + 38 * Math.sin(ang[0]), s0[1] + 38 * Math.cos(ang[0])];
    const h = [e[0] + 34 * Math.sin(ang[0] + ang[1]), e[1] + 34 * Math.cos(ang[0] + ang[1])];
    limb(c, [s0, e, h], 19, dark ? topD : top);
    const gc = dark ? mix(gloveC, '#000000', 0.15) : gloveC;
    c.beginPath(); c.arc(h[0], h[1], 11.5, 0, 7); fo(c, gc, 3);
    if (spec.thumb) { c.beginPath(); c.arc(h[0] + 8, h[1] - 5, 5.5, 0, 7); fo(c, gc, 2.5); }
  };
  arm(sh.f, armF, true);

  /* tronco */
  const tw = side ? 60 : (back ? 78 : 74);
  const g = c.createLinearGradient(-tw / 2, 0, tw / 2, 0);
  g.addColorStop(0, C(mix(spec.top, '#FFFFFF', 0.14))); g.addColorStop(0.55, top); g.addColorStop(1, topD);
  rr(c, -tw / 2, -174, tw, 92, 26); fo(c, g, 3.6);
  if (spec.vest) { rr(c, -tw / 2 + 2, -172, tw - 4, 86, 22); c.globalAlpha = 0.95; fo(c, C(spec.vest), 3.2); c.globalAlpha = 1; }
  if (spec.apron) { rr(c, -tw / 2 + 6, -150, tw - 12, 66, 14); fo(c, C(spec.apron), 3); }
  if (spec.hood) { // hoodie
    rr(c, -tw / 2 + 1, -92, tw - 2, 12, 6); c.fillStyle = topD; c.fill(); c.lineWidth = 2.5; c.strokeStyle = OL; c.stroke();
    if (spec.pocket && !back) {
      if (side) rr(c, 4, -134, 27, 32, 9); else rr(c, -25, -132, 50, 34, 11);
      c.fillStyle = topD; c.fill(); c.lineWidth = 2.5; c.strokeStyle = OL; c.stroke();
    }
    c.beginPath(); ell(c, back ? 0 : (side ? -2 : 0), -176, side ? 22 : tw * 0.4, side ? 10 : 12); fo(c, topD, 3);
    if (back) { c.beginPath(); ell(c, 0, -170, 32, 22); fo(c, mix(spec.top, '#000000', 0.1) && C(mix(spec.top, '#000000', 0.1)), 3.4); c.beginPath(); c.moveTo(0, -150); c.lineTo(0, -92); c.lineWidth = 2.5; c.strokeStyle = OL; c.stroke(); }
    if (spec.note && !back) { c.save(); c.translate(side ? 19 : 6, -134); c.rotate(-0.25); rr(c, -9, -6, 18, 11, 2); fo(c, C('#D8584B'), 2.4); c.restore(); }
  }
  if (spec.badge && !back) { c.beginPath(); c.arc(side ? 20 : -18, -146, 6, 0, 7); fo(c, C('#F2C230'), 2.4); }
  arm(sh.n, armN, false);

  /* cabeça */
  c.save();
  c.translate(0, -182); c.rotate(tilt); c.translate(0, 182);
  const hx = side ? 5 : (back ? 0 : 3), hy = -240 + bob * 0.5;
  c.translate(hx, hy);
  const yaw = side ? 1.42 : (back ? 3.14 : 0.66);
  const feat = th => { const a = yaw + th; return { x: R * 0.93 * Math.sin(a), w: Math.cos(a) }; };

  // orelhas que "saem" do contorno (3/4 e costas)
  const earF = feat(-1.55);
  if (!side) {
    if (back) { for (const sx of [-1, 1]) { ell(c, sx * (R - 1), 4, 9, 13); fo(c, skin, 3); } }
    else if (earF.w > 0.1) { ell(c, earF.x - 2, 4, 9 * earF.w + 3, 13); fo(c, skin, 3); }
  }
  const hg = c.createRadialGradient(-R * 0.35, -R * 0.4, 4, 0, 0, R * 1.1);
  hg.addColorStop(0, C(mix(spec.skin, '#FFFFFF', 0.2))); hg.addColorStop(0.6, skin); hg.addColorStop(1, C(mix(spec.skin, '#7a3d20', 0.22)));
  c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); fo(c, hg, 4);
  if (st.rim) { // luz de contorno
    const dir = st.rim.dir * (st.flip ? -1 : 1);
    c.save(); c.beginPath(); c.lineCap = 'round';
    const a0 = dir < 0 ? Math.PI * 0.62 : -Math.PI * 0.38, a1 = dir < 0 ? Math.PI * 1.38 : Math.PI * 0.38;
    c.arc(0, 0, R - 3.5, a0, a1); c.strokeStyle = st.rim.col; c.globalAlpha = st.rim.a; c.lineWidth = 4.5; c.stroke(); c.restore();
  }
  if (side) { ell(c, earF.x - 2, 4, 9, 13); fo(c, skin, 3); }
  if (!spec.hat && !back) { c.save(); c.globalAlpha = 0.28; c.fillStyle = '#fff'; ell(c, -R * 0.38, -R * 0.58, 13, 7); c.rotate(0); c.fill(); c.restore(); }

  if (!back) {
    const nose = feat(0);
    if (nose.w > 0.08) { c.beginPath(); c.arc(nose.x + (side ? 3 : 0), 11, side ? 8 : 6.5, 0, 7); fo(c, skin, 3.2); }
    const look = st.look || [0, 0];
    let es = st.eyes || 'open';
    if ((es === 'open' || es === 'sad') && ((t + (st.ph || 0)) % 3.4) < 0.11) es = 'closed';
    const brow = st.brow || 0, browY = st.browY || 0, bw = spec.brow || 5, browC = spec.browC || OL;
    let eIdx = 0;
    for (const th of [-0.45, 0.45]) {
      const f = feat(th); eIdx++;
      if (f.w <= 0.1) continue;
      const ew = Math.max(0.38, f.w);
      const ex = f.x, ey = -6;
      if (es === 'closed') { c.beginPath(); c.moveTo(ex - 10 * ew, ey - 1); c.quadraticCurveTo(ex, ey + 6, ex + 10 * ew, ey - 1); c.lineWidth = 4; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke(); }
      else {
        const wide = es === 'wide';
        ell(c, ex, ey, (wide ? 12.5 : 10.5) * ew, wide ? 18 : 14); fo(c, '#FFFFFF', 3);
        const pr = wide ? 3.6 : 5.8;
        const px = ex + (look[0] * 3.5 + 2.5 * f.w) * ew, py = ey + look[1] * 4 + (es === 'sad' ? -2 : 0);
        ell(c, px, py, pr * ew + 0.8, pr + 1.8); c.fillStyle = '#1a0f14'; c.fill();
        c.fillStyle = '#fff'; ell(c, px - 1.5 * ew, py - 3, 1.7, 1.7); c.fill();
        if (es === 'half') {
          c.save(); ell(c, ex, ey, 10.5 * ew, 14); c.clip(); c.fillStyle = skin; c.fillRect(ex - 14, ey - 20, 28, 17); c.restore();
          c.beginPath(); c.moveTo(ex - 11 * ew, ey - 3); c.lineTo(ex + 11 * ew, ey - 3); c.lineWidth = 3.4; c.strokeStyle = OL; c.stroke();
        }
      }
      // sobrancelha: ponta interna = lado do nariz
      const inner = eIdx === 1 ? 1 : -1;
      const by = -30 + browY * 8, ds = brow * 7;
      c.beginPath(); c.moveTo(ex - inner * 12 * ew, by - inner * -ds * -1 * 0 + (-ds)); c.lineTo(ex + inner * 12 * ew, by + ds);
      c.lineWidth = bw; c.lineCap = 'round'; c.strokeStyle = browC; c.stroke();
      if (st.tear && es === 'sad') { const ty = ((t * 34) % 46); c.beginPath(); c.moveTo(ex, 8 + ty - 8); c.quadraticCurveTo(ex + 7, 8 + ty + 4, ex, 8 + ty + 8); c.quadraticCurveTo(ex - 7, 8 + ty + 4, ex, 8 + ty - 8); fo(c, '#8FD3FF', 2); }
    }
    // boca
    const mf = feat(-0.2);
    if (mf.w > 0.05) {
      const mw = 28 * Math.max(mf.w, 0.42), my = 28;
      const mx = Math.min(mf.x, Math.sqrt(Math.max(0, R * R - my * my)) - mw * 0.5 - 3);
      if (spec.mustache) { const nf = feat(-0.05); const mxx = Math.min(nf.x, mx + 4); c.fillStyle = spec.mustache; ell(c, mxx, my - 9, 17 * Math.max(nf.w, 0.5) + 4, 6); c.fill(); }
      let m = st.mouth || 'smile'; let open = 0;
      if (st.talk) { m = 'open'; open = 0.22 + 0.78 * Math.abs(Math.sin(t * 13 + (st.ph || 0))); } else if (m === 'open') open = 1;
      c.lineCap = 'round'; c.lineWidth = 3.6; c.strokeStyle = OL;
      if (m === 'open') { const ry = 3 + 11 * open; ell(c, mx, my + 3, mw / 2, ry); fo(c, '#4b1713', 3); c.fillStyle = '#E0675F'; ell(c, mx, my + 3 + ry * 0.55, mw * 0.28, ry * 0.4); c.fill(); }
      else if (m === 'o') { c.beginPath(); c.arc(mx, my + 3, 7.5, 0, 7); fo(c, '#4b1713', 3); }
      else if (m === 'frown') { c.beginPath(); c.moveTo(mx - mw / 2, my + 4); c.quadraticCurveTo(mx, my - 8, mx + mw / 2, my + 4); c.stroke(); }
      else if (m === 'flat') { c.beginPath(); c.moveTo(mx - mw / 2, my); c.lineTo(mx + mw / 2, my); c.stroke(); }
      else { c.beginPath(); c.moveTo(mx - mw / 2, my - 2); c.quadraticCurveTo(mx, my + 11, mx + mw / 2, my - 2); c.stroke(); }
    }
    if (spec.glasses) {
      c.lineWidth = 3.2; c.strokeStyle = '#3a2a2a'; let k = 0;
      for (const th of [-0.45, 0.45]) { const f = feat(th); k++; if (f.w <= 0.1) continue; const ew = Math.max(0.38, f.w); ell(c, f.x, -6, 15 * ew + 2, 17); c.stroke(); }
      const a = feat(-0.45), b = feat(0.45); if (a.w > 0.1 && b.w > 0.1) { c.beginPath(); c.moveTo(a.x + 15 * Math.max(.38, a.w), -8); c.lineTo(b.x - 15 * Math.max(.38, b.w), -8); c.stroke(); }
    }
  }
  /* cabelo / chapéus */
  const hat = spec.hat, hc = C(spec.hatC || '#fff'), hr = C(spec.hairC || '#2a160e');
  if (hat === 'cap') {
    c.beginPath(); c.arc(0, -4, R + 3, Math.PI * 1.04, Math.PI * 1.96); c.closePath(); fo(c, hc, 3.6);
    if (side) { rr(c, R * 0.5, -32, 40, 12, 6); fo(c, hc, 3.2); } else if (!back) { ell(c, R * 0.58, -20, 38, 10); fo(c, hc, 3.2); }
  } else if (hat === 'chef') {
    rr(c, -44, -R - 46, 88, 56, 24); fo(c, C('#FFFFFF'), 3.6);
    rr(c, -R * 0.9, -R + 6, R * 1.8, 17, 7); fo(c, C('#F4F4F4'), 3.4);
  } else if (hat === 'bun') {
    c.beginPath(); c.arc(0, -4, R + 3, Math.PI * 1.0, Math.PI * 2.0); c.closePath(); fo(c, hr, 3.6);
    c.beginPath(); c.arc(back ? 0 : -R * 0.55, -R - 4, 20, 0, 7); fo(c, hr, 3.4);
  } else if (hat === 'hair') {
    c.beginPath(); c.arc(0, -6, R + 3, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); fo(c, hr, 3.6);
  }
  c.restore(); // cabeça
  c.restore(); // tronco/lean
}

G.RIG = { draw, pose, CAST, mix, OL };
})(typeof window !== 'undefined' ? window : globalThis);
