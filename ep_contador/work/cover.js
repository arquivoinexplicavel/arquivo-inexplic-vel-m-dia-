// node ep_contador/work/cover.js  → ep_contador/out/capa_contador.png (rodar da raiz do repositório)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + path.resolve('ep_contador/web/cover.html'));
  await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(() => window.renderCover());
  await pg.screenshot({ path: 'ep_contador/out/capa_contador.png' });
  if (errs.length) console.error('ERROS', errs.slice(0, 3));
  await b.close();
})();
