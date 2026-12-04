// Uso: node tools/export_shots.js [saida.json] — cortes, cena/tod, tags de som e passos (para tools/audio.py)
const fs = require('fs'); global.window = global; eval(fs.readFileSync(__dirname + '/../web/shots.js', 'utf8'));
const out = process.argv[2] || __dirname + '/../work/shots.json';
const mid = v => Array.isArray(v) ? (v[0] + v[1]) / 2 : v;
const todAt = (s, u) => { const r = s.range || [0, 1], k = r[0] + (r[1] - r[0]) * u; return Array.isArray(s.tod) ? s.tod[0] + (s.tod[1] - s.tod[0]) * k : (s.tod || 0); };
const RATE = { walk: 7.5, run: 12.5 };
const shots = SHOTS.map((s, i) => {
  const steps = [];
  (s.actors || []).forEach(a => { if (a.k !== 'polo' || !RATE[a.pose]) return; const r = RATE[a.pose];
    const z = s.cam[2], gz = z < 1.2 ? 0.55 : z < 2.6 ? 0.85 : 1.0, ax = mid(a.x), pan = Math.max(-0.6, Math.min(0.6, (ax - s.cam[0]) * z / 270));
    for (let k = Math.ceil((s.t0 * r - Math.PI / 2) / Math.PI); ; k++) { const T = (Math.PI / 2 + k * Math.PI) / r; if (T >= s.t0 + s.d) break; if (T >= s.t0) steps.push({ t: +T.toFixed(4), g: gz, pan, run: a.pose === 'run' }); } });
  return { i, id: s.id, t0: +s.t0.toFixed(4), d: +s.d.toFixed(4), scene: s.scene, tod0: todAt(s, 0), tod1: todAt(s, 1), whip: s.whip || 0, flash: s.flash || 0, shake: s.shake || 0,
    bus: (s.props || []).some(p => p.type === 'bus'), cam: s.cam, snd: s.snd || [], steps, cap: s.cap };
});
fs.mkdirSync(require('path').dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ total: TOTAL, e8: E8, bpm: BPM, shots }, null, 1));
console.log('shots', shots.length, 'total', TOTAL.toFixed(2), 'passos', shots.reduce((a, s) => a + s.steps.length, 0), 'tags', shots.reduce((a, s) => a + s.snd.length, 0));
