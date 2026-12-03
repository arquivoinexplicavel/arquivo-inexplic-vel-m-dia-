// Uso: node motor3d/tools/ficha_rig2.js <saida.png> [elenco|expressoes|poses]   (conjuntos: andar, correr, frente, costas, gestos, estados, sentado)
// Desenha o Polo do person() original (linha de cima) e do rig 2 (linha de baixo) para conferir a articulação sem subir o WebGL.
const { chromium } = require('playwright');
const http = require('http'), path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' };
(async () => {
  const [saida = 'ficha.png', conj = 'elenco'] = process.argv.slice(2);
  const srv = http.createServer((q, r) => {
    const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('404'); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1');
  await new Promise(ok => srv.once('listening', ok));
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/motor3d/tools/ficha_ciclope.html?c=${conj}`);
  await page.waitForFunction('window.pronto === true', null, { timeout: 60000 });
  const [w, h] = await page.evaluate(() => window.dims);
  await page.setViewportSize({ width: w, height: h });
  await page.screenshot({ path: saida });
  if (errs.length) console.error('PAGE:', [...new Set(errs)].slice(0, 6));
  console.log('ok', saida, w + 'x' + h);
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
