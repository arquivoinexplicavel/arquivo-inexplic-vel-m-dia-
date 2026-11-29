// Exporta previews 9:16 (1080×1920) da Cidade do Polo.
//   node padrao/tools/export_cidade.js                 → os 5 previews de aprovação em padrao/previews_cidade/
//   node padrao/tools/export_cidade.js --todos <dir>   → 5 locais × 3 horários (matriz de testes) em <dir>
//   opções: --sem-polo   --camX 300   --saida <dir>
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(k); return i < 0 ? d : (A[i + 1] && !A[i + 1].startsWith('--') ? A[i + 1] : true); };
const PADRAO = [['rua', 'dia'], ['praca', 'entardecer'], ['cafe', 'dia'], ['apartamento', 'noite'], ['beco', 'noite']];
const TODOS = []; for (const l of ['rua', 'praca', 'cafe', 'apartamento', 'beco']) for (const t of ['dia', 'entardecer', 'noite']) TODOS.push([l, t]);
(async () => {
  const todos = A.includes('--todos'), out = path.resolve(todos ? opt('--todos', 'padrao/work/cidade_matriz') : opt('--saida', path.join(__dirname, '..', 'previews_cidade')));
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '../web/cidade/preview.html')); await p.evaluate(() => document.fonts.ready);
  const lista = todos ? TODOS : PADRAO, camX = +opt('--camX', 0), polo = !A.includes('--sem-polo');
  lista.forEach(async () => { });
  let n = 0;
  for (const [local, tod] of lista) {
    await p.evaluate(([l, t, c, po]) => window.desenhar(l, t, c, po, 1.0), [local, tod, camX, polo]);
    const f = path.join(out, `${todos ? '' : String(++n).padStart(2, '0') + '_'}${local}_${tod}${camX ? '_cam' + camX : ''}.png`);
    await p.screenshot({ path: f }); console.log('ok', path.relative(process.cwd(), f));
  }
  if (errs.length) { console.error('ERROS NA PÁGINA:', errs.slice(0, 5)); process.exitCode = 2; }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
