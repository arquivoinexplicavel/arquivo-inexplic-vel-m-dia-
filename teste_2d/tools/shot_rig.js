const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
  p.on('pageerror', e => console.error('PAGEERR', e.message));
  await p.goto('file://' + path.resolve(__dirname, '../web/teste_rig.html') + '?t=' + (process.argv[3] || '1.3')); await p.screenshot({ path: process.argv[2] }); await b.close(); })();
