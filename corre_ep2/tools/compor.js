// Compõe a camada 2D (contador, vinheta, legendas, pergunta) sobre os quadros 3D.
// Uso: node corre_ep2/tools/compor.js <pastaEntrada3D> <pastaSaida> <quadros "a-b" | "a,b,c"> [workerIdx workerCount]
const { chromium } = require('playwright');
const http = require('http'), path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' };
const servidor = () => new Promise(ok => {
  const s = http.createServer((q, r) => {
    const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('404'); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1', () => ok(s));
});
(async () => {
  const [entrada, saida, spec, wi = '0', wc = '1'] = process.argv.slice(2);
  fs.mkdirSync(saida, { recursive: true });
  let frames = [];
  if (spec.includes('-')) { const [a, b] = spec.split('-').map(Number); for (let f = a; f <= b; f++) frames.push(f); } else frames = spec.split(',').map(Number);
  frames = frames.filter((f, i) => i % +wc === +wi);
  const pronto = f => { const q = path.join(saida, `f${String(f).padStart(5, '0')}.png`); return fs.existsSync(q) && fs.statSync(q).size > 1000; };
  frames = frames.filter(f => !pronto(f)); // retomável: pula quadros prontos
  if (!frames.length) process.exit(0);
  const srv = await servidor(), port = srv.address().port;
  // as imagens de entrada podem estar fora da raiz (scratchpad): copiamos para uma pasta servida? Não: lemos o arquivo e passamos como data URL.
  const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(`http://127.0.0.1:${port}/corre_ep2/web/overlay.html`);
  await page.waitForFunction('window.pronto === true', null, { timeout: 60000 });
  for (const f of frames) {
    const nome = `f${String(f).padStart(5, '0')}.png`;
    const b64 = fs.readFileSync(path.join(entrada, nome)).toString('base64');
    await page.evaluate(([n, s]) => window.compor(n, s), [f, 'data:image/png;base64,' + b64]);
    const canvas = await page.$('#c'); await canvas.screenshot({ path: path.join(saida, nome) });
  }
  if (errs.length) { console.error('PAGE:', errs.slice(0, 5)); process.exitCode = 2; }
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
