// Uso: node motor3d/tools/render3d.js <pastaSaida> <quadros: "a-b" | "a,b,c"> [workerIndex workerCount]
// Env: W=1080 (largura; altura = 16:9 vertical), FMT=png|jpg, TESTE=rickclips (usa shots/<nome>.json, aceita subpasta: previews/cafe),
//      CENA=cafe HORA=noite (trocam a cena/horário do JSON; valem para o JSON inteiro)
//      VISUAL=v3|off (liga/desliga o Visual v3 sem editar o JSON: A/B com o mesmo roteiro; ver motor3d/visual_v3.js)
// Sobe um servidor estático na raiz do repositório (o Three.js usa ES modules, que não funcionam em file://)
// e renderiza quadro a quadro no Chromium (WebGL2 via SwiftShader quando não há GPU).
const { chromium } = require('playwright');
const http = require('http'), path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' };
const servidor = () => new Promise(ok => {
  const s = http.createServer((q, r) => {
    const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('404'); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1', () => ok(s));
});
(async () => {
  const [out, spec, wi = '0', wc = '1'] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const W = +(process.env.W || 1080), H = Math.round(W * 16 / 9), EXT = process.env.FMT || 'png';
  let frames = [];
  if (spec.includes('-')) { const [a, b] = spec.split('-').map(Number); for (let f = a; f <= b; f++) frames.push(f); } else frames = spec.split(',').map(Number);
  frames = frames.filter((f, i) => i % +wc === +wi);
  const srv = await servidor(), port = srv.address().port;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall due to ReadPixels/.test(m.text())) errs.push(m.type() + ': ' + m.text()); });   // o aviso de desempenho do readback (SwiftShader) não é erro: antes fazia o processo sair com código 2 em todo render
  const t0 = Date.now();
  await page.goto(`http://127.0.0.1:${port}/motor3d/index.html?w=${W}${process.env.TESTE ? '&teste=' + process.env.TESTE : ''}${process.env.CENA ? '&cena=' + process.env.CENA : ''}${process.env.HORA ? '&hora=' + process.env.HORA : ''}${process.env.VISUAL ? '&visual=' + process.env.VISUAL : ''}${process.env.V3P ? '&v3p=' + encodeURIComponent(process.env.V3P) : ''}`);
  await page.waitForFunction('window.pronto === true', null, { timeout: 120000 });
  const tInit = Date.now() - t0;
  const tempos = [];
  for (const f of frames) {
    const file = path.join(out, `f${String(f).padStart(5, '0')}.${EXT}`);
    const a = Date.now();
    await page.evaluate(n => window.renderFrame(n), f);
    const b = Date.now();
    const canvas = await page.$('canvas');
    await canvas.screenshot(EXT === 'jpg' ? { path: file, type: 'jpeg', quality: 95 } : { path: file });
    const c = Date.now();
    tempos.push({ f, quadro: b - a, captura: c - b, total: c - a });
  }
  const info = await page.evaluate(() => window.motorInfo());
  const media = k => tempos.length ? (tempos.reduce((s, t) => s + t[k], 0) / tempos.length) : 0;
  const rs = { frames: tempos.length, init_ms: tInit, ms_por_frame_total: +media('total').toFixed(0), ms_cena_svg_mais_render: +media('quadro').toFixed(0), ms_captura_png: +media('captura').toFixed(0),
    svg_ms: +(info.stats.svg.reduce((s, v) => s + v, 0) / Math.max(1, info.stats.svg.length)).toFixed(0), render_ms: +(info.stats.render.reduce((s, v) => s + v, 0) / Math.max(1, info.stats.render.length)).toFixed(0), gpu: info.gpu, draw_calls: info.info.calls, triangulos: info.info.tris, verde_em_materiais: info.verde };
  fs.writeFileSync(path.join(out, `_tempos_${wi}.json`), JSON.stringify({ resumo: rs, tempos }, null, 1));
  console.log(JSON.stringify(rs));
  if (info.verde.length) { console.error('VERDE EM MATERIAIS/LUZES:', info.verde); process.exitCode = 3; }
  if (errs.length) { console.error('PAGE:', [...new Set(errs)].slice(0, 8)); process.exitCode = 2; }
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
