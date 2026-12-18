// GERADO por gen_timeline.py a partir de props.json — não editar à mão.
export const INTRO = 36, LEAD = 4, FIM = 81, STORY_END = 2247, TOTAL = 2328;
export type Linha = { id: string; cena: number; quem: string; texto: string; emocao: string; gesto: string; a: number; b: number; voz: number; audio: string; w: [string, number, number, number][] };
export type Cena = { id: number; fundo: string; a: number; b: number };
export const CENAS: Cena[] = [{"id": 1, "fundo": "rua", "a": 36, "b": 379}, {"id": 2, "fundo": "sala", "a": 379, "b": 701}, {"id": 3, "fundo": "lojaA", "a": 701, "b": 988}, {"id": 4, "fundo": "lojaB", "a": 988, "b": 1300}, {"id": 5, "fundo": "sala", "a": 1300, "b": 1743}, {"id": 6, "fundo": "lojaB", "a": 1743, "b": 1870}, {"id": 7, "fundo": "rua", "a": 1870, "b": 2247}];
export const LINHAS: Linha[] = [
{
"id": "l01",
"cena": 1,
"quem": "narrador",
"texto": "Mesma rua, mesmas confeitarias. Hoje a cliente só quer saber o preço.",
"emocao": "",
"gesto": "",
"a": 36,
"b": 185,
"voz": 40,
"audio": "filme/confeitaria-preco/narr-01.mp3",
"w": [
[
"Mesma",
40.0,
15.0,
0
],
[
"rua,",
55.0,
7.8,
1
],
[
"mesmas",
73.0,
8.4,
0
],
[
"confeitarias.",
81.4,
23.4,
1
],
[
"Hoje",
116.2,
7.8,
0
],
[
"a",
124.0,
3.0,
0
],
[
"cliente",
127.0,
13.8,
0
],
[
"só",
140.8,
3.0,
0
],
[
"quer",
143.8,
5.4,
0
],
[
"saber",
149.2,
9.0,
0
],
[
"o",
158.2,
3.6,
0
],
[
"preço.",
161.8,
6.6,
1
]
]
},
{
"id": "l02",
"cena": 1,
"quem": "sonia",
"texto": "Meu robô responde tudo, Bia. Até o que não sabe!",
"emocao": "",
"gesto": "",
"a": 185,
"b": 303,
"voz": 189,
"audio": "filme/confeitaria-preco/l02.mp3",
"w": [
[
"Meu",
191.84,
5.02,
0
],
[
"robô",
197.2,
8.04,
0
],
[
"responde",
205.57,
13.06,
0
],
[
"tudo",
219.29,
8.04,
1
],
[
"Bia",
228.0,
10.71,
1
],
[
"Até",
245.62,
7.7,
0
],
[
"o",
253.66,
1.34,
0
],
[
"que",
255.33,
2.34,
0
],
[
"não",
258.01,
4.02,
0
],
[
"sabe",
262.37,
12.39,
1
]
]
},
{
"id": "l03",
"cena": 1,
"quem": "bia",
"texto": "O meu só responde o que eu ensinei.",
"emocao": "",
"gesto": "",
"a": 303,
"b": 369,
"voz": 307,
"audio": "filme/confeitaria-preco/l03.mp3",
"w": [
[
"O",
308.4,
2.39,
0
],
[
"meu",
310.78,
5.79,
0
],
[
"só",
316.58,
5.45,
0
],
[
"responde",
322.03,
15.34,
0
],
[
"o",
337.38,
0.68,
0
],
[
"que",
338.06,
1.7,
0
],
[
"eu",
339.76,
2.04,
0
],
[
"ensinei",
341.81,
12.95,
1
]
]
},
{
"id": "l04",
"cena": 2,
"quem": "paula",
"texto": "Oi! Quanto custa o bolo de pote de brigadeiro?",
"emocao": "",
"gesto": "",
"a": 379,
"b": 492,
"voz": 383,
"audio": "filme/confeitaria-preco/l04.mp3",
"w": [
[
"Oi",
385.82,
10.85,
1
],
[
"Quanto",
404.05,
8.55,
0
],
[
"custa",
412.93,
9.54,
0
],
[
"o",
422.8,
0.99,
0
],
[
"bolo",
424.12,
7.57,
0
],
[
"de",
432.01,
2.63,
0
],
[
"pote",
434.97,
8.88,
0
],
[
"de",
444.18,
1.97,
0
],
[
"brigadeiro",
446.49,
17.43,
1
]
]
},
{
"id": "l05",
"cena": 2,
"quem": "robo",
"texto": "Cinco reais! Pode vir buscar!",
"emocao": "",
"gesto": "",
"a": 492,
"b": 601,
"voz": 496,
"audio": "filme/confeitaria-preco/l05.mp3",
"w": [
[
"Cinco",
498.73,
11.99,
0
],
[
"reais",
511.02,
15.06,
1
],
[
"Pode",
547.02,
8.61,
0
],
[
"vir",
555.94,
5.22,
0
],
[
"buscar",
561.47,
12.6,
1
]
]
},
{
"id": "l06",
"cena": 2,
"quem": "narrador",
"texto": "Só que esse bolo nunca custou cinco reais.",
"emocao": "",
"gesto": "",
"a": 601,
"b": 691,
"voz": 605,
"audio": "filme/confeitaria-preco/narr-02.mp3",
"w": [
[
"Só",
605.0,
7.2,
0
],
[
"que",
612.2,
4.2,
0
],
[
"esse",
616.4,
5.4,
0
],
[
"bolo",
621.8,
9.6,
0
],
[
"nunca",
631.4,
7.2,
0
],
[
"custou",
638.6,
17.4,
0
],
[
"cinco",
656.0,
10.8,
0
],
[
"reais.",
666.8,
10.8,
1
]
]
},
{
"id": "l07",
"cena": 3,
"quem": "sonia",
"texto": "Cinco reais? Esse preço não existe, moça!",
"emocao": "",
"gesto": "",
"a": 701,
"b": 812,
"voz": 705,
"audio": "filme/confeitaria-preco/l07.mp3",
"w": [
[
"Cinco",
707.84,
12.39,
0
],
[
"reais",
720.56,
14.06,
1
],
[
"Esse",
741.5,
5.69,
0
],
[
"preço",
747.52,
8.37,
0
],
[
"não",
756.23,
4.02,
0
],
[
"existe",
760.58,
11.05,
1
],
[
"moça",
772.3,
12.39,
1
]
]
},
{
"id": "l08",
"cena": 3,
"quem": "paula",
"texto": "Mas o robô de vocês falou cinco!",
"emocao": "",
"gesto": "",
"a": 812,
"b": 898,
"voz": 816,
"audio": "filme/confeitaria-preco/l08.mp3",
"w": [
[
"Mas",
818.82,
3.95,
0
],
[
"o",
823.09,
3.29,
0
],
[
"robô",
826.71,
8.88,
0
],
[
"de",
835.92,
2.63,
0
],
[
"vocês",
838.88,
9.21,
0
],
[
"falou",
848.42,
8.22,
0
],
[
"cinco",
856.97,
13.82,
1
]
]
},
{
"id": "l09",
"cena": 3,
"quem": "narrador",
"texto": "E a cliente foi embora chateada.",
"emocao": "",
"gesto": "",
"a": 898,
"b": 978,
"voz": 902,
"audio": "filme/confeitaria-preco/narr-03.mp3",
"w": [
[
"E",
902.0,
6.0,
0
],
[
"a",
908.0,
2.4,
0
],
[
"cliente",
910.4,
18.0,
0
],
[
"foi",
928.4,
6.0,
0
],
[
"embora",
934.4,
10.2,
0
],
[
"chateada.",
944.6,
24.6,
1
]
]
},
{
"id": "l10",
"cena": 4,
"quem": "narrador",
"texto": "Na confeitaria da Bia, a inteligência artificial usa o preço que a própria Bia cadastrou.",
"emocao": "",
"gesto": "",
"a": 988,
"b": 1160,
"voz": 992,
"audio": "filme/confeitaria-preco/narr-04.mp3",
"w": [
[
"Na",
992.0,
5.4,
0
],
[
"confeitaria",
997.4,
19.8,
0
],
[
"da",
1017.2,
3.0,
0
],
[
"Bia,",
1020.2,
10.8,
1
],
[
"a",
1038.2,
3.0,
0
],
[
"inteligência",
1041.2,
15.6,
0
],
[
"artificial",
1056.8,
18.0,
0
],
[
"usa",
1074.8,
11.4,
0
],
[
"o",
1086.2,
2.4,
0
],
[
"preço",
1088.6,
9.6,
0
],
[
"que",
1098.2,
7.2,
0
],
[
"a",
1105.4,
2.4,
0
],
[
"própria",
1107.8,
7.2,
0
],
[
"Bia",
1115.0,
12.6,
0
],
[
"cadastrou.",
1127.6,
17.4,
1
]
]
},
{
"id": "l11",
"cena": 4,
"quem": "bia",
"texto": "Ela só fala o preço que está aqui. E quando não sabe, ela me chama.",
"emocao": "",
"gesto": "",
"a": 1160,
"b": 1290,
"voz": 1164,
"audio": "filme/confeitaria-preco/l11.mp3",
"w": [
[
"Ela",
1165.7,
6.14,
0
],
[
"só",
1171.84,
6.48,
0
],
[
"fala",
1178.32,
9.2,
0
],
[
"o",
1187.52,
1.7,
0
],
[
"preço",
1189.23,
9.54,
0
],
[
"que",
1198.77,
1.36,
0
],
[
"está",
1200.14,
6.48,
0
],
[
"aqui",
1206.61,
8.18,
1
],
[
"E",
1224.38,
2.39,
0
],
[
"quando",
1226.76,
8.52,
0
],
[
"não",
1235.28,
4.09,
0
],
[
"sabe",
1239.38,
12.61,
1
],
[
"ela",
1256.42,
5.11,
0
],
[
"me",
1261.53,
2.39,
0
],
[
"chama",
1263.92,
12.27,
1
]
]
},
{
"id": "l12",
"cena": 5,
"quem": "paula",
"texto": "Oi! Quanto custa o bolo de pote de brigadeiro?",
"emocao": "",
"gesto": "",
"a": 1300,
"b": 1413,
"voz": 1304,
"audio": "filme/confeitaria-preco/l12.mp3",
"w": [
[
"Oi",
1306.82,
10.85,
1
],
[
"Quanto",
1325.05,
8.55,
0
],
[
"custa",
1333.93,
9.54,
0
],
[
"o",
1343.8,
0.99,
0
],
[
"bolo",
1345.12,
7.57,
0
],
[
"de",
1353.01,
2.63,
0
],
[
"pote",
1355.97,
8.88,
0
],
[
"de",
1365.18,
1.97,
0
],
[
"brigadeiro",
1367.49,
17.43,
1
]
]
},
{
"id": "l13",
"cena": 5,
"quem": "ia",
"texto": "O de brigadeiro custa doze reais. Quer que eu separe um?",
"emocao": "",
"gesto": "",
"a": 1413,
"b": 1531,
"voz": 1417,
"audio": "filme/confeitaria-preco/l13.mp3",
"w": [
[
"O",
1418.42,
2.43,
0
],
[
"de",
1420.85,
2.43,
0
],
[
"brigadeiro",
1423.28,
16.67,
0
],
[
"custa",
1439.94,
10.42,
0
],
[
"doze",
1450.36,
11.8,
0
],
[
"reais",
1462.17,
15.28,
1
],
[
"Quer",
1487.49,
5.9,
0
],
[
"que",
1493.39,
2.43,
0
],
[
"eu",
1495.82,
2.08,
0
],
[
"separe",
1497.9,
13.54,
0
],
[
"um",
1511.44,
5.21,
1
]
]
},
{
"id": "l14",
"cena": 5,
"quem": "paula",
"texto": "Preço certinho! Separa dois!",
"emocao": "",
"gesto": "",
"a": 1531,
"b": 1624,
"voz": 1535,
"audio": "filme/confeitaria-preco/l14.mp3",
"w": [
[
"Preço",
1537.82,
8.22,
0
],
[
"certinho",
1546.37,
17.43,
1
],
[
"Separa",
1570.53,
13.16,
0
],
[
"dois",
1584.01,
12.17,
1
]
]
},
{
"id": "l15",
"cena": 5,
"quem": "ia",
"texto": "Separado! A Bia já vê seu pedido no painel.",
"emocao": "",
"gesto": "",
"a": 1624,
"b": 1733,
"voz": 1628,
"audio": "filme/confeitaria-preco/l15.mp3",
"w": [
[
"Separado",
1630.08,
21.53,
1
],
[
"A",
1661.01,
3.47,
0
],
[
"Bia",
1664.49,
12.5,
0
],
[
"já",
1676.99,
4.51,
0
],
[
"vê",
1681.5,
6.6,
0
],
[
"seu",
1688.1,
4.86,
0
],
[
"pedido",
1692.96,
11.8,
0
],
[
"no",
1704.76,
2.43,
0
],
[
"painel",
1707.19,
11.8,
1
]
]
},
{
"id": "l16",
"cena": 6,
"quem": "bia",
"texto": "Tá tudo aqui no meu painel. Cada preço, cada pedido.",
"emocao": "",
"gesto": "",
"a": 1743,
"b": 1860,
"voz": 1747,
"audio": "filme/confeitaria-preco/l16.mp3",
"w": [
[
"Tá",
1748.7,
3.75,
0
],
[
"tudo",
1752.45,
8.52,
0
],
[
"aqui",
1760.98,
8.52,
0
],
[
"no",
1769.5,
2.04,
0
],
[
"meu",
1771.54,
3.75,
0
],
[
"painel",
1775.29,
11.93,
1
],
[
"Cada",
1796.77,
7.16,
0
],
[
"preço",
1803.93,
12.95,
1
],
[
"cada",
1821.32,
7.84,
0
],
[
"pedido",
1829.16,
15.68,
1
]
]
},
{
"id": "l17",
"cena": 7,
"quem": "sonia",
"texto": "Bia, o meu robô deu um preço que eu nunca dei!",
"emocao": "",
"gesto": "",
"a": 1870,
"b": 1969,
"voz": 1874,
"audio": "filme/confeitaria-preco/l17.mp3",
"w": [
[
"Bia",
1876.84,
11.05,
1
],
[
"o",
1888.89,
1.34,
0
],
[
"meu",
1890.57,
4.35,
0
],
[
"robô",
1895.26,
8.37,
0
],
[
"deu",
1903.96,
4.02,
0
],
[
"um",
1908.31,
2.34,
0
],
[
"preço",
1910.99,
9.04,
0
],
[
"que",
1920.37,
1.67,
0
],
[
"eu",
1922.38,
2.01,
0
],
[
"nunca",
1924.72,
8.37,
0
],
[
"dei",
1933.42,
8.04,
1
]
]
},
{
"id": "l18",
"cena": 7,
"quem": "bia",
"texto": "IA pronta chuta. A minha consulta o cardápio que eu cadastrei.",
"emocao": "",
"gesto": "",
"a": 1969,
"b": 2095,
"voz": 1973,
"audio": "filme/confeitaria-preco/l18.mp3",
"w": [
[
"IA",
1975.39,
6.14,
0
],
[
"pronta",
1981.52,
11.93,
0
],
[
"chuta",
1993.45,
14.32,
1
],
[
"A",
2017.32,
2.73,
0
],
[
"minha",
2020.04,
6.14,
0
],
[
"consulta",
2026.18,
18.41,
0
],
[
"o",
2044.59,
1.02,
0
],
[
"cardápio",
2045.61,
15.0,
0
],
[
"que",
2060.61,
1.36,
0
],
[
"eu",
2061.98,
1.7,
0
],
[
"cadastrei",
2063.68,
17.39,
1
]
]
},
{
"id": "l19",
"cena": 7,
"quem": "narrador",
"texto": "IA que chuta preço sai caro. IA sob medida fala o preço certo.",
"emocao": "",
"gesto": "",
"a": 2095,
"b": 2237,
"voz": 2099,
"audio": "filme/confeitaria-preco/narr-05.mp3",
"w": [
[
"IA",
2099.0,
9.6,
0
],
[
"que",
2108.6,
1.8,
0
],
[
"chuta",
2110.4,
13.8,
0
],
[
"preço",
2130.2,
6.6,
0
],
[
"sai",
2136.8,
9.6,
0
],
[
"caro.",
2146.4,
15.0,
1
],
[
"IA",
2161.4,
9.0,
0
],
[
"sob",
2170.4,
9.0,
0
],
[
"medida",
2179.4,
9.0,
0
],
[
"fala",
2188.4,
7.8,
0
],
[
"o",
2196.2,
3.0,
0
],
[
"preço",
2199.2,
6.6,
0
],
[
"certo.",
2205.8,
13.8,
1
]
]
}
];
