// Elenco do episódio "Eu Não Tenho Inimigos" (mercado). Registrado AQUI (CAST2 é global do characters2.js): padrao/ continua intacto.
// Todos usam o rosto/cabelo/jaqueta do rosto_anime.js (flag `anime:1`) e o rig2. ZERO VERDE em qualquer cor; nenhum amarelo (o Polo é o único de #FFC928).
//   surtado   jaqueta vinho, cabelo preto espetado; pele normal      | surtado_r  a mesma, com o rosto VERMELHO de raiva
//   calmo     colete marrom-claro sobre camisa bege, cabelo loiro-ocre bagunçado, cicatriz discreta
//   cliente0..2  casaco azul-marinho, ocre-escuro e cinza (figurantes de fundo)
export function registrarElencoMercado() {
  const base = { anime: 1, seed: 0 };
  CAST2.surtado = Object.assign({}, base, { skin: '#e9b48a', top: '#8e2234', topD: '#6a1626', topType: 'shirt', jaqueta: 1, zip: '#e6d2b2', bottom: '#2e3a58', shoes: '#241c22', hair: 'spiky', hairC: '#2a1810', w: 1.18, seed: 61 });
  CAST2.surtado_r = Object.assign({}, CAST2.surtado, { skin: '#e2584a', blush: 0 });
  CAST2.calmo = Object.assign({}, base, { skin: '#f0c8a0', top: '#e2d2b0', topD: '#c4b08a', topType: 'vest', vest: '#a9825a', bottom: '#5a4a40', shoes: '#3a2a20', hair: 'messy', hairC: '#e3b95e', scar: 1, w: 1.12, seed: 62 });
  const C = [['#27365e', '#1c284a', '#e0b080', '#3a2018', 'cap', 63], ['#b8832c', '#946620', '#c98b5e', '#1d1a22', 'short', 64], ['#8c8c98', '#6e6e7c', '#f1c08f', '#6a3a24', 'cloud', 65]];
  C.forEach(([top, topD, skin, hairC, hair, seed], i) => {
    CAST2['cliente' + i] = Object.assign({}, base, { skin, top, topD, topType: 'shirt', jaqueta: 1, zip: '#d8d0c0', bottom: ['#3a3a4a', '#4a3a30', '#2c3a58'][i], shoes: '#2a2228', hair, hairC, blush: 1, w: 1.04 + 0.06 * i, scale: 0.94 + 0.03 * i, seed });
  });
}
