import re
p = 'ep_contador/web/shots.js'   # rodar a partir da raiz do repositório
s = open(p).read()
def rep(old, new):
    global s
    assert old in s, old[:70]
    s = s.replace(old, new, 1)
# Clara close: pose, zoom, sofa front
rep("armR: 30, bendR: 100, armL: 20, bendL: 70 });\n  const bgSvg", "armR: 12, bendR: 30, armL: 12, bendL: 30 });\n  const bgSvg")
rep("face: 0.08, expr: 'happy', glisten: 1,", "face: 0.08, expr: 'soft', glisten: 1,")
rep("cf(R, -120, 482, 285, z0, 880), cf(R, -120, 482, 285, z1, 880)", "cf(R, -120, 482, 262, z0, 900), cf(R, -120, 482, 262, z1, 900)")
rep("Lr(1, `<g>${clara}</g>${warmSpot", "Lr(1, `<g>${clara}</g>${atP(R, -120, 472, sofaFront(430, '#a8506a'))}${warmSpot")
s = s.replace("claraClose(T, t, 2.5, 3.0, 66.5, 82.6)", "claraClose(T, t, 3.3, 3.95, 66.5, 82.6)")
# hug rewrite
i0 = s.index("// CENA 8"); i1 = s.index("// CENA 9")
hug = '''// CENA 8 (1:22.6–1:26.2) — O ABRAÇO E O ZERO (plano lateral limpo; nada na frente do casal; o número fica no braço, longe dos rostos)
SHOTS.push({ t0: 82.6, draw(t, T) {
  const R = RB, st = numState(PULSE_POLO, T), lean = E.inOut(clamp(t / 1.2)), sep = lerp(190, 128, lean);
  const pp = R.P(-sep / 2 - 40, 0, 400), cp = R.P(sep / 2 - 40, 0, 400), s = pp.k * 1.04, sc = cp.k * 0.94;
  const reach = lerp(10, 72, lean);
  const clara = person('clara', { x: cp.x, y: cp.y, s: sc, t: T, side: true, face: -1, expr: 'soft', glisten: 1, tilt: 3 * lean, armFront: reach, armBack: 30 });
  const polo = person('polo', { x: pp.x, y: pp.y, s, t: T, side: true, face: 1, expr: 'soft', lx: 0.6, ly: 0.4, tilt: -3 * lean, armFront: reach, armBack: 24 });
  const hx = pp.x + (7 + 54.5 + 52) * s, hy = pp.y - 196 * s;       // mão do Polo, nas costas/cintura da Clara
  const tag = `<g transform="translate(${f2(hx)} ${f2(hy + 6 * s)}) scale(${f2(s * 0.9)})">${numSwap(st, { t: T })}</g>`;
  const items = [{ D: 400, svg: castShadow(pp, 1) + clara + polo + tag }];
  return { cam: lerpCam(cf(R, -40, 400, 235, 1.45, 940), cf(R, -40, 400, 235, 1.75, 940), E.inOut(clamp(t / 3.4))), layers: [Lr(1, livingSet(T, t, items, { noSofa: true }) + nightFinish(R, T) + motes(T, 700, 380, 520, 560, 20, 14))] };
} });
'''
s = s[:i0] + hug + s[i1:]
rep("cf(R, 0, 330, 235, 1.32, 920), cf(R, -90, 330, 205, 1.9, 900)", "focus(R.P(0, 0, 330).x, R.P(0, 0, 330).y, 1.42, 1300), cf(R, -90, 330, 205, 1.9, 900)")
rep("translate(540 ${f2(430 - 14 * (1 - ap))})", "translate(540 ${f2(372 - 14 * (1 - ap))})")
open(p, 'w').write(s)
t = [float(x) for x in re.findall(r'\{ t0: ([0-9.]+), (?:xf: [0-9.]+, )?draw', s)] + [70.3, 73.2, 76.95]
t = sorted(t); t.append(90.36)
fr = [round((a + (b - a) * 0.55) * 30) for a, b in zip(t, t[1:])]
open('ep_contador/work/frames_mid.txt', 'w').write(','.join(map(str, fr)))
print(len(fr), 'shots')
