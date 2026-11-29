// Casca de sala retangular com vãos (janelas/portas) para os cenários interiores. Paredes de espessura real (a câmera livre circula dentro),
// teto e laje. Cada parede é fatiada em caixas em volta dos vãos; assim a luz do sol entra de verdade pelo vão (sombras reais).
//   sala(kit, g, { x0, x1, z0, z1, H, esp, mats:{fundo,esq,dir,frente,teto}, vaos:{ fundo:[{x0,x1,y0,y1}], esq:[{z0,z1,y0,y1}], dir:[...], frente:[...] }, laje })
// Interior = [x0,x1] x [z0,z1] x [0,H]; fundo em z0, frente em z1, esquerda em x0, direita em x1.
export function sala(kit, g, o) {
  const { B } = kit, { x0, x1, z0, z1, H, mats } = o, esp = o.esp ?? 0.2, topo = H + (o.topo ?? 0.2), vaos = o.vaos || {};
  const fatia = (a, b, lista, mk) => {
    const pts = [a, b, ...lista.flatMap(v => [v.a, v.b])].filter(v => v >= a && v <= b).sort((p, q) => p - q).filter((v, i, arr) => i === 0 || v !== arr[i - 1]);
    for (let i = 0; i < pts.length - 1; i++) {
      const s = pts[i], e = pts[i + 1]; if (e - s < 1e-6) continue;
      const op = lista.find(v => s >= v.a - 1e-6 && e <= v.b + 1e-6);
      if (!op) mk(s, e, 0, topo); else { if (op.y0 > 0) mk(s, e, 0, op.y0); if (op.y1 < topo) mk(s, e, op.y1, topo); }
    }
  };
  const L = (arr, k0, k1) => (arr || []).map(v => ({ a: v[k0], b: v[k1], y0: v.y0, y1: v.y1 }));
  fatia(x0 - esp, x1 + esp, L(vaos.fundo, 'x0', 'x1'), (s, e, ya, yb) => B(g, s, e, ya, yb, z0 - esp, z0, mats.fundo, { tile: 1 }));
  fatia(x0 - esp, x1 + esp, L(vaos.frente, 'x0', 'x1'), (s, e, ya, yb) => B(g, s, e, ya, yb, z1, z1 + esp, mats.frente, { tile: 1 }));
  fatia(z0, z1, L(vaos.esq, 'z0', 'z1'), (s, e, ya, yb) => B(g, x0 - esp, x0, ya, yb, s, e, mats.esq, { tile: 1 }));
  fatia(z0, z1, L(vaos.dir, 'z0', 'z1'), (s, e, ya, yb) => B(g, x1, x1 + esp, ya, yb, s, e, mats.dir, { tile: 1 }));
  B(g, x0, x1, H, topo, z0, z1, mats.teto, { tile: 1.5 });
  B(g, x0 - esp, x1 + esp, -0.3, -0.004, z0 - esp, z1 + esp, o.laje || mats.fundo, { cast: false });   // topo 4 mm abaixo do piso (sem z-fighting)
  return { topo };
}
