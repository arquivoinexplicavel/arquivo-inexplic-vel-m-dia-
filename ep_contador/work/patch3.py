p = 'ep_contador/web/shots.js'   # rodar a partir da raiz do repositório
s = open(p).read()
def rep(old, new):
    global s
    assert old in s, old[:70]
    s = s.replace(old, new, 1)
# gancho: número dentro do quadro
rep("lerpCam(focus(950, 650, 1.6), focus(880, 700, 1.8), q)", "lerpCam(focus(885, 650, 1.6), focus(862, 700, 1.8), q)")
# cidadão: "o" de voz travada alternando com preocupado; zero apagado menor
rep("face: 0.55, expr: 'worried', mouth: 0.4 + 0.5 * Math.abs(Math.sin(T * 9)) * (T < 13.0 ? 1 : 0.3),", "face: 0.55, expr: (Math.sin(T * 5.5) > 0 && T < 13.2) ? 'o' : 'worried', mouth: 0.5,")
rep("holdL: wristTag({ n: 0, from: 0, tt: -1 }, { dim: 1, k: 0.5, dx: -8, dy: 30 }), lx: 0.6, headTilt: Math.sin(T * 7) * 2 }", "holdL: wristTag({ n: 0, from: 0, tt: -1 }, { dim: 1, k: 0.36, dx: -6, dy: 34 }), lx: 0.6, headTilt: Math.sin(T * 7) * 2 }")
# sala: Clara não corta no quadro
rep("cf(R, -125, 482, 255, 1.95, 950)", "cf(R, -150, 482, 255, 1.95, 950)")
rep("cf(R, -215, 482, 250, 2.2, 930)", "cf(R, -165, 482, 250, 2.1, 930)")
# abraço: braços mais baixos (cintura/costas), número pequeno abaixo do rosto
rep("const reach = lerp(10, 72, lean);", "const reach = lerp(10, 46, lean);")
rep("const hx = pp.x + (7 + 54.5 + 52) * s, hy = pp.y - 196 * s;", "const hx = pp.x + (7 + 44 + 52) * s, hy = pp.y - 168 * s;")
rep("translate(${f2(hx)} ${f2(hy + 6 * s)}) scale(${f2(s * 0.9)})", "translate(${f2(hx)} ${f2(hy + 22 * s)}) scale(${f2(s * 0.6)})")
rep("cf(R, -40, 400, 235, 1.45, 940), cf(R, -40, 400, 235, 1.75, 940)", "cf(R, -40, 400, 235, 1.7, 940), cf(R, -40, 400, 235, 2.0, 940)")
# encerramento: número do pulso maior
rep("holdL: wristTag(st, { t: T, dim: 1, k: 0.4, dx: -58, dy: 26 })", "holdL: wristTag(st, { t: T, dim: 1, k: 0.55, dx: -62, dy: 30 })")
open(p, 'w').write(s)
