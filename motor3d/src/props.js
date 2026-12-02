// Adereços de episódio (Ep. 4 em diante): objetos e luzes que a HISTÓRIA pede e que NÃO fazem parte dos cenários validados.
// Ficam fora de cenas/*.js para não mexer na biblioteca aprovada. Cada adereço só aparece no shot que o liga em `shot.props`:
//   "props": { "xicaras": true, "celular": { "modo": "mao|bolso|chao|mesa", ... }, "janelaVermelha": {...}, "porta": { "de": 0, "para": 1 }, "luzHall": true }
// Tudo é função pura do tempo do shot (render determinístico) e SEM VERDE (o main.js roda auditarVerde() de novo depois de criar os adereços).
import * as THREE from 'three';
import { criarKit } from '../cenas/kit.js';
import { criarPropsSerie } from './props_serie.js';
import { maoPos } from './personagens.js';
import { entradaBack } from './fluidez.js';
import * as TX from './texturas.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = u => u * u * (3 - 2 * u);
const lerp = (a, b, k) => a + (b - a) * k;
const _v = new THREE.Vector3();
function naMao(card, xy, dz = 0.1) { card.group.updateMatrixWorld(true); return card.pivot.localToWorld(_v.set(xy[0], xy[1], dz)).clone(); }   // ponto da mão (coordenadas do cartão) → mundo

// ------------------------------------------------------------------------------------------------ celular
function criarCelular(kit) {
  const { T, Basic, caixaR } = kit, g = new THREE.Group();
  caixaR(g, 0.075, 0.155, 0.006, 0.008, T('#1c1822'), 0, 0, 0, { cast: false });
  // tela acesa (branco azulado, sem verde). Ficava preta por z-fighting com o corpo (0,7 mm de folga a 2,5 m): agora fica 6 mm à frente e com polygonOffset
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.067, 0.143), Basic('#dbe6ff', { fog: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
  tela.position.z = 0.009; g.add(tela);
  g.userData.tela = tela;
  return g;
}

// ------------------------------------------------------------------------------------------------ smartphone (opt-in: "celular": { "smartphone": true, ... })
// Mesmo tamanho e mesmos modos do celular simples, mas com cara de aparelho: corpo escuro com aro, entalhe, tela azul-clara de CHAMADA RECEBIDA
// (avatar, nome, botão vermelho de recusar e botão branco de atender: SEM verde, nem no ícone de atender) e um halo frio sutil.
function criarSmartphone(kit) {
  const { T, caixaR, halo } = kit, g = new THREE.Group();
  caixaR(g, 0.077, 0.157, 0.005, 0.010, T('#4a4458'), 0, 0, -0.001, { cast: false });                 // aro
  caixaR(g, 0.075, 0.155, 0.006, 0.008, T('#14111a'), 0, 0, 0, { cast: false });                       // corpo
  const tex = TX.canvasTex(256, 544, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e6eeff'); gr.addColorStop(1, '#86aaf4'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#14111a'; c.beginPath(); c.roundRect(w / 2 - 34, 10, 68, 16, 8); c.fill();             // entalhe da câmera
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, 188, 66, 0, 7); c.stroke();   // anel da chamada
    c.fillStyle = '#f2c4a2'; c.beginPath(); c.arc(w / 2, 188, 52, 0, 7); c.fill();                       // avatar
    c.fillStyle = '#6b4a3c'; c.beginPath(); c.arc(w / 2, 178, 34, Math.PI, 0); c.fill();
    c.fillStyle = '#ff4a3c'; c.beginPath(); c.arc(w / 2 - 6, 224, 30, 0.1, Math.PI - 0.1); c.fill(); c.fillStyle = '#f2c4a2'; c.beginPath(); c.arc(w / 2, 214, 26, 0, 7); c.fill();   // ombros/rosto simples
    c.fillStyle = '#1f2f6b'; c.font = '700 40px sans-serif'; c.textAlign = 'center'; c.fillText('IRMÃO', w / 2, 300);
    c.fillStyle = '#3d57a8'; c.font = '600 26px sans-serif'; c.fillText('chamando…', w / 2, 340);
    c.fillStyle = '#ff4a3c'; c.beginPath(); c.arc(w / 2 - 62, 470, 38, 0, 7); c.fill();                 // recusar (vermelho)
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(w / 2 - 82, 462, 40, 14, 7); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w / 2 + 62, 470, 38, 0, 7); c.fill();                 // atender (branco com ícone azul; nunca verde)
    c.fillStyle = '#3d57a8'; c.beginPath(); c.roundRect(w / 2 + 46, 452, 32, 36, 8); c.fill();
  });
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.067, 0.143), new THREE.MeshBasicMaterial({ map: tex, fog: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
  tela.position.z = 0.009; g.add(tela);
  halo(g, 0, 0, 0.02, 0.42, 0.20, '150,190,255');                                                      // brilho frio sutil ao redor da tela
  g.userData.tela = tela; g.userData.smart = true;
  return g;
}

// ------------------------------------------------------------------------------------------------ xícara de café (frio: sem vapor)
function criarXicara(kit) {
  const { T, cil, toro } = kit, g = new THREE.Group();
  cil(g, 0.062, 0.058, 0.008, T('#f2e6d6'), 0, 0.004, 0, 20, { cast: false });                    // pires
  cil(g, 0.042, 0.03, 0.062, T('#f6ecdc'), 0, 0.039, 0, 20, { cast: false });                     // corpo
  cil(g, 0.036, 0.036, 0.004, T('#3a2014'), 0, 0.068, 0, 20, { cast: false });                    // café
  toro(g, 0.02, 0.006, Math.PI * 1.3, T('#f6ecdc'), 0.047, 0.04, 0, [0, 0, -Math.PI * 0.65], [6, 12]);   // alça
  return g;
}

// ------------------------------------------------------------------------------------------------ janela com luz vermelha (a que o Polo vê da esquina)
function criarJanelaVermelha(kit) {
  const { T, Basic, B, halo } = kit, g = new THREE.Group();
  B(g, -0.9, 0.9, -1.0, 1.0, -0.09, 0.0, T('#2a1c24'), { cast: false });                              // moldura escura
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 1.84), Basic('#ff2c1c', { fog: false })); vidro.position.z = 0.003; g.add(vidro);
  B(g, -0.03, 0.03, -0.92, 0.92, 0.0, 0.05, T('#2a1c24'), { cast: false }); B(g, -0.82, 0.82, -0.03, 0.03, 0.0, 0.05, T('#2a1c24'), { cast: false });   // caixilho em cruz
  halo(g, 0, 0, 0.6, 7.0, 0.8, '255,40,28');
  const luz = new THREE.PointLight(0xff2a1a, 0, 12, 1.8); luz.position.set(0, -0.2, 1.4); g.add(luz);
  g.userData.luz = luz;
  return g;
}

export function criarProps(cena) {
  const kit = criarKit(4242), S = cena.scene, P = {};
  const add = (o) => { o.visible = false; S.add(o); return o; };

  // ---- celular (um só objeto, vários modos)
  P.celular = add(criarCelular(kit));
  P.celularSmart = add(criarSmartphone(kit));                // só aparece com "celular": { "smartphone": true }
  // ---- xícaras na mesa de centro do apartamento (cx=1.9, cz=-1.0; tampo a y=0.425; revista a y=0.452)
  if (cena.nome === 'apartamento') {
    P.xicaras = new THREE.Group();
    const a = criarXicara(kit); a.position.set(1.62, 0.452, -1.03); a.rotation.y = 0.5;
    const b = criarXicara(kit); b.position.set(2.18, 0.425, -0.88); b.rotation.y = 2.4;
    P.xicaras.add(a, b); add(P.xicaras);
    // porta: o grupo já vem do cenário (apartamento.js expõe scene.userData.porta)
    P.porta = S.userData.porta || null;
    // luz do corredor atrás da porta: painel quente + ponto de luz que entra na sala quando a porta abre
    const hall = new THREE.Group();
    const painel = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.6), kit.Basic('#ffd9a0', { fog: false })); painel.position.set(-4.3, 1.3, -1.72); painel.rotation.y = Math.PI / 2; hall.add(painel);
    const lh = new THREE.PointLight(0xffb468, 0, 9, 1.6); lh.position.set(-3.6, 1.5, -1.7); hall.add(lh); hall.userData.luz = lh;
    P.hall = add(hall);
  }
  // ---- janela vermelha na fachada (rua): posição escolhida no shot
  if (cena.nome === 'rua') P.janelaVermelha = add(criarJanelaVermelha(kit));

  const serie = criarPropsSerie(cena, kit, S);   // série Seu Agenor: aviso, porta, geladeira, notas, copo, cadeado, mesa de venda (só aparecem se o shot pedir)
  // atualiza o que o shot pede; `st` = estado do Polo (posição/vista) e `poloGroup` = card do Polo (o celular na mão acompanha o card)
  function atualizar(shot, t, st, poloGroup, ctx) {
    const cfg = shot.props || {}, s = t - shot.t0, dur = shot.t1 - shot.t0, u = clamp(s / dur);
    for (const k of Object.keys(P)) if (P[k] && P[k].isObject3D) P[k].visible = false;
    if (P.xicaras && cfg.xicaras) P.xicaras.visible = true;

    if (P.janelaVermelha && cfg.janelaVermelha) {
      const j = cfg.janelaVermelha; P.janelaVermelha.visible = true;
      P.janelaVermelha.position.set(j.x, j.y, j.z ?? -4.55); P.janelaVermelha.scale.setScalar(j.esc ?? 1.5);
      const pulso = 0.8 + 0.2 * Math.sin(t * 7.5);
      P.janelaVermelha.userData.luz.intensity = (j.forca ?? 9) * pulso;
    }

    if (P.porta && cfg.porta !== undefined) {
      const ab = cfg.porta, k = typeof ab === 'number' ? ab : lerp(ab.de, ab.para, smooth(clamp(ab.ease === 'rapido' ? u * 2 : u)));
      const th = k * (cfg.portaAng ?? 1.45), [px, pz] = P.porta.pivo, g = P.porta.grupo;
      g.rotation.y = th; g.position.set(px - (px * Math.cos(th) + pz * Math.sin(th)), 0, pz - (-px * Math.sin(th) + pz * Math.cos(th)));
      if (P.hall) { P.hall.visible = k > 0.02; P.hall.userData.luz.intensity = 14 * smooth(clamp(k * 1.6)); }
    } else if (P.porta) { P.porta.grupo.rotation.y = 0; P.porta.grupo.position.set(0, 0, 0); }

    const c = cfg.celular;
    if (c) {
      const ph = c.smartphone ? P.celularSmart : P.celular; ph.visible = true; ph.parent !== S && S.add(ph); ph.rotation.order = 'YXZ';
      const lado = c.lado ?? 1, pulso = 0.5 + 0.5 * Math.sin(t * 9);
      ph.userData.tela.material.color.set(ph.userData.smart ? '#ffffff' : (c.cor || '#dbe6ff'));
      ph.scale.setScalar(1.35);                                                              // celular de desenho animado: um pouco maior que o real para ler a 2,5 m
      if (c.modo === 'mao' && ctx && ctx.cinema && ctx.polo && st.d && c.preso !== false) {
        // Motor Cinema v2: PRESO À MÃO — a posição vem do braço desenhado (ombro → cotovelo → mão, igual ao person()), então o celular acompanha o gesto,
        // gira junto com o antebraço (ângulo = armR + bendR) e entra com "pop" (easeOutBack). c.preso:false volta ao modo antigo.
        const d = st.d, ang = ((lado > 0 ? d.armR : d.armL) ?? 8) + ((lado > 0 ? d.bendR : d.bendL) ?? 12), B = Math.max(0, Math.min(2.2, ang * Math.PI / 180 - 0.2)), mp = maoPos(d, lado, 1);
        ph.position.copy(naMao(ctx.polo, [mp[0] + (c.dx ?? 0), mp[1] + (c.dy ?? 0.02)], c.dz ?? 0.1));
        ph.rotation.set(-0.25, poloGroup.rotation.y, lado * (0.12 + 0.3 * B));
        ph.scale.setScalar(1.35 * Math.max(0.001, entradaBack(s, c.t0 ?? 0, 0.25)));
      } else if (c.modo === 'mao') {
        // na mão do Polo (acompanha o card): altura do peito, balançando com a passada
        const w = poloGroup.position, yaw = poloGroup.rotation.y;
        const dx = (c.dx ?? 0.24) * lado, dy = (c.dy ?? 0.66) + 0.015 * Math.sin(t * 13), dz = 0.1;
        ph.position.set(w.x + Math.cos(yaw) * dx + Math.sin(yaw) * dz, w.y + dy, w.z - Math.sin(yaw) * dx + Math.cos(yaw) * dz);
        ph.rotation.set(-0.25, yaw, 0.12 * lado);
      } else if (c.modo === 'bolso') {
        // sobe do peito até o bolso do moletom e some ("só enfiei o celular no bolso")
        const e = smooth(clamp((s - (c.t0 ?? 0)) / ((c.t1 ?? dur) - (c.t0 ?? 0)))), w = poloGroup.position, yaw = poloGroup.rotation.y;
        const dx = lerp((c.dx ?? 0.24) * lado, 0.06 * lado, e), dy = lerp(c.dy ?? 0.66, 0.46, e), dz = lerp(0.1, 0.06, e);
        ph.position.set(w.x + Math.cos(yaw) * dx + Math.sin(yaw) * dz, w.y + dy, w.z - Math.sin(yaw) * dx + Math.cos(yaw) * dz);
        ph.rotation.set(-0.25 - 0.9 * e, yaw, 0.12 * lado * (1 - e)); ph.scale.setScalar(1.35 * (1 - 0.35 * smooth(clamp((e - 0.7) / 0.3))));
        ph.visible = e < 0.98;
      } else if (c.modo === 'mesa') {
        // deitado na mesa, vibrando e piscando (a ligação do pai)
        const vib = (Math.sin(t * 61) + Math.sin(t * 47)) * 0.0012 * (c.toca === false ? 0 : 1);
        ph.position.set(c.x + vib, c.y, c.z + vib * 0.6); ph.scale.setScalar(1.5); ph.rotation.order = 'XYZ'; ph.rotation.set(-Math.PI / 2, 0, c.rot ?? 0.25);
        ph.userData.tela.material.color.set(pulso > 0.5 ? '#ffffff' : '#9fb4e8');
      } else if (c.modo === 'chao') {
        // largado no chão: cai da mão, quica duas vezes e fica deitado com a tela acesa
        const t0 = c.cai ?? 0, ts = Math.max(0, s - t0), x0 = c.x0, y0 = c.y0 ?? 1.0, z0 = c.z0, x1 = c.x, z1 = c.z;
        const T1 = Math.sqrt(2 * y0 / 9.8);                                                // queda livre
        let y, k = clamp(ts / (T1 + 0.5));
        if (ts < T1) y = y0 - 0.5 * 9.8 * ts * ts; else { const q = ts - T1; y = 0.18 * Math.abs(Math.sin(q * 6.5)) * Math.exp(-q * 5.5); }
        const kx = smooth(clamp(ts / T1));
        ph.position.set(lerp(x0, x1, kx), (c.chao ?? 0) + 0.006 + Math.max(0, y), lerp(z0, z1, kx)); ph.scale.setScalar(1.6);
        ph.rotation.order = 'XYZ'; ph.rotation.set(-Math.PI / 2 * smooth(clamp(ts / (T1 + 0.25))) - 0.4 * (1 - k), (c.rot ?? 0.6) * k, 0.8 * (1 - k));
        ph.visible = s >= t0;
      }
    }
    serie.atualizar(shot, t, st, poloGroup, ctx || {});
  }
  return { P, atualizar };
}
