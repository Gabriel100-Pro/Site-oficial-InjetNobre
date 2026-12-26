// =====================================================
// INJET NOBRE — contatos, preços e produtos
// Edite aqui: o site inteiro usa estes dados.
// Origem: projeto "Catalogo Injet Nobre" (js/products.js)
// =====================================================
window.INJET = {
  whatsapp: "5511951146301",
  // pedido mínimo, somando todas as cores de estojo
  minimoEstojos: 100,

  // foto: nome-base em assets/site/produtos/ (-460.webp e -1000.webp)
  produtos: [
    { ref: "IN-E01", linha: "Estojos", nome: "Estojo para relógio", variante: "Preto", preco: 2.5, foto: "estojo-relogio-preto", estojo: true },
    { ref: "IN-E02", linha: "Estojos", nome: "Estojo para relógio", variante: "Branco", preco: 2.5, foto: "estojo-relogio-branco", estojo: true },
    { ref: "IN-E03", linha: "Estojos", nome: "Estojo para relógio", variante: "Amarelo", preco: 2.5, foto: "estojo-relogio-amarelo", estojo: true },
    { ref: "IN-E04", linha: "Estojos", nome: "Estojo para relógio", variante: "Azul", preco: 2.5, foto: "estojo-relogio-azul", estojo: true },
    { ref: "IN-E05", linha: "Estojos", nome: "Estojo para relógio", variante: "Rosa", preco: 2.5, foto: "estojo-relogio-rosa", estojo: true },
    { ref: "IN-E06", linha: "Estojos", nome: "Estojo para relógio", variante: "Vermelho", preco: 2.5, foto: "estojo-relogio-vermelho", estojo: true },
    { ref: "IN-S01", linha: "Suportes de acrílico", nome: "Suporte para relógio", variante: "Transparente", preco: 1, foto: "suporte-relogio-acrilico-transparente" },
    { ref: "IN-S02", linha: "Suportes de acrílico", nome: "Suporte para relógio", variante: "Preto", preco: 1, foto: "suporte-relogio-acrilico-preto" },
    { ref: "IN-B01", linha: "Suportes de acrílico", nome: "Suporte para brinco", variante: "Transparente", preco: 2, foto: "suporte-brinco-transparente" },
    { ref: "IN-A01", linha: "Caixas de acrílico", nome: "Caixa de acrílico redonda", variante: "Com espuma", preco: 1.9, foto: "caixa-redonda-acrilico-espuma" },
    { ref: "IN-A02", linha: "Caixas de acrílico", nome: "Caixa de acrílico redonda", variante: "Com almofada", preco: 2.3, foto: "caixa-redonda-acrilico-almofada" },
    { ref: "IN-A03", linha: "Caixas de acrílico", nome: "Caixa de acrílico quadrangular", variante: "Com espuma", preco: 1.9, foto: "caixa-acrilico-quadrangular-espuma" },
    { ref: "IN-A04", linha: "Caixas de acrílico", nome: "Caixa de acrílico quadrangular", variante: "Com almofada", preco: 2.3, foto: "caixa-acrilico-quadrangular-almofada" },
  ],

  // Vitrine da página inicial, na ordem de exibição.
  // sombra = centro x, centro y e largura, em % da foto; fundo = cor da seção; claro = true quando o texto precisa ser escuro.
  vitrine: [
    { ref: "IN-E01", sombra: [58, 81, 62], fundo: "#b29a70", claro: true, titulo: "Estojo Preto", cor: "#1e1e1e" },
    { ref: "IN-E03", sombra: [59, 82, 62], fundo: "#192c26", titulo: "Estojo Amarelo", cor: "#f5c518" },
    { ref: "IN-E05", sombra: [60, 84, 62], fundo: "#49362c", titulo: "Estojo Rosa", cor: "#e8338a" },
    { ref: "IN-E06", sombra: [48, 84, 74], fundo: "#f3ede3", claro: true, titulo: "Estojo Vermelho", cor: "#d62828" },
    { ref: "IN-S01", sombra: [42, 86, 58], fundo: "#21372f", titulo: "Suporte Transparente", cor: "#dde6ee", acrilico: true },
    { ref: "IN-S02", sombra: [40, 86, 58], fundo: "#c4b08a", claro: true, titulo: "Suporte Preto", cor: "#1e1e1e", acrilico: true },
  ],
  textos: {
    estojo: {
      texto: "Caixa com tampa de encaixe e almofada interna para apresentar e proteger o relógio.",
    },
    suporte: {
      texto: "Expositor em C que mantém o relógio fechado e em pé, com o mostrador virado para o cliente.",
    },
  },
};
