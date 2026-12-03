// Checagem de ZONA LIVRE por shot (Motor Cinema v2). Uso:
//   TESTE=serie_ep1 node motor3d/tools/zona_livre.js [passo_s=0.4]
// Para cada shot do JSON, posiciona o quadro a cada `passo` segundos (e no último instante) e relata:
//   TAMPADO  — objeto de cenário/adereço entre a câmera e o chapéu/rosto/queixo do personagem;
//   HUD      — objeto a menos de 1 m da câmera cobrindo > 30% da zona de contador (topo) ou de legenda (terço inferior);
//   ROSTO-HUD— o rosto do personagem cai dentro de uma zona de HUD (legenda em cima do rosto / contador em cima do chapéu).
// Só imprime os problemas e um resumo. Sai com código 4 se houver TAMPADO ou HUD (ROSTO-HUD é só aviso: depende do layout do HUD do episódio).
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
  const teste = process.env.TESTE; if (!teste) { console.error('defina TESTE=<shots/arquivo sem .json>'); process.exit(1); }
  const passo = +(process.argv[2] || 0.4), cfg = JSON.parse(fs.readFileSync(path.join(RAIZ, 'motor3d/shots', teste + '.json'), 'utf8'));
  const srv = await servidor(), port = srv.address().port;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 270, height: 480 }, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${port}/motor3d/index.html?w=270&teste=${teste}`);
  await page.waitForFunction('window.pronto === true', null, { timeout: 120000 });
  let n = 0, ruins = 0, avisos = 0; const porShot = {};
  for (const sh of cfg.shots) {
    if (sh.semPolo && !sh.atores) continue;      // atores (rig2 do elenco) também contam
    const ts = []; for (let t = sh.t0 + 0.02; t < sh.t1 - 0.02; t += passo) ts.push(t); ts.push(sh.t1 - 0.02);
    for (const t of ts) {
      const r = await page.evaluate(t => window.zonaLivre(t), t); n++;
      const msgs = [];
      for (const x of r.tampado) msgs.push(`TAMPADO ${x.quem}/${x.ponto} por "${x.objeto}" ${x.mat} em [${x.em}] a ${x.dist} m (rosto a ${x.noRosto} m)`);
      for (const [z, h] of Object.entries(r.hud)) if (h.cobertura > 0.3) msgs.push(`HUD ${z} ${Math.round(h.cobertura * 100)}% coberto por "${h.exemplo && h.exemplo.objeto}" a ${h.exemplo && h.exemplo.dist} m`);
      for (const x of (r.cortado || [])) msgs.push(`CORTADO ${x.quem}: rosto/cabelo parcialmente fora do quadro (${x.fora}/${x.de} pontos)`);
      const bad = msgs.length; for (const x of r.rostoNaZona) msgs.push(`ROSTO-HUD ${x.quem} na zona ${x.zona} (ndc ${x.ndc})`);
      if (bad) ruins++; else if (msgs.length) avisos++;
      if (msgs.length) { (porShot[sh.id] = porShot[sh.id] || []).push(`  t=${t.toFixed(2)}  ${msgs.join(' | ')}`); }
    }
  }
  for (const [id, l] of Object.entries(porShot)) { console.log(id); l.slice(0, 2).forEach(x => console.log(x)); if (l.length > 6) console.log(`  … +${l.length - 6} amostras`); }
  console.log(`zona_livre: ${n} amostras em ${cfg.shots.length} shots | com TAMPADO/HUD: ${ruins} | só ROSTO-HUD (aviso): ${avisos}`);
  await browser.close(); srv.close(); process.exit(ruins ? 4 : 0);
})().catch(e => { console.error(e); process.exit(1); });
