// Parte "navegador" dos testes da Cidade do Polo (a parte de pixels está em testar_cidade.py).
//   node padrao/tools/teste_cidade_browser.js <pasta de saída>
// Para cada local × horário: (1) determinismo: 3 chamadas de CIDADE.render geram o MESMO SVG; (2) paralaxe: render com a câmera em ±500 px
// (nos DOIS sentidos) pelo caminho direto (CIDADE.render) e pelo adaptador do motor (CIDADE.layers + layerT), sobre fundo magenta (buraco = magenta visível).
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => {
  const out = path.resolve(process.argv[2] || 'padrao/work/teste_cidade'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '../web/index.html')); await p.evaluate(() => document.fonts.ready);   // o motor do padrão (carrega a cidade como o episódio carrega)
  const info = await p.evaluate(() => ({ locais: CIDADE.LOCAIS, times: CIDADE.TIMES }));
  const det = {};
  for (const l of info.locais) for (const t of info.times) {
    const ctx = { timeOfDay: t, t: 0.5 };
    det[l + '/' + t] = await p.evaluate(([l, ctx]) => { const a = CIDADE.render(l, ctx, 0, {}), b = CIDADE.render(l, ctx, 0, {}), c = CIDADE.render(l, ctx, 300, {}), d = CIDADE.render(l, ctx, 300, {}); return a === b && c === d && a.length > 2000; }, [l, ctx]);
    for (const camX of [500, -500]) for (const modo of ['direto', 'adapt']) {
      await p.evaluate(([l, ctx, camX, modo]) => {
        let body;
        if (modo === 'direto') body = CIDADE.render(l, ctx, camX, {});
        else { const cam = { x: camX, y: 0, z: 1 }; body = CIDADE.layers(l, ctx, {}).map(L => `<g transform="${layerT(cam, L.d)}">${L.svg}</g>`).join(''); }
        document.getElementById('stage').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#ff00ff"/>${body}</svg>`;
      }, [l, ctx, camX, modo]);
      await p.screenshot({ path: path.join(out, `par_${l}_${t}_${camX}_${modo}.png`) });
    }
  }
  fs.writeFileSync(path.join(out, 'determinismo.json'), JSON.stringify({ det, errs }, null, 1));
  console.log('ok', Object.keys(det).length, 'combinações', errs.length ? 'ERROS ' + errs.slice(0, 3) : '');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
