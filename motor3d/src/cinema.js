// Integração do personagem 2D no mundo 3D (Motor Cinema v2): tintagem de luz ambiente e vinheta. ZERO VERDE.
//
// TINTAGEM — multiplica a cor do cartão (map + emissivo) por uma cor quente ou fria, com força 0–1:
//   âmbar  (1.00, 0.90, 0.76): interior iluminado por lâmpada quente         → R fica, G cai ~10%, B cai ~24% (hoodie #FFC928 só fica mais laranja)
//   fria   (0.84, 0.92, 1.00): cena noturna externa / luz fluorescente fria  → R cai 16%, G cai 8%, B fica (tira vermelho, nunca puxa G acima de B)
// Os dois multiplicadores têm G ≤ máx(R,B): nenhum canal verde passa a dominar. Mesmo assim main.js audita as cores dos materiais
// (auditarVerde) e o fluxo guarda_verde.py / varredura_verde.py continua obrigatório nos PNGs e no MP4.
import * as THREE from 'three';
import { easeInOutCubic } from './fluidez.js';

export const TINTAS = { ambar: [1.0, 0.90, 0.76], fria: [0.84, 0.92, 1.0] };
// Quais cenários são interiores com lâmpada (âmbar) — exceções por cena/horário em PERFIL.
export const INTERIOR = new Set(['apartamento', 'cafe', 'quarto', 'cozinha', 'hospital', 'mercado', 'escritorio', 'escola', 'metro', 'vagao']);
// Perfil automático { tinta, forca } por cena/horário (cinema.tinta = "auto"). Sobrescreva por shot com `tint`.
// Vagão: luz fluorescente fria e túnel azulado à noite (o vagão é interior, mas a luz dele não é âmbar); de dia/entardecer não tinge.
const PERFIL = {
  vagao: { dia: null, entardecer: null, noite: { tinta: 'fria', forca: 0.75 } },
};
export function tintaAuto(nome, hora) {
  if (PERFIL[nome]) return PERFIL[nome][hora] || null;
  if (INTERIOR.has(nome)) return { tinta: 'ambar', forca: { dia: 0.45, entardecer: 0.6, noite: 0.7 }[hora] ?? 0.5 };   // interior iluminado
  if (hora === 'noite') return { tinta: 'fria', forca: 0.8 };                                                       // exterior à noite
  return null;                                                                                                       // exterior de dia/entardecer: o sol já tinge o cartão
}

// `t` do shot: false | "ambar" | "fria" | { tinta | cor:"#rrggbb", forca }  (undefined = usa o automático, se cinema.tinta = "auto")
export function resolverTinta(spec, modo, nome, hora) {
  if (spec === false || (spec === undefined && modo !== 'auto')) return null;
  let o = spec === undefined ? tintaAuto(nome, hora) : (typeof spec === 'string' ? { tinta: spec, forca: 0.6 } : spec);
  if (!o) return null;
  const base = o.cor ? new THREE.Color(o.cor) : new THREE.Color(...TINTAS[o.tinta]);
  return new THREE.Color(1, 1, 1).lerp(base, Math.max(0, Math.min(1, o.forca ?? 0.6)));
}
// cor final (multiplicador) em cada material de cartão; null volta ao branco
export function aplicarTinta(materiais, cor) {
  for (const m of materiais) { if (cor) { m.color.copy(cor); m.emissive.copy(cor); } else { m.color.setRGB(1, 1, 1); m.emissive.setRGB(1, 1, 1); } }
}

// ---------------------------------------------------------------------------------------------------------------- vinheta
// Passada final em tela cheia (depois do whip/borrão e ANTES do HUD 2D, então legendas e contador ficam limpos).
// Cor roxo-escuro quente (sem verde); queda suave a partir de `raio` (0 = centro, 1 = cantos) com dither para não fazer banding.
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const FS = `uniform float forca; uniform float raio; uniform vec3 cor; uniform vec2 asp; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 p = (vUv - 0.5) * asp * 2.0; float r = length(p) / length(asp);          // 0 no centro, ~1 nos cantos
  float q = smoothstep(raio, 1.0, r); float a = forca * q * q;                    // queda quadrática (mais suave perto do centro)
  a += (h(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(cor, clamp(a, 0.0, 1.0));
}`;
export function criarVinheta(w, h) {
  const mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthTest: false, depthWrite: false,
    uniforms: { forca: { value: 0 }, raio: { value: 0.35 }, cor: { value: new THREE.Color(0.07, 0.03, 0.10) }, asp: { value: new THREE.Vector2(w / h, 1) } } });
  const scene = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false; scene.add(quad);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return { scene, cam, mat };
}
// shot.vinheta: número (força) | { forca: 0.4, raio: 0.35, entra: 0.3, sai: 0.3 }; força efetiva ao longo do shot (easeInOutCubic nas rampas)
export function forcaVinheta(spec, s, dur) {
  if (!spec) return null;
  const v = typeof spec === 'number' ? { forca: spec } : spec, entra = v.entra ?? 0.3, sai = v.sai ?? 0.3;
  const k = Math.min(easeInOutCubic(s / Math.max(1e-6, entra)), easeInOutCubic((dur - s) / Math.max(1e-6, sai)));
  return { forca: (v.forca ?? 0.35) * k, raio: v.raio ?? 0.35 };
}
