// Presets de iluminação real da Cidade do Polo 3D: 'dia' | 'entardecer' | 'noite'.
// Cada preset = céu em gradiente + nuvens toon + sol/lua + hemisfério + névoa + exposição + "quanto as luzes artificiais estão acesas".
// REGRA CRÍTICA: ZERO VERDE em qualquer cor deste arquivo (céu azul/coral/anil, nuvens branco-quente/rosa, luzes com R >= G).
// 'noite' é exatamente a "hora azul" aprovada no protótipo da Rua.
import * as THREE from 'three';

export const HORAS = ['dia', 'entardecer', 'noite'];

export const PRESETS = {
  dia: {
    // azul um pouco mais ultramarino (G-R <= 54): misturado por antialiasing com ocre/amarelo não vira G dominante (cinza-oliva de 1 px)
    ceu: { top: '#3668d4', mid: '#6aa0ec', hor: '#c4e2f6' },
    nuvens: { cobertura: 0.46, luz: '#ffffff', sombra: '#b4c8e6' },
    sol: { cor: '#fff0d8', int: 2.5, brilho: 0.55, disco: 1, dir: [-0.38, 0.78, 0.5], sombra: true },
    hemi: { ceu: '#dcecff', chao: '#dcb490', int: 1.15 },
    fog: { cor: '#cfe4f6', near: 28, far: 150 },
    exposicao: 1.0, luzArtificial: 0.0, janelasAcesas: 0.1, estrelas: false, emissivoPolo: 0.14,
    vidro: '#6c9cd6', vidroBrilho: 0.22, pele: 'dia',
  },
  entardecer: {
    ceu: { top: '#2d2f7c', mid: '#cc5f7c', hor: '#ffb472' },
    nuvens: { cobertura: 0.4, luz: '#ffc59a', sombra: '#9a4a86' },
    sol: { cor: '#ff9a52', int: 2.3, brilho: 1.0, disco: 1, dir: [0.82, 0.3, -0.36], sombra: true },
    hemi: { ceu: '#f2a898', chao: '#6e4862', int: 0.85 },
    fog: { cor: '#e29a86', near: 20, far: 120 },
    exposicao: 1.05, luzArtificial: 0.62, janelasAcesas: 0.55, estrelas: false, emissivoPolo: 0.2,
    vidro: '#7a5a98', vidroBrilho: 0.3, pele: 'entardecer',
  },
  noite: {
    ceu: { top: '#0e1340', mid: '#34306e', hor: '#a05c86' },
    nuvens: { cobertura: 0.0, luz: '#6a6aa8', sombra: '#2a2a5c' },
    sol: { cor: '#7a86d8', int: 0.55, brilho: 0.0, disco: 0, dir: [-0.38, 0.51, 0.77], sombra: false },   // a "lua" do protótipo
    hemi: { ceu: '#5a60b8', chao: '#3a2848', int: 0.85 },
    fog: { cor: '#5a4a88', near: 6, far: 46 },
    exposicao: 1.1, luzArtificial: 1.0, janelasAcesas: 1.0, estrelas: true, emissivoPolo: 0.26,
    vidro: '#2b2f5a', vidroBrilho: 0.1, pele: 'noite',
  },
};

const SKY_VS = 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const SKY_FS = `
uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 nuvLuz; uniform vec3 nuvSombra; uniform float cob;
uniform vec3 solDir; uniform vec3 solCor; uniform float brilho; uniform float disco; varying vec3 vP;
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float nz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * nz(p); p *= 2.03; a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vP); float h = clamp(d.y, 0.0, 1.0);
  vec3 c = mix(hor, mid, smoothstep(0.0, 0.28, h)); c = mix(c, top, smoothstep(0.22, 0.85, h));
  float sd = max(dot(d, normalize(solDir)), 0.0);
  c += solCor * brilho * (pow(sd, 5.0) * 0.28 + pow(sd, 36.0) * 0.42);
  if (cob > 0.0 && d.y > 0.015) {
    vec2 uv = d.xz / (d.y + 0.3) * 1.5 + vec2(3.1, 1.7);
    float n = fbm(uv), m = smoothstep(1.0 - cob, 1.0 - cob + 0.07, n);            // borda dura = nuvem toon
    vec2 sdir = normalize(solDir.xz + vec2(0.0001)); float n2 = fbm(uv + sdir * 0.16);
    float sh = smoothstep(-0.03, 0.07, n2 - n);                                    // lado oposto ao sol fica na sombra
    vec3 cc = mix(nuvLuz, nuvSombra, sh); m *= smoothstep(0.015, 0.2, d.y);
    c = mix(c, cc, m * 0.96);
  }
  c = mix(c, solCor, smoothstep(0.99935, 0.99965, sd) * disco);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

// aplica o preset na cena. Retorna o "contrato de luz" que cada cenário consulta (K de luzes artificiais, sol, janelas...).
// opts: { alvo:[x,y,z] (onde o sol/lua aponta), sol:{dia:[dir],entardecer:[dir],noite:[dir]}, sombra:{meia,mapa,near,far},
//         fog:{near,far}, rng (gerador do cenário: as estrelas consomem os mesmos sorteios em qualquer hora), lua:boolean, sombraNoite:boolean,
//         luzMin:0..1 (piso do K de luzes acesas, ex.: café mesmo de dia), hemiK / solK: fator (número ou {dia,entardecer,noite}) sobre a luz de ambiente/sol,
//         ambiente: { dia:[cor,int], entardecer:[..], noite:[..] } (luz rebatida de interiores, sem direção),
//         nuvens: cobertura 0..1 (sobrescreve o preset) }
export function aplicarIluminacao(scene, hora, opts = {}) {
  const P = PRESETS[hora]; if (!P) throw new Error(`timeOfDay inválido: '${hora}' (use ${HORAS.join(' | ')})`);
  const alvo = new THREE.Vector3(...(opts.alvo || [0, 1, -3]));
  const col = c => new THREE.Color(c);
  // ---- céu
  const dirSol = new THREE.Vector3(...((opts.sol && opts.sol[hora]) || P.sol.dir)).normalize();
  const luaVisivel = hora === 'noite' && opts.lua;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: SKY_VS, fragmentShader: SKY_FS,
    uniforms: {
      top: { value: col(P.ceu.top) }, mid: { value: col(P.ceu.mid) }, hor: { value: col(P.ceu.hor) },
      nuvLuz: { value: col(P.nuvens.luz) }, nuvSombra: { value: col(P.nuvens.sombra) }, cob: { value: opts.nuvens ?? P.nuvens.cobertura },
      solDir: { value: dirSol.clone() }, solCor: { value: col(luaVisivel ? '#e8e4ff' : P.sol.cor) },
      brilho: { value: luaVisivel ? 0.22 : P.sol.brilho }, disco: { value: luaVisivel ? 1 : P.sol.disco },
    },
  }));
  sky.renderOrder = -10; scene.add(sky);
  // ---- estrelas (as posições sempre consomem 520 sorteios do gerador do cenário, para a geometria não mudar com a hora)
  const R = opts.rng || (() => Math.random());   // fallback só para quem não passa rng (cenários sempre passam)
  const pos = []; for (let i = 0; i < 260; i++) { const a = R() * Math.PI * 2, e = 0.18 + R() * 0.75, c = Math.cos(e * Math.PI / 2); pos.push(400 * c * Math.cos(a), 400 * Math.sin(e * Math.PI / 2), 400 * c * Math.sin(a)); }
  if (P.estrelas) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xece4ff, size: 2.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 })));
  }
  // ---- névoa
  const fg = Object.assign({}, P.fog, opts.fog || {}); scene.fog = new THREE.Fog(col(fg.cor), fg.near, fg.far);
  // ---- luzes de ambiente
  const fator = (v) => (v && typeof v === 'object') ? (v[hora] ?? 1) : (v ?? 1);   // opts.hemiK / opts.solK: número ou { dia, entardecer, noite }
  const hemi = new THREE.HemisphereLight(col(P.hemi.ceu), col(P.hemi.chao), P.hemi.int * fator(opts.hemiK)); scene.add(hemi);
  if (opts.ambiente && opts.ambiente[hora]) scene.add(new THREE.AmbientLight(col(opts.ambiente[hora][0]), opts.ambiente[hora][1]));   // "luz rebatida" de interiores
  const sol = new THREE.DirectionalLight(col(P.sol.cor), P.sol.int * fator(opts.solK));
  sol.position.copy(alvo).addScaledVector(dirSol, 30); sol.target.position.copy(alvo); scene.add(sol, sol.target);
  const sb = Object.assign({ meia: 8, mapa: 2048, near: 1, far: 70, bias: -0.0004, normalBias: 0.03, radius: 3 }, opts.sombra || {});
  const cast = hora === 'noite' ? !!opts.sombraNoite : P.sol.sombra;
  if (cast) {
    sol.castShadow = true; sol.shadow.mapSize.set(sb.mapa, sb.mapa);
    Object.assign(sol.shadow.camera, { left: -sb.meia, right: sb.meia, top: sb.meia, bottom: -sb.meia, near: sb.near, far: sb.far });
    sol.shadow.camera.updateProjectionMatrix(); sol.shadow.bias = sb.bias; sol.shadow.normalBias = sb.normalBias; sol.shadow.radius = sb.radius;
  }
  const K = Math.max(P.luzArtificial, opts.luzMin || 0);   // 0 = luzes apagadas, 1 = plenamente acesas
  return {
    hora, preset: P, sky, hemi, sol, dirSol, K, exposicao: P.exposicao, emissivoPolo: P.emissivoPolo,
    janelas: P.janelasAcesas, vidro: P.vidro, vidroBrilho: P.vidroBrilho, noite: hora === 'noite', dia: hora === 'dia', entardecer: hora === 'entardecer',
    // cor de lâmpada/vitrine: acesa (quente) ↔ apagada (opaca), segundo K
    lampada(on = '#ffcf86', off = '#b8a58c') { return '#' + new THREE.Color(off).lerp(new THREE.Color(on), Math.min(1, K * 1.15)).getHexString(); },
  };
}
