// EP "O CONTADOR DO EU TE AMO" — cenas (tempos amarrados à narração de 90,36 s; ver work/PLAN.md).
// Cada cena: { t0, xf?, draw(t, T) } → { cam, layers, tint?, over? }.  t = tempo na cena, T = tempo global.
// Regras: Polo 100% reconhecível; sombra de contato em tudo; legenda no terço inferior; nada de texto/ícone sobre rosto; sem verde.
const SHOTS = [];
const NIGHT = ['#3a4a8a', 0.22];
const backDay = (t) => [Lr(0.04, sky('#9cc4dc', '#eaf2ee', { sun: 140, sunX: 400, sunC: '#fffbe8', sunR: 70, id: 'c' })), Lr(0.1, clouds(t, '#ffffff', 0.8, 9, 60))];
const backPark = (t) => [Lr(0.04, sky('#6a4a8a', '#f4a86a', { sun: 540, sunX: 380, sunC: '#ffd9a0', sunR: 110, id: 'pk' })), Lr(0.1, clouds(t, '#f4b8a0', 0.75, 5, 70))];
const POLO = (o) => Object.assign({ hat: 'fedora', pocketNote: true }, o);          // Polo de hoje (chapéu fedora)
const Y17 = (o) => Object.assign({ pocketNote: false }, o);                         // Polo aos 17 (camiseta vermelha, sem chapéu)
const talkW = (() => { const W = []; for (const c of CAPTIONS) for (const w of c.words) W.push(w); return (T, a = 0, b = 999) => { if (T < a || T > b) return 0; for (const w of W) if (T >= w.s - 0.02 && T <= w.e + 0.04) return 0.3 + 0.6 * Math.abs(Math.sin((T - w.s) * 19)); return 0; }; })();
const talkIv = (T, a, b) => (T >= a && T <= b) ? 0.3 + 0.55 * Math.abs(Math.sin((T - a) * 17)) : 0;
const cf = (R, X, D, Y, z, sy = 900) => { const p = R.P(X, Y, D); return focus(p.x, p.y, z, sy); };              // câmera focada num ponto da sala
const standAt = (R, id, X, D, o = {}) => { const p = R.P(X, 0, D); return { D, svg: person(id, Object.assign({ x: p.x, y: p.y, s: p.k * (o.sc || 1) }, o)) }; };
const seatedAt = (R, id, X, D, seatH, o = {}) => { const p = R.P(X, 0, D), s = p.k * (o.sc || 0.98), se = s * (CAST2[id].scale || 1); return { D, svg: person(id, Object.assign({ x: p.x, y: p.y - seatH * p.k + 104 * se, s }, o)) }; };
const castShadow = (p, sc = 1, k = 1) => `<ellipse cx="${f2(p.x + 90 * p.k * sc)}" cy="${f2(p.y + 4)}" rx="${f2(150 * p.k * sc)}" ry="${f2(11 * p.k * sc)}" fill="#3a1a3a" opacity="0.2"/>`;
const ghostMinus = (t, x, y, k = 1) => t < 0 || t > 1.4 ? '' : `<g transform="translate(${x} ${f2(y - 70 * E.out(clamp(t / 1.2)))}) scale(${f2(k * (0.7 + 0.3 * E.back(clamp(t / 0.25))))})" opacity="${f2(1 - E.in(clamp((t - 0.7) / 0.7)))}"><text text-anchor="middle" y="30" font-family="Fredoka" font-weight="700" font-size="96" fill="${GOLD}" stroke="#7a3a10" stroke-width="12" paint-order="stroke" stroke-linejoin="round">−1</text></g>`;

// ---------- cenários ----------
// 1) Quarto/sala simples de dia (5A)
const RA = mkRoom({ Wr: 420, Dw: 760 });
function roomA(T, t, items = [], o = {}) {
  const R = RA; let s = roomShell(R, { wall: '#f4e2c6', stripe: '#ecd0a8', base: '#fff6e8' }) + floorWood(R, { floor: '#c18a56', seed: 4 });
  s += rugP(R, -20, 420, 440, 300, '#c8704a', '#f0d2a0');
  s += winBack(R, -90, 180, 470, 200, 'A1', { sky: SKY_DAY, curtain: '#e8a0b0', houses: '#b8c8d0' }) + frameBack(R, 160, 340, 100, 130, 'sun', 'a1') + shelfBack(R, -330, 0, 120, 330, { seed: 3 });
  s += doorBack(R, 300, 120, 440, o.door || 0, { wood: '#a8683a' });
  s += winSide(R, -1, 250, 620, 150, 430, 'A', { sky: SKY_DAY, houses: '#b8c8d0' }) + lightBeam(R, -1, 250, 620, 150, 430, { op: 0.24 });
  const its = items.slice();
  its.push({ D: 640, svg: atP(R, -360, 640, plantP(T, 2)) });
  its.push({ D: 520, svg: atP(R, 330, 520, `<g>${SH(120, 12)}<rect x="-100" y="-120" width="200" height="120" rx="10" fill="#a8683a" stroke="${OL}" stroke-width="7"/><rect x="-100" y="-120" width="200" height="120" rx="10" fill="url(#pWoodV)"/><rect x="-112" y="-136" width="224" height="22" rx="8" fill="#c8884a" stroke="${OL}" stroke-width="7"/>${mug('#f4e8d2', 1, T).replace('<g>', '<g transform="translate(-30 -136)">')}</g>`) });
  return s + painter(its) + motes(T, 640, 300, 700, 760, 16, 21, '#fff2c8');
}
// 2) Sala acolhedora à noite (5B, 6, 7, 8, 9)
const RB = mkRoom({ Wr: 430, Dw: 760 });
function livingSet(T, t, items = [], o = {}) {
  const R = RB, D = 470, sx = -120; let s = roomShell(R, { wall: '#cfa88e', stripe: '#c29a82', base: '#f2e4d0', ceil: '#b89c8a' }) + floorWood(R, { floor: '#94603a', sheen: 0.14, seed: 6 });
  s += rugP(R, -90, 360, 520, 300, '#b86a5a', '#e8c89a');
  s += winBack(R, -270, 190, 480, 190, 'B1', { sky: SKY_NIGHT, stars: 1, moon: 1, houses: '#1a2048', winLit: 1, curtain: '#a8506a' });
  s += frameBack(R, 60, 360, 150, 100, 'hills', 'b1') + frameBack(R, -90, 400, 80, 100, 'sun', 'b2') + shelfBack(R, 345, 0, 110, 300, { seed: 7 });
  s += doorBack(R, 190, 110, 430, o.door || 0, { wood: '#8a5a3a' });
  const its = items.slice();
  its.push({ D: 500, svg: atP(R, -330, 500, floorLamp(true, T)) });
  its.push({ D: 640, svg: atP(R, 360, 640, plantP(T, 5, '#8a5a8a')) });
  if (!o.noSofa) { its.push({ D: D + 20, svg: atP(R, sx, D + 20, sofaBack(430, '#a8506a')) }); its.push({ D: D - 10, svg: atP(R, sx, D - 10, sofaFront(430, '#a8506a')) }); }
  s += painter(its);
  s += lampLightCone(R, -330, 500, 640, 0.3);
  return s;
}
const nightFinish = (R, T, extra = '') => nightWash('#1c2a6a', 0.27) + warmSpot(R.P(-330, 330, 500).x, R.P(-330, 330, 500).y, 260 * R.P(-330, 0, 500).k * 1.4, 0.4) + warmSpot(R.P(-120, 0, 420).x, R.P(-120, 0, 420).y, 300 * R.P(-120, 0, 420).k, 0.14) + extra;
// 3) Café de dia (4)
const RC = mkRoom({ Wr: 430, Dw: 720, h: 320 });
function cafeSet(T, t, items = [], o = {}) {
  const R = RC; let s = roomShell(R, { wall: '#f2d9a8', wains: '#8a4a2a', wainsH: 170, base: '#fff0d8', ceil: '#fff0d0' }) + floorTile(R, { a: '#f4e8d2', b: '#a8483c' });
  s += counterBack(R, -60, 520, T) + menuBoard(R, -60, 350, 230, 120) + frameBack(R, -330, 330, 110, 90, 'hills', 'c1') + frameBack(R, 300, 330, 100, 120, 'abstract', 'c2');
  s += doorBack(R, 330, 120, 440, o.door || 0, { wood: '#8a4a2a' });
  s += winSide(R, -1, 230, 560, 160, 440, 'C', { sky: SKY_DAY, houses: '#c8b8a8' }) + lightBeam(R, -1, 230, 560, 160, 440, { op: 0.24 });
  const its = items.slice();
  for (const [X, Dp] of [[-150, 330], [170, 400]]) { const p = R.P(X, R.Hc, Dp); its.push({ D: Dp + 300, svg: `<g transform="translate(${f2(p.x)} ${f2(p.y)}) scale(${f2(p.k)})">${pendantLamp(T, 1, 1)}</g>` }); }
  its.push({ D: 600, svg: atP(R, 360, 600, cafeTable(190)) });
  return s + painter(its) + motes(T, 640, 300, 700, 760, 16, 22, '#fff2c8');
}
// 4) Parque ao entardecer (3) — gramado dourado, ipês rosa/amarelo, caminho de pedra, luz baixa
const RP = mkRoom({ h: 270, vy: 600, f: 800 });
function parkSet(T, t, items = []) {
  const R = RP; let s = farTown('#e6a0a4', R.vy + 6, 7) + haze('#f6b890', R.vy - 260, R.vy + 10, 0.8);
  s += parkGround(R, T, { seed: 8 });
  const its = items.slice();
  for (const [X, D, c, kk, sd] of [[-520, 900, 'pink', 0.95, 3], [430, 760, 'yellow', 1.0, 4], [-330, 1700, 'yellow', 0.9, 5], [560, 1900, 'pink', 1, 6], [-700, 520, 'pink', 1.05, 7], [720, 420, 'pink', 1, 8], [250, 2600, 'yellow', 1, 9]]) its.push({ D, svg: atP(R, X, D, ipe(T, sd, c), 0, kk) });
  its.push({ D: 560, svg: atP(R, -330, 560, benchP(300)) }, { D: 720, svg: atP(R, 360, 720, benchP(300)) }, { D: 880, svg: atP(R, 240, 880, parkLamp(true, T)) }, { D: 1300, svg: atP(R, -230, 1300, parkLamp(true, T)) });
  s += painter(its);
  return s + `<rect x="-900" y="-900" width="3800" height="3600" fill="#ff8a3a" opacity="0.1"/>` + motes(T, 640, 260, 700, 760, 18, 23, '#ffe0b0');
}
const parkFG = (T) => `<g filter="url(#fgBlur)"><g transform="translate(560 -60) rotate(12)">${[0, 1, 2, 3, 4].map(i => `<circle cx="${i * 70}" cy="${i % 2 * 30 + 40}" r="${46 + (i % 3) * 14}" fill="${['#f07aa8', '#f8a8c4', '#e85a90'][i % 3]}" opacity="0.9"/>`).join('')}</g><g transform="translate(1400 -40) rotate(-14)">${[0, 1, 2, 3].map(i => `<circle cx="${-i * 66}" cy="${i % 2 * 26 + 30}" r="${50 + (i % 3) * 12}" fill="${['#f6c43a', '#ffd870', '#f0a820'][i % 3]}" opacity="0.9"/>`).join('')}</g></g>`;
const cityBlur = (T) => `<g filter="url(#fgBlur)">${street3D(T, { cam: cam3(380, 600, 500, 0), seed: 12, crowd: 8, skyC: '#eaf2ee' })}</g>`;

// ======================================================================================
// CENA 1 (0:00–0:03.5) — GANCHO: close no pulso do Polo, cidade desfocada, zoom no número
SHOTS.push({ t0: 0, draw(t, T) {
  const st = numState(PULSE_POLO, T);
  const polo = P_('polo', POLO({ x: 985, y: 1040, s: 1.25, t: T, face: 0.6, expr: 'neutral', lx: -0.9, ly: 0.3, headTilt: -3, armL: 78, bendL: 102, handL: 'fist', holdL: wristTag(st, { t: T, k: 0.8, dx: -78, dy: 30 }), armR: 8, bendR: 14 }));
  const q = E.inOut(clamp((t - 0.9) / 2.2));
  return { cam: lerpCam(focus(895, 650, 1.6), focus(868, 700, 1.8), q), layers: [...backDay(t), Lr(1, cityBlur(T)), Lr(1, polo + motes(T, 560, 380, 700, 600, 16, 4, '#fff6c8'))] };
} });
// CENA 2 (0:03.5–0:19.7) — A REGRA, em cidade 2.5D
// 2a: Polo caminha pela calçada falando para a câmera (frente, perspectiva)
SHOTS.push({ t0: 3.55, xf: 0.15, draw(t, T) {
  const c = cam3(380, 600, 500, 0), D = lerp(660, 200, E.inOut(clamp(t / 4.0))), X = lerp(-520, -470, E.inOut(clamp(t / 4))), pp = P3(c, X, 0, D);
  const gest = Math.sin(T * 5) * 18;
  const polo = { id: 'polo', X, D, s: 0.55, o: POLO({ t: T, face: 0.25, walk: T * 7.6, expr: 'neutral', mouth: talkW(T), armR: 46 + gest, bendR: 60, lx: 0.4 }) };
  return { cam: focus(pp.x + 25, pp.y - 95, 2.3, 1060), layers: [...backDay(t), Lr(1, street3D(T, { cam: c, seed: 12, people: [polo], crowd: 14, skyC: '#eaf2ee', clearNear: { g: -1, D: 900 } }))] };
} });
// 2b: close no pulso — "toda vez que a frase sai da minha boca, o número cai" (aviso: −1 flutua, número só cai aos 26,85 s)
SHOTS.push({ t0: 7.55, xf: 0.15, draw(t, T) {
  const st = numState(PULSE_POLO, T), sway = Math.sin(T * 1.6) * 2.2, tt = T - 9.35;
  const flick = tt > 0 && tt < 0.9 ? 1 - 0.5 * Math.abs(Math.sin(tt * 14)) : 1;
  const arm = `<g transform="translate(960 760) rotate(${f2(sway)}) scale(1.12)">${wristArm({ num: glowNum(st.n, { t: T, glow: flick }), hand: 'fist', nk: 1.1 })}</g>`;
  const heart = (T - 8.1) > 0 && (T - 8.1) < 1.6 ? `<g transform="translate(${f2(700 + (T - 8.1) * 70)} ${f2(900 - (T - 8.1) * 130)}) scale(${f2(1.4 * E.back(clamp((T - 8.1) / 0.3)))})" opacity="${f2(1 - E.in(clamp((T - 8.1 - 1) / 0.6)))}">${heartIcon(1)}</g>` : '';
  return { cam: push(focus(960, 700, 1.25), t, 3.2, 0.06), layers: [Lr(0.4, bokehBG(T, '#9cc4dc', '#f4e4c8', 3, '#fff6d0')), Lr(1, arm + heart + ghostMinus(T - 9.35, 905, 520, 1.2))] };
} });
// 2c: o cidadão com o "0" apagado tenta falar e leva a mão à garganta (voz travada)
SHOTS.push({ t0: 10.85, xf: 0.15, draw(t, T) {
  const c = cam3(330, 600, 500, 0), pc = P3(c, -500, 0, 260);
  const cit = { id: 'cidadao', X: -500, D: 260, s: 0.54, o: { t: T, face: 0.55, expr: (Math.sin(T * 5.5) > 0 && T < 13.2) ? 'o' : 'worried', mouth: 0.5, armR: 118, bendR: 132, armL: 40, bendL: 110, handL: 'open', holdL: wristTag({ n: 0, from: 0, tt: -1 }, { dim: 1, k: 0.42, dx: 4, dy: 38 }), lx: 0.6, headTilt: Math.sin(T * 7) * 2 } };
  const bub = `<g transform="translate(${f2(pc.x + 120 * pc.k)} ${f2(pc.y - 380 * pc.k * 0.54)}) scale(${f2(0.62 * E.back(clamp((T - 11.0) / 0.3)))})">${mutedBubble(T)}</g>`;
  return { cam: push(focus(pc.x + 40, pc.y - 100, 2.15, 1030), t, 2.5, 0.05), layers: [...backDay(t), Lr(1, street3D(T, { cam: c, seed: 12, people: [cit], crowd: 10, skyC: '#eaf2ee' }) + bub)] };
} });
// 2c-2: Polo olha para trás, sério (o cidadão, ao fundo, ainda sem voz)
SHOTS.push({ t0: 13.4, xf: 0.15, draw(t, T) {
  const c = cam3(330, 600, 500, 0), pb = P3(c, -470, 0, 200), pc = P3(c, 360, 0, 760);
  const cit = { id: 'cidadao', X: 360, D: 760, s: 0.52, o: { t: T, face: -0.6, expr: 'worried', mouth: 0.3 + 0.4 * Math.abs(Math.sin(T * 9)), armR: 118, bendR: 132, armL: 14, bendL: 40 } };
  const polo = { id: 'polo', X: -470, D: 200, s: 0.54, o: POLO({ t: T, face: 0.9, expr: 'neutral', lx: 1, ly: 0.1, headTilt: lerp(0, -5, E.inOut(clamp(t / 0.6))), armL: 10, bendL: 14, armR: 10, bendR: 14 }) };
  return { cam: push(focus(pb.x + 70, pb.y - 95, 2.0, 1030), t, 2.1, 0.05), layers: [...backDay(t), Lr(1, street3D(T, { cam: c, seed: 12, people: [polo, cit], crowd: 10, skyC: '#eaf2ee' }))] };
} });
// 2d: "por isso, aqui ninguém desperdiça" — Polo atravessa a rua (vista lateral), todos calados
SHOTS.push({ t0: 15.5, xf: 0.15, draw(t, T) {
  const px = lerp(380, 1300, E.inOut(clamp(t / 2.75))), polo = P_('polo', POLO({ x: px, y: 905, s: 0.62, t: T, side: true, face: 0.8, walk: T * 7.2, expr: 'neutral' }));
  return { cam: push(frameG(px, 905, 2.0, 1290), t, 2.75, 0.04), layers: [...backDay(t), ...sideStreet(T, t, { seed: 12, extra: polo, fg: false, avoidX: px })] };
} });
// 2e: "mas eu não tive cuidado" — Polo para e encara a câmera, culpado (close, fundo desfocado)
SHOTS.push({ t0: 18.25, xf: 0.15, draw(t, T) {
  const polo = P_('polo', POLO({ x: 960, y: 1180, s: 1.55, t: T, face: 0, expr: 'worried', lx: 0, ly: 0.2, headTilt: Math.sin(T * 1.3) * 2, armL: 8, bendL: 14, armR: 8, bendR: 14, mouth: talkW(T) }));
  return { cam: push(focus(960, 690, 1.55, 880), t, 1.5, 0.05), layers: [Lr(0.4, bokehBG(T, '#8aa8c8', '#e8d8c0', 5, '#fff2d0')), Lr(1, polo)] };
} });

// CENA 3 (0:19.7–0:28.5) — PRIMEIRO DESPERDÍCIO (3 → 2): parque ao entardecer
// 3a: Polo (17) empolgado espera; a namorada chega
SHOTS.push({ t0: 19.7, xf: 0.15, draw(t, T) {
  const R = RP, gx = lerp(380, 92, E.inOut(clamp(t / 2.1))), walking = t < 2.1;
  const pp = R.P(-85, 0, 430), gp = R.P(gx, 0, 430);
  const polo = { D: 430, svg: castShadow(pp, 1.1) + person('polo17', Y17({ x: pp.x, y: pp.y, s: pp.k * 0.98, t: T, side: true, face: 1, expr: 'happy', mouth: talkIv(T, 21.2, 22.4), armFront: 40 + Math.sin(T * 6) * 14 })) };
  const girl = { D: 430, svg: castShadow(gp, 1.1) + person('moca', { x: gp.x, y: gp.y, s: gp.k * 0.98, t: T, side: true, face: -1, walk: walking ? T * 7.5 : null, expr: 'happy' }) };
  return { cam: lerpCam(cf(R, 0, 430, 190, 1.45, 960), cf(R, 0, 430, 190, 1.7, 960), E.inOut(clamp(t / 2.8))), layers: [...backPark(t), Lr(1, parkSet(T, t, [polo, girl])), Lr(1.55, parkFG(T))] };
} });
// 3b: "eu te amo" no impulso — balão de coração (sai ao lado, nunca sobre o rosto)
SHOTS.push({ t0: 22.45, xf: 0.15, draw(t, T) {
  const R = RP, pp = R.P(-85, 0, 430), gp = R.P(92, 0, 430);
  const polo = { D: 430, svg: castShadow(pp, 1.1) + person('polo17', Y17({ x: pp.x, y: pp.y, s: pp.k * 0.98, t: T, side: true, face: 1, expr: 'joy', mouth: talkIv(T, 22.55, 23.3), armFront: 60 + Math.sin(T * 8) * 12 })) };
  const girl = { D: 430, svg: castShadow(gp, 1.1) + person('moca', { x: gp.x, y: gp.y, s: gp.k * 0.98, t: T, side: true, face: -1, expr: 'happy', blush: 1 }) };
  const bub = `<g transform="translate(${f2(pp.x - 70 * pp.k)} ${f2(pp.y - 330 * pp.k)}) scale(${f2(0.6)})">${loveBubble(T - 22.6, 0.9, -1)}</g>`;
  return { cam: push(cf(R, 0, 430, 205, 2.2, 960), t, 1.7, 0.05), layers: [...backPark(t), Lr(1, parkSet(T, t, [polo, girl]) + bub), Lr(1.55, parkFG(T))] };
} });
// 3c: ela vira de costas e vai embora pela perspectiva do caminho; Polo (de costas, em primeiro plano) fica olhando
SHOTS.push({ t0: 24.15, xf: 0.15, draw(t, T) {
  const R = RP, D = lerp(340, 2300, E.inOut(clamp(t / 2.0))), gp = R.P(lerp(40, 10, E.inOut(clamp(t / 2))), 0, D);
  const girl = { D, svg: castShadow(gp, 1) + person('moca', { x: gp.x, y: gp.y, s: gp.k * 0.98, t: T, back: true, walk: T * 7.8, armL: 14, armR: 14 }) };
  const pp = R.P(-110, 0, 150), polo = { D: 150, svg: castShadow(pp, 1.1) + person('polo17', Y17({ x: pp.x, y: pp.y, s: pp.k * 0.98, t: T, back: true, headTilt: -3, armL: 5, armR: 5 })) };
  return { cam: lerpCam(cf(R, -40, 600, 150, 1.5, 860), cf(R, -30, 700, 150, 1.65, 860), E.inOut(clamp(t / 2.0))), layers: [...backPark(t), Lr(1, parkSet(T, t, [girl, polo])), Lr(1.55, parkFG(T))] };
} });
// 3d: detalhe do pulso: 3 → 2  ("meu pulso caiu pra dois")
SHOTS.push({ t0: 26.2, xf: 0.15, draw(t, T) {
  const st = numState(PULSE_POLO, T), sway = Math.sin(T * 1.7) * 2;
  const arm = `<g transform="translate(960 770) rotate(${f2(sway)}) scale(1.12)">${wristArm(Object.assign({ num: numSwap(st, { t: T }), hand: 'fist', nk: 1.1 }, SLV.red))}</g>`;
  return { cam: push(focus(960, 700, 1.25), t, 1.4, 0.07), layers: [Lr(0.4, bokehBG(T, '#7a4a8a', '#f4a86a', 6, '#ffd890')), Lr(1, arm)] };
} });
// 3e: decepção — Polo (17) vê o caminho vazio
SHOTS.push({ t0: 27.6, xf: 0.15, draw(t, T) {
  const R = RP, pp = R.P(-20, 0, 360), sad = E.inOut(clamp(t / 0.6));
  const polo = { D: 360, svg: castShadow(pp, 1.1) + person('polo17', Y17({ x: pp.x, y: pp.y, s: pp.k * 0.98, t: T, face: 0.2, expr: 'sad', lx: 0.4, ly: 0.5, headTilt: 5 * sad, armL: 10, bendL: 12, armR: 10, bendR: 12 })) };
  return { cam: push(cf(R, -20, 360, 210, 1.85, 900), t, 1.0, 0.05), layers: [...backPark(t), Lr(1, parkSet(T, t, [polo])), Lr(1.55, parkFG(T))], tint: ['#6a5a9a', 0.1] };
} });

// CENA 4 (0:28.5–0:36) — SEGUNDO DESPERDÍCIO (2 → 1): café
const cafeChars = (R, T, o = {}) => {
  const pp = R.P(-150, 0, 372), fp = R.P(160, 0, 372), k = pp.k;
  return [
    { D: 395, svg: atP(R, -150, 395, chairBack()) }, { D: 395, svg: atP(R, 160, 395, chairBack()) },
    seatedAt(R, 'polo22', -150, 372, 108, Object.assign({ t: T, face: 0.7, expr: 'happy', mouth: talkIv(T, 29.6, 30.8), armR: o.noteOut ? 62 : 20, bendR: o.noteOut ? 50 : 70, holdR: o.noteOut ? noteNamed('', 0, { s: 0.7, rot: 10 }) : '' }, o.polo || {})),
    seatedAt(R, 'amigo', 160, 372, 108, Object.assign({ t: T, face: -0.7, expr: 'happy', mouth: o.friendEat ? 0.35 + 0.35 * Math.abs(Math.sin(T * 8)) : 0, armL: 52, bendL: 90, handL: 'fist', holdL: o.noPhone ? sandwich() : '', lx: 0.2 }, o.friend || {})),
    { D: 330, svg: atP(R, 0, 330, cafeTable(230)) },
    { D: 329, svg: atP(R, -20, 330, billSlip(), 180) }, { D: 329, svg: atP(R, 78, 330, mug('#fff6e8', 1, T), 178) }, { D: 329, svg: atP(R, -80, 330, mug('#e8a8b8', 0, T), 178) }
  ];
};
SHOTS.push({ t0: 28.55, xf: 0.15, draw(t, T) {
  const R = RC;
  return { cam: lerpCam(cf(R, 0, 360, 220, 1.5, 920), cf(R, 0, 360, 220, 1.8, 920), E.inOut(clamp(t / 2.7))), layers: [Lr(1, cafeSet(T, t, cafeChars(R, T, { friendEat: true, noPhone: true })))] };
} });
SHOTS.push({ t0: 31.35, xf: 0.15, draw(t, T) {   // Polo paga a conta com a nota de R$ 10; o amigo come sem olhar
  const R = RC, out = E.inOut(clamp(t / 0.7));
  return { cam: push(cf(R, 0, 360, 235, 2.2, 940), t, 1.7, 0.05), layers: [Lr(1, cafeSet(T, t, cafeChars(R, T, { noteOut: out > 0.4, friendEat: true, noPhone: true, polo: { armR: lerp(20, 62, out), bendR: lerp(70, 50, out) } })))] };
} });
SHOTS.push({ t0: 33.1, xf: 0.15, draw(t, T) {    // o amigo vai embora mexendo no celular, sem olhar para trás; Polo fica triste
  const R = RC, D = lerp(372, 640, E.inOut(clamp(t / 1.1))), X = lerp(160, 330, E.inOut(clamp(t / 1.1))), fp = R.P(X, 0, D);
  const friend = { D, svg: person('amigo', { x: fp.x, y: fp.y, s: fp.k * 0.98, t: T, back: true, walk: T * 8, armR: 70, bendR: 80, holdR: phoneIcon(), armL: 10 }) };
  const ch = cafeChars(R, T, { polo: { expr: 'sad', face: 0.3, lx: 0.6, ly: 0.4 } }).filter((e, i) => ![3].includes(i));
  return { cam: push(cf(R, 80, 380, 240, 1.7, 930), t, 1.2, 0.04), layers: [Lr(1, cafeSet(T, t, [...ch, friend]))] };
} });
SHOTS.push({ t0: 34.2, xf: 0.15, draw(t, T) {    // detalhe do pulso: 2 → 1  ("caiu pra um")
  const st = numState(PULSE_POLO, T), sway = Math.sin(T * 1.7) * 2;
  const arm = `<g transform="translate(960 770) rotate(${f2(sway)}) scale(1.12)">${wristArm(Object.assign({ num: numSwap(st, { t: T }), hand: 'fist', nk: 1.1 }, SLV.blue))}</g>`;
  return { cam: push(focus(960, 700, 1.25), t, 1.0, 0.07), layers: [Lr(0.4, bokehBG(T, '#c89a6a', '#f4e0b8', 7, '#fff0c0')), Lr(1, arm)] };
} });
SHOTS.push({ t0: 35.25, xf: 0.15, draw(t, T) {   // sozinho na mesa
  const R = RC, ch = cafeChars(R, T, { polo: { expr: 'sad', face: 0.1, lx: 0.5, ly: 0.6, headTilt: 5, mouth: 0 } }).filter((e, i) => i !== 3);
  return { cam: push(cf(R, -60, 360, 240, 1.85, 920), t, 0.9, 0.04), layers: [Lr(1, cafeSet(T, t, ch))], tint: ['#8a7a9a', 0.12] };
} });

// CENA 5 (0:36–0:54.4) — A TRAVA E A CLARA
// 5A: quarto/sala simples — Polo esconde o pulso com a manga ("1"), ansioso
SHOTS.push({ t0: 36.1, xf: 0.15, draw(t, T) {
  const R = RA, st = numState(PULSE_POLO, T);
  const polo = standAt(R, 'polo', -10, 430, POLO({ t: T, face: 0.3, expr: 'worried', lx: -0.5, ly: 0.5, headTilt: 3, armR: 15, bendR: -77, armL: 15, bendL: -77, holdR: wristTag(st, { t: T, k: 0.42, dx: 4, dy: -34 }) }));
  return { cam: push(cf(R, -10, 430, 210, 1.7, 940), t, 1.4, 0.05), layers: [Lr(1, roomA(T, t, [polo]))] };
} });
SHOTS.push({ t0: 37.4, xf: 0.15, draw(t, T) {    // close: a manga é puxada por cima do número
  const pull = E.inOut(clamp((t - 0.2) / 1.0)), st = numState(PULSE_POLO, T), sway = Math.sin(T * 2.4) * 1.6;
  const grab = `<g transform="translate(${f2(lerp(170, 112, E.out(clamp(t / 0.5))))} ${f2(lerp(86, -58, pull) + 24)}) rotate(-30)"><ellipse rx="64" ry="54" fill="#f4c4a1" stroke="${OL}" stroke-width="8"/><path d="M -50 -28 q 40 -22 88 -4" stroke="#c89a7a" stroke-width="5" fill="none"/></g>`;
  const arm = `<g transform="translate(960 770) rotate(${f2(sway)}) scale(1.12)">${wristArm({ num: glowNum(st.n, { t: T, glow: 1 - 0.7 * pull }), pull, hand: 'fist', nk: 1.1 })}${grab}</g>`;
  return { cam: push(focus(960, 700, 1.25), t, 2.1, 0.06), layers: [Lr(0.4, bokehBG(T, '#f4e2c6', '#d8b890', 8, '#fff6d8')), Lr(1, arm)] };
} });
SHOTS.push({ t0: 39.5, xf: 0.15, draw(t, T) {    // "anos depois, eu conheci a Clara": Clara entra pela porta com duas canecas
  const R = RA, door = E.inOut(clamp(t / 0.5)), D = lerp(735, 560, E.inOut(clamp((t - 0.3) / 1.6))), X = lerp(300, 150, E.inOut(clamp((t - 0.3) / 1.6)));
  const clara = standAt(R, 'clara', X, D, { t: T, face: -0.5, walk: t < 1.9 ? T * 7 : null, expr: 'happy', armR: 40, bendR: 70, holdR: mug('#fff6e8', 1, T), armL: 10 });
  const polo = standAt(R, 'polo', -150, 430, POLO({ t: T, face: 0.9, expr: 'surprised', lx: 1, armR: 8, bendR: 14, armL: 8, bendL: 14 }));
  return { cam: lerpCam(cf(R, 0, 480, 220, 1.35, 930), cf(R, 30, 470, 220, 1.5, 930), E.inOut(clamp(t / 2.6))), layers: [Lr(1, roomA(T, t, [clara, polo], { door }))] };
} });
// 5B: sala acolhedora à noite — Clara e Polo dividem um café simples
const sofaPair = (R, T, o = {}) => [
  seatedAt(R, 'polo', -215, 482, 108, POLO(Object.assign({ t: T, face: 0.55, expr: 'happy', armL: 38, bendL: 86, handL: 'fist', holdL: '', armR: 24, bendR: 70, lx: 0.5 }, o.polo || {}))),
  seatedAt(R, 'clara', -15, 482, 108, Object.assign({ t: T, face: -0.55, expr: 'happy', armR: 52, bendR: 80, handR: 'fist', holdR: mug('#fff6e8', 1, T).replace('<g>', '<g transform="translate(4 -6)">'), armL: 20, bendL: 70, lx: -0.5 }, o.clara || {}))
];
const livingShot = (R, T, t, items, o = {}) => ({ layers: [Lr(1, livingSet(T, t, items, o) + nightFinish(R, T, motes(T, 700, 380, 520, 560, 18, 11)))] });
SHOTS.push({ t0: 42.2, xf: 0.15, draw(t, T) {
  const R = RB, L = livingShot(R, T, t, sofaPair(R, T), {});
  return Object.assign({ cam: lerpCam(cf(R, -110, 470, 215, 1.35, 900), cf(R, -110, 470, 215, 1.6, 900), E.inOut(clamp(t / 4.7))) }, L);
} });
SHOTS.push({ t0: 46.95, xf: 0.15, draw(t, T) {   // "mas sempre que eu olhava pro número um...": Polo olha escondido o pulso
  const R = RB, st = numState(PULSE_POLO, T), gl = E.inOut(clamp((t - 0.6) / 0.8));
  const L = livingShot(R, T, t, sofaPair(R, T, { polo: { expr: 'worried', face: 0.2, lx: -0.3, ly: 0.9 * gl, headTilt: 4 * gl, armL: 55, bendL: 75, holdL: wristTag(st, { t: T, k: 0.4, dx: -8, dy: 36 }) }, clara: { face: 0.1, lx: 0.9, ly: 0.2, expr: 'happy' } }), {});
  return Object.assign({ cam: push(cf(R, -165, 482, 250, 2.1, 930), t, 3.6, 0.05) }, L);
} });
SHOTS.push({ t0: 50.55, xf: 0.15, draw(t, T) {   // detalhe: o "1" no pulso, hesitando
  const st = numState(PULSE_POLO, T), sway = Math.sin(T * 1.2) * 1.8, pl = 0.75 + 0.25 * Math.sin(T * 3);
  const arm = `<g transform="translate(960 770) rotate(${f2(sway)}) scale(1.12)">${wristArm({ num: glowNum(st.n, { t: T, glow: pl }), hand: 'open', nk: 1.1 })}</g>`;
  return { cam: push(focus(960, 700, 1.25), t, 1.5, 0.06), layers: [Lr(0.4, bokehBG(T, '#3a3a7a', '#e8a86a', 9, '#ffd890')), Lr(1, arm)] };
} });
SHOTS.push({ t0: 52.1, xf: 0.15, draw(t, T) {    // "mas se eu precisar depois?" — pensamento com o 1
  const R = RB, st = numState(PULSE_POLO, T);
  const pp = R.P(-215, 0, 482), th = `<g transform="translate(${f2(pp.x + 30 * pp.k)} ${f2(pp.y - 610 * pp.k)})">${thought(0, 0, 0.55 * pp.k * 1.4, glowNum(st.n, { t: T, k: 0.55 }), E.back(clamp(t / 0.3)))}</g>`;
  const L = livingShot(R, T, t, sofaPair(R, T, { polo: { expr: 'worried', face: 0.2, lx: 0.2, ly: 0.2, headTilt: -3, mouth: 0 }, clara: { face: -0.3, expr: 'happy' } }), {});
  L.layers.push(Lr(1, th));
  return Object.assign({ cam: push(cf(R, -150, 482, 255, 1.95, 950), t, 2.3, 0.05) }, L);
} });

// CENA 6 (0:54.4–1:06.5) — A VIRADA: Clara com o pulso zerado
const claraSofa = (R, T, o = {}) => seatedAt(R, 'clara', -120, 482, 108, Object.assign({ t: T, face: 0, expr: 'sad', lx: 0, ly: 0.9, headTilt: 4, armR: 36, bendR: 112, handR: 'open', holdR: wristTag({ n: 0, from: 0, tt: -1 }, { dim: 1, k: 0.42, dx: 10, dy: 34 }), armL: 14, bendL: 60 }, o));
SHOTS.push({ t0: 54.4, xf: 0.15, draw(t, T) {    // Polo chega em casa: entra pela porta e congela (nada na frente dele)
  const R = RB, door = E.inOut(clamp(t / 0.6)), p = clamp((t - 0.4) / 1.3), D = lerp(740, 520, E.inOut(p)), X = lerp(190, 190, p);
  const polo = standAt(R, 'polo', X, D, POLO({ t: T, face: -0.4, walk: p < 1 ? T * 7.4 : null, expr: p < 1 ? 'happy' : 'surprised', armR: 10, bendR: 14, armL: 10, bendL: 14, lx: -0.8 }));
  const L = livingShot(R, T, t, [polo, claraSofa(R, T)], { door });
  return Object.assign({ cam: lerpCam(cf(R, 20, 520, 230, 1.3, 930), cf(R, 40, 500, 230, 1.5, 930), E.inOut(clamp(t / 2.8))) }, L);
} });
SHOTS.push({ t0: 57.2, xf: 0.15, draw(t, T) {    // vê a Clara encarando o próprio pulso
  const R = RB, L = livingShot(R, T, t, [claraSofa(R, T)], {});
  return Object.assign({ cam: push(cf(R, -120, 482, 260, 2.4, 930), t, 1.3, 0.05) }, L);
} });
SHOTS.push({ t0: 58.45, xf: 0.15, draw(t, T) {   // close no pulso da Clara: "0" apagado, cinza
  const sway = Math.sin(T * 1.2) * 1.5, ap = E.inOut(clamp(t / 0.5));
  const arm = `<g transform="translate(960 770) rotate(${f2(sway)}) scale(1.12)">${wristArm(Object.assign({ num: glowNum(0, { t: T, dim: 1 }), hand: 'open', nk: 1.1 }, SLV.pink))}</g>`;
  return { cam: push(focus(960, 700, 1.25), t, 2.9, 0.06), layers: [Lr(0.4, bokehBG(T, '#202a58', '#c8884a', 10, '#ffd890')), Lr(1, arm)], tint: ['#4a5a9a', 0.1 * ap] };
} });
SHOTS.push({ t0: 61.35, xf: 0.15, draw(t, T) {   // Polo gela e pergunta (chapéu na mão, no peito)
  const R = RB, p0 = R.P(190, 0, 500);
  const polo = standAt(R, 'polo', 190, 500, POLO({ t: T, hat: undefined, face: -0.5, expr: 'worried', tense: true, lx: -0.8, ly: 0.1, mouth: talkW(T), armL: 80, bendL: 64, handL: 'fist', holdL: fedoraProp(-12), armR: 10, bendR: 14, headTilt: 3 }));
  const L = livingShot(R, T, t, [polo, claraSofa(R, T)], {});
  return Object.assign({ cam: push(cf(R, 120, 500, 245, 2.15, 930), t, 5.1, 0.05) }, L);
} });

// CENA 7 (1:06.5–1:22.6) — CLÍMAX: fala da Clara (plano médio fechado, zoom lento, luz quente, partículas)
const claraClose = (T, t, z0, z1, T0, T1, expr) => {
  const R = RB, st = numState(PULSE_CLARA, T), sm = 0.5 + 0.5 * Math.sin(T * 0.9);
  const p = R.P(-120, 0, 482), sc = p.k * 0.98, se = sc * 0.96;
  const clara = person('clara', { x: p.x, y: p.y - 108 * p.k + 104 * se, s: sc, t: T, face: 0.08, expr: 'soft', glisten: 1, lx: 0, ly: 0.05, headTilt: Math.sin(T * 0.8) * 2.2, mouth: 0, armR: 12, bendR: 30, armL: 12, bendL: 30 });
  const bgSvg = livingSet(T, t, [], { noSofa: true });
  const fx = R.P(-120, 330, 482);
  return { cam: lerpCam(cf(R, -120, 482, 262, z0, 900), cf(R, -120, 482, 262, z1, 900), clamp((T - T0) / (T1 - T0))),
    layers: [Lr(1, `<g filter="url(#fgBlur)">${bgSvg}</g>` + nightWash('#1c2a6a', 0.28)), Lr(1, `${atP(R, -120, 490, sofaBack(430, '#a8506a'))}${atP(R, -120, 482, sofaFront(430, '#a8506a'))}<g>${clara}</g>${atP(R, -120, 481, manta(160, -124))}${warmSpot(fx.x + 40, fx.y, 300 * p.k * 1.5, 0.3)}`), Lr(1.25, motes(T, 700, 300, 520, 700, 24, 13))] };
};
SHOTS.push({ t0: 66.5, xf: 0.15, draw(t, T) { return claraClose(T, t, 3.3, 3.95, 66.5, 82.6); } });
const claraWristShot = (t0) => ({ t0, xf: 0.15, draw(t, T) {
  const st = numState(PULSE_CLARA, T), sway = Math.sin(T * 1.7) * 2;
  const arm = `<g transform="translate(960 770) rotate(${f2(sway)}) scale(1.12)">${wristArm(Object.assign({ num: numSwap(st, { t: T }), hand: 'open', nk: 1.1 }, SLV.pink))}</g>`;
  return { cam: push(focus(960, 700, 1.25), t, 1.0, 0.07), layers: [Lr(0.4, bokehBG(T, '#2a2a6a', '#e8a86a', 11, '#ffd890')), Lr(1, arm)] };
} });
SHOTS.push(claraWristShot(70.3));
SHOTS.push({ t0: 71.35, xf: 0.15, draw(t, T) { return claraClose(T, t, 3.3, 3.95, 66.5, 82.6); } });
SHOTS.push(claraWristShot(73.2));
SHOTS.push({ t0: 74.25, xf: 0.15, draw(t, T) { return claraClose(T, t, 3.3, 3.95, 66.5, 82.6); } });
SHOTS.push(claraWristShot(76.95));
SHOTS.push({ t0: 78.0, xf: 0.15, draw(t, T) { return claraClose(T, t, 3.3, 3.95, 66.5, 82.6); } });

// CENA 8 (1:22.6–1:26.2) — O ABRAÇO E O ZERO (plano lateral limpo; nada na frente do casal; o número fica no braço, longe dos rostos)
SHOTS.push({ t0: 82.6, xf: 0.15, draw(t, T) {
  const R = RB, st = numState(PULSE_POLO, T), lean = E.inOut(clamp(t / 1.2)), sep = lerp(190, 128, lean);
  const pp = R.P(-sep / 2 - 40, 0, 400), cp = R.P(sep / 2 - 40, 0, 400), s = pp.k * 1.04, sc = cp.k * 0.94;
  const reach = lerp(10, 46, lean);
  const clara = person('clara', { x: cp.x, y: cp.y, s: sc, t: T, side: true, face: -1, expr: 'soft', glisten: 1, tilt: 3 * lean, armFront: reach, armBack: 30 });
  const polo = person('polo', { x: pp.x, y: pp.y, s, t: T, side: true, face: 1, expr: 'soft', lx: 0.6, ly: 0.4, tilt: -3 * lean, armFront: reach, armBack: 24 });
  const hx = pp.x + (7 + 44 + 52) * s, hy = pp.y - 168 * s;       // mão do Polo, nas costas/cintura da Clara
  const tag = `<g transform="translate(${f2(hx)} ${f2(hy + 22 * s)}) scale(${f2(s * 0.6)})">${numSwap(st, { t: T })}</g>`;
  const items = [{ D: 400, svg: castShadow(pp, 1) + clara + polo + tag }];
  return { cam: lerpCam(cf(R, -40, 400, 235, 1.7, 940), cf(R, -40, 400, 235, 2.0, 940), E.inOut(clamp(t / 3.4))), layers: [Lr(1, livingSet(T, t, items, { noSofa: true }) + nightFinish(R, T) + motes(T, 700, 380, 520, 560, 20, 14))] };
} });
// CENA 9 (1:26.2–fim) — ENCERRAMENTO: Polo olha para a câmera, calmo; pulso zerado; pergunta no topo
SHOTS.push({ t0: 86.2, xf: 0.15, draw(t, T) {
  const R = RB, st = numState(PULSE_POLO, T), pp = R.P(0, 0, 330), glow = pulse(T, 89.6, 0.8);
  const polo = person('polo', POLO({ x: pp.x, y: pp.y, s: pp.k * 1.0, t: T, face: 0, expr: 'calm', lx: 0, ly: 0.15, headTilt: Math.sin(T * 0.9) * 1.5, mouth: T > 89.4 ? talkW(T) : 0, armL: lerp(10, 82, E.inOut(clamp((t - 1.0) / 1.2))), bendL: lerp(14, 98, E.inOut(clamp((t - 1.0) / 1.2))), handL: 'fist', holdL: wristTag(st, { t: T, dim: 1, k: 0.55, dx: -62, dy: 30 }), armR: 8, bendR: 14 }));
  const ph = R.P(0, 0, 330), heart = T > 89.35 ? `<g transform="translate(${f2(ph.x + 125 * ph.k)} ${f2(ph.y - 300 * ph.k - 60 * E.out(clamp((T - 89.35) / 0.9)))}) scale(${f2(1.1 * E.back(clamp((T - 89.35) / 0.3)))})" opacity="${f2(1 - E.in(clamp((T - 89.9) / 0.5)))}">${heartIcon(1)}</g>` : '';
  const bg = `<g filter="url(#fgBlur)">${livingSet(T, t, [], {})}${nightFinish(R, T)}</g>`;
  const ap = E.out(clamp((t - 0.3) / 0.7)), over = `<g transform="translate(540 ${f2(372 - 14 * (1 - ap))}) scale(${f2(0.7 + 0.3 * E.back(clamp((t - 0.3) / 0.6)))})" opacity="${f2(ap)}"><text text-anchor="middle" y="0" font-family="Fredoka" font-weight="700" font-size="72" fill="#fff" stroke="#211c26" stroke-width="16" paint-order="stroke" stroke-linejoin="round">PRA QUEM VOCÊ</text><text text-anchor="middle" y="86" font-family="Fredoka" font-weight="700" font-size="72" fill="#ffd23f" stroke="#211c26" stroke-width="16" paint-order="stroke" stroke-linejoin="round">GUARDARIA O ÚLTIMO?</text></g>`;
  const end = clamp((T - 89.75) / 0.6);   // volta ao punho do gancho (loop)
  return { cam: push(focus(pp.x, pp.y - 242, 2.7, 977), t, 4.2, 0.04), layers: [Lr(1, bg), Lr(1, `<g>${castShadow(pp, 1)}${polo}${heart}</g>` + motes(T, 700, 380, 520, 520, 14, 15))], over };
} });
