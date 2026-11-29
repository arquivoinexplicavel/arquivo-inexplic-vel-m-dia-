// Exporta previews 9:16 (1080×1920) da Cidade do Polo.
//   node padrao/tools/export_cidade.js                 → os 5 previews de aprovação em padrao/previews_cidade/
//   node padrao/tools/export_cidade.js --todos <dir>   → 5 locais × 3 horários (matriz de testes) em <dir>
//   opções: --sem-polo   --camX 300   --saida <dir>   --so rua,cafe (só esses locais)
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(k); return i < 0 ? d : (A[i + 1] && !A[i + 1].startsWith('--') ? A[i + 1] : true); };
// [local, horário, variante, arquivo]; variante 'sentado' = Polo sentado (sofá do apartamento, cadeira do café)
const PADRAO = [['rua', 'dia', '', '01_rua_dia'], ['praca', 'entardecer', '', '02_praca_entardecer'], ['cafe', 'dia', '', '03_cafe_dia'], ['cafe', 'dia', 'sentado', '03b_cafe_dia_sentado'], ['apartamento', 'noite', 'sentado', '04_apartamento_noite'], ['beco', 'noite', '', '05_beco_noite'],
  // v2
  ['hospital', 'dia', '', '06_hospital_dia'], ['escola', 'dia', 'sentado', '07_escola_dia'], ['metro', 'noite', 'sentado', '08_metro_noite'], ['escritorio', 'noite', 'sentado', '09_escritorio_noite'], ['mercado', 'entardecer', '', '10_mercado_entardecer']];
const TODOS = []; for (const l of ['rua', 'praca', 'cafe', 'apartamento', 'beco', 'hospital', 'escola', 'metro', 'escritorio', 'mercado']) for (const t of ['dia', 'entardecer', 'noite']) TODOS.push([l, t]);
(async () => {
  const todos = A.includes('--todos'), out = path.resolve(todos ? opt('--todos', 'padrao/work/cidade_matriz') : opt('--saida', path.join(__dirname, '..', 'previews_cidade')));
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '../web/cidade/preview.html')); await p.evaluate(() => document.fonts.ready);
  const so = opt('--so', null), lista = (todos ? TODOS.map(a => [...a, '', a.join('_')]) : PADRAO).filter(a => !so || String(so).split(',').includes(a[0])), camX = +opt('--camX', 0), polo = !A.includes('--sem-polo');
  for (const [local, tod, variante, nome] of lista) {
    await p.evaluate(([l, t, c, po, v]) => window.desenhar(l, t, c, po, 1.0, v), [local, tod, camX, polo, variante]);
    const f = path.join(out, `${nome}${camX ? '_cam' + camX : ''}.png`);
    await p.screenshot({ path: f }); console.log('ok', path.relative(process.cwd(), f));
  }
  if (errs.length) { console.error('ERROS NA PÁGINA:', errs.slice(0, 5)); process.exitCode = 2; }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
