/* shots.js v2 — "Polo e a Cidade dos Bordões": cortes na batida (112 bpm), planos de ~0,8–2,1 s.
   beat(base, partes): cada parte = [oitavos, camA, camB, legenda, overrides]. Tweens [a,b] seguem o progresso do "beat" inteiro,
   então o movimento é contínuo entre cortes. Legenda: "*" = palavra de impacto. snd = [[nome, tLocal, ganho]]. */
(function (G) {
const BPM = 112, E8 = 60 / BPM / 2, SCALE = 1.15;
const P = o => Object.assign({ k: 'polo', view: 'side', y: 720, s: 1, pose: 'idle', mood: 'neutral', flip: false }, o);
const N = (k, o) => Object.assign({ k, view: 'three', y: 720, s: 1, pose: 'idle', mood: 'neutral', flip: true }, o);
const BUS = { sc: 1.6, y: 840 };
const busP = (x, open, drv) => [Object.assign({ type: 'bus', x }, BUS, { drv: Object.assign({ open: open || 0, look: [-1, 0] }, drv || {}) })];
const C = (x, y, z) => [x, y, z];
const out = [];
function beat(base, parts) {
  const ns = parts.map(p => Math.max(3, Math.round(p[0] * SCALE))), total = ns.reduce((a, b) => a + b, 0); let cum = 0;
  parts.forEach((p, i) => {
    const sh = Object.assign({ ease: 'out', camEase: 'out' }, base, p[4] || {});
    sh.d = ns[i] * E8; sh.cam = [...p[1], ...p[2]]; sh.cap = p[3] ? [].concat(p[3]) : [];
    if (!sh.range) sh.range = [cum / total, (cum + ns[i]) / total];
    cum += ns[i]; out.push(sh);
  });
}
const RUN = { ease: 'lin' };

/* ================= ATO 1 — rua de dia: o último ônibus ================= */
beat({ scene: 'rua', tod: 0, ease: 'lin', actors: [P({ x: [420, 800], pose: 'run', mood: 'panic', sweat: true })], props: busP([1150, 1330]), fx: [{ type: 'speed', dir: -1 }] }, [
  [4, C(680, 600, 0.8), C(760, 600, 0.86), 'Último ônibus', { shake: 2, id: 'a1_wide', snd: [['bus_start', 0, 1]] }],
  [3, C(560, 692, 3.0), C(640, 692, 3.0), '', { id: 'a1_pes' }],
  [3, C(1000, 690, 1.3), C(1080, 690, 1.4), 'do dia.', { id: 'a1_roda', actors: [] }],
  [4, C(745, 500, 2.5), C(790, 500, 2.6), '', { id: 'a1_rosto', actors: [P({ x: [420, 800], view: 'three', pose: 'run', mood: 'panic', sweat: true })] }],
]);
beat({ scene: 'rua', tod: 0, props: busP(1150) }, [
  [4, C(705, 560, 1.7), C(705, 555, 1.9), 'Polo só queria', { id: 'a2_ofega', actors: [P({ x: 700, view: 'three', pose: 'pant', mood: 'tired', sweat: true })], snd: [['pant', 0, 1]] }],
  [3, C(722, 480, 5.2), C(722, 478, 5.8), 'uma coisa:', { id: 'a2_olho', actors: [P({ x: 700, view: 'three', pose: 'pant', mood: ['tired', 'worry'] })] }],
  [5, C(900, 540, 1.2), C(960, 515, 1.5), '*ir pra casa.', { id: 'a2_casa', actors: [P({ x: 900, view: 'back', pose: 'pointUp' })], props: [], snd: [['hope', 0.1, 0.8]] }],
]);
beat({ scene: 'rua', tod: 0, actors: [] }, [
  [4, C(1250, 640, 1.5), C(1330, 640, 1.9), 'O motorista', { id: 'a3_bus', props: busP(1150, 0, { mood: 'neutral' }) }],
  [4, C(1368, 640, 2.6), C(1368, 640, 3.0), 'abriu a janela', { id: 'a3_janela', props: busP(1150, [0, 1], { mood: 'neutral' }), snd: [['window', 0.25, 1]] }],
  [3, C(1368, 636, 3.4), C(1368, 636, 3.6), 'e perguntou:', { id: 'a3_olha', props: busP(1150, 1, { mood: 'smirk' }) }],
  [6, C(1368, 638, 3.9), C(1368, 636, 4.4), '*VAI PA ONDE?', { id: 'a3_vaipaonde', props: busP(1150, 1, { mood: 'dead', talk: true }), flash: 0.3, shake: 3, snd: [['honk', 0.05, 1], ['boing', 0.5, 0.6]] }],
]);
beat({ scene: 'rua', tod: 0, props: busP(1150, 1, { mood: 'dead' }) }, [
  [4, C(765, 500, 2.2), C(765, 505, 2.6), 'Pra casa,', { id: 'a4_pra', actors: [P({ x: 760, pose: 'shout', mood: ['worry', 'shout'], react: [0.15, -0.22] })] }],
  [3, C(780, 490, 3.1), C(780, 492, 3.4), 'ué!', { id: 'a4_ue', actors: [P({ x: 760, pose: 'shout', mood: 'shout' })], fx: [{ type: 'burst', actor: 0, t0: 0.02 }], snd: [['boom', 0.02, 0.7]] }],
]);
beat({ scene: 'rua', tod: 0, ease: 'in', props: busP([1150, 2750]), fx: [{ type: 'dust', bus: 0 }] }, [
  [7, C(980, 590, 0.85), C(1050, 590, 0.85), 'O ônibus', { id: 'a5_vai', actors: [P({ x: 760, pose: 'sad', mood: 'sad' })], shake: 5, snd: [['bus_leave', 0, 1]] }],
  [4, C(780, 520, 1.9), C(780, 520, 2.2), 'foi embora.', { id: 'a5_sad', actors: [P({ x: 760, pose: 'sad', mood: 'sad' })], props: [], fx: [], snd: [['sigh', 0.3, 0.8]] }],
]);
beat({ scene: 'rua', tod: 0, props: [] }, [
  [5, C(800, 600, 1.0), C(800, 590, 1.12), 'Então Polo', { id: 'a6_costas', whip: 0.1, actors: [P({ view: 'back', x: 800, y: [720, 690], s: [1, 0.72], pose: 'walk' })], range: [0, 1], tod: [0, 0.2], ease: 'lin' }],
  [4, C(500, 600, 1.0), C(900, 600, 1.0), 'foi a pé.', { id: 'a6_pe', actors: [P({ x: [500, 900], pose: 'walk', mood: 'happy' })], range: [0, 1], tod: [0.2, 0.35], ease: 'lin' }],
]);

/* ================= ATO 2 — feira: Sanduíche-iche e "Um pouco mais" ================= */
beat({ scene: 'feira', tod: 1.0, ease: 'lin', actors: [P({ x: [300, 900], pose: 'walk', mood: 'happy' })] }, [
  [4, C(470, 585, 1.0), C(560, 585, 1.05), 'No caminho,', { id: 'b1_chega', whip: 0.12, whipDir: -1 }],
  [4, C(1000, 560, 0.78), C(1100, 560, 0.82), 'uma feira.', { id: 'b1_vista' }],
]);
beat({ scene: 'feira', tod: 1.0, actors: [] }, [
  [4, C(1130, 525, 1.5), C(1130, 520, 1.7), 'Um vendedor', { id: 'b2_vend', actors: [N('vendedor', { x: 1130, mood: ['neutral', 'smirk'], look: [-1, 0] })] }],
  [3, C(1132, 470, 2.6), C(1132, 470, 2.9), 'gritou:', { id: 'b2_inspira', actors: [N('vendedor', { x: 1130, mood: ['neutral', 'shout'], inhale: [0, 1], look: [-1, 0] })], snd: [['inhale', 0, 0.8]] }],
  [4, C(1135, 475, 3.0), C(1135, 470, 3.4), '*SANDUÍCHE-ICHE!', { id: 'b2_grito1', actors: [N('vendedor', { x: 1130, pose: 'shout', mood: 'shout', talk: true })], shake: 7, flash: 0.3, fx: [{ type: 'burst', actor: 0, t0: 0.02 }], snd: [['boom', 0.02, 1], ['shout_voice', 0.02, 0.9]] }],
  [3, C(780, 520, 1.9), C(790, 520, 2.1), '', { id: 'b2_reage', actors: [P({ x: 780, mood: ['neutral', 'shock'], react: [0.05, -0.3] })] }],
  [4, C(780, 520, 2.0), C(800, 520, 2.2), 'Polo recusou.', { id: 'b2_recusa', actors: [P({ x: 780, pose: 'noway', mood: 'tired' })] }],
  [5, C(1135, 478, 3.7), C(1135, 474, 4.4), '*SANDUÍCHE-ICHE-ICHE!', { id: 'b2_grito2', actors: [N('vendedor', { x: 1130, pose: 'shout', mood: 'shout', talk: true })], shake: 9, flash: 0.35, fx: [{ type: 'burst', actor: 0, t0: 0.02, col: '#FFD27A' }], snd: [['boom', 0.02, 1], ['shout_voice', 0.02, 1]] }],
]);
beat({ scene: 'feira', tod: 1.0, ease: 'lin', actors: [P({ x: [1250, 1950], pose: 'run', mood: 'panic', sweat: true })], fx: [{ type: 'speed', dir: -1 }] }, [
  [4, C(1400, 600, 1.0), C(1700, 600, 1.0), 'Polo saiu', { id: 'b3_foge' }],
  [3, C(1690, 690, 3.0), C(1900, 690, 3.0), 'correndo.', { id: 'b3_pes' }],
]);
beat({ scene: 'feira', tod: 1.0, actors: [] }, [
  [4, C(2020, 535, 1.35), C(2030, 535, 1.5), 'Perguntou pra', { id: 'b4_dupla', actors: [P({ x: 1950 }), N('senhora', { x: 2095, mood: 'smirk', look: [-1, 0] })] }],
  [3, C(2098, 500, 2.8), C(2098, 500, 3.1), 'uma senhora:', { id: 'b4_senhora', actors: [N('senhora', { x: 2095, mood: ['smirk', 'happy'], look: [-1, 0] })] }],
  [4, C(1955, 515, 2.3), C(1965, 515, 2.6), 'Falta muito', { id: 'b4_pergunta', actors: [P({ x: 1950, pose: 'talk', mood: 'worry' })] }],
  [3, C(1960, 500, 2.9), C(1965, 500, 3.2), 'pra chegar?', { id: 'b4_pergunta2', actors: [P({ x: 1950, pose: 'talk', mood: 'worry' })] }],
  [6, C(2095, 500, 3.0), C(2095, 500, 3.6), '*UM POUCO MAIS.', { id: 'b4_umpouco', actors: [N('senhora', { x: 2095, pose: 'idle', talk: true, mood: ['happy', 'dead'], look: [-1, 0] })], snd: [['bonk', 0.1, 0.7]] }],
]);
beat({ scene: 'feira', tod: [1.0, 1.8], ease: 'lin', actors: [P({ x: [2000, 2700], pose: 'walk', mood: 'tired' })] }, [
  [5, C(2150, 595, 1.0), C(2400, 595, 1.0), 'Andou.', { id: 'b5_anda' }],
  [4, C(2480, 690, 3.0), C(2620, 690, 3.0), 'Andou.', { id: 'b5_pes' }],
]);
beat({ scene: 'feira', tod: 1.9, actors: [] }, [
  [4, C(2705, 515, 2.3), C(2715, 515, 2.6), 'Falta muito?', { id: 'b6_pergunta', actors: [P({ x: 2700, pose: 'talk', mood: 'sad' })] }],
  [6, C(2840, 500, 3.0), C(2840, 500, 3.6), '*UM POUCO MAIS.', { id: 'b6_umpouco', actors: [N('senhora', { x: 2840, talk: true, mood: 'dead', look: [-1, 0] })], snd: [['bonk', 0.1, 0.7]] }],
]);
beat({ scene: 'feira', tod: 2.0, actors: [P({ view: 'three', x: 2700, pose: 'dead', mood: 'confused', tilt: 0.1 })], fx: [{ type: 'equ', actor: 0 }] }, [
  [4, C(2710, 520, 1.6), C(2710, 505, 2.0), 'Polo ficou', { id: 'b7_confuso', flash: 0.25, snd: [['scratch', 0, 1], ['ding', 0.3, 0.6]] }],
  [5, C(2705, 490, 2.7), C(2705, 485, 3.1), 'confuso.', { id: 'b7_confuso2', snd: [['ding', 0.1, 0.6], ['ding', 0.4, 0.6]] }],
]);

/* ================= ATO 3 — praça à noite: "Ata." ================= */
beat({ scene: 'praca', tod: 2, ease: 'lin', actors: [P({ x: [300, 620], pose: 'walk', mood: 'tired' })] }, [
  [5, C(500, 560, 0.8), C(620, 560, 0.85), 'Chegou numa praça,', { id: 'c1_chega', whip: 0.12 }],
  [4, C(780, 380, 0.8), C(760, 300, 0.85), 'de noite.', { id: 'c1_lua', actors: [] }],
]);
const FISC = (o) => N('fiscal', Object.assign({ view: 'three', flip: false, x: 1000, pose: 'type', mood: 'dead', look: [1, 0.8] }, o || {}));
beat({ scene: 'praca', tod: 2, actors: [] }, [
  [4, C(1000, 520, 1.6), C(1000, 515, 1.9), 'Um fiscal', { id: 'c2_fiscal', actors: [FISC()], snd: [['keys', 0, 0.8]] }],
  [4, C(1020, 545, 2.4), C(1030, 550, 2.8), 'olhava a tela.', { id: 'c2_tela', actors: [FISC()], snd: [['keys', 0, 0.8]] }],
  [4, C(900, 535, 1.4), C(905, 535, 1.65), 'Polo explicou', { id: 'c2_explica', actors: [P({ x: 790, pose: 'talk', mood: 'worry' }), FISC()] }],
  [3, C(825, 515, 2.0), C(830, 515, 2.2), 'tudo:', { id: 'c2_g1', actors: [P({ x: 790, pose: 'gest', mood: 'worry' })] }],
  [3, C(825, 500, 2.8), C(830, 500, 3.0), 'o ônibus,', { id: 'c2_g2', actors: [P({ x: 790, pose: 'gest', mood: 'panic' })] }],
  [3, C(815, 520, 2.1), C(835, 520, 2.3), 'a feira,', { id: 'c2_g3', actors: [P({ x: 790, pose: 'gest', mood: 'panic' })], shake: 2 }],
  [4, C(810, 505, 2.5), C(820, 500, 2.8), 'a senhora...', { id: 'c2_g4', actors: [P({ x: 790, pose: 'gest', mood: ['panic', 'sad'] })] }],
  [4, C(1000, 490, 2.6), C(1000, 488, 2.9), 'O fiscal', { id: 'c2_vira', actors: [FISC({ flip: true, pose: 'idle', look: [-1, 0.3] })] }],
  [6, C(1000, 482, 3.2), C(1000, 480, 3.7), '*ATA.', { id: 'c2_ata', actors: [FISC({ flip: true, pose: 'idle', talk: true, look: [-1, 0.3] })], snd: [['bonk', 0.1, 1], ['tss', 0.25, 0.7]] }],
  [4, C(800, 500, 2.6), C(800, 495, 3.0), 'Só isso?', { id: 'c2_soisso', actors: [P({ x: 790, pose: 'sad', mood: 'shock', react: [0.05, -0.3] })], shake: 3, snd: [['boom', 0.05, 0.6]] }],
  [5, C(800, 600, 1.3), C(800, 590, 1.45), 'Polo sentou.', { id: 'c2_senta', actors: [P({ x: 800, pose: 'sit', mood: 'sad' })], snd: [['thud', 0.15, 0.8], ['trombone', 0.3, 0.8]] }],
  [4, C(840, 705, 3.3), C(830, 700, 3.5), 'Cansado.', { id: 'c2_pes', actors: [P({ x: 800, pose: 'sit', mood: 'tired' })] }],
  [5, C(815, 495, 2.7), C(815, 500, 3.0), 'Será que ele', { id: 'c2_tri', actors: [P({ x: 800, pose: 'sit', mood: 'sad', tear: true })] }],
  [4, C(815, 495, 3.2), C(815, 497, 3.6), 'ia voltar?', { id: 'c2_tri2', actors: [P({ x: 800, pose: 'sit', mood: 'sad', tear: true })] }],
]);

/* ================= ATO 4 — a luzinha e a casa ================= */
beat({ scene: 'estrada', tod: 2, actors: [] }, [
  [6, C(1000, 565, 1.0), C(1500, 560, 1.15), 'Aí, lá longe...', { id: 'd1_dolly', whip: 0.12, snd: [['hope', 0.3, 0.7]] }],
  [4, C(1650, 545, 1.4), C(2100, 550, 1.9), '*uma luzinha.', { id: 'd1_luz' }],
]);
beat({ scene: 'estrada', tod: 2, actors: [] }, [
  [4, C(1500, 495, 2.8), C(1500, 492, 3.1), 'Era a casa', { id: 'd2_olho', actors: [P({ view: 'three', x: 1500, pose: 'dead', mood: ['dead', 'shock'], look: [1, -0.3] })], snd: [['jingle_up', 0.2, 0.8]] }],
  [3, C(1505, 480, 5.0), C(1505, 478, 5.4), 'dele.', { id: 'd2_olho2', actors: [P({ view: 'three', x: 1500, pose: 'dead', mood: ['shock', 'happy'], look: [1, -0.3] })] }],
]);
beat({ scene: 'estrada', tod: 2, ease: 'lin', actors: [P({ x: [800, 2350], pose: 'run', mood: 'joy' })], fx: [{ type: 'speed', dir: -1 }] }, [
  [5, C(1000, 625, 1.0), C(1400, 625, 1.0), 'Polo correu', { id: 'd3_corre' }],
  [3, C(1640, 692, 3.0), C(1780, 692, 3.0), '', { id: 'd3_pes' }],
  [4, C(1900, 625, 1.0), C(2300, 625, 1.0), 'como nunca.', { id: 'd3_corre2' }],
]);
beat({ scene: 'casa', tod: 2, ease: 'lin', actors: [P({ x: [800, 1235], pose: 'walk', mood: 'happy' })], extra: { luz: 0, porta: 0 } }, [
  [5, C(1100, 575, 0.9), C(1240, 575, 0.95), 'Chegou', { id: 'd4_chega', whip: 0.12 }],
  [4, C(1290, 560, 1.4), C(1330, 560, 1.6), 'na porta.', { id: 'd4_porta' }],
]);
beat({ scene: 'casa', tod: 2, actors: [], extra: { luz: 0, porta: 0 } }, [
  [4, C(1330, 560, 1.7), C(1385, 560, 2.1), 'Um bilhete:', { id: 'd5_bil1', actors: [P({ view: 'three', x: 1250, pose: 'dead', mood: 'shock', look: [1, 0] })] }],
  [6, C(1410, 578, 4.6), C(1410, 578, 5.4), '*JÁ VOLTO.', { id: 'd5_bil2', flash: 0.2, snd: [['paper', 0, 0.9], ['boing', 0.4, 0.6]] }],
  [5, C(1258, 490, 2.7), C(1258, 495, 2.95), 'Tinha sido', { id: 'd5_ele', actors: [P({ view: 'three', x: 1250, pose: 'dead', mood: 'dead', look: [0, 0] })] }],
  [4, C(1258, 480, 3.3), C(1258, 482, 3.6), 'ele mesmo.', { id: 'd5_ele2', actors: [P({ view: 'three', x: 1250, pose: 'dead', mood: ['dead', 'smirk'], look: [0, 0] })] }],
]);
beat({ scene: 'casa', tod: 2, ease: 'lin', actors: [P({ view: 'back', x: [1330, 1400], y: [720, 708], s: [1, 0.92], pose: 'walk' })], extra: { luz: 0, porta: [0, 1] } }, [
  [5, C(1400, 565, 1.6), C(1400, 560, 1.3), 'Mas dessa vez,', { id: 'd6_abre', snd: [['door', 0.3, 1]] }],
  [4, C(1400, 560, 1.3), C(1400, 540, 1.0), 'ele entrou.', { id: 'd6_entra', snd: [['jingle_up', 0.1, 0.9]] }],
]);
beat({ scene: 'casa', tod: 2, extra: { luz: 1, porta: 0 }, actors: [P({ x: 1565, y: 566, s: 0.42, view: 'three', pose: 'wave', mood: 'happy' })] }, [
  [6, C(1480, 520, 1.7), C(1450, 570, 0.95), 'Em casa.', { id: 'd7_casa', whip: 0.1, snd: [['light_on', 0.1, 1]] }],
  [5, C(1440, 540, 2.4), C(1500, 520, 3.0), '*Finalmente.', { id: 'd7_final', fx: [{ type: 'sparkle', actor: 0 }], snd: [['jingle_final', 0, 1]] }],
  [6, C(1350, 600, 0.78), C(1350, 600, 0.82), '*VAI PA ONDE?', { id: 'd7_loop', actors: [P({ x: 1565, y: 566, s: 0.42, view: 'three', pose: 'idle', mood: 'happy' })], props: busP([-300, 2800], 0, { talk: true, mood: 'dead' }), snd: [['honk', 0.9, 1], ['bus_pass', 0, 1]], range: [0, 1], ease: 'lin' }],
]);

let acc = 0; out.forEach(s => { s.t0 = acc; acc += s.d; });
G.SHOTS = out; G.TOTAL = acc; G.E8 = E8; G.BPM = BPM;
})(window);
