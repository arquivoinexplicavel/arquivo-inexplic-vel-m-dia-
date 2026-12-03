// QA geométrico de câmera do episódio do Ciclope (as 5 travas), sem olhar imagem. Uso:
//   TESTE=ciclope node motor3d/tools/qa_ciclope.js [passo_s=0.5] [filtro_id]
// Para cada shot amostra o quadro a cada `passo` s (e t1-0,03) e confere, por personagem visível (olhos dentro do quadro):
//   PITCH     câmera inclinada > 18° para baixo ou > 18° para cima (trava 4)
//   CORTADO   chapéu/capuz/panela, orelhas, olhos ou queixo fora do quadro (trava 3); chapéu a menos de 4% do topo = SEM-RESPIRO
//   (shots com "INSERT" na descrição só exigem os olhos dentro do quadro)
// Sai com código 4 se houver PITCH/CORTADO.
const { chromium } = require('playwright');
const http = require('http'), path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' };
(async () => {
  const teste = process.env.TESTE || 'ciclope', passo = +(process.argv[2] || 0.5), filtro = process.argv[3];
  const cfg = JSON.parse(fs.readFileSync(path.join(RAIZ, 'motor3d/shots', teste + '.json'), 'utf8'));
  const srv = http.createServer((q, r) => {
    const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('404'); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1'); await new Promise(ok => srv.once('listening', ok));
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 270, height: 480 }, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${srv.address().port}/motor3d/index.html?w=270&teste=${teste}`);
  await page.waitForFunction('window.pronto === true', null, { timeout: 120000 });
  let n = 0, ruins = 0; const linhas = [];
  for (const sh of cfg.shots) {
    if (filtro && !sh.id.includes(filtro)) continue;
    const insert = /INSERT/.test(sh.descricao || ''), ts = []; for (let t = sh.t0 + 0.03; t < sh.t1 - 0.03; t += passo) ts.push(t); ts.push(sh.t1 - 0.03);
    const msgs = new Set(); let pmin = 99, pmax = -99, vis = 0;
    for (const t of ts) {
      const r = await page.evaluate(t => window.qaFrame(t), t); n++;
      pmin = Math.min(pmin, r.pitch); pmax = Math.max(pmax, r.pitch);
      let alguem = false;
      for (const q of r.quem) {
        const [ex, ey, ez] = q.olhos; if (ez > 1 || Math.abs(ex) > 1.05 || Math.abs(ey) > 1.05) continue;   // fora do quadro: não é "em cena"
        alguem = true; vis++;
        const [cx, cy] = q.chapeu, [ox, oy] = q.orelhaE, [dx, dy] = q.orelhaD, [qx, qy] = q.queixo;
        if (Math.abs(ex) > 0.93 || Math.abs(ey) > 0.93) msgs.add(`CORTADO ${q.nome}: olhos em (${ex},${ey})`);
        if (!insert) {
          if (cy > 1) msgs.add(`CORTADO ${q.nome}: chapéu/capuz fora do topo (${cy})`); else if (cy > 0.92) msgs.add(`SEM-RESPIRO ${q.nome}: chapéu a ${(1 - cy) / 2 * 100 | 0}% do topo`);
          if (Math.abs(ox) > 0.98 || Math.abs(dx) > 0.98) msgs.add(`CORTADO ${q.nome}: orelha fora (${ox},${dx})`);
          if (qy < -1) msgs.add(`CORTADO ${q.nome}: queixo fora (${qy})`);
        }
      }
      if (alguem && (r.pitch < -18 || r.pitch > 18)) msgs.add(`PITCH ${r.pitch}°`);
    }
    const bad = [...msgs].filter(m => /^(PITCH|CORTADO|SEM-RESPIRO)/.test(m)).length; if (bad) ruins++;
    linhas.push(`${bad ? 'x' : 'ok'} ${sh.id.padEnd(28)} pitch ${pmin.toFixed(1)}..${pmax.toFixed(1)}  ${vis ? '' : '(sem personagem)'} ${[...msgs].slice(0, 4).join(' | ')}`);
  }
  console.log(linhas.join('\n')); console.log(`qa_ciclope: ${n} amostras | shots com problema: ${ruins}`);
  await browser.close(); srv.close(); process.exit(ruins ? 4 : 0);
})().catch(e => { console.error(e); process.exit(1); });
