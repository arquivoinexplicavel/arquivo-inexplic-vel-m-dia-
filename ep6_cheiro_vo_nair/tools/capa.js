// Gera ep6_cheiro_vo_nair/out/capa_ep6_cheiro_vo_nair.png a partir de um quadro 3D (padrão: o macro do gancho). Uso: node ep6_cheiro_vo_nair/tools/capa.js <quadro3D.png> [saida.png]
const { chromium } = require('playwright'); const http = require('http'), path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '../..'); const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
srv.listen(0, '127.0.0.1', async () => {
  const [src, out = path.join(RAIZ, 'ep6_cheiro_vo_nair/out/capa_ep6_cheiro_vo_nair.png')] = process.argv.slice(2);
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.goto(`http://127.0.0.1:${srv.address().port}/ep6_cheiro_vo_nair/web/capa.html`); await pg.waitForFunction('window.pronto === true');
  await pg.evaluate(s => window.capa(s), 'data:image/png;base64,' + fs.readFileSync(src).toString('base64'));
  fs.mkdirSync(path.dirname(out), { recursive: true }); await (await pg.$('#c')).screenshot({ path: out }); console.log('capa:', out); await b.close(); srv.close();
});
