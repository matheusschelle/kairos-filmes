// GERADO por gen_timeline.py a partir de props.json — não editar à mão.
export const INTRO = 36, LEAD = 4, FIM = 81, STORY_END = 2446, TOTAL = 2527;
export type Linha = { id: string; cena: number; quem: string; texto: string; emocao: string; gesto: string; a: number; b: number; voz: number; audio: string; w: [string, number, number, number][] };
export type Cena = { id: number; fundo: string; a: number; b: number };
export const CENAS: Cena[] = [{"id": 1, "fundo": "rua", "a": 36, "b": 414}, {"id": 2, "fundo": "sala", "a": 414, "b": 747}, {"id": 3, "fundo": "lojaA", "a": 747, "b": 1013}, {"id": 4, "fundo": "lojaB", "a": 1013, "b": 1347}, {"id": 5, "fundo": "sala", "a": 1347, "b": 1853}, {"id": 6, "fundo": "lojaB", "a": 1853, "b": 2003}, {"id": 7, "fundo": "rua", "a": 2003, "b": 2446}];
export const LINHAS: Linha[] = [
{
"id": "l01",
"cena": 1,
"quem": "narrador",
"texto": "Mesma rua, mesmas confeitarias. Hoje chegou uma encomenda grande.",
"emocao": "",
"gesto": "",
"a": 36,
"b": 175,
"voz": 40,
"audio": "filme/confeitaria-encomenda/narr-01.mp3",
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
8.4,
1
],
[
"mesmas",
72.4,
8.4,
0
],
[
"confeitarias.",
80.8,
22.2,
1
],
[
"Hoje",
114.4,
7.2,
0
],
[
"chegou",
121.6,
9.0,
0
],
[
"uma",
130.6,
6.0,
0
],
[
"encomenda",
136.6,
12.6,
0
],
[
"grande.",
149.2,
10.2,
1
]
]
},
{
"id": "l02",
"cena": 1,
"quem": "sonia",
"texto": "Meu robô fecha qualquer pedido, Bia. Sozinho!",
"emocao": "",
"gesto": "",
"a": 175,
"b": 292,
"voz": 179,
"audio": "filme/confeitaria-encomenda/l02.mp3",
"w": [
[
"Meu",
181.84,
5.02,
0
],
[
"robô",
187.2,
8.04,
0
],
[
"fecha",
195.57,
9.71,
0
],
[
"qualquer",
205.61,
9.38,
0
],
[
"pedido",
215.32,
12.72,
1
],
[
"Bia",
228.71,
10.38,
1
],
[
"Sozinho",
245.96,
18.41,
1
]
]
},
{
"id": "l03",
"cena": 1,
"quem": "bia",
"texto": "O meu fecha o que dá. O resto, ele me chama.",
"emocao": "",
"gesto": "",
"a": 292,
"b": 404,
"voz": 296,
"audio": "filme/confeitaria-encomenda/l03.mp3",
"w": [
[
"O",
298.86,
2.39,
0
],
[
"meu",
301.59,
4.77,
0
],
[
"fecha",
306.7,
11.25,
0
],
[
"o",
318.29,
1.02,
0
],
[
"que",
319.66,
3.41,
0
],
[
"dá",
323.41,
7.5,
1
],
[
"O",
337.93,
3.41,
0
],
[
"resto",
341.68,
12.61,
1
],
[
"ele",
356.0,
4.09,
0
],
[
"me",
360.43,
2.39,
0
],
[
"chama",
363.16,
12.61,
1
]
]
},
{
"id": "l04",
"cena": 2,
"quem": "paula",
"texto": "Oi! Vocês fazem bolo pra cinquenta pessoas no sábado?",
"emocao": "",
"gesto": "",
"a": 414,
"b": 540,
"voz": 418,
"audio": "filme/confeitaria-encomenda/l04.mp3",
"w": [
[
"Oi",
420.82,
10.85,
1
],
[
"Vocês",
439.05,
8.22,
0
],
[
"fazem",
447.6,
8.55,
0
],
[
"bolo",
456.49,
8.22,
0
],
[
"pra",
465.04,
3.95,
0
],
[
"cinquenta",
469.32,
12.83,
0
],
[
"pessoas",
482.47,
12.17,
0
],
[
"no",
494.97,
2.63,
0
],
[
"sábado",
497.93,
14.47,
1
]
]
},
{
"id": "l05",
"cena": 2,
"quem": "robo",
"texto": "Fazemos sim! Tá confirmado!",
"emocao": "",
"gesto": "",
"a": 540,
"b": 642,
"voz": 544,
"audio": "filme/confeitaria-encomenda/l05.mp3",
"w": [
[
"Fazemos",
546.73,
16.29,
0
],
[
"sim",
563.33,
7.38,
1
],
[
"Tá",
591.64,
3.69,
0
],
[
"confirmado",
595.64,
20.29,
1
]
]
},
{
"id": "l06",
"cena": 2,
"quem": "narrador",
"texto": "Só que o sábado da Sônia já estava lotado.",
"emocao": "",
"gesto": "",
"a": 642,
"b": 737,
"voz": 646,
"audio": "filme/confeitaria-encomenda/narr-02.mp3",
"w": [
[
"Só",
646.0,
5.4,
0
],
[
"que",
651.4,
6.0,
0
],
[
"o",
657.4,
2.4,
0
],
[
"sábado",
659.8,
13.2,
0
],
[
"da",
673.0,
5.4,
0
],
[
"Sônia",
678.4,
13.8,
0
],
[
"já",
692.2,
6.0,
0
],
[
"estava",
698.2,
10.2,
0
],
[
"lotado.",
708.4,
16.2,
1
]
]
},
{
"id": "l07",
"cena": 3,
"quem": "sonia",
"texto": "Cinquenta pessoas no sábado? Não dá, moça!",
"emocao": "",
"gesto": "",
"a": 747,
"b": 861,
"voz": 751,
"audio": "filme/confeitaria-encomenda/l07.mp3",
"w": [
[
"Cinquenta",
753.84,
15.74,
0
],
[
"pessoas",
769.91,
12.05,
0
],
[
"no",
782.3,
2.68,
0
],
[
"sábado",
785.31,
15.07,
1
],
[
"Não",
807.25,
6.7,
0
],
[
"dá",
814.28,
5.02,
1
],
[
"moça",
819.97,
12.39,
1
]
]
},
{
"id": "l08",
"cena": 3,
"quem": "paula",
"texto": "Mas o robô de vocês confirmou!",
"emocao": "",
"gesto": "",
"a": 861,
"b": 943,
"voz": 865,
"audio": "filme/confeitaria-encomenda/l08.mp3",
"w": [
[
"Mas",
867.82,
3.95,
0
],
[
"o",
872.09,
3.29,
0
],
[
"robô",
875.71,
9.21,
0
],
[
"de",
885.25,
2.63,
0
],
[
"vocês",
888.21,
9.54,
0
],
[
"confirmou",
898.08,
17.43,
1
]
]
},
{
"id": "l09",
"cena": 3,
"quem": "narrador",
"texto": "E a festa ficou sem bolo.",
"emocao": "",
"gesto": "",
"a": 943,
"b": 1003,
"voz": 947,
"audio": "filme/confeitaria-encomenda/narr-03.mp3",
"w": [
[
"E",
947.0,
5.4,
0
],
[
"a",
952.4,
3.0,
0
],
[
"festa",
955.4,
10.8,
0
],
[
"ficou",
966.2,
10.8,
0
],
[
"sem",
977.0,
8.4,
0
],
[
"bolo.",
985.4,
11.4,
1
]
]
},
{
"id": "l10",
"cena": 4,
"quem": "narrador",
"texto": "Na confeitaria da Bia, a inteligência artificial segue as regras que a própria Bia cadastrou.",
"emocao": "",
"gesto": "",
"a": 1013,
"b": 1194,
"voz": 1017,
"audio": "filme/confeitaria-encomenda/narr-04.mp3",
"w": [
[
"Na",
1017.0,
4.8,
0
],
[
"confeitaria",
1021.8,
20.4,
0
],
[
"da",
1042.2,
3.0,
0
],
[
"Bia,",
1045.2,
11.4,
1
],
[
"a",
1063.8,
1.5,
0
],
[
"inteligência",
1065.0,
18.0,
0
],
[
"artificial",
1083.0,
16.8,
0
],
[
"segue",
1099.8,
16.2,
0
],
[
"as",
1116.0,
4.8,
0
],
[
"regras",
1120.8,
13.8,
0
],
[
"que",
1134.6,
3.6,
0
],
[
"a",
1138.2,
3.0,
0
],
[
"própria",
1141.2,
7.2,
0
],
[
"Bia",
1148.4,
13.2,
0
],
[
"cadastrou.",
1161.6,
15.6,
1
]
]
},
{
"id": "l11",
"cena": 4,
"quem": "bia",
"texto": "Pedido do cardápio, ela anota. Encomenda grande, ela me chama.",
"emocao": "",
"gesto": "",
"a": 1194,
"b": 1337,
"voz": 1198,
"audio": "filme/confeitaria-encomenda/l11.mp3",
"w": [
[
"Pedido",
1200.86,
10.91,
0
],
[
"do",
1212.11,
2.39,
0
],
[
"cardápio",
1214.84,
18.41,
1
],
[
"ela",
1234.61,
4.43,
0
],
[
"anota",
1239.39,
12.61,
1
],
[
"Encomenda",
1259.02,
14.66,
0
],
[
"grande",
1274.02,
12.95,
1
],
[
"ela",
1288.68,
4.77,
0
],
[
"me",
1293.79,
2.39,
0
],
[
"chama",
1296.52,
12.27,
1
]
]
},
{
"id": "l12",
"cena": 5,
"quem": "paula",
"texto": "Oi! Vocês fazem bolo pra cinquenta pessoas no sábado?",
"emocao": "",
"gesto": "",
"a": 1347,
"b": 1473,
"voz": 1351,
"audio": "filme/confeitaria-encomenda/l12.mp3",
"w": [
[
"Oi",
1353.82,
10.85,
1
],
[
"Vocês",
1372.05,
8.22,
0
],
[
"fazem",
1380.6,
8.55,
0
],
[
"bolo",
1389.49,
8.22,
0
],
[
"pra",
1398.04,
3.95,
0
],
[
"cinquenta",
1402.32,
12.83,
0
],
[
"pessoas",
1415.47,
12.17,
0
],
[
"no",
1427.97,
2.63,
0
],
[
"sábado",
1430.93,
14.47,
1
]
]
},
{
"id": "l13",
"cena": 5,
"quem": "ia",
"texto": "Encomenda grande quem confirma é a Bia. Já chamei ela pra te responder!",
"emocao": "",
"gesto": "",
"a": 1473,
"b": 1625,
"voz": 1477,
"audio": "filme/confeitaria-encomenda/l13.mp3",
"w": [
[
"Encomenda",
1479.89,
14.93,
0
],
[
"grande",
1495.17,
10.76,
0
],
[
"quem",
1506.28,
4.51,
0
],
[
"confirma",
1511.14,
15.62,
0
],
[
"é",
1527.11,
1.39,
0
],
[
"a",
1528.85,
1.74,
0
],
[
"Bia",
1530.93,
10.76,
1
],
[
"Já",
1548.87,
5.55,
0
],
[
"chamei",
1554.78,
10.76,
0
],
[
"ela",
1565.89,
4.86,
0
],
[
"pra",
1571.1,
4.17,
0
],
[
"te",
1575.61,
3.12,
0
],
[
"responder",
1579.08,
17.01,
1
]
]
},
{
"id": "l14",
"cena": 5,
"quem": "paula",
"texto": "Que rapidez! Fico esperando!",
"emocao": "",
"gesto": "",
"a": 1625,
"b": 1716,
"voz": 1629,
"audio": "filme/confeitaria-encomenda/l14.mp3",
"w": [
[
"Que",
1631.82,
3.29,
0
],
[
"rapidez",
1635.43,
20.07,
1
],
[
"Fico",
1662.22,
8.22,
0
],
[
"esperando",
1670.78,
17.1,
1
]
]
},
{
"id": "l15",
"cena": 5,
"quem": "ia",
"texto": "Pronto! A Bia já está vendo a sua conversa no painel.",
"emocao": "",
"gesto": "",
"a": 1716,
"b": 1843,
"voz": 1720,
"audio": "filme/confeitaria-encomenda/l15.mp3",
"w": [
[
"Pronto",
1722.89,
13.54,
1
],
[
"A",
1743.61,
3.47,
0
],
[
"Bia",
1747.43,
8.68,
0
],
[
"já",
1756.46,
3.12,
0
],
[
"está",
1759.93,
6.95,
0
],
[
"vendo",
1767.22,
7.64,
0
],
[
"a",
1775.21,
1.04,
0
],
[
"sua",
1776.6,
6.25,
0
],
[
"conversa",
1783.19,
14.24,
0
],
[
"no",
1797.78,
2.78,
0
],
[
"painel",
1800.9,
13.54,
1
]
]
},
{
"id": "l16",
"cena": 6,
"quem": "bia",
"texto": "Tá tudo aqui no meu painel. Vejo a conversa e confirmo eu mesma.",
"emocao": "",
"gesto": "",
"a": 1853,
"b": 1993,
"voz": 1857,
"audio": "filme/confeitaria-encomenda/l16.mp3",
"w": [
[
"Tá",
1859.86,
3.75,
0
],
[
"tudo",
1865.66,
5.79,
0
],
[
"aqui",
1871.79,
5.45,
0
],
[
"no",
1877.59,
2.39,
0
],
[
"meu",
1880.32,
4.43,
0
],
[
"painel",
1885.09,
12.61,
1
],
[
"Vejo",
1904.73,
8.18,
0
],
[
"a",
1913.25,
1.02,
0
],
[
"conversa",
1914.61,
16.36,
0
],
[
"e",
1931.32,
1.36,
0
],
[
"confirmo",
1933.02,
15.0,
0
],
[
"eu",
1948.36,
2.73,
0
],
[
"mesma",
1951.43,
13.29,
1
]
]
},
{
"id": "l17",
"cena": 7,
"quem": "sonia",
"texto": "Bia, o meu robô confirmou uma festa que eu não dou conta!",
"emocao": "",
"gesto": "",
"a": 2003,
"b": 2125,
"voz": 2007,
"audio": "filme/confeitaria-encomenda/l17.mp3",
"w": [
[
"Bia",
2009.84,
10.38,
1
],
[
"o",
2024.24,
1.34,
0
],
[
"meu",
2025.91,
4.35,
0
],
[
"robô",
2030.6,
9.38,
0
],
[
"confirmou",
2040.31,
13.06,
0
],
[
"uma",
2053.7,
4.35,
0
],
[
"festa",
2058.39,
11.05,
0
],
[
"que",
2069.77,
2.01,
0
],
[
"eu",
2072.12,
2.01,
0
],
[
"não",
2074.46,
5.36,
0
],
[
"dou",
2080.15,
4.69,
0
],
[
"conta",
2085.17,
12.39,
1
]
]
},
{
"id": "l18",
"cena": 7,
"quem": "bia",
"texto": "IA pronta promete. A minha me chama quando é comigo.",
"emocao": "",
"gesto": "",
"a": 2125,
"b": 2275,
"voz": 2129,
"audio": "filme/confeitaria-encomenda/l18.mp3",
"w": [
[
"IA",
2131.86,
36.48,
0
],
[
"pronta",
2168.68,
8.52,
0
],
[
"promete",
2177.54,
16.36,
1
],
[
"A",
2200.93,
2.73,
0
],
[
"minha",
2204.0,
5.45,
0
],
[
"me",
2209.79,
2.39,
0
],
[
"chama",
2212.52,
10.91,
0
],
[
"quando",
2223.77,
6.48,
0
],
[
"é",
2230.59,
1.36,
0
],
[
"comigo",
2232.29,
14.32,
1
]
]
},
{
"id": "l19",
"cena": 7,
"quem": "narrador",
"texto": "IA que promete demais sai caro. IA sob medida sabe a hora de chamar você.",
"emocao": "",
"gesto": "",
"a": 2275,
"b": 2436,
"voz": 2279,
"audio": "filme/confeitaria-encomenda/narr-05.mp3",
"w": [
[
"IA",
2279.0,
10.2,
0
],
[
"que",
2289.2,
3.0,
0
],
[
"promete",
2292.2,
16.2,
0
],
[
"demais",
2308.4,
8.4,
0
],
[
"sai",
2325.2,
4.2,
0
],
[
"caro.",
2329.4,
17.4,
1
],
[
"IA",
2347.4,
8.4,
0
],
[
"sob",
2355.8,
11.4,
0
],
[
"medida",
2367.2,
11.4,
0
],
[
"sabe",
2378.6,
7.8,
0
],
[
"a",
2386.4,
4.2,
0
],
[
"hora",
2390.6,
4.8,
0
],
[
"de",
2395.4,
4.2,
0
],
[
"chamar",
2399.6,
10.2,
0
],
[
"você.",
2409.8,
7.8,
1
]
]
}
];
