import re
# rodar a partir da raiz do repositório
W = 'ep_contador/web/'
def edit(path, pairs, count=1):
    s = open(path).read()
    for old, new in pairs:
        assert old in s, (path, old[:70])
        s = s.replace(old, new, count)
    open(path, 'w').write(s)

# ---------- pulse.js: close do pulso com mão cor de pele e manga na cor da cena ----------
p = W + 'pulse.js'; s = open(p).read()
a = s.index('function wristArm(o = {}) {'); b = s.index('// fundo desfocado de close')
new_fn = '''const SLV = {   // cor da manga/pele por cena (close do pulso)
  red:  { sleeve: '#d8584a', sleeveD: '#b03c32', skin: '#f4c4a1' },   // Polo aos 17
  blue: { sleeve: '#6a9ad0', sleeveD: '#4c7ab0', skin: '#f4c4a1' },   // Polo no café (22)
  pink: { sleeve: '#e88aa0', sleeveD: '#c4647e', skin: '#dba67c' },   // pulsos da Clara
};
function wristArm(o = {}) {
  const pull = clamp(o.pull || 0), cuffY = lerp(86, -58, E.inOut(pull)), skin = o.skin || '#f4c4a1', skinD = shade(skin, 0.2), sl = o.sleeve || '#ffc928', slD = o.sleeveD || '#e0a514';
  let s = '';
  s += `<rect x="-64" y="-80" width="128" height="190" rx="34" fill="${skin}" stroke="${OL}" stroke-width="8"/><rect x="-64" y="-80" width="128" height="190" rx="34" fill="url(#pSkin)"/>`;
  s += `<path d="M 34 -68 q 12 70 0 160" stroke="${skinD}" stroke-width="16" opacity="0.45" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M -44 -66 q 4 60 0 140" stroke="#fff" stroke-width="10" opacity="0.22" fill="none" stroke-linecap="round"/>`;
  if (o.num) s += `<g transform="translate(0 6) scale(${o.nk || 1.05})">${o.num}</g>`;
  // mão (cor de pele): punho fechado ou aberta, sobre o pulso
  s += `<g transform="translate(0 -52)">`;
  if (o.hand === 'open') {
    for (const [a_, l] of [[-24, 128], [-8, 146], [8, 140], [24, 118]]) s += `<g transform="translate(0 -26) rotate(${a_})"><rect x="-17" y="${-l}" width="34" height="${l}" rx="17" fill="${skin}" stroke="${OL}" stroke-width="7"/><path d="M -6 ${-l + 22} v 34" stroke="${skinD}" stroke-width="4" opacity="0.5" stroke-linecap="round"/></g>`;
    s += `<g transform="translate(66 -30) rotate(52)"><rect x="-14" y="-82" width="30" height="86" rx="15" fill="${skin}" stroke="${OL}" stroke-width="7"/></g>`;
    s += `<ellipse cx="0" cy="-46" rx="74" ry="58" fill="${skin}" stroke="${OL}" stroke-width="8"/>`;
  } else {
    s += `<path d="M -84 -22 C -108 -112 -96 -196 -40 -222 C 10 -240 72 -216 90 -160 C 104 -108 96 -58 90 -22 Z" fill="${skin}" stroke="${OL}" stroke-width="9"/>`;
    s += `<path d="M -34 -214 q 4 50 -2 100 M 6 -222 q 6 56 0 108 M 44 -206 q 6 48 0 96" stroke="${skinD}" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.8"/>`;
    s += `<path d="M 80 -78 Q 150 -96 140 -146 Q 126 -170 96 -130" fill="${skin}" stroke="${OL}" stroke-width="9" stroke-linejoin="round"/>`;
  }
  s += `<ellipse cx="-40" cy="-170" rx="18" ry="30" fill="#fff" opacity="0.2" transform="rotate(-12 -40 -170)"/></g>`;
  // manga (por cima — cobre o número quando puxada)
  s += `<path d="M -84 ${f2(cuffY + 26)} L -112 760 L 112 760 L 84 ${f2(cuffY + 26)} Z" fill="${sl}" stroke="${OL}" stroke-width="9" stroke-linejoin="round"/>`;
  s += `<path d="M 30 ${f2(cuffY + 40)} Q 52 400 40 760 L 112 760 L 84 ${f2(cuffY + 26)} Z" fill="${slD}" opacity="0.5"/><path d="M -62 ${f2(cuffY + 60)} Q -80 400 -92 760" stroke="#fff" stroke-width="12" opacity="0.2" fill="none" stroke-linecap="round"/>`;
  s += `<rect x="-92" y="${f2(cuffY - 12)}" width="184" height="62" rx="20" fill="${slD}" stroke="${OL}" stroke-width="8"/>`;
  for (let i = -3; i <= 3; i++) s += `<path d="M ${i * 24} ${f2(cuffY - 4)} v 46" stroke="${shade(slD, 0.28)}" stroke-width="3.5" opacity="0.6" stroke-linecap="round"/>`;
  return s;
}

'''
open(p, 'w').write(s[:a] + new_fn + s[b:])

# ---------- characters2.js: idle contínuo (respiração, balanço de cabeça, braços, gesto ao falar) ----------
edit(W + 'characters2.js', [
 ("  if (d.mouth > 0.05) d.headTilt += Math.sin(d.t * 11) * 2.5;\n",
  "  if (d.mouth > 0.05) d.headTilt += Math.sin(d.t * 11) * 2.5;\n  d.headTilt += Math.sin(d.t * 0.8 + P.seed) * 1.3;                                                      // balanço de cabeça contínuo (ninguém congelado)\n  if (d.walk == null) { d.armL += Math.sin(d.t * 1.3 + P.seed) * 1.8; d.armR += Math.sin(d.t * 1.3 + P.seed + 1.6) * 1.8; }   // braços respiram\n  if (d.mouth > 0.05 && !d.holdR && !d.side && !d.back && d.armR < 20) { const g_ = 0.5 + 0.5 * Math.sin(d.t * 3.1 + P.seed); d.armR += 16 * g_; d.bendR += 22 * g_; }   // gesto ao falar\n"),
 ("g += `<g transform=\"translate(0 ${f2(breath * 0.4)})\">`;", "g += `<g transform=\"translate(0 ${f2(breath * 0.7)})\">`;"),
])
# ---------- characters.js: expressão 'calm' (olhos relaxados) ----------
edit(W + 'characters.js', [
 ("sad: [0, -10], soft: [-2, -4] }", "sad: [0, -10], soft: [-2, -4], calm: [0, -3] }"),
 ("e === 'sad' ? 0.18 : 0);", "e === 'sad' ? 0.18 : 0, e === 'calm' ? 0.28 : 0);"),
])
# ---------- main.js: deriva suave de câmera (paralaxe discreta) ----------
edit(W + 'main.js', [
 ("  const r = shot.draw(t, T);\n", "  const r = shot.draw(t, T);\n  r.cam = Object.assign({}, r.cam, { x: r.cam.x + Math.sin(T * 0.37) * 7, y: r.cam.y + Math.sin(T * 0.29 + 1) * 4 });   // pan lento: camadas com profundidades diferentes dão paralaxe\n"),
])

# ---------- shots.js ----------
p = W + 'shots.js'; s = open(p).read()
def rep(old, new, cnt=1):
    global s
    assert old in s, old[:80]
    s = s.replace(old, new, cnt)
# easing (easeInOutCubic) onde havia movimento linear
rep("D = lerp(980, 200, clamp(t / 4.0)), X = lerp(-520, -470, clamp(t / 4))", "D = lerp(980, 200, E.inOut(clamp(t / 4.0))), X = lerp(-520, -470, E.inOut(clamp(t / 4)))")
rep("const px = lerp(380, 1300, clamp(t / 2.75))", "const px = lerp(380, 1300, E.inOut(clamp(t / 2.75)))")
rep("gx = lerp(380, 92, E.out(clamp(t / 2.1)))", "gx = lerp(380, 92, E.inOut(clamp(t / 2.1)))")
rep("lerp(340, 2300, E.in(clamp(t / 2.0)) * 0.55 + clamp(t / 2.0) * 0.45)", "lerp(340, 2300, E.inOut(clamp(t / 2.0)))")
rep("lerp(40, 10, clamp(t / 2))", "lerp(40, 10, E.inOut(clamp(t / 2)))")
rep("cf(R, -30, 700, 150, 1.65, 860), clamp(t / 2.0))", "cf(R, -30, 700, 150, 1.65, 860), E.inOut(clamp(t / 2.0)))")
rep("D = lerp(372, 640, E.in(clamp(t / 1.1)))", "D = lerp(372, 640, E.inOut(clamp(t / 1.1)))")
rep("D = lerp(735, 560, E.out(clamp((t - 0.3) / 1.6))), X = lerp(300, 150, E.out(clamp((t - 0.3) / 1.6)))", "D = lerp(735, 560, E.inOut(clamp((t - 0.3) / 1.6))), X = lerp(300, 150, E.inOut(clamp((t - 0.3) / 1.6)))")
rep("D = lerp(740, 520, E.out(p))", "D = lerp(740, 520, E.inOut(p))")
rep("lerp(170, 112, clamp(t / 0.5))", "lerp(170, 112, E.out(clamp(t / 0.5)))")
# pop-ups com easeOutBack
rep("scale(1.4)\" opacity=\"${f2(1 - E.in(clamp((T - 8.1 - 1) / 0.6)))}\">", "scale(${f2(1.4 * E.back(clamp((T - 8.1) / 0.3)))})\" opacity=\"${f2(1 - E.in(clamp((T - 8.1 - 1) / 0.6)))}\">")
rep("scale(0.62)\">${mutedBubble(T)}", "scale(${f2(0.62 * E.back(clamp((T - 11.0) / 0.3)))})\">${mutedBubble(T)}")
# close do pulso: manga na cor da cena, mão de pele
rep("wristArm({ num: numSwap(st, { t: T }), hand: 'fist', nk: 1.1 })", "wristArm(Object.assign({ num: numSwap(st, { t: T }), hand: 'fist', nk: 1.1 }, SLV.red))")
rep("wristArm({ num: numSwap(st, { t: T }), hand: 'fist', nk: 1.1 })", "wristArm(Object.assign({ num: numSwap(st, { t: T }), hand: 'fist', nk: 1.1 }, SLV.blue))")
rep("wristArm({ num: glowNum(0, { t: T, dim: 1 }), hand: 'open', nk: 1.1 })", "wristArm(Object.assign({ num: glowNum(0, { t: T, dim: 1 }), hand: 'open', nk: 1.1 }, SLV.pink))")
rep("wristArm({ num: numSwap(st, { t: T }), hand: 'open', nk: 1.1 })", "wristArm(Object.assign({ num: numSwap(st, { t: T }), hand: 'open', nk: 1.1 }, SLV.pink))")
rep("<ellipse rx=\"64\" ry=\"54\" fill=\"#1d1a22\" stroke=\"${OL}\" stroke-width=\"8\"/><path d=\"M -50 -28 q 40 -22 88 -4\" stroke=\"#4a4458\" stroke-width=\"5\" fill=\"none\"/>", "<ellipse rx=\"64\" ry=\"54\" fill=\"#f4c4a1\" stroke=\"${OL}\" stroke-width=\"8\"/><path d=\"M -50 -28 q 40 -22 88 -4\" stroke=\"#c89a7a\" stroke-width=\"5\" fill=\"none\"/>")
# cena 9: câmera do peito pra cima, centralizada; olhar calmo; título com pop; coração ao lado
rep("expr: 'neutral', lx: 0, ly: 0, headTilt: Math.sin(T * 0.9) * 1.5, mouth: T > 89.4", "expr: 'calm', lx: 0, ly: 0.15, headTilt: Math.sin(T * 0.9) * 1.5, mouth: T > 89.4")
rep("lerpCam(focus(R.P(0, 0, 330).x, R.P(0, 0, 330).y, 1.42, 1300), cf(R, -90, 330, 205, 1.9, 900), E.inOut(end))", "push(focus(pp.x, pp.y - 242, 2.7, 977), t, 4.2, 0.04)")
rep("translate(${f2(ph.x - 210 * ph.k)} ${f2(ph.y - 330 * ph.k - 50 * E.out(clamp((T - 89.35) / 0.9)))}) scale(1.1)", "translate(${f2(ph.x + 125 * ph.k)} ${f2(ph.y - 300 * ph.k - 60 * E.out(clamp((T - 89.35) / 0.9)))}) scale(${f2(1.1 * E.back(clamp((T - 89.35) / 0.3)))})")
rep("translate(540 ${f2(372 - 14 * (1 - ap))})\"", "translate(540 ${f2(372 - 14 * (1 - ap))}) scale(${f2(0.7 + 0.3 * E.back(clamp((t - 0.3) / 0.6)))})\"")
# poeira/luz leve nos cenários que ainda não tinham
rep("  return s + painter(its);\n}\n// 2) Sala acolhedora", "  return s + painter(its) + motes(T, 640, 300, 700, 760, 16, 21, '#fff2c8');\n}\n// 2) Sala acolhedora")
rep("  return s + painter(its);\n}\n// 4) Parque", "  return s + painter(its) + motes(T, 640, 300, 700, 760, 16, 22, '#fff2c8');\n}\n// 4) Parque")
rep("  return s + `<rect x=\"-900\" y=\"-900\" width=\"3800\" height=\"3600\" fill=\"#ff8a3a\" opacity=\"0.1\"/>`;", "  return s + `<rect x=\"-900\" y=\"-900\" width=\"3800\" height=\"3600\" fill=\"#ff8a3a\" opacity=\"0.1\"/>` + motes(T, 640, 260, 700, 760, 18, 23, '#ffe0b0');")
# fade de 0,15 s entre todas as cenas (menos a primeira)
s = re.sub(r'\{ t0: ([0-9.]+), draw', r'{ t0: \1, xf: 0.15, draw', s)
s = s.replace('({ t0, draw(t, T)', '({ t0, xf: 0.15, draw(t, T)')
s = s.replace("{ t0: 0, xf: 0.15, draw", "{ t0: 0, draw")
open(p, 'w').write(s)

# ---------- sfx.py: whoosh também nos cortes com fade ----------
edit('ep_contador/sfx.py', [
 ("re.findall(r'\\{ t0: ([0-9.]+), draw', _src)", "re.findall(r'\\{ t0: ([0-9.]+),(?: xf: [0-9.]+,)? draw', _src)"),
 ("_xf = set(float(x) for x in re.findall(r'\\{ t0: ([0-9.]+), xf:', _src))", "_xf = set()   # ep_contador: fade de 0,15 s em todos os cortes, mantendo o whoosh"),
])
print('ok')
