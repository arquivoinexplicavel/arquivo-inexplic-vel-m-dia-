// Checagem de CHAPÉU × HUD do episódio "O Contador de Palavras" (complementa motor3d/tools/zona_livre.js, cuja zona "topo" é genérica e larga).
// Projeta o topo do chapéu do Polo (pé + 1,75 m) no quadro e compara com o layout REAL do overlay (web/overlay.js): pílula do contador (y 148–280 px) e pergunta final (y ≈ 166–350 px).
// Uso: node ep6_contador/tools/hud_chapeu.js [passo_s=0.2]   — sai com 4 se o chapéu encostar no contador/pergunta enquanto eles estão na tela.
const { chromium } = require('playwright');
const http = require('http'), path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' };
const H = 1920, ndc = px => 1 - 2 * px / H;
const MARGEM = 0.04;                                          // folga entre o topo do chapéu e a borda de baixo do HUD (NDC; ~38 px)
const LEG_TOPO = ndc(1415), MARGEM_LEG = 0.03;           // topo das letras da legenda (baseline 1490, corpo 96 px) + folga
const ZONA = { contador: { baixo: ndc(280) }, pergunta: { baixo: ndc(352) } };
(async () => {
  const passo = +(process.argv[2] || 0.2);
  const cfg = JSON.parse(fs.readFileSync(path.join(RAIZ, 'motor3d/shots/contador.json'), 'utf8')), hud = JSON.parse(fs.readFileSync(path.join(RAIZ, 'ep6_contador/hud.json'), 'utf8'));
  const leg = JSON.parse(fs.readFileSync(path.join(RAIZ, 'ep6_contador/work/legendas.json'), 'utf8'));
  const legendaVisivel = t => leg.some(l => t >= l.t0 && t < l.t1);
  const contadorVisivel = t => { const c = hud.contador.find(x => t >= x.t0 && t < x.t1); return c && !(c.tipo === 'apagado' && t > hud.apaga_em + 0.55); };
  const srv = await new Promise(ok => { const s = http.createServer((q, r) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1', () => ok(s)); });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 270, height: 480 }, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${srv.address().port}/motor3d/index.html?w=270&teste=contador`);
  await page.waitForFunction('window.pronto === true', null, { timeout: 120000 });
  let n = 0, ruins = 0; const porShot = {}; let pior = { folga: 9 };
  const tab = {};
  for (const sh of cfg.shots) {
    const ts = []; for (let t = sh.t0 + 0.02; t < sh.t1 - 0.02; t += passo) ts.push(t); ts.push(sh.t1 - 0.02);
    for (const t of ts) {
      const r = await page.evaluate(async t => {
        await window.zonaLivre(t); const cam = window.__camera, cena = window.__cena(); let topo = -9, queixo = 9, achou = 0;
        cena.scene.updateMatrixWorld(true);
        cena.scene.traverse(o => {
          if (!o.isMesh || !o.userData.cartao) return; for (let p = o; p; p = p.parent) if (!p.visible) return;
          const pe = cam.position.clone(); o.parent.parent.getWorldPosition(pe); pe.y += 1.75;      // grupo do cartão = pé do Polo; chapéu a 1,75 m
          const p = pe.project(cam); const qq = cam.position.clone(); o.parent.parent.getWorldPosition(qq); qq.y += 1.05; const pq = qq.project(cam); if (p.z < 1) { topo = Math.max(topo, p.y); queixo = Math.min(queixo, pq.y); achou++; }
        });
        return { topo, queixo, achou };
      }, t);
      n++; if (!r.achou) continue;
      const T = tab[sh.id] = tab[sh.id] || { hat: -9, chin: 9 }; T.hat = Math.max(T.hat, r.topo); if (legendaVisivel(t)) { T.chin = Math.min(T.chin, r.queixo); const fl = r.queixo - (LEG_TOPO + MARGEM_LEG); if (fl < 0) { ruins++; (porShot[sh.id] = porShot[sh.id] || []).push(`  t=${t.toFixed(2)}  QUEIXO-LEGENDA: queixo em ndc ${r.queixo.toFixed(2)} (≈${Math.round((1 - r.queixo) / 2 * H)} px), legenda começa em ${Math.round((1 - LEG_TOPO) / 2 * H)} px; o rosto invade ${Math.round(-fl / 2 * H)} px`); } }
      const zs = []; if (contadorVisivel(t)) zs.push('contador'); if (t >= hud.pergunta.t0) zs.push('pergunta');
      for (const z of zs) {
        const folga = ZONA[z].baixo - MARGEM - r.topo;      // > 0 = chapéu abaixo do HUD com folga; < 0 = encosta
        if (folga < pior.folga) pior = { folga, t, shot: sh.id, z, topo: r.topo };
        if (folga < 0) { ruins++; (porShot[sh.id] = porShot[sh.id] || []).push(`  t=${t.toFixed(2)}  CHAPÉU-HUD ${z}: topo do chapéu em ndc ${r.topo.toFixed(2)} (≈${Math.round((1 - r.topo) / 2 * H)} px do topo); HUD termina em ${Math.round((1 - ZONA[z].baixo) / 2 * H)} px; faltam ${Math.round(-folga / 2 * H)} px`); }
      }
    }
  }
  for (const [id, l] of Object.entries(porShot)) { console.log(id); l.slice(0, 8).forEach(x => console.log(x)); if (l.length > 8) console.log(`  … +${l.length - 8} amostras`); }
  if (process.env.TAB) for (const [id, v] of Object.entries(tab)) console.log(`  ${id.padEnd(24)} chapéu mais alto: ${Math.round((1 - v.hat) / 2 * H)} px | queixo mais baixo: ${v.chin === 9 ? '-' : Math.round((1 - v.chin) / 2 * H) + ' px'}`);
  console.log(`hud_chapeu: ${n} amostras | chapéu encostando no HUD: ${ruins} | pior folga: ${(pior.folga / 2 * H).toFixed(0)} px (${pior.shot} t=${pior.t && pior.t.toFixed(2)})`);
  await browser.close(); srv.close(); process.exit(ruins ? 4 : 0);
})().catch(e => { console.error(e); process.exit(1); });
