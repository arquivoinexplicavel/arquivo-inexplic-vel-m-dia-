# 5 correções cirúrgicas (rodar da raiz do repositório)
W = 'ep_contador/web/'
def edit(path, pairs):
    s = open(path).read()
    for old, new in pairs:
        assert s.count(old) >= 1, (path, old[:80])
        s = s.replace(old, new, 1)
    open(path, 'w').write(s)

edit(W + 'shots.js', [
 # 1) escala na rua: Polo e cidadão ~45% menores, câmera recentrada no corpo menor
 ("s: 0.95, o: POLO({ t: T, face: 0.25, walk: T * 7.6", "s: 0.55, o: POLO({ t: T, face: 0.25, walk: T * 7.6"),
 ("focus(pp.x + 40, pp.y - 160, 2.3, 1060)", "focus(pp.x + 25, pp.y - 95, 2.3, 1060)"),
 ("id: 'cidadao', X: -500, D: 260, s: 0.95,", "id: 'cidadao', X: -500, D: 260, s: 0.54,"),
 ("focus(pc.x + 70, pc.y - 170, 2.15, 1030)", "focus(pc.x + 40, pc.y - 100, 2.15, 1030)"),
 ("${f2(pc.y - 380 * pc.k * 0.95)}", "${f2(pc.y - 380 * pc.k * 0.54)}"),
 ("id: 'cidadao', X: 360, D: 760, s: 0.9,", "id: 'cidadao', X: 360, D: 760, s: 0.52,"),
 ("id: 'polo', X: -470, D: 200, s: 0.95, o: POLO({ t: T, face: 0.9", "id: 'polo', X: -470, D: 200, s: 0.54, o: POLO({ t: T, face: 0.9"),
 ("focus(pb.x + 120, pb.y - 160, 2.0, 1030)", "focus(pb.x + 70, pb.y - 95, 2.0, 1030)"),
 # 3) balão de pensamento sai da cabeça do Polo
 ("translate(${f2(pp.x + 160 * pp.k)} ${f2(pp.y - 520 * pp.k)})", "translate(${f2(pp.x + 30 * pp.k)} ${f2(pp.y - 610 * pp.k)})"),
 # 4) Polo preocupado/tenso ao perguntar
 ("expr: 'worried', lx: -0.8, ly: 0.1, mouth: talkW(T), armL: 80", "expr: 'worried', tense: true, lx: -0.8, ly: 0.1, mouth: talkW(T), armL: 80"),
 # 5) sofá ATRÁS da Clara (assento dentro do fundo desfocado; nada na frente dela)
 ("[{ D: 502, svg: atP(R, -120, 502, sofaBack(430, '#a8506a')) }], { noSofa: true }", "[{ D: 502, svg: atP(R, -120, 502, sofaBack(430, '#a8506a')) }, { D: 486, svg: atP(R, -120, 486, sofaFront(430, '#a8506a')) }], { noSofa: true }"),
 ("${atP(R, -120, 472, sofaFront(430, '#a8506a'))}", ""),
])
# 2) luminárias pendentes do café mais perto do teto (fora das cabeças)
edit(W + 'rooms.js', [
 ('<path d="M 0 0 V 150" stroke="${OL}" stroke-width="5"/><path d="M -46 210 Q -46 150 0 148 Q 46 150 46 210 Z"', '<path d="M 0 0 V 40" stroke="${OL}" stroke-width="5"/><path d="M -46 100 Q -46 40 0 38 Q 46 40 46 100 Z"'),
 ('<ellipse cx="0" cy="210" rx="46" ry="9"', '<ellipse cx="0" cy="100" rx="46" ry="9"'),
 ('<ellipse cx="0" cy="260" rx="120" ry="90"', '<ellipse cx="0" cy="150" rx="120" ry="90"'),
])
# 4) boca tensa (só quando tense: true)
s = open(W + 'characters.js').read()
anchor = "  else if (e === 'laugh' || e === 'joy' || m > 0.05) {"
assert anchor in s
s = s.replace(anchor, "  else if (d.tense && m > 0.05) s += `<ellipse cx=\"${f2(mx)}\" cy=\"${my + 4}\" rx=\"${f2(8 + m * 2)}\" ry=\"${f2(4 + m * 7)}\" fill=\"#7a2230\" stroke=\"${INK9}\" stroke-width=\"3.5\"/>`;\n" + anchor, 1)
open(W + 'characters.js', 'w').write(s)
print('ok')
