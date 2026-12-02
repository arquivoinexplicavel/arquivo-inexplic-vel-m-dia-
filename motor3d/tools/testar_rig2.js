// Teste do Rig 2 (sem navegador): node motor3d/tools/testar_rig2.js
//  1) COMPATIBILIDADE: com o rig2.js carregado, person() SEM `rig2` devolve o MESMO SVG (byte a byte) do person() original, para toda a grade de parâmetros;
//  2) COBERTURA: person() COM `rig2` roda sem erro para todo o elenco (CAST2 + npc0..23), vistas frente/lado/costas, sentado, andar/correr, gestos, reações;
//  3) ZERO VERDE: nenhuma cor do SVG do rig 2 cai em matiz verde (HSV 70°–170°, s >= 0,15) nem tem G dominante.
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const RAIZ = path.resolve(__dirname, '../..');
const ler = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
const novoCtx = (comRig) => {
  const ctx = vm.createContext({ console, Math, Number, String, Object, Array, JSON, Float32Array });
  ctx.globalThis = ctx;
  for (const f of ['padrao/web/lib.js', 'padrao/web/characters_v1.js', 'padrao/web/characters.js', 'padrao/web/characters2.js']) vm.runInContext(ler(f), ctx, { filename: f });
  if (comRig) vm.runInContext(ler('motor3d/src/rig2.js'), ctx, { filename: 'rig2.js' });
  return ctx;
};
const orig = novoCtx(false), rig = novoCtx(true);
const call = (ctx, id, o) => vm.runInContext('(function(id,o){return person(id,o)})', ctx)(id, o);
const md5 = s => crypto.createHash('md5').update(s).digest('hex');
const ids = ['polo', 'padeira', 'padeiraV', 'mae', 'motorista', 'barnabe', 'menino', 'mulher', 'moca', 'viz1', 'viz2', 'viz3', 'terno', 'senhora', 'vulto', 'padeiro2', ...Array.from({ length: 24 }, (_, i) => 'npc' + i)];
const grade = [];
for (const view of ['front', 'side', 'back'])
  for (const walk of [null, 0.4, 2.2, 4.9])
    for (const expr of ['neutral', 'surprised', 'angry', 'joy'])
      grade.push(Object.assign({ x: 12, y: 3, s: 1, t: 0.7, expr, walk, tilt: 3, squash: 0.02, headTilt: 2, armL: 30, armR: 60, bendL: 40, bendR: 20, hat: 'fedora', pocketNote: true, shadow: true },
        view === 'side' ? { side: true, face: 1, run: walk != null && walk > 2 ? 1 : 0 } : view === 'back' ? { back: true } : { face: 0.3 }));
grade.push({ sit: 1, sitH: 140, armL: 14, armR: 40 }, { sit: 0.5, sitH: 120 }, { jump: 30, tears: 1, fade: 0.8, flip: true, turn: 0.3 }, { pale: 0.5, hat: 'fedora', hatLift: 20 });

let falhas = 0, n = 0;
for (const id of ids) for (const g of grade) {
  const a = call(orig, id, Object.assign({}, g)), b = call(rig, id, Object.assign({}, g));
  n++; if (a !== b) { falhas++; if (falhas < 4) console.error('DIFERENTE (sem rig2):', id, JSON.stringify(g).slice(0, 120)); }
}
console.log(`1) compatibilidade: ${n} combinações person() sem rig2 -> ${falhas ? falhas + ' DIFEREM' : 'SVG idêntico ao original (byte a byte)'}`);
if (falhas) process.exitCode = 1;

// 2) cobertura do rig 2
const rg = [];
for (const walk of [null, 0, 1.3, 2.6, 4.0, 5.5]) for (const run of [0, 1]) {
  rg.push({ rig2: 1, side: true, face: 1, walk, run, passo: run ? 2.3 : 0.8, fwd: 10, tilt: 2 }, { rig2: 1, side: true, face: -1, walk, run, passo: 1.3 }, { rig2: 1, walk, run, passo: 2.3, armL: 30, armR: 30, bendL: 80, bendR: 80, crouch: 0.4, tuck: 0.3, shrug: 0.5 }, { rig2: 1, back: true, walk, run, armL: 30, armR: 30 });
}
for (const gst of ['boca', 'celular', 'bandeja', 'cruzar', 'cabeca', 'peito', 'punho']) for (const k of [0, 0.5, 1]) rg.push({ rig2: 1, gestoL: gst, gestoR: gst, gestoK: k });
rg.push({ rig2: 1, sit: 1, sitH: 140, gestoR: 'boca' }, { rig2: 1, crouch: 1, shrug: -1, headDrop: 8, headTilt: 9, expr: 'sad' }, { rig2: 1, shrug: 1, expr: 'surprised', armL: 46, armR: 46, handL: 'open', handR: 'open' });
let erros = 0, svgs = [];
for (const id of ids) for (const g of rg) {
  try { const s = call(rig, id, Object.assign({ x: 0, y: 0, s: 1, t: 0.5, expr: 'neutral', hat: id === 'polo' ? 'fedora' : undefined }, g)); if (!s.startsWith('<g') || /NaN|undefined|Infinity/.test(s)) throw new Error('SVG inválido (NaN/undefined)'); svgs.push(s); }
  catch (e) { erros++; if (erros < 4) console.error('ERRO rig2:', id, JSON.stringify(g).slice(0, 100), e.message); }
}
console.log(`2) cobertura: ${ids.length * rg.length} chamadas com rig2 -> ${erros ? erros + ' ERROS' : 'sem erro, sem NaN/undefined'}`);
if (erros) process.exitCode = 1;

// 3) zero verde nas cores do SVG do rig 2
const cores = new Set(); for (const s of svgs) for (const m of s.matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)) cores.add(m[0].toLowerCase());
const verde = [...cores].filter(c => { const h = c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c; const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return false;
  let hue = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hue = (hue * 60 + 360) % 360;
  return (hue >= 70 && hue <= 170 && d / mx >= 0.15 && mx / 255 >= 0.1) || (g > r + 8 && g > b + 8); });
console.log(`3) zero verde: ${cores.size} cores distintas no SVG do rig 2 -> ${verde.length ? 'VERDE: ' + verde.join(' ') : '0 cores verdes'}`);
if (verde.length) process.exitCode = 1;
