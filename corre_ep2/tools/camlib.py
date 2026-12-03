#!/usr/bin/env python3
"""Contas de câmera do Ep. 2 (projeção, ângulo vertical, ajuste de distância).
Mesma convenção do motor: three.js, fov VERTICAL em graus, aspecto 9:16, câmera olha de `pos` para `lookAt`; roll ignorado.
Usado por gerar_shots.py (ajuste de câmeras) e por qa_camera.py (relatório)."""
import math

ASPECTO = 9 / 16
LIMITES = {  # volume seguro da câmera (meta.limites de cada cenário): x, y, z
    'cafe': ((-3.7, 3.7), (0.08, 3.0), (-2.9, 3.3)),
    'beco': ((-2.0, 2.0), (0.08, 7.0), (-20.0, 7.0)),
    'rua': ((-30.0, 30.0), (0.1, 12.0), (-4.6, 14.0)),
}


def sub(a, b): return [a[i] - b[i] for i in range(3)]
def add(a, b): return [a[i] + b[i] for i in range(3)]
def mul(a, k): return [a[i] * k for i in range(3)]
def dot(a, b): return sum(a[i] * b[i] for i in range(3))
def cross(a, b): return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
def norm(a):
    n = math.sqrt(dot(a, a)) or 1e-9
    return [x / n for x in a]
def dist(a, b): return math.sqrt(dot(sub(a, b), sub(a, b)))


def base(pos, la):
    f = norm(sub(la, pos)); r = norm(cross(f, [0, 1, 0])); u = cross(r, f)
    return f, r, u


def ndc(pos, la, fov, q):
    """Ponto do mundo -> (x, y) em coordenadas normalizadas (-1..1 = borda do quadro). None se atrás da câmera."""
    f, r, u = base(pos, la); v = sub(q, pos); z = dot(v, f)
    if z <= 0.05: return None
    t = math.tan(math.radians(fov) / 2)
    return dot(v, r) / (z * t * ASPECTO), dot(v, u) / (z * t)


def pitch(pos, la):
    """Graus de inclinação PARA BAIXO (positivo = olhando para baixo)."""
    d = sub(la, pos); h = math.hypot(d[0], d[2])
    return math.degrees(math.atan2(-d[1], h))


def altura_visivel(pos, la, fov):
    return 2 * dist(pos, la) * math.tan(math.radians(fov) / 2)


def caixa(c, hw, up, down):
    """Cabeça como caixa: devolve função(pos, la) -> pontos do mundo (cantos) usando o eixo 'direita' da câmera."""
    def pts(pos, la):
        _, r, _ = base(pos, la); r = norm([r[0], 0, r[2]])
        out = []
        for sx in (-1, 1):
            for y in (up, -down):
                out.append([c[0] + sx * r[0] * hw, c[1] + y, c[2] + sx * r[2] * hw])
        return out
    return pts


# cabeças (medidas nos renders: Polo de chapéu = 0,90–1,78 m de altura, aba ~0,80 m; Agenor careca sentado: centro no lookAt dos closes)
def cab_polo(x, z): return caixa([x, 1.28, z], 0.47, 0.56, 0.56)   # aba do fedora medida nos renders: ~0,92 m de largura
def cab_agenor_sentado(): return caixa([0.3, 1.12, 0.3], 0.34, 0.38, 0.56)


def cabe(pos, la, fov, caixas, margem=0.88):
    for cx in caixas:
        for q in cx(pos, la):
            p = ndc(pos, la, fov, q)
            if p is None or abs(p[0]) > margem or abs(p[1]) > margem: return False
    return True


def dentro(cena, p):
    (x0, x1), (y0, y1), (z0, z1) = LIMITES.get(cena, LIMITES['cafe'])
    return x0 <= p[0] <= x1 and y0 <= p[1] <= y1 and z0 <= p[2] <= z1


def afasta(pos, la, fov, caixas, cena, k_min=1.3, margem=0.88, fov_max=70):
    """Afasta a câmera ao longo do raio (lookAt -> pos) até as caixas caberem (|ndc| <= margem), no mínimo k_min x a distância original.
    Se bater no limite do cenário, abre o FOV (até fov_max). Devolve (pos, fov, ok)."""
    (x0, x1), (y0, y1), (z0, z1) = LIMITES.get(cena, LIMITES['cafe'])
    pos = [min(max(pos[0], x0), x1), min(max(pos[1], y0), y1), min(max(pos[2], z0), z1)]   # câmera que já nasceu fora do volume seguro volta para dentro
    d0 = dist(pos, la); u = norm(sub(pos, la))
    d = d0 * k_min
    best = None
    while d < d0 * 4:
        p = add(la, mul(u, d))
        if not dentro(cena, p): break
        if cabe(p, la, fov, caixas, margem): return [round(x, 3) for x in p], fov, True
        best = p; d += 0.02
    p = best if best is not None else add(la, mul(u, d0 * k_min))
    if not dentro(cena, p):  # recua só até a borda do cenário
        lo, hi = 0.0, 1.0
        pe = add(la, mul(u, d0));
        while not dentro(cena, add(la, mul(u, d))) and d > d0: d -= 0.02
        p = add(la, mul(u, d))
    f = fov
    while f < fov_max:
        f += 1
        if cabe(p, la, f, caixas, margem): return [round(x, 3) for x in p], f, True
    return [round(x, 3) for x in p], fov_max, False
