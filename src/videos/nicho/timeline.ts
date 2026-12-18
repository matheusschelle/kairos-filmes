// GERADO por gen_timeline.py a partir de props.json — não editar à mão.
export const INTRO = 36, LEAD = 4, FIM = 81, STORY_END = 2448, TOTAL = 2529;
export type Linha = { id: string; cena: number; quem: string; texto: string; emocao: string; gesto: string; a: number; b: number; voz: number; audio: string; w: [string, number, number, number][] };
export type Cena = { id: number; fundo: string; a: number; b: number };
export const CENAS: Cena[] = [{"id": 1, "fundo": "rua", "a": 36, "b": 409}, {"id": 2, "fundo": "sala", "a": 409, "b": 703}, {"id": 3, "fundo": "lojaA", "a": 703, "b": 993}, {"id": 4, "fundo": "lojaB", "a": 993, "b": 1339}, {"id": 5, "fundo": "sala", "a": 1339, "b": 1853}, {"id": 6, "fundo": "lojaB", "a": 1853, "b": 2003}, {"id": 7, "fundo": "rua", "a": 2003, "b": 2448}];
export const LINHAS: Linha[] = [
{
"id": "l01",
"cena": 1,
"quem": "narrador",
"texto": "Dia de pagamento. Duas lojas de roupa na mesma rua.",
"emocao": "",
"gesto": "",
"a": 36,
"b": 162,
"voz": 40,
"audio": "filme/roupas-estoque/narr-01.mp3",
"w": [
[
"Dia",
40.0,
7.8,
0
],
[
"de",
47.8,
4.2,
0
],
[
"pagamento.",
52.0,
20.4,
1
],
[
"Duas",
83.8,
12.6,
0
],
[
"lojas",
96.4,
10.8,
0
],
[
"de",
107.2,
4.8,
0
],
[
"roupa",
112.0,
12.6,
0
],
[
"na",
124.6,
3.6,
0
],
[
"mesma",
128.2,
7.8,
0
],
[
"rua.",
136.0,
11.4,
1
]
]
},
{
"id": "l02",
"cena": 1,
"quem": "sonia",
"texto": "Meu robô responde tudo, Mari. E vende sozinho!",
"emocao": "",
"gesto": "",
"a": 162,
"b": 280,
"voz": 166,
"audio": "filme/roupas-estoque/l02.mp3",
"w": [
[
"Meu",
168.84,
5.02,
0
],
[
"robô",
174.2,
8.04,
0
],
[
"responde",
182.57,
13.39,
0
],
[
"tudo",
196.63,
8.37,
1
],
[
"Mari",
205.67,
11.05,
1
],
[
"E",
223.59,
2.68,
0
],
[
"vende",
226.6,
8.37,
0
],
[
"sozinho",
235.31,
16.41,
1
]
]
},
{
"id": "l03",
"cena": 1,
"quem": "bia",
"texto": "O meu vende o que tem no estoque. E me avisa o resto.",
"emocao": "",
"gesto": "",
"a": 280,
"b": 399,
"voz": 284,
"audio": "filme/roupas-estoque/l03.mp3",
"w": [
[
"O",
286.86,
2.39,
0
],
[
"meu",
289.59,
5.11,
0
],
[
"vende",
295.04,
8.86,
0
],
[
"o",
304.25,
0.68,
0
],
[
"que",
305.27,
3.07,
0
],
[
"tem",
308.68,
4.09,
0
],
[
"no",
313.11,
2.39,
0
],
[
"estoque",
315.84,
15.34,
1
],
[
"E",
338.2,
2.39,
0
],
[
"me",
340.93,
2.39,
0
],
[
"avisa",
343.66,
11.25,
0
],
[
"o",
355.25,
1.7,
0
],
[
"resto",
357.29,
12.95,
1
]
]
},
{
"id": "l04",
"cena": 2,
"quem": "paula",
"texto": "Oi! Aquele vestido azul da vitrine tem no M?",
"emocao": "",
"gesto": "",
"a": 409,
"b": 526,
"voz": 413,
"audio": "filme/roupas-estoque/l04.mp3",
"w": [
[
"Oi",
415.82,
10.85,
1
],
[
"Aquele",
434.05,
8.88,
0
],
[
"vestido",
443.26,
11.51,
0
],
[
"azul",
455.11,
8.55,
0
],
[
"da",
463.99,
3.29,
0
],
[
"vitrine",
467.6,
13.82,
0
],
[
"tem",
481.75,
3.29,
0
],
[
"no",
485.37,
3.29,
0
],
[
"M",
488.99,
8.88,
1
]
]
},
{
"id": "l05",
"cena": 2,
"quem": "robo",
"texto": "Temos todos os tamanhos!",
"emocao": "",
"gesto": "",
"a": 526,
"b": 599,
"voz": 530,
"audio": "filme/roupas-estoque/l05.mp3",
"w": [
[
"Temos",
532.73,
8.61,
0
],
[
"todos",
541.64,
8.91,
0
],
[
"os",
550.87,
4.0,
0
],
[
"tamanhos",
555.17,
17.21,
1
]
]
},
{
"id": "l06",
"cena": 2,
"quem": "narrador",
"texto": "Só que o M tinha acabado na semana passada.",
"emocao": "",
"gesto": "",
"a": 599,
"b": 693,
"voz": 603,
"audio": "filme/roupas-estoque/narr-02.mp3",
"w": [
[
"Só",
603.0,
5.4,
0
],
[
"que",
608.4,
6.0,
0
],
[
"o",
614.4,
2.4,
0
],
[
"M",
616.8,
4.8,
0
],
[
"tinha",
621.6,
8.4,
0
],
[
"acabado",
630.0,
18.6,
0
],
[
"na",
648.6,
4.2,
0
],
[
"semana",
652.8,
9.6,
0
],
[
"passada.",
662.4,
19.2,
1
]
]
},
{
"id": "l07",
"cena": 3,
"quem": "sonia",
"texto": "No M? Acabou, menina! Só sobrou o G!",
"emocao": "",
"gesto": "",
"a": 703,
"b": 822,
"voz": 707,
"audio": "filme/roupas-estoque/l07.mp3",
"w": [
[
"No",
709.84,
5.69,
0
],
[
"M",
715.87,
8.7,
1
],
[
"Acabou",
731.44,
13.73,
1
],
[
"menina",
745.84,
13.39,
1
],
[
"Só",
766.26,
7.03,
0
],
[
"sobrou",
773.63,
10.38,
0
],
[
"o",
784.34,
1.34,
0
],
[
"G",
786.02,
8.04,
1
]
]
},
{
"id": "l08",
"cena": 3,
"quem": "paula",
"texto": "Mas o robô de vocês disse que tinha!",
"emocao": "",
"gesto": "",
"a": 822,
"b": 910,
"voz": 826,
"audio": "filme/roupas-estoque/l08.mp3",
"w": [
[
"Mas",
828.82,
3.62,
0
],
[
"o",
832.76,
3.29,
0
],
[
"robô",
836.38,
9.21,
0
],
[
"de",
845.92,
2.63,
0
],
[
"vocês",
848.88,
10.85,
0
],
[
"disse",
860.07,
6.91,
0
],
[
"que",
867.3,
3.29,
0
],
[
"tinha",
870.92,
11.18,
1
]
]
},
{
"id": "l09",
"cena": 3,
"quem": "narrador",
"texto": "E a Júlia saiu de mão vazia.",
"emocao": "",
"gesto": "",
"a": 910,
"b": 983,
"voz": 914,
"audio": "filme/roupas-estoque/narr-03.mp3",
"w": [
[
"E",
914.0,
5.4,
0
],
[
"a",
919.4,
3.6,
0
],
[
"Júlia",
923.0,
9.6,
0
],
[
"saiu",
932.6,
15.0,
0
],
[
"de",
947.6,
4.2,
0
],
[
"mão",
951.8,
6.0,
0
],
[
"vazia.",
957.8,
18.6,
1
]
]
},
{
"id": "l10",
"cena": 4,
"quem": "narrador",
"texto": "Na Loja da Mari, a inteligência artificial olha o estoque que a Mari cadastra antes de responder.",
"emocao": "",
"gesto": "",
"a": 993,
"b": 1182,
"voz": 997,
"audio": "filme/roupas-estoque/narr-04.mp3",
"w": [
[
"Na",
997.0,
5.4,
0
],
[
"Loja",
1002.4,
10.8,
0
],
[
"da",
1013.2,
4.2,
0
],
[
"Mari,",
1017.4,
10.2,
1
],
[
"a",
1037.8,
1.8,
0
],
[
"inteligência",
1039.6,
19.2,
0
],
[
"artificial",
1058.8,
16.2,
0
],
[
"olha",
1075.0,
15.0,
0
],
[
"o",
1090.0,
2.4,
0
],
[
"estoque",
1092.4,
15.6,
0
],
[
"que",
1108.0,
4.8,
0
],
[
"a",
1112.8,
2.4,
0
],
[
"Mari",
1115.2,
6.6,
0
],
[
"cadastra",
1121.8,
19.2,
0
],
[
"antes",
1141.0,
7.2,
0
],
[
"de",
1148.2,
4.2,
0
],
[
"responder.",
1152.4,
7.8,
1
]
]
},
{
"id": "l11",
"cena": 4,
"quem": "bia",
"texto": "Vendeu, eu tiro do estoque. Chegou peça, ela avisa quem pediu.",
"emocao": "",
"gesto": "",
"a": 1182,
"b": 1329,
"voz": 1186,
"audio": "filme/roupas-estoque/l11.mp3",
"w": [
[
"Vendeu",
1188.86,
14.66,
1
],
[
"eu",
1205.57,
2.73,
0
],
[
"tiro",
1208.64,
7.16,
0
],
[
"do",
1216.14,
2.04,
0
],
[
"estoque",
1218.52,
15.68,
1
],
[
"Chegou",
1241.23,
10.57,
0
],
[
"peça",
1252.14,
12.61,
1
],
[
"ela",
1270.2,
3.75,
0
],
[
"avisa",
1274.29,
8.86,
0
],
[
"quem",
1283.5,
4.43,
0
],
[
"pediu",
1288.27,
12.95,
1
]
]
},
{
"id": "l12",
"cena": 5,
"quem": "paula",
"texto": "Oi! Aquele vestido azul da vitrine tem no M?",
"emocao": "",
"gesto": "",
"a": 1339,
"b": 1456,
"voz": 1343,
"audio": "filme/roupas-estoque/l12.mp3",
"w": [
[
"Oi",
1345.82,
10.85,
1
],
[
"Aquele",
1364.05,
8.88,
0
],
[
"vestido",
1373.26,
11.51,
0
],
[
"azul",
1385.11,
8.55,
0
],
[
"da",
1393.99,
3.29,
0
],
[
"vitrine",
1397.6,
13.82,
0
],
[
"tem",
1411.75,
3.29,
0
],
[
"no",
1415.37,
3.29,
0
],
[
"M",
1418.99,
8.88,
1
]
]
},
{
"id": "l13",
"cena": 5,
"quem": "ia",
"texto": "O M acabou, mas chega sexta! Quer que eu separe um pra você e te avise?",
"emocao": "",
"gesto": "",
"a": 1456,
"b": 1609,
"voz": 1460,
"audio": "filme/roupas-estoque/l13.mp3",
"w": [
[
"O",
1462.89,
4.51,
0
],
[
"M",
1467.75,
4.17,
0
],
[
"acabou",
1472.26,
12.85,
1
],
[
"mas",
1486.15,
5.21,
0
],
[
"chega",
1491.71,
7.29,
0
],
[
"sexta",
1499.35,
13.89,
1
],
[
"Quer",
1520.42,
5.21,
0
],
[
"que",
1525.97,
2.08,
0
],
[
"eu",
1528.4,
1.74,
0
],
[
"separe",
1530.49,
12.85,
0
],
[
"um",
1543.68,
2.08,
0
],
[
"pra",
1546.11,
4.17,
0
],
[
"você",
1550.62,
9.03,
0
],
[
"e",
1560.0,
1.74,
0
],
[
"te",
1562.08,
2.78,
0
],
[
"avise",
1565.21,
14.24,
1
]
]
},
{
"id": "l14",
"cena": 5,
"quem": "paula",
"texto": "Quero! Separa pra mim!",
"emocao": "",
"gesto": "",
"a": 1609,
"b": 1687,
"voz": 1613,
"audio": "filme/roupas-estoque/l14.mp3",
"w": [
[
"Quero",
1615.82,
10.2,
1
],
[
"Separa",
1633.07,
13.82,
0
],
[
"pra",
1647.21,
4.28,
0
],
[
"mim",
1651.82,
7.89,
1
]
]
},
{
"id": "l15",
"cena": 5,
"quem": "ia",
"texto": "Separado! A Mari já vê sua reserva no painel e te chama na sexta.",
"emocao": "",
"gesto": "",
"a": 1687,
"b": 1843,
"voz": 1691,
"audio": "filme/roupas-estoque/l15.mp3",
"w": [
[
"Separado",
1693.89,
22.57,
1
],
[
"A",
1723.64,
2.78,
0
],
[
"Mari",
1726.76,
6.95,
0
],
[
"já",
1734.05,
4.51,
0
],
[
"vê",
1738.92,
4.17,
0
],
[
"sua",
1743.43,
6.25,
0
],
[
"reserva",
1750.03,
13.89,
0
],
[
"no",
1764.26,
2.78,
0
],
[
"painel",
1767.39,
14.58,
0
],
[
"e",
1782.67,
1.39,
0
],
[
"te",
1784.4,
3.12,
0
],
[
"chama",
1787.87,
9.03,
0
],
[
"na",
1797.25,
3.12,
0
],
[
"sexta",
1800.72,
13.54,
1
]
]
},
{
"id": "l16",
"cena": 6,
"quem": "bia",
"texto": "Tá tudo aqui no painel. A reserva, o tamanho e o dia que chega.",
"emocao": "",
"gesto": "",
"a": 1853,
"b": 1993,
"voz": 1857,
"audio": "filme/roupas-estoque/l16.mp3",
"w": [
[
"Tá",
1859.86,
3.75,
0
],
[
"tudo",
1866.0,
5.79,
0
],
[
"aqui",
1872.14,
5.45,
0
],
[
"no",
1877.93,
2.73,
0
],
[
"painel",
1881.0,
13.64,
1
],
[
"A",
1901.66,
2.39,
0
],
[
"reserva",
1904.39,
16.02,
1
],
[
"o",
1922.11,
1.7,
0
],
[
"tamanho",
1924.16,
13.64,
0
],
[
"e",
1938.48,
1.36,
0
],
[
"o",
1940.18,
1.7,
0
],
[
"dia",
1942.23,
7.16,
0
],
[
"que",
1949.73,
2.73,
0
],
[
"chega",
1952.79,
12.27,
1
]
]
},
{
"id": "l17",
"cena": 7,
"quem": "sonia",
"texto": "Mari, meu robô prometeu um vestido que eu não tinha!",
"emocao": "",
"gesto": "",
"a": 2003,
"b": 2109,
"voz": 2007,
"audio": "filme/roupas-estoque/l17.mp3",
"w": [
[
"Mari",
2009.84,
10.38,
1
],
[
"meu",
2021.56,
3.35,
0
],
[
"robô",
2025.24,
7.37,
0
],
[
"prometeu",
2032.94,
11.72,
0
],
[
"um",
2044.99,
2.34,
0
],
[
"vestido",
2047.67,
12.39,
0
],
[
"que",
2060.4,
1.67,
0
],
[
"eu",
2062.41,
2.01,
0
],
[
"não",
2064.75,
4.69,
0
],
[
"tinha",
2069.77,
11.38,
1
]
]
},
{
"id": "l18",
"cena": 7,
"quem": "bia",
"texto": "Robô pronto fala sim pra tudo. A minha IA olha o estoque.",
"emocao": "",
"gesto": "",
"a": 2109,
"b": 2272,
"voz": 2113,
"audio": "filme/roupas-estoque/l18.mp3",
"w": [
[
"Robô",
2115.86,
9.2,
0
],
[
"pronto",
2125.41,
9.89,
0
],
[
"fala",
2135.64,
7.5,
0
],
[
"sim",
2143.48,
6.48,
0
],
[
"pra",
2150.29,
4.77,
0
],
[
"tudo",
2156.77,
9.89,
1
],
[
"A",
2173.68,
3.07,
0
],
[
"minha",
2177.09,
5.11,
0
],
[
"IA",
2182.54,
36.48,
0
],
[
"olha",
2219.36,
6.82,
0
],
[
"o",
2226.52,
1.02,
0
],
[
"estoque",
2227.89,
15.68,
1
]
]
},
{
"id": "l19",
"cena": 7,
"quem": "narrador",
"texto": "Estoque certo, cliente avisada, venda feita. Isso é IA sob medida.",
"emocao": "",
"gesto": "",
"a": 2272,
"b": 2438,
"voz": 2276,
"audio": "filme/roupas-estoque/narr-05.mp3",
"w": [
[
"Estoque",
2276.0,
11.4,
0
],
[
"certo,",
2287.4,
10.8,
1
],
[
"cliente",
2310.8,
13.2,
0
],
[
"avisada,",
2324.0,
16.8,
1
],
[
"venda",
2348.0,
6.6,
0
],
[
"feita.",
2354.6,
15.6,
1
],
[
"Isso",
2382.8,
9.0,
0
],
[
"é",
2400.2,
2.4,
0
],
[
"IA",
2402.6,
2.4,
0
],
[
"sob",
2402.6,
6.0,
0
],
[
"medida.",
2408.6,
10.2,
1
]
]
}
];
