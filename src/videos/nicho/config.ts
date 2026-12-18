// Molde de filme por nicho (KAIROS DIGITAL): dois negócios na mesma rua, um com robô pronto e outro com a
// IA sob medida da KAIROS. Tudo que muda de um nicho para outro mora aqui; bonecos, câmera, voz e render são os mesmos.
// Cada episódio troca este arquivo e o timeline.ts (gerado pela voz) e renderiza a composição "FilmeNicho".

export type Produto = "bolo" | "carne" | "roupa" | "mercado" | "clinica" | "dente" | "nutri" | "escritorio" | "loja-online";
export type Card = [string, string, string]; // nome, texto, cor

export type Nicho = {
  produto: Produto;
  cor: string; // cor forte do negócio com IA (toldo, balcão, neon)
  corClara: string; // cor clara do negócio com IA (parede, piso)
  canal: { cor: string; texto?: string }; // topo da conversa: WhatsApp #075e54, Shopee #ee4d2d, Mercado Livre #ffe600, Instagram #c13584
  moto: string; // escrito na caixa da moto de entrega
  amigo: string; // "Enviado pro amigo que tem ___"
  looks?: { sonia?: Record<string, unknown>; bia?: Record<string, unknown>; paula?: Record<string, unknown> };
  lojaA: { letreiro: string; placa: string; chat: string };
  lojaB: { letreiro: string; neon: string; chat: string };
  nomes: Record<string, string>; // rótulo de quem fala: dona A, dona B, cliente, robô, IA
  chat: { perg: string[]; robo: string[]; ia: string[]; cliente2: string[]; ia2: string[] };
  quadro: { titulo: string; itens: [string, string][] };
  painel: { titulo: string; conversas: Card[]; pedidos: Card[]; rodape: string; rotulos?: [string, string] };
  gancho: string;
  comentario: string;
  fim: { titulo: string; extra: string; sub: string };
};

import { NICHO as ATUAL } from "./episodio";
export const NICHO: Nicho = ATUAL;
