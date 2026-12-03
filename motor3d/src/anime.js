// Estilo ANIME do motor3d (opt-in: "cinema": { "anime": { ... } } no JSON do episódio). Sem o bloco nada daqui roda e o render é idêntico ao anterior.
//   1. celPass(): no cartão 2D do personagem (canvas já desenhado, ANTES de virar textura) acrescenta UMA sombra dura (cel-shading, um tom só,
//      sem degradê) do lado OPOSTO à luz e uma RIM LIGHT dourada fina na borda iluminada. O traço preto do personagem não é tocado
//      (pixels escuros são pulados) e a cor nunca ganha verde (a rim é âmbar: R ≥ G ≥ B).
//   2. bloomCfg()/Bloom: soft bloom em tela cheia (limiar suave nos realces quentes, 2 raios de desfoque, soma aditiva tingida de âmbar).
// A direção da luz entra em coordenadas de TELA (x para a direita, y para baixo; vetor unitário que aponta PARA a luz) e vem do main.js
// (direção do sol projetada nos eixos da câmera), então a sombra muda de lado quando a câmera gira.

// ----------------------------------------------------------------------------------------------------------------------- cel-shading + rim
// opts: { lx, ly, px (pixels por unidade 2D do cartão), sombra:[r,g,b] multiplicador, sombraLarg (unid., padrão 13), rim:[r,g,b] 0..255, rimForca (0..1),
//         rimLarg (unid., padrão 3.2), contorno (unid., espessura do traço = 6), so: 'tudo' | 'sombra' | 'rim' }
export function celPass(canvas, ctx, o) {
  const W = canvas.width, H = canvas.height, img = ctx.getImageData(0, 0, W, H), D = img.data;
  const lx0 = o.lx, ly0 = o.ly, n = Math.hypot(lx0, ly0) || 1, lx = lx0 / n, ly = ly0 / n;
  const px = o.px || 3, dS = (o.sombraLarg ?? 13) * px, dR = ((o.contorno ?? 6) + (o.rimLarg ?? 3.2)) * px;
  const sm = o.sombra || [0.64, 0.58, 0.80], rim = o.rim || [255, 196, 96], rk = o.rimForca ?? 0.78;
  // máscara compacta: 0 = fora, 1 = traço escuro (contorno/pupila), 2 = preenchimento
  const M = new Uint8Array(W * H);
  for (let i = 0, j = 0; i < M.length; i++, j += 4) {
    const a = D[j + 3]; if (a < 110) continue;
    const l = 0.299 * D[j] + 0.587 * D[j + 1] + 0.114 * D[j + 2];
    M[i] = l < 64 ? 1 : 2;
  }
  const dentro = (x, y) => x >= 0 && y >= 0 && x < W && y < H && M[y * W + x] !== 0;
  const sx = Math.round(-lx * dS), sy = Math.round(-ly * dS);         // aponta para longe da luz
  const rx = Math.round(lx * dR), ry = Math.round(ly * dR);            // aponta para a luz
  const out = new Uint8ClampedArray(D);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x; if (M[i] !== 2) continue;
      const j = i * 4;
      if (!dentro(x + sx, y + sy)) {                                       // o ponto "atrás" (longe da luz) está fora do corpo: faixa de sombra dura
        if (o.so !== 'rim') { out[j] = D[j] * sm[0]; out[j + 1] = D[j + 1] * sm[1]; out[j + 2] = D[j + 2] * sm[2]; }
      } else if (!dentro(x + rx, y + ry)) {                                // o ponto "na direção da luz" está fora: faixa de rim light (fina)
        if (o.so !== 'sombra') {
          const k = rk, r = 255 - (255 - D[j]) * (1 - k * rim[0] / 255), g = 255 - (255 - D[j + 1]) * (1 - k * rim[1] / 255), b = 255 - (255 - D[j + 2]) * (1 - k * rim[2] / 255);
          out[j] = r; out[j + 2] = Math.min(b, r); out[j + 1] = Math.min(g, r);   // nunca G > R
        }
      }
    }
  }
  img.data.set(out); ctx.putImageData(img, 0, 0);
}

// ----------------------------------------------------------------------------------------------------------------------- soft bloom (tela cheia)
// cfg: { forca: 0.35, limiar: 0.72, raios: [5, 16] (px em 1/4 de resolução), cor: [1, 0.86, 0.62] }
export class Bloom {
  constructor(W, H) {
    this.W = W; this.H = H; this.k = 4;
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    this.src = mk(W, H); this.sctx = this.src.getContext('2d', { willReadFrequently: true });
    this.pq = mk(W / this.k | 0, H / this.k | 0); this.pctx = this.pq.getContext('2d', { willReadFrequently: true });
    this.br = mk(this.pq.width, this.pq.height); this.bctx = this.br.getContext('2d', { willReadFrequently: true });
    this.bl = mk(this.pq.width, this.pq.height); this.blctx = this.bl.getContext('2d');
    this.out = mk(W, H); this.octx = this.out.getContext('2d');
  }
  // glCanvas: canvas do renderer (preserveDrawingBuffer). Devolve o canvas 2D com a imagem + bloom.
  aplicar(glCanvas, cfg) {
    const { W, H } = this, pw = this.pq.width, ph = this.pq.height;
    const F = cfg.forca ?? 0.35, thr = cfg.limiar ?? 0.72, raios = cfg.raios || [5, 16], cor = cfg.cor || [1, 0.86, 0.62];
    this.sctx.drawImage(glCanvas, 0, 0, W, H);
    this.pctx.imageSmoothingEnabled = true; this.pctx.drawImage(this.src, 0, 0, pw, ph);
    const im = this.pctx.getImageData(0, 0, pw, ph), D = im.data;
    for (let j = 0; j < D.length; j += 4) {                                // limiar suave (joelho) na luminância: só os realces passam
      const l = (0.2126 * D[j] + 0.7152 * D[j + 1] + 0.0722 * D[j + 2]) / 255, e = Math.max(0, l - thr) / (1 - thr), k = Math.min(1, e * 1.35);
      D[j] = Math.min(255, D[j] * k * cor[0]); D[j + 1] = Math.min(255, D[j + 1] * k * cor[1]); D[j + 2] = Math.min(255, D[j + 2] * k * cor[2]); D[j + 3] = 255;
    }
    this.bctx.putImageData(im, 0, 0);
    this.blctx.globalCompositeOperation = 'source-over'; this.blctx.fillStyle = '#000'; this.blctx.fillRect(0, 0, pw, ph);
    this.blctx.globalCompositeOperation = 'lighter';
    raios.forEach((r, i) => { this.blctx.filter = `blur(${r}px)`; this.blctx.globalAlpha = i ? 0.8 : 1; this.blctx.drawImage(this.br, 0, 0); });
    this.blctx.filter = 'none'; this.blctx.globalAlpha = 1;
    const o = this.octx; o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.drawImage(this.src, 0, 0);
    o.globalCompositeOperation = 'lighter'; o.globalAlpha = Math.min(1, F); o.imageSmoothingEnabled = true; o.drawImage(this.bl, 0, 0, W, H);
    o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
    return this.out;
  }
}
