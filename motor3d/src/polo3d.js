// Polo 2D oficial (person() de padrao/web/characters2.js) rasterizado como textura nítida em um card 3D.
// O desenho do Polo NÃO é alterado: o SVG é gerado pelo mesmo person() do motor SVG e só trocamos o
// destino (um <canvas> que vira CanvasTexture num plano com alphaTest). A sombra, a luz e o volume vêm do mundo 3D.
import * as THREE from 'three';
import { celPass } from './anime.js';   // estilo anime (opt-in)

// Caixa do desenho em unidades 2D do Polo (origem = pé, y negativo = para cima). Cobre braços abertos e chapéu.
export const BOX = { x0: -200, y0: -480, w: 400, h: 510 };
export const M_POR_UNID = 1.75 / 462;   // Polo (com chapéu) ≈ 1,75 m de altura no mundo 3D
let _cache = null;
const PX = 3;                            // pixels de textura por unidade 2D (1200 x 1530)

const _fontB64 = async () => {
  const buf = await (await fetch('../padrao/web/fonts/fredoka-latin-700-normal.woff2')).arrayBuffer();
  let s = ''; const u = new Uint8Array(buf);
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
};

// Os padrões de tecido/jeans/pele vivem em _pat() dentro de padrao/web/main.js (que também roda o compositor
// de legendas, então não dá para carregar o arquivo). Extraímos só a função _pat e filtramos os 3 padrões do Polo.
async function carregarPadroes() {
  const src = await (await fetch('../padrao/web/main.js')).text();
  const i = src.indexOf('function _pat()'), j = src.indexOf('const DEFS');
  if (i < 0 || j < 0) throw new Error('motor3d: _pat() não encontrada em padrao/web/main.js');
  const all = new Function('rng', src.slice(i, j) + '\nreturn _pat();')(rng);
  const pick = id => { const m = all.match(new RegExp(`<pattern id="${id}"[\\s\\S]*?</pattern>`)); if (!m) throw new Error('padrão ausente: ' + id); return m[0]; };
  return ['pFabric', 'pSkin', 'pDenim'].map(pick).join('\n');
}

export class Polo3D {
  static modoV3 = false;   // Visual v3: ver materiais_pbr.js / visual_v3.js
  static anime = null;     // estilo anime (cel-shading + rim light): { sombra, rim, ... } ver anime.js; só age quando desenhar() recebe `luz`
  // opts.box = recorte do desenho em unidades 2D; opts.px = pixels de textura por unidade; opts.sombra = projeta sombra
  static async criar(opts = {}) { const p = new Polo3D(); await p.init(opts); return p; }

  async init(opts = {}) {
    this.box = opts.box || BOX; this.px = opts.px || PX;
    this.id = opts.id || 'polo';                                                   // personagem do CAST2 (Ep. 4: 'pai')
    this.defaults = opts.defaults || { hat: 'fedora', pocketNote: true };          // padrão do Polo; outros personagens passam os seus
    _cache = _cache || { defs: await carregarPadroes(), font: await _fontB64() };
    this.defs = _cache.defs; this.font = _cache.font;
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.box.w * this.px; this.canvas.height = this.box.h * this.px;
    this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 8;
    this.tex.generateMipmaps = true;
    this.tex.minFilter = THREE.LinearMipmapLinearFilter;

    const k = M_POR_UNID, W = this.box.w * k, H = this.box.h * k;
    const geo = new THREE.PlaneGeometry(W, H);
    // origem do 3D = pé do Polo: o plano vai de y=-(30*k) até y=+(480*k)
    geo.translate(0, H / 2 - (this.box.h + this.box.y0) * k, 0);
    // normais inclinadas para cima/frente: o card "recebe" luz de poste vindo de cima (truque padrão 2.5D)
    const n = geo.attributes.normal;
    for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0.5, 0.866);

    const mat = new THREE.MeshLambertMaterial({
      map: this.tex, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide,
      emissive: 0xffffff, emissiveMap: this.tex, emissiveIntensity: opts.emissivo ?? 0.08,   // nunca fica ilegível no escuro
    });
    // a sombra projetada segue a silhueta do Polo (recorte pelo alpha da textura)
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData.cartao = true;   // cartão de personagem: a checagem de zona livre ignora (não é obstáculo de cenário)
    mesh.castShadow = opts.sombra !== false; mesh.receiveShadow = false; mesh.customDepthMaterial = depth;
    this.mesh = mesh;
    this.group = new THREE.Group();   // posição no mundo + yaw
    this.pivot = new THREE.Group();   // roll / pulo / flip
    this.pivot.add(mesh); this.group.add(this.pivot);
    // Visual v3 (opt-in: Polo3D.modoV3 = true antes de criar o cartão). O desenho 2D não muda; só a integração com a luz do mundo:
    //  - reflectivity 0: o Lambert também recebe scene.environment no three r187, e o Polo 2D não pode virar espelho;
    //  - o cartão deixa de projetar sombra e quem projeta é o "caster" (mesma silhueta recortada pelo alpha, invisível na imagem) que
    //    GIRA para a luz dominante (main.js → colocar): a sombra no chão é a silhueta cheia do Polo, alinhada ao sol/poste, mesmo com o
    //    cartão de perfil para a luz (um plano visto de lado projetaria só uma risca).
    if (Polo3D.modoV3) {
      mat.reflectivity = 0;
      // o Polo NÃO passa pelo ACES do mundo (ACES dessatura/clareia e descaracterizaria o 2D: moletom #FFC928, pele): tone mapping Neutral próprio
      // (o mesmo do v2, que é identidade abaixo de 0,76) com exposição por cena (exposicaoV3).
      this.uExpo = { value: 1 }; mat.toneMapped = false;
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.uPoloExpo = this.uExpo;
        sh.fragmentShader = `uniform float uPoloExpo;
vec3 poloNeutral(vec3 color){ color *= uPoloExpo; const float SC = 0.76; const float DS = 0.15; float x = min(color.r, min(color.g, color.b)); float off = x < 0.08 ? x - 6.25 * x * x : 0.04; color -= off;
  float peak = max(color.r, max(color.g, color.b)); if (peak < SC) return color; float d = 1. - SC; float np = 1. - d * d / (peak + d - SC); color *= np / peak; float g = 1. - 1. / (DS * (peak - np) + 1.); return mix(color, vec3(np), g); }
` + sh.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb = poloNeutral(gl_FragColor.rgb);');
      };
      if (opts.sombra !== false) {
        mesh.castShadow = false;
        const caster = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
        caster.castShadow = true; caster.receiveShadow = false; caster.customDepthMaterial = depth; caster.frustumCulled = false; caster.userData.cartao = true;
        this.pivot.add(caster); this.caster = caster;
      }
    }
    this._img = new Image();
  }

  exposicaoV3(v) { if (this.uExpo) this.uExpo.value = v; }

  // Desenha uma pose do Polo (opções do person()) na textura. Assíncrono: o decode do SVG é assíncrono.
  async desenhar(d, extra = '', luz = null) {
    globalThis.__piscarOff = !!d.semPiscar;   // Motor Cinema v2: pose de olhos arregalados desliga o piscar (ver fluidez.js); sem cinema o autoBlink original ignora isto
    const body = person(d.castId || this.id, Object.assign({ shadow: false, x: 0, y: 0, s: 1 }, this.defaults, d));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${this.box.w * this.px}" height="${this.box.h * this.px}" viewBox="${this.box.x0} ${this.box.y0} ${this.box.w} ${this.box.h}">` +
      `<defs><style>@font-face{font-family:'Fredoka';font-weight:700;src:url(data:font/woff2;base64,${this.font}) format('woff2')}</style>${this.defs}</defs>${body}${extra}</svg>`;
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    const img = this._img; img.src = url;
    await img.decode();
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.drawImage(img, 0, 0);
    if (Polo3D.anime && luz) celPass(this.canvas, this.ctx, Object.assign({}, Polo3D.anime, { lx: luz[0], ly: luz[1], px: this.px }));   // anime: 1 sombra dura + rim dourada, só no cartão
    URL.revokeObjectURL(url);
    this.tex.needsUpdate = true;
    return svg.length;
  }
}

// ---------------------------------------------------------------------------------------------------------
// Atuação do Polo (função pura do tempo) — mundo 3D em metros. Rua ao longo do eixo X, calçada em z≈-3.
// ---------------------------------------------------------------------------------------------------------
export const ATO = {
  x0: -2.3, xStop: 0.15, z: -3.1,
  tStop: 1.9, tDecel: 1.35,      // anda a velocidade constante até 1,35 s, freia até parar em 1,9 s
  tFlip0: 1.95, tFlip1: 2.45,    // vira para a câmera (flip de papel, estilo Paper Mario)
};
const smooth = u => u * u * (3 - 2 * u);
const env = (t, a, b, r = 0.07) => clamp((t - a) / r) * clamp((b - t) / r);   // 0→1→0 com rampa curta

export function poloEstado(t) {
  const L = ATO.xStop - ATO.x0, dd = ATO.tStop - ATO.tDecel;
  const v0 = L / (ATO.tDecel + dd / 2);
  const dist = (() => {
    if (t <= ATO.tDecel) return v0 * t;
    const u = Math.min(t, ATO.tStop) - ATO.tDecel;
    return v0 * ATO.tDecel + v0 * (0.5 * u + 0.5 * (dd / Math.PI) * Math.sin(Math.PI * u / dd));
  })();
  const speed = t < ATO.tDecel ? 1 : t < ATO.tStop ? 0.5 + 0.5 * Math.cos(Math.PI * (t - ATO.tDecel) / dd) : 0;
  const cycles = 3.25;                      // termina em fase π/2 (as duas pernas no chão, passo aberto)
  const fase = 2 * Math.PI * cycles * dist / L;
  const x = ATO.x0 + dist, z = ATO.z;

  const st = { x, z, fase, view: 'side', yaw: 0, hop: 0, roll: 0, sx: 1, sy: 1, d: null };

  if (t < ATO.tFlip0) {
    // ---- andando (vista lateral) ----
    st.d = { side: true, face: 1, walk: fase, t, expr: 'neutral',
      tilt: 3.2 * speed, headTilt: 3.4 * Math.sin(fase + 0.9) * (0.4 + 0.6 * speed), squash: 0.018 * Math.sin(2 * fase) * speed,
      ly: -0.15, mouth: 0 };
    st.roll = 1.4 * Math.sin(fase) * speed * Math.PI / 180;       // balanço de papel
    st.yaw = 0.07 * Math.sin(fase) * speed;
    st.hop = 0.012 * Math.abs(Math.sin(fase)) * speed;
    return st;
  }

  if (t < ATO.tFlip1) {
    // ---- flip: vira de lado para a câmera, com pulinho ----
    const u = smooth((t - ATO.tFlip0) / (ATO.tFlip1 - ATO.tFlip0));
    const th = u * Math.PI;
    st.hop = 0.2 * Math.sin(th);
    st.sy = 1 + 0.05 * Math.sin(th); st.sx = 1 - 0.03 * Math.sin(th);
    if (th < Math.PI / 2) {
      st.view = 'side'; st.yaw = -th;
      st.d = { side: true, face: 1, walk: fase, t, expr: 'neutral', tilt: 0, headTilt: -2 * u, ly: -0.1, mouth: 0 };
    } else {
      st.view = 'front'; st.yaw = Math.PI - th;
      st.d = { face: 0, t, expr: 'neutral', armL: 8, armR: 8, bendL: 12, bendR: 12, headTilt: 3 * (1 - u), ly: -0.05 };
    }
    return st;
  }

  // ---- parado sob o cone de luz, de frente: fala, gesticula, pisca ----
  const f = t;                                              // t global (o clipe é de 5 s)
  const aterr = Math.max(0, 1 - (f - ATO.tFlip1) / 0.28);  // amortecimento do pouso (0,28 s)
  st.view = 'front';
  st.hop = 0;
  st.sy = 1 - 0.07 * Math.sin(aterr * Math.PI) * aterr; st.sx = 1 + 0.04 * Math.sin(aterr * Math.PI) * aterr;

  // fala: sílabas pseudo-aleatórias, só dentro das "frases"
  const frases = env(f, 2.62, 3.5, 0.06) + env(f, 3.6, 4.28, 0.06) + env(f, 4.4, 5.2, 0.06);
  const silaba = Math.abs(Math.sin(f * 10.9 + 0.7 * Math.sin(f * 3.3))) * (0.55 + 0.45 * Math.pow(Math.sin(f * 2.4 + 1), 2));
  const mouth = clamp(frases * (0.12 + 0.95 * silaba));

  // braço direito (lado direito da tela): sobe aberto, bate no ponto alto, aponta, abre
  const osc = (hz, ph = 0) => Math.sin(2 * Math.PI * hz * f + ph);
  const gest = env(f, 2.7, 5.2, 0.25);
  const armR = kf(f, [[2.45, 8], [2.72, 8], [3.02, 96], [3.5, 104], [3.78, 132], [4.12, 134], [4.34, 90], [4.9, 82], [5.0, 76]]) + 9 * osc(1.9) * gest;
  const bendR = kf(f, [[2.45, 12], [3.02, 34], [3.78, 18], [4.12, 16], [4.34, 40], [5.0, 44]]) + 14 * osc(1.9, 1.2) * gest;
  const armL = kf(f, [[2.45, 8], [3.1, 8], [3.5, 34], [4.1, 28], [4.4, 80], [5.0, 74]]) + 6 * osc(1.3, 0.5) * gest;
  const bendL = kf(f, [[2.45, 12], [4.1, 18], [4.5, 40], [5.0, 42]]) + 8 * osc(1.3, 2) * gest;
  const aponta = f > 3.68 && f < 4.14;

  // pisca: três piscadas explícitas (+ o piscar automático do person())
  const blink = [[2.93, 3.08], [3.86, 4.0], [4.55, 4.7]].reduce((m, [a, b]) => Math.max(m, f > a && f < b ? Math.sin((f - a) / (b - a) * Math.PI) : 0), 0);

  // cabeça: balanço lento + "aceno" nos acentos do gesto
  const beat = Math.max(env(f, 3.0, 3.3, 0.1), env(f, 3.72, 4.0, 0.1), env(f, 4.3, 4.6, 0.1));
  const headTilt = 2.6 * osc(0.7) + 3.2 * osc(0.45, 1) - 3.5 * beat;

  st.d = {
    face: 0.1 * osc(0.5), lx: 0.25 * osc(0.37), ly: -0.08 + 0.1 * beat, t: f,
    expr: f > 3.35 && f < 4.9 ? 'happy' : 'neutral',
    mouth, blink, headTilt,
    armL, bendL, armR, bendR, handR: aponta ? 'point' : 'open', handL: 'open',
    tilt: 1.3 * osc(0.6, 0.4) + 1.5 * beat * osc(1.9), squash: 0.012 * osc(1.9) * gest,
  };
  st.roll = 0.4 * Math.PI / 180 * osc(0.6);
  return st;
}
