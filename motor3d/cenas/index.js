// Cidade do Polo 3D — carregador unificado de cenários.
//   import { criarCena3D } from '../cenas/index.js';
//   const cena = criarCena3D('cafe', 'dia');   // qualquer um dos 15 locais  x  'dia' | 'entardecer' | 'noite'  (45 combinações)
// Pacote 1: rua, apartamento, cafe, praca, beco. Pacote 2: metro, hospital, mercado, escritorio, escola. Pacote 3: quarto, cozinha, vagao, terraco, ponte.
// Compatível com o sistema de shots JSON (shots/*.json): o JSON traz "cena" e "timeOfDay" (e cada shot pode trocar de cena);
// os campos cameraStart / cameraEnd / lookAt / pose / face continuam exatamente como no teste RickClips.
// Compatível com a guarda anti-verde: cena.verde lista qualquer material/luz/névoa com matiz verde (tem que vir []),
// e os quadros saem como f%05d.png, que é o que varredura_verde.py / guarda_verde.py / guarda_mp4.py consomem.
import * as THREE from 'three';
import * as TX from '../src/texturas.js';
import { criarKit, auditarVerde } from './kit.js';
import { aplicarIluminacao, HORAS, PRESETS } from './iluminacao.js';
import * as rua from './rua.js';
import * as apartamento from './apartamento.js';
import * as cafe from './cafe.js';
import * as praca from './praca.js';
import * as beco from './beco.js';
import * as metro from './metro.js';
import * as hospital from './hospital.js';
import * as mercado from './mercado.js';
import * as escritorio from './escritorio.js';
import * as escola from './escola.js';
import * as quarto from './quarto.js';
import * as cozinha from './cozinha.js';
import * as vagao from './vagao.js';
import * as terraco from './terraco.js';
import * as ponte from './ponte.js';

export { HORAS, PRESETS, auditarVerde };
export const CENAS = { rua, apartamento, cafe, praca, beco, metro, hospital, mercado, escritorio, escola, quarto, cozinha, vagao, terraco, ponte };
export const NOMES = Object.keys(CENAS);

export function criarCena3D(nome, timeOfDay = 'noite') {
  const mod = CENAS[nome];
  if (!mod) throw new Error(`cena desconhecida: '${nome}' (use ${NOMES.join(' | ')})`);
  const meta = mod.meta, scene = new THREE.Scene(), kit = criarKit(meta.rng || 1);
  // 1) luz/céu/névoa do horário (consome os sorteios das estrelas do gerador do cenário em qualquer hora)
  const L = aplicarIluminacao(scene, timeOfDay, Object.assign({}, meta.luz, { rng: kit.R }));
  // 2) geometria e luzes próprias do cenário
  const r = mod.construir({ scene, kit, L, hora: timeOfDay }) || {};
  // 3) sombra de contato do Polo (AO falso, soma-se à sombra real)
  const contato = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: TX.sombraTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  contato.rotation.x = -Math.PI / 2; contato.renderOrder = 2; scene.add(contato);
  return {
    nome, timeOfDay, meta, scene, sky: L.sky, luz: L, luzes: r.luzes || {}, spot: r.spotPoste || null, contato,
    chao: meta.chao ?? 0, palco: meta.palco, limites: meta.limites, exposicao: L.exposicao, emissivoPolo: L.emissivoPolo,
    verde: auditarVerde(scene),
  };
}
