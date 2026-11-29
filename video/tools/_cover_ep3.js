const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.error('ERR', e.message));
  await p.goto('file://' + path.resolve(__dirname, '../../ep3/web/cover.html')); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => window.renderCover()); await p.screenshot({ path: path.resolve(__dirname, '../../ep3/out/capa_ep3.png') }); await b.close(); })();
