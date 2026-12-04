// Uso: node tools/render.js <saidaDir> [k=1.3333] [workerIdx workerCount] [frames=a,b,c]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const out = process.argv[2], K = process.argv[3] || '1.3333', wi = +(process.argv[4] || 0), wc = +(process.argv[5] || 1), only = process.argv[6];
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 540, height: 960 } });
  pg.on('pageerror', e => console.error('PAGEERR', e.message)); pg.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  await pg.goto('file://' + path.resolve(__dirname, '../web/index.html') + '?k=' + K); await pg.evaluate(() => window.READY);
  const total = await pg.evaluate(() => Math.round(window.TOTAL * 30));
  let frames = only ? only.split(',').map(Number) : Array.from({ length: total }, (_, i) => i);
  frames = frames.filter((_, i) => i % wc === wi);
  for (const f of frames) { const d = await pg.evaluate(f => { APP.render(f); return document.getElementById('c').toDataURL('image/png'); }, f); fs.writeFileSync(path.join(out, 'f' + String(f).padStart(5, '0') + '.png'), Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); if (wi === 0) console.log('total frames', total);
})().catch(e => { console.error(e); process.exit(1); });
