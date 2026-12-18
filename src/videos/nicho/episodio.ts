import type { Nicho } from "./config";

// GERADO por serie/gerar.py a partir de serie/supermercado-oferta.json — editar o .json, não aqui.
export const NICHO: Nicho = {
  "produto": "mercado",
  "cor": "#2e9e4f",
  "corClara": "#9fd8ae",
  "canal": {
    "cor": "#075e54"
  },
  "moto": "ENTREGA",
  "amigo": "mercado",
  "lojaA": {
    "letreiro": "MERCADINHO DA CIDA",
    "placa": "OFERTAS",
    "chat": "Mercadinho da Cida"
  },
  "lojaB": {
    "letreiro": "MERCADO DA LU",
    "neon": "da Lu",
    "chat": "Mercado da Lu"
  },
  "nomes": {
    "sonia": "CIDA",
    "bia": "LU",
    "paula": "RITA",
    "robo": "ROBÔ PRONTO",
    "ia": "IA KAIROS"
  },
  "chat": {
    "perg": [
      "Oi! O frango tá",
      "R$ 12,90 mesmo?",
      "Vocês entregam?"
    ],
    "robo": [
      "Tá sim!",
      "Entrega grátis!"
    ],
    "ia": [
      "Tá sim, até",
      "sábado! E acima",
      "de R$ 100 a",
      "entrega é grátis."
    ],
    "cliente2": [
      "Então manda 2 kg",
      "e o arroz!"
    ],
    "ia2": [
      "Anotado! Seu",
      "pedido já está",
      "no painel da Lu."
    ]
  },
  "quadro": {
    "titulo": "OFERTAS DE HOJE",
    "itens": [
      [
        "Frango (kg)",
        "R$ 12,90"
      ],
      [
        "Arroz 5 kg",
        "R$ 24,90"
      ],
      [
        "Feijão 1 kg",
        "R$ 7,49"
      ],
      [
        "Banana (kg)",
        "R$ 4,99"
      ],
      [
        "Café 500 g",
        "R$ 15,90"
      ]
    ]
  },
  "painel": {
    "titulo": "Painel do Mercado",
    "conversas": [
      [
        "Rita",
        "Frango R$ 12,90? Entrega?",
        "#c7a5ff"
      ],
      [
        "Marcos",
        "Tem pão de queijo?",
        "#ffb020"
      ],
      [
        "Ana",
        "Quero receber as ofertas",
        "#00d4ff"
      ],
      [
        "Rita",
        "Pedido anotado pela IA",
        "#7ee081"
      ]
    ],
    "pedidos": [
      [
        "Rita",
        "Frango + arroz · entrega",
        "#7ee081"
      ],
      [
        "Ana",
        "Cesta da semana",
        "#ffb020"
      ]
    ],
    "rodape": "● atendente IA ligada"
  },
  "gancho": "O ROBÔ MANDOU A OFERTA VELHA",
  "comentario": "Quero isso no meu mercado!",
  "fim": {
    "titulo": "Quer um robô desses vendendo no seu mercado?",
    "extra": "NATAL: IMPLANTAÇÃO R$ 297 ATÉ 23/12",
    "sub": "Manda um oi no direct"
  }
};
