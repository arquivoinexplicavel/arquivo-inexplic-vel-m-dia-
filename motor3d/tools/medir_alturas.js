// Mede, no SVG do person(), a altura (m) do topo (chapéu/capuz/panela), dos olhos e do queixo de cada personagem do episódio do Ciclope.
// Uso: node motor3d/tools/medir_alturas.js   (imprime o objeto ALTURAS para motor3d/src/atores.js)
const { chromium } = require('playwright');
const http = require('http'), path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' };
(async () => {
  const srv = http.createServer((q, r) => {
    const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('404'); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1'); await new Promise(ok => srv.once('listening', ok));
  const browser = await chromium.launch(); const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${srv.address().port}/motor3d/tools/ficha_ciclope.html?c=elenco`);
  await page.waitForFunction('window.pronto === true', null, { timeout: 60000 });
  const res = await page.evaluate(async () => {
    const src = await (await fetch('../../padrao/web/main.js')).text(), i0 = src.indexOf('function _pat()'), j0 = src.indexOf('const DEFS');
    const all = new Function('rng', src.slice(i0, j0) + '\nreturn _pat();')(rng);
    const defs = ['pFabric', 'pSkin', 'pDenim'].map(id => all.match(new RegExp(`<pattern id="${id}"[\\s\\S]*?</pattern>`))[0]).join('\n');
    const M = 1.75 / 462, X0 = -450, Y0 = -900, W = 900, H = 960, PX = 2;
    const casos = { polo: ['polo', { hat: 'fedora', pocketNote: true }], cara_panela: ['cara', { hat: 'panela' }], cara_sem: ['cara', { hat: 'none' }], ciclope: ['ciclope', { hat: 'none' }], pai: ['pai', { hat: 'none' }] };
    const out = {};
    for (const [nome, [id, o]] of Object.entries(casos)) {
      if (!CAST2[id]) continue;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * PX}" height="${H * PX}" viewBox="${X0} ${Y0} ${W} ${H}"><defs>${defs}</defs>${person(id, Object.assign({ shadow: false, x: 0, y: 0, s: 1, expr: 'neutral', mouth: 0, blink: 0, t: 1.0 }, o))}</svg>`;
      const img = new Image(); img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await img.decode();
      const c = document.createElement('canvas'); c.width = W * PX; c.height = H * PX; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data; let top = -1, w0 = 1e9, w1 = -1, ey0 = 1e9, ey1 = -1, ex0 = 1e9, ex1 = -1;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
        const k = (y * c.width + x) * 4, a = d[k + 3]; if (a < 128) continue;
        if (top < 0) top = y; w0 = Math.min(w0, x); w1 = Math.max(w1, x);
        if (y < c.height * 0.5 && d[k] > 245 && d[k + 1] > 245 && d[k + 2] > 245) { ey0 = Math.min(ey0, y); ey1 = Math.max(ey1, y); ex0 = Math.min(ex0, x); ex1 = Math.max(ex1, x); }   // brancos do olho
      }
      const u = (py) => +(-(Y0 + py / PX) * M).toFixed(3);   // pixel -> metros acima do pé
      out[nome] = { topo: u(top), olhos: ey1 < 0 ? null : u((ey0 + ey1) / 2), olhoTopo: ey1 < 0 ? null : u(ey0), olhoBase: ey1 < 0 ? null : u(ey1), larguraM: +((w1 - w0) / PX * M).toFixed(2), olhosX: ex1 < 0 ? null : [+((ex0 / PX + X0) * M).toFixed(2), +((ex1 / PX + X0) * M).toFixed(2)] };
    }
    return out;
  });
  console.log(JSON.stringify(res, null, 1)); await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
