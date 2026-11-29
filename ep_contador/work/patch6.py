W = 'ep_contador/web/shots.js'   # rodar da raiz do repositório
s = open(W).read()
def rep(old, new):
    global s
    assert old in s, old[:80]
    s = s.replace(old, new, 1)
# 5) sofá nítido e ATRÁS da Clara (encosto + assento no plano dela, desenhados antes dela); só o resto do cômodo fica desfocado
rep("[{ D: 502, svg: atP(R, -120, 502, sofaBack(430, '#a8506a')) }, { D: 486, svg: atP(R, -120, 486, sofaFront(430, '#a8506a')) }], { noSofa: true }", "[], { noSofa: true }")
rep("Lr(1, `<g>${clara}</g>${warmSpot", "Lr(1, `${atP(R, -120, 490, sofaBack(430, '#a8506a'))}${atP(R, -120, 482, sofaFront(430, '#a8506a'))}<g>${clara}</g>${warmSpot")
# 1) rua: o Polo começa menos distante (a escala em relação aos pedestres continua a pedida)
rep("D = lerp(980, 200, E.inOut(clamp(t / 4.0)))", "D = lerp(660, 200, E.inOut(clamp(t / 4.0)))")
open(W, 'w').write(s)
print('ok')
