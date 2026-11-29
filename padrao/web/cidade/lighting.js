// CIDADE DO POLO — iluminação (timeOfDay: 'dia' | 'entardecer' | 'noite').
// Regras:
//  • Nada de overlay bege/cinza opaco lavando a tela: cada cor do cenário passa por L.c() (virada de tom por cor).
//  • Noite = ambiente azul-escuro + cones/poças de luz QUENTE saindo de postes, janelas e abajures.
//  • Contornos de cenário = mesma cor 15% mais escura (L.edge), nunca preto. O traço preto é só do Polo.
//  • Sem verde em nenhum objeto (chroma key): a folhagem usa ocre, coral e vinho (FOLHAGEM).
// Plano de coordenadas: tela 9:16 em px (1080×1920). Camadas: fundo 20%, meio 60%, ação 100% (ver index.js).
const CIDADE = {
  versao: 1,
  TIMES: ['dia', 'entardecer', 'noite'],
  LOCAIS: ['rua', 'praca', 'cafe', 'apartamento', 'beco'],
  PARALAXE: { fundo: 0.2, meio: 0.6, acao: 1.0 },
  W: 1080, H: 1920,
};

// folhagem sem verde: [base, luz, sombra]
const FOLHAGEM = [
  ['#d9a23a', '#f2c765', '#b07a22'],   // ocre
  ['#e0735a', '#f59a82', '#b8523d'],   // coral
  ['#8c2f4a', '#b04a68', '#6a1f37'],   // vinho
];

(function () {
  const rgbLum = h => { const [r, g, b] = hex2rgb(h); return 0.299 * r + 0.587 * g + 0.114 * b; };
  const grayOf = h => { const v = rgbLum(h); return rgb2hex([v, v, v]); };

  const PRESETS = {
    dia: {
      night: 0, dusk: 0, lamp: 0,
      sky: [[0, '#6cb2ea'], [0.55, '#b7dcf4'], [1, '#eef8fd']],
      haze: '#dcecf6', hazeFar: '#bcd8ee',
      tone: c => mix(c, '#fff4dc', 0.05),
      shadow: { dx: 0.30, dy: 0.07, op: 0.20, col: '#2c2c58' },
      beam: 0.16, beamCol: '#fffbe6', warm: '#ffe9b0',
      glass: ['#9fcdee', '#e3f2fb'], winLit: 0,
    },
    entardecer: {
      night: 0, dusk: 1, lamp: 0.65,
      sky: [[0, '#4b3f88'], [0.36, '#c4608a'], [0.68, '#f59a5c'], [1, '#ffd9a0']],
      haze: '#f6b27e', hazeFar: '#c97a9c',
      tone: c => mix(mix(c, '#ff9a54', 0.22), '#46224a', 0.10),
      shadow: { dx: -1.05, dy: 0.20, op: 0.26, col: '#4a1f50' },
      beam: 0.22, beamCol: '#ffc480', warm: '#ffc77a',
      glass: ['#f2a67e', '#ffe0b0'], winLit: 0.35,
    },
    noite: {
      night: 1, dusk: 0, lamp: 1,
      sky: [[0, '#070b24'], [0.55, '#141c4e'], [1, '#2b3472']],
      haze: '#26306a', hazeFar: '#1c2458',
      // gradação azul (não é filtro cinza): luminância da cor → rampa azul-marinho → azul-lunar, mantendo 18% do matiz original
      tone: c => mix(mix('#0a1036', '#4b60b4', Math.min(1, Math.pow(rgbLum(c) / 255, 1.05) * 0.70)), c, 0.18),
      shadow: { dx: 0, dy: 0, op: 0, col: '#0a0e2a' },
      beam: 0, beamCol: '#ffd9a0', warm: '#ffcf7a',
      glass: ['#202a63', '#2d3a7a'], winLit: 1,
    },
  };

  const cache = {};
  CIDADE.light = function (ctx) {
    const tod = (ctx && ctx.timeOfDay) || 'dia';
    if (!PRESETS[tod]) throw new Error('timeOfDay inválido: ' + tod + ' (use dia | entardecer | noite)');
    if (!cache[tod]) {
      const P = PRESETS[tod];
      cache[tod] = Object.assign({ tod }, P, {
        c: c => P.tone(c),                                  // cor do cenário já virada para o horário
        edge: c => mix(P.tone(c), '#000000', 0.15),          // contorno: mesma cor, 15% mais escura
        raw: c => c,
      });
    }
    return Object.assign({ t: (ctx && ctx.t) || 0 }, cache[tod]);
  };

  // ---------- definições compartilhadas (gradientes e texturas sutis) ----------
  CIDADE.defs = function (L) {
    const r = rng(7);
    let grain = '', wood = '', conc = '', rug = '', brick = '';
    for (let i = 0; i < 110; i++) grain += `<circle cx="${f2(r() * 160)}" cy="${f2(r() * 160)}" r="${f2(0.5 + r() * 0.9)}" fill="${r() < 0.5 ? '#000' : '#fff'}" opacity="${f2(0.05 + r() * 0.07)}"/>`;
    for (let i = 0; i < 9; i++) { const y = 4 + i * 7 + r() * 3; wood += `<path d="M 0 ${f2(y)} C 60 ${f2(y - 3)} 130 ${f2(y + 4)} 220 ${f2(y)}" stroke="#4a2a12" stroke-width="${f2(0.8 + r() * 0.8)}" fill="none" opacity="${f2(0.07 + r() * 0.08)}"/>`; }
    wood += `<ellipse cx="${f2(40 + r() * 120)}" cy="${f2(10 + r() * 40)}" rx="9" ry="3.5" fill="none" stroke="#4a2a12" stroke-width="1" opacity="0.14"/>`;
    for (let i = 0; i < 9; i++) conc += `<ellipse cx="${f2(90 + r() * 140)}" cy="${f2(90 + r() * 140)}" rx="${f2(30 + r() * 55)}" ry="${f2(18 + r() * 34)}" fill="url(#cgBlot${r() < 0.5 ? 'D' : 'L'})"/>`;
    for (let i = 0; i < 60; i++) conc += `<circle cx="${f2(r() * 320)}" cy="${f2(r() * 320)}" r="${f2(0.5 + r() * 0.8)}" fill="${r() < 0.5 ? '#000' : '#fff'}" opacity="${f2(0.05 + r() * 0.06)}"/>`;
    for (let i = 0; i < 70; i++) rug += `<circle cx="${f2(r() * 40)}" cy="${f2(r() * 40)}" r="${f2(0.6 + r() * 0.7)}" fill="${r() < 0.5 ? '#000' : '#fff'}" opacity="${f2(0.07 + r() * 0.08)}"/>`;
    brick = `<path d="M 0 0 H 64 M 0 16 H 64 M 0 32 H 64" stroke="#fff" stroke-width="1.4" opacity="0.10"/><path d="M 0 1.6 H 64 M 0 17.6 H 64" stroke="#000" stroke-width="1" opacity="0.07"/><path d="M 32 0 V 16 M 0 16 V 32 M 64 16 V 32" stroke="#fff" stroke-width="1.2" opacity="0.08"/>`;
    const wc = L.warm;
    return `<defs>
  <linearGradient id="cgShadeV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.13"/><stop offset="0.45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.17"/></linearGradient>
  <linearGradient id="cgShadeH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0.12"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.16"/></linearGradient>
  <pattern id="cgGrain" patternUnits="userSpaceOnUse" width="160" height="160">${grain}</pattern>
  <pattern id="cgWood" patternUnits="userSpaceOnUse" width="220" height="64">${wood}</pattern>
  <radialGradient id="cgBlotD"><stop offset="0" stop-color="#000" stop-opacity="0.07"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="cgBlotL"><stop offset="0" stop-color="#fff" stop-opacity="0.09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <pattern id="cgConc" patternUnits="userSpaceOnUse" width="320" height="320">${conc}</pattern>
  <pattern id="cgRug" patternUnits="userSpaceOnUse" width="40" height="40">${rug}</pattern>
  <pattern id="cgBrick" patternUnits="userSpaceOnUse" width="64" height="32">${brick}</pattern>
  <radialGradient id="cgShadow"><stop offset="0" stop-color="${L.shadow.col}" stop-opacity="0.55"/><stop offset="0.6" stop-color="${L.shadow.col}" stop-opacity="0.25"/><stop offset="1" stop-color="${L.shadow.col}" stop-opacity="0"/></radialGradient>
  <linearGradient id="cgCast" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${L.shadow.col}" stop-opacity="${L.night ? 0.30 : 0.9}"/><stop offset="1" stop-color="${L.shadow.col}" stop-opacity="0"/></linearGradient>
  <linearGradient id="cgCastL" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${L.shadow.col}" stop-opacity="${L.night ? 0.30 : 0.9}"/><stop offset="1" stop-color="${L.shadow.col}" stop-opacity="0"/></linearGradient>
  <linearGradient id="cgAOUp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.shadow.col}" stop-opacity="0"/><stop offset="1" stop-color="${L.shadow.col}" stop-opacity="${L.night ? 0.5 : 0.34}"/></linearGradient>
  <linearGradient id="cgAO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.shadow.col}" stop-opacity="${L.night ? 0.5 : 0.38}"/><stop offset="1" stop-color="${L.shadow.col}" stop-opacity="0"/></linearGradient>
  <linearGradient id="cgGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.glass[0]}"/><stop offset="1" stop-color="${L.glass[1]}"/></linearGradient>
  <linearGradient id="cgGlassLit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6a8"/><stop offset="1" stop-color="#ffb866"/></linearGradient>
  <radialGradient id="cgGlow"><stop offset="0" stop-color="${wc}" stop-opacity="0.62"/><stop offset="0.45" stop-color="${wc}" stop-opacity="0.24"/><stop offset="1" stop-color="${wc}" stop-opacity="0"/></radialGradient>
  <linearGradient id="cgCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${wc}" stop-opacity="0.70"/><stop offset="0.6" stop-color="${wc}" stop-opacity="0.22"/><stop offset="1" stop-color="${wc}" stop-opacity="0"/></linearGradient>
  <linearGradient id="cgConeUp" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${wc}" stop-opacity="0.60"/><stop offset="0.6" stop-color="${wc}" stop-opacity="0.18"/><stop offset="1" stop-color="${wc}" stop-opacity="0"/></linearGradient>
  <linearGradient id="cgBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.beamCol}" stop-opacity="${f2(L.beam * 2.6)}"/><stop offset="1" stop-color="${L.beamCol}" stop-opacity="0"/></linearGradient>
  <linearGradient id="cgHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.haze}" stop-opacity="0"/><stop offset="1" stop-color="${L.haze}" stop-opacity="${L.night ? 0.55 : 0.7}"/></linearGradient>
 </defs>`;
  };

  // céu em gradiente (cobre y0..y1) + astro (sol / lua) + estrelas
  CIDADE.ceu = function (L, x0, y0, x1, y1, o = {}) {
    const stops = L.sky.map(([k, c]) => `<stop offset="${k}" stop-color="${c}"/>`).join('');
    let s = `<defs><linearGradient id="cgSky${o.id || ''}" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient></defs><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="url(#cgSky${o.id || ''})"/>`;
    const sx = o.astroX != null ? o.astroX : 760, sy = o.astroY != null ? o.astroY : 330;
    const r = rng(11);
    if (L.night) {
      for (let i = 0; i < 70; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0) * 0.7; s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(0.8 + r() * 1.5)}" fill="#fff6dc" opacity="${f2(0.35 + r() * 0.5)}"/>`; }
      s += `<defs><radialGradient id="cgLua${o.id || ''}"><stop offset="0" stop-color="#b8c8ff" stop-opacity="0.45"/><stop offset="0.4" stop-color="#9fb4ff" stop-opacity="0.16"/><stop offset="1" stop-color="#9fb4ff" stop-opacity="0"/></radialGradient></defs><circle cx="${sx}" cy="${sy}" r="260" fill="url(#cgLua${o.id || ''})"/><circle cx="${sx}" cy="${sy}" r="46" fill="#f4f1e2"/><circle cx="${sx - 14}" cy="${sy - 8}" r="9" fill="#dcd8c6" opacity="0.7"/><circle cx="${sx + 12}" cy="${sy + 14}" r="6" fill="#dcd8c6" opacity="0.6"/>`;
    } else if (L.dusk) {
      const ay = o.astroY != null ? o.astroY : 760;
      s += `<defs><radialGradient id="cgSolD${o.id || ''}"><stop offset="0" stop-color="#ffd69a" stop-opacity="0.75"/><stop offset="0.35" stop-color="#ffb878" stop-opacity="0.32"/><stop offset="1" stop-color="#ffb878" stop-opacity="0"/></radialGradient></defs><circle cx="${sx}" cy="${ay}" r="560" fill="url(#cgSolD${o.id || ''})"/><circle cx="${sx}" cy="${ay}" r="92" fill="#fff0c4"/>`;
    } else {
      s += `<defs><radialGradient id="cgSolL${o.id || ''}"><stop offset="0" stop-color="#fffbe8" stop-opacity="0.7"/><stop offset="0.4" stop-color="#fffbe8" stop-opacity="0.25"/><stop offset="1" stop-color="#fffbe8" stop-opacity="0"/></radialGradient></defs><circle cx="${sx}" cy="${sy}" r="420" fill="url(#cgSolL${o.id || ''})"/><circle cx="${sx}" cy="${sy}" r="64" fill="#fffef2"/>`;
    }
    return s;
  };

  // nuvens suaves (sem contorno)
  CIDADE.nuvens = function (L, t, x0, x1, ys, o = {}) {
    const r = rng(o.seed || 5); let s = '';
    const col = L.night ? '#3a4688' : L.dusk ? '#f7b394' : '#ffffff', op = L.night ? 0.35 : L.dusk ? 0.75 : 0.85;
    ys.forEach((y, i) => {
      const w = 220 + r() * 220, x = x0 + ((r() * (x1 - x0) + t * (8 + i * 3)) % (x1 - x0));
      s += `<g opacity="${op}" fill="${col}"><ellipse cx="${f2(x)}" cy="${y}" rx="${f2(w * 0.5)}" ry="${f2(w * 0.12)}"/><ellipse cx="${f2(x - w * 0.18)}" cy="${f2(y - w * 0.09)}" rx="${f2(w * 0.26)}" ry="${f2(w * 0.12)}"/><ellipse cx="${f2(x + w * 0.16)}" cy="${f2(y - w * 0.06)}" rx="${f2(w * 0.22)}" ry="${f2(w * 0.1)}"/></g>`;
    });
    return s;
  };
})();
