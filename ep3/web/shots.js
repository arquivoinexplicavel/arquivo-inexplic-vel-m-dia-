// EP. 3 — "A Cidade Onde Tudo Se Paga com Memórias" (81,65 s, 2450 quadros). Cenários: biblioteca da Cidade do Polo (padrao/web/cidade/).
// Tempos de corte lidos do áudio (palavras em ep3/work/words.json). Cada cena: { t0, draw(t, T) } -> { cam, layers }.
const SHOTS = [];
const POLO = o => Object.assign({ hat: 'fedora', pocketNote: true }, o);
const C = (tod, T) => ({ timeOfDay: tod, t: T });
const sc = (local, tod, T, actors, o = {}) => CIDADE.layers(local, C(tod, T), Object.assign({ actors, actorY: CIDADE[local].vista.actorY }, o));
const scr = (tod, T, actors) => sc('rua', tod, T, actors, { actorY: RUA_Y });
const fx = (svg) => WL(1.0, svg);                                   // efeitos (esferas, fumaça, ícones) por cima do cenário
const headOf = p => ({ x: p.x, y: p.y + (-320 + (p.sit ? 110 - (p.sitH + 12) : 0)) * p.s });   // centro da cabeça do Polo (em pé ou sentado)
const pop = (T, t0, d = 0.3) => E.back(clamp((T - t0) / d));
const fade = (T, a, b) => clamp((b - T) / 0.25) * clamp((T - a) / 0.2);

// ---------- poses recorrentes ----------
const metroPolo = (T, o = {}) => person('polo', POLO(Object.assign({}, CIDADE.metro.vistaSentado.person, { t: T, face: 0, expr: 'neutral' }, o)));
const hospPolo = (T, o = {}) => person('polo', POLO(Object.assign({ x: 600, y: 1430, s: CIDADE.poloEscala('hospital', 1430), t: T, face: -0.7, expr: 'worried' }, o)));
const hospHead = () => ({ x: 600, y: 1430 - 320 * CIDADE.poloEscala('hospital', 1430) });

// ============ CENA 1 — GANCHO (mercado, entardecer) ============
const mercadoActors = (T, o = {}) => {
  const L = CIDADE.light(C('entardecer', T));
  return caixaMercado(L, T, 620) + person('polo', POLO(Object.assign({ x: 450, y: 1560, s: CIDADE.poloEscala('mercado', 1560), t: T, face: 0.8, expr: 'worried', armR: 62, handR: 'open', bendR: 20 }, o)));
};
const mercadoHead = { x: 450, y: 1560 - 320 * 0.92 };
SHOTS.push(
  { t0: 0.0, draw(t, T) {                                                       // já em ação: a esfera sai da cabeça rumo ao caixa; zoom-in rápido
    const z = lerp(1.55, 2.0, E.out(clamp(t / 1.6)));
    return { cam: CAM(640, 1400, z, 1200), layers: [...sc('mercado', 'entardecer', T, mercadoActors(T), { actorY: 1560 }),
      fx(orbFlight(T, -0.5, 1.9, { x: 500, y: 1120 }, { x: 960, y: 1260 }, { r: 34, arc: 30 }))] };
  } },
  { t0: 2.9, draw(t, T) {                                                       // close no Polo tenso; três esferas "sobrando" aparecem em "três"
    const z = lerp(2.3, 2.55, E.inOut(clamp(t / 3)));
    let o = ''; for (let i = 0; i < 3; i++) { const p = pop(T, 4.66 + i * 0.22); o += orb(590 + i * 46, 1275 - i * 6, 20, { t: T, ph: i, k: p }); }
    return { cam: CAM(500, 1300, z, 900), layers: [...sc('mercado', 'entardecer', T, mercadoActors(T, { expr: 'worried', armR: 8, handR: '' }), { actorY: 1560 }), fx(o)] };
  } },
);

// ============ CENA 2 — A REGRA ============
const cafeX = 560;
SHOTS.push(
  { t0: 5.9, draw(t, T) {                                                       // café: uma figurante paga (esfera vira fumaça); o Polo só observa; no fim o pan vai para a direita
    const p = person('polo', POLO({ x: cafeX + 40, y: 1500, s: CIDADE.poloEscala('cafe', 1500), t: T, face: -0.8, lx: -1, expr: 'neutral' }));
    const fx0 = cafeX - 230, fig = person('viz1', { x: fx0, y: 1480, s: CIDADE.poloEscala('cafe', 1480) * 0.95, t: T, face: -0.5, expr: 'neutral', armR: 40, handR: 'open' });
    const pan = 230 * E.in(inv(7.5, 8.45, T));
    const cup = `<g transform="translate(${fx0 - 110} ${1480 - 150 * 0.9 - 40 * (1 - pop(T, 6.3))}) scale(${f2(1.5 * pop(T, 6.3))})">${orb(0, 0, 36, { t: T, icon: ICO.cup })}</g>`;
    return { cam: CAM(cafeX - 110 + pan, 1280, 1.45, 1000), layers: [...sc('cafe', 'dia', T, fig + p), fx(cup + orbFlight(T, 6.75, 1.0, { x: fx0 + 20, y: 1080 }, { x: 200, y: 930 }, { r: 26, arc: -90 }))] };
  } },
);
// rua: Polo anda para a direita; o pan chega com a mesma direção do corte anterior
const RUA_Y = 1232;                                                          // à frente das árvores do meio-fio (y=1226): nunca tapam o Polo
const ruaPolo = (T, x, o = {}) => person('polo', POLO(Object.assign({ x, y: RUA_Y, s: CIDADE.poloEscala('rua', RUA_Y), t: T, face: 1, side: true, walk: T * 7, expr: 'neutral' }, o)));
const ruaCam = (px, z, off, y = 1100) => CAM(px + off, y, z, 960);
SHOTS.push(
  { t0: 8.45, draw(t, T) {                                                      // aniversário vira partículas
    const px = 420 + 170 * t, off = -120 * (1 - E.out(clamp(t / 1.2)));
    const ck = `<g transform="translate(${f2(px + 165)} 800) scale(${f2(1.6 * pop(T, 9.35))})">${ICO.cake}</g>`, ped = person('viz2', { x: px + 165, y: 1150, s: 0.58, t: T, face: 1, side: true, walk: T * 7, expr: 'neutral' });
    return { cam: CAM(px + off, 1060, 2.0, 900), layers: [...scr('dia', T, ped + ruaPolo(T, px)), fx((T < 10.0 ? ck : '') + dissolve(T, 10.0, 0.95, px + 165, 800, 1.6, ICO.cake))] };
  } },
  { t0: 11.0, draw(t, T) {                                                      // outra pessoa paga: a lembrança sai e some "para sempre"
    const px = 380 + 150 * t, mx = px + 160 + 20 * t, off = -120 * (1 - E.out(clamp(t / 1.0)));
    const mul = person('mulher', { x: mx, y: 1150, s: 0.55, t: T, face: 1, side: true, walk: T * 7.2, expr: 'neutral' });
    const hd = { x: mx, y: 1150 - 300 * 0.55 * 0.95 };
    return { cam: CAM(px + off, 1060, 2.0, 900), layers: [...scr('dia', T, mul + ruaPolo(T, px)), fx(orbFlight(T, 12.0, 1.4, { x: hd.x, y: hd.y - 70 }, { x: hd.x - 40, y: hd.y - 300 }, { r: 22, arc: -40, seed: 5 }))] };
  } },
  { t0: 14.7, draw(t, T) {                                                      // plano fechado: gente atrás segura esferas perto do peito
    const px = 330 + 150 * t, off = -90 * (1 - E.out(clamp(t / 1.0)));
    const ids = ['viz3', 'moca', 'viz1', 'senhora'], bk = ids.map((id, i) => { const x = px + [620, 480, -220, -400][i] - 120 * t; return person(id, { x, y: 1135, s: 0.56, t: T + i, face: -1, side: true, walk: T * 6.5 + i, expr: 'neutral' }) + orb(x - 22, 1135 - 150 * 0.56, 14, { t: T, ph: i }); });
    return { cam: ruaCam(px, 2.1, off, 1060), layers: [...scr('dia', T, bk.join('') + ruaPolo(T, px, { expr: 'neutral' })), fx('')] };
  } },
  { t0: 17.0, draw(t, T) {                                                      // Polo de frente olha sério; pessoas passam atrás com as esferas
    const ids = ['viz2', 'mulher', 'npc5', 'moca'], bk = ids.map((id, i) => { const x = [820, 980, 280, 120][i] - 60 * t; return person(id, { x, y: 1140, s: 0.56, t: T + i, face: -1, side: true, walk: T * 6.5 + i, expr: 'neutral' }) + orb(x - 22, 1140 - 150 * 0.56, 14, { t: T, ph: i }); });
    return { cam: CAM(540, 1040, 2.6 + 0.2 * t / 2.3, 1000), layers: scr('dia', T, bk.join('') + person('polo', POLO({ x: 540, y: RUA_Y, s: CIDADE.poloEscala('rua', RUA_Y), t: T, face: 0, expr: 'neutral' }))) };
  } },
);

// ============ CENA 3 — O PESO DA ESCOLHA (metrô, noite) ============
SHOTS.push(
  { t0: 19.3, draw(t, T) {                                                      // corte de luz: dia -> noite; a esfera sai da cabeça rumo ao painel
    const v = CIDADE.metro.vistaSentado, h = headOf(v.person);
    return { cam: CAM(540, 1250, 1.9 + 0.1 * t / 3.5, 1000), layers: [...sc('metro', 'noite', T, metroPolo(T, { expr: 'neutral' }), v.fg),
      fx(orbFlight(T, 21.0, 1.8, h, { x: 760, y: 520 }, { r: 28, arc: -160 }))] };
  } },
  { t0: 22.9, draw(t, T) {                                                      // o contador cai (HUD faz o overshoot)
    return { cam: CAM(540, 1270, 2.0 - 0.15 * t / 2.5, 960), layers: sc('metro', 'noite', T, metroPolo(T, { expr: T > 24.9 ? 'sad' : 'neutral' }), CIDADE.metro.vistaSentado.fg) };
  } },
  { t0: 25.4, draw(t, T) {                                                      // close: balão com a silhueta do amigo apaga
    const h = headOf(CIDADE.metro.vistaSentado.person), bx = h.x - 120, by = h.y - 205, a = clamp((T - 26.0) / 0.35) * (1 - clamp((T - 28.3) / 1.0));
    const bubble = `<g opacity="${f2(a)}" transform="translate(${f2(bx)} ${f2(by)}) scale(0.82) translate(${f2(-bx)} ${f2(-by)})"><circle cx="${f2(bx - 120)}" cy="${f2(by + 100)}" r="8" fill="#e8eefc"/><circle cx="${f2(bx - 92)}" cy="${f2(by + 68)}" r="12" fill="#e8eefc"/><ellipse cx="${f2(bx)}" cy="${f2(by)}" rx="78" ry="68" fill="#e8eefc" stroke="#b7c4e0" stroke-width="3"/>
      <g filter="url(#e3blur)" opacity=".75"><circle cx="${f2(bx)}" cy="${f2(by - 18)}" r="25" fill="#6a7aa8"/><path d="M ${f2(bx - 42)} ${f2(by + 52)} Q ${f2(bx)} ${f2(by + 6)} ${f2(bx + 42)} ${f2(by + 52)} Z" fill="#6a7aa8"/></g></g>`;
    return { cam: CAM(h.x + 10, h.y + 20, 2.2, 880), layers: [...sc('metro', 'noite', T, metroPolo(T, { expr: 'sad', tears: 0.0 }), CIDADE.metro.vistaSentado.fg), fx(ORB_DEFS + bubble + dissolve(T, 28.3, 1.0, bx, by, 1.0, '', { seed: 9 }))] };
  } },
  { t0: 29.6, draw(t, T) {                                                      // olha para o chão
    const h = headOf(CIDADE.metro.vistaSentado.person);
    return { cam: CAM(h.x, h.y + 70, 2.3 + 0.2 * t / 2.8, 900), layers: sc('metro', 'noite', T, metroPolo(T, { expr: 'neutral', ly: 1.2, headTilt: 7 }), CIDADE.metro.vistaSentado.fg) };
  } },
  { t0: 32.4, draw(t, T) {                                                      // firme e protetor: "as duas que sobraram eu nunca vou gastar"
    const h = headOf(CIDADE.metro.vistaSentado.person);
    return { cam: CAM(h.x, h.y + 40, 2.5, 900), layers: [...sc('metro', 'noite', T, metroPolo(T, { expr: 'neutral', ly: 0.6, headTilt: 3 }), CIDADE.metro.vistaSentado.fg), fx(orb(h.x + 150, h.y + 90, 24, { t: T, ph: 1, k: pop(T, 32.8) }) + orb(h.x + 190, h.y + 150, 24, { t: T, ph: 2, k: pop(T, 33.0) }))] };
  } },
);

// ============ CENA 4 — RE-HOOK (metrô, noite) ============
SHOTS.push(
  { t0: 35.45, draw(t, T) {                                                      // o trem chega: farol cresce no túnel
    const g = E.out(clamp(t / 2.0)), fl = `<g opacity="${f2(0.15 + 0.55 * g)}"><circle cx="540" cy="740" r="${f2(60 + 380 * g)}" fill="url(#e3glow)"/><circle cx="540" cy="740" r="${f2(16 + 60 * g)}" fill="#fff3d0"/></g>`;
    return { cam: CAM(540, 1240, 1.7 + 0.1 * t / 2.0, 1000), layers: [...sc('metro', 'noite', T, metroPolo(T, { expr: 'neutral', face: 0.3 }), CIDADE.metro.vistaSentado.fg), fx(ORB_DEFS + fl)] };
  } },
  { t0: 37.45, draw(t, T) {                                                      // corte seco: celular vibrando, luz fria no rosto arregalado
    const h = headOf(CIDADE.metro.vistaSentado.person);
    return { cam: CAM(h.x, h.y + 70, 3.0 + 0.25 * t / 2.4, 860), layers: [...sc('metro', 'noite', T, metroPolo(T, { expr: 'surprised', face: 0 }), CIDADE.metro.vistaSentado.fg),
      fx(coldLight(h.x, h.y + 60, 260, 0.6) + phone(h.x, h.y + 330, T, { buzz: true, k: 0.85 }))] };
  } },
);

// ============ CENA 5 — O SACRIFÍCIO (hospital, noite) ============
const orbPos = (T, base, i, extra = 0) => ({ x: base.x + 135 + i * 14, y: base.y - 5 + i * 105 - extra + Math.sin(T * 2 + i) * 8 });
SHOTS.push(
  { t0: 39.9, draw(t, T) {
    const polo = avoDeitado(T, { sleep: 1 }) + hospPolo(T, { expr: 'worried' });
    return { cam: CAM(340, 1200, 1.3 + 0.1 * t / 3.4, 960), layers: sc('hospital', 'noite', T, polo, { actorY: 1430 }) };
  } },
  { t0: 43.3, draw(t, T) {                                                       // a receita brilha em âmbar
    const q = clamp(t / 0.3);
    return { cam: CAM(540, 960, 1.0 + 0.12 * E.out(clamp(t / 4.2)), 960), layers: [WL(1.0, receita(T, E.out(q)))] };
  } },
  { t0: 47.5, draw(t, T) {                                                       // risada e cozinha: duas esferas ao lado do Polo
    const h = hospHead(), o1 = orbPos(T, h, 0), o2 = orbPos(T, h, 1);
    return { cam: CAM(h.x - 20, h.y + 70, 2.2, 900), layers: [...sc('hospital', 'noite', T, avoDeitado(T, { sleep: 1 }) + hospPolo(T, { expr: 'sad', tears: 0.35 }), { actorY: 1430 }),
      fx(orb(o1.x, o1.y, 30, { t: T, k: pop(T, 48.24), icon: ICO.smile }) + orb(o2.x, o2.y, 30, { t: T, ph: 2, k: pop(T, 48.94), icon: ICO.cup }))] };
  } },
  { t0: 50.8, draw(t, T) {                                                       // plano aberto: as duas esferas brilham ao lado do Polo, o avô dorme
    const h = hospHead(), o1 = orbPos(T, h, 0), o2 = orbPos(T, h, 1);
    return { cam: CAM(350, 1150, 1.35, 960), layers: [...sc('hospital', 'noite', T, avoDeitado(T, { sleep: 1 }) + hospPolo(T, { expr: 'sad', tears: 0.35 }), { actorY: 1430 }),
      fx(orb(o1.x, o1.y, 28, { t: T, icon: ICO.smile, k: 1 + 0.25 * pulse(T, 52.4, 0.5) }) + orb(o2.x, o2.y, 28, { t: T, ph: 2, icon: ICO.cup, k: 1 + 0.25 * pulse(T, 52.6, 0.5) }))] };
  } },
  { t0: 53.3, draw(t, T) {                                                       // olha o rosto do avô, respira fundo, fecha os olhos, assente
    const h = hospHead(), br = pulse(T, 55.5, 0.7), close = clamp((T - 55.55) / 0.2) * (1 - clamp((T - 57.0) / 0.25)), nod = pulse(T, 56.95, 0.3) * 9;
    const o1 = orbPos(T, h, 0), o2 = orbPos(T, h, 1);
    return { cam: CAM(h.x - 10, h.y + 80, 2.5 + 0.15 * br, 900), layers: [...sc('hospital', 'noite', T, avoDeitado(T, { sleep: 1 }) + hospPolo(T, { expr: 'sad', tears: 0.45, face: -0.8, lx: -1, blink: close, headTilt: nod }), { actorY: 1430 }),
      fx(orb(o1.x, o1.y, 30, { t: T, icon: ICO.smile }) + orb(o2.x, o2.y, 30, { t: T, ph: 2, icon: ICO.cup }))] };
  } },
  { t0: 57.45, draw(t, T) {                                                       // as esferas sobem juntas; ZERO atrás do Polo
    const h = hospHead(), up = E.inOut(clamp((T - 57.6) / 2.0)), z0 = 60.54, sA = T < 59.4, sB = T < z0;
    const o1 = orbPos(T, h, 0, 380 * up), o2 = orbPos(T, h, 1, 420 * up);
    const zero = T >= z0 ? `<g transform="translate(${h.x} ${h.y - 105}) scale(${f2(E.back(clamp((T - z0) / 0.35)))})"><text text-anchor="middle" y="0" font-family="Fredoka" font-weight="700" font-size="180" fill="#ffb347" stroke="#2a1608" stroke-width="22" paint-order="stroke" stroke-linejoin="round" opacity="${f2(clamp((T - z0) / 0.2))}">ZERO</text></g>` : '';
    const z = lerp(2.0, 1.75, E.inOut(clamp(t / 4.3)));
    return { cam: CAM(h.x - 10, h.y - 130, z, 900), layers: [...sc('hospital', 'noite', T, avoDeitado(T, { sleep: 1 }) + zero + hospPolo(T, { expr: 'sad', tears: 0.45, face: -0.5, blink: T < 58.4 ? 1 : 0 }), { actorY: 1430 }),
      fx((sA ? orb(o1.x, o1.y, 30, { t: T, icon: ICO.smile }) : '') + (sB ? orb(o2.x, o2.y, 30, { t: T, ph: 2, icon: ICO.cup }) : '') + puffs(T, 59.4, orbPos(T, h, 0, 380).x, orbPos(T, h, 0, 380).y, { seed: 3, spread: 90 }) + puffs(T, z0, orbPos(T, h, 1, 420).x, orbPos(T, h, 1, 420).y, { seed: 4, spread: 90 }))] };
  } },
);

// ============ CENA 6 — PAYOFF (hospital, dia) ============
SHOTS.push(
  { t0: 61.75, draw(t, T) {                                                      // manhã: o avô acorda e sorri
    const open = clamp((T - 63.1) / 0.5), smile = clamp((T - 64.9) / 0.5);
    return { cam: CAM(340, 1200, 1.3 + 0.08 * t / 4.15, 960), layers: sc('hospital', 'dia', T, avoDeitado(T, { sleep: 1 - open, expr: smile > 0.3 ? 'happy' : 'neutral' }) + hospPolo(T, { expr: 'sad', tears: 0.3, face: -0.7 }), { actorY: 1430 }) };
  } },
  { t0: 65.9, draw(t, T) {                                                       // close do avô falando "Polo, meu neto, você está aí"
    const m = (T > 67.1 && T < 69.0) ? 0.12 + 0.22 * Math.abs(Math.sin((T - 67.1) * 11)) : 0;
    return { cam: CAM(150, 1180, 3.0, 900), layers: sc('hospital', 'dia', T, avoDeitado(T, { sleep: 0, expr: 'happy', mouth: m }) + hospPolo(T, { expr: 'sad', tears: 0.3, face: -0.7 }), { actorY: 1430 }) };
  } },
  { t0: 69.5, draw(t, T) {                                                       // Polo marejado, sobrancelhas confusas/tristes
    const h = hospHead();
    return { cam: CAM(h.x - 20, h.y + 120, 1.9 + 0.2 * t / 2.7, 900), layers: sc('hospital', 'dia', T, avoDeitado(T, { sleep: 0, expr: 'happy' }) + hospPolo(T, { expr: 'sad', tears: 0.7, face: -0.45, headTilt: -4 }), { actorY: 1430 }) };
  } },
  { t0: 72.2, draw(t, T) {
    const h = hospHead();
    return { cam: CAM(h.x - 20, h.y + 70, 2.7 + 0.2 * t / 2.7, 900), layers: sc('hospital', 'dia', T, hospPolo(T, { expr: 'sad', tears: 0.95, face: -0.2, headTilt: -6 }), { actorY: 1430 }) };
  } },
  { t0: 74.9, draw(t, T) {                                                       // "Desculpa, senhor, a gente se conhece?"
    const h = hospHead();
    return { cam: CAM(h.x - 10, h.y + 60, 2.9, 900), layers: sc('hospital', 'dia', T, hospPolo(T, { expr: 'sad', tears: 0.95, face: -0.1, headTilt: -7 }), { actorY: 1430 }) };
  } },
);

// ============ CENA 7 — ENCERRAMENTO (rua, entardecer) ============
SHOTS.push(
  { t0: 78.35, draw(t, T) {                                                      // Polo do peito pra cima, calmo; título no topo (HUD)
    return { cam: CAM(540, RUA_Y - 483 * CIDADE.poloEscala('rua', RUA_Y), 780 / (247 * CIDADE.poloEscala('rua', RUA_Y)) * (1 + 0.05 * t / 3.3), 470), layers: scr('entardecer', T, person('polo', POLO({ x: 540, y: RUA_Y, s: CIDADE.poloEscala('rua', RUA_Y), t: T, face: 0, expr: 'neutral', blink: 0.1, ly: 0.1, headTilt: -3 }))) };
  } },
);
